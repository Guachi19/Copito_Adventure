import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {execFileSync} from "node:child_process";
import {createDefeatMotion,advanceDefeatMotion,defeatView,RESPAWN_IMMUNITY} from "../src/postgame/defeat.js";
import {createCopitoAnimator} from "../src/entities/copitoAnimation.js";
const scenario=process.argv[2];
if(!scenario){
  const m=createDefeatMotion({from:{x:990,y:100},to:{x:20,y:500},actors:[],wrapWidth:1000});
  assert.equal(m.dx,30);assert.equal(defeatView(m).phase,"collapse");
  advanceDefeatMotion(m,m.collapse+m.pan/2);
  assert(Math.abs(defeatView(m).camera.x-5)<.01);assert.equal(defeatView(m).camera.y,300);
  assert(advanceDefeatMotion(m,10).done);assert.deepEqual(defeatView(m).camera,{x:20,y:500});
  const reduced=createDefeatMotion({from:{x:1,y:2},to:{x:100,y:200},actors:[],reduced:true});
  advanceDefeatMotion(reduced,reduced.collapse+reduced.pan/2);
  assert(defeatView(reduced).black>.99);
  for(const s of ["copito","misty","mice"])execFileSync(process.execPath,[process.argv[1],s],{stdio:"inherit"});
  process.exit(0);
}
const no=()=>{},ctx=new Proxy({measureText:()=>({width:100}),createLinearGradient:()=>({addColorStop:no}),createRadialGradient:()=>({addColorStop:no})},{get:(o,k)=>o[k]??no});
function node(){return {hidden:true,width:960,height:540,children:[],events:{},style:{setProperty:no},classList:{add:no,remove:no,toggle:no},appendChild(el){this.children.push(el);return el;},replaceChildren(){this.children=[];},addEventListener(k,f){this.events[k]=f;},removeEventListener:no,getContext:()=>ctx,querySelector:el,focus:no,blur:no,setAttribute:no,removeAttribute:no};}
const elems=new Map();function el(id){if(!elems.has(id))elems.set(id,node());return elems.get(id);}
globalThis.document={querySelector:el,querySelectorAll:()=>[],addEventListener:no,createElement:node};
globalThis.window=globalThis;window.addEventListener=no;window.setInterval=no;
globalThis.location={search:"?unlock=1&debugLevel=1",href:"http://localhost/index.html"};
const db=new Map(),KEY="copito-adventure-save-v1";
globalThis.localStorage={getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
globalThis.Image=class {complete=true;naturalWidth=80;naturalHeight=56;async decode(){}};
globalThis.fetch=async input=>{const f=path.resolve(String(input));return {ok:fs.existsSync(f),json:async()=>JSON.parse(fs.readFileSync(f,"utf8"))};};
globalThis.requestAnimationFrame=no;globalThis.cancelAnimationFrame=no;
const flags={hasDash:true,backpack:true,story_agora_intro:true,story_farewell:true,story_agora_husky_encounter:true,story_agora_husky_defeated:true,
  mouse_roster:true,mouse_split:true,mouse_dash:true,misty_roster:true,misty_dash:true,misty_claw:true};
localStorage.setItem(KEY,JSON.stringify({area:"agora",checkpointId:"spawn_agora",hasDash:true,health:2,money:100,progression:flags,
  mouseMode:scenario==="mice",mistyMode:scenario==="misty",split:scenario==="mice"}));
await import("../src/game.js");const d=window.__copitoDebug,state=()=>d.state(),save=()=>JSON.parse(localStorage.getItem(KEY));
el("#continue-game-button").events.click();await d.waitLevel();await new Promise(r=>setImmediate(r));
const p0=state().player,cp={x:p0.checkpointX,y:p0.checkpointY},botId="enemy_18";
const bot=()=>state().enemies.find(e=>e.id===botId);
const frames=(n,keys=[])=>{for(let i=0;i<n;i++){d.frame(keys);}};
for(const e of state().enemies)if(e.id!==botId)for(let i=0;i<30;i++)d.hitEnemy(e.id);
frames(60);
function placeByBot(distance){const b=bot();d.pos(b.x+b.width/2+distance,b.y+b.height);if(state().partner)d.partnerPos(b.x+b.width/2+distance+25,b.y+b.height);}
placeByBot(120);
for(let i=0;i<400&&state().player.health===2;i++)d.frame([]);
assert.equal(state().player.health,1,scenario+" whip damage");
assert(!state().combatEffects.some(e=>e.type==="damage"),"no red damage particles on pet");
d.render();
d.pos(cp.x+p0.width/2,cp.y+p0.height);if(state().partner)d.partnerPos(cp.x+p0.width/2,cp.y+p0.height);
frames(153);assert.equal(state().player.invulnerable,0);
const money=state().money,deaths=state().runStats.deaths;
placeByBot(0);
for(let i=0;i<30&&!state().defeat;i++)d.frame([]);
assert(state().defeat,scenario+" lethal hit starts cinematic");
assert.equal(state().defeat.phase,"collapse");assert.equal(state().player.health,0);
assert.equal(state().money,money-Math.ceil(money*.1));
assert.equal(state().runStats.deaths,deaths+1);
assert.equal(save().health,state().player.maxHealth,"reload does not undo recorded defeat");
const at=state().player.x,cam={...state().camera};
frames(40,["KeyD","KeyK","KeyJ","KeyV","KeyT"]);d.render();
assert.equal(state().player.x,at,"no input during collapse");
assert.equal(state().camera.x,cam.x);assert.equal(state().defeat.phase,"collapse");
assert.equal(state().runStats.deaths,deaths+1);
frames(90,["KeyD","KeyJ"]);d.render();
assert(state().defeat);assert.equal(state().defeat.phase,"travel");
assert(Math.hypot(state().camera.x-cam.x,state().camera.y-cam.y)>1,"camera travels before respawn");
assert.equal(state().player.x,at);
for(let i=0;i<300&&state().defeat;i++){d.frame(["KeyJ"]);if(i%30===0)d.render();}
assert(!state().defeat);assert.equal(state().player.x,cp.x);assert.equal(state().player.y,cp.y);
assert.equal(state().player.health,state().player.maxHealth);assert.equal(state().player.invulnerable,RESPAWN_IMMUNITY);
assert.equal(state().player.respawnProtection,RESPAWN_IMMUNITY);
if(scenario==="mice"){assert(state().partner);assert.equal(state().partner.x,state().player.x);}
const before=state().player.x;frames(10,["KeyD"]);assert(state().player.x>before,"movement resumes while protected");
assert(state().player.invulnerable>0&&state().player.invulnerable<RESPAWN_IMMUNITY);
const animator=createCopitoAnimator();animator.update({invulnerable:2,hurtTimer:0,grounded:true,vx:0},.01);assert.equal(animator.state,"idle");
// A non-race environmental fall uses the same camera sequence, without
// changing the old hazard rule (no coin penalty or health refill).
d.hurtPlayer(3);const prior=state().money,deathCount=state().runStats.deaths;
d.pos(200,3500);d.frame([]);
assert(state().defeat&&!state().defeat.restoreHealth);
for(let i=0;i<400&&state().defeat;i++)d.frame([]);
assert(!state().defeat);assert.equal(state().player.health,3);assert.equal(state().money,prior);assert.equal(state().runStats.deaths,deathCount);
console.log(scenario+": actual whip, no red particles, lethal cinematic, camera pan, respawn, protection and hazard return OK");
