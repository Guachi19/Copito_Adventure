import assert from "node:assert/strict";
import fs from "node:fs";
import {pathToFileURL} from "node:url";
import {loadTiledMap} from "../src/world/tiledLoader.js";
import {furnitureFor,FURNITURE_TYPES,drawFurniture} from "../src/world/campusFurniture.js";
import {rangedTactics,RETREAT_START,RETREAT_END} from "../src/combat/rangedTactics.js";
import {clipLaser} from "../src/combat/laserEffects.js";
import {upgradesFor} from "../src/data/campusUpgrades.js";

const overlap=(a,b)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
const fetchBefore=globalThis.fetch;
globalThis.fetch=async path=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(path,"utf8"))});
let total=0;
for(const area of ["bloque_21","bloque_14","bloque_16","bloque_19"]){
  const map=await loadTiledMap("src/assets/maps/"+area+"/"+area+".tmj");
  const furniture=furnitureFor(area);assert(furniture.length>=10);
  total+=furniture.length;
  const surfaces=[...map.solid,...map.oneway];
  for(const [i,f] of furniture.entries()){
    assert(f.width>0&&f.height<=56&&f.kind==="solid");
    assert(surfaces.some(c=>c.y===f.y+f.height&&c.x<=f.x&&c.x+c.width>=f.x+f.width),f.id+" has a real floor");
    assert(!surfaces.some(c=>overlap(c,f)),f.id+" not inside terrain");
    assert(!furniture.some((g,j)=>j!==i&&overlap(f,g)),f.id+" does not overlap another prop");
    for(const [layer,objects] of Object.entries({...map.objects,upgrade:upgradesFor(area)})){
      if(["rooms","seams","hazard"].includes(layer))continue;
      for(const o of objects){
        if(layer==="bossArena"||layer==="abilityGate"&&o.width>0){
          assert(!overlap(f,o),f.id+" blocks "+o.id);continue;
        }
        if(Math.abs(o.y-(f.y+f.height))<64)
          assert(o.x<f.x-28||o.x>f.x+f.width+28,f.id+" too close to "+o.id);
      }
    }
  }
}
globalThis.fetch=fetchBefore;
assert.equal(furnitureFor("agora").length,0);
for(const [type,[width,height]] of Object.entries(FURNITURE_TYPES)){
  const png=fs.readFileSync(new URL("../src/assets/furniture/"+type+".png",import.meta.url));
  assert.equal(png.readUInt32BE(16),width);assert.equal(png.readUInt32BE(20),height);
}
const calls=[],ctx=new Proxy({drawImage:(...a)=>calls.push(a)},{get:(o,k)=>o[k]??(()=>{})});
const furniture=furnitureFor("bloque_14"),f=furniture[0],img={complete:true,naturalWidth:56};
drawFurniture(ctx,{[f.type]:img},furniture,{x:f.x-10,y:f.y-10},f.width+20,f.height+20);
assert.deepEqual(calls,[[img,f.x,f.y,f.width,f.height]],"visible sprite matches physical collider");
assert(clipLaser({x:f.x-60,y:f.y+20},{x:f.x+f.width+60,y:f.y+20},[f]).blocked,"furniture provides real laser cover");
console.log(total+" placed obstacles: assets, solid floors, clear objects/arena, culling and cover OK");

const bot={x:300,y:74,width:24,height:26,direction:1},floor={x:0,y:100,width:1000,height:32,kind:"solid"};
const actor=dx=>({x:bot.x+bot.width/2+dx-11,y:74,width:22,height:26});
const plan=(dx,surfaces=[floor],b=bot)=>rangedTactics(b,[actor(dx)],surfaces,(a,b)=>a-b,240);
assert.equal(plan(241),null);assert.equal(plan(60).direction,1);assert(plan(60).vx<0);
assert.equal(plan(-60).direction,-1);assert(plan(-60).vx>0);
assert.equal(plan(150).vx,0);
assert.equal(plan(RETREAT_START+1).retreat,false);
assert.equal(plan(RETREAT_START+1,[floor],{...bot,rangedRetreat:true}).retreat,true);
assert.equal(plan(RETREAT_END+1,[floor],{...bot,rangedRetreat:true}).retreat,false);
assert.equal(plan(60,[floor,{x:280,y:65,width:20,height:35,kind:"solid"}]).retreat,false,"wall blocks retreat");
assert.equal(plan(60,[{...floor,x:300,width:700}]).retreat,false,"ledge blocks retreat");
const seam=rangedTactics({...bot,x:970},[{...actor(60),x:18}],[floor,{...floor,x:1000}],(a,b)=>(a-b+1500)%1000-500,240);
assert(seam.retreat&&seam.direction===1&&seam.vx<0);
console.log("Range, retreat direction, hysteresis, blocked retreat, ledges and wrap seam OK");

// Actual game integration: directional collision, jump on top, and both ranged AI.
await import("./agora_regression.mjs");
const SAVE="copito-adventure-save-v1",template=JSON.parse(localStorage.getItem(SAVE));
let serial=0,d;
async function loadB14(){
  localStorage.setItem(SAVE,JSON.stringify({...template,area:"bloque_14",checkpointId:"spawn_b14",mouseMode:false,mistyMode:false,split:false}));
  await import(pathToFileURL(process.cwd()+"/src/game.js").href+"?furniture="+(++serial));
  d=window.__copitoDebug;document.querySelector("#continue-game-button").events.click();await d.waitLevel();
  assert.equal(d.state().area,"bloque_14");
  for(let i=0;i<20&&!document.querySelector("#dialogue-box").hidden;i++)document.querySelector("#dialogue-button").events.click();
}
await loadB14();
assert.equal(d.state().furniture.length,furniture.length);
const body=()=>d.state().player;
const center=()=>body().x+body().width/2;
const feet=()=>body().y+body().height;
d.pos(f.x-30,f.y+f.height);
for(let i=0;i<40;i++)d.step(["KeyD"]);
assert(Math.abs(body().x+body().width-f.x)<.01,"player cannot walk through the prop");
d.step(["KeyW","KeyD"]);
for(let i=0;i<36;i++)d.step(["KeyD"]);
for(let i=0;i<80;i++)d.step([]);
assert(Math.abs(feet()-f.y)<.01&&center()>f.x&&center()<f.x+f.width,"player can land on the furniture");
for(let i=0;i<70;i++)d.step(["KeyD"]);
assert(center()>f.x+f.width&&Math.abs(feet()-(f.y+f.height))<.01,"player can get off furniture and continue");
for(const [id,attack] of [["b14_arena_bot_02","laserAttack"],["b14_arena_bot_03","whipAttack"]]){
  await loadB14();
  const e=()=>d.state().enemies.find(e=>e.id===id);
  const start=e().x;
  d.pos(start+e().width/2+54,e().y+e().height);
  d.tick();
  assert(e().x<start&&e().direction===1&&e().mode==="retreat",id+" backs away while facing player");
  assert(!e()[attack],"does not charge at close range while retreat is possible");
  for(let i=0;i<160&&!e()[attack];i++)d.tick();
  assert(e()[attack],id+" fires once enough distance is gained");
  assert(e().x<start-65,"gains distance before firing");
  const x=e().x;d.tick(.1);assert.equal(e().x,x,"committed attack stays planted");
}
console.log("Actual game: furniture stops walking, supports jumping, both bot types retreat then attack");
