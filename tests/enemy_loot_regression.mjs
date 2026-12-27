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
import {execFileSync} from "node:child_process";
import {enemyCoinReward,createEnemyLoot,restoreEnemyLoot} from "../src/combat/enemyLoot.js";
import {createMissionLevel} from "../src/postgame/missions.js";
const scenario=process.argv[2];
const total=coins=>coins.reduce((n,c)=>n+c.value,0);
if(!scenario){
  const rates={husky:3,husky_puppy:3,alcidesbot_melee:4,alcidesbot_laser:5,alcidesbot_planter:5,professor:50,cafeteria:50,alcides:120,alcides_capsule:0,training_dummy:0};
  for(const [kind,value] of Object.entries(rates)){
    assert.equal(enemyCoinReward(kind),value);
    const drops=createEnemyLoot({kind,x:100,y:120,width:24,height:26});
    assert.equal(total(drops),value);assert(drops.length<=12);
    assert.equal(total(restoreEnemyLoot(JSON.parse(JSON.stringify({area:drops}))).get("area")||[]),value);
  }
  for(const id of ["archive","garden","electronics","library"])
    assert(createMissionLevel(id).objects.enemy.every(e=>e.properties.money===rates[e.properties.kind]&&e.properties.money>0));
  for(const name of ["normal","distance","magnet","professor","alcides","cafe"])
    execFileSync(process.execPath,[process.argv[1],name],{stdio:"inherit"});
  process.exit(0);
}
const area=scenario==="professor"?"bloque_16":scenario==="alcides"?"bloque_19":scenario==="cafe"?"bloque_20":"bloque_14";
const flags={hasDash:true,backpack:true,story_agora_intro:true,story_farewell:true,story_agora_husky_encounter:true,story_agora_husky_defeated:true,
  misty_roster:true,misty_claw:true,misty_dash:true,story_b20_alcides:true,story_misty_memory:true,story_b14_backpack:true,
  b16_alarm_1_broken:true,b16_alarm_2_broken:true,b16_alarm_3_broken:true,b16_permit_b19:scenario==="alcides",gadget_owned_magnet:true};
const saved={area,checkpointId:({bloque_14:"spawn_b14",bloque_16:"spawn_b16",bloque_19:"spawn_b19",bloque_20:"spawn_b20"})[area],health:5,money:10,progression:flags,mistyMode:area==="bloque_16",equippedGadget:scenario==="magnet"||scenario==="cafe"?"magnet":null};
localStorage.setItem(KEY,process.env.LOOT_SAVE||JSON.stringify(saved));
let goldDrawn=0;
ctx.fillRect=()=>{if(ctx.fillStyle==="#d69a36")goldDrawn++;};
await import("../src/game.js");
const d=window.__copitoDebug,state=()=>d.state(),save=()=>JSON.parse(localStorage.getItem(KEY));
el("#continue-game-button").events.click();await d.waitLevel();await new Promise(r=>setImmediate(r));
assert.equal(state().area,area);
const frames=(n)=>{for(let i=0;i<n;i++)d.frame([]);};
const close=()=>el("#dialogue-button").events.click();
if(scenario==="normal"||scenario==="distance"||scenario==="magnet"||scenario==="restore"){
  const bossBot=state().enemies.find(e=>e.kind==="alcidesbot_melee"&&e.persistent);
  assert(bossBot);
  if(scenario==="restore"){
    assert.equal(bossBot.alive,false);
    assert.equal(total(state().enemyLoot),4);assert.equal(state().money,10);
    d.pos(bossBot.x+12,bossBot.y+26);
  }else{
    for(let i=0;i<20;i++)d.hitEnemy(bossBot.id);
    assert.equal(total(state().enemyLoot),4);
    assert.equal(state().money,10,"not paid until picked up");
    assert.equal(total(save().enemyLoot[area]),4);
    assert(save().defeatedEnemies.includes(area+":"+bossBot.id));
    if(scenario==="normal")execFileSync(process.execPath,[process.argv[1],"restore"],{env:{...process.env,LOOT_SAVE:JSON.stringify(save())},stdio:"inherit"});
    d.pos(bossBot.x+12+(scenario==="magnet"||scenario==="distance"?220:0),bossBot.y+26);
  }
  // Both render and magnet/contact collection use actual in-game update frames.
  d.render();assert(goldDrawn>0);
  if(scenario!=="restore"){
    const initialY=state().enemyLoot[0].y;
    frames(24);
    assert(state().enemyLoot[0].y<initialY-15,"coins visibly rise away from enemy");
    assert.equal(state().money,10,"even nearby pets/magnet cannot pick up during the arc");
    let bounced=false;
    for(let i=0;i<100;i++){
      d.frame([]);
      if(state().enemyLoot.some(c=>Number.isFinite(c.firstLandAt)&&c.vy<0))bounced=true;
    }
    assert(bounced,"coins bounce upwards after hitting a real platform");
    if(scenario==="distance"){
      frames(120);
      assert.equal(state().money,10,"remote kill cannot transfer coins without magnet");
      assert.equal(total(state().enemyLoot),4,"coins stay physically on the map");
    }
  }
  for(let i=0;i<420&&state().enemyLoot.length;i++){
    if(scenario!=="magnet"&&i%15===0){const coin=state().enemyLoot[0];if(coin)d.pos(coin.x+4,coin.y+10);}
    d.frame([]);
  }
  assert.equal(state().enemyLoot.length,0);assert.equal(state().money,14);
  assert.equal(total(save().enemyLoot?.[area]||[]),0);
  d.hitEnemy(bossBot.id);assert.equal(state().money,14);assert(!state().enemyLoot.length);
}else{
  if(scenario==="cafe"){
    d.pos(7744,1120);d.frame(["KeyE"]);assert.equal(state().room,"heart");
    close();close();frames(100);
  }else{
    d.pos(scenario==="professor"?735:1430,scenario==="professor"?896:384);
    d.frame([]);assert(state().professorFight||state().alcidesFight);
    close();close();
  }
  const kind=scenario==="cafe"?"cafeteria":scenario;
  const boss=state().enemies.find(e=>e.kind===kind);
  assert(boss?.alive);
  d.hurtPlayer(999);
  for(let i=0;i<200&&state().enemies.find(e=>e.id===boss.id)?.alive;i++){
    d.hitEnemy(boss.id);d.tick(.21);
  }
  assert.equal(state().enemies.find(e=>e.id===boss.id).alive,false);
  const expected=enemyCoinReward(kind),key=scenario==="cafe"?"hideaway:heart":area;
  assert.equal(total(state().enemyLoot),expected);
  assert.equal(total(save().enemyLoot[key]),expected);
  assert.equal(state().money,10);
  d.hitEnemy(boss.id);assert.equal(total(state().enemyLoot),expected,"no duplicate boss drop");
}
console.log(scenario,"enemy reward OK");
