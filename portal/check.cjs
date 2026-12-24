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
  assert.deepEqual(errors,[]);
  console.log("Portal rehearsal passed");
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
