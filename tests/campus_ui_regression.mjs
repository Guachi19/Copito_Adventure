import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const no=()=>{},ctx=new Proxy({measureText:()=>({width:100}),createLinearGradient:()=>({addColorStop:no})},{get:(o,k)=>o[k]??no});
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
import {execFileSync} from 'node:child_process';
import {playColiseoCards} from '../src/data/coliseoDialogues.js';
import {makeCampusWalk} from '../src/world/campusExterior.js';
const avatar=process.argv[2];
if(!avatar){
  const positions=[];
  playColiseoCards(card=>{positions.push([card.lineStart,card.total]);return card.onClose();},
    [{lines:["uno","dos"]},{lines:["tres"]}]);
  assert.deepEqual(positions,[[0,3],[2,3]]);
  for(const a of ["copito","misty","misky","shop","reload","intro","lab","props"])execFileSync(process.execPath,[process.argv[1],a],{stdio:"inherit"});
  process.exit(0);
}
const drawings=[];
ctx.drawImage=(im,...args)=>{if(im?.src)drawings.push([im.src,...args]);};
globalThis.Image=class {
  complete=true;
  set src(url){
    this.url=url;
    const mouse=url.includes("misky_")||url.includes("algodon_");
    this.naturalWidth=mouse?56:url.includes("copito_idle")?80:96;
    if(url.includes("_walk"))this.naturalWidth*=4;
    this.naturalHeight=mouse?40:url.includes("copito_idle")?56:80;
  }
  get src(){return this.url;}
  async decode(){}
};
const area=avatar==="lab"?"bloque_16":avatar==="props"?"bloque_21":avatar==="intro"?"agora":"bloque_20",exit="b20_return_b21";
const mice=avatar==="misky"||avatar==="reload";
const progression={story_farewell:true,story_agora_intro:true,hasDash:true,backpack:avatar!=="intro",world_map:true,
  b21_key:true,food:true,story_b20_alcides:true,mouse_roster:true,mouse_split:true,misty_roster:true,story_misty_memory:true};
localStorage.setItem(KEY,JSON.stringify({area,checkpointId:avatar==="reload"?exit:"spawn_"+area,hasDash:true,health:5,money:200,
  progression,mistyMode:avatar==="misty",mouseMode:mice,split:mice,campusWalk:avatar==="reload"?makeCampusWalk(area,exit):null}));
await import("../src/game.js");
const d=window.__copitoDebug,state=()=>d.state(),click=id=>el("#"+id).events.click();
click("continue-game-button");await d.waitLevel();await new Promise(r=>setImmediate(r));
if(avatar==="lab"){
  assert.equal(state().playerId,"misty");
  d.render();assert(drawings.some(([path])=>path.endsWith("/dog_backpack.png")));
  d.pos(747,3200);
  for(let i=0;i<40;i++)d.frame(["KeyD"]);
  assert(state().player.x>784,"vestibule no longer has an invisible clamp");
  console.log("B16 roster, waiting bag and clear passage OK");process.exit(0);
}
if(avatar==="props"){
  const f=state().furniture[0];
  d.pos(f.x-15,f.y+f.height);d.frame(["KeyD","KeyJ"]);d.render();
  for(let i=0;i<5;i++)d.frame([]);
  assert.equal(state().combatEffects.filter(e=>e.type==="chips").length,1);
  assert.deepEqual(state().furniture[0],f,"visual recoil never alters collision");
  const foe=state().enemies.find(e=>e.alive);d.hitEnemy(foe.id);
  assert(state().combatEffects.some(e=>e.type==="damage"));
  console.log("Single prop impact, fixed collider and enemy hit OK");process.exit(0);
}
if(avatar==="intro"){
  d.go("julian");d.frame([]);
  assert.equal(el("#dialogue-name").textContent,"COPITO");
  assert.equal(el("#dialogue-progress").textContent,"1 / 3");
  click("dialogue-button");
  assert.equal(el("#dialogue-name").textContent,"JULIÁN");
  assert.equal(el("#dialogue-progress").textContent,"2 / 3");
  assert.match(el("#dialogue-portrait").src,/julian_excited.webp/);
  console.log("Dialogue speaker, portrait and progress OK");process.exit(0);
}
if(avatar==="shop"){
  d.pos(5584,1760);d.frame(["KeyE"]);
  assert.equal(el("#dialogue-name").textContent,"JULIÁN");
  assert(el("#dialogue-progress").hidden);
  click("dialogue-button");
  assert(state().shopMode);
  click("gadget-long_dash");assert.equal(state().money,70);
  click("gadget-barrier");assert.equal(state().money,70);
  assert.match(el("#gadget-info").textContent,/15 monedas/);
  click("gadget-pebble");assert.equal(state().money,0);
  click("gadget-pebble");assert.equal(state().money,0);
  assert(JSON.parse(localStorage.getItem(KEY)).progression.gadget_owned_pebble);
  console.log("Julián, prices, insufficient balance and equipment OK");process.exit(0);
}
if(avatar!=="reload"){
  d.go(exit);if(mice)d.partnerPos(112,1760);
  d.frame(["KeyE"]);for(let i=0;i<107;i++)d.frame([]);
}
assert(state().campusExterior);assert.equal(state().partner,null);
const id=mice?"misky":avatar;
const check=(pose,width)=>{
  drawings.length=0;d.render();
  assert.equal(drawings.length,1);
  assert(drawings[0][0].endsWith("/"+id+"_"+pose+".png"));
  assert.equal(drawings[0][3],width);
};
check("idle",mice?56:id==="misty"?96:80);
const x=state().campusExterior.x;
d.frame(["KeyR","KeyD"]);assert(state().campusExterior.x>x);
check("walk",mice?56:96);assert(!state().partner);
d.frame(["KeyE"]);await d.waitLevel();
assert(!state().campusExterior);
assert.equal(state().motion,"enter");
for(let i=0;i<40;i++)d.frame([]);
drawings.length=0;d.render();
assert(drawings.some(([url])=>url.endsWith("/"+id+"_walk.png")));
assert(!drawings.some(([url])=>url.includes("exit_pets")));
for(let i=0;i<30;i++)d.frame([]);
assert(!state().motion);
assert.equal(state().playerId,id);assert.equal(!!state().partner,mice);
console.log(avatar,"campus, sprite widths and return OK");
