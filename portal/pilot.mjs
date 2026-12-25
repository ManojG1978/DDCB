import {operate, StudyError} from "./operations.mjs";
// Only the trusted server adapter supplies the authenticated identity.
class Invalid extends Error {}
function need(condition, message = "Check the information and try again.") {
  if (!condition) throw new Invalid(message);
}
function clean(s, max = 3000, optional = false) {
  need(typeof s === "string" && s.length <= max && (optional || s.trim()));
  return s.trim();
}
function identifier(s) {
  const code = clean(s, 40).toUpperCase();
  need(/^[A-Z0-9][A-Z0-9_-]*$/.test(code), "Use letters, digits, underscores or hyphens for codes.");
  return code;
}
export function reviewTask(rows) {
  need(Array.isArray(rows) && rows.length && rows.length <= 60, "Assign 1–60 responses.");
  const seen = new Set();
  return rows.map(r => {
    const token = clean(r.token,128);
    need(!seen.has(token), "Each answer needs a different token.");
    seen.add(token);
    clean(r.prompt,12000); clean(r.answer,6000);
    return {token, prompt:r.prompt, answer:r.answer};
  });
}
export function validate(task, value, final) {
  if (task.role === "review") {
    const rows = JSON.parse(task.task);
    need(Array.isArray(value) && value.length === rows.length);
    return value.map(row => {
      const result = {reason:clean(row.reason,3000,!final)};
      for (const key of ["support","alternatives","integration"]) {
        need([0,1,2].includes(row[key]) || (!final && row[key] === null), "Rate every question.");
        result[key] = row[key];
      }
      return result;
    });
  }
  need(Array.isArray(value.dots) && value.dots.length >= 4 && value.dots.length <= 8);
  const out = {dots:value.dots.map(d => clean(d,1500,!final))};
  for (const k of ["idea","rival","test","flip","extra","domain","source_record"])
    out[k] = clean(value[k],3000,!final);
  need(["none","assisted"].includes(value.assistance) || (!final && value.assistance === ""));
  need(typeof value.unpublished === "boolean" || (!final && value.unpublished === null));
  need(Number.isInteger(value.key) && value.key >= (final?1:0) && value.key <= out.dots.length);
  if (final) {
    const distinct = [...out.dots,out.idea,out.rival,out.flip,out.extra].map(s=>s.toLowerCase());
    need(new Set(distinct).size === distinct.length, "Use distinct observations and explanations.");
  }
  return {...out, key:value.key, unpublished:value.unpublished, assistance:value.assistance};
}
function view(r, owner) {
  const {id,study,code,role,status,version,updated,terms} = r;
  const base = {id,study,code,role,status,version,updated,terms};
  if (status === "withdrawn" || (owner && status !== "submitted")) return base;
  if (owner) {
    const draft = JSON.parse(r.draft);
    if (role === "review") {
      const rows = JSON.parse(r.task).map((row,i)=>({...row,...draft[i]}));
      return {...base, result:{reviewer:code, rows}};
    }
    const origin = id.startsWith("self-")?"organiser":draft.assistance === "none" && draft.unpublished ? "human":"assisted";
    return {...base,result:{origin,families:[{...draft,author_code:code,consent:true}]}};
  }
  // Never expose the operator's matching tokens to the reviewer.
  return {...base, rows:JSON.parse(r.task).map(({prompt,answer})=>({prompt,answer})),
          draft:r.draft?JSON.parse(r.draft):null};
}
export async function handle(request, db, ownerEmail, user, env={}) {
  const reply = (data,status=200) => Response.json(data,{status,headers:{
    "Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"
  }});
  if (!user?.userId || !user?.email || !ownerEmail) return reply({error:"Sign in with your invited account."},401);
  if (request.method !== "POST" || request.headers.get("x-ddcb") !== "pilot" ||
      request.headers.get("content-type") !== "application/json" ||
      request.headers.get("origin") !== new URL(request.url).origin)
    return reply({error:"Use the study page to continue."},403);
  const email = user.email.trim().toLowerCase();
  const owner = email === ownerEmail.trim().toLowerCase();
  const query = (sql,...params)=>db.prepare(sql).bind(...params);
  try {
    const raw = await request.text();
    need(raw.length <= 500000,"This assignment is too large. Use a smaller panel.");
    const body = JSON.parse(raw);
    if (body.action === "organiser") {
      if (!owner) return reply({error:"Organiser access required."},403);
      return reply(await operate(db,body,env,email));
    }
    const now = Date.now();
    const conflict = "This task changed or is unavailable. Refresh before continuing.";
    if (body.action === "list") {
      const cols = "id,study,code,role,status,version,updated";
      const rows = owner ? await query("SELECT "+cols+",participant=? AS mine FROM assignments ORDER BY updated DESC",email).all()
        : await query("SELECT "+cols+" FROM assignments WHERE participant=? ORDER BY updated DESC",email).all();
      return reply({owner,tasks:rows.results});
    }
    if(body.action==="startOwn"){
      if(!owner)return reply({error:"Organiser access required."},403);
      const date=days=>new Date(now+days*86400000).toISOString().slice(0,10);
      const terms="Organiser contribution · FEAS-01 · Started "+date(0)+" UTC. Aim to submit by "+date(7)+". Delete the assignment and working copies by "+date(90)+" (manual).\n\nThis private feasibility exercise tests whether observations support unexpected, testable explanations. Write independently without AI. Use unpublished material you can share. Omit identifying or confidential details.\n\nThe service stores your sign-in email, task details and saved text. Administrators may access drafts. Intake reviewers may inspect your submission. Give solvers only screened observations. Obtain separate approval before external model use or publication. Use Delete in your register to remove the task and linked panel. Handle exported copies separately.";
      await query("INSERT INTO assignments (id,study,participant,code,role,terms,task,status,version,updated) SELECT ?,'FEAS-01',?,'P01','contribute',?,'[]','invited',0,? WHERE NOT EXISTS(SELECT 1 FROM assignments WHERE study='FEAS-01') AND NOT EXISTS(SELECT 1 FROM rounds WHERE study='FEAS-01') ON CONFLICT DO NOTHING",
        "self-"+crypto.randomUUID(),email,terms,now).run();
      const own=await query("SELECT * FROM assignments WHERE study='FEAS-01' AND participant=? AND role='contribute' AND id LIKE 'self-%'",email).first();
      need(own,"FEAS-01 is already in use. Check the register.");
      return reply(view(own,own.status==="submitted"));
    }
    if (body.action === "assign" && owner) {
      const participant = clean(body.email,254).toLowerCase();
      need(participant !== email && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(participant),"Use a different participant’s sign-in email.");
      const role = body.role;
      need(["review","contribute"].includes(role));
      need(!await query("SELECT 1 FROM rounds WHERE study=? AND cohort IS NOT NULL",identifier(body.study)).first(),
        "This family is frozen. Use its cohort workflow.");
      const task = JSON.stringify(role === "review"?reviewTask(body.rows):[]);
      need(new TextEncoder().encode(task).length < 750000);
      const result = await query("INSERT INTO assignments (id,study,participant,code,role,terms,task,status,version,updated) VALUES(?,?,?,?,?,?,?,'invited',0,?) ON CONFLICT DO NOTHING",
        crypto.randomUUID(), identifier(body.study), participant,identifier(body.code),role,
        clean(body.terms,4000),task,now).run();
      need(result.meta.changes === 1,"This person or code is already assigned in this study.");
      return reply({ok:true});
    }
    const id = clean(body.id,80);
    const row = owner ? await query("SELECT * FROM assignments WHERE id=?",id).first()
      : await query("SELECT * FROM assignments WHERE id=? AND participant=?",id,email).first();
    need(row, conflict);
    const self=owner && row.participant===email && row.role==="contribute" && row.id.startsWith("self-");
    if (body.action === "open") return reply(view(row,owner&&(!self||row.status==="submitted")));
    need(row.version === body.version, conflict);
    let result;
    if(row.role==="contribute" && ((owner && body.action==="delete")||(!owner&&body.action==="withdraw"&&row.status!=="withdrawn"))){
      // Linked submissions and derived automatic panels leave the active database together.
      const remove=owner?query("DELETE FROM assignments WHERE id=? AND version=?",id,row.version):
        query("UPDATE assignments SET draft=NULL,status='withdrawn',version=version+1,updated=? WHERE id=? AND version=?",now,id,row.version);
      const guard="study=? AND json_extract(payload,'$.source')=? AND EXISTS(SELECT 1 FROM assignments WHERE id=? AND version=?)";
      const values=[row.study,id,id,row.version];
      const batch=await db.batch([
        query("DELETE FROM assignments WHERE id IN (SELECT j.value FROM rounds,json_each(payload,'$.assignments') j WHERE "+guard+
          " UNION ALL SELECT k.value FROM rounds,json_each(payload,'$.archives') a,json_each(a.value,'$.ids') k WHERE "+guard+")",...values,...values),
        query("DELETE FROM rounds WHERE "+guard,...values),remove]);
      result=batch.at(-1);
    } else if (owner && body.action === "delete") {
      result = await query("DELETE FROM assignments WHERE id=? AND version=?",id,row.version).run();
    } else if (!owner && body.action === "withdraw" && row.status !== "withdrawn") {
      result = await query("UPDATE assignments SET draft=NULL,task='[]',status='withdrawn',updated=?,version=version+1 WHERE id=? AND participant=? AND version=?",now,id,email,row.version).run();
    } else {
      need((!owner||self) && ["save","submit"].includes(body.action) && ["invited","draft"].includes(row.status),conflict);
      const final = body.action === "submit";
      need(body.consent === true,"Confirm the study terms before saving.");
      const draft = JSON.stringify(validate(row,body.value,final));
      result = await query("UPDATE assignments SET draft=?,status=?,updated=?,version=version+1 WHERE id=? AND participant=? AND version=?",
        draft,final?"submitted":"draft",now,id,email,row.version).run();
    }
    need(result.meta.changes === 1, conflict);
    return reply({ok:true});
  } catch(e) {
    return reply({error:e instanceof Invalid || e instanceof StudyError?e.message:"Could not complete this request. Check the form and try again."},400);
  }
}
