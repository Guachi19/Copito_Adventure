import assert from "node:assert/strict";
import fs from "node:fs";
import {pathToFileURL} from "node:url";
import {createPebble,stepPebble,meleeHitbox,drawSlash,PEBBLE_RANGE,THROW_WINDUP} from "../src/combat/combatEffects.js";
import {startWhip,stepWhip,whipFraction,cancelWhip,WHIP_DURATION,WHIP_EXTENSION,WHIP_RANGE} from "../src/combat/planterWhip.js";

const actor=(x=0,id="copito")=>({id,x,y:74,width:22,height:26,facing:1});
const platform={x:-20,y:100,width:500,height:16,kind:"solid"};
const bot=()=>({...actor(0),width:24,direction:1,hurtTimer:0,whipCooldown:0});
const dx=(a,b)=>a-b;
const wall={x:65,y:50,width:10,height:50,kind:"solid"};
const target=actor(130,"misky");

// A moving, limited-range projectile, not instantaneous damage.
let p=createPebble(actor(),{x:141,y:87},platform);
assert.equal(stepPebble(p,THROW_WINDUP*.9,[target],[platform]),null);
assert.equal(p.x,p.origin.x);
assert.equal(stepPebble(p,.1,[target],[platform]),null);
assert(p.x>p.origin.x&&!p.done);
assert.equal(stepPebble(p,.4,[target],[platform]),target);
assert(p.done);
p=createPebble(actor(),null,platform);
assert.equal(stepPebble(p,1,[target],[wall,platform]),null);assert(p.done&&p.x===wall.x);
p=createPebble(actor(),null,platform);
assert.equal(stepPebble(p,2,[actor(PEBBLE_RANGE+30)],[platform]),null);assert(p.done&&p.distance===PEBBLE_RANGE);

// Exact old directional collision box is the geometry supplied to the renderer.
const box=meleeHitbox(actor(),false);
assert.deepEqual(box,{x:22,y:76,width:42,height:24});
assert.deepEqual(meleeHitbox({...actor(),facing:-1},false),{x:-42,y:76,width:42,height:24});
assert.equal(meleeHitbox(actor(),true).width,64);
const calls=[],ctx=new Proxy({}, {get:(o,k)=>o[k]??((...args)=>calls.push([k,...args]))});
drawSlash(ctx,{type:"slash",box,direction:1,age:.05,duration:.24,id:"copito"});
assert(calls.some(c=>c[0]==="rect"&&c[3]===42&&c[4]===24));
assert(calls.some(c=>c[0]==="clip"));

// Root extends slowly, remains active during recovery, hits each actor once.
let b=bot();assert(startWhip(b,[target],[],dx));
assert.equal(WHIP_DURATION,4);assert.equal(WHIP_RANGE,360);
assert.deepEqual(stepWhip(b,1,[target],[],dx),[]);
assert(whipFraction(1)<.5);
assert.deepEqual(stepWhip(b,WHIP_EXTENSION-1,[target],[],dx),["misky"]);
assert.deepEqual(stepWhip(b,.3,[target],[],dx),[]);
assert(b.whipAttack.target.x<b.whipAttack.aim.x);
stepWhip(b,WHIP_DURATION,[target],[],dx);assert.equal(b.whipAttack,null);
assert(!startWhip(bot(),[actor(WHIP_RANGE+30)],[],dx));assert(!startWhip(bot(),[target],[wall],dx));
b=bot();assert(startWhip(b,[target],[],dx));
assert.deepEqual(stepWhip(b,WHIP_EXTENSION,[target],[wall],dx),[],"wall appearing during extension blocks root");
cancelWhip(b);assert.equal(b.whipAttack,null);
b=bot();assert(startWhip(b,[target],[],dx));b.y+=10;
assert.deepEqual(stepWhip(b,2.5,[target],[],dx),[]);assert.equal(b.whipAttack,null);
b={...bot(),x:970};
assert(startWhip(b,[actor(45,"algodon")],[],(a,c)=>((a-c+1500)%1000)-500));
assert(b.whipAttack.aim.x>1000);
assert.deepEqual(stepWhip(b,WHIP_EXTENSION,[actor(45,"algodon")],[],(a,c)=>((a-c+1500)%1000)-500),["algodon"]);

// Every loaded frame atlas has the dimensions expected by the game renderer.
for(const name of ["copito_throw","misty_throw","misky_throw","algodon_throw","husky_walk","alcidesbot_melee_walk","alcidesbot_laser_walk","alcidesbot_planter_walk"]){
  const png=fs.readFileSync(new URL("../src/assets/sprites/"+name+".png",import.meta.url));
  assert.equal(png.readUInt32BE(16),384);assert.equal(png.readUInt32BE(20),80);
}
for(const name of ["time_capsule","xamantha_bracelet","pebble_projectile"])assert(fs.existsSync(new URL("../src/assets/items/"+name+".png",import.meta.url)));

await import("./agora_regression.mjs");
let d=window.__copitoDebug;
const el=id=>document.querySelector(id),state=()=>d.state(),saveKey="copito-adventure-save-v1";
const center=e=>e.x+e.width/2,feet=e=>e.y+e.height;
const close=()=>{while(!el("#dialogue-box").hidden)el("#dialogue-button").events.click();};

