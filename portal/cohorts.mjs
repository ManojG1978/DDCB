// Reports contain codes and numbers, never prompts, ratings text or addresses.
const average=xs=>xs.reduce((a,b)=>a+b,0)/xs.length;
const complete=xs=>xs.every(Number.isFinite)?average(xs):null;
export const labelsFor=plan=>plan.systems.flatMap(name=>
  Array.from({length:plan.repeats},(_,i)=>name+" / "+(i+1)));

function compareFamily(scores){
  const rated=scores.filter(x=>x?.count===x?.target && x?.target);
  const resolved=scores.filter(x=>Number.isFinite(x?.C));
  return {
    collected:scores.filter(Boolean).length, rated:rated.length,
    split:rated.filter(x=>x.split.length).length,
    resolved:resolved.length, supported:resolved.filter(x=>x.C===100).length,
    A:complete(scores.map(x=>x?.A)), B:complete(scores.map(x=>x?.B)), C:complete(scores.map(x=>x?.C)),
    profiles:scores.every(x=>x?.profiles)?[0,1,2].map(p=>[0,1].map(k=>average(scores.map(x=>x.profiles[p][k])))):null,
    index:complete(scores.map(x=>x?.index))
  };
}
const metrics=["A","B","C","index"];
function paired(xs){
  if(!xs.every(Number.isFinite))return null;
  const n=xs.length,delta=average(xs),result={delta,
    leaveOneOut:xs.map(x=>(delta*n-x)/(n-1)), byFamily:xs};
  // Descriptive percentile interval only. Resample the same family indices for all trials.
  let seed=17;
  const samples=Array.from({length:10000},()=>{
    let total=0;
    for(let i=0;i<n;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      total+=xs[Math.floor(seed/4294967296*n)];
    }
    return total/n;
  }).sort((a,b)=>a-b);
  result.bootstrap95=[samples[249],samples[9749]];
  return result;
}
export function compare(plan,rows){
  const systems=plan.systems.map(name=>{
    const families=rows.map(row=>compareFamily(Array.from({length:plan.repeats},(_,i)=>
      row.scores?.find(x=>x.label===name+" / "+(i+1)))));
    const totals=Object.fromEntries(["collected","rated","split","resolved","supported"].map(k=>
      [k,families.reduce((a,f)=>a+f[k],0)]));
    const means=Object.fromEntries(metrics.map(k=>[k,complete(families.map(f=>f[k]))]));
    const bounds=families.every(f=>f.profiles)?[0,1,2].map(p=>[0,1].map(k=>average(families.map(f=>f.profiles[p][k])))):null;
    return {name,...totals,...means,bounds,families};
  });
  const pairs=systems.flatMap((left,i)=>systems.slice(i+1).map(right=>({
    left:left.name,right:right.name,
    ...Object.fromEntries(metrics.map(k=>[k,paired(left.families.map((f,j)=>{
      const r=right.families[j];
      return f[k]===null||r[k]===null?null:f[k]-r[k];
    }))]))
  })));
  return {systems,pairs,expected:rows.length*plan.repeats};
}

