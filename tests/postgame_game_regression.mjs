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
const enter=i=>{el("#open-side-missions").events.click();const card=el("#side-mission-list").children[i];assert(card,"board has mission");card.children.at(-1).events.click();};
enter(0);assert.equal(state().area,"mission_archive");assert.equal(JSON.parse(localStorage.getItem(KEY)).area,"agora");
d.pos(185,704);d.step(["KeyW"]);for(let i=0;i<48;i++)d.step([]);d.step(["KeyW"]);for(let i=0;i<55;i++)d.step([]);
assert.equal(state().sideMission.flags.jump,true,"real double jump marks route");
d.pos(600,500);d.step(["KeyD","KeyK"]);for(let i=0;i<100&&!state().sideMission.flags.dash;i++)d.step(["KeyD"]);
assert.equal(state().sideMission.flags.dash,true,"actual long dash crosses gap");
for(const enemy of state().enemies)for(let i=0;i<30;i++)d.hitEnemy(enemy.id);
d.pos(1500,368);d.step(["KeyE"]);await d.waitLevel();await new Promise(r=>setImmediate(r));
assert.equal(state().area,"agora");assert.deepEqual(state().completedMissions,["archive"]);assert(state().progression.gadget_owned_rc_car);assert.equal(state().money,200);
assert.equal(JSON.parse(localStorage.getItem(KEY)).checkpointId,"spawn_agora");
assert.equal(JSON.parse(localStorage.getItem(KEY)).completedMissions[0],"archive");
el("#close-side-board").events.click();
enter(1);assert.equal(state().area,"mission_garden");
d.pos(80,704);d.step(["KeyT"]);assert.equal(state().playerId,"misky");
d.pos(150,704);d.partnerPos(330,704);for(let i=0;i<70;i++)d.step([]);
assert.equal(state().sideMission.flags.plates,true);
d.pos(625,536);d.partnerPos(625,536);d.step(["KeyV"]);assert.equal(state().playerId,"misty");
d.pos(810,536);d.step(["KeyD","KeyJ"]);
for(let hit=1;hit<3;hit++){for(let i=0;i<70;i++)d.step([]);d.step(["KeyJ"]);}
assert.equal(state().sideMission.flags.claw,true);
for(const enemy of state().enemies)for(let i=0;i<30;i++)d.hitEnemy(enemy.id);
el("#inventory-button").events.click();el("#gadget-long_dash").events.click();el("#gadget-barrier").events.click();el("#close-inventory").events.click();
d.pos(1000,536);d.step(["KeyW"]);for(let i=0;i<48;i++)d.step([]);d.step(["KeyW"]);for(let i=0;i<55;i++)d.step([]);
assert(state().sideMission.flags.art_jump);
d.pos(1275,368);d.step(["KeyB"]);d.step(["KeyD"]);assert(state().sideMission.flags.art_shield);
d.pos(1485,368);d.step(["KeyE"]);await d.waitLevel();await new Promise(r=>setImmediate(r));
assert.equal(state().area,"agora");assert(state().completedMissions.includes("garden"));
assert.equal(state().money,320);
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
d.pos(1490,536);d.step(["KeyE"]);await d.waitLevel();await new Promise(r=>setImmediate(r));
assert.equal(state().area,"agora");assert(state().completedMissions.includes("electronics"));assert.equal(state().money,470);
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

