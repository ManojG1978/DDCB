// Optional end-to-end check. Uses ephemeral synthetic data only.
const {chromium}=require("playwright");
const {pathToFileURL}=require("node:url");
const path=require("node:path");
const assert=require("node:assert/strict");
const fs=require("node:fs/promises");
const {execFileSync}=require("node:child_process");
const run=(code,input="")=>execFileSync("python",["-c",code],{input,encoding:"utf8"});
const upload=(obj,name="fixture.json")=>({name,mimeType:"application/json",buffer:Buffer.from(JSON.stringify(obj))});
(async()=>{
  const browser=await chromium.launch(process.env.DDCB_BROWSER?{channel:process.env.DDCB_BROWSER}:{});
  try{
    const errors=[];
    const page=await browser.newPage({acceptDownloads:true});
    page.setDefaultTimeout(7500);
    page.on("pageerror",err=>errors.push(err.message));
    page.on("request",r=>{if(/^https?:/.test(r.url()))errors.push("network request")});
    const url=pathToFileURL(path.resolve("DDCB.html")).href;
    const click=id=>page.click("#"+id);
    const fill=(id,v)=>page.fill("#"+id,v);
    const load=(id,obj)=>page.setInputFiles("#"+id,upload(obj));
    const tab=name=>page.getByRole("button",{name,exact:true}).click();
    const see=async s=>page.getByText(s,{exact:false}).first().waitFor();
    const download=async id=>{
      const [file]=await Promise.all([page.waitForEvent("download"),click(id)]);
      return JSON.parse(await fs.readFile(await file.path(),"utf8"));
    };
    await page.goto(url);
    await tab("Organise");
    await fill("study","Training");await fill("policy","Fictional exercise");
    await click("create");
    const wrong=await download("secret");
    await click("create");
    const key=await download("secret"),inv=await download("public");
    assert(!("privateKey" in inv));
    await page.reload();
    await tab("Contribute");
    await click("next");await see("Write one observation");
    for(let i=1;i<=4;i++)await page.getByLabel("Observation "+i,{exact:true}).fill("Synthetic observation "+i);
    await click("next");
    for(const id of ["idea","rival","test","extra","flip"])await fill(id,"Synthetic "+id);
    await page.selectOption("#key","2");
    await click("next");
    await fill("domain","Practice");await fill("source","Synthetic source");await fill("author","a");
    await page.selectOption("#help","none");await page.selectOption("#previous","no");await click("next");
    await load("invite",inv);await see("Fictional exercise");
    await click("next");await see("confirm consent");
    await page.check("#agree");
    const envelope=await download("next");
    assert(!JSON.stringify(envelope).includes("Synthetic"));
    await click("back");await page.selectOption("#help","assisted");await click("next");
    await see("Practice only");await page.check("#agree");
    const assisted=await download("next");
    await page.reload();await tab("Organise");
    await load("privateKey",wrong);await load("envelope",envelope);await click("open");
    await see("Could not open");
    await load("privateKey",key);
    for(const [record,origin] of [[envelope,"human"],[assisted,"assisted"]]){
      await load("envelope",record);await click("open");await see("Consent recorded");
      await fill("family","H01");await fill("checker","b");await page.check("#checked");
      const intake=await download("export");
      assert.equal(intake.origin,origin);
      assert.equal(intake.families[0].key,2);
      run("import json,sys,fieldwork; d=json.load(sys.stdin); fieldwork.validate(d,d['origin']=='human')",JSON.stringify(intake));
    }
    await tab("Review");
    const sheet={reviewer:"",rows:[1,2].map(i=>({token:"x"+i,prompt:"<img src=x> "+i,answer:"Reply",reason:"",support:null,integration:null,alternatives:null}))};
    await load("sheet",sheet);
    await fill("who","r1");await see("<img src=x> 1");
    for(let i=0;i<2;i++){
      for(const k of ["support","alternatives","integration"])await page.check('input[name="'+k+'"][value="2"]');
      await fill("reason","Based on #1");
      if(!i){
        const draft=await download("draft");await page.reload();await tab("Review");await load("sheet",draft);
        await see("Response 2 of 2");
      }
    }
    const completed=await download("rate");
    assert.equal(completed.reviewer,"r1");
    assert(completed.rows.every(r=>r.support===2&&r.reason==="Based on #1"));
    await tab("Results");await click("demo");await see("63.33 – 70");
    const data=JSON.parse(run("import rehearse,tempfile,pathlib,json; t=tempfile.TemporaryDirectory(); print(json.dumps(rehearse.rehearse(pathlib.Path(t.name)/'panel')))"));
    await load("report",data);await see("Imported report");await see("63.33 – 70");
    for(const width of [375,1280]){
      await page.setViewportSize({width,height:780});
      for(const name of ["Contribute","Organise","Review","Results"]){
        await tab(name);
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+" overflow "+width);
      }
    }
    data.B=12;
    await load("report",data);await see("unexpected format");
    assert.deepEqual(errors,[]);
    console.log("Browser rehearsal passed");
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
