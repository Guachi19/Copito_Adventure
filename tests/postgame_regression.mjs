import assert from "node:assert/strict";
import fs from "node:fs";
import {missionUnlocked,MISSIONS,createMissionLevel,createMissionRun,missionReady,hitMissionRelay} from "../src/postgame/missions.js";
import {createRcCar,stepRcCar,RC_DAMAGE} from "../src/postgame/rcCar.js";
import {formatTime,rewardModifiers,loadRunStats} from "../src/postgame/stats.js";
import {unlockedPets} from "../src/postgame/presentation.js";
import {createPebble,stepPebble,PEBBLE_RANGE} from "../src/combat/combatEffects.js";
for(const m of MISSIONS){
 const level=createMissionLevel(m.id);
 if(m.id==="pool"||m.id==="library")assert.equal(level.objects.enemy.length,0);else assert(level.objects.enemy.length>=6);
 assert(level.objects.enemy.every(e=>level.solid.concat(level.oneway).some(r=>r.y===e.y&&e.x>=r.x&&e.x<=r.x+r.width)));
 assert(level.objects.checkpoint.length>=(m.id==="pool"||m.id==="library"?1:3));
 const run=createMissionRun(m.id);
 const dead=level.objects.enemy.map(e=>({...e,alive:false}));
 assert.equal(missionReady(run,dead),m.id==="archive");
 assert.equal(level.objects.worldExit.length,2);
 for(const o of level.objects.worldExit)assert(level.solid.concat(level.oneway).some(r=>o.y===r.y&&o.x>=r.x&&o.x<=r.x+r.width));
 for(const k of m.tasks)run.flags[k]=true;
 assert(missionReady(run,dead));
 if(dead.length){dead[0].alive=true;assert(!missionReady(run,dead),"all enemies must be cleared");}
}
const run=createMissionRun("electronics"),port=createMissionLevel("electronics"),door=port.objects.abilityGate[0];
const actor={x:346,y:678,width:20,height:26};
assert(!seesBarrier(door.sensor,[actor],0,port.solid));
assert(!seesBarrier(door.sensor,[{...actor,x:200}],1,port.solid));
assert(!seesBarrier(door.sensor,[{...actor,x:430}],1,port.solid));
assert(!seesBarrier(door.sensor,[{...actor,y:541}],1,port.solid));
assert(!seesBarrier(door.sensor,[actor],1,[{x:372,y:640,width:10,height:64}]));
assert(seesBarrier(door.sensor,[actor],1,port.solid));
advanceDoors(run,port,[actor],1,.2);assert(door.open>0&&door.open<1);
advanceDoors(run,port,[],0,.3);assert.equal(door.open,1);
assert(!hitMissionRelay(run,{x:960,y:490},{x:1020,y:490,age:.2}));
assert(hitMissionRelay(run,{x:960,y:519},{x:1010,y:519,age:.2}));
assert.equal(RC_DAMAGE,5);
const floor={x:0,y:100,width:300,height:20,kind:"solid"},wall={x:160,y:0,width:15,height:100,kind:"solid"};
const car=createRcCar(25,100,1),enemy={id:"e",x:72,y:75,width:24,height:25,alive:true},other={...enemy,id:"f",x:210};
assert.deepEqual(stepRcCar(car,.2,[floor,wall],[enemy,other],()=>true).map(e=>e.id),["e"]);
assert.equal(stepRcCar(car,.2,[floor,wall],[enemy,other],()=>true).length,0);
assert(car.done&&car.x<=148);
let p=createPebble({x:0,y:80,width:20,height:20,facing:1},null,floor,PEBBLE_RANGE*1.2);
stepPebble(p,1,[],[floor]);assert.equal(p.distance,180);assert(p.done);
assert.deepEqual(unlockedPets({}),["copito"]);
assert.deepEqual(unlockedPets({suga:true,mouse_roster:true,misty_roster:true}),["copito","suga","misty","misky","algodon"]);
assert.equal(formatTime(7382),"02:03:02");assert.equal(loadRunStats().finishedSeconds,null);
assert.deepEqual(rewardModifiers(new Set(["garden","electronics"])),{melee:.85,suga:.85,pebbleRange:1.2,speed:1});
const gadgetData=JSON.parse(fs.readFileSync(new URL("../src/assets/items/gadgets.json",import.meta.url)));
const shop=gadgetData.items.filter(x=>x.stock==="julian_shop");
assert.deepEqual(Object.fromEntries(shop.map(x=>[x.id,x.price])),{pebble:70,barrier:85,wall_grip:95,double_jump:120,long_dash:130});
assert.equal(shop.reduce((sum,x)=>sum+x.price,0),500);
assert(gadgetData.items.some(x=>x.id==="rc_car"&&x.stock==="mission_reward"));
console.log("Postgame: maps, route actions, rewards, RC swept collisions, pebble range, prices, roster and saved stats OK.");

