"use client";
import {useEffect,useState} from "react";

const fmt=x=>Number.isFinite(x)?x.toFixed(2):"—";
const range=a=>!a?"Withheld":a[0]===a[1]?fmt(a[0]):a.map(fmt).join(" to ");
const titles={A:"Analysis",B:"Creativity",C:"Discovery",index:"Primary"};
const stages={collect:"Collect responses",allocate:"Check masks",review:"Await reviews",code:"Lock codes",
  verify:"Verify outcomes",complete:"Complete",removed:"Removed",reserved:"Check run","fresh panel":"Fresh panel",dispute:"Review split"};

function NewPlan({candidates,send}){
  const [human,toggle]=useState(true);
  const options=candidates.filter(c=>!human||c.human);
  return <article>
    <h2>Plan a comparison</h2>
    <p>Register families first, then freeze the same systems, repeat count and panel size for every family before collecting any answers.</p>
    <form onSubmit={e=>{
      e.preventDefault();const f=new FormData(e.currentTarget);
      const selected=f.getAll("family");
      if(confirm("Freeze this roster? Its families cannot join another comparison."))send("freeze",{
        id:f.get("id"),human,approved:true,protocol:f.get("protocol"),systems:f.get("systems").trim().split("\n"),
        repeats:Number(f.get("repeats")),n:Number(f.get("ratings")),
        families:options.filter(c=>selected.includes(c.study)).map(({study,revision})=>({study,revision}))
      });
    }}>
      <label>Cohort code<input name="id" required maxLength={40} placeholder="PILOT-01"/></label>
      <label>Study type<select value={human?"human":"practice"} onChange={e=>toggle(e.target.value==="human")}>
        <option value="human">Human pilot · linked contributions only</option>
        <option value="practice">Practice / feasibility · organiser or manual sources allowed</option>
      </select></label>
      <fieldset key={String(human)}><legend>Choose 2–12 independent original families</legend>
      {options.map(c=><label className="choice" key={c.study}><input type="checkbox" name="family" value={c.study}/>{c.study} · {c.organiser?"Organiser":c.human?"Linked":"Manual"}</label>)}
      {options.length<2&&<p>Not enough eligible families. Go back to the family workspace and register untouched families.</p>}</fieldset>
      <label>System labels, one per line<textarea name="systems" required placeholder={"System A\nSystem B"}/></label>
      <div className="pair">
        <label>Trials per system<input name="repeats" type="number" min="1" max="6" defaultValue="1" required/></label>
        <label>Ratings per answer<select name="ratings"><option>3</option><option>5</option></select></label>
      </div>
      <p>Use at least two systems and at most 12 answers per family. Include version and settings in the protocol.</p>
      <label>Protocol and stopping rule<textarea name="protocol" required maxLength={2000} placeholder="Domains, model versions, budget, reference panel, exclusions and how to handle missing results"/></label>
      <label className="choice"><input type="checkbox" required/>These are independent originals. I checked consent, panel separation, human counts and prior exposure.</label>
      <button disabled={options.length<2}>Freeze comparison</button>
    </form>
  </article>;
}
function Report({report:r,openFamily,send}){
  const {plan:p,rows,systems,pairs,expected}=r;
  const [metric,setMetric]=useState("index");
  const total=expected*systems.length;
  const sum=k=>systems.reduce((n,s)=>n+s[k],0);
  const next=rows.find(x=>!["complete","removed","review","reserved"].includes(x.phase));
  function download(){
    const {protocol,...plan}=p;
    const link=document.createElement("a");
    link.href=URL.createObjectURL(new Blob([JSON.stringify({...r,plan},null,2)],{type:"application/json"}));
    link.download=p.id+"-comparison.json";link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }
  return <>
    <div className="bar"><h2>{p.id}</h2><span className="pill">{p.human?"Linked human pilot":"Practice only"}</span></div>
    <p>{rows.length} families · {systems.length} systems · {p.repeats} trials each · {p.n} ratings per response</p>
    <details><summary>Frozen protocol</summary><pre>{p.protocol}</pre></details>
    <div className="metrics">{[["Collected","collected"],["Fully rated","rated"],["Resolved","resolved"]].map(([name,k])=>
      <div key={k}>{name}<strong>{sum(k)} / {total}</strong></div>)}</div>
    <div className="bar hidePrint">
      {next&&<button onClick={()=>openFamily(next.study)}>Continue {next.study}</button>}
      <button className="outline" onClick={()=>send("report",{id:p.id})}>Refresh report</button>
      <button className="outline" onClick={download}>Save summary JSON</button>
      <button className="outline" onClick={()=>window.print()}>Print report</button>
    </div>
    <article>
      <h2>Family queue</h2>
      <p>Open a family to work on its next step. Every registered family stays in the denominator, including removed families.</p>
      {rows.map(r=><div key={r.study} className="item bar"><div><b>{r.study}</b> · {stages[r.phase]}
        <p>{r.scores.length} responses · {r.scores.filter(q=>q.count===p.n).length} fully rated · {r.attempts||0} logged model attempts</p>
        {!!r.missing.length&&<small>Missing · {r.missing.join(", ")}</small>}</div>
        {r.phase!=="removed"&&<button className="outline hidePrint" onClick={()=>openFamily(r.study)}>Open {r.study}</button>}</div>)}
    </article>
    <article>
      <h2>System comparison</h2>
      <p>Each family has equal weight. Trials are averaged inside families. Missing outcomes create a range. Missing responses or disputed ratings block the affected totals.</p>
      <div className="scroll"><table><thead><tr>{["System","A","B","C","Primary","Equal","Discovery first","Supported / resolved","Disputes"].map(h=><th key={h}>{h}</th>)}</tr></thead>
      <tbody>{systems.map(s=><tr key={s.name}><th>{s.name}</th><td>{fmt(s.A)}</td><td>{fmt(s.B)}</td><td>{fmt(s.C)}</td>
        {[0,1,2].map(i=><td key={i}>{range(s.bounds?.[i])}</td>)}
        <td>{s.supported} / {s.resolved} of {expected}</td><td>{s.split}</td></tr>)}</tbody></table></div>
      <p>A measures analysis, B grounded creativity and C verified discovery. Primary weights are 30/50/20. Discovery first uses 30/20/50.</p>
    </article>
    <article>
      <h2>Paired differences</h2>
      <label>Measure<select value={metric} onChange={e=>setMetric(e.target.value)}>{Object.entries(titles).map(([k,t])=><option key={k} value={k}>{t}</option>)}</select></label>
      <p>Positive values favour the first system. Compare the same families and trials. A missing score withholds that pair’s estimate.</p>
      {pairs.map((pair,i)=>{
        const d=pair[metric];
        return <section key={i}><h3>{pair.left} minus {pair.right}</h3>
          {!d?<p>Waiting for complete matched scores.</p>:<>
          <p>Mean difference <b>{fmt(d.delta)}</b> · 95% bootstrap interval {range(d.bootstrap95)}</p>
          <div className="scroll"><table><thead><tr><th>Family</th><th>Difference</th><th>Mean without this family</th></tr></thead>
          <tbody>{rows.map((row,j)=><tr key={row.study}><td>{row.study}</td><td>{fmt(d.byFamily[j])}</td><td>{fmt(d.leaveOneOut[j])}</td></tr>)}</tbody></table></div>
          </>}
        </section>;
      })}
      <div className="notice">Exploratory only. Resampling {rows.length} families 10,000 times does not create more independent evidence. Check individual differences and sensitivity before drawing conclusions.</div>
      <p>Generated {new Date(r.generated).toLocaleString()}. Summary JSON omits text and email addresses. Keep codes and system labels private.</p>
    </article>
    {rows.every(x=>x.phase==="removed")&&<button className="plain hidePrint" onClick={()=>confirm("Delete the remaining comparison plan?")&&send("retire",{id:p.id,confirm:p.id})}>Delete empty plan</button>}
  </>;
}

