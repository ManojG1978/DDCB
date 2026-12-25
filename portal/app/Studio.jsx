"use client";
import {useEffect,useState} from "react";
import Cohorts from "./Cohorts";

const number=x=>x==null?"—":x.toFixed(2);
const range=pair=>pair[0]===pair[1]?number(pair[0]):pair.map(number).join(" – ");
const form=e=>Object.fromEntries(new FormData(e.currentTarget));
const lines=s=>s.trim().split(/\r?\n/).filter(s=>s.trim()).map(x=>x.trim().split(/\s+/));
const stamp=t=>new Date(t).toLocaleString();
function Register({act,sources}){
  const [source,choose]=useState("");
  const entry=sources.find(x=>x.id===source);
  return <form onSubmit={e=>{
    e.preventDefault();const d=form(e);
    act("create",{...d,source,screened:!!entry,prompt:entry?entry.prompt:d.prompt,approved:true,counts:lines(d.counts).map(([key,n])=>[key,Number(n)])});
  }}>
    <h2>Register one family</h2>
    <p>Use the exact study code of the contributor assignment to exclude that account. Use one family per study and the same evidence for every model.</p>
    <label>Source<select value={source} onChange={e=>choose(e.target.value)}>
      <option value="">Manual or practice material</option>
      {sources.map(x=><option key={x.id} value={x.id}>{x.study} · {x.code} · {x.organiser?"Organiser · feasibility only":"submitted observations"}</option>)}
    </select></label>
    <label>Study code<input key={source} name="study" required readOnly={!!entry} defaultValue={entry?.study} maxLength={40}/></label>
    {entry?<><h3>Reference prompt</h3>
    <p>Check this against the original first. Give only this exact text to independent solvers. Return here with their coded counts.</p>
    <pre>{entry.prompt}</pre>
    <label className="choice"><input type="checkbox" required/>Independent intake review complete. These observations are safe to share in shuffled order.</label></>:
    <label>Screened solver prompt<textarea name="prompt" required maxLength={5000} placeholder="Include the question and observations only. Ask for one answer in 180 words or fewer."/></label>}
    <label>Reference mechanism counts<textarea key={source} name="counts" required placeholder={"ATTENTION 15\nPRACTICE 5"}/></label>
    <p>One code and positive count per line. Freeze these independent human counts before collecting answers. Use fictional counts only in labelled practice studies.</p>
    <label>Reviewer terms and contact instructions<textarea name="terms" required maxLength={4000}/></label>
    <label className="choice"><input type="checkbox" required/>I have permission to use this screened prompt. It excludes author notes, contact details and private answer keys.</label>
    <button>Freeze family</button>
  </form>;
}
function Collection({s,act}){
  const [live,toggle]=useState(false);
  return <>
    <article><h2>Collect responses</h2>
      <p>The exact screened prompt is shown below. Execution sends only this text and model settings to the selected provider.</p>
      <pre>{s.prompt}</pre>
      {s.history.map((h,i)=><p key={i}>{stamp(h.time)} · {h.label} · {h.status}</p>)}
      {s.pending?<><p>Attempt reserved. Check provider records before repeating a missing response.</p><button onClick={()=>act("abandon")}>Mark interrupted after two minutes</button></>:
      s.expected&&s.answers.length===s.expected.length?<p>All registered responses collected. Check the masked copies below.</p>:<form key={s.answers.length} onSubmit={e=>{
        e.preventDefault();const data=form(e);
        if(live&&!confirm("Send the displayed prompt to "+data.provider+" for one billable request?"))return;
        act(live?"run":"add",{...data,confirm:live});
      }}>
        <label>Response source<select onChange={e=>toggle(e.target.value==="live")} value={live?"live":"manual"}>
          <option value="manual">Enter a locked response</option>
          <option disabled={!s.providers.length} value="live">Run one model</option>
        </select></label>
        {!s.providers.length&&<div className="notice">Paid runs are off. You can use previously collected or fictional practice answers.</div>}
        <label>Private system and trial label{s.expected?<select name="label" required>
          {s.expected.filter(l=>!s.answers.some(a=>a.label===l)).map(l=><option key={l}>{l}</option>)}
        </select>:<input name="label" required maxLength={100} placeholder="System A, trial 1"/>}</label>
        {live?<><label>Provider<select name="provider">{s.providers.map(k=><option key={k}>{k}</option>)}</select></label>
          <label>Exact model ID<input name="model" required/></label>
          <label className="choice"><input type="checkbox" required/>I have provider-specific consent and budget approval for this prompt.</label></>:
          <label>Original answer · up to 180 words<textarea name="answer" required maxLength={6000}/></label>}
        <button>{live?"Confirm one paid request":"Add response"}</button>
      </form>}
    </article>
    {!!s.answers.length&&!s.pending&&(!s.expected||s.answers.length===s.expected.length)&&<article>
      <h2>Check masking and assign reviewers</h2>
      <p>Compare each preview with its original. Remove identifying details only. Reviewers will see the prompt and the masked answer. Keep the meaning intact.</p>
      <form onSubmit={e=>{
        e.preventDefault();const d=form(e);
        if(!confirm("Lock these answers and assign this panel?"))return;
        act("allocate",{reviewers:lines(d.people).map(([code,email])=>({code,email})),n:Number(d.n),
          masked:Object.fromEntries(s.answers.map(a=>[a.token,d[a.token]])),approved:true});
      }}>
        {s.answers.map(a=><section key={a.token}>
          <details><summary>Original · {a.label}</summary><pre>{a.raw}</pre><pre>{JSON.stringify(a.metadata,null,2)}</pre></details>
          <label>Reviewer preview<textarea required maxLength={6000} name={a.token} defaultValue={a.masked}/></label>
        </section>)}
        <label>Ratings per answer<select name="n">{s.panelSize?<option>{s.panelSize}</option>:<><option>3</option><option>5</option></>}</select></label>
        <label>Reviewer codes and sign-in emails<textarea required name="people" placeholder={"R1 person1@example.org\nR2 person2@example.org\nR3 person3@example.org"}/></label>
        <p>One per line. Tasks are balanced automatically. Grant viewer access separately after assignment.</p>
        <label className="choice"><input type="checkbox" required/>I checked for personal details, source clues and conflicts, including alternate accounts.</label>
        <button>Allocate panel</button>
      </form>
    </article>}
  </>;
}
function Analytics({s,act}){
  const ready=s.answers.filter(a=>a.score.count===s.n);
  const resolved=ready.filter(a=>a.score.C!=null), successes=resolved.filter(a=>a.score.C===100);
  const split=ready.filter(a=>a.score.split.length);
  return <>
    <div className="metrics">
      <div>Rated<strong>{ready.length} / {s.answers.length}</strong></div>
      <div>Disputed<strong>{split.length}</strong></div>
      <div>Verified outcomes<strong>{resolved.length} / {s.answers.length}</strong></div>
    </div>
    <article><h2>Review progress</h2>
      {s.panel.map(p=><p key={p.code}>{p.code} · {p.status} · {p.size} responses</p>)}
      {s.panel.length!==s.assignments.length||s.panel.some(p=>p.status==="withdrawn")?<div className="notice">Missing or withdrawn review. Affected scores are withheld. Use a fresh panel.</div>:null}
      <h3>Family results</h3>
      {s.archives?.map((a,i)=><p key={i}>Earlier panel · {stamp(a.time)} · {a.codes.join(", ")} · {a.reason}</p>)}
      <p>{successes.length} supported among {resolved.length} resolved. These are individual answers to one family. No population ranking is implied.</p>
      <div style={{overflowX:"auto"}}><table><thead><tr>{["System / trial","Ratings","A","B","C","Primary"].map(h=><th key={h}>{h}</th>)}</tr></thead>
      <tbody>{s.answers.map(({token,label,score:q})=><tr key={token}><td>{label}</td><td>{q.count}/{s.n}</td><td>{number(q.A)}</td><td>{number(q.B)}</td><td>{number(q.C)}</td><td>{q.profiles?range(q.profiles[0]):"Withheld"}</td></tr>)}</tbody></table></div>
      <p>A measures analysis, B grounded creativity and C verification. A range reflects missing outcomes. A dash means unavailable.</p>
      {s.needsPanel&&(s.archives?.length||0)<3&&<form onSubmit={e=>{
        e.preventDefault();const d=form(e);
        if(confirm("Re-rate every response using the same locked material? Earlier reviews remain in the register.")){
          act("repeat",{reason:d.reason,n:s.n,reviewers:lines(d.people).map(([code,email])=>({code,email}))});
        }
      }}>
        <h3>Fresh independent review</h3>
        <p>A rating is missing or disputed. Use new people. All responses will be rated again without changing the earlier records.</p>
        <label>Reason for a fresh panel<textarea name="reason" required/></label>
        <label>New reviewer codes and emails, one pair per line<textarea name="people" required/></label>
        <button>Assign fresh panel</button>
      </form>}
    </article>
    {s.answers.map((a,i)=>{
      const q=a.score;
      return <article key={a.token}>
        <h2>Decision {i+1} · {a.label}</h2>
        <details><summary>Prompt and reviewed text</summary><pre>{s.prompt}</pre><pre>{a.masked}</pre></details>
        {a.ratings.map((r,j)=><p key={j}>Support {r.support} · Alternatives {r.alternatives} · Integration {r.integration} · {r.reason}</p>)}
        {q.split.length>0&&<div className="notice">Disagreement on {q.split.join(", ")}. Preserve the original ratings and arrange a new independent panel. The index stays withheld.</div>}
        {q.count<s.n?<p>Waiting for all assigned ratings.</p>:!a.coding?
        <form onSubmit={e=>{e.preventDefault();const d=form(e);if(confirm("Lock the independently agreed code and test?"))act("code",{...d,novel:!!d.novel,token:a.token})}}>
          <p>Record the decision of independent coders. Compare mechanisms with the frozen inventory. Keep provider labels away from coders.</p>
          <label>Mechanism code<input name="cluster" required/></label>
          <label className="choice"><input name="novel" type="checkbox"/>Independent coders confirmed a new mechanism.</label>
          <label>Coding decision and reasoning<textarea name="note" required/></label>
          <label>Verification criterion before seeing the outcome<textarea name="criterion" required/></label>
          <button>Lock coding</button>
        </form>:<>
          <p>{a.coding.cluster} · {q.matches} of {q.total} matches · rarity {number(q.rarity)}% · 95% Wilson interval {range(q.interval)}%</p>
          <p>{a.coding.note}</p><p>Criterion · {a.coding.criterion}</p>
          <h3>Outcome · {a.coding.status}</h3>
          {q.profiles&&<p>Primary {range(q.profiles[0])} · Equal {range(q.profiles[1])} · Discovery first {range(q.profiles[2])}</p>}
          {a.history.map((h,j)=><p key={j}>{stamp(h.time)} · {h.status} {h.verifier} {h.evidence}</p>)}
          {q.C===null&&<form onSubmit={e=>{e.preventDefault();const d=form(e);if(confirm("Record this outcome? Supported and refuted outcomes are final."))act("verify",{...d,token:a.token})}}>
            <label>Independent verifier code<input name="verifier" required/></label>
            <label>Outcome<select name="status"><option>inconclusive</option><option>untestable</option><option>supported</option><option>refuted</option></select></label>
            <label>Evidence reference or reason<textarea name="evidence" required/></label>
            <button>Record verification</button>
          </form>}
        </>}
      </article>;
    })}
  </>;
}
export default function Studio({api,close}){
  const [cohort,choose]=useState(null),[sources,setSources]=useState([]);
  const [studies,list]=useState([]),[study,set]=useState(null),[busy,wait]=useState(false),[error,warn]=useState("");
  async function act(op,data={}){
    wait(true);warn("");
    try{
      let id=data.study||study?.study;
      if(!["list","read"].includes(op)){
        const out=await api("organiser",{op,study:id,revision:study?.revision,...data});
        if(out.deleted)id=null;
      }
      list((await api("organiser",{op:"list"})).studies);
      setSources((await api("organiser",{op:"sources"})).sources);
      set(id?await api("organiser",{op:"read",study:id}):null);
    }catch(e){warn(e.message)}
    finally{wait(false);window.scrollTo(0,0)}
  }
  useEffect(()=>{act("list")},[]);
  if(cohort!==null)return <Cohorts api={api} id={cohort} choose={choose} openFamily={id=>{choose(null);act("read",{study:id})}}/>;
  return <fieldset className="desk" disabled={busy}>
    <button className="plain" onClick={close}>Participant register</button>
    <h1>Study workspace</h1>
    <button onClick={()=>choose(study?.cohort||"")}>{study?.cohort?"Return to "+study.cohort:"Cohorts and comparisons"}</button>
    <div className="actions">
      {studies.map(id=><button key={id} className="outline" onClick={()=>act("read",{study:id})}>{id}</button>)}
      <button onClick={()=>{set(null);warn("")}}>New family</button>
    </div>
    {busy&&<p role="status">Updating study…</p>}
    {error&&<div role="alert" className="notice">{error}</div>}
    {!study?<article><Register act={act} sources={sources}/></article>:<div key={study.study+"-"+study.revision}>
      <div className="bar"><h2>{study.study}</h2><button onClick={()=>act("read")}>Refresh</button></div>
      <details><summary>Frozen reference counts</summary><pre>{JSON.stringify(study.inventory,null,2)}</pre></details>
      {study.cohort&&<p>{study.cohort} · {study.answers.length} of {study.expected.length} answers collected · {study.panelSize} ratings each</p>}
      {study.phase==="collect"?<Collection s={study} act={act}/>:<Analytics s={study} act={act}/>}
      <button className="plain" onClick={()=>{if(confirm("Permanently delete this family, its assigned reviews and all decisions? Original contributions remain separate."))act("purge",{confirm:study.study})}}>Delete family and panel</button>
    </div>}
  </fieldset>;
}
