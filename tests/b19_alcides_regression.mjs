import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";
import {ALCIDES_HP,createAlcidesFight,stepAlcidesFight,rootHeight} from "../src/combat/b19Alcides.js";

// Pure combat simulation: a moving target, exact delayed aim, each attack,
// phase escalation, and bounded summons.
const arena={x:1312,y:64,width:896,height:320}, cameras=[{x:1360,y:138},{x:2160,y:138}];
const fight=createAlcidesFight(arena,cameras),boss={x:1756,y:320,width:40,height:64,health:30,hurtTimer:0,direction:1};
const actors=[{id:"Algodón",x:1450,y:368,width:14,height:16},{id:"Misky",x:2050,y:368,width:14,height:16}];
let first,second,tosses=0,rootWarning=false,rootActive=false,highest=0,lowPhase=false;
for(let i=0;i<2600;i++){
  actors[0].x=1450+(i/100)*15;actors[1].x=2050-(i/100)*12;
  if(i===1000)boss.health=20;
  if(i===1800)boss.health=10;
  const {summons}=stepAlcidesFight(fight,.01,boss,actors,tosses);
  tosses+=summons.length;
  first??=fight.lasers[0]&&structuredClone(fight.lasers[0]);
  second??=fight.lasers.find(l=>l.targetId==="Misky")&&structuredClone(fight.lasers.find(l=>l.targetId==="Misky"));
  rootWarning ||= fight.roots.some(r=>r.fireAt>fight.time);
  rootActive ||= fight.roots.some(r=>rootHeight(r,fight.time)>30);
  highest=Math.max(highest,384-boss.y-boss.height);lowPhase ||= fight.phase===3;
  assert(boss.x>=arena.x&&boss.x+boss.width<=arena.x+arena.width);
}
assert.equal(ALCIDES_HP,30);assert(first&&second);
assert(Math.abs(first.fireAt-first.target.t-2)<1e-8);
assert(Math.abs(first.target.x-(1450+(first.fireAt-2-.01)*15+7))<.3);
assert(Math.abs(second.target.x-(2050-(second.fireAt-2-.01)*12+7))<.3);
assert(rootWarning&&rootActive&&highest>90&&lowPhase&&tosses===3);
console.log("B19 attack simulation: delayed cameras, warning and rising roots, jumps, three phases and summon cap");