import {advanceDoors,seesBarrier,raceStatus} from "../src/postgame/challenges.js";
import {CAMPUS_BUILDINGS,campusCanEnter,campusAccessReason,campusWalkable} from "../src/world/campusExterior.js";
for(const m of MISSIONS){assert.equal(missionUnlocked(m,{}),m.id!=="pool");assert.equal(campusCanEnter(m.area,{}),m.id!=="pool");const b=CAMPUS_BUILDINGS.find(b=>b.id===m.area);assert(campusWalkable(b.door.x,b.door.y),"reachable door "+m.area);}
assert(campusCanEnter("agora",{}));
for(const [area,flag] of Object.entries({bloque_21:"food",bloque_20:"b21_key",bloque_14:"b20_clue",bloque_19:"b16_permit_b19",coliseo:"b14_coliseo_clue",intercampus:"intercampus_unlocked"})){
  assert(!campusCanEnter(area,{}),area+" needs its story item");
  assert(!campusCanEnter(area,{},area),"even re-entering must respect the story flag");
  assert(campusAccessReason(area,{}));
  assert(campusCanEnter(area,{[flag]:true}),area+" unlocks with its original flag");
  assert.equal(campusAccessReason(area,{[flag]:true}),"");
}
assert(!campusCanEnter("bloque_16",{}));
assert(!campusCanEnter("bloque_16",{b14_coliseo_clue:true}));
for(const hero of ["misty_roster","mouse_roster"]){
  assert(!campusCanEnter("bloque_16",{[hero]:true}));
  assert(campusCanEnter("bloque_16",{b14_coliseo_clue:true,[hero]:true}));
}
assert(!campusCanEnter("piscina",{story_b19_reunion:true}));assert(campusCanEnter("piscina",{story_b19_reunion:true,b19_alcides_defeated:true}));
const library=createMissionLevel("library");
assert.equal(library.objects.books.length,3);
assert(library.oneway.length>=20&&library.height>1300);
import {loadTiledMap} from "../src/world/tiledLoader.js";
globalThis.fetch=async path=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(path))});
for(const area of ["agora","bloque_21","bloque_20","bloque_14","bloque_16","bloque_19","coliseo","intercampus"]){
 const level=await loadTiledMap("src/assets/maps/"+area+"/"+area+".tmj");
 const exits=level.objects.worldExit;
 const metadata="src/assets/maps/"+area+"/"+area+"_progression.json";
 if(fs.existsSync(metadata)){
   const objects=JSON.parse(fs.readFileSync(metadata)).objects;
   const position=o=>[o.id,o.x,o.y,o.properties.targetArea];
   assert.deepEqual(objects.filter(o=>o.type==="worldExit").map(position),exits.map(position));
 }
 assert.deepEqual(exits.map(o=>o.properties.endpoint),["start","end"]);
 assert(!level.objects.abilityGate?.some(o=>["gate_dash","gate_suga","gate_map","gate_shortcut","b16_team_gate"].includes(o.id)));
 const ids=level.map.layers.flatMap(l=>(l.objects||[]).map(o=>o.id));
 assert.equal(new Set(ids).size,ids.length,area);
 for(const o of exits){
   assert.equal(o.properties.targetArea,"campus");
   assert([...level.solid,...level.oneway].some(r=>r.y===o.y&&o.x>=r.x&&o.x<=r.x+r.width),o.id);
   assert(!level.solid.some(r=>o.x+11>r.x&&o.x-11<r.x+r.width&&o.y>r.y&&o.y-26<r.y+r.height),o.id+" blocked");
 }
}
const race=createMissionRun("pool");race.racing=true;assert.equal(raceStatus(race,1,721,80,8680),"water");
race.racing=true;race.elapsed=44;assert.equal(raceStatus(race,1,640,8680,8680),"timeout");
race.racing=true;race.elapsed=20;assert.equal(raceStatus(race,1,640,8680,8680),"won");
assert.equal(rewardModifiers(new Set(["pool"])).speed,1.15);
console.log("New doors, sensor cone, side-scrolling library, 45-second race, water and speed reward OK.");
