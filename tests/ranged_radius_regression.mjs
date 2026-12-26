import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";
import {enemyHealth} from "../src/combat/enemyHealth.js";
import {LASER_BOT_RANGE,LASER_BOT_CHARGE,startBotLaser,stepBotLaser,botLaserOrigin} from "../src/combat/alcidesbotLaser.js";
import {WHIP_RANGE,WHIP_EXTENSION,startWhip,stepWhip} from "../src/combat/planterWhip.js";
import {rangedCandidates,rangedTactics} from "../src/combat/rangedTactics.js";
import {createCapsule,advanceCapsule,CAPSULE} from "../src/combat/alcidesCapsule.js";

assert.equal(enemyHealth("husky"),3);assert.equal(enemyHealth("husky_puppy"),3);
for(const kind of ["alcidesbot_melee","alcidesbot_planter","alcidesbot_laser"]){
  assert.equal(enemyHealth(kind),6);
  const capsule=createCapsule({kind,index:1,from:{x:0,y:100},to:{x:100,y:200}});
  assert.equal(capsule.health,1);
  advanceCapsule(capsule,CAPSULE.flight);advanceCapsule(capsule,CAPSULE.assembly);
  assert.equal(capsule.health,6);
}
assert.equal(LASER_BOT_RANGE,480);assert.equal(WHIP_RANGE,360);
const bot=()=>({x:300,y:300,width:24,height:26,direction:1,hurtTimer:0,laserCooldown:0,whipCooldown:0});
const actor=(dx,dy,id="copito")=>({id,x:312+dx-11,y:313+dy-13,width:22,height:26});
const delta=(a,b)=>a-b;
const floor={x:0,y:326,width:1000,height:32,kind:"oneway"};
// Circular distance: a target in a corner of the bounding box is out of range.
assert.equal(rangedCandidates(bot(),[actor(400,300)],delta,LASER_BOT_RANGE).length,0);
assert(!startBotLaser(bot(),[actor(400,300)],[],delta));
assert(!startWhip(bot(),[actor(300,250)],[],delta));
// A same-x character on a different floor is a legitimate target.
for(const dy of [-400,400]){
  const b=bot(),a=actor(0,dy);
  assert(startBotLaser(b,[a],[floor],delta));
  assert.equal(b.laserAttack.aim.y,a.y+a.height/2);
  assert.deepEqual(stepBotLaser(b,LASER_BOT_CHARGE+.01,[a],[floor],delta),["copito"]);
}
for(const dy of [-260,260]){
  const b=bot(),a=actor(110,dy);
  assert(startWhip(b,[a],[floor],delta));
  assert.deepEqual(stepWhip(b,WHIP_EXTENSION,[a],[floor],delta),["copito"]);
}
// A remote solid wall/floor is not transparent to diagonal attacks.
const plate={x:0,y:180,width:1000,height:32,kind:"solid"},a=actor(60,-260);
assert(!startBotLaser(bot(),[a],[plate],delta));assert(!startWhip(bot(),[a],[plate],delta));
const shutter=bot();assert(startBotLaser(shutter,[a],[],delta));
assert.deepEqual(stepBotLaser(shutter,LASER_BOT_CHARGE+.01,[a],[plate],delta),[]);
const root=bot();assert(startWhip(root,[a],[],delta));
assert.deepEqual(stepWhip(root,WHIP_EXTENSION,[a],[plate],delta),[]);
// Airborne target at a comfortable Euclidean distance: no horizontal retreat.
const tactical=rangedTactics(bot(),[actor(2,-220)],[floor],delta,LASER_BOT_RANGE,botLaserOrigin);
assert(tactical&&!tactical.retreat&&tactical.vx===0);
// Seek another firing angle when an overhead obstacle obscures the shot.
const cover={x:297,y:210,width:45,height:30,kind:"solid"};
const seek=rangedTactics(bot(),[actor(0,-200)],[floor,cover],delta,LASER_BOT_RANGE,botLaserOrigin);
assert(seek?.seek&&seek.vx!==0,"seek a new angle without crossing the solid obstacle");
console.log("Normal robot durability, capsule deployment, circular range, diagonal shots, cover, tactical positioning OK");

await import("./agora_regression.mjs");
const SAVE="copito-adventure-save-v1",template=JSON.parse(localStorage.getItem(SAVE));
let serial=0,d=window.__copitoDebug;
const state=()=>d.state();
assert(state().enemies.filter(e=>e.kind.startsWith("alcidesbot_")).every(e=>e.health===6));
assert(state().enemies.filter(e=>e.kind.startsWith("husky")).every(e=>e.health===3));
async function load(area,checkpointId){
  localStorage.setItem(SAVE,JSON.stringify({...template,area,checkpointId,mouseMode:false,mistyMode:false,split:false}));
  await import(pathToFileURL(process.cwd()+"/src/game.js").href+"?radius="+(++serial));
  d=window.__copitoDebug;document.querySelector("#continue-game-button").events.click();await d.waitLevel();
  assert.equal(state().area,area);
  while(!document.querySelector("#dialogue-box").hidden)document.querySelector("#dialogue-button").events.click();
}
function isolate(id){
  for(const e of state().enemies.filter(e=>e.alive&&e.id!==id))for(let i=0;i<e.health;i++)d.hitEnemy(e.id);
}
const enemy=id=>state().enemies.find(e=>e.id===id);
const center=e=>e.x+e.width/2,feet=e=>e.y+e.height;
await load("bloque_14","spawn_b14");
const laserId="b14_arena_bot_02";isolate(laserId);
let e=enemy(laserId);
d.pos(center(e)+100,feet(e)-400);d.tick();
assert(enemy(laserId).laserAttack,"actual game detects airborne player 400 px above");
const firstHP=state().player.health;
for(let i=0;i<100;i++)d.tick();
assert.equal(state().player.health,firstHP-1,"actual diagonal beam deals damage");
await load("bloque_14","spawn_b14");
const planterId="b14_arena_bot_03";isolate(planterId);
e=enemy(planterId);d.pos(center(e)+100,feet(e)+220);d.tick();
assert(enemy(planterId).whipAttack,"actual root targets a player below the one-way floor");
for(let i=0;i<300&&!state().player.rootTrap;i++)d.tick();
assert(state().player.rootTrap,"actual diagonal whip attaches");
const initialFeet=feet(state().player);
for(let i=0;i<30;i++)d.step(["KeyW"]);
assert(feet(state().player)<initialFeet-20,"the tether pulls upward toward the robot rather than accepting jump input");
d.step(["KeyJ"]);assert(!state().player.rootTrap,"melee frees a rooted actor");

await load("bloque_19","spawn_b19");
const wallId="b19_bot_f2_1";e=enemy(wallId);
d.pos(center(e)+40,feet(e)+448);
d.tick();
assert(!enemy(wallId).laserAttack,"actual solid floor blocks beam even far beyond former 80-px collision band");
console.log("Actual game: upward long-range laser, downward whip, vertical reeling and physical floor cover OK");