// Natural proximity trigger: portrait sequence before granting roster.
d.go("exit_21");d.step(["KeyE"]);close();await d.waitLevel();
d.go("mouse_unlock");d.step([]);
assert.equal(el("#dialogue-name").textContent,"COPITO");assert.equal(el("#dialogue-text").textContent,"Tu! como llegaste aqui");
assert(!state().progression.mouse_roster);
el("#dialogue-button").events.click();assert.equal(el("#dialogue-name").textContent,"MISKY");
el("#dialogue-button").events.click();assert.equal(el("#dialogue-text").textContent,"Adelante entonces, necesitare su ayuda para romper los seguros de este bloque");
close();assert(state().progression.story_misky_rescue&&state().progression.mouse_roster);
assert.equal(state().playerId,"misky");assert.equal(state().partnerId,"algodon");
d.step([]);assert(el("#dialogue-box").hidden);

// One actual projectile per throw for each playable actor, with no immediate damage.
let reloadSerial=0;
async function reload(character,gadget,area="agora",checkpointId="cp_roof"){
  const save=JSON.parse(localStorage.getItem(saveKey));
  Object.assign(save,{area,checkpointId,mouseMode:character==="misky",mistyMode:character==="misty",split:character==="misky",equippedGadget:gadget,pebbleCooldown:0});
  Object.assign(save.progression,{mouse_roster:true,mouse_split:true,misty_roster:true,misty_claw:true,["gadget_owned_"+gadget]:true,story_misky_rescue:true});
  localStorage.setItem(saveKey,JSON.stringify(save));
  await import(pathToFileURL(process.cwd()+"/src/game.js").href+"?effects-"+character+"-"+gadget+"-"+(++reloadSerial));
  d=window.__copitoDebug;el("#continue-game-button").events.click();await d.waitLevel();close();
}
for(const id of ["copito","misty","misky"]){
  await reload(id,"pebble");
  const e=state().enemies.find(e=>e.id==="enemy_1");
  const hp=e.health;d.pos(center(e)-85,feet(e));
  if(id==="misky")d.partnerPos(center(e)-250,feet(e));
  d.step(["KeyD","KeyX"]);
  assert.equal(state().pebbles.length,1,id+" throw creates projectile");
  assert.equal(state().enemies.find(e=>e.id==="enemy_1").health,hp);
  assert(state().player.throwTimer>0);
  for(let i=0;i<60;i++)d.tick();
  assert(state().enemies.find(e=>e.id==="enemy_1").health<hp,id+" projectile damage");
}
await reload("misky","pebble");
let e=state().enemies.find(e=>e.id==="enemy_1");
d.pos(center(e)-250,feet(e));d.partnerPos(center(e)-85,feet(e));
d.step(["ArrowRight","KeyY"]);assert(state().partner.throwTimer>0&&state().pebbles.length===1);
for(let i=0;i<60;i++)d.tick();
assert(state().enemies.find(e=>e.id==="enemy_1").health<e.health);

// Distinct gadget effects and dash trail are produced by actual input.
await reload("copito","double_jump");d.go("cp_roof");
d.step(["KeyW"]);d.step(["KeyW"]);assert(state().combatEffects.some(f=>f.type==="double_jump"));
await reload("copito","long_dash");d.go("cp_roof");
d.step(["KeyK","KeyD"]);assert(state().combatEffects.some(f=>f.type==="dash"&&f.long));
await reload("copito","barrier");d.go("cp_roof");
d.step(["KeyB"]);assert(state().barrierTimer>0&&state().combatEffects.some(f=>f.type==="barrier"));

// Real planter acquires, strikes, reels in and ties only the damaged actor.
await reload("copito","double_jump");
e=state().enemies.find(e=>e.id==="enemy_18");
d.pos(center(e)+112,feet(e));d.tick();
assert(state().enemies.find(e=>e.id==="enemy_18").whipAttack,"planter enters whip");
const startHP=state().player.health;
for(let i=0;i<300&&!state().player.rootTrap;i++)d.tick();
assert(state().player.rootTrap,"roots attach after the extension reaches the player");
assert.equal(state().player.health,startHP-1);
const trappedX=state().player.x,trappedY=state().player.y;
for(let i=0;i<30;i++)d.step(["KeyD","KeyW"]);
assert(state().player.x<trappedX-25,"the tether pulls toward the robot against movement input");
assert(Math.abs(state().player.y-trappedY)<3,"jump input cannot fight the tether");
for(let i=0;i<240&&state().player.rootTrap?.reeling;i++)d.step(["KeyD","KeyW"]);
assert(state().player.rootTrap&&!state().player.rootTrap.reeling,"reeling ends, but the actor stays rooted");
const arrivedX=state().player.x,arrivedY=state().player.y;
d.step(["KeyD","KeyW"]);assert.equal(state().player.x,arrivedX);assert.equal(state().player.y,arrivedY);
d.hitEnemy(e.id);d.step([]);assert(state().player.rootTrap,"interrupting the bot does not free the actor");
d.step(["KeyJ"]);assert(!state().player.rootTrap,"melee cuts the roots");
console.log("Combat effects: capsule, all four throws, exact slash, wall/range/timing, dash, gadget VFX, real root pull and trap OK");

// Actual wall contact from the loaded terrain, not a fake hitbox.
await reload("copito","wall_grip");
const {loadTiledMap}=await import("../src/world/tiledLoader.js");
const terrain=await loadTiledMap("./src/assets/maps/agora/agora.tmj");
let wallFx=false;
for(const c of terrain.solid.filter(c=>c.x>100&&c.y>100&&c.y<terrain.height-100)){
  const x=c.x-state().player.width/2, y=c.y+23;
  if(terrain.solid.some(s=>s.x<x+state().player.width/2-.1&&s.x+s.width>x-state().player.width/2+.1&&s.y<y&&s.y+s.height>y-state().player.height))continue;
  d.pos(x,y);d.step(["KeyD"]);d.step(["KeyD"]);
  if(state().combatEffects.some(f=>f.type==="wall")){wallFx=true;break;}
}
assert(wallFx,"wall grip emits contact sparks on a real map");
