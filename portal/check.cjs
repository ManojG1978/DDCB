// Run only against the isolated loopback preview with fictional identities.
const { chromium }=require("playwright");
const assert=require("node:assert/strict");
const origin="http://127.0.0.1:8916";
(async()=>{
 const browser=await chromium.launch({channel:"chrome"});
 try {
  const study="T"+Date.now();
  const errors=[];
  async function person(name) {
    const context=await browser.newContext({viewport:{width:name==="writer"?390:1280,height:900}});
    await context.route("**/*",route=>{
      const url=new URL(route.request().url());
      if(url.origin!==origin)return route.abort();
      return route.continue({headers:{...route.request().headers(),
        "oai-authenticated-user-id":name,"oai-authenticated-user-email":name+"@example.invalid"}});
    });
    const p=await context.newPage();
    p.setDefaultTimeout(8000);
    p.on("pageerror",e=>errors.push(e.message));
    p.on("dialog",d=>d.accept());
    await p.goto(origin);
    return p;
  }
  const click=(p,name)=>p.getByRole("button",{name,exact:true}).click();
  const see=(p,word)=>p.getByText(word,{exact:false}).first().waitFor();
  const fill=(p,k,v)=>p.getByLabel(k).first().fill(v);
  const admin=await person("organiser");
  await see(admin,"Study assignments");
  await click(admin,"Start my dot pack");
  await see(admin,"What caught");
  await fill(admin,"Observation 1","Private fictional observation");
  await admin.getByRole("checkbox").check();
  await click(admin,"Save draft");await see(admin,"Draft saved");await admin.reload();
  await click(admin,"Resume my dot pack");
  assert.equal(await admin.getByLabel("Observation 1").inputValue(),"Private fictional observation");
  await click(admin,"All tasks");
  await admin.locator(".item").filter({hasText:"FEAS-01 · P01"}).getByRole("button",{name:"Delete"}).click();
  await see(admin,"Assignment deleted");
  for(const name of ["writer","judge"]){
    await click(admin,"+ Assign a task");
    await fill(admin,"Study code",study);
    await fill(admin,"Participant code",name);
    await fill(admin,"Participant’s",name+"@example.invalid");
    await fill(admin,"Study terms","Fictional terms");
    if(name==="judge"){
      await admin.locator("form select").first().selectOption("review");
      await fill(admin,"Paste the unfilled",JSON.stringify({rows:[{token:"not-for-reviewer",prompt:"Four observations",answer:"One suggestion"}]}));
    }
    await click(admin,"Assign privately");await see(admin,"Task assigned");
  }
  const w=await person("writer");
  const target=(p,name)=>p.locator(".item").filter({hasText:study+" · "+name});
  await target(w,"WRITER").getByRole("button",{name:"Start"}).click();
  await see(w,"What caught");
  assert(await w.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  for(let i=1;i<5;i++)await fill(w,"Observation "+i,"Observed "+i);
  await w.getByRole("checkbox").check();
  await click(w,"Save draft");await see(w,"Draft saved");await w.reload();
  await target(w,"WRITER").getByRole("button",{name:"Resume"}).click();
  assert.equal(await w.getByLabel("Observation 1").inputValue(),"Observed 1");
  await click(w,"Continue");
  for(const k of ["What might","What else","What comparison","Rewrite just","Which plausible"])await fill(w,k,k+" account");
  await w.getByLabel("Which observation").selectOption("3");
  await click(w,"Continue");
  await fill(w,"Topic","Art");await fill(w,"Where did","Synthetic");
  await w.getByLabel("How did").selectOption("none");
  await w.getByLabel("Has this").selectOption("no");
  await w.getByRole("checkbox").check();
  await click(w,"Submit");await see(w,"Received.");
  const j=await person("judge");
  await target(j,"JUDGE").getByRole("button",{name:"Start"}).click();
  await see(j,"One suggestion");
  await j.getByRole("checkbox").check();
  for(const radio of await j.locator("input[value='2'],input[type=radio]").all()) {
    if(["support","integration","alternatives"].includes(await radio.getAttribute("name")))await radio.check();
  }
  await fill(j,"Why did","Fictional reason");await click(j,"Submit");await see(j,"Received.");
  await click(admin,"Refresh");
  for(const name of ["WRITER","JUDGE"]){
    const task=target(admin,name);
    await task.getByRole("button",{name:"Inspect"}).click();
    await see(admin,name==="WRITER"?"Independent candidate":"Fictional reason");
    await click(admin,"All assignments");
    await task.getByRole("button",{name:"Delete"}).click();
    await see(admin,"Assignment deleted");
  }
  await click(admin,"Study workspace");
  await fill(admin,"Study code",study);
  await fill(admin,"Screened solver","Explain these fictional dots.");
  await fill(admin,"Reference mechanism","PRACTICE 5\nOTHER 15");
  await fill(admin,"Reviewer terms","Fictional terms");
  await admin.getByRole("checkbox").check();
  await click(admin,"Freeze family");
  await see(admin,"Paid runs are off");
  await fill(admin,"Private system","System A");
  await fill(admin,"Original answer","System A reports a selection effect.");
  await click(admin,"Add response");
  const names=["one","two","three"].map(x=>x+study);
  await fill(admin,"Reviewer codes",names.map((n,i)=>"R"+i+" "+n+"@example.invalid").join("\n"));
  await admin.getByRole("checkbox").check();
  await click(admin,"Allocate panel");
  await see(admin,"Review progress");
  for(const n of names){
    const p=await person(n);
    await click(p,"Start");
    await see(p,"[source] reports a selection effect.");
    await p.getByRole("checkbox").check();
    for(const k of ["support","alternatives","integration"])await p.locator('input[name="'+k+'"]').last().check();
    await fill(p,"Why did","Fictional support");
    await click(p,"Submit");await see(p,"Received.");
  }
  await click(admin,"Refresh");
  await fill(admin,"Mechanism code","PRACTICE");
  await fill(admin,"Coding decision","Independent match");
  await fill(admin,"Verification criterion","Threshold cleared");
  await click(admin,"Lock coding");
  await fill(admin,"Independent verifier","V");
  await admin.locator("form select").selectOption("supported");
  await fill(admin,"Evidence reference","Training record");
  await click(admin,"Record verification");
  await see(admin,"Outcome · supported");
  await see(admin,"87.50");
  await click(admin,"Delete family and panel");
  await see(admin,"Freeze family");
  for(const suffix of ["A","B"]){
    await fill(admin,"Study code",study+suffix);
    await fill(admin,"Screened solver","Fictional comparison "+suffix);
    await fill(admin,"Reference mechanism","TEST 12");
    await fill(admin,"Reviewer terms","Synthetic material");
    await admin.getByRole("checkbox").check();
    await click(admin,"Freeze family");await see(admin,"Paid runs are off");
    await click(admin,"New family");await see(admin,"Freeze family");
  }
  await click(admin,"Cohorts and comparisons");
  await admin.getByLabel("Study type").selectOption("practice");
  await fill(admin,"Cohort code",study);
  for(const suffix of ["A","B"])await admin.getByLabel(study+suffix).check();
  await fill(admin,"System labels","Synthetic One\nSynthetic Two");
  await fill(admin,"Protocol and stopping rule","Two original cases");
  await admin.getByLabel("These are independent").check();
  await click(admin,"Freeze comparison");await see(admin,"Paired differences");
  await see(admin,"Waiting for complete matched scores");
  const [download]=await Promise.all([admin.waitForEvent("download"),click(admin,"Save summary JSON")]);
  const report=JSON.parse(await require("node:fs/promises").readFile(await download.path(),"utf8"));
  assert.equal(report.plan.families.length,2);
  assert(!JSON.stringify(report).includes("Fictional comparison"));
  await click(admin,"Continue "+study+"A");
  await see(admin,"0 of 2 answers collected");
  await fill(admin,"Original answer","Synthetic answer");
  await click(admin,"Add response");await see(admin,"1 of 2 answers collected");
  await click(admin,"Return to "+study);await see(admin,"Paired differences");
  assert.deepEqual(errors,[]);
  console.log("Portal rehearsal passed");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
