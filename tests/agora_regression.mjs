import fs from "node:fs";
import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";
const root=process.argv[2] || process.cwd();
const elems=new Map(); const no=()=>{};
const ctx=new Proxy({measureText:()=>({width:100}),createLinearGradient:()=>({addColorStop:no})},{get:(o,k)=>o[k]??no});
function elem(id){if(!elems.has(id)) elems.set(id,{hidden:true,width:960,height:540,events:{},style:{},classList:{add:no,remove:no,toggle:no},addEventListener(k,f){this.events[k]=f},getContext:()=>ctx,querySelector:()=>({getContext:()=>ctx}),focus:no});return elems.get(id);}
globalThis.document={querySelector:elem,querySelectorAll:()=>[],addEventListener:no};
globalThis.window=globalThis;window.addEventListener=no;window.setInterval=no;
globalThis.location={search:"?unlock=1&debugLevel=1",href:"http://localhost/index.html"};
const mem=new Map();globalThis.localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)};
globalThis.Image=class {complete=true;naturalWidth=80;naturalHeight=56;async decode(){}};
globalThis.fetch=async path=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(root+"/"+path,"utf8"))});
// Drive only cinematic rAF callbacks; the simulation uses explicit debug steps.
const filmFrames=new Map();let filmId=0,filmNow=0;
globalThis.requestAnimationFrame=fn=>{if(fn.name==="tick"){filmFrames.set(++filmId,fn);return filmId;}};
globalThis.cancelAnimationFrame=id=>filmFrames.delete(id);
globalThis.advanceTestFilm=async milliseconds=>{
  await new Promise(resolve=>setImmediate(resolve));
  for(let i=0;i<=milliseconds;i+=50){
    const callbacks=[...filmFrames.values()];filmFrames.clear();
    for(const callback of callbacks)callback(filmNow);
    filmNow+=50;
  }
};
await import(pathToFileURL(root+"/src/game.js"));
elem("#new-game-button").events.click();
await new Promise(r=>setTimeout(r,10));
while(!elem("#dialogue-box").hidden)elem("#dialogue-button").events.click();
const d=window.__copitoDebug, state=()=>d.state(), step=(...k)=>d.step(k);
assert.equal(state().area,"agora");assert.equal(state().player.width,20.8);
assert.equal(state().player.checkpointX,261.6);assert(!state().progression.world_map);
let x0=state().player.x;for(let i=0;i<30;i++)step("ArrowRight");assert(state().player.x>=x0+59);
d.go("cp_dash");step();assert(state().player.hasDash);assert(state().progression.dash);
console.log("Spawn centered, walk, orb unlock OK");
d.pos(4140,2624);step("ArrowRight","KeyK");for(let i=0;i<60;i++)step("ArrowRight");
console.log("dash result",state().player.x,state().player.y,state().progression.dashGateOpened);
assert(state().progression.dashGateOpened);assert(state().player.x > 4416);
d.go("cp_suga");step();assert(state().progression.suga);
while(!elem("#dialogue-box").hidden)elem("#dialogue-button").events.click();
d.go("food");step();assert(!state().progression.food);
d.go("julian");step();assert(state().progression.backpack);assert(state().progression.world_map);
while(!elem("#dialogue-box").hidden)elem("#dialogue-button").events.click();
d.go("food");step();assert(state().progression.food);
d.go("cp_roof");step();assert.equal(state().checkpoint,"cp_roof");
console.log("Dash crossing, Suga, map, backpack, food, final checkpoint OK");
assert(mem.size); console.log("Save checkpoint:",JSON.parse([...mem.values()][0]).checkpointId);
// Tile-size regression: ensure collision body can occupy a single-tile corridor.
assert(state().player.width < 32 && state().player.height < 32);
assert(!state().levelLoadError);
