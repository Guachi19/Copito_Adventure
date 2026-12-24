import assert from "node:assert/strict";
import fs from "node:fs";
import {pathToFileURL} from "node:url";
import {CAMPUS_UPGRADES,upgradesFor,upgradeStats} from "../src/data/campusUpgrades.js";
import {scentTarget,scentMarkers,drawScentMarkers} from "../src/world/scentGuide.js";
import {loadTiledMap} from "../src/world/tiledLoader.js";

await import("./agora_regression.mjs");
const key="copito-adventure-save-v1",el=id=>document.querySelector(id);
let d=window.__copitoDebug,serial=0;
const state=()=>d.state(),step=(...k)=>d.step(k),frame=(...k)=>d.frame(k),actor=()=>state().player;
const tick=n=>{for(let i=0;i<n;i++)d.frame([],1/120);};
const enemy=id=>state().enemies.find(e=>e.id===id),center=e=>e.x+e.width/2,feet=e=>e.y+e.height;
const close=()=>{for(let i=0;i<20&&!el("#dialogue-box").hidden;i++)el("#dialogue-button").events.click();};
const template=JSON.parse(localStorage.getItem(key));
async function resume(area,checkpointId,upgrades=[],health=5,extra={}){
  const flags={...template.progression,mouse_roster:true,mouse_split:true,misty_roster:true,misty_claw:true,b14_arena_clear:true,b14_coliseo_clue:true,story_b14_backpack:true,story_misty_memory:true,coliseo_suggestion_seen:true,b21_key:true,b21_press:true,b21_circuit:true,b20_clue:true,intercampus_unlocked:true,coliseo_scene_seen:true,coliseo_julian_seen:true,gadget_owned_pebble:true,...extra.progression};
  localStorage.setItem(key,JSON.stringify({...template,area,checkpointId,health,collectedUpgrades:upgrades,mouseMode:false,mistyMode:false,split:false,equippedGadget:"pebble",sugaCooldown:0,pebbleCooldown:0,...extra,progression:flags}));
  await import(pathToFileURL(process.cwd()+"/src/game.js").href+"?upgrades="+(++serial));
  d=window.__copitoDebug;el("#continue-game-button").events.click();await d.waitLevel();close();assert.equal(state().area,area);
}
assert.equal(CAMPUS_UPGRADES.filter(u=>u.kind==="heart").length,4);
assert.equal(CAMPUS_UPGRADES.filter(u=>u.kind==="power").length,2);
assert.deepEqual(upgradeStats(["heart_agora","heart_agora","bad"]),{hearts:1,power:0,maxHealth:6,damageBonus:0,sugaCooldown:10,pebbleCooldown:2});
const maps={};
for(const area of ["agora","bloque_21","bloque_20","bloque_14","coliseo","intercampus","bloque_16","bloque_19"]){
  const level=await loadTiledMap("./src/assets/maps/"+area+"/"+area+".tmj");
  maps[area]=level;
  level.objects.upgrade=upgradesFor(area);
  for(const u of level.objects.upgrade){
    assert([...level.solid,...level.oneway].some(s=>s.y===u.y&&u.x>=s.x+12&&u.x<=s.x+s.width-12),u.id+" must sit on a real platform");
    assert(!level.solid.some(s=>u.x>s.x-10&&u.x<s.x+s.width+10&&u.y-26<s.y+s.height&&u.y>s.y),u.id+" must have free headroom");
    assert(!level.objects.hazard?.some(h=>u.x>=h.x&&u.x<=h.x+h.width&&u.y>=h.y&&u.y<=h.y+h.height));
  }
}
const probe={x:400,y:2400,width:20,height:26},dx=(a,b)=>a-b;
const target=(area,f,cp=null)=>scentTarget(area,maps[area].objects,f,cp,probe,dx)?.id;
assert.equal(target("agora",{hasDash:true,suga:true}),"julian");
assert.equal(target("agora",{hasDash:true,suga:true,backpack:true,world_map:true}),"food");
assert.equal(target("bloque_20",{story_b20_alcides:true}),"b20_clue");
assert.equal(target("bloque_14",{b14_arena_clear:true,misty_roster:true,b14_safe_broken:true}),"b14_coliseo_clue");
assert.equal(target("coliseo",{coliseo_scene_seen:true}),"coliseo_julian");
assert.equal(target("coliseo",{coliseo_scene_seen:true,coliseo_julian_seen:true,intercampus_unlocked:true}),"coliseo_exit_b16");
assert.equal(target("intercampus",{intercampus_scent:true,intercampus_mice:true,intercampus_claw:true}),"intercampus_nachito");
assert.equal(target("bloque_16",{b16_alarm_1_broken:true,b16_eye_2_off:true}),"b16_alarmbot_2");
const flags={hasDash:true,suga:true};
const markers=scentMarkers("agora",maps.agora.objects,flags,null,probe,dx,[]);
assert(markers.some(m=>m.id==="julian"&&m.primary&&!m.locked));
assert(markers.some(m=>m.id==="food"&&m.locked));
assert(markers.some(m=>m.id==="exit_19"&&m.locked));
assert(markers.some(m=>m.id==="cp_dash"&&m.kind==="checkpoint"));
assert(markers.some(m=>m.id==="heart_agora"&&m.kind==="upgrade"));
const labels=[],canvas=new Proxy({measureText:t=>({width:t.length*6}),fillText:t=>labels.push(t)},{get:(o,k)=>o[k]??(()=>{})});
drawScentMarkers(canvas,markers,{x:0,y:-560},.125,960,540,7680,()=>false);
assert(labels.some(t=>t.includes("Julián")),"map overlay renders the mandatory NPC label");

