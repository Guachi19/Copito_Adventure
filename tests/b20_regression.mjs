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
assert.equal(state().enemies.length,0);
step("KeyT");assert(state().mouseMode,"switching away from a checkpoint is forbidden");

// Both can be selected right at the B20 checkpoint, using T or the UI button.
d.go("b20_checkpoint");d.partnerPos(4784,1760);step();
assert.equal(state().checkpoint,"b20_checkpoint");
step("KeyT");assert(!state().mouseMode);assert.equal(state().partner,null);
d.sync();assert.equal(el("#quick-mice").hidden,false);
el("#quick-mice").events.click();assert(state().mouseMode && state().split && state().partner);
assert.equal(state().player.width,14.4);
step("KeyR");assert(!state().split);
step("KeyR");assert(state().split && state().partner);

// The safe checkpoint is explicitly heal-enabled by the B20 map.
d.hurtPlayer(2);step("KeyO");assert.equal(state().cast,"heal");assert.equal(state().castActor,"Misky");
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

// Walk to the east staircase from the checkpoint, ascend using actual input,
// and then cross the upper walkway to the ribbon.
const moveUntil=(x)=>{
  for(let i=0;i<6000&&Math.abs(center(state().player)-x)>2;i++)step(center(state().player)<x?"KeyD":"KeyA");
  assert(Math.abs(center(state().player)-x)<=2);
};
moveUntil(10480);
assert(Math.abs(feet(state().player)-1760)<2);
for(let i=0;i<15 && feet(state().player)>804;i++){
  const before=feet(state().player), destination=center(state().player)-64;
  step("KeyW","KeyA");
  moveUntil(destination);
  for(let j=0;j<100;j++)step();
  assert(feet(state().player)<before-30,"east stair must gain height");
}
assert(feet(state().player)<=804,"ascend to upper corridor");
console.log("East stair ascended using movement and jump",center(state().player),feet(state().player));
// Follow the one-way upper platform and jump its east gap.
moveUntil(10170);
step("KeyW","KeyD");moveUntil(10340);
for(let i=0;i<100;i++)step();
assert(feet(state().player)<900,"cross the upper platform gap");
moveUntil(10992);step("KeyE");
assert(state().progression.b20_clue,"ribbon can be picked up from the upper floor");
d.sync();el("#quick-map").events.click();
assert.match(el("#map-nodes").innerHTML,/Bloque 14<\/text><text[^>]*>Desbloqueado/);
el("#close-world-map").events.click();

// Drop through an actual gap to the lower corridor, then walk to the eastern exit.
moveUntil(10256);
for(let i=0;i<400;i++)step("KeyS");
assert(Math.abs(feet(state().player)-1760)<2,"descend to ground floor");
moveUntil(11088);step("KeyE");await d.waitLevel();
assert.equal(state().area,"bloque_14");assert(state().visited.includes("bloque_14"));
d.go("b14_return_b20");step("KeyE");await d.waitLevel();
assert.equal(state().area,"bloque_20");assert(state().progression.b20_clue);
console.log("B20: team switching, healing, reload, real input stairs, ribbon, B14 unlock and safe return OK");