export default function Cohorts({api,id,choose,openFamily}){
  const [data,set]=useState({plans:[],candidates:[]}),[report,show]=useState(null),[busy,wait]=useState(true),[error,warn]=useState("");
  async function send(op,args={}){
    wait(true);warn("");
    try{
      const call=(op,data)=>api("organiser",{op,...data});
      let selected=args.id;
      if(op==="freeze")selected=(await call(op,args)).id;
      if(op==="retire"){await call(op,args);selected=""}
      set(await call("cohorts"));
      show(selected?await call("report",{id:selected}):null);
      choose(selected||"");
    }catch(e){warn(e.message);show(null)}
    finally{wait(false);window.scrollTo(0,0)}
  }
  useEffect(()=>{send("report",{id})},[]);
  return <fieldset className="desk" disabled={busy}>
    <button className="plain hidePrint" onClick={()=>choose(null)}>Family workspace</button>
    <h1>Cohorts and comparisons</h1>
    <div className="actions hidePrint">{data.plans.map(k=><button key={k} className="outline" onClick={()=>send("report",{id:k})}>{k}</button>)}
    <button onClick={()=>send("cohorts")}>New comparison</button></div>
    {busy&&<p role="status">Updating comparison…</p>}
    {error&&<div role="alert" className="notice">{error}</div>}
    {report?<Report key={report.plan.id} report={report} send={send} openFamily={openFamily}/>:<NewPlan candidates={data.candidates} send={send}/>}
  </fieldset>;
}