const cp={agora:"cp_roof",bloque_21:"checkpoint_entry",bloque_20:"b20_checkpoint",bloque_14:"b14_checkpoint_final",intercampus:"intercampus_cp_entry",bloque_16:"b16_checkpoint_f4"};
let collected=[],life=3;
for(const u of CAMPUS_UPGRADES){
  await resume(u.area,cp[u.area],collected,life);
  assert(state().scentMarkers.some(m=>m.id===u.id));
  d.go(u.id);step();
  assert(state().upgrades.includes(u.id),u.id+" pickup "+el("#dialogue-text").textContent);
  collected=[...state().upgrades];if(u.kind==="heart")life++;
  assert.equal(actor().health,life,"only the new slot is filled, no full heal");
  assert.equal(actor().maxHealth,upgradeStats(collected).maxHealth);
  const count=state().upgrades.length;
  d.go(u.id);step();assert.equal(state().upgrades.length,count);assert.equal(actor().health,life);
  assert(!state().scentMarkers.some(m=>m.id===u.id),"collected item disappears from olfato");
  assert.deepEqual(JSON.parse(localStorage.getItem(key)).collectedUpgrades,collected);
}
assert.deepEqual(state().upgradeStats,{hearts:4,power:2,maxHealth:9,damageBonus:2,sugaCooldown:7,pebbleCooldown:1.4});
await resume("agora","cp_roof",collected,7);assert.equal(actor().maxHealth,9);assert.equal(actor().health,7);
// Shared health survives death and checkpoint respawn.
d.hurtPlayer(1);let e=enemy("enemy_1");d.pos(center(e),feet(e));d.tick();assert.equal(actor().health,9);assert.equal(actor().maxHealth,9);
assert.equal(state().upgrades.length,6);
// Real normal strike, pebble and pogo use the damage tier.
for(const [kind,keys] of [["melee",["KeyD","KeyJ"]],["pebble",["KeyD","KeyX"]]]){
  await resume("agora","cp_roof",["power_b20"],5);
  e=enemy("enemy_1");d.pos(center(e)-(kind==="melee"?22:100),feet(e));step(...keys);
  if(kind==="pebble"){assert.equal(state().pebbleCooldown,2);tick(50);}
  assert.equal(enemy("enemy_1").health,1,kind+" gains +1");
}
await resume("agora","cp_roof",["power_b20","power_b16"],5);
e=enemy("enemy_1");d.pos(center(e)-100,feet(e));step("KeyD","KeyX");assert.equal(state().pebbleCooldown,1.4);tick(50);assert.equal(enemy("enemy_1").health,0);
await resume("agora","cp_roof",["power_b20"],5);e=enemy("enemy_1");d.pos(center(e),e.y-35);step("KeyS");tick(20);assert.equal(enemy("enemy_1").health,1,"pogo damage increases too");
await resume("agora","cp_roof",["power_b20"],5);e=enemy("enemy_1");d.pos(center(e)+70,feet(e));step();step("KeyF");assert.equal(state().cast,"attack");tick(110);assert.equal(enemy("enemy_1").health,1,"Suga gains +1");
await resume("agora","cp_roof",["power_b20","power_b16"],5);e=enemy("enemy_1");d.pos(center(e)+70,feet(e));step();step("KeyF");assert.equal(state().sugaCooldown,7);tick(110);assert.equal(enemy("enemy_1").health,0);
// A 30 HP boss demonstrates Suga pogo's exact upgraded damage, not overkill on 3 HP enemies.
await resume("bloque_19","b19_checkpoint_roof",["power_b20","power_b16"],5,{progression:{b16_permit_b19:true,b16_professor_defeated:true}});
d.pos(1430,384);step();close();let boss=state().enemies.find(e=>e.kind==="alcides");assert.equal(boss.health,30);
d.pos(center(boss)-60,feet(boss));step("KeyW");tick(18);step("KeyF");assert.equal(state().cast,"pogo");assert.equal(state().castTarget,boss.id);
tick(60);assert.equal(state().enemies.find(e=>e.kind==="alcides").health,25,"Suga pogo does base 3 + 2 damage");
// Zoom with the real input loop, including wrapping floor and shared team.
await resume("bloque_21","checkpoint_entry",[],5,{mouseMode:true,split:true});
step("KeyQ");assert(state().scout);const original=state().player,partner0=state().partner,normal=state().scoutZoom;
for(let i=0;i<330;i++)frame("Minus");
assert(state().scoutZoom<normal*.15);assert(Math.abs(state().scoutZoom-Math.min(960/7168,540/3840))<.002);
assert.deepEqual(actor(),original);assert.deepEqual(state().partner,partner0);
d.render();
frame("Equal");tick(120);assert(Math.abs(state().scoutZoom-normal)<.002);
frame("KeyD");assert(state().scout);frame("KeyQ");
assert(!state().scout&&state().scoutZoom===normal);assert(state().scentGuide?.id==="exit_20");
assert(state().scentGuideTime>4.9);d.render();
console.log("All six pickups are on existing platforms, persist, do not duplicate; max HP 9, attack tiers/cooldowns, all story priorities, locked markers, true zoom and stationary team OK");
