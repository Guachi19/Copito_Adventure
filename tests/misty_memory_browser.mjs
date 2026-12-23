// Run locally: python -m http.server 8765, npm install --no-save playwright,
// npx playwright install chromium, node tests/misty_memory_browser.mjs
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
const out=process.env.MISTY_CAPTURES||"misty-browser-captures";
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true});
try {
  const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:"no-preference"});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.goto(process.env.COPITO_URL||"http://localhost:8765/?unlock=1&dev=1");
  await page.waitForFunction(()=>Boolean(window.__copitoDev));
  await page.evaluate(()=>window.__copitoDev.executeCommand("map agora"));
  await page.keyboard.press("F2");
  await page.locator("#dev-input").fill("event activate mist");
  await page.keyboard.press("Tab");
  assert.equal(await page.locator("#dev-input").inputValue(),"event activate misty_memory");
  await page.keyboard.press("Enter");
  await page.locator(".flashback-canvas").waitFor({state:"visible"});
  assert.equal(await page.locator("#dialogue-name").textContent(),"XAMANTHA");
  assert(await page.locator("#dialogue-button").isDisabled());
  // Pause during lab walk; the displayed frame must remain exactly the same.
  await page.waitForTimeout(650);
  await page.keyboard.press("F2");
  const frozen=await page.locator(".flashback-canvas").evaluate(c=>c.toDataURL());
  await page.waitForTimeout(1200);
  assert.equal(await page.locator(".flashback-canvas").evaluate(c=>c.toDataURL()),frozen);
  await page.keyboard.press("F2");
  // Reset and rerun from F2's graphical panel for deterministic stage captures.
  await page.evaluate(()=>window.__copitoDev.executeCommand("event reset misty_memory"));
  await page.keyboard.press("F2");
  await page.locator('[data-tab="events"]').click();
  await page.getByRole("button",{name:"bloque_14/misty_memory",exact:true}).click();
  const cinematic=page.locator(".flashback-canvas");
  await cinematic.waitFor({state:"visible"});
  // Wait for first rendered pixel (image loading cannot consume film time).
  await page.waitForFunction(()=>{const c=document.querySelector(".flashback-canvas");return c&&c.getContext("2d").getImageData(0,0,1,1).data[3]>0;});
  const start=Date.now();
  for(const [time,name] of [[900,"01-bata"],[2950,"02-mochila"],[4850,"03-casual"],[6900,"04-salida"],[9200,"05-mochila-abandonada"]]){
    await page.waitForTimeout(Math.max(0,time-(Date.now()-start)));
    await page.locator("#dialogue-box").screenshot({path:`${out}/${name}.png`});
  }
  await page.waitForFunction(()=>!document.querySelector("#dialogue-button").disabled);
  assert.equal(await page.locator("#dialogue-name").textContent(),"MISTY");
  await page.locator("#dialogue-button").click();
  assert(await page.locator("#dialogue-box").isHidden());
  assert.deepEqual(errors,[]);
  console.log("Browser: pause/resume, tab completion, panel replay, five captures and continuous film OK");
} finally {await browser.close();}
