import assert from "node:assert/strict";
import fs from "node:fs";
import {pathToFileURL} from "node:url";
import {EFFECTS} from "../src/audio/campusAudio.js";
import {startBotLaser,stepBotLaser,cancelBotLaser,LASER_BOT_CHARGE} from "../src/combat/alcidesbotLaser.js";
import {createSecurityCameras,stepSecurityCameras,CAMERA_WARNING} from "../src/combat/securityCameras.js";
import {createProfessorFight,stepProfessorFight} from "../src/combat/b16Professor.js";
import {createAlcidesFight,stepAlcidesFight} from "../src/combat/b19Alcides.js";
import {loadTiledMap} from "../src/world/tiledLoader.js";

for(const [file] of Object.values(EFFECTS))assert(fs.statSync(new URL("../src/assets/audio/"+file,import.meta.url)).size>500);
const events=[],cue=(name,shot)=>{assert(Number.isFinite(shot.origin.x));events.push(name);};
const actor={id:"misty",x:130,y:74,width:22,height:26};
const robot=()=>({x:0,y:74,width:24,height:26,direction:1,hurtTimer:0,laserCooldown:0});
const dx=(a,b)=>a-b;
let bot=robot();
assert(startBotLaser(bot,[actor],[],dx,cue));
assert.deepEqual(events,["laser_charge"]);
stepBotLaser(bot,LASER_BOT_CHARGE-.01,[actor],[],dx,null,cue);
assert.deepEqual(events,["laser_charge"],"no premature shot");
stepBotLaser(bot,.02,[actor],[],dx,null,cue);
stepBotLaser(bot,.02,[actor],[],dx,null,cue);
assert.deepEqual(events,["laser_charge","laser_fire"]);
events.length=0;bot=robot();startBotLaser(bot,[actor],[],dx,cue);cancelBotLaser(bot);
stepBotLaser(bot,1,[actor],[],dx,null,cue);
assert.deepEqual(events,["laser_charge"],"interrupted robot does not fire");

const c={id:"camera",x:100,y:20,properties:{floorY:100,offFlag:"off",stagger:0}};
let cams=createSecurityCameras([c]);events.length=0;
stepSecurityCameras(cams,CAMERA_WARNING-.05,[actor],[],{},null,cue);
stepSecurityCameras(cams,.06,[actor],[],{},null,cue);
stepSecurityCameras(cams,.05,[actor],[],{},null,cue);
assert.deepEqual(events,["laser_charge","laser_fire"]);
cams=createSecurityCameras([c]);events.length=0;
stepSecurityCameras(cams,.1,[actor],[],{},null,cue);
stepSecurityCameras(cams,1,[actor],[],{off:true},null,cue);
assert.deepEqual(events,["laser_charge"],"disabling a camera cancels discharge");

const arena={x:0,y:0,width:544,height:320},cameras=[{x:100,y:20}],team=[{...actor,y:294}];
const makeBoss=()=>({x:200,y:256,width:40,height:64,health:30,hurtTimer:0,direction:1});
for(const [create,step] of [
  [createProfessorFight,(f,b)=>stepProfessorFight(f,.01,b,team,null,cue)],
  [createAlcidesFight,(f,b)=>stepAlcidesFight(f,.01,b,team,0,null,cue)],
]){
  events.length=0;
  let fight=create(arena,cameras),boss=makeBoss();
  for(let i=0;i<350;i++)step(fight,boss);
  assert.deepEqual(events,["laser_charge","laser_fire"],"boss camera emits each transition once");
  events.length=0;fight=create(arena,cameras);boss=makeBoss();
  while(!fight.lasers.length)step(fight,boss);
  fight.lasers[0].cancelled=true;
  while(fight.time<3.5)step(fight,boss);
  assert.deepEqual(events,["laser_charge"],"cancelled boss beam does not discharge");
}

