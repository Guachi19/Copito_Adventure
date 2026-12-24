import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";
await import("./b21_regression.mjs");
let d=window.__copitoDebug;
const state=()=>d.state(), step=(...k)=>d.step(k), el=id=>document.querySelector(id);
const center=a=>a.x+a.width/2, feet=a=>a.y+a.height;

// Preserve the selected team between both of the integrated blocks.
d.go("exit_20");d.partnerPos(176,3456);step("KeyE");await d.waitLevel();
assert.equal(state().area,"bloque_20");
assert(state().mouseMode && state().split && state().partner);
assert.equal(state().enemies.length,14);
assert(state().enemies.every(e=>e.spawnY+26===1120&&e.respawnSeconds===18));
// Walking from the entry reaches Alcides on the lower floor before the store.
for(let i=0;i<240&&el("#dialogue-box").hidden;i++)step("KeyD");
assert(!el("#dialogue-box").hidden);
assert(feet(state().player)===1760&&center(state().player)<1000);
assert(el("#dialogue-text").textContent.includes("compre unos chumrus"));
assert.match(el("#dialogue-portrait").src,/alcides_happy\.webp$/);
el("#dialogue-button").events.click();assert(state().progression.story_b20_alcides);
step();assert(el("#dialogue-box").hidden,"Alcides only speaks once");
// The regeneration clock only affects B20 bots, and never creates duplicates.
const regen=state().enemies[0];for(let i=0;i<regen.health;i++)d.hitEnemy(regen.id);
assert(!state().enemies.find(e=>e.id===regen.id).alive);
for(let i=0;i<17;i++)d.tick(1);
assert(!state().enemies.find(e=>e.id===regen.id).alive);
d.tick(1.1);assert(state().enemies.find(e=>e.id===regen.id).alive);
assert.equal(state().enemies.find(e=>e.id===regen.id).health,6);
assert.equal(state().enemies.length,14);
step("KeyT");assert(state().mouseMode,"switching away from a checkpoint is forbidden");

// Both can be selected right at the B20 checkpoint, using T or the UI button.
d.go("b20_checkpoint");d.partnerPos(4784,1760);step();
assert.equal(state().checkpoint,"b20_checkpoint");
step("KeyT");assert(!state().mouseMode);assert.equal(state().partner,null);
d.go("b20_checkpoint");step();
d.sync();assert.equal(el("#quick-mice").hidden,false);
el("#quick-mice").events.click();assert(state().mouseMode && state().split && state().partner);
assert.equal(state().player.width,14.4);
step("KeyR");assert(!state().split);
step("KeyR");assert(state().split && state().partner);

// The safe checkpoint is explicitly heal-enabled by the B20 map.
d.hurtPlayer(2);step("KeyO");assert.equal(state().cast,"heal");assert.equal(state().castActor,"Algodón");
for(let i=0;i<180;i++)d.tick();
assert.equal(state().player.health,5);

// Save/reload retains the duo on B20.
const saved=JSON.parse(localStorage.getItem("copito-adventure-save-v1"));
assert(saved.mouseMode&&saved.split&&saved.area==="bloque_20");
await import(pathToFileURL((process.argv[2]||process.cwd())+"/src/game.js").href+"?b20-reload");
d=window.__copitoDebug;el("#continue-game-button").events.click();await d.waitLevel();
assert(state().mouseMode&&state().split&&state().partner);
assert.equal(state().checkpoint,"b20_checkpoint");
assert.equal(state().player.health,5);
step("KeyT");assert(!state().mouseMode,"Copito can be selected after a reload");

