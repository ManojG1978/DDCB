// Cross-check the hosted implementation against the frozen Python v2 reference.
import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {score} from "./operations.mjs";

const root=new URL("../",import.meta.url);
const read=name=>JSON.parse(readFileSync(new URL("examples/"+name+".json",root),"utf8"));
const inventory=read("inventory");
const trial=read("trial");
test("hosted scores agree with Python for all fictional cases and profiles",()=>{
  const expected=JSON.parse(execFileSync("python",["research.py","examples/inventory.json","examples/trial.json"],{cwd:root}));
  const actual=trial.answers.map(a=>{
    const counts=inventory.cases.find(c=>c.id===a.id).counts;
    const q=score(a.reviews,a.reviews.length,counts,{cluster:a.mechanism,status:a.verification.status});
    const ref=expected.items.find(x=>x.id===a.id);
    for(const key of ["A","C","matches"])assert.equal(q[key],ref[key]);
    for(const key of ["B","rarity"])assert(Math.abs(q[key]-ref[key])<1e-10);
    for(const i of [0,1])assert(Math.abs(q.interval[i]-ref.wilson95[i])<1e-6);
    return q;
  });
  ["primary","equal","utility"].forEach((name,p)=>{
    for(const k of [0,1]){
      const mean=actual.reduce((acc,q)=>acc+q.profiles[p][k],0)/actual.length;
      assert(Math.abs(mean-expected.indices[name].bounds[k])<1e-6);
    }
  });
});
