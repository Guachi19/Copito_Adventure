import fs from "node:fs";
import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";

const root=process.argv[2]||process.cwd();
const elems=new Map();
const no=()=>{};
const ctx=new Proxy({measureText:()=>({width:100}),createLinearGradient:()=>({addColorStop:no})},{get:(object,key)=>object[key]??no});
function elem(id){
  if(!elems.has(id))elems.set(id,{hidden:true,width:960,height:540,events:{},style:{},classList:{add:no,remove:no,toggle:no},addEventListener(key,handler){this.events[key]=handler},getContext:()=>ctx,focus:no,children:[],value:"",dataset:{},querySelector(sel){return elem(id+" "+sel)},querySelectorAll(){return ["maps","checkpoints","events","combat"].map(tab=>Object.assign(elem("tab "+tab),{dataset:{tab}}))},appendChild(child){this.children.push(child)},replaceChildren(){this.children=[]},setSelectionRange:no});
  return elems.get(id);
}
let created=0;
globalThis.document={querySelector:elem,querySelectorAll:()=>[],addEventListener:no,removeEventListener:no,createElement:tag=>elem(tag+(++created))};
globalThis.window=globalThis;
const handlers={};
window.addEventListener=(key,fn)=>(handlers[key]??=[]).push(fn);
window.setInterval=no;
globalThis.location={search:"?unlock=1&dev=1&debugLevel=1",href:"http://localhost/index.html"};
const mem=new Map();
globalThis.localStorage={getItem:key=>mem.get(key)||null,setItem:(key,value)=>mem.set(key,value),removeItem:key=>mem.delete(key)};
globalThis.Image=class{complete=true;naturalWidth=80;naturalHeight=56;async decode(){}};
globalThis.fetch=async file=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(root+"/"+file,"utf8"))});
const raf=new Map();let serial=0,now=0;
globalThis.requestAnimationFrame=fn=>{if(fn.name==="tick"){raf.set(++serial,fn);return serial;}};
globalThis.cancelAnimationFrame=id=>raf.delete(id);
const advance=async ms=>{
  await new Promise(resolve=>setImmediate(resolve));
  for(let t=0;t<=ms;t+=50){const pending=[...raf.values()];raf.clear();for(const fn of pending)fn(now);now+=50;}
};
const key=(code,target)=>{const event={code,key:code==="KeyJ"?"j":code,preventDefault(){this.defaultPrevented=true},stopPropagation(){this.stopped=true}};target?.events.keydown?.(event);if(!event.stopped)for(const fn of handlers.keydown||[])fn(event);return event;};


await import(pathToFileURL(root+"/src/game.js").href);
assert(window.__copitoDev,"El modo desarrollador debe exponerse solo con dev=1");

assert.equal(await window.__copitoDev.executeCommand("unlock character algodon"),"Desbloqueado: character/algodon");
assert.equal(await window.__copitoDev.executeCommand("unlock character misty"),"Desbloqueado: character/misty");
assert(window.__copitoDebug.state().progression.mouse_dash&&window.__copitoDebug.state().progression.misty_dash,"dev roster unlock includes innate dash");
assert.equal(await window.__copitoDev.executeCommand("unlock all"),"Desbloqueado: todo");
assert.equal(mem.has("copito-adventure-save-v1"),false,"Debe haber una partida normal independiente");
assert(mem.has("copito-adventure-dev-save-v1"),"Debió guardarse la partida de prueba");

assert.equal(window.__copitoDev.executeCommand("invincible on"),"Invulnerabilidad activada");
assert.equal(window.__copitoDev.executeCommand("speed 360"),"Velocidad: 360 px/s");
assert.equal(window.__copitoDev.executeCommand("heal"),"Vida recuperada");
assert.match(await window.__copitoDev.executeCommand("help"),/checkpoint list\|load\|reset/);
await window.__copitoDev.executeCommand("map agora");
assert.equal(window.__copitoDev.executeCommand("debug coords on"),"Debug coords: on");
assert.equal(window.__copitoDev.executeCommand("debug hitboxes on"),"Debug hitboxes: on");

