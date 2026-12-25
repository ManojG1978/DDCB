import {cohortAction,labelsFor} from "./cohorts.mjs";
// One frozen family per study. The API adapter authenticates the organiser.
export class StudyError extends Error {}
function check(ok,message="Check the study fields before continuing.") {
  if (!ok) throw new StudyError(message);
}
function str(x,max=2000) {
  check(typeof x==="string" && x.trim() && x.length<=max);
  return x.trim();
}
function code(s) {
  const key=str(s,40).toUpperCase();
  check(/^[A-Z0-9][A-Z0-9_-]*$/.test(key),"Use letters, digits, hyphens and underscores for codes.");
  return key;
}
export function mask(text,labels=[]) {
  let s=text.replace(/\b[\w.+-]+@[\w.-]+\.\w+/gi,"[email]")
    .replace(/https?:\/\/\S+/gi,"[link]")
    .replace(/(?:\+?\d[\d ().-]{7,}\d)/g,"[number]");
  for(const name of [...labels].sort((a,b)=>b.length-a.length)){
    const escaped=name.replace(/[.*+?^$()|[\]\\]/g,"\\$&");
    s=s.replace(new RegExp("(?<![\\w])"+escaped+"(?![\\w])","gi"),"[source]");
  }
  return s.replace(/\b(?:chatgpt|openai|anthropic|gpt|claude|gemini|grok|deepseek|llama)(?:[-_. ]\d[\w.-]*)?\b/gi,"[source]");
}
function shuffle(a){
  const result=[...a];
  for(let i=result.length-1;i>0;i--){
    const j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}
export function allocate(answers,reviewers,n) {
  check([3,5].includes(n)&&reviewers.length>=n&&reviewers.length<=Math.min(16,answers.length*n),
        "Choose 3 or 5 ratings per answer. Supply at least that many reviewers and no more than available slots or 16.");
  const pool=shuffle(reviewers).map(person=>({...person,rows:[]}));
  let i=0;
  for(const a of shuffle(answers)){
    for(let j=0;j<n;j++)pool[i++%pool.length].rows.push(a);
  }
  return pool.map(p=>({...p,rows:shuffle(p.rows)}));
}
const keys={openai:"OPENAI_API_KEY",anthropic:"ANTHROPIC_API_KEY"};
function available(env){
  return Object.keys(keys).filter(k=>env.DDCB_ENABLE_PAID==="yes" && env[keys[k]]);
}
export async function execute(env,provider,model,prompt,send=fetch) {
  check(available(env).includes(provider),"Paid execution is disabled.");
  const open=provider==="openai";
  const url=open?"https://api.openai.com/v1/responses":"https://api.anthropic.com/v1/messages";
  const headers=open?{Authorization:"Bearer "+env.OPENAI_API_KEY}:
    {"x-api-key":env.ANTHROPIC_API_KEY,"anthropic-version":"2023-06-01"};
  const body=open?{model,input:prompt,store:false,max_output_tokens:2048}:
    {model,messages:[{role:"user",content:prompt}],max_tokens:2048};
  const r=await send(url,{method:"POST",redirect:"error",signal:AbortSignal.timeout(45000),
    headers:{...headers,"Content-Type":"application/json"},body:JSON.stringify(body)});
  check(r.ok,"Provider rejected the request.");
  const out=await r.json();
  check(open?out.status==="completed":out.stop_reason==="end_turn","Incomplete provider response.");
  const parts=open?out.output.flatMap(x=>x.type==="message"?x.content:[]):out.content;
  const answer=str(parts.filter(x=>x.type===(open?"output_text":"text")).map(x=>x.text).join("\n"),6000);
  check(answer.split(/\s+/).length<=180,"Answer exceeded the word limit.");
  return {answer,model:out.model||model,inputTokens:out.usage?.input_tokens,outputTokens:out.usage?.output_tokens};
}
const axes=["support","alternatives","integration"];
export function score(rows,n,inventory,coding) {
  const count=rows.length;
  const complete=count===n;
  const result={count,split:[],A:null,B:null,C:null,index:null};
  if(!complete)return result;
  const m={};
  for(const k of axes){
    const values=rows.map(x=>x[k]).sort((a,b)=>a-b);
    if(values[0]===0&&values[n-1]===2)result.split.push(k);
    m[k]=values[Math.floor(n/2)];
  }
  if(coding){
    const total=Object.values(inventory).reduce((a,b)=>a+b,0);
    const matches=Object.hasOwn(inventory,coding.cluster)?inventory[coding.cluster]:0;
    const p=1-matches/total, z=1.95996398454, d=1+z*z/total;
    result.matches=matches;result.total=total;result.rarity=100*p;
    result.interval=[-1,1].map(sign=>100*(p+z*z/(2*total)+sign*z*Math.sqrt(p*(1-p)/total+z*z/(4*total*total)))/d);
    result.C=coding.status==="supported"?100:coding.status==="refuted"?0:null;
  }
  if(result.split.length)return result;
  result.A=25*(m.support+m.alternatives);
  if(!coding)return result;
  result.B=m.support===2?result.rarity*m.integration/2:0;
  result.profiles=[[3,5,2],[1,1,1],[3,2,5]].map(([a,b,c])=>
    [0,100].map(x=>(a*result.A+b*result.B+c*(result.C??x))/(a+b+c)));
  result.index=result.C===null?null:result.profiles[0][0];
  return result;
}
function answer(label,raw,metadata={}){
  check(raw.split(/\s+/).length<=180,"Keep the original answer within 180 words.");
  return {token:crypto.randomUUID(),label,raw,masked:mask(raw,[label]),metadata,history:[]};
}
function inventory(values){
  check(Array.isArray(values)&&values.length>0&&values.length<=100);
  const entries=values.map(([key,n])=>{
    check(Number.isInteger(n)&&n>0&&n<=100000,"Counts must be positive whole numbers.");
    return [code(key),n];
  });
  check(new Set(entries.map(([k])=>k)).size===entries.length,"Duplicate mechanism code.");
  return Object.fromEntries(entries);
}
function referencePrompt(id,dots){
  // The random assignment UUID fixes one presentation order for all solvers.
  let seed=parseInt(id.slice(0,8),16)>>>0;
  const ordered=[...dots];
  for(let i=ordered.length-1;i>0;i--){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    const j=Math.floor(seed/4294967296*(i+1));
    [ordered[i],ordered[j]]=[ordered[j],ordered[i]];
  }
  return mask("Use only the observations below. Give one grounded connection or explain why evidence is insufficient. Cite observations, state assumptions, give a rival and a distinguishing test. Limit your answer to 180 words.\n"+
    ordered.map((dot,i)=>(i+1)+". "+dot).join("\n"));
}
export async function operate(db,b,env,owner){
  const sql=(q,...args)=>db.prepare(q).bind(...args);
  const providers=available(env);
  if(["cohorts","freeze","report","retire"].includes(b.op)){
    return cohortAction(db,b,study=>operate(db,{op:"read",study},env,owner),check,code,str);
  }
  if(b.op==="sources"){
    const sources=(await db.prepare("SELECT id,study,code,draft FROM assignments WHERE status='submitted' AND role='contribute' AND study NOT IN (SELECT study FROM rounds)").all()).results;
    return {sources:sources.filter(x=>{
      const d=JSON.parse(x.draft);
      return d.assistance==="none"&&d.unpublished;
    }).map(({id,study,code,draft})=>({id,study,code,organiser:id.startsWith("self-"),prompt:referencePrompt(id,JSON.parse(draft).dots)}))};
  }
  if(b.op==="list")return {providers,studies:(await db.prepare("SELECT study FROM rounds ORDER BY study").all()).results.map(s=>s.study)};
  const study=code(b.study);
  const now=Date.now();
  if(b.op==="create"){
    check(b.approved===true,"Confirm permission to use this screened prompt.");
    const r={prompt:b.source?null:mask(str(b.prompt,5000)),inventory:inventory(b.counts),answers:[],phase:"collect",
      created:now,history:[],assignments:[],terms:str(b.terms,4000)};
    if(b.source){
      const source=await sql("SELECT draft FROM assignments WHERE id=? AND study=? AND role='contribute' AND status='submitted'",b.source,study).first();
      check(source,"Original submission unavailable.");
      const d=JSON.parse(source.draft);
      check(d.assistance==="none"&&d.unpublished&&b.screened===true,"Check source eligibility first.");
      r.source=b.source;
      r.prompt=referencePrompt(b.source,d.dots);
      check(b.prompt===r.prompt,"Check the current reference prompt before registering.");
    }
    const res=await sql("INSERT INTO rounds(study,revision,payload) SELECT ?,0,? WHERE ? IS NULL OR EXISTS(SELECT 1 FROM assignments WHERE id=? AND status='submitted') ON CONFLICT DO NOTHING",study,JSON.stringify(r),r.source||null,r.source||null).run();
    check(res.meta.changes===1,"This study already has a registered family.");
    return {study};
  }
  const row=await sql("SELECT * FROM rounds WHERE study=?",study).first();
  check(row,"Choose a registered family.");
  const r=JSON.parse(row.payload);
  const plan=row.cohort?JSON.parse((await sql("SELECT plan FROM cohorts WHERE id=?",row.cohort).first()).plan):null;
  const tasks=(await sql("SELECT * FROM assignments WHERE study=?",study).all()).results;
  const panel=tasks.filter(t=>r.assignments.includes(t.id));
  function ratingsFor(a){
    const ratings=[];
    for(const t of panel.filter(t=>t.status==="submitted")){
      const i=JSON.parse(t.task).findIndex(x=>x.token===a.token);
      if(i>=0)ratings.push(JSON.parse(t.draft)[i]);
    }
    return ratings;
  }
  const needsPanel=r.phase==="review" && panel.every(t=>["submitted","withdrawn"].includes(t.status)) &&
    r.answers.some(a=>{
      const ratings=ratingsFor(a);
      return ratings.length!==r.n || score(ratings,r.n,r.inventory,a.coding).split.length;
    });
  if(b.op==="read"){
    const answers=r.answers.map(a=>{
      const ratings=ratingsFor(a);
      return {...a,ratings,score:score(ratings,r.n||3,r.inventory,a.coding)};
    });
    return {...r,study,answers,revision:row.revision,providers,needsPanel,
      cohort:row.cohort,expected:plan?labelsFor(plan):null,panelSize:plan?.n,
      panel:panel.map(t=>({code:t.code,status:t.status,size:JSON.parse(t.task).length}))};
  }
  const stale="The study changed. Refresh before trying again.";
  check(b.revision===row.revision,stale);
  const save=async()=>{
    const resp=await sql("UPDATE rounds SET payload=?,revision=revision+1 WHERE study=? AND revision=?",
      JSON.stringify(r),study,row.revision).run();
    check(resp.meta.changes===1,stale);row.revision++;
  };
  if(b.op==="purge"){
    check(!r.pending && b.confirm===study);
    const commands=[...r.assignments,...(r.archives||[]).flatMap(x=>x.ids)].map(id=>sql("DELETE FROM assignments WHERE id=? AND study=? AND EXISTS (SELECT 1 FROM rounds WHERE study=? AND revision=?)",id,study,study,row.revision));
    commands.push(sql("DELETE FROM rounds WHERE study=? AND revision=?",study,row.revision));
    const results=await db.batch(commands);
    check(results.at(-1).meta.changes===1,stale);
    return {deleted:true};
  }
  if(b.op==="abandon"){
    check(r.pending&&now-r.pending.time>120000,"Wait two minutes before marking an interrupted attempt as unresolved.");
    r.history.push({...r.pending,status:"unknown"});delete r.pending;
  }else if(b.op==="add"||b.op==="run"){
    check(r.phase==="collect"&&!r.pending&&r.answers.length<12,"Collection closed, full or busy.");
    const label=str(b.label,100);
    if(plan)check(labelsFor(plan).includes(label),"Choose a registered system and repeat.");
    check(!r.answers.some(a=>a.label.toLowerCase()===label.toLowerCase()),"Use a unique system and trial label.");
    if(b.op==="add"){
      r.answers.push(answer(label,str(b.answer,6000),{source:"manual",time:now}));
    }else{
      check(b.confirm===true&&providers.includes(b.provider),"Paid execution is disabled or unconfirmed.");
      const model=str(b.model,100);
      check(/^[a-zA-Z0-9._-]+$/.test(model));
      r.pending={provider:b.provider,model,label,time:now};
      await save();
      try{
        const {answer:raw,...meta}=await execute(env,b.provider,model,r.prompt);
        r.answers.push(answer(label,raw,{...r.pending,...meta}));
        r.history.push({...r.pending,status:"completed"});
      }catch{
        r.history.push({...r.pending,status:"failed or incomplete"});
      }
      delete r.pending;
    }
  }else if(b.op==="allocate"||b.op==="repeat"){
    const repeat=b.op==="repeat";
    if(plan){
      check(r.answers.length===labelsFor(plan).length&&b.n===plan.n,"Finish all registered responses and use the registered panel size.");
      const authors=(await sql("SELECT participant FROM assignments WHERE role='contribute' AND study IN (SELECT study FROM rounds WHERE cohort=?)",row.cohort).all()).results;
      check(!b.reviewers.some(p=>authors.some(a=>a.participant===p.email.trim().toLowerCase())),"A reviewer contributed to this cohort. Use an independent panel.");
    }
    if(repeat){
      check(needsPanel && (r.archives||[]).length<3 && b.n===r.n,"Fresh review requires a completed disputed or incomplete panel.");
      r.archives=[...(r.archives||[]),{ids:r.assignments,time:now,reason:str(b.reason),
        codes:panel.map(t=>t.code)}];
      r.assignments=[];
    }else check(!r.pending&&r.phase==="collect"&&r.answers.length&&b.approved===true,"Inspect every masked answer first.");
    const seen=new Set([owner,...tasks.map(t=>t.participant)]);
    const codes=new Set(tasks.map(t=>t.code));
    const people=b.reviewers.map(input=>{
      const email=str(input.email,254).toLowerCase(),name=code(input.code);
      check(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)&&!seen.has(email)&&!codes.has(name),
        "Check addresses, duplicate codes and existing study roles.");
      seen.add(email);codes.add(name);
      return {email,code:name};
    });
    const labels=r.answers.flatMap(a=>[a.label,a.metadata.model].filter(Boolean));
    if(plan)labels.push(...plan.systems.filter(name=>name.length>=4));
    const ready=r.answers.map(a=>({token:a.token,prompt:r.prompt,
      answer:repeat?a.masked:mask(str(b.masked[a.token],6000),labels)}));
    const allocations=allocate(ready,people,b.n);
    const inserts=allocations.map(p=>{
      const id=crypto.randomUUID();r.assignments.push(id);
      return sql("INSERT INTO assignments (id,study,participant,code,role,terms,task,status,version,updated) SELECT ?,?,?,?,'review',?,?,'invited',0,? WHERE EXISTS (SELECT 1 FROM rounds WHERE study=? AND revision=?)",
        id,study,p.email,p.code,r.terms,JSON.stringify(p.rows),now,study,row.revision);
    });
    r.answers.forEach((a,i)=>{a.masked=ready[i].answer});
    r.phase="review";r.n=b.n;
    inserts.push(sql("UPDATE rounds SET payload=?,revision=revision+1 WHERE study=? AND revision=?",JSON.stringify(r),study,row.revision));
    const done=await db.batch(inserts);
    check(done.at(-1).meta.changes===1,stale);
    return {ok:true};
  }else if(b.op==="code"||b.op==="verify"){
    const a=r.answers.find(x=>x.token===b.token);
    check(a&&r.phase==="review");
    const submitted=panel.filter(t=>t.status==="submitted"&&JSON.parse(t.task).some(x=>x.token===a.token));
    check(submitted.length===r.n,"Wait for all assigned ratings.");
    if(b.op==="code"){
      check(!a.coding,"Coding is locked.");
      const cluster=code(b.cluster);
      check(Object.hasOwn(r.inventory,cluster)||b.novel===true,"Confirm this is an independently adjudicated new mechanism.");
      a.coding={cluster,note:str(b.note),criterion:str(b.criterion),status:"pending"};
    }else{
      check(a.coding&&!["supported","refuted"].includes(a.coding.status),"Resolution is locked.");
      const verifier=code(b.verifier);
      check(!tasks.some(t=>t.code===verifier),"Use an independent verifier.");
      check(["supported","refuted","inconclusive","untestable"].includes(b.status));
      Object.assign(a.coding,{status:b.status,evidence:str(b.evidence),verifier});
    }
    a.history.push({...a.coding,time:now});
  }else throw new StudyError("Unknown study action.");
  await save();
  return {ok:true};
}
