import {createMissionLevel} from "../src/postgame/missions.js";
import {enemyCoinReward} from "../src/combat/enemyLoot.js";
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
const flags={story_b19_reunion:true,b19_alcides_defeated:true,b16_professor_defeated:true,hasDash:true,backpack:true,backpack_second_pocket:true,story_agora_intro:true,story_farewell:true,suga:true,food:true,mouse_roster:true,mouse_split:true,mouse_dash:true,misty_roster:true,misty_claw:true,misty_dash:true,gadget_owned_double_jump:true,gadget_owned_long_dash:true,gadget_owned_barrier:true,gadget_owned_pebble:true};
localStorage.setItem(KEY,JSON.stringify({area:"agora",checkpointId:"spawn_agora",hasDash:true,health:5,money:100,runStats:{seconds:3600,finishedSeconds:3500,kills:12,deaths:2,parries:8,pogos:9},equippedGadget:"double_jump",equippedGadget2:"long_dash",mouseMode:false,mistyMode:false,split:false,progression:flags}));
await import("../src/game.js");
const d=window.__copitoDebug,state=()=>d.state();
el("#continue-game-button").events.click();await d.waitLevel();await new Promise(r=>setImmediate(r));
assert.equal(state().area,"agora");
// Quest completion pays its own fixed bonus; enemy coins count only if
// collected. Any uncollected drops remain in the saved mission for later.
const assertMissionBalance=(base,ids)=>{
  const saved=JSON.parse(localStorage.getItem(KEY));
  const pending=ids.flatMap(id=>saved.enemyLoot?.["mission_"+id]||[]).reduce((n,c)=>n+c.value,0);
  const dropped=ids.flatMap(id=>createMissionLevel(id).objects.enemy).reduce((n,e)=>n+enemyCoinReward(e.properties.kind),0);
  assert.equal(state().money+pending,base+dropped);
};
const enter=i=>{el("#open-side-missions").events.click();const card=el("#side-mission-list").children[i];assert(card,"board has mission");card.children.at(-1).events.click();};
enter(0);assert.equal(state().area,"mission_archive");assert.equal(JSON.parse(localStorage.getItem(KEY)).area,"agora");
const x=()=>state().player.x+state().player.width/2,feet=()=>Math.round(state().player.y+state().player.height);
const frames=(n,keys=[])=>{for(let i=0;i<n;i++)d.frame(keys);};
const exitDone=async()=>{assert(state().exiting);d.render();frames(50);assert(state().exiting);frames(60);await d.waitLevel();await new Promise(r=>setImmediate(r));};
const exitEnd=async()=>{d.go("side_end");d.frame(["KeyE"]);await exitDone();};
const killAll=()=>{for(const e of state().enemies)for(let i=0;i<30;i++)d.hitEnemy(e.id);};
const changeGear=(...ids)=>{el("#inventory-button").events.click();for(const g of ids)el("#gadget-"+g).events.click();el("#close-inventory").events.click();};
const jumpTwice=(keys=[])=>{d.frame([...keys,"KeyW"]);frames(50,keys);d.frame([...keys,"KeyW"]);};
killAll();
d.pos(185,704);d.frame(["KeyW"]);frames(118);assert.equal(feet(),704);
jumpTwice();frames(98);assert.equal(feet(),548);
d.pos(530,548);jumpTwice();frames(98);assert.equal(feet(),392);
d.pos(646,392);jumpTwice(["KeyD"]);frames(42,["KeyD"]);d.frame(["KeyD","KeyK"]);frames(150,["KeyD"]);frames(25);
assert(x()>1410&&feet()===392,"reached architecture balcony with movement alone");
await exitEnd();
assert.equal(state().area,"agora");assert.deepEqual(state().completedMissions,["archive"]);assert(state().progression.gadget_owned_rc_car);assertMissionBalance(200,["archive"]);
assert.equal(JSON.parse(localStorage.getItem(KEY)).checkpointId,"spawn_agora");
assert.equal(JSON.parse(localStorage.getItem(KEY)).completedMissions[0],"archive");
el("#close-side-board").events.click();
enter(1);assert.equal(state().area,"mission_garden");
d.pos(80,704);d.step(["KeyT"]);assert.equal(state().playerId,"misky");
assert.equal(state().motion,"exit");d.render();frames(45);
assert.equal(state().motion,"enter");d.render();frames(45);assert(!state().motion);
d.pos(150,704);d.partnerPos(330,704);for(let i=0;i<70;i++)d.step([]);
assert.equal(state().sideMission.flags.plates,true);
d.pos(625,536);d.partnerPos(625,536);d.step(["KeyV"]);assert.equal(state().playerId,"misty");
assert.equal(state().motion,"exit");d.render();frames(45);
assert.equal(state().motion,"enter");d.render();frames(45);assert(!state().motion);
d.pos(810,536);d.step(["KeyD","KeyJ"]);
for(let hit=1;hit<3;hit++){for(let i=0;i<70;i++)d.step([]);d.step(["KeyJ"]);}
assert.equal(state().sideMission.flags.claw,true);
for(const enemy of state().enemies)for(let i=0;i<30;i++)d.hitEnemy(enemy.id);
el("#inventory-button").events.click();el("#gadget-long_dash").events.click();el("#gadget-barrier").events.click();el("#close-inventory").events.click();
d.pos(1000,536);d.step(["KeyW"]);for(let i=0;i<48;i++)d.step([]);d.step(["KeyW"]);for(let i=0;i<55;i++)d.step([]);
frames(42);assert.equal(feet(),368);
d.pos(1275,368);d.step(["KeyB"]);d.step(["KeyD"]);assert(state().sideMission.flags.art_shield);
frames(60);assert.equal(state().sideMission.doors[2],1);await exitEnd();
assert.equal(state().area,"agora");assert(state().completedMissions.includes("garden"));
assertMissionBalance(320,["archive","garden"]);
console.log("Game integration: real mission traversal, mouse plates, Misty claw, unique rewards and campaign checkpoint return OK.");
el("#close-side-board").events.click();
enter(2);assert.equal(state().area,"mission_electronics");
el("#inventory-button").events.click();
for(const g of ["double_jump","pebble"])el("#gadget-"+g).events.click();
el("#close-inventory").events.click();
assert(state().equippedGadget==="barrier"||state().equippedGadget2==="barrier");assert(state().equippedGadget==="pebble"||state().equippedGadget2==="pebble");
for(const enemy of state().enemies)for(let i=0;i<30;i++)d.hitEnemy(enemy.id);
for(let i=0;i<700;i++)d.frame([], .025);
d.pos(375,704);d.step(["KeyB"]);assert(state().barrierTimer>0);d.step(["KeyD"]);
assert.equal(state().sideMission.flags.shield,true);
for(const enemy of state().enemies)for(let i=0;i<30;i++)d.hitEnemy(enemy.id);
d.pos(900,536);d.step(["KeyD","KeyX"]);for(let i=0;i<25;i++)d.tick(.025);
assert.equal(state().sideMission.flags.relay,true);
frames(60);await exitEnd();
assert.equal(state().area,"agora");assert(state().completedMissions.includes("electronics"));assertMissionBalance(470,["archive","garden","electronics"]);
assert.equal(state().upgradeStats.sugaCooldown,8.5);
assert(state().progression.gadget_owned_emp);assert(state().progression.gadget_owned_magnet);
el("#close-side-board").events.click();
el("#inventory-button").events.click();el("#gadget-barrier").events.click();el("#gadget-rc_car").events.click();el("#close-inventory").events.click();
d.pos(272,2400);d.frame(["KeyG"]);assert(state().rcCooldown>0&&state().rcCar);
d.render();
assert.equal(JSON.parse(localStorage.getItem(KEY)).completedMissions.length,3);
console.log("Game integration: real shield and projectile relay, EMP reward, cooldown improvement, RC launch, render and persistence OK.");