// The existing complete B16 regression arrives through the real professor
// permit exit and visits B19, then returns to Coliseo for its legacy check.
await import("./b14_b16_regression.mjs");
const SAVE="copito-adventure-save-v1", root=process.argv[2]||process.cwd();
const el=id=>document.querySelector(id);
let d=window.__copitoDebug,serial=0;
const state=()=>d.state(), step=(...k)=>d.step(k), feet=()=>state().player.y+state().player.height, center=()=>state().player.x+state().player.width/2;
const template=JSON.parse(localStorage.getItem(SAVE));
async function resume(save){
  localStorage.setItem(SAVE,JSON.stringify(save));
  await import(pathToFileURL(root+"/src/game.js").href+"?b19="+(++serial));
  d=window.__copitoDebug;el("#continue-game-button").events.click();await d.waitLevel();assert.equal(state().levelLoadError,"");
}
const close=()=>{for(let i=0;i<20&&!el("#dialogue-box").hidden;i++)el("#dialogue-button").events.click();assert(el("#dialogue-box").hidden);};
const flags={...template.progression,b16_permit_b19:true,b16_professor_defeated:true,intercampus_nachito:false,b19_alcides_defeated:false,story_b19_aftermath:false,story_b19_reunion:false};
const save={...template,area:"bloque_19",checkpointId:"spawn_b19",progression:flags,mouseMode:false,mistyMode:false,split:false};
await resume({...save,area:"bloque_16",checkpointId:"b16_checkpoint_entry",progression:{...flags,b16_permit_b19:false}});
d.go("b16_exit_b19");step("KeyE");await d.waitLevel();assert.equal(state().area,"bloque_16","B19 remains gated until permit is collected");
await resume(save);
assert.equal(state().area,"bloque_19");
assert.equal(state().enemies.filter(e=>e.kind.startsWith("alcidesbot_")).length,35);
const moveX=target=>{
  for(let i=0;i<1500&&Math.abs(center()-target)>2.1;i++)step(center()<target?"KeyD":"KeyA");
  assert(Math.abs(center()-target)<=2.1,`reachable ${target} got ${center()}`);
};
const stand=()=>{for(let i=0;i<110;i++)step();};
for(const [f,bottom] of [[1,2176],[2,1728],[3,1280],[4,832]]){
  const right=f%2===1;
  d.pos(right?2080:256,bottom);stand();
  for(let i=1;i<=7;i++){
    const target=i===7?(right?2128:176):right?(i%2?2160:2256):(i%2?144:48);
    const before=feet();step("KeyW",target>center()?"KeyD":"KeyA");moveX(target);stand();
    assert(Math.abs(feet()-(bottom-64*i))<2,`floor ${f} stair ${i}: ${before} -> ${feet()} expected ${bottom-64*i}`);
  }
  const cp=[null,null,1984,320,1984,1152][f+1];
  moveX(cp);stand();assert.equal(state().checkpoint,f===4?"b19_checkpoint_roof":`b19_checkpoint_f${f+1}`);
}
d.pos(20,2176);for(let i=0;i<90;i++)step("KeyA");assert(center()<40,"B19 left boundary has no wrap");
d.pos(2280,2176);for(let i=0;i<90;i++)step("KeyD");assert(center()>2250,"B19 right boundary has no wrap");
d.go("b19_checkpoint_roof");step();assert.equal(state().checkpoint,"b19_checkpoint_roof");
d.pos(1430,384);step();assert(state().alcidesFight);assert.equal(state().enemies.find(e=>e.kind==="alcides").health,30);
close();
// A live summon becomes a regular enemy (may hit, but health is restored for test).
let sawAssembly=false;for(let i=0;i<1200;i++){d.hurtPlayer(5);d.tick(1/120);sawAssembly ||= state().enemies.some(e=>e.summoned&&e.assemblyTimer>0&&e.mode==="assembly");}
assert(sawAssembly,"summoned robot has an assembly animation before patrol");
assert(state().enemies.some(e=>e.summoned&&e.alive&&!e.summonFlight&&!e.assemblyTimer));
d.pos(100,99999);step();assert(!state().alcidesFight);assert(!state().enemies.some(e=>e.summoned));
assert.equal(state().checkpoint,"b19_checkpoint_roof");
d.pos(1430,384);step();close();
assert.equal(state().enemies.find(e=>e.kind==="alcides").health,30);
// The real strike path must defeat Alcides even when an active attack parries ours.
let clashes=0;
for(let i=0;i<100&&state().alcidesFight;i++){
  const e=state().enemies.find(e=>e.kind==="alcides");
  const before=e.health;
  d.pos(e.x-12,e.y+e.height);step("KeyD","KeyJ");
  const after=state().enemies.find(e=>e.kind==="alcides")?.health??0;
  assert(after<=before&&after>=before-1);
  if(after===before&&state().combatEffects.some(f=>f.type==="parry"))clashes++;
  if(state().alcidesFight){for(let j=0;j<32;j++){d.hurtPlayer(5);d.tick(.008);step();}}
}
assert(clashes>0,"The final boss must be able to parry");
assert(state().progression.b19_alcides_defeated&&!state().alcidesFight);
assert(!state().enemies.some(e=>e.summoned));
assert.match(el("#dialogue-text").textContent,/cajas Petri/);
for(const line of ["No se preocupe, sus animales","No puede ser","No se preocupe, son solamente","NOOOOOOO"]){
  el("#dialogue-button").events.click();assert(el("#dialogue-text").textContent.startsWith(line));
}
close();assert(state().progression.story_b19_aftermath);
const after=JSON.parse(localStorage.getItem(SAVE));
assert(!state().progression.story_b19_reunion);
d.go("b19_xamantha");step();assert.match(el("#dialogue-text").textContent,/Vinieron todos/);
el("#dialogue-button").events.click();assert.match(el("#dialogue-text").textContent,/vigilando a Copito/);
close();assert(state().progression.story_b19_reunion&&!state().progression.b19_nachito_delivered);
await resume({...after,progression:{...after.progression,intercampus_nachito:true}});
d.go("b19_xamantha");step();assert.match(el("#dialogue-text").textContent,/Nachito/);
el("#dialogue-button").events.click();assert.match(el("#dialogue-text").textContent,/quienes amo/);
assert.match(el("#dialogue-vignette").innerHTML,/reunion_family\.webp/);
close();assert(state().progression.story_b19_reunion&&state().progression.b19_nachito_delivered);
const done=JSON.parse(localStorage.getItem(SAVE));
await resume(done);d.go("b19_xamantha");step();assert(el("#dialogue-box").hidden);assert(!state().alcidesFight);
console.log("B19: all four real stairs with default jump, five checkpoints, no wrap, rooftop fight retry, real hits and parries, both endings and reload OK");
