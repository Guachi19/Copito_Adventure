import fs from "node:fs";
import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";

await import("./b21_regression.mjs");
const root=process.argv[2]||process.cwd();
const gameURL=pathToFileURL(root+"/src/game.js").href;
const SAVE="copito-adventure-save-v1";
const el=id=>document.querySelector(id);
let d=window.__copitoDebug, serial=0;
const state=()=>d.state(),step=(...keys)=>d.step(keys);
const template=JSON.parse(localStorage.getItem(SAVE));
assert(template.progression.mouse_roster&&template.progression.mouse_split);
async function resume(save){
  localStorage.setItem(SAVE,JSON.stringify(save));
  await import(gameURL+"?global-roster="+(++serial));
  d=window.__copitoDebug;
  el("#continue-game-button").events.click();
  await d.waitLevel();
  assert.equal(state().levelLoadError,"");
}
function assertTeam(selected,divided=selected){
  assert.equal(state().mouseMode,selected);
  assert.equal(state().split,divided);
  assert.equal(Boolean(state().partner),divided);
  assert.equal(state().playerId,selected?"misky":"copito");
  assert.equal(state().partnerId,divided?"algodon":null);
  assert.equal(state().player.width,selected?14.4:20.8);
}

// Use actual TMJ checkpoint objects; the fixture only bypasses unintegrated
// story portals to verify the global switching behavior in all loadable maps.
const areas=["agora","bloque_21","bloque_20","bloque_14","bloque_16","coliseo","intercampus","bloque_19"];
let checked=0;
for (const area of areas) {
  const map=JSON.parse(fs.readFileSync(root+"/src/assets/maps/"+area+"/"+area+".tmj","utf8"));
  const checkpoints=map.layers.find(l=>l.name==="checkpoint").objects;
  const entry=checkpoints[0];
  const save={...template,area,checkpointId:entry.name,health:3,mouseMode:false,split:false,
    progression:{...template.progression,b20_clue:true,b14_arena_clear:true,misty_roster:true,misty_claw:true,b14_coliseo_clue:true,story_misty_memory:true,story_b14_backpack:true,coliseo_julian_seen:true,coliseo_scene_seen:true,coliseo_suggestion_seen:true,b16_permit_b19:true}};
  await resume(save);
  assert.equal(state().area,area);
  assertTeam(false);
  d.sync();assert.equal(el("#quick-mice").hidden,false);
  for(const cp of checkpoints){
    const interior=area==="bloque_16"&&cp.name!==entry.name;
    if(interior&&!state().mistyMode){d.go(entry.name);step("KeyV");assert(state().mistyMode);}
    d.go(cp.name);step();
    assert.equal(state().checkpoint,cp.name,area+": actual checkpoint can register");
    step("KeyT");assertTeam(true);
    assert.equal(state().player.health,3);
    // The same accessible checkpoint supports the button and the shortcut.
    el("#quick-mice").events.click();
    if(interior){assert(state().mistyMode&&!state().mouseMode&&!state().partner);}else assertTeam(false);
    assert.equal(state().player.health,3);
    checked++;
  }
  d.go(entry.name);step("KeyT");assertTeam(true);
  // Save actual selection, then re-import the module with exactly that save.
  const both=JSON.parse(localStorage.getItem(SAVE));
  await resume(both);
  assert.equal(state().area,area);assertTeam(true);
  assert.equal(state().player.health,3);
  step("KeyR");assertTeam(true,false);
  const reunited=JSON.parse(localStorage.getItem(SAVE));
  await resume(reunited);assertTeam(true,false);
  step("KeyT");assertTeam(false);
  const copito=JSON.parse(localStorage.getItem(SAVE));
  await resume(copito);assertTeam(false);
  console.log(area+": "+checkpoints.length+" checkpoints and all saved selections OK");
}
assert.equal(checked,33);

// Before the rescue, the button and T cannot bypass the story unlock.
await resume({...template,area:"agora",checkpointId:"cp_dash",mouseMode:true,split:true,
  progression:{...template.progression,mouse_roster:false}});
assertTeam(false);d.sync();assert.equal(el("#quick-mice").hidden,true);
step("KeyT");assertTeam(false);

// At a story-locked checkpoint, the roster stays global but the ordinary guard
// still requires the checkpoint to be accessible.
await resume({...template,area:"bloque_14",checkpointId:"b14_checkpoint_entry",mouseMode:false,split:false,
  progression:{...template.progression,b20_clue:true,b14_coliseo_clue:false}});
d.go("b14_checkpoint_final");step("KeyT");assertTeam(false);
d.go("b14_checkpoint_entry");step("KeyT");assertTeam(true);

// Cross the actual B14 <-> B20 portal in split mode; no forced Copito.
d.go("b14_return_b20");
const pos=state().player;d.partnerPos(pos.x+pos.width/2,pos.y+pos.height);
step("KeyE");await d.waitLevel();assert.equal(state().area,"bloque_20");assertTeam(true);
d.go("b20_exit_b14");d.partnerPos(11088,1760);
step("KeyE");await d.waitLevel();assert.equal(state().area,"bloque_14");assertTeam(true);
d.go("b14_checkpoint_entry");d.partnerPos(400,3456);step("KeyT");assertTeam(false);
console.log("Global mouse roster: 33 checkpoints, pre-rescue and locked-checkpoint guards, real B14/B20 portal and persisted selections OK");
