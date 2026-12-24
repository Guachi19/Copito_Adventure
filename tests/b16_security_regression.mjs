import assert from "node:assert/strict";
import fs from "node:fs";
import {pathToFileURL} from "node:url";
import {loadTiledMap} from "../src/world/tiledLoader.js";
import {CIRCUIT_HOLD,CAMERA_WARNING,createSecurityCameras,stepSecurityCameras} from "../src/combat/securityCameras.js";
const root=process.argv[2]||process.cwd();
globalThis.fetch=async path=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(root+"/"+path,"utf8"))});
const level=await loadTiledMap("src/assets/maps/bloque_16/bloque_16.tmj");
assert.equal(level.objects.securityCamera.length,12);
for(let i=1;i<=3;i++){
  const cams=level.objects.securityCamera.filter(c=>c.properties.circuit===i);
  assert.equal(cams.length,4);assert.equal(new Set(cams.map(c=>c.x)).size,4);
  assert(cams.every(c=>c.properties.offFlag==="b16_eye_"+i+"_off"));
  assert.equal(level.objects.enemy.filter(e=>e.properties.guardCircuit===i&&e.properties.kind==="alcidesbot_laser").length,2);
  assert.equal(level.objects.fantasyCamera.find(e=>e.properties.circuit===i).properties.holdSeconds,CIRCUIT_HOLD);
}
for(const e of level.objects.enemy.filter(e=>e.properties.kind!=="professor"))
  assert(level.solid.some(s=>s.y===e.y&&s.x<=e.x-12&&s.x+s.width>=e.x+12)||level.oneway.some(s=>s.y===e.y&&s.x<=e.x-12&&s.x+s.width>=e.x+12),"spawn inside platform: "+e.id);
const cam={id:"camera",x:100,y:100,properties:{floorY:215,offFlag:"off",stagger:0}};
const actor={id:"misty",x:130,y:190,width:20,height:25};
const run=(list,dt,actors=[actor],surfaces=[],flags={},parry=null)=>stepSecurityCameras(list,dt,actors,surfaces,flags,parry);
let cameras=createSecurityCameras([cam]);
assert.deepEqual(run(cameras,CAMERA_WARNING-.1),[],"warning alone does no damage");
assert.equal(run(cameras,.11)[0].actorId,"misty");
assert.deepEqual(run(cameras,.04),[],"one hit per beam");
cameras=createSecurityCameras([cam]);run(cameras,.1);
assert.deepEqual(run(cameras,CAMERA_WARNING,[{...actor,x:230}]),[],"moving out of aim avoids beam");
cameras=createSecurityCameras([cam]);
assert.deepEqual(run(cameras,1,[actor],[{x:110,y:125,width:20,height:60,kind:"solid"}]),[]);
assert.equal(cameras[0].shot,null,"wall clips targeting");
cameras=createSecurityCameras([cam]);assert.deepEqual(run(cameras,CAMERA_WARNING+.02,[actor],[],{},()=>true),[]);assert.equal(cameras[0].shot,null);
cameras=createSecurityCameras([cam]);run(cameras,.2);assert(cameras[0].shot);assert.deepEqual(run(cameras,2,[actor],[],{off:true}),[]);assert.equal(cameras[0].shot,null);

// Actual game registry, damaging camera and both rats disabling this circuit.
const elems=new Map(),no=()=>{};
const ctx=new Proxy({measureText:()=>({width:100}),createLinearGradient:()=>({addColorStop:no})},{get:(o,k)=>o[k]??no});
function el(id){if(!elems.has(id))elems.set(id,{hidden:true,width:960,height:540,events:{},style:{},classList:{add:no,remove:no,toggle:no},addEventListener(k,f){this.events[k]=f},getContext:()=>ctx,focus:no});return elems.get(id);}
globalThis.document={querySelector:el,querySelectorAll:()=>[],addEventListener:no};
globalThis.window=globalThis;window.addEventListener=no;window.setInterval=no;
globalThis.location={search:"?unlock=1&debugLevel=1",href:"http://localhost/index.html"};
const SAVE="copito-adventure-save-v1",mem=new Map([[SAVE,JSON.stringify({area:"bloque_16",checkpointId:"b16_checkpoint_puzzle_1",mistyMode:true,health:5,progression:{misty_roster:true,misty_claw:true,mouse_roster:true,mouse_split:true,b14_coliseo_clue:true}})]]);
globalThis.localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)};
globalThis.Image=class{complete=true;naturalWidth=80;naturalHeight=56;async decode(){}};
globalThis.requestAnimationFrame=no;
await import(pathToFileURL(root+"/src/game.js").href);
el("#continue-game-button").events.click();const d=window.__copitoDebug;await d.waitLevel();
assert.equal(d.state().area,"bloque_16");assert(d.state().mistyMode);
d.pos(3888,2432);for(let i=0;i<90;i++)d.tick(1/120);
assert(d.state().securityCameras.some(c=>c.shot?.hitIds.includes("misty")),"camera hit reaches real actor");
assert(d.state().player.health<5);
d.go("b16_checkpoint_puzzle_1");d.step(["KeyT"]);
assert(d.state().mouseMode&&d.state().split);
for(let i=0;i<60;i++)d.step([]);
d.pos(4144,2432);d.partnerPos(3888,2432);
for(let i=0;i<65;i++)d.step([]);
assert(!d.state().progression.b16_eye_1_off,"old half-second hold no longer sufficient");
for(let i=0;i<120;i++)d.step([]);
assert(d.state().progression.b16_eye_1_off);
assert(d.state().securityCameras.filter(c=>c.properties.circuit===1).every(c=>!c.shot));
assert(d.state().enemies.filter(e=>e.id.startsWith("b16_laser_guard_1_")).length===2);
console.log("B16: 12 cameras, 6 guards, linked circuit shutdown, real damage, dodge, wall clipping, parry and longer plate hold OK");