// Library: drive the real top-down character through the maze, using the
// barrier and the projectile at their respective physical tiles.
enter(3);assert.equal(state().area,"mission_library");
el("#inventory-button").events.click();el("#gadget-rc_car").events.click();el("#gadget-barrier").events.click();el("#close-inventory").events.click();
assert(state().equippedGadget==="barrier"||state().equippedGadget2==="barrier");
const drive=(goal,allowRelay=false)=>{
 const m=state().sideMission.maze,start=[Math.floor(m.x),Math.floor(m.y)],key=(x,y)=>x+","+y,q=[start],prev=new Map([[key(...start),null]]);
 for(let i=0;i<q.length;i++){const [x,y]=q[i];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=key(nx,ny);
 if(m.cells[ny]?.[nx]||(!allowRelay&&!m.relayOn&&nx===m.relayGate.x&&ny===m.relayGate.y)||prev.has(k))continue;
 prev.set(k,[x,y]);q.push([nx,ny]);}}
 assert(prev.has(key(goal.x,goal.y)),"maze route exists");const route=[];for(let c=[goal.x,goal.y];c;c=prev.get(key(...c)))route.unshift(c);
 for(const [x,y] of route.slice(1)){
   if(!state().sideMission)break;
   for(let j=0;j<60;j++){const a=state().sideMission?.maze;if(!a)break;const dx=x+.5-a.x,dy=y+.5-a.y;
     if(Math.abs(dx)<.045&&Math.abs(dy)<.045)break;
     const input=[];if(Math.abs(dx)>=.045)input.push(dx>0?"KeyD":"KeyA");if(Math.abs(dy)>=.045)input.push(dy>0?"KeyS":"KeyW");
     if(x===m.shieldGate.x&&y===m.shieldGate.y&&!a.shieldPassed)input.push("KeyB");d.frame(input,.01);
   }
 }
};
for(let i=0;i<650;i++)d.frame([], .025);
let maze=state().sideMission.maze;
drive(maze.relay);assert(state().sideMission.flags.shield);
d.frame(["KeyX"]);assert(state().sideMission.flags.relay);
for(const b of maze.books)drive(b,true);
drive(maze.exit,true);await d.waitLevel();await new Promise(r=>setImmediate(r));
assert(state().completedMissions.includes("library"));assert(state().progression.gadget_owned_drone);assert.equal(state().money,570);
console.log("Library: actual maze movement, shield, remote shot, three books and drone reward OK.");
el("#close-side-board").events.click();
el("#inventory-button").events.click();
for(const id of ["barrier","pebble","drone","emp"])el("#gadget-"+id).events.click();
el("#close-inventory").events.click();
enter(0);const before=state().player.health;
d.pos(120,704);d.frame(["KeyZ"]);assert(state().drone&&state().drone.hp===2);assert(state().droneCooldown>59);
d.frame(["KeyD","KeyJ"],.02);assert.equal(state().player.health,before);d.frame(["KeyZ"]);assert(!state().drone);
d.frame(["Digit1"]);assert(state().empCooldown>59);assert(state().enemies.some(e=>e.empTimer>0));
console.log("Drone control/2 HP/exit and EMP actual activation OK.");
el("#open-side-missions").events.click();el("#leave-side-mission").events.click();await d.waitLevel();await new Promise(r=>setImmediate(r));
enter(4);assert.equal(state().area,"mission_pool");assert.equal(state().enemies.length,0);
el("#inventory-button").events.click();for(const id of ["drone","emp","double_jump","long_dash"])el("#gadget-"+id).events.click();el("#close-inventory").events.click();
d.frame(["KeyE"]);assert(state().sideMission.racing);
d.pos(600,725);d.frame([]);assert(!state().sideMission.racing);
d.frame(["KeyE"]);assert(state().sideMission.racing);
d.pos(330,640);d.frame(["KeyD","KeyK"]);for(let i=0;i<90;i++)d.frame(["KeyD"]);
assert(state().sideMission.flags.dash);
d.pos(900,640);d.frame(["KeyW"]);for(let i=0;i<48;i++)d.frame([]);d.frame(["KeyW"]);for(let i=0;i<10;i++)d.frame([]);
assert(state().sideMission.flags.jump);
d.pos(8680,640);d.frame([]);await d.waitLevel();await new Promise(r=>setImmediate(r));assert(state().completedMissions.includes("pool"));
console.log("Pool: no enemies, equipment, water reset, actual double jump and long dash, speed reward OK.");
