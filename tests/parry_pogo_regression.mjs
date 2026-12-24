import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";
import {rectAttack,beamAttack,attackContact,attackOverlapsRect,stompedEnemy,deathCoinCost,meleePhase,ENEMY_WINDUP,PEBBLE_COOLDOWN} from "../src/combat/parry.js";
import {createPebble,stepPebble,drawCriticalDanger} from "../src/combat/combatEffects.js";
import {stepProfessorFight,createProfessorFight} from "../src/combat/b16Professor.js";
import {stepAlcidesFight,createAlcidesFight} from "../src/combat/b19Alcides.js";

// Finite attack geometry: no parry from the broad bounding box of a sloped beam.
const beam=beamAttack({x:0,y:0},{x:100,y:100},4);
assert(attackOverlapsRect(beam,{x:42,y:42,width:10,height:10}));
assert(!attackOverlapsRect(beam,{x:0,y:80,width:10,height:10}));
assert(attackContact({x:0,y:50},{x:100,y:50},beam,3)!==null);
assert.equal(attackContact({x:0,y:90},{x:40,y:90},beam,3),null);
const a={x:0,y:74,width:22,height:26,facing:1};
const floor={x:0,y:100,width:300,height:16,kind:"solid"};
let p=createPebble(a,null,floor);
let target={id:"husky",x:125,y:74,width:24,height:26,alive:true};
let hazard={shape:rectAttack({x:70,y:75,width:35,height:25})};
assert.equal(stepPebble(p,.5,[target],[floor],[hazard]).parry,hazard);
assert(p.done&&p.x<target.x);
p=createPebble(a,null,floor);
assert.equal(stepPebble(p,.5,[target],[floor,{x:45,y:50,width:12,height:50,kind:"solid"}],[hazard]),null);
assert(p.done&&p.x===45,"wall prevents a parry on the other side");
assert.equal(stompedEnemy({...a,x:125},70,80,[target],(x,y)=>x-y),target);
assert.equal(stompedEnemy({...a,x:125},90,95,[target],(x,y)=>x-y),null,"side contact is not pogo");
assert.equal(stompedEnemy({...a,x:125},80,70,[target],(x,y)=>x-y),null,"rising is not pogo");
for(const [coins,cost] of [[0,0],[1,1],[9,1],[10,1],[11,2],[99,10],[100,10],[101,11]])assert.equal(deathCoinCost(coins),cost);

// Optional interception callbacks run BEFORE boss hazards damage any actor.
const arena={x:0,y:0,width:500,height:300},camera={x:10,y:10};
const boss={x:300,y:232,width:40,height:68,health:30,hurtTimer:0,direction:1};
const victim={id:"copito",x:100,y:274,width:22,height:26};
const laser={origin:{x:111,y:20},target:{x:111,y:287},fireAt:0,end:1,hitIds:[]};
let f=createProfessorFight(arena,[camera]);f.lasers=[structuredClone(laser)];
f.vials=[{from:{x:111,y:287},target:{x:111,y:295},start:0,impact:.85,end:1.3,hitIds:[]}];
let records=[];
assert.deepEqual(stepProfessorFight(f,.01,boss,[victim],r=>{records.push(r.kind);return true;}),[]);
assert.deepEqual(records,["laser","vial"]);assert(!f.lasers.length&&!f.vials.length);
f=createAlcidesFight(arena,[camera]);f.lasers=[structuredClone(laser)];f.roots=[{x:111,y:300,fireAt:0,end:.8,hitIds:[]}];
records=[];assert.deepEqual(stepAlcidesFight(f,.2,boss,[victim],0,r=>{records.push(r.kind);return true;}).hits,[]);
assert.deepEqual(records,["laser","root"]);assert(!f.lasers.length&&!f.roots.length);

// Reduced-motion is static and the normal danger vignette changes smoothly.
function stops(time,reduced){
 const result=[];
 const ctx={save(){},restore(){},strokeRect(){},fillRect(){},createRadialGradient(){return {addColorStop:(...v)=>result.push(v)};}};
 drawCriticalDanger(ctx,960,540,time,reduced);return result;
}
assert.notDeepEqual(stops(0,false),stops(.36,false));
assert.deepEqual(stops(0,true),stops(.36,true));