// Exercise actual game input, projectiles and cooldowns using a fake output
// device. File fetches below read the real MP3 assets; no static source matching.
class Context{
  state="running";currentTime=0;destination={};
  async decodeAudioData(bytes){assert(bytes.byteLength>500);return {};}
  createGain(){return {gain:{value:0,setTargetAtTime(){}},connect(){},disconnect(){}};}
  createBufferSource(){return {playbackRate:{value:1},connect(){},start(){},stop(){this.onended?.();},disconnect(){}};}
}
globalThis.AudioContext=Context;
await import("./agora_regression.mjs");
const jsonFetch=globalThis.fetch;
globalThis.fetch=async path=>{
  if(path instanceof URL&&path.pathname.endsWith(".mp3")){
    const b=fs.readFileSync(path);
    return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
  }
  return jsonFetch(path);
};
let d=window.__copitoDebug,serial=0;
const saveKey="copito-adventure-save-v1",el=id=>document.querySelector(id),state=()=>d.state();
const close=()=>{while(!el("#dialogue-box").hidden)el("#dialogue-button").events.click();};
const count=name=>d.audio().effects[name].played;
const center=e=>e.x+e.width/2,feet=e=>e.y+e.height;
async function reload(character="copito",gadget=null){
  const save=JSON.parse(localStorage.getItem(saveKey));
  Object.assign(save,{area:"agora",checkpointId:"cp_roof",mouseMode:character==="misky",mistyMode:character==="misty",split:character==="misky",equippedGadget:gadget,equippedGadget2:null,pebbleCooldown:0,health:5});
  Object.assign(save.progression,{mouse_roster:true,mouse_split:true,misty_roster:true,misty_claw:true,story_misky_rescue:true,story_agora_husky_encounter:true,hasDash:true,dash:true,...(gadget?{["gadget_owned_"+gadget]:true}:{})});
  localStorage.setItem(saveKey,JSON.stringify(save));
  await import(pathToFileURL(process.cwd()+"/src/game.js").href+"?combat-sound-"+(++serial));
  d=window.__copitoDebug;el("#continue-game-button").events.click();await d.waitLevel();close();
  el("#sound-volume").value="70";el("#sound-volume").events.input();
  await new Promise(resolve=>setImmediate(resolve));
  assert(Object.values(d.audio().effects).every(e=>e.status==="ready"));
}
for(const pet of ["copito","misty","misky"]){
  await reload(pet);d.go("cp_roof");
  d.step(pet==="misky"?["KeyJ","KeyU"]:["KeyJ"]);
  const n=pet==="misky"?2:1;
  assert.equal(count("slash"),n,pet+" actual attack sound (both mice in split mode)");
  d.step(pet==="misky"?["KeyJ","KeyU"]:["KeyJ"]);
  assert.equal(count("slash"),n,"cooldown rejected swings stay silent");
}
await reload("copito","double_jump");d.go("cp_roof");
d.step(["KeyW"]);assert.equal(count("double_jump"),0);
d.step(["KeyW"]);assert.equal(count("double_jump"),1);
d.step(["KeyW"]);assert.equal(count("double_jump"),1);
await reload("copito","long_dash");d.go("cp_roof");
d.step(["KeyD","KeyK"]);assert.equal(count("dash"),1);
for(let i=0;i<12;i++)d.step(["KeyD","KeyK"]);
assert.equal(count("dash"),1,"trail frames do not repeat the dash sound");
await reload("copito","barrier");d.go("cp_roof");
d.step(["KeyB"]);d.step(["KeyB"]);assert.equal(count("barrier"),1,"only one barrier per cooldown");
await reload("copito","pebble");
let e=state().enemies.find(e=>e.id==="enemy_1");d.pos(center(e)-85,feet(e));
d.step(["KeyD","KeyX"]);assert.equal(count("pebble"),0,"throw windup stays quiet");
for(let i=0;i<12;i++)d.tick();assert.equal(count("pebble"),0);
for(let i=0;i<20;i++)d.tick();assert.equal(count("pebble"),1,"sound exactly at launch, not every projectile frame");
d.step(["KeyX"]);assert.equal(count("pebble"),1);
await reload("copito","wall_grip");
const terrain=await loadTiledMap("./src/assets/maps/agora/agora.tmj");
for(const wall of terrain.solid.filter(c=>c.x>100&&c.y>100&&c.y<terrain.height-100)){
  const x=wall.x-state().player.width/2,y=wall.y+23;
  if(terrain.solid.some(s=>s.x<x+state().player.width/2-.1&&s.x+s.width>x-state().player.width/2+.1&&s.y<y&&s.y+s.height>y-state().player.height))continue;
  d.pos(x,y);d.step(["KeyD"]);d.step(["KeyD"]);
  if(count("wall_grip"))break;
}
assert.equal(count("wall_grip"),1,"actual wall contact has one sound");
await reload();
e=state().enemies.find(e=>e.id==="enemy_5");d.pos(center(e)+100,feet(e));
d.tick();assert.equal(count("laser_charge"),1);
for(let i=0;i<94;i++)d.tick();
assert.equal(count("laser_fire"),1,"real robot discharge reaches mixer");
await reload();
e=state().enemies.find(e=>e.id==="enemy_5");d.pos(center(e)+110,feet(e));d.step(["KeyA"]);d.tick();
for(let i=0;i<83;i++)d.tick();
assert(state().enemies.find(e=>e.id==="enemy_5").laserAttack.time<.75);
d.step(["KeyJ"]);for(let i=0;i<12;i++)d.tick();
assert(state().combatEffects.some(f=>f.type==="parry"));
assert.equal(count("parry"),1,"real clash plays parry sound");
console.log("Combat sounds: nine recordings, all four pets, launch/attack cooldowns, wall, shield, dash, real laser and parry; both bosses and security cameras emit single charge/fire cues OK");
