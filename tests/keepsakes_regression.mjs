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
import {keepsakes,bus,createInterior} from "../src/postgame/keepsakes.js";
import {execFileSync} from "node:child_process";
const scenario=process.argv[2];
if(!scenario){
  for(const name of [...keepsakes.map(k=>k.id),"locked","home","drone","rc_car","pebble","loss"]){
    execFileSync(process.execPath,[process.argv[1],name],{stdio:"inherit"});
  }
  process.exit(0);
}
const gadget=["rc_car","drone","pebble"].includes(scenario);
const entry=keepsakes.find(k=>k.id===(["loss","pebble"].includes(scenario)?"heart":scenario))||bus;
const {area}=entry;
const flags={story_b19_reunion:scenario!=="locked",b19_alcides_defeated:true,b16_professor_defeated:true,
  hasDash:true,backpack:true,backpack_second_pocket:true,story_agora_intro:true,story_farewell:true,suga:true,
  misty_roster:true,misty_claw:true,misty_dash:true,story_b20_alcides:true,story_misty_memory:true,coliseo_scene_seen:true,
  story_b14_backpack:true,story_b21_arrival:true,story_b21_end:true,gadget_owned_emp:true,gadget_owned_magnet:true,
  gadget_owned_rc_car:true,gadget_owned_drone:true,gadget_owned_pebble:true,jewel_sun:scenario==="home"};
localStorage.setItem(KEY,JSON.stringify({area,mistyMode:area==="bloque_16",checkpointId:"spawn_"+area,hasDash:true,health:5,progression:flags,
  completedMissions:scenario==="home"?["garden"]:[],equippedGadget:gadget?scenario:null,equippedGadget2:scenario==="pebble"?"magnet":"emp"}));
await import("../src/game.js");
const d=window.__copitoDebug,state=()=>d.state(),save=()=>JSON.parse(localStorage.getItem(KEY));
el("#continue-game-button").events.click();await d.waitLevel();await new Promise(r=>setImmediate(r));
assert.equal(state().area,area);
const frames=(n,keys=[])=>{for(let i=0;i<n;i++)d.frame(keys);};
const interact=(x,y)=>{d.pos(x,y);d.frame(["KeyE"]);d.render();};
const close=()=>el("#dialogue-button").events.click();
if(gadget&&scenario!=="pebble"){
  d.pos(2100,576);d.frame([scenario==="drone"?"KeyZ":"KeyG"]);frames(40,scenario==="drone"?["KeyD"]:[]);
  const source=state().rcCar||state().drone;assert(source);
  d.frame(["Digit1"]);d.render();
  assert.equal(state().empCooldown,60);
  assert.equal(state().empOrigin.x,source.x+(source.width||0)/2);
  assert(state().empOrigin.x>state().player.x+70);
  console.log(scenario,"remote EMP OK");process.exit(0);
}
const checkpoint=state().checkpoint;
interact(entry.x,entry.y);
if(scenario==="locked"){
  assert(!state().room);assert(!state().walkPair);console.log("Bus before reunion locked");process.exit(0);
}
assert.equal(state().room,entry.id,scenario+" entrance");
const {chest}=createInterior(entry);
if(entry.scene==="cafe"){close();close();}
assert.equal(state().motion,"enter");frames(66);assert(!state().motion);
if(entry.scene==="cafe"){
  assert.equal(state().enemies[0].health,14);
  if(scenario==="pebble"){
    d.pos(590,430);d.frame(["KeyX"]);const cd=state().pebbleCooldown;
    assert(cd>0);frames(62);d.render();
    assert(state().pebbleCooldown<cd-1.28);
    assert(state().enemies[0].health<14);
    console.log("Successful magnetic stone hit reduces cooldown");process.exit(0);
  }
  frames(240);d.render();assert(state().enemies[0].shots.length);
  if(scenario==="loss"){
    d.hurtPlayer(1);frames(1500);assert(!state().room);assert(!state().progression.luz_won);
    console.log("Loss returns to B20 without granting ring");process.exit(0);
  }
  // Fight using the ordinary attack button, never injecting damage.
  for(let i=0;i<3500&&state().room&&state().enemies[0].alive;i++){
    const {player:a,enemies:[b]}=state();
    const dx=b.x+b.width/2-a.x-a.width/2;
    const keys=[];
    if(Math.abs(dx)>32||Math.sign(dx)!==a.facing)keys.push(dx>0?"KeyD":"KeyA");
    if(Math.abs(dx)<58&&a.attackCooldown<=0)keys.push("KeyJ");
    d.frame(keys);
  }
  assert(save().progression.luz_won);close();close();
}
if(entry===bus){
  assert(state().progression.jewel_quartz);
  interact(502,430);close();
  interact(735,430);assert.equal(save().progression.worn,"sun");close();
  frames(1900);d.render();assert(state().player.rest>15);
  frames(4,["KeyD"]);assert.equal(state().player.rest,0);
}else{
  // Walk and jump the hidden route with a single jump and no movement gadget.
  const moveTo=x=>{
    for(let i=0;i<500;i++){
      const a=state().player,dx=x-a.x-a.width/2;
      if(Math.abs(dx)<2)return;
      d.frame([dx<0?"KeyA":"KeyD"]);
    }
    assert.fail("Could not reach "+x);
  };
  for(const r of createInterior(entry).oneway){
    const x=state().player.x;
    const right=x<r.x+r.width/2;
    if(x<r.x||x>r.x+r.width)moveTo(right?r.x-80:r.x+r.width+80);
    d.frame(["KeyW"]);frames(65,[right?"KeyD":"KeyA"]);frames(50);
    assert.equal(state().player.y+state().player.height,r.y,entry.scene+" ledge "+r.x);
  }
  moveTo(chest.x);d.frame(["KeyE"]);d.render();assert(save().progression["jewel_"+entry.id]);
  assert.equal(save().progression.worn,entry.id);close();
}
assert.equal(save().area,area);assert.equal(save().checkpointId,checkpoint);
interact(55,430);assert(state().exiting);frames(107);d.render();assert.equal(state().motion,"enter");frames(66);
assert.equal(state().area,area);assert.equal(state().checkpoint,checkpoint);
if(entry.scene==="cafe"){
  assert(!state().walkPair);interact(entry.x,entry.y);assert(!state().enemies.length);
}
if(scenario==="home"){
  assert(state().walkPair);
  const {startEntry}=await import("../src/postgame/presentation.js");
  const transition=startEntry("home",flags);
  assert(el(".entry-backdrop").style.backgroundImage.includes("/stars.webp"));
  assert.equal(el(".entry-party").children.length,0);
  assert(!el("#entry-cinematic").hidden);
  el("#entry-skip").events.click();await transition.finish();
  assert(el("#entry-cinematic").hidden);
  frames(60,["KeyA"]);const last=state().walkPair.x;
  frames(130,["KeyD"]);d.render();assert(state().walkPair.wait>.65);
  assert(state().walkPair.x<=last);
}
console.log(scenario,"OK");
