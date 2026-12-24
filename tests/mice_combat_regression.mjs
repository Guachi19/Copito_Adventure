import assert from "node:assert/strict";
await import("./agora_regression.mjs");
const d=window.__copitoDebug,state=()=>d.state(),step=(...k)=>d.step(k);
const el=id=>document.querySelector(id);
const enemy=id=>state().enemies.find(e=>e.id===id);
const tick=(n)=>{for(let i=0;i<n;i++)d.tick(1/120);};
const center=e=>e.x+e.width/2, feet=e=>e.y+e.height;
const at=()=>state().player;
const partner=()=>state().partner;

d.go("exit_21");step("KeyE");while(!el("#dialogue-box").hidden)el("#dialogue-button").events.click();await d.waitLevel();
d.go("mouse_unlock");step();
while(!el("#dialogue-box").hidden)el("#dialogue-button").events.click();
assert(state().split);
d.sync();assert.equal(el("#quick-suga-algodon").hidden,false);
assert.equal(el("#suga-name").textContent,"Suga · Misky");

// Algodón can register a checkpoint alone. Two occupied checkpoints do not alternate.
d.go("checkpoint_entry");step();
d.partnerPos(4816,3424);step();
assert.equal(state().checkpoint,"checkpoint_mouse");
for(let i=0;i<20;i++)step();
assert.equal(state().checkpoint,"checkpoint_mouse");

// Algodón attacks an enemy while Misky is far away.
let e=enemy("enemy_1");
d.partnerPos(center(e)-30,feet(e));const hp=e.health;
step("KeyU");
assert.equal(enemy("enemy_1").health,hp-1);
assert(partner().attackTimer>0);assert.equal(at().attackTimer,0);
step("KeyU");assert.equal(enemy("enemy_1").health,hp-1,"independent attack cooldown");

// Misky can attack independently while Algodón remains stationary.
d.partnerPos(4816,3424);
e=enemy("enemy_2");d.pos(center(e)-30,feet(e));step("KeyJ");
assert.equal(enemy("enemy_2").health,e.health-1);
assert(at().attackTimer>0);

// Algodón alone can attract an enemy on his platform. Damage/knockback affect
// the shared hearts and the actual struck actor, not Misky's position.
d.pos(688,3456);
e=enemy("enemy_3");d.partnerPos(center(e)+80,feet(e));
tick(18);
assert.equal(enemy("enemy_3").mode,"chase");
assert.equal(enemy("enemy_3").direction,1);
e=enemy("enemy_3");
d.partnerPos(center(e),feet(e));
const before=at(), sharedHP=before.health;
tick(1);
assert.equal(at().health,sharedHP-1);
assert.equal(at().x,before.x);assert.equal(at().vy,before.vy);
assert(partner().hurtTimer>0);assert(partner().vy<0);
tick(20);assert.equal(at().health,sharedHP-1,"shared immunity blocks repeated damage");
const saved=JSON.parse(localStorage.getItem("copito-adventure-save-v1")||"null");
assert.equal(saved.health,at().health);

// Suga can attack beside Algodón, without Misky or camera being there.
d.partnerPos(4816,3424);
for(let i=0;i<150;i++)step();
e=enemy("enemy_4");d.partnerPos(center(e)-65,feet(e));step();
const hp4=enemy("enemy_4").health;
step("KeyO");
assert.equal(state().cast,"attack");
assert.equal(state().castActor,"Algodón");
assert.equal(state().castTarget,"enemy_4");
assert.equal(state().castStage,"walk");tick(100);assert.equal(enemy("enemy_4").health,hp4-1);
tick(180);assert.equal(state().cast,null);
e=enemy("enemy_5");d.pos(center(e)-65,feet(e));step("KeyF");
assert.equal(state().cast,null,"Suga cooldown is shared");

// Resolve the two circuits for the final checkpoint.
// Let the previous contact recoil finish before placing both on the plates.
d.go("checkpoint_entry");d.partnerPos(4816,3424);for(let i=0;i<150;i++)step();
d.go("plate_m1_b");d.partnerPos(5360,3328);
for(let i=0;i<50;i++)step();
assert(state().progression.b21_press);
d.go("plate_e_b");d.partnerPos(4528,832);
for(let i=0;i<50;i++)step();
assert(state().progression.b21_circuit);
d.go("b21_key");step();assert(state().progression.b21_key);

// Algodón can heal the team at the final checkpoint, even during attack cooldown.
// Both stand at different checkpoints; the clickable action uses his location.
d.go("checkpoint_entry");step();
d.partnerPos(400,3456);step();d.hurtPlayer(2);d.sync();
assert.equal(state().checkpoint,"checkpoint_final");
assert.equal(el("#suga-status-algodon").textContent,"Curar");
assert.equal(el("#suga-status").textContent,"Curar");
el("#quick-suga-algodon").events.click();
assert.equal(state().cast,"heal");assert.equal(state().castActor,"Algodón");
tick(50);assert.equal(at().health,at().maxHealth);
tick(125);assert.equal(state().cast,null);

// A fatal hit to Algodón returns both to his last registered checkpoint.
d.hurtPlayer(1);
e=enemy("enemy_6");d.partnerPos(center(e),feet(e));tick(1);
assert.equal(at().health,5);
assert(Math.abs(center(at())-400)<1);
assert(Math.abs(center(partner())-400)<1);
assert.equal(state().checkpoint,"checkpoint_final");
// Once immunity expires, simultaneous contacts still consume a single heart.
for(let i=0;i<150;i++)step();
e=enemy("enemy_7");d.pos(center(e),feet(e));d.partnerPos(center(e),feet(e));
tick(1);assert.equal(at().health,4);assert(at().hurtTimer>0);assert.equal(partner().hurtTimer,0);
tick(1);assert.equal(at().health,4);
console.log("Mice: independent attacks, enemy targeting, shared HP/recoil and immunity, checkpoints, Suga attack/heal/cooldown, death and respawn OK");