await import("./agora_regression.mjs");
let d=window.__copitoDebug,serial=0;
const el=id=>document.querySelector(id),state=()=>d.state(),enemy=id=>state().enemies.find(e=>e.id===id);
const key="copito-adventure-save-v1",center=e=>e.x+e.width/2,feet=e=>e.y+e.height;
const close=()=>{while(!el("#dialogue-box").hidden)el("#dialogue-button").events.click();};
async function reload(id="copito",gadget=null,coins=51,health=5){
 const save=JSON.parse(localStorage.getItem(key));
 Object.assign(save,{area:"agora",checkpointId:"cp_roof",mouseMode:id==="misky"||id==="algodon",mistyMode:id==="misty",split:id==="misky"||id==="algodon",equippedGadget:gadget,equippedGadget2:null,pebbleCooldown:0,money:coins,health});
 Object.assign(save.progression,{mouse_roster:true,mouse_split:true,misty_roster:true,misty_claw:true,story_misky_rescue:true,gadget_owned_pebble:true,story_agora_husky_encounter:true});
 localStorage.setItem(key,JSON.stringify(save));
 await import(pathToFileURL(process.cwd()+"/src/game.js").href+"?parry-"+(++serial));
 d=window.__copitoDebug;el("#continue-game-button").events.click();await d.waitLevel();close();
}
function ticks(n){for(let i=0;i<n;i++)d.tick(1/120);}
function frames(n){for(let i=0;i<n;i++)d.frame([],1/120);}
// The actual physics loop crosses the enemy top, without holding attack/down.
for(const id of ["copito","misty","misky","algodon"]){
 await reload(id);
 const e=enemy("enemy_1"),hp=e.health;
 if(id==="algodon"){d.go("cp_roof");d.partnerPos(center(e),e.y-2);}
 else {d.pos(center(e),e.y-2);if(id==="misky")d.partnerPos(center(e)-250,feet(e));}
 let hit=false;
 for(let i=0;i<30;i++){
   d.frame([],1/120);
   const a=id==="algodon"?state().partner:state().player;
   if(a.pogoTimer>0){assert(a.vy<0,id+" rebounds");hit=true;break;}
 }
 assert(hit,id+" pogo without input");
 assert.equal(state().player.health,5,id+" did not take contact damage");
 assert.equal(enemy("enemy_1").health,hp-1);
 assert(state().combatEffects.some(f=>f.type==="pogo"));
 frames(12);assert.equal(enemy("enemy_1").health,hp-1,"one hit on the same bounce");
}
console.log("All four animals automatically pogo on actual enemies");

// A deliberate drop starts the pose before reaching an enemy, for every actor.
for(const id of ["copito","misty","misky","algodon"]){
 await reload(id);
 const e=enemy("enemy_1"), hp=e.health, clone=id==="algodon";
 if(clone){d.go("cp_roof");d.partnerPos(center(e),e.y-58);}
 else {d.pos(center(e),e.y-58);if(id==="misky")d.partnerPos(center(e)-250,feet(e));}
 d.step([clone?"ArrowDown":"KeyS"]);
 let a=clone?state().partner:state().player;
 assert(a.manualPogo&&a.vy>240,id+" immediately begins downward strike");
 assert.equal(enemy("enemy_1").health,hp);
 d.render();
 let hit=false;
 for(let i=0;i<40;i++){
   d.frame([],1/120);a=clone?state().partner:state().player;
   if(a.pogoTimer>0){assert(!a.manualPogo&&a.vy<0);hit=true;break;}
 }
 assert(hit,id+" manual strike bounces on the enemy");
 assert.equal(enemy("enemy_1").health,hp-1);assert.equal(state().player.health,5);
}
console.log("S/ArrowDown: all four pets show the diving pose before contact and rebound safely");

await reload();
let sugaEnemy=enemy("enemy_1");
d.pos(center(sugaEnemy)-55,feet(sugaEnemy));d.step(["KeyW"]);
d.step(["KeyF"]);
assert.equal(state().cast,"pogo");assert.equal(state().castStage,"pogo");assert.equal(state().castTarget,"enemy_1");
assert.equal(enemy("enemy_1").health,3,"the aerial hit must not be instantaneous");
frames(20);assert.equal(enemy("enemy_1").health,3);d.render();
frames(48);assert.equal(enemy("enemy_1").health,0,"Suga aerial pogo applies three damage once");
assert(state().sugaCooldown>0);
frames(50);assert.equal(state().cast,null);
console.log("Airborne Suga: animated descent, triple damage, shared cooldown and recovery");

