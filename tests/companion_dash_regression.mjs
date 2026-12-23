import assert from "node:assert/strict";
import fs from "node:fs";
import {pathToFileURL} from "node:url";
await import("./b21_regression.mjs");

const SAVE="copito-adventure-save-v1";
const template=JSON.parse(localStorage.getItem(SAVE));
const root=process.argv[2]||process.cwd();
const gameURL=pathToFileURL(root+"/src/game.js").href;
let d, serial=0;
const state=()=>d.state(),step=(...keys)=>d.step(keys);
const el=id=>document.querySelector(id);
async function resume(save){
  localStorage.setItem(SAVE,JSON.stringify(save));
  await import(gameURL+"?companion-dash="+(++serial));
  d=window.__copitoDebug;el("#continue-game-button").events.click();await d.waitLevel();
  assert.equal(state().levelLoadError,"");
  assert(el("#dialogue-box").hidden);
}
const legacy={...template.progression,mouse_roster:true,mouse_split:true,mouse_dash:false,misty_roster:true,misty_claw:false,b20_clue:true,b14_arena_clear:true,b14_coliseo_clue:true,story_misty_memory:true,story_b14_backpack:true,coliseo_julian_seen:true,coliseo_scene_seen:true,coliseo_suggestion_seen:true,b16_permit_b19:true,intercampus_unlocked:true};
delete legacy.misty_dash;
const areas=["agora","bloque_21","bloque_20","bloque_14","coliseo","intercampus","bloque_16","bloque_19"];
const center=a=>a.x+a.width/2;
function checkDash(actor,key,move,otherKey){
  const before=state()[actor];
  step(key,move);
  const after=state()[actor];
  assert(after.dashTimer>0,which+" "+actor+" never started dash");
  assert(center(after)-center(before)>5,which+" "+actor+" did not move at dash speed");
  if(otherKey)assert.equal(state()[otherKey].dashTimer,0,"dash timers must be independent");
}
let which="";
for(const area of areas){
  which=area;
  const map=JSON.parse(fs.readFileSync(root+"/src/assets/maps/"+area+"/"+area+".tmj","utf8"));
  const cp=map.layers.find(l=>l.name==="checkpoint").objects[0];
  const save={...template,area,checkpointId:cp.name,mouseMode:true,split:true,mistyMode:false,progression:legacy};
  await resume(save);
  assert.equal(state().area,area);
  assert(state().split);
  assert.equal(state().playerId,"misky");assert.equal(state().partnerId,"algodon");
  d.go(cp.name);d.partnerPos(cp.x,cp.y);
  checkDash("player","KeyK","KeyD","partner");
  d.go(cp.name);d.partnerPos(cp.x,cp.y);
  checkDash("partner","KeyL","ArrowRight","player");
  // Return both to the checkpoint and switch to Misty while the partner's dash was active.
  d.go(cp.name);d.partnerPos(cp.x,cp.y);
  step("KeyV");assert(state().mistyMode);
  checkDash("player","KeyK","KeyD");
  // Reload with Misty selected using the real persisted save.
  const saved=JSON.parse(localStorage.getItem(SAVE));
  await resume(saved);
  assert(state().mistyMode);
  d.go(cp.name);checkDash("player","KeyK","KeyD");
  assert(state().progression.mouse_dash&&state().progression.misty_dash,"legacy ability flags repaired in save");
  console.log(area+": both mice and Misty dash with old/incomplete save, switch and reload OK");
}

// A real portal must preserve the ability and reset transient timers.
which="B14 -> B20 portal";
await resume({...template,area:"bloque_14",checkpointId:"b14_checkpoint_entry",mouseMode:true,split:true,mistyMode:false,progression:legacy});
d.go("b14_return_b20");
const portal=state().player;d.partnerPos(center(portal),portal.y+portal.height);
step("KeyE");await d.waitLevel();assert.equal(state().area,"bloque_20");assert(state().split);
checkDash("player","KeyK","KeyD","partner");
d.go("b20_checkpoint");d.partnerPos(4784,1760);step("KeyV");assert(state().mistyMode);
d.go("b20_exit_b14");step("KeyE");await d.waitLevel();assert.equal(state().area,"bloque_14");assert(state().mistyMode);
which="B20 -> B14 portal";
checkDash("player","KeyK","KeyD");

// A fall uses the regular respawn code. The rescued character retains dash.
d.pos(400,99999);step();assert(state().player.dashReady);
assert(state().mistyMode);
which="respawn";
checkDash("player","KeyK","KeyD");

// Copito must still earn his own orb, and unrescued companions stay locked.
which="Copito before orb";
await resume({...template,area:"agora",checkpointId:"cp_suga",hasDash:false,mouseMode:false,split:false,mistyMode:false,
  progression:{...legacy,hasDash:false,dash:false,mouse_roster:false,misty_roster:false,mouse_dash:false,misty_dash:false}});
step("KeyK","KeyD");assert.equal(state().player.dashTimer,0);assert.equal(state().player.hasDash,false);
step("KeyT");step("KeyV");assert(!state().mouseMode&&!state().mistyMode);
console.log("Real portal transitions, respawn and original Copito/rescue restrictions OK");