// Reproduce the real keyboard propagation path, not only executeCommand().
await new Promise(resolve=>setImmediate(resolve));
const dev=window.__copitoDev;
const overlay=elem("div1"),input=overlay.querySelector("#dev-input");
assert((await dev.executeCommand("event list")).split("\n").filter(x=>x==="bloque_14/misty_memory").length===1);
assert.deepEqual(dev.candidates("event activate mist"),["misty_memory"]);
key("F2");
assert(!overlay.hidden);
elem("tab events").events.click();
assert(overlay.querySelector("#dev-panel-list").children.some(b=>b.textContent==="bloque_14/misty_memory"));
input.value="event activate mist";key("Tab",input);assert.equal(input.value,"event activate misty_memory");
assert(key("Enter",input).stopped,"Enter must not bubble to advanceDialogue");
await advance(100);
assert(overlay.hidden,"activation reveals the cinematic");
assert.equal(elem("#dialogue-name").textContent,"XAMANTHA");
assert(elem("#dialogue-button").disabled);
key("F2");assert(!overlay.hidden);
await advance(10000);
assert.equal(elem("#dialogue-name").textContent,"XAMANTHA","no elapsed time behind F2");
key("F2",input);await advance(3000);assert(overlay.hidden);
assert.equal(elem("#dialogue-name").textContent,"XAMANTHA");
key("Enter");assert.equal(elem("#dialogue-name").textContent,"XAMANTHA");
await advance(1900);assert.equal(elem("#dialogue-name").textContent,"MISTY");
assert(elem("#dialogue-button").disabled);await advance(5000);assert(!elem("#dialogue-button").disabled);
key("Enter");assert(elem("#dialogue-box").hidden);
assert.equal(JSON.parse(mem.get("copito-adventure-dev-save-v1")).progression.story_misty_memory,false,"preview cannot mark the story complete");
await dev.executeCommand("event activate misty_memory");await advance(100);
assert.equal(elem("#dialogue-name").textContent,"XAMANTHA");
await dev.executeCommand("event reset misty_memory");assert(elem("#dialogue-box").hidden);
key("F2");elem("tab events").events.click();
overlay.querySelector("#dev-panel-list").children.find(b=>b.textContent==="bloque_14/misty_memory").events.click();
await advance(100);assert.equal(elem("#dialogue-name").textContent,"XAMANTHA");
assert(overlay.hidden);
console.log("Misty: Enter propagation, F2 pause, one canvas, auto dialogue, reset and graphical panel OK");
await dev.executeCommand("event reset misty_memory");
assert.match(await dev.executeCommand("combat list"),/bloque_16\/b16_professor/);
await dev.executeCommand("combat start b16_professor");
const debug=window.__copitoDebug;
assert(debug.state().professorFight&&debug.state().mistyMode);
assert(!debug.state().progression.b16_permit_b19);
await dev.executeCommand("combat reset b16_professor");
assert(!debug.state().professorFight&&debug.state().checkpoint==="b16_checkpoint_professor");
debug.step(["KeyT"]);assert(debug.state().mouseMode&&debug.state().split);
debug.pos(740,896);debug.partnerPos(925,896);debug.step([]);assert(!debug.state().professorFight,"wait for both mice");
debug.partnerPos(700,896);debug.step([]);assert(debug.state().professorFight);
elem("#dialogue-button").events.click();elem("#dialogue-button").events.click();
debug.step(["KeyR"]);assert(debug.state().split,"no despawning one mouse mid combat");
for(let i=0;i<800;i++)debug.tick(1/120);
assert(debug.state().professorFight.history["Algodón"].length>0);
assert(debug.state().professorFight.history.Misky.length>0);
await dev.executeCommand("combat reset b16_professor");
console.log("Professor dev commands and split-mouse combat OK");
console.log("Dev console: save aislado, ayuda, invulnerabilidad, velocidad y debug OK");

assert.match(await dev.executeCommand("combat list"),/bloque_19\/b19_alcides/);
assert.deepEqual(dev.candidates("combat start b19_alc"),["b19_alcides"]);
assert.deepEqual(dev.candidates("checkpoint load b19_checkpoint_ro"),["b19_checkpoint_roof"]);
assert((await dev.executeCommand("event list")).includes("bloque_19/b19_reunion_gift"));
key("F2");elem("tab combat").events.click();
assert.equal(overlay.querySelector("#dev-panel-list").children.filter(b=>b.textContent==="bloque_19/b19_alcides").length,1);
input.value="combat start b19_alc";key("Tab",input);assert.equal(input.value,"combat start b19_alcides");
key("Enter",input);await advance(100);
assert(debug.state().alcidesFight&&debug.state().area==="bloque_19");
assert(overlay.hidden);assert.equal(debug.state().enemies.find(e=>e.kind==="alcides").health,30);
await dev.executeCommand("combat reset b19_alcides");
assert(!debug.state().alcidesFight&&debug.state().checkpoint==="b19_checkpoint_roof");
await dev.executeCommand("event activate b19_reunion_no_gift");
assert.match(elem("#dialogue-text").textContent,/Vinieron todos/);key("Enter");
assert.match(elem("#dialogue-text").textContent,/vigilando/);
await dev.executeCommand("event activate b19_reunion_gift");
assert.match(elem("#dialogue-text").textContent,/Nachito/);key("Enter");
assert.match(elem("#dialogue-vignette").innerHTML,/reunion-nachito/);
key("Enter");assert(elem("#dialogue-box").hidden);
assert(!debug.state().progression.story_b19_reunion);
console.log("B19 F2 combat/checkpoint autocomplete, panel, reset and both ending previews OK");

// Misky rescue preview is discoverable and can be replayed from any map.
assert.match(await dev.executeCommand("event list"),/bloque_21\/misky_rescue/);
assert.deepEqual(dev.candidates("event activate misky_res"),["misky_rescue"]);
await dev.executeCommand("event reset misky_rescue");
key("F2");elem("tab events").events.click();
overlay.querySelector("#dev-panel-list").children.find(b=>b.textContent==="bloque_21/misky_rescue").events.click();
await advance(100);
assert(overlay.hidden);assert.equal(elem("#dialogue-name").textContent,"COPITO");
key("Enter");assert.equal(elem("#dialogue-name").textContent,"MISKY");
key("Enter");key("Enter");assert(elem("#dialogue-box").hidden);
assert(!debug.state().progression.story_misky_rescue,"dev preview does not unlock the narrative flag");
console.log("Misky rescue F2 event list, autocomplete, reset, panel, and preview OK");