export async function cohortAction(db,b,read,check,code,str){
  const sql=(q,...args)=>db.prepare(q).bind(...args);
  const plans=async()=> (await db.prepare("SELECT id FROM cohorts ORDER BY id").all()).results.map(x=>x.id);
  if(b.op==="cohorts"){
    const candidates=(await db.prepare("SELECT study,revision,json_extract(payload,'$.source') AS source FROM rounds WHERE cohort IS NULL AND json_array_length(payload,'$.answers')=0 AND json_array_length(payload,'$.history')=0 AND json_extract(payload,'$.pending') IS NULL ORDER BY study").all()).results;
    return {plans:await plans(),candidates:candidates.map(({study,revision,source})=>({study,revision,organiser:!!source?.startsWith("self-"),human:!!source&&!source.startsWith("self-")}))};
  }
  const id=code(b.id);
  if(b.op==="freeze"){
    const selected=b.families, systems=b.systems.map(name=>str(name,60)), repeats=b.repeats;
    check(selected.length>=2&&selected.length<=12&&new Set(selected.map(f=>f.study)).size===selected.length,"Choose 2–12 distinct families.");
    check(systems.length>=2&&new Set(systems.map(x=>x.toLowerCase())).size===systems.length&&
      Number.isInteger(repeats)&&repeats>0&&systems.length*repeats<=12,"Use distinct system names. At most 12 answers per family.");
    check([3,5].includes(b.n)&&b.approved===true,"Confirm the pilot protocol.");
    const families=[],seen=new Set();
    for(const f of selected){
      const row=await sql("SELECT * FROM rounds WHERE study=? AND cohort IS NULL",f.study).first();
      check(row&&row.revision===f.revision,"Family changed. Refresh the roster.");
      const r=JSON.parse(row.payload);
      check(!r.pending&&!r.history.length&&!r.answers.length&&r.phase==="collect","Start with untouched families.");
      check(!b.human||(r.source&&!r.source.startsWith("self-")),"Independent pilots require screened outside submissions.");
      // Linked prompts shuffle and renumber the same observations at intake.
      const normal=r.prompt.toLowerCase().split(/\r?\n/)
        .map(line=>line.replace(/^\s*\d+\.\s+/,"").replace(/\s+/g," ").trim())
        .filter(Boolean).sort().join("\n");
      check(!seen.has(normal),"Duplicate prompt. Use distinct independent families.");seen.add(normal);
      families.push(row.study);
    }
    const plan={id,families,systems,repeats,n:b.n,human:b.human===true,protocol:str(b.protocol),created:Date.now()};
    // A failed revision guard violates NOT NULL and rolls back the entire D1 batch.
    const statements=selected.map(f=>sql("UPDATE rounds SET cohort=?,revision=revision+1 WHERE study=? AND revision=? AND cohort IS NULL",id,f.study,f.revision));
    statements.push(sql("INSERT INTO cohorts(id,plan) SELECT ?,CASE WHEN (SELECT count(*) FROM rounds WHERE cohort=?)=? THEN ? ELSE NULL END",id,id,families.length,JSON.stringify(plan)));
    try{await db.batch(statements)}catch{check(false,"Code already used or roster changed. Refresh and retry.");}
    return {id};
  }
  const saved=await sql("SELECT plan FROM cohorts WHERE id=?",id).first();
  check(saved,"Unknown cohort.");
  const plan=JSON.parse(saved.plan);
  if(b.op==="retire"){
    check(b.confirm===id,"Confirm the cohort code.");
    const result=await sql("DELETE FROM cohorts WHERE id=? AND NOT EXISTS(SELECT 1 FROM rounds WHERE cohort=?)",id,id).run();
    check(result.meta.changes===1,"Delete the linked families first. Retain authorised audit records.");
    return {deleted:true};
  }
  check(b.op==="report");
  const rows=[];
  for(const study of plan.families){
    const found=await sql("SELECT revision FROM rounds WHERE study=? AND cohort=?",study,id).first();
    if(!found){rows.push({study,phase:"removed",scores:[],missing:labelsFor(plan)});continue}
    const r=await read(study);
    const scores=r.answers.map(a=>({...a.score,label:a.label,target:plan.n}));
    const missing=labelsFor(plan).filter(l=>!scores.some(s=>s.label===l));
    const phase=r.pending?"reserved":missing.length?"collect":r.phase==="collect"?"allocate":
      r.needsPanel?"fresh panel":scores.some(x=>x.count!==plan.n)?"review":
      scores.some(x=>x.split.length)?"dispute":scores.some(x=>x.B===null)?"code":
      scores.some(x=>x.C===null)?"verify":"complete";
    rows.push({study,phase,scores,missing,attempts:r.history.length,revision:r.revision});
  }
  return {plan,rows,...compare(plan,rows),generated:Date.now(),seed:17,draws:10000};
}