// Shop is reachable by either character in the lower corridor; purchases
// and equipment persist, and the opening does not charge for the map.
d.go("b20_julian");step("KeyE");assert.equal(el("#dialogue-text").textContent,"¡Hola, chicos! Les ofrezco esto.");assert(!state().shopMode);el("#dialogue-button").events.click();assert(state().shopMode);assert(!el("#shop-julian").hidden);
assert(!el("#inventory-box").hidden);
const initialMoney=state().money;
el("#gadget-double_jump").events.click();
if(initialMoney<30){assert(!state().progression.gadget_owned_double_jump);assert.equal(state().money,initialMoney);}
el("#close-inventory").events.click();
// Supply a local save fixture for a funded purchase, not a gameplay cheat.
const funded=JSON.parse(localStorage.getItem("copito-adventure-save-v1"));funded.money=250;
localStorage.setItem("copito-adventure-save-v1",JSON.stringify(funded));
await import(pathToFileURL((process.argv[2]||process.cwd())+"/src/game.js").href+"?b20-funded");
d=window.__copitoDebug;el("#continue-game-button").events.click();await d.waitLevel();
d.go("b20_julian");step("KeyE");assert.equal(el("#dialogue-text").textContent,"¡Hola, chicos! Les ofrezco esto.");assert(!state().shopMode);el("#dialogue-button").events.click();assert(state().shopMode);assert(!el("#shop-julian").hidden);
el("#gadget-double_jump").events.click();assert(state().progression.gadget_owned_double_jump);
assert.equal(state().money,220);assert.equal(state().equippedGadget,"double_jump");
el("#gadget-double_jump").events.click();assert.equal(state().money,220);assert.equal(state().equippedGadget,null);
el("#gadget-long_dash").events.click();assert.equal(state().money,175);assert.equal(state().equippedGadget,"long_dash");
el("#gadget-long_dash").events.click();assert.equal(state().equippedGadget,null);
el("#close-inventory").events.click();
let latest=JSON.parse(localStorage.getItem("copito-adventure-save-v1"));
assert(latest.progression.gadget_owned_double_jump&&latest.progression.gadget_owned_long_dash);
assert.equal(latest.money,175);
// Reopen the backpack and test that owned gadgets can be equipped at no further cost.
el("#inventory-button").events.click();el("#gadget-double_jump").events.click();
el("#close-inventory").events.click();
assert.equal(state().equippedGadget,"double_jump");
d.pos(5600,1760);step("KeyW");for(let i=0;i<32;i++)step();
const beforeJump=state().player.vy;step("KeyW");assert(state().player.vy<beforeJump-100);
assert(state().player.extraJump);
for(let i=0;i<180;i++)step();
el("#inventory-button").events.click();el("#gadget-double_jump").events.click();
el("#gadget-long_dash").events.click();el("#close-inventory").events.click();
d.pos(6000,1760);step("KeyW");for(let i=0;i<12;i++)step();
step("KeyK","KeyD");assert(state().player.dashTimer>.5);
for(let i=0;i<170;i++)step();
el("#inventory-button").events.click();el("#gadget-long_dash").events.click();el("#close-inventory").events.click();
assert.equal(state().equippedGadget,null);
assert.equal(state().money,175);
// Test the real staircase with base jump (no gadget equipped).
const moveUntil=(x)=>{
  for(let i=0;i<6000&&Math.abs(center(state().player)-x)>2;i++)step(center(state().player)<x?"KeyD":"KeyA");
  assert(Math.abs(center(state().player)-x)<=2);
};
moveUntil(10480);
assert(Math.abs(feet(state().player)-1760)<2);
for(let i=0;i<20 && feet(state().player)>1122;i++){
  const before=feet(state().player), destination=center(state().player)-32;
  step("KeyW","KeyA");
  moveUntil(destination);
  for(let j=0;j<100;j++)step();
  assert(feet(state().player)<before-30,"east stair must gain height: "+before+" -> "+feet(state().player));
}
assert.equal(Math.round(feet(state().player)),1120,"ascend to lower upper corridor");
console.log("East stair ascended using base jump",center(state().player),feet(state().player));
moveUntil(10992);step("KeyE");
assert(state().progression.b20_clue,"ribbon can be picked up from upper floor");
d.sync();el("#quick-map").events.click();
assert.match(el("#map-nodes").innerHTML,/Bloque 14<\/text><text[^>]*>Desbloqueado/);
el("#close-world-map").events.click();

// Drop through an actual gap to the lower corridor, then walk to the eastern exit.
moveUntil(10992);
for(let i=0;i<400;i++)step("KeyS");
assert(Math.abs(feet(state().player)-1760)<2,"descend to ground floor");
moveUntil(11088);step("KeyE");await d.waitLevel();
assert.equal(state().area,"bloque_14");assert(state().visited.includes("bloque_14"));
d.go("b14_return_b20");step("KeyE");await d.waitLevel();
assert.equal(state().area,"bloque_20");assert(state().progression.b20_clue);
// Central stairs are near Julián: use the unmodified jump from the ground.
moveUntil(5830);assert(Math.abs(feet(state().player)-1760)<2);
for(let i=0;i<20&&feet(state().player)>1122;i++){
 const before=feet(state().player),destination=center(state().player)+64;
 step("KeyW","KeyD");moveUntil(destination);
 for(let j=0;j<100;j++)step();
 assert(feet(state().player)<before-30,"central stairs must be reachable: "+before+" -> "+feet(state().player));
}
assert.equal(Math.round(feet(state().player)),1120);
console.log("Central stair ascended using base jump");
d.go("b20_julian");step("KeyE");assert.equal(el("#dialogue-text").textContent,"¡Hola, chicos! Les ofrezco esto.");assert(!state().shopMode);el("#dialogue-button").events.click();assert(state().shopMode);assert(!el("#shop-julian").hidden);
el("#gadget-wall_grip").events.click();assert.equal(state().money,140);
el("#gadget-pebble").events.click();assert.equal(state().money,115);
el("#gadget-barrier").events.click();assert.equal(state().money,65);
el("#gadget-barrier").events.click();assert.equal(state().equippedGadget,"barrier");
el("#close-inventory").events.click();
latest=JSON.parse(localStorage.getItem("copito-adventure-save-v1"));assert.equal(latest.equippedGadget,"barrier");
assert.equal(latest.money,65);
await import(pathToFileURL((process.argv[2]||process.cwd())+"/src/game.js").href+"?b20-purchases");
d=window.__copitoDebug;el("#continue-game-button").events.click();await d.waitLevel();
assert.equal(state().equippedGadget,"barrier");assert.equal(state().money,65);
for(const id of ["double_jump","long_dash","wall_grip","pebble","barrier"])assert(state().progression["gadget_owned_"+id]);
// Verify the barrier actually prevents a contact hit in B21.
d.go("b20_return_b21");step("KeyE");await d.waitLevel();assert.equal(state().area,"bloque_21");
d.go("checkpoint_entry");step("KeyB");assert(state().barrierTimer>0);
const e=state().enemies.find(e=>e.alive);d.pos(center(e),feet(e));
const hp=state().player.health;d.tick();assert.equal(state().player.health,hp);assert.equal(state().barrierTimer,0);
console.log("Shop: all five purchases, one equipped, persisted reload, double jump, long dash and barrier OK");
console.log("B20: team switching, healing, reload, real input stairs, bracelet, B14 unlock and safe return OK");
