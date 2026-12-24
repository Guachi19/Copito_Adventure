import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";
await import("./b21_regression.mjs");
let d=window.__copitoDebug, serial=0;
const SAVE="copito-adventure-save-v1", root=process.argv[2]||process.cwd();
const el=id=>document.querySelector(id), state=()=>d.state(), step=(...k)=>d.step(k);
const x=()=>state().player.x+state().player.width/2, feet=()=>state().player.y+state().player.height;
const stand=()=>{for(let i=0;i<110;i++)step();};
const moveX=target=>{for(let i=0;i<5000&&Math.abs(x()-target)>2;i++)step(x()<target?"KeyD":"KeyA");assert(Math.abs(x()-target)<=2,"reachable x "+target+" (got "+x()+")");};
const climb=(start,bottom,top,dir)=>{
  d.pos(start,bottom);
  for(let i=0;i<24&&feet()>top+2;i++){
    const before=feet(), target=x()+64*dir;
    step("KeyW",dir>0?"KeyD":"KeyA");moveX(target);stand();
    assert(feet()<before-29,"stair "+start+": "+before+" → "+feet());
  }
  assert(Math.abs(feet()-top)<=2,"arrived at floor "+top+" got "+feet());
};
async function resume(){
  await import(pathToFileURL(root+"/src/game.js").href+"?b14b16="+(++serial));
  d=window.__copitoDebug;el("#continue-game-button").events.click();await d.waitLevel();assert.equal(state().levelLoadError,"");
}
function hitHere(n){
  for(let i=0;i<n;i++){step("KeyJ");for(let j=0;j<64;j++)step();}
}
function exit(id,px,py){
  d.go(id);if(state().split)d.partnerPos(px,py);step("KeyE");return d.waitLevel();
}
// Reach B14 through real portals and the B20 clue, as an existing player would.
await exit("exit_20",176,3456);
d.go("b20_checkpoint");d.partnerPos(4784,1760);step("KeyT");assert(!state().mouseMode);
d.go("b20_clue");step("KeyE");assert(state().progression.b20_clue);
await exit("b20_exit_b14");assert.equal(state().area,"bloque_14");
d.go("b14_checkpoint_entry");step("KeyV");assert(!state().mistyMode);
await exit("b14_exit_coliseo");assert.equal(state().area,"bloque_14");
d.go("b14_misty");step("KeyE");assert(!state().progression.misty_roster);
d.go("b14_safe");hitHere(3);step("KeyE");assert(!state().progression.b14_safe_broken);assert(!state().progression.b14_coliseo_clue);

// Each lower ring wraps in both directions; the top rooms do not.
for(const y of [3456,2656,1728]){
  d.pos(7670,y);for(let i=0;i<35;i++)step("KeyD");assert(x()<100&&Math.abs(feet()-y)<2);
  for(let i=0;i<70;i++)step("KeyA");assert(x()>7580&&Math.abs(feet()-y)<2);
}
d.pos(7424-45,800);for(let i=0;i<200;i++)step("KeyD");assert(x()>7000);
climb(6112,3456,2656,-1);
climb(864,2656,1728,1);
climb(640,1728,800,1);
climb(7008,1728,800,-1);
console.log("B14: three wrap floors, top boundary and all four base-jump stairs");

