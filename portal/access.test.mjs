import {test} from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
import {handle} from "./pilot.mjs";
import {compare} from "./cohorts.mjs";
import {allocate,mask,score,execute} from "./operations.mjs";

function setup(){
  const sqlite=new DatabaseSync(":memory:");
  sqlite.exec(readFileSync(new URL("./drizzle/0000_organic_catseye.sql",import.meta.url),"utf8"));
  sqlite.exec(readFileSync(new URL("./drizzle/0001_confused_lorna_dane.sql",import.meta.url),"utf8"));
  sqlite.exec(readFileSync(new URL("./drizzle/0002_flawless_puppet_master.sql",import.meta.url),"utf8"));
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

test("organiser authors only their own feasibility pack and cannot provide an independent entry",async()=>{
  const api=setup();
  assert.equal((await api("a","startOwn"))[0],403);
  const [status,t]=await api("owner","startOwn",{email:"a@example.invalid",role:"review"});
  assert.equal(status,200);
  assert.equal(t.role,"contribute");
  assert.equal(t.study,"FEAS-01");
  assert.equal((await api("owner","startOwn"))[1].id,t.id);
  const request={id:t.id,version:0,value:draft,consent:true};
  assert.equal((await api("a","open",request))[0],400);
  assert.equal((await api("a","save",request))[0],400);
  assert.equal((await api("owner","save",request))[0],200);
  assert.deepEqual((await api("owner","startOwn"))[1].draft,draft);
  assert.equal((await api("owner","submit",request))[0],400);
  assert.equal((await api("owner","submit",{...request,version:1}))[0],200);
  assert.equal((await api("owner","startOwn"))[1].result.origin,"organiser");
  assert.equal((await api("owner","save",{...request,version:2}))[0],400);
  const cmd=(op,opts={})=>api("owner","organiser",{op,...opts});
  const {prompt,organiser}=(await cmd("sources"))[1].sources[0];
  assert.equal(organiser,true);
  const opts={approved:true,screened:true,prompt,terms:"test",counts:[["CODE",5]]};
  assert.equal((await cmd("create",{...opts,study:t.study,source:t.id}))[0],200);
  assert.equal((await cmd("create",{...opts,study:"OTHER",prompt:"another"}))[0],200);
  const families=(await cmd("cohorts"))[1].candidates;
  assert.equal(families.find(f=>f.study===t.study).human,false);
  const plan={id:"TEST",systems:["X","Y"],families,n:3,repeats:1,approved:true,protocol:"test"};
  assert.equal((await cmd("freeze",{...plan,human:true}))[0],400);
  assert.equal((await cmd("freeze",{...plan,human:false}))[0],200);
  await api("owner","assign",invite);
  const other=(await api("a","list"))[1].tasks[0];
  assert.equal((await api("owner","submit",{...request,id:other.id}))[0],400);
  assert.equal((await api("owner","delete",{id:t.id,version:2}))[0],200);
  assert.equal((await cmd("read",{study:t.study}))[0],400);
});

test("two linked families, masked panels, guarded trial slots, withdrawal and matched outcomes",async()=>{
  const api=setup();
  const cmd=async(op,data={})=>api("owner","organiser",{op,...data});
  const ok=async(op,data)=>{const [status,r]=await cmd(op,data);assert.equal(status,200,r.error);return r};
  const studies=["F1","F2"],sources=[];
  for(const study of studies){
    await api("owner","assign",{...invite,study,email:study.toLowerCase()+"@example.invalid"});
    const t=(await api(study.toLowerCase(),"list"))[1].tasks[0];
    sources.push(t.id);
    await api(study.toLowerCase(),"submit",{id:t.id,version:0,value:{...draft,dots:draft.dots.map(d=>study+d),idea:"SECRET"},consent:true});
    const preview=async()=>(await ok("sources")).sources.find(x=>x.id===t.id).prompt;
    const prompt=await preview();
    assert.equal(await preview(),prompt);
    assert.equal((await cmd("create",{study,approved:true,screened:true,source:t.id,prompt:"altered",terms:"terms",counts:[["COMMON",8]]}))[0],400);
    await ok("create",{study,approved:true,screened:true,source:t.id,prompt,terms:"terms",
      counts:[["COMMON",8],["OTHER",2]]});
    const family=await ok("read",{study});
    assert.equal(family.prompt,prompt);
    assert(!family.prompt.includes("SECRET"));
  }
  const families=(await ok("cohorts")).candidates;
  const plan={id:"C",systems:["X","Y"],families,n:3,human:true,repeats:1,approved:true,protocol:"blind"};
  assert.equal((await cmd("freeze",{...plan,systems:["X","x"]}))[0],400);
  await ok("freeze",plan);
  assert.equal((await cmd("freeze",{...plan,id:"D"}))[0],400);
  assert.equal((await api("f1","organiser",{op:"report",id:"C"}))[0],403);
  const report=()=>ok("report",{id:"C"});
  assert.equal((await report()).systems[0].A,null);
  for(const study of studies){
    const add={study,revision:1,answer:"One genuine hypothesis"};
    assert.equal((await cmd("add",{...add,label:"wrong"}))[0],400);
    await ok("add",{...add,label:"X / 1"});
    await ok("add",{...add,revision:2,label:"Y / 1"});
    const r=await ok("read",{study});
    const people=["x","y","z"].map(code=>({code,email:code+"@example.invalid"}));
    const opts={study,n:3,revision:3,approved:true,reviewers:people,masked:Object.fromEntries(r.answers.map(a=>[a.token,a.masked]))};
    assert.equal((await cmd("allocate",{...opts,reviewers:[...people,{code:"Other",email:"f2@example.invalid"}]}))[0],400);
    await ok("allocate",opts);
    for(const person of people){
      const t=(await api(person.code,"list"))[1].tasks.find(t=>t.study===study);
      const rating={support:2,alternatives:2,integration:2,reason:"clear"};
      assert.equal((await api(person.code,"submit",{id:t.id,version:0,value:[rating,rating],consent:true}))[0],200);
    }
    for(const [i,a] of r.answers.entries()){
      await ok("code",{study,revision:4+i*2,token:a.token,cluster:i?"COMMON":"OTHER",note:"adjudicated",criterion:"change"});
      await ok("verify",{study,revision:5+i*2,token:a.token,verifier:"V",status:"supported",evidence:"evidence"});
    }
  }
  const finished=await report();
  assert.deepEqual(finished.pairs[0].index.bootstrap95,[30,30]);
  assert(!JSON.stringify(finished).includes("genuine hypothesis"));
  assert.equal((await api("f1","withdraw",{id:sources[0],version:1}))[0],200);
  const blocked=await report();
  assert.equal(blocked.rows[0].phase,"removed");
  assert.equal(blocked.systems[0].A,null);
  assert.equal(blocked.pairs[0].index,null);
  assert.equal((await api("x","list"))[1].tasks.length,1);
});

test("average repeats before resampling independent families and hold open outcomes",()=>{
  const rows=[[80,60,40,20],[20,20,60,60]].map(values=>({scores:values.map((v,i)=>({
    label:["X / 1","X / 2","Y / 1","Y / 2"][i],target:3,count:3,split:[],A:v,B:v,C:null,index:null,
    profiles:[[v,v+10],[v,v+10],[v,v+10]]
  }))}));
  const r=compare({repeats:2,systems:["X","Y"]},rows);
  assert.equal(r.systems[0].A,45);
  assert.deepEqual(r.systems[0].bounds[0],[45,55]);
  assert.equal(r.pairs[0].index,null);
  assert.deepEqual(r.pairs[0].A.byFamily,[40,-40]);
  assert.deepEqual(r.pairs[0].A.leaveOneOut,[-40,40]);
});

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
