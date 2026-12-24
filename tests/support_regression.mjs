import assert from "node:assert/strict";
await import("./agora_regression.mjs");
const d=window.__copitoDebug,state=()=>d.state(),step=(...k)=>d.step(k);
const el=id=>document.querySelector(id), enemy=id=>state().enemies.find(e=>e.id===id);
const tick=(n=1)=>{for(let i=0;i<n;i++)d.tick(1/120);};
d.sync();
assert.equal(el("#inventory-button").hidden,false);
el("#inventory-button").events.click();
assert(!el("#inventory-box").hidden && state().paused);
el("#inventory-map").events.click();
assert(el("#inventory-box").hidden && !el("#world-map").hidden && state().paused);
el("#close-world-map").events.click();
assert(!state().paused);
console.log("Clickable backpack and map, pause/resume OK");

// Existing progress from the Agora regression leaves the food unlocked.
assert.equal(state().foodKills,0);
d.hurtPlayer(2);
step("KeyH");assert.equal(state().player.health,2);
for(let i=1;i<=5;i++){const hp=state().enemies.find(e=>e.id==="enemy_"+i).health;for(let n=0;n<hp;n++)d.hitEnemy("enemy_"+i);}
assert.equal(state().foodKills,5);
assert.equal(state().player.health,2);
step("KeyH");
assert.equal(state().player.health,3);assert.equal(state().foodKills,0);
step("KeyH");assert.equal(state().player.health,3);
console.log("Food: five kills, one ration, +1 HP, no double use OK");

// Healing at any eligible checkpoint, on the animation effect frame.
d.go("cp_dash");d.hurtPlayer(1);step("KeyF");
assert.equal(state().cast,"heal");assert.equal(state().player.health,1);
tick(50);assert.equal(state().player.health,5);tick(125);
d.go("cp_roof");d.hurtPlayer(1);step("KeyF");assert.equal(state().cast,"heal");
assert.equal(state().player.health,1);
tick(50);assert.equal(state().player.health,5);
tick(125);assert.equal(state().cast,null);
console.log("Suga healing: any checkpoint, animation effect frame OK");

// Enemy 6 is on long platform to the right of the dash gap.
let e=enemy("enemy_6");
d.pos(e.x+e.width/2+100,e.y+e.height);step();
let before=enemy("enemy_6").x;tick(30);
e=enemy("enemy_6");assert.equal(e.mode,"chase");assert(e.x>before+12);
before=e.x;
d.hitEnemy("enemy_6");assert.equal(enemy("enemy_6").x,before,"hit must not teleport");
tick(60);assert.notEqual(enemy("enemy_6").mode,"hurt");
e=enemy("enemy_6");d.pos(e.x+e.width/2+100,e.y+e.height);step();tick(24);
assert(["chase","melee"].includes(enemy("enemy_6").mode),"recovered enemy chases or begins its new telegraphed melee");
assert.equal(enemy("enemy_6").direction,1);
console.log("Enemy chase, knockback collision and recovery OK");

// Suga attacks only same platform, from behind, with a cooldown.
e=enemy("enemy_6");d.pos(e.x+e.width/2+70,e.y+e.height);step();
let hp=enemy("enemy_6").health;
step("KeyF");assert.equal(state().cast,"attack");assert.equal(state().sugaCooldown,10);
assert.equal(state().castStage,"walk");const initialX=state().castX;tick(10);assert.notEqual(state().castX,initialX);assert.equal(enemy("enemy_6").health,hp);tick(90);assert.equal(enemy("enemy_6").health,hp-1);
tick(180);step("KeyF");assert.equal(state().cast,null);assert(state().sugaCooldown>0);
console.log("Suga rear attack and cooldown OK");

// Patrol must keep moving instead of reversing on every update after a hit.
d.go("cp_roof");
let changes=0, prev=enemy("enemy_7").direction, min=Infinity,max=-Infinity;
for(let i=0;i<330;i++){
  if(i===90)d.hitEnemy("enemy_7");
  tick();
  const e=enemy("enemy_7");
  if(e.direction!==prev){changes++;prev=e.direction;}
  min=Math.min(min,e.x);max=Math.max(max,e.x);
}
assert(changes<15,"patrol direction must not oscillate each frame");
assert(max-min>30,"patrolling enemy must move after knockback");
assert.notEqual(enemy("enemy_7").mode,"chase","enemy on another floor must not chase");
console.log("Patrol resumes across boundaries without rapid turning; separate floors OK");
