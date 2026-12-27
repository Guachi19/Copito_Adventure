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
import {makeCampusWalk,campusBuilding} from '../src/world/campusExterior.js';
// Exercise the real campus interaction, not just the access helper.
const scenario=process.argv[2];
if(!scenario){
  for(const id of ["b20_locked","b20_open","b19_locked","b19_open","b16_clue_only","b16_open","side_fresh","key_locked","key_collect"])
    execFileSync(process.execPath,[process.argv[1],id],{stdio:"inherit"});
  process.exit(0);
}
const keyScenario=scenario.startsWith("key_");
const target=scenario.startsWith("b20")?"bloque_20":scenario.startsWith("b19")?"bloque_19":scenario.startsWith("b16")?"bloque_16":"bloque_24";
const area=keyScenario?"bloque_21":"agora";
const flags={story_farewell:true,story_agora_intro:true,story_b21_arrival:true,story_b21_end:true,story_misky_rescue:true,story_agora_husky_encounter:true,story_agora_husky_defeated:true};
if(scenario==="side_fresh"){/* No story items or pets are required for side missions. */}
if(scenario==="b20_open")flags.b21_key=true;
if(scenario==="b19_open")flags.b16_permit_b19=true;
if(scenario.startsWith("b16"))flags.b14_coliseo_clue=true;
if(scenario==="b16_open")flags.misty_roster=true;
if(keyScenario)Object.assign(flags,{food:true,mouse_roster:true,b21_press:true,b21_circuit:scenario==="key_collect"});
const walk=makeCampusWalk("agora","agora_entry");
const door=campusBuilding(target).door;
walk.x=door.x;walk.y=door.y;
localStorage.setItem(KEY,JSON.stringify({area,checkpointId:keyScenario?"b21_entry":"agora_entry",health:5,progression:flags,campusWalk:keyScenario?null:walk}));
const drawings=[];
ctx.drawImage=(im,...args)=>{if(im?.src)drawings.push([im.src,...args]);};
globalThis.Image=class{complete=true;naturalWidth=96;naturalHeight=80;async decode(){}};
await import("../src/game.js");
const d=window.__copitoDebug,state=()=>d.state();
el("#continue-game-button").events.click();await d.waitLevel();await new Promise(r=>setImmediate(r));
if(keyScenario){
  assert.equal(state().area,"bloque_21");
  d.go("b21_key");
  drawings.length=0;d.render();
  assert(drawings.some(([url])=>url.endsWith("/items/block_key.png")),"actual key sprite is drawn");
  d.frame([]);
  assert.equal(state().progression.b21_key,scenario==="key_collect","pickup still requires the circuit");
  assert.equal(JSON.parse(localStorage.getItem(KEY)).progression.b21_key,scenario==="key_collect","key persists after pickup");
  drawings.length=0;d.render();
  assert.equal(drawings.some(([url])=>url.endsWith("/items/block_key.png")),scenario==="key_locked");
}else{
  assert(state().campusExterior,"loaded the exterior");
  d.frame(["KeyE"]);await d.waitLevel();await new Promise(r=>setImmediate(r));
  if(scenario==="side_fresh"){
    assert.equal(state().sideMission.id,"archive");
    assert.equal(state().area,"mission_archive");
  }else if(scenario.endsWith("_open")){
    assert.equal(state().area,target);assert(!state().campusExterior);
    if(target==="bloque_16")assert.equal(state().playerId,"misty");
  }else{
    assert.equal(state().area,"agora");
    assert(state().campusExterior,"locked door does not navigate");
    assert(!state().loadingLevel);
  }
}
console.log(scenario,"OK");
