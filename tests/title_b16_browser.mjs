// Run with a local HTTP server: COPITO_URL=http://localhost:8765 node tests/title_b16_browser.mjs
import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=process.env.COPITO_URL||"http://localhost:8765";
const out=process.env.COPITO_CAPTURES||"/tmp/copito-title-b16";
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:["--no-sandbox"]});
try{
  const page=await browser.newPage({viewport:{width:1440,height:900},timezoneId:"America/Bogota",reducedMotion:"no-preference"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.clock.setFixedTime(new Date("2026-12-23T10:00:00-05:00"));
  await page.goto(url);
  await page.locator("#unlock-screen").waitFor({state:"visible"});
  assert.equal(await page.evaluate(()=>Boolean(window.__copitoDev)),false);
  const normalSave=JSON.stringify({money:987,area:"agora",progression:{}});
  await page.evaluate(value=>localStorage.setItem("copito-adventure-save-v1",value),normalSave);
  await page.keyboard.press("F2");
  await page.waitForURL(/dev=1.*devStart=1/);
  await page.locator("#dialogue-box").waitFor({state:"visible"});
  assert(await page.locator("#unlock-screen").isHidden());
  assert(await page.locator("#title-screen").isHidden());
  assert.equal(await page.evaluate(()=>localStorage.getItem("copito-adventure-save-v1")),normalSave);
  assert(await page.evaluate(()=>Boolean(localStorage.getItem("copito-adventure-dev-save-v1"))));
  await page.keyboard.press("F2");
  await page.locator("#dev-console").waitFor({state:"visible"});
  await page.keyboard.press("F2");
  await page.locator("#dev-console").waitFor({state:"hidden"});
  console.log("F2: date gate bypass, automatic entry, separate save and console toggle OK");

  await page.goto(url+"/?unlock=1");
  await page.waitForFunction(()=>document.querySelector(".reunion-family")?.naturalWidth>0);
  await page.waitForTimeout(900);
  await page.locator("#title-screen").screenshot({path:out+"/01-portada.png"});
  for(const width of [390,650,1024]){
    await page.setViewportSize({width,height:800});
    const layout=await page.evaluate(()=>{
      const s=document.querySelector("#title-screen").getBoundingClientRect();
      const m=document.querySelector(".title-menu").getBoundingClientRect();
      const a=document.querySelector("#title-reunion").getBoundingClientRect();
      return {menuInside:m.right<=s.right+1&&m.bottom<=s.bottom+1&&m.top>=s.top-1,artWidth:a.width,artHeight:a.height,overlap:a.right>m.left+1};
    });
    assert(layout.menuInside&&layout.artWidth>60&&layout.artHeight>50&&!layout.overlap,JSON.stringify({width,...layout}));
    if(width===390)await page.locator("#title-screen").screenshot({path:out+"/02-portada-movil.png"});
  }
  await page.setViewportSize({width:1440,height:900});
  await page.goto(url+"/?unlock=1&dev=1&debugLevel=1");
  await page.waitForFunction(()=>Boolean(window.__copitoDev&&window.__copitoDebug));
  const state=()=>page.evaluate(()=>window.__copitoDebug.state());
  await page.evaluate(async()=>{
    const dev=window.__copitoDev,d=window.__copitoDebug;
    await dev.executeCommand("unlock character misty");
    await dev.executeCommand("unlock character misky");
    await dev.executeCommand("map bloque_16");
    d.go("b16_checkpoint_puzzle_1");d.step(["KeyV"]);
    d.pos(3995,2432);d.render();
  });
  assert.equal((await state()).securityCameras.length,12);
  await page.locator("#game").screenshot({path:out+"/03-laboratorio.png"});
  const active=await page.evaluate(()=>{
    const d=window.__copitoDebug;
    d.pos(3888,2432);
    const before=d.state().player.health;
    for(let i=0;i<100;i++)d.tick(1/120);
    const s=d.state();d.render();
    return {before,after:s.player.health,cameraHit:s.securityCameras.some(c=>c.shot?.hitIds.includes("misty"))};
  });
  assert(active.cameraHit&&active.after<active.before,JSON.stringify(active));
  await page.locator("#game").screenshot({path:out+"/04-camaras.png"});
  await page.evaluate(async()=>{
    const d=window.__copitoDebug,dev=window.__copitoDev;
    await dev.executeCommand("invincible on");
    d.go("b16_checkpoint_puzzle_1");d.step(["KeyT"]);
    for(let i=0;i<60;i++)d.step([]);
    d.pos(4144,2432);d.partnerPos(3888,2432);
    for(let i=0;i<175;i++)d.frame([]);
  });
  const done=await state();
  assert(done.progression.b16_eye_1_off);
  assert(done.securityCameras.filter(c=>c.properties.circuit===1).every(c=>!c.shot));
  assert(done.enemies.filter(e=>e.id.startsWith("b16_laser_guard_1_")).length===2);
  assert.deepEqual(errors,[]);
  console.log("B16: browser rendering, damaging cameras, two-mouse shutdown and guarded objective OK");
}finally{await browser.close();}
