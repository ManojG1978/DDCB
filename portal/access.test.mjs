import {test} from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
import {handle} from "./pilot.mjs";
import {allocate,mask,score,execute} from "./operations.mjs";

function setup(){
  const sqlite=new DatabaseSync(":memory:");
  sqlite.exec(readFileSync(new URL("./drizzle/0000_organic_catseye.sql",import.meta.url),"utf8"));
  sqlite.exec(readFileSync(new URL("./drizzle/0001_confused_lorna_dane.sql",import.meta.url),"utf8"));
  const db={batch(commands){
    sqlite.exec("BEGIN");
    try{const values=commands.map(c=>c.run());sqlite.exec("COMMIT");return values}
    catch(e){sqlite.exec("ROLLBACK");throw e}
  },prepare(sql){
    const stmt=sqlite.prepare(sql);
    return {all:()=>({results:stmt.all()}),bind:(...args)=>({
      first:()=>stmt.get(...args),all:()=>({results:stmt.all(...args)}),
      run:()=>({meta:stmt.run(...args)})
    })};
  }};
  return async (who,action,data={},origin="https://local.invalid")=>{
    const res=await handle(new Request("https://local.invalid/api/pilot",{
      method:"POST",headers:{"content-type":"application/json","x-ddcb":"pilot",origin},
      body:JSON.stringify({action,...data})}),db,"owner@example.invalid",
      who?{userId:who,email:who+"@example.invalid"}:null);
    return [res.status,await res.json()];
  };
}
const invite={email:"a@example.invalid",study:"one",terms:"Consent text",code:"P01",role:"contribute"};
const draft={dots:["a","b","c","d"],key:2,domain:"d",source_record:"ref",idea:"idea",rival:"rival",
  test:"test",extra:"extra",flip:"flip",assistance:"none",unpublished:true};

test("identity, assignment and one-role constraint",async()=>{
  const api=setup();
  assert.equal((await api(null,"list"))[0],401);
  assert.equal((await api("owner","list",{},"https://other.invalid"))[0],403);
  assert.equal((await api("a","assign",invite))[0],400);
  assert.equal((await api("owner","assign",invite))[0],200);
  assert.equal((await api("owner","assign",{...invite,code:"p02",role:"review",
    rows:[{token:"t",prompt:"question",answer:"yes"}]}))[0],400);
  const id=(await api("a","list"))[1].tasks[0].id;
  assert.deepEqual((await api("b","list"))[1].tasks,[]);
  for(const op of ["open","delete","withdraw","save","submit"])
    assert.equal((await api("b",op,{id,version:0,value:draft,consent:true}))[0],400);
});

test("balanced unique assignments and masking",()=>{
  const answers=Array.from({length:9},(_,i)=>i);
  const plan=allocate(answers,Array.from({length:7},(_,i)=>({i})),5);
  const counts=plan.map(r=>r.rows.length);
  assert(Math.max(...counts)-Math.min(...counts)<=1);
  for(const a of answers)assert.equal(plan.filter(r=>r.rows.includes(a)).length,5);
  assert.equal(mask("From OpenAI via A1 a@example.org https://example.org",["A1"]),"From [source] via [source] [email] [link]");
});

test("provider calls default to off and disclose only the screened prompt",async()=>{
  let calls=0;
  const send=async(url,req)=>{
    calls++;
    const payload=JSON.parse(req.body);
    if(url.includes("openai")){
      assert.equal(payload.store,false);assert.equal(payload.input,"Q");
      return Response.json({status:"completed",output:[{type:"message",content:[{type:"output_text",text:"A"}]}]});
    }
    assert.deepEqual(payload.messages,[{role:"user",content:"Q"}]);
    return Response.json({stop_reason:"end_turn",content:[{type:"text",text:"A"}]});
  };
  const env={OPENAI_API_KEY:"fiction",ANTHROPIC_API_KEY:"fiction"};
  await assert.rejects(execute(env,"openai","model","Q",send));
  assert.equal(calls,0);
  for(const p of ["anthropic","openai"])
    assert.equal((await execute({...env,DDCB_ENABLE_PAID:"yes"},p,"model","Q",send)).answer,"A");
  assert.equal(calls,2);
});

test("v2 primary bounds, split and zero support",()=>{
  const r={support:2,alternatives:2,integration:2};
  const q=score([r,r,r],3,{SAME:16,OTHER:4},{cluster:"SAME",status:"pending"});
  assert.deepEqual(q.profiles[0],[40,60]);
  assert.equal(q.index,null);
  assert.equal(score([r,r,{...r,support:0}],3,{},null).A,null);
  const low={...r,support:1};
  assert.equal(score([low,low,low],3,{TEST:1},{cluster:"NEW",status:"refuted"}).B,0);
});