// Real enemy windup; wait at a position where only the two attack rectangles touch.
async function prepareClash(gadget){
 await reload("copito",gadget);
 const e=enemy("enemy_1");
 d.pos(center(e)+180,feet(e));d.step([]);d.tick(1/120);
 assert(!enemy("enemy_1").meleeAttack,"enemy does not attack outside impact range");
 d.pos(center(e)+61,feet(e));d.step(["KeyA"]);
 d.tick();assert(enemy("enemy_1").meleeAttack,"enemy telegraphs the melee");
 const until=ENEMY_WINDUP-enemy("enemy_1").meleeAttack.time+.0001;
 d.tick(until);
 assert.equal(meleePhase(enemy("enemy_1")),"active");
}
await prepareClash(null);
assert(state().player.health>=4&&state().player.health<=5);
assert(!state().pebbles.length);

// X cannot trigger a second throw during cooldown; J remains independent melee.
await reload("copito","pebble");
let e=enemy("enemy_1");d.pos(center(e)-100,feet(e));d.step(["KeyD","KeyX"]);assert(state().pebbles.length===1);
for(let i=0;i<55;i++)d.frame([],1/120);
d.step(["KeyX"]);assert(!state().pebbles.length&&state().pebbleCooldown>1);
d.go("cp_roof");d.step(["KeyJ"]);assert(state().player.strike,"J remains normal attack with gadget equipped");
assert(!state().pebbles.length);
for(let i=0;i<247;i++)d.frame([],1/120);
assert.equal(state().pebbleCooldown,0);
d.step(["KeyX"]);assert.equal(state().pebbleCooldown,2);
await reload("misky","pebble");
d.go("cp_roof");d.partnerPos(center(state().player)+20,feet(state().player));
d.step(["KeyX","KeyY"]);assert.equal(state().pebbles.length,1,"shared cooldown prevents double throw");

// A melee clash against a laser during the actual fire frame cancels damage.
await reload();
e=enemy("enemy_5");d.pos(center(e)+110,feet(e));d.step(["KeyA"]);d.tick();
assert(enemy("enemy_5").laserAttack);
ticks(83);
assert(enemy("enemy_5").laserAttack&&enemy("enemy_5").laserAttack.time<.75);
d.step(["KeyJ"]);ticks(12);
assert(!enemy("enemy_5").laserAttack);
assert.equal(state().player.health,5);
assert(state().combatEffects.some(f=>f.type==="parry"));

// A root strike intercepted before it reaches Copito never causes a pull.
await reload();e=enemy("enemy_18");d.pos(center(e)+112,feet(e));d.step(["KeyA"]);d.tick();ticks(185);
assert(enemy("enemy_18").whipAttack);
d.step(["KeyJ"]);ticks(5);
assert(!enemy("enemy_18").whipAttack);
assert.equal(state().player.health,5);assert(!state().player.rootPull);
assert(state().combatEffects.some(f=>f.type==="parry"));

// A single heart activates danger; fatal damage deducts rounded-up coins
// exactly once, including when the struck actor is Algodón.
for(const [id,coins,remaining] of [["copito",11,9],["misty",1,0],["algodon",101,90],["copito",0,0]]){
 await reload(id,null,coins,1);
 d.go("cp_roof");if(id==="algodon")d.partnerPos(center(state().player),feet(state().player));
 frames(3);assert(state().criticalTime>0);
 e=enemy("enemy_1");
 if(id==="algodon")d.partnerPos(center(e),feet(e));else d.pos(center(e),feet(e));
 d.tick();
 assert.equal(state().player.health,5);
 assert.equal(state().money,remaining);
 assert.equal(state().player.x,state().player.checkpointX);
 assert.equal(JSON.parse(localStorage.getItem(key)).money,remaining,"death fee is persisted");
 ticks(10);assert.equal(state().money,remaining);
 d.frame([]);assert.equal(state().criticalTime,0);
}
console.log("Parry: physical, projectile, laser and roots; 2 s cooldown; danger and rounded death fees OK");