el("#open-victory").events.click();
assert.equal(el("#victory-dashboard").hidden,false);
assert.equal(el('[data-result="time"]').textContent,"00:58:20");
assert.equal(el('[data-result="missions"]').textContent,"3/5");
el("#victory-continue").events.click();assert(el("#victory-dashboard").hidden);
console.log("Victory dashboard shows persisted, actual stats and current completion.");

enter(3);assert.equal(state().area,"mission_library");
changeGear("rc_car","double_jump","pebble","barrier");
// No debug movement in the library. Every branch starts at the previous landing.
const walkTo=target=>{
 const key=x()>target?"KeyA":"KeyD";
 for(let i=0;i<800&&Math.abs(target-x())>1.1;i++)d.frame([key]);
 assert(Math.abs(target-x())<=1.1,"blocked at "+x()+","+feet()+" on the way to "+target);
};
const climb=(target,y)=>{
 const key=target>x()?"KeyD":"KeyA";
 if(Math.abs(target-x())>115)jumpTwice([key]);else jumpTwice();
 walkTo(target);frames(100);
 assert.equal(feet(),y,"landing x="+x());
};
walkTo(376);
climb(376,1156);climb(376,1000);climb(376,844);
walkTo(130);assert(state().sideMission.flags.west);
d.frame(["KeyS"]);frames(140);assert.equal(feet(),1312);
for(const takeoff of [600,890]){
 walkTo(takeoff);d.frame(["KeyD","KeyW"]);frames(115,["KeyD"]);assert.equal(feet(),1312);
}
walkTo(1360);frames(700);frames(55,["KeyD"]);assert(x()<1450);
d.frame(["KeyB"]);frames(20,["KeyD"]);assert(x()<1450&&state().sideMission.doors[0]>0);
walkTo(2270);assert(state().sideMission.flags.archive);
walkTo(1210);
changeGear("barrier","long_dash");
climb(1210,1156);walkTo(1300);climb(1480,1000);
walkTo(1550);climb(1720,844);walkTo(1800);climb(1800,688);climb(1650,532);climb(1650,376);
walkTo(1695);jumpTwice(["KeyD"]);frames(42,["KeyD"]);d.frame(["KeyD","KeyK"]);frames(155,["KeyD"]);frames(25);
assert.equal(feet(),376);assert(x()>2448);
walkTo(2850);d.frame(["KeyD","KeyW"]);frames(117,["KeyD"]);walkTo(3460);
assert(state().sideMission.flags.loft);d.render();
walkTo(3500);d.frame(["KeyS"]);frames(140);assert.equal(feet(),844);
walkTo(3624);d.frame(["KeyE"]);await exitDone();
assert(state().completedMissions.includes("library"));assert(state().progression.gadget_owned_drone);assertMissionBalance(570,["archive","garden","electronics","library"]);
console.log("Library: jumping, high gallery dash, shield, three books and drone reward OK.");
el("#close-side-board").events.click();
el("#inventory-button").events.click();
for(const id of ["double_jump","long_dash","drone","emp"])el("#gadget-"+id).events.click();
el("#close-inventory").events.click();
enter(0);const before=state().player.health;
d.pos(120,704);d.frame(["KeyZ"]);assert(state().drone&&state().drone.hp===2);assert(state().droneCooldown>59);
d.frame(["KeyD","KeyJ"],.02);assert.equal(state().player.health,before);d.frame(["KeyZ"]);assert(!state().drone);
d.frame(["Digit1"]);assert(state().empCooldown>59);assert(state().enemies.some(e=>e.empTimer>0));
console.log("Drone control/2 HP/exit and EMP actual activation OK.");
el("#open-side-missions").events.click();el("#leave-side-mission").events.click();await d.waitLevel();await new Promise(r=>setImmediate(r));
enter(4);assert.equal(state().area,"mission_pool");assert.equal(state().enemies.length,0);
el("#inventory-button").events.click();for(const id of ["drone","emp","double_jump","long_dash"])el("#gadget-"+id).events.click();el("#close-inventory").events.click();
const start=()=>{
 d.frame(["KeyE"]);assert.equal(state().sideMission.phase,"ready");
 frames(55,["KeyD"]);assert.equal(state().sideMission.phase,"intro");
 assert.equal(el("#dialogue-text").textContent,"¡Ánimo, Copito! No me vencerás en esta carrera.");
 el("#dialogue-button").events.click();frames(90);d.render();
 assert.equal(state().sideMission.elapsed,0);assert.equal(state().sideMission.phase,"dive");
 frames(45);assert(state().sideMission.racing);d.render();
};
for(const [i,id] of ["copito","misty","misky","algodon","suga"].entries()){
 d.frame(["Digit"+(i+1)]);assert.equal(state().playerId,id);d.render();
}
start();frames(150,["KeyD"]);assert.equal(state().sideMission.phase,"ready");
start();for(let i=0;i<1501;i++)d.frame([],.03);assert.equal(state().sideMission.phase,"ready");
start();
const platforms=(await import("../src/postgame/missions.js")).createMissionLevel("pool").solid.filter(r=>r.width>100);
const runTo=goal=>{
 for(let i=0;i<500&&x()<goal;i++)d.frame(["KeyD"]);
 assert(x()>=goal,"could not run to "+goal+" reached "+x()+" y="+feet());
};
for(let i=1;i<platforms.length;i++){
 const prev=platforms[i-1],next=platforms[i],edge=prev.x+prev.width;
 if(next.x-edge>700){
   runTo(edge-34);jumpTwice(["KeyD"]);frames(50,["KeyD"]);
   d.frame(["KeyD","KeyK"]);frames(112,["KeyD"]);
 }else if(next.x-edge>300){
   runTo(edge-112);d.frame(["KeyD","KeyK"]);
   if(i===1){d.frame(["Digit4"]);assert.equal(state().playerId,"algodon");assert(!state().player.dashReady);}
   frames(86);
 }else{
   runTo(edge-60);jumpTwice(["KeyD"]);runTo(next.x+72);
 }
 frames(80);
 assert.equal(feet(),next.y,"landing "+i+" x="+x());
 assert(x()>next.x&&x()<next.x+next.width,"missed landing "+i);
}
runTo(8660);assert(state().sideMission.elapsed<45);
console.log("Race without teleporting:",state().sideMission.elapsed.toFixed(2),"seconds");
await exitDone();assert(state().completedMissions.includes("pool"));
assert.equal(state().playerId,"misty","race choice does not overwrite the campaign character");
el("#close-side-board").events.click();
d.go("agora_entry");d.frame(["KeyE"]);await exitDone();assert(state().campusExterior);
d.frame(["KeyE"]);await d.waitLevel();assert.equal(state().checkpoint,"agora_entry");
console.log("Swimming, dialogue, roster, retries, exit animation and return to campus OK.");