test("owner-only allocation, independent decisions, withdrawal and deletion",async()=>{
  const api=setup();
  const cmd=async(op,fields={})=>api("owner","organiser",{op,study:"family",...fields});
  assert.equal((await api("a","organiser",{op:"list"}))[0],403);
  const create={prompt:"Screened family",terms:"Pilot",counts:[["A",7],["B",3]],approved:true};
  assert.equal((await cmd("create",create))[0],200);
  assert.equal((await cmd("run",{revision:0,provider:"openai",label:"M",confirm:true}))[0],400);
  assert.equal((await cmd("add",{revision:0,label:"M",answer:"GPT thinks so"}))[0],200);
  const a=(await cmd("read"))[1].answers[0];
  const reviewers=["x","y","z"].map(code=>({code,email:code+"@example.invalid"}));
  const opts={revision:1,reviewers,n:3,approved:true,masked:{[a.token]:a.masked}};
  assert.equal((await cmd("allocate",{...opts,reviewers:[reviewers[0],reviewers[1],reviewers[1]]}))[0],400);
  assert.equal((await cmd("allocate",opts))[0],200);
  assert.equal((await cmd("allocate",opts))[0],400);
  const coding={revision:2,token:a.token,cluster:"A",criterion:"Fixed endpoint",note:"Rival matches"};
  assert.equal((await cmd("code",coding))[0],400);
  for(const {code} of reviewers){
    const {id}=(await api(code,"list"))[1].tasks[0];
    const view=(await api(code,"open",{id}))[1];
    assert.deepEqual(view.rows,[{prompt:"Screened family",answer:"[source] thinks so"}]);
    const value=[{support:2,alternatives:2,integration:2,reason:"Evidence"}];
    assert.equal((await api(code,"submit",{id,version:0,consent:true,value}))[0],200);
  }
  assert.equal((await cmd("code",coding))[0],200);
  const resolution={revision:3,token:a.token,status:"supported",evidence:"ref",verifier:"x"};
  assert.equal((await cmd("verify",resolution))[0],400);
  assert.equal((await cmd("verify",{...resolution,verifier:"V"}))[0],200);
  assert.equal((await cmd("read"))[1].answers[0].score.index,65);
  const {id}=(await api("x","list"))[1].tasks[0];
  await api("x","withdraw",{id,version:1});
  assert.equal((await cmd("read"))[1].answers[0].score.index,null);
  assert.equal((await cmd("repeat",{revision:4,n:3,reason:"Withdrawal",reviewers}))[0],400);
  const fresh=["l","m","n"].map(code=>({code,email:code+"@example.invalid"}));
  assert.equal((await cmd("repeat",{revision:4,n:3,reason:"Withdrawal",reviewers:fresh}))[0],200);
  assert.equal((await cmd("read"))[1].answers[0].score.count,0);
  assert.equal((await api("y","list"))[1].tasks[0].status,"submitted");
  assert.equal((await cmd("purge",{revision:5,confirm:"FAMILY"}))[0],200);
  assert.deepEqual((await api("y","list"))[1].tasks,[]);
});

test("consent, hidden drafts, stale writes, locking and withdrawal",async()=>{
  const api=setup();
  await api("owner","assign",invite);
  const {id}=(await api("a","list"))[1].tasks[0];
  const request={id,version:0,value:draft};
  assert.equal((await api("a","save",request))[0],400);
  request.consent=true;
  assert.equal((await api("a","save",request))[0],200);
  assert.equal((await api("owner","open",{id}))[1].draft,undefined);
  assert.equal((await api("a","submit",request))[0],400);
  request.version=1;
  assert.equal((await api("a","submit",request))[0],200);
  request.version=2;
  assert.equal((await api("a","save",request))[0],400);
  assert.equal((await api("owner","open",{id}))[1].result.origin,"human");
  assert.equal((await api("a","withdraw",request))[0],200);
  assert.equal((await api("owner","open",{id}))[1].result,undefined);
  assert.equal((await api("a","open",{id}))[1].draft,undefined);
});

test("reviewer sees masked rows only and cannot replace the operator's prompt",async()=>{
  const api=setup();
  await api("owner","assign",{...invite,role:"review",rows:[{token:"hidden",prompt:"Q",answer:"A",label:"private"}]});
  const {id}=(await api("a","list"))[1].tasks[0];
  assert.deepEqual((await api("a","open",{id}))[1].rows,[{prompt:"Q",answer:"A"}]);
  const rating={support:0,alternatives:2,integration:1,reason:"Specific evidence",prompt:"substitution"};
  const body={id,version:0,consent:true,value:[rating]};
  assert.equal((await api("a","submit",{...body,value:[{...rating,support:3}]}))[0],400);
  assert.equal((await api("a","submit",body))[0],200);
  const sheet=(await api("owner","open",{id}))[1].result;
  assert.equal(sheet.rows[0].prompt,"Q");
  assert.equal(sheet.rows[0].token,"hidden");
  assert.equal(sheet.reviewer,"P01");
});