// Attack the actual arena robots with J. Persist the first half across a reload.
d.go("b14_checkpoint_pre_arena");step();
for(const e of state().enemies.filter(e=>e.persistent).slice(0,6)){
 d.pos(e.spawnX+12-28,e.spawnY+26);step("KeyD");hitHere(e.health);
 assert(!state().enemies.find(a=>a.id===e.id).alive,e.id);
}
await resume();assert.equal(state().enemies.filter(e=>e.persistent&&!e.alive).length,6);
assert(!state().progression.b14_arena_clear);
for(const e of state().enemies.filter(e=>e.persistent&&e.alive)){
 d.pos(e.spawnX+12-28,e.spawnY+26);step("KeyD");hitHere(e.health);
 assert(!state().enemies.find(a=>a.id===e.id).alive,e.id);
}
assert(state().progression.b14_arena_clear);
d.go("b14_misty");step("KeyE");assert(state().mistyMode&&state().progression.misty_claw);
assert.equal(el("#dialogue-text").textContent,"Ay no, que pereza no quiero ir Juli...");assert(el("#dialogue-vignette").innerHTML.includes('data-clip="mistyMemory"'));el("#dialogue-button").events.click();assert.equal(el("#dialogue-name").textContent,"XAMANTHA");await advanceTestFilm(4800);
assert.equal(el("#dialogue-name").textContent,"MISTY");assert(el("#dialogue-vignette").innerHTML.includes('data-clip="mistyMemory"'));assert(el("#dialogue-text").textContent.includes("Encontré a Xamantha guardando algo"));el("#dialogue-button").events.click();assert(!state().progression.story_misty_memory);await advanceTestFilm(4800);el("#dialogue-button").events.click();assert(state().progression.story_misty_memory);
d.go("b14_checkpoint_rescue");step();assert.equal(state().checkpoint,"b14_checkpoint_rescue");
d.hurtPlayer(2);step("KeyF");assert.equal(state().castActor,"Misty");for(let i=0;i<180;i++)d.tick();assert.equal(state().player.health,5);
step("KeyV");assert(!state().mistyMode);step("KeyT");assert(state().mouseMode);
step("KeyV");assert(state().mistyMode&&!state().mouseMode);
await resume();assert(state().mistyMode);assert(state().progression.b14_arena_clear);
assert.equal(state().enemies.filter(e=>e.persistent&&!e.alive).length,12);
// Physical cross-room route: descend through the one-way floor, walk around the ring, ascend on the other side.
d.go("b14_misty");for(let i=0;i<140;i++)step("KeyS");stand();assert(feet()>=1728);
d.pos(7008,1728);climb(7008,1728,800,-1);
d.go("b14_safe");step("KeyE");assert(!state().progression.b14_coliseo_clue);
hitHere(2);assert.equal(state().objectHits["bloque_14:b14_safe"],2);assert(!state().progression.b14_safe_broken);
await resume();assert.equal(state().objectHits["bloque_14:b14_safe"],2);
d.go("b14_safe");hitHere(1);assert(state().progression.b14_safe_broken);
step("KeyE");assert(state().progression.b14_coliseo_clue);
assert.equal(el("#dialogue-name").textContent,"SUGA");
assert(el("#dialogue-text").textContent.includes("mochila de Xamantha"));el("#dialogue-button").events.click();
assert.equal(el("#dialogue-text").textContent,"Seguramente estén en un lugar donde Julián y Xamantha irían juntos");
el("#dialogue-button").events.click();
assert.equal(el("#dialogue-name").textContent,"COPITO");
assert.equal(el("#dialogue-text").textContent,"Vamos al coliseo, seguramente ambos fueron a entrenar");
el("#dialogue-button").events.click();assert(state().progression.coliseo_suggestion_seen);
d.go("b14_checkpoint_final");step();assert.equal(state().checkpoint,"b14_checkpoint_final");
el("#quick-map").events.click();assert.match(el("#map-nodes").innerHTML,/Coliseo<\/text><text[^>]*>Desbloqueado/);assert.match(el("#map-nodes").innerHTML,/Bloque 16<\/text><text[^>]*>Desbloqueado/);el("#close-world-map").events.click();
console.log("B14: 12 unique persistent defeats, rescue, three-character roster, Suga, three claw hits, clues and final checkpoint");

// Coliseo event is one-time; second slot can be used and persists.
await exit("b14_exit_coliseo");assert.equal(state().area,"coliseo");
const arrival=x();
for(let i=0;i<59;i++)step("KeyD");
assert(x()-arrival<120.01);assert(el("#dialogue-box").hidden,"does not trigger before the short walk");
for(let i=0;i<4&&el("#dialogue-box").hidden;i++)step("KeyD");
assert(!el("#dialogue-box").hidden);assert.equal(el("#dialogue-name").textContent,"LOS ANIMALES");
assert.equal(el("#dialogue-text").textContent,"Kahahaahahahaakahajahahah ay si, como si fuesen a venir esos 2 acá");
for(const name of ["copito","suga","misty","algodon","misky"])assert(el("#dialogue-ensemble").innerHTML.includes(name+"_risa.webp"));
assert(!state().progression.backpack_second_pocket,"not granted before scene completes");
const stopped=x();step("KeyD");assert.equal(x(),stopped);
el("#pause-button").events.click();assert(!el("#dialogue-box").hidden);
el("#dialogue-button").events.click();
assert.equal(el("#dialogue-scene").textContent,"Muy lejos de aquí");
assert.equal(el("#dialogue-name").textContent,"XAMANTHA");
assert.equal(el("#dialogue-text").textContent,"No sé que ocurrió, pero seguramente algo muy chistoso ha pasado");
assert(el("#dialogue-ensemble").innerHTML.includes("julian_risa.webp")&&el("#dialogue-ensemble").innerHTML.includes("xamantha_risa.webp"));
el("#dialogue-button").events.click();
assert(state().progression.coliseo_scene_seen&&state().progression.coliseo_laugh_complete&&!state().progression.backpack_second_pocket);
d.go("coliseo_julian");step();assert.equal(el("#dialogue-text").textContent,"Creímos que aquí estaría Xamantha, ¿la has visto?");assert.equal(el("#dialogue-name").textContent,"MISTY");el("#dialogue-button").events.click();assert.equal(el("#dialogue-text").textContent,"ay... Tal vez fue a traer algo a minas?");el("#dialogue-button").events.click();assert.equal(el("#dialogue-text").textContent,"vayan rápido antes de que parta el intercampus");el("#dialogue-button").events.click();assert(state().progression.backpack_second_pocket&&state().progression.intercampus_unlocked);
assert(el("#dialogue-box").hidden);

