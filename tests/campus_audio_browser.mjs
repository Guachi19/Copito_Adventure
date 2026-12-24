// Start a local HTTP server first: COPITO_URL=http://localhost:8765 CHROMIUM_PATH=/usr/bin/chromium node tests/campus_audio_browser.mjs
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=process.env.COPITO_URL||"http://localhost:8765";
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:["--no-sandbox"]});
try{
  const page=await browser.newPage();
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto(url+"/?unlock=1&dev=1&debugLevel=1");
  await page.waitForFunction(()=>Boolean(window.__copitoDebug));
  const status=()=>page.evaluate(()=>window.__copitoDebug.audio());
  assert.equal((await status()).context,"locked");
  await page.locator("#new-game-button").click();
  await page.waitForFunction(()=>[...Object.values(window.__copitoDebug.audio().tracks),...Object.values(window.__copitoDebug.audio().effects)].every(t=>t.status==="ready"));
  assert.equal((await status()).context,"running");
  await page.locator("#dialogue-box").waitFor({state:"visible"});
  for(let i=0;i<15&&await page.locator("#dialogue-box").isVisible();i++){
    await page.locator("#dialogue-button").click();await page.waitForTimeout(100);
  }
  await page.waitForFunction(()=>!window.__copitoDebug.state().paused);
  await page.waitForFunction(()=>window.__copitoDebug.audio().tracks.nature.target>.5);
  await page.keyboard.press("KeyJ");
  await page.waitForFunction(()=>window.__copitoDebug.audio().effects.slash.played>0);
  const walk=await status();
  await page.evaluate(()=>window.__copitoDebug.hurtPlayer(1));
  await page.waitForFunction(()=>window.__copitoDebug.audio().tracks.danger.target>.4);
  assert((await status()).tracks.music.target<walk.tracks.music.target);
  await page.keyboard.press("Escape");
  await page.waitForFunction(()=>window.__copitoDebug.audio().tracks.danger.target===0);
  await page.locator("#continue-button").click();
  await page.waitForFunction(()=>window.__copitoDebug.audio().tracks.danger.target>0);
  await page.evaluate(()=>window.__copitoDebug.hurtPlayer(4));
  await page.waitForFunction(()=>window.__copitoDebug.audio().tracks.danger.target===0&&window.__copitoDebug.audio().tracks.music.target>.3);
  await page.keyboard.press("Escape");
  await page.locator("#sound-volume").fill("0");
  await page.waitForFunction(()=>Object.values(window.__copitoDebug.audio().tracks).every(t=>t.target===0));
  assert.equal(await page.locator("#title-sound-volume").inputValue(),"0");
  await page.reload();
  await page.waitForFunction(()=>Boolean(window.__copitoDebug));
  assert.equal(await page.locator("#title-sound-volume").inputValue(),"0");
  assert.deepEqual(errors,[]);
  console.log("Chromium: real MP3 fetch/decode, first click autoplay, slash cue, low-health transition, pause, healing, mute and persisted slider OK");
}finally{await browser.close();}
