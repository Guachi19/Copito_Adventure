import assert from "node:assert/strict";
import fs from "node:fs";
import {missionUnlocked,MISSIONS,createMissionLevel,createMissionRun,missionReady,checkMissionMovement,hitMissionRelay} from "../src/postgame/missions.js";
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
 assert(!missionReady(run,dead),"kills alone cannot complete "+m.id);
 for(const k of m.tasks)run.flags[k]=true;
 assert(missionReady(run,dead));
 if(dead.length){dead[0].alive=true;assert(!missionReady(run,dead),"all enemies must be cleared");}
}
let run=createMissionRun("archive");
assert.equal(checkMissionMovement(run,{grounded:false,extraJump:false},180,548,true,false),null);
assert.equal(checkMissionMovement(run,{grounded:false,extraJump:true},180,548,false,false),"jump");
assert.equal(checkMissionMovement(run,{facing:1,dashTimer:.2},1010,505,false,false),null);
assert.equal(checkMissionMovement(run,{facing:1,dashTimer:.2},1010,505,true,false),"dash");
run=createMissionRun("electronics");
assert.equal(checkMissionMovement(run,{},390,704,false,false),null);
assert.equal(checkMissionMovement(run,{},390,704,false,true),"shield");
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
assert(gadgetData.items.filter(x=>x.stock==="julian_shop").every(x=>x.price===100));
assert(gadgetData.items.some(x=>x.id==="rc_car"&&x.stock==="mission_reward"));
console.log("Postgame: maps, route actions, rewards, RC swept collisions, pebble range, prices, roster and saved stats OK.");

import {createMaze,stepMaze,shootMazeRelay,raceStatus} from "../src/postgame/challenges.js";
import {CAMPUS_BUILDINGS,campusCanEnter,campusWalkable} from "../src/world/campusExterior.js";
for(const m of MISSIONS){assert.equal(missionUnlocked(m,{}),m.id!=="pool");assert.equal(campusCanEnter(m.area,{}),m.id!=="pool");const b=CAMPUS_BUILDINGS.find(b=>b.id===m.area);assert(campusWalkable(b.door.x,b.door.y),"reachable door "+m.area);}
assert(!campusCanEnter("piscina",{story_b19_reunion:true}));assert(campusCanEnter("piscina",{story_b19_reunion:true,b19_alcides_defeated:true}));
const maze=createMaze();assert.equal(maze.books.length,3);
maze.x=maze.shieldGate.x-.25;maze.y=maze.shieldGate.y+.5;stepMaze(maze,1,0,.15,4.5,false);assert(maze.x<maze.shieldGate.x);
stepMaze(maze,1,0,.15,4.5,true);assert(maze.shieldPassed);
maze.x=maze.relay.x-.5;maze.y=maze.relay.y+.5;maze.facing=[1,0];assert(shootMazeRelay(maze));assert(maze.relayOn);
const race=createMissionRun("pool");race.racing=true;assert.equal(raceStatus(race,1,721,80,8680),"lost");
race.racing=true;race.elapsed=44;assert.equal(raceStatus(race,1,640,8680,8680),"lost");
race.racing=true;race.elapsed=20;race.flags={jump:true,dash:true};assert.equal(raceStatus(race,1,640,8680,8680),"won");
assert.equal(rewardModifiers(new Set(["pool"])).speed,1.15);
console.log("New doors, maze gate physical shield/relay, 45-second race, water and speed reward OK.");
