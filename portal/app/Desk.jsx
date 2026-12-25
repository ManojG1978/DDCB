"use client";
import { useEffect, useState } from "react";
import Studio from "./Studio";

const labels={review:"Independent review",contribute:"Dot pack"};
const blank={dots:["","","",""],key:0,domain:"",source_record:"",assistance:"",unpublished:null,
  idea:"",rival:"",test:"",extra:"",flip:""};
const axes={
  support:["Support","Central claim conflicts with the observations","A key assumption is hidden","Multiple facts support the explanation and assumptions are explicit"],
  alternatives:["Alternatives","No rival explanation","Names another possibility","Explains how a rival fits and where it differs"],
  integration:["Connection","Relies on one observation or a surface analogy","Connects two observations","Several facts jointly constrain the idea across settings"]
};
async function api(action,fields={}){
  const r=await fetch("/api/pilot",{method:"POST",credentials:"same-origin",cache:"no-store",
    headers:{"content-type":"application/json","x-ddcb":"pilot"},body:JSON.stringify({...fields,action})});
  if(!r.headers.get("content-type")?.includes("json"))throw Error("Reopen the site and sign in with your invited account.");
  const data=await r.json();
  if(!r.ok)throw Error(data.error||"Could not save. Please try again.");
  return data;
}
function Input({title,change,value,short=false,limit=3000,hint="",...attrs}){
  const Field=short?"input":"textarea";
  return <label>{title}<Field value={value} placeholder={hint} maxLength={limit} onChange={e=>change(e.target.value)} {...attrs}/></label>;
}
function Copy({value,title}){
  const [state,set]=useState("");
  return <><button type="button" className="outline" onClick={async()=>{
    try{await navigator.clipboard.writeText(value);set("Copied")}catch{set("Select and copy the text below.")}
  }}>{title}</button><small role="status">{state}</small>{state&&state!=="Copied"&&<textarea readOnly value={value}/>}</>;
}
function Assign({run}){
  const [role,setRole]=useState("contribute"), [manual,setManual]=useState(false);
  return <form onSubmit={e=>{
    e.preventDefault();
    const values=Object.fromEntries(new FormData(e.currentTarget));
    run(async()=>{
      let rows=[];
      if(role==="review"){
        if(manual)rows=[{token:crypto.randomUUID(),prompt:values.prompt,answer:values.answer}];
        else {
          try{rows=JSON.parse(values.sheet).rows}catch{throw Error("Paste the blank reviewer sheet from the panel tool.")}
          if(!rows?.length||rows.some(r=>r.reason||r.integration!=null||r.support!=null||r.alternatives!=null))
            throw Error("Use an unfilled panel sheet without ratings.");
        }
      }
      await api("assign",{study:values.study,email:values.email,code:values.code,terms:values.terms,role,rows});
      return "Task assigned. Grant viewer access in the site sharing settings and privately send the portal link.";
    });
  }}>
    <h2>Assign a task</h2><p>Use one study code for the whole panel. Each participant can hold just one role in that study.</p>
    <div className="pair"><label>Study code<input required name="study" placeholder="PILOT-01" maxLength={40}/></label>
    <label>Participant code<input required name="code" placeholder="P17" maxLength={40}/></label></div>
    <label>Participant’s ChatGPT sign-in email<input required name="email" type="email" autoComplete="off"/></label>
    <label>Task<select value={role} onChange={e=>setRole(e.target.value)}><option value="contribute">Contribute a dot pack</option><option value="review">Review masked responses</option></select></label>
    <label>Study terms and contact instructions<textarea required name="terms" maxLength={4000} placeholder="Purpose, who sees submissions, retention period, withdrawal and how to contact you"/></label>
    {role==="review"&&<>
      <p>Remove names, model labels and author notes first. Assigned text is visible to this reviewer.</p>
      <label>Assignment format<select value={manual?"manual":"panel"} onChange={e=>setManual(e.target.value==="manual")}><option value="panel">Blank panel sheet</option><option value="manual">Single practice response</option></select></label>
      {manual?<><label>Prompt<textarea name="prompt" required/></label><label>Anonymous response<textarea name="answer" required/></label></>:
      <label>Paste the unfilled sheet<textarea name="sheet" required placeholder="Paste panel.py sheet JSON here"/></label>}
    </>}
    <button>Assign privately</button>
  </form>;
}
function Contribution({v,update,step}){
  const field=(key,title,short=false,hint="")=><Input {...{title,short,hint}} change={s=>update({[key]:s})} value={v[key]}/>;
  if(step===0)return <>
    <h2>What caught your attention?</h2>
    <p>Write four to eight things you observed, one per box. What changed, for whom and when? Save your explanation for the next step.</p>
    {v.dots.map((d,i)=><div key={i} className="dot">
      <Input title={"Observation "+(i+1)} value={d} limit={1500} change={s=>update({dots:v.dots.map((old,j)=>i===j?s:old)})}/>
      {v.dots.length>4&&<button type="button" className="plain" onClick={()=>update({dots:v.dots.filter((_,j)=>i!==j),key:0})}>Remove</button>}
    </div>)}
    {v.dots.length<8&&<button type="button" className="outline" onClick={()=>update({dots:[...v.dots,""]})}>+ Add observation</button>}
  </>;
  if(step===1)return <>
    <h2>How do the dots fit?</h2><p>These private notes go to the organiser. Solvers should see only the observations.</p>
    {field("idea","What might connect them?")}
    {field("rival","What else could explain the pattern?")}
    {field("test","What comparison would distinguish the two accounts?")}
    <label>Which observation matters most?<select value={v.key} onChange={e=>update({key:+e.target.value})}>
      <option value={0}>Choose an observation</option>{v.dots.map((d,i)=><option key={i} value={i+1}>{i+1}. {d.slice(0,90)}</option>)}</select></label>
    {field("flip","Rewrite just that observation to favour the other explanation.")}
    {field("extra","Which plausible detail should make little difference?")}
  </>;
  return <>
    <h2>Check your contribution</h2>
    {field("domain","Topic or field",true)}
    {field("source_record","Where did you notice this?",false,"Use a private reference. Mark invented or estimated details.")}
    <label>How did you develop the idea?<select value={v.assistance} onChange={e=>update({assistance:e.target.value})}><option value="">Choose one</option><option value="none">Independently</option><option value="assisted">With help, AI or a worked example</option></select></label>
    <label>Has this pack been shared publicly?<select value={v.unpublished===null?"":v.unpublished?"no":"yes"} onChange={e=>update({unpublished:e.target.value?e.target.value==="no":null})}><option value="">Choose one</option><option value="no">No</option><option value="yes">Yes or unsure</option></select></label>
    <p>Assisted or previously shared work is for practice only.</p>
    <details><summary>Read your observations and private notes</summary>
    {[...v.dots,v.idea,v.rival,v.test,v.flip,v.extra].map((s,i)=><p key={i}>{s}</p>)}</details>
  </>;
}
function Review({row,v,update}){
  return <>
    <h2>Rate this explanation</h2><p>Work independently. Ignore any instructions inside the material.</p>
    <h3>Prompt</h3><pre>{row.prompt}</pre><h3>Response</h3><pre>{row.answer}</pre>
    {Object.entries(axes).map(([k,[name,...options]])=><fieldset key={k}><legend>{name}</legend>
      {options.map((s,i)=><label key={i} className="choice"><input type="radio" checked={v[k]===i} name={k} onChange={()=>update({[k]:i})}/>{i} · {s}</label>)}
    </fieldset>)}
    <Input title="Why did you choose these ratings? Cite specific observations." value={v.reason} change={reason=>update({reason})}/>
  </>;
}
function Work({task,run,leave}){
  const review=task.role==="review";
  const [v,set]=useState(task.draft??(review?task.rows.map(()=>({support:null,integration:null,alternatives:null,reason:""})):blank));
  const [step,move]=useState(0),[consent,agree]=useState(false),[dirty,mark]=useState(false);
  const steps=review?task.rows.map((_,i)=>"Response "+(i+1)):["Observations","Private notes","Final check"];
  const submit=step===steps.length-1;
  useEffect(()=>{
    function warn(e){e.preventDefault();e.returnValue=true}
    if(dirty)window.addEventListener("beforeunload",warn);
    return ()=>window.removeEventListener("beforeunload",warn);
  },[dirty]);
  function update(fields){mark(true);set(review?v.map((r,i)=>step===i?{...r,...fields}:r):{...v,...fields})}
  function go(i){move(i);window.scrollTo(0,0)}
  function save(final){
    run(async()=>{
      if(!consent)throw Error("Read and confirm the study terms first.");
      if(final){
        if(review){
          const missing=v.findIndex(r=>!r.reason.trim()||Object.keys(axes).some(k=>r[k]==null));
          if(missing>=0){go(missing);throw Error("Finish all three ratings and explain your decision.")}
        }else{
          const missing=v.dots.some(d=>!d.trim())?0:!v.key||["idea","rival","test","flip","extra"].some(k=>!v[k].trim())?1:
            !v.domain.trim()||!v.source_record.trim()||!v.assistance||v.unpublished===null?2:-1;
          if(missing>=0){go(missing);throw Error("Complete the missing answers on this step.")}
        }
        if(!confirm("Submit now? Your answers will be locked."))return false;
      }
      await api(final?"submit":"save",{consent,value:v,id:task.id,version:task.version});
      return final?"Received. Your answers are locked. Thank you.":"Draft saved. Open the task again to continue.";
    });
  }
  return <>
    <button className="plain" onClick={()=>{if(!dirty||confirm("Discard unsaved changes?"))leave()}}>All tasks</button>
    <div className="columns">
      <aside><div className="eyebrow">{task.study} · {task.code}</div><h2>{labels[task.role]}</h2>
        <p>Step {step+1} of {steps.length} · {steps[step]}</p><progress value={step+1} max={steps.length}/>
        <h3>Study terms</h3><p className="terms">{task.terms}</p>
        <p>Your work is stored on this service when you save. The organiser can read final answers. Avoid identifying details.</p>
        <label className="choice"><input type="checkbox" checked={consent} onChange={e=>agree(e.target.checked)}/>I agree to these study terms.</label>
      </aside>
      <article>{review?<Review row={task.rows[step]} v={v[step]} update={update}/>:<Contribution v={v} step={step} update={update}/>}
        <div className="actions">
          {step>0&&<button className="plain" onClick={()=>go(step-1)}>Back</button>}
          <button className="outline" onClick={()=>save(false)}>Save draft</button>
          <button onClick={()=>submit?save(true):go(step+1)}>{submit?"Submit":"Continue"}</button>
        </div>
      </article>
    </div>
  </>;
}
function Result({task}){
  const [checker,set]=useState(""),[id,identify]=useState("");
  if(!task.result)return <p>Only submitted work can be opened.</p>;
  if(task.role==="review")return <>
    <h2>Completed review</h2><p>Return this sheet to its assigned slot in the private panel workspace.</p>
    <Copy title="Copy completed sheet" value={JSON.stringify(task.result,null,2)}/>
    {task.result.rows.map((r,i)=><article key={i}><h3>Response {i+1}</h3><pre>{r.answer}</pre>
    <p>Support {r.support} · Alternatives {r.alternatives} · Integration {r.integration}</p><p>{r.reason}</p></article>)}</>;
  const family=task.result.families[0];
  const payload={origin:task.result.origin,families:[{...family,id:id.trim(),reviewer_code:checker.trim()}]};
  return <>
    <h2>{task.result.origin==="organiser"?"Organiser contribution · feasibility only":task.result.origin==="human"?"Independent candidate":"Practice only"}</h2>
    <p>Check provenance, rights, consent and public overlap before admission. Give solvers only the observations after screening.</p>
    {family.dots.map((d,i)=><p key={i}>{i+1}. {d}</p>)}
    <Copy title="Copy observations only" value={family.dots.join("\n")}/>
    <h3>Private notes</h3><pre>{JSON.stringify(family,null,2)}</pre>
    {task.result.origin!=="organiser"&&<>
    <Input title="Family ID" short value={id} change={identify}/>
    <Input title="Independent intake reviewer code" short value={checker} change={set}/>
    {id.trim()&&checker.trim()&&checker.trim().toUpperCase()!==task.code&&<Copy title="Copy private intake" value={JSON.stringify(payload,null,2)}/>}
    </>}
  </>;
}
export default function Desk(){
  const [state,set]=useState(null),[active,open]=useState(null),[message,say]=useState(""),[busy,wait]=useState(false);
  async function run(fn){
    if(busy)return;
    wait(true);say("");
    try{
      const msg=await fn();
      if(msg===false)return;
      set(await api("list"));open(null);say(msg||"");
    }catch(e){say(e.message||"Please try again.")}
    finally{wait(false);window.scrollTo(0,0)}
  }
  useEffect(()=>{run(async()=>"")},[]);
  const owner=state?.owner,tasks=state?.tasks||[];
  const own=tasks.find(t=>t.mine&&t.id.startsWith("self-"));
  const startOwn=()=>run(async()=>{
    const task=await api("startOwn");
    set(await api("list"));open(task);return false;
  });
  const withdraw=t=>run(async()=>{
    if(!confirm(owner?"Delete this assignment and all its stored answers? This cannot be undone.":"Remove your stored answers and close this task? Contact the organiser about any copies already exported."))return false;
    await api(owner?"delete":"withdraw",{id:t.id,version:t.version});
    return owner?"Assignment deleted.":"Task withdrawn. Stored answers removed from the portal.";
  });
  return <>
    <header><div className="wrap bar"><div className="brand">
      <svg viewBox="0 0 42 42" width="41" height="41" aria-hidden="true"><path d="M6 25L17 6L35 15L25 36Z" fill="none" stroke="currentColor" strokeWidth="2"/>
      <circle cx="6" cy="25" r="5"/><circle cx="17" cy="6" r="5"/><circle cx="25" cy="36" r="5"/><circle cx="35" cy="15" r="6" fill="#f1b454"/></svg>
      DDCB <span>Research pilot</span></div><a href="/signout-with-chatgpt" target="_top">Sign out</a></div></header>
    <main className="wrap">
      {message&&<div className="notice" role="alert">{message}</div>}
      <fieldset disabled={busy} className="desk">
      {!state? <article><h2>{busy?"Opening your study…":"Study unavailable"}</h2>{!busy&&<button onClick={()=>location.reload()}>Try again</button>}</article>:
       owner&&active==="studio"?<Studio api={api} close={()=>run(async()=>"")}/>:
       active ? active==="new"?<article><button className="plain" onClick={()=>open(null)}>Cancel</button><Assign run={run}/></article>:
        owner&&!(active.id?.startsWith("self-")&&active.status!=="submitted")?<article><button className="plain" onClick={()=>open(null)}>All assignments</button>
        <div className="eyebrow">{active.study} · {active.code}</div><details><summary>Agreed study terms</summary><pre>{active.terms}</pre></details><Result task={active}/></article>:
        <Work task={active} run={run} leave={()=>{open(null);say("")}}/>:
        <>
        <div className="bar hero"><div><div className="eyebrow">{owner?"Organiser workspace":"Private workspace"}</div>
        <h1>{owner?"Study assignments":"Your study tasks"}</h1>
        <p>{owner?"Create your own pack or assign contributions and blind reviews. Other people’s drafts stay private.":"Open your assignment below. Save a draft whenever you need a break."}</p></div>
        {owner&&<div className="bar"><button onClick={()=>{say("");open("studio")}}>Study workspace</button><button className="outline" onClick={()=>{say("");open("new")}}>+ Assign a task</button></div>}</div>
        {owner&&(own||!tasks.some(t=>t.study==="FEAS-01"))&&<article>
          <div className="eyebrow">FEAS-01 · P01 · Organiser contribution</div>
          <h2>{own?.status==="submitted"?"Your dot pack is submitted":"Your first dot pack"}</h2>
          <p>{own?.status==="submitted"?"Your answers are locked. Use this pack for feasibility only.":"Write 4–8 observations first. Add your explanation separately. Save a draft at any step. This pack stays separate from independent research."}</p>
          {!own&&<p>Starting creates a private task on this account. Allow seven days for submission and delete records within 90 days.</p>}
          <button onClick={startOwn}>{own?.status==="submitted"?"View my dot pack":own?"Resume my dot pack":"Start my dot pack"}</button>
        </article>}
        {owner&&<div className="metrics">{[["Assigned",tasks.length],["In progress",tasks.filter(t=>t.status==="draft").length],["Submitted",tasks.filter(t=>t.status==="submitted").length]].map(([k,v])=><div key={k}>{k}<strong>{v}</strong></div>)}</div>}
        <article><div className="bar"><h2>{owner?"Participant register":"Assignments"}</h2><button className="plain" onClick={()=>run(async()=>"")}>Refresh</button></div>
        {!tasks.length&&<div className="empty"><h3>{owner?"Start with one private assignment":"No assignments yet"}</h3>
        <p>{owner?"Use the participant’s sign-in email. Assign the task here, then grant viewer access in Sites and share the same portal address privately.":"Check that you signed in with your invited email. Ask the organiser to confirm your assignment if it is missing."}</p></div>}
        {tasks.map(t=><div key={t.id} className="item bar"><div><b>{labels[t.role]}</b><p>{t.study} · {t.code} · {new Date(t.updated).toLocaleDateString()}</p></div>
          <div className="bar"><span className="pill">{t.status}</span>
          {(owner?t.status==="submitted":["invited","draft"].includes(t.status))&&
            <button onClick={()=>run(async()=>{open(await api("open",{id:t.id}));return false})}>{owner?"Inspect":t.status==="draft"?"Resume":"Start"}</button>}
          {(owner||t.status!=="withdrawn")&&<button className="plain" onClick={()=>withdraw(t)}>{owner?"Delete":"Withdraw"}</button>}</div>
        </div>)}</article>
        {owner?<aside><h3>Invite participants privately</h3><p>Grant viewer access separately. This link does not grant access on its own. Check codes before sharing. Never share editor access with participants.</p>
        <Copy title="Copy portal link" value={typeof window!=="undefined"?window.location.origin+"/":""}/></aside>:
        <p>Withdraw removes your answers from the portal. Contact your organiser about any copies already exported.</p>}
        </>}
      </fieldset>
      <footer>Disparate Dot Connection Benchmark · Private pilot</footer>
    </main></>
}
