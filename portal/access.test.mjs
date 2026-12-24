import {test} from "node:test";
import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {readFileSync} from "node:fs";
import {handle} from "./pilot.mjs";

function setup(){
  const sqlite=new DatabaseSync(":memory:");
  sqlite.exec(readFileSync(new URL("./drizzle/0000_organic_catseye.sql",import.meta.url),"utf8"));
  const db={prepare(sql){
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