const saved=JSON.parse(localStorage.getItem(SAVE));saved.progression.gadget_owned_double_jump=true;saved.progression.gadget_owned_barrier=true;
localStorage.setItem(SAVE,JSON.stringify(saved));await resume();
el("#inventory-button").events.click();el("#gadget-double_jump").events.click();el("#gadget-barrier").events.click();
assert.equal(state().equippedGadget,"double_jump");assert.equal(state().equippedGadget2,"barrier");
el("#close-inventory").events.click();await resume();assert.equal(state().equippedGadget2,"barrier");for(let i=0;i<70;i++)step("KeyD");assert(el("#dialogue-box").hidden,"cinematic stays completed after reload");
el("#inventory-button").events.click();el("#gadget-double_jump").events.click();el("#gadget-barrier").events.click();el("#close-inventory").events.click();
assert.equal(state().equippedGadget,null);assert.equal(state().equippedGadget2,null);
// Optional Intercampus branch: every pet must participate, and the reward persists.
await exit("coliseo_exit_intercampus");assert.equal(state().area,"intercampus");
assert.equal(state().enemies.length,13);
d.go("intercampus_nachito");step("KeyE");assert(!state().progression.intercampus_nachito);
d.go("intercampus_cp_circuit");step();assert(state().mistyMode);
d.go("intercampus_scent_terminal");step("KeyQ");assert(!state().progression.intercampus_scent);
d.go("intercampus_cp_circuit");step("KeyV");assert(!state().mistyMode&&!state().mouseMode);
d.go("intercampus_scent_terminal");step("KeyQ");assert(state().progression.intercampus_scent&&!state().scout);
d.go("intercampus_cp_circuit");step("KeyT");assert(state().split);
d.go("intercampus_plate_algodon");d.partnerPos(2656,576);
for(let i=0;i<70;i++)step();assert(!state().progression.intercampus_mice);
d.go("intercampus_plate_misky");d.partnerPos(2592,576);for(let i=0;i<70;i++)step();assert(state().progression.intercampus_mice);assert(state().puzzleAnimations.some(([id])=>id==="intercampus_mice"));assert(state().player.circuitWork>0&&state().partner.circuitWork>0);
d.go("intercampus_cp_circuit");d.partnerPos(2624,576);step("KeyV");assert(state().mistyMode);
d.go("intercampus_crate");hitHere(3);assert(state().progression.intercampus_claw);assert(state().puzzleAnimations.some(([id])=>id==="intercampus_crate"));
d.go("intercampus_nachito");step("KeyE");assert.equal(el("#dialogue-text").textContent,"Esto pondrá muy feliz a Xama");
el("#dialogue-button").events.click();assert(state().progression.intercampus_nachito);
await resume();assert(state().progression.intercampus_nachito&&state().progression.story_nachito_letter);
await exit("intercampus_return_coliseo");assert.equal(state().area,"coliseo");
await exit("coliseo_exit_b16");assert.equal(state().area,"bloque_16");
console.log("Intercampus: optional route, thirteen robots, Copito scent, independent mouse plates, Misty claw, Nachito and letter saved, return and B16 exit OK");
d.go("b16_checkpoint_entry");step("KeyV");assert(!state().mistyMode&&!state().mouseMode);
for(let i=0;i<200;i++)step("KeyD");assert(x()<768,"Copito cannot enter");
d.go("b16_checkpoint_entry");step("KeyV");assert(state().mistyMode);
climb(5440,3200,2432,-1);climb(640,2432,1664,1);climb(5440,1664,896,-1);
d.go("b16_permits_b19");step("KeyE");assert(!state().progression.b16_permit_b19);
// Attempt an alarm before its eye goes off.
d.go("b16_alarmbot_1");hitHere(2);assert(!state().progression.b16_alarm_1_broken);
for(const [n,cp,sunX,moonX,y] of [[1,"b16_checkpoint_puzzle_1",3888,4144,2432],[2,"b16_checkpoint_puzzle_2",1968,2320,1664],[3,"b16_checkpoint_puzzle_3",3824,4112,896]]){
 d.go(cp);step("KeyT");assert(state().mouseMode&&state().split);
 d.pos(sunX,y);d.partnerPos(moonX,y);for(let i=0;i<165;i++)step();assert(!state().progression["b16_eye_"+n+"_off"]);
 d.pos(moonX,y);d.partnerPos(sunX,y);for(let i=0;i<165;i++)step();assert(state().progression["b16_eye_"+n+"_off"]);
 d.go("b16_alarmbot_"+n);hitHere(2);assert(!state().progression["b16_alarm_"+n+"_broken"],"mouse cannot use claw");
 d.go(cp);d.partnerPos(x(),feet());step("KeyV");assert(state().mistyMode&&!state().mouseMode);
 d.go("b16_alarmbot_"+n);hitHere(2);assert(state().progression["b16_alarm_"+n+"_broken"]);
 await resume();assert(state().mistyMode);assert(state().progression["b16_alarm_"+n+"_broken"]);
}
d.go("b16_permits_b19");step("KeyE");assert(!state().progression.b16_permit_b19);
assert(state().professorFight,"archive locks only after all three puzzles");
assert.equal(state().checkpoint,"b16_checkpoint_professor");
assert.equal(el("#dialogue-name").textContent,"PROFESOR");
el("#dialogue-button").events.click();el("#dialogue-button").events.click();
// Try escaping through the right shutter.
d.pos(765,896);for(let i=0;i<55;i++)step("KeyD");assert(x()<800);
step("KeyV");assert(state().mistyMode,"cannot switch mid fight");
// Losing a fight reopens the room, keeps the three puzzles, and retries safely.
d.hurtPlayer(1);
d.pos(520,896);
for(let i=0;i<1800&&state().professorFight;i++)d.frame([],1/120);
assert(!state().professorFight,"hazards must actually damage stationary player and reset on death");
assert.equal(state().checkpoint,"b16_checkpoint_professor");
assert(!state().progression.b16_professor_defeated);
assert(state().progression.b16_alarm_3_broken);
// Return and use the normal claw hitbox to defeat the professor.
d.go("b16_permits_b19");step();assert(state().professorFight);
el("#dialogue-button").events.click();el("#dialogue-button").events.click();
for(let i=0;i<48&&!state().progression.b16_professor_defeated;i++){
 const e=state().enemies.find(e=>e.id==="b16_professor");
 d.pos(e.x-25,896);step("KeyD");step("KeyJ");
 for(let j=0;j<64;j++){step();d.tick(1/120);}
}
assert(state().progression.b16_professor_defeated,"Misty's real attack defeats boss");
assert(!state().professorFight);assert(!state().progression.b16_permit_b19);
el("#dialogue-button").events.click();
d.go("b16_permits_b19");step("KeyE");assert(state().progression.b16_permit_b19);
await resume();assert(state().progression.b16_professor_defeated&&!state().professorFight);
d.go("b16_checkpoint_final");step();assert.equal(state().checkpoint,"b16_checkpoint_final");
el("#quick-map").events.click();assert.match(el("#map-nodes").innerHTML,/Bloque 19<\/text><text[^>]*>Desbloqueado/);el("#close-world-map").events.click();
d.go("b16_exit_b19");step("KeyE");await d.waitLevel();assert(!state().mouseMode&&!state().mistyMode);assert.equal(state().area,"bloque_19");
console.log("Coliseo+B16: event reward, two saved gadgets, dog restriction, real stairs, three correct dual plates, exclusive claws, permit, B19 map unlock and reunion");

// A pre-cinematic save retains its reward but sees the new joke exactly once.
const legacy=JSON.parse(localStorage.getItem(SAVE));
legacy.area="coliseo";legacy.checkpointId="coliseo_cp";legacy.progression.coliseo_laugh_complete=true;legacy.progression.backpack_second_pocket=true;delete legacy.progression.coliseo_scene_seen;delete legacy.progression.coliseo_suggestion_seen;
localStorage.setItem(SAVE,JSON.stringify(legacy));await resume();
for(let i=0;i<65&&el("#dialogue-box").hidden;i++)step("KeyD");
assert.equal(el("#dialogue-name").textContent,"SUGA");
for(const name of ["COPITO","LOS ANIMALES","XAMANTHA"]){el("#dialogue-button").events.click();assert.equal(el("#dialogue-name").textContent,name);}
el("#dialogue-button").events.click();assert(state().progression.coliseo_scene_seen&&state().progression.backpack_second_pocket);
assert(el("#dialogue-box").hidden);console.log("Coliseo: automatic five-step cinematic, exact dialogue, portraits, reward at completion, legacy save and pause guards OK");
