import { createCopitoAnimator } from "./entities/copitoAnimation.js";
import { loadTiledMap } from "./world/tiledLoader.js";

const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");
const pauseButton = document.querySelector("#pause-button");
const unlockScreen = document.querySelector("#unlock-screen");
const unlockCountdown = document.querySelector("#unlock-countdown");
const gameMenu = document.querySelector("#game-menu");
const continueButton = document.querySelector("#continue-button");
const saveButton = document.querySelector("#save-button");
const fullscreenButton = document.querySelector("#fullscreen-button");
const resetButton = document.querySelector("#reset-button");
const saveStatus = document.querySelector("#save-status");
const soundVolume = document.querySelector("#sound-volume");
const titleScreen = document.querySelector("#title-screen");
const newGameButton = document.querySelector("#new-game-button");
const continueGameButton = document.querySelector("#continue-game-button");
const titleFullscreenButton = document.querySelector("#title-fullscreen-button");
const titleSoundVolume = document.querySelector("#title-sound-volume");
const titleResetButton = document.querySelector("#title-reset-button");
const openWorldMapButton = document.querySelector("#open-world-map");
const worldMapBox = document.querySelector("#world-map");
const closeWorldMapButton = document.querySelector("#close-world-map");
const worldMapStatus = document.querySelector("#world-map-status");
const inventoryBox = document.querySelector("#inventory-box");
const inventoryButton = document.querySelector("#inventory-button");
const closeInventoryButton = document.querySelector("#close-inventory");
const inventoryMapButton = document.querySelector("#inventory-map");
const inventoryFoodButton = document.querySelector("#inventory-food");
const quickActions = document.querySelector("#quick-actions");
const quickMap = document.querySelector("#quick-map");
const quickFood = document.querySelector("#quick-food");
const quickSuga = document.querySelector("#quick-suga");
const foodStatus = document.querySelector("#food-status");
const inventoryMoney = document.querySelector("#inventory-money");
const sugaStatus = document.querySelector("#suga-status");
const inventoryFoodStatus = document.querySelector("#inventory-food-status");
const dialogueBox = document.querySelector("#dialogue-box");
const dialoguePortrait = document.querySelector("#dialogue-portrait");
const dialogueName = document.querySelector("#dialogue-name");
const dialogueText = document.querySelector("#dialogue-text");
const dialogueButton = document.querySelector("#dialogue-button");
dialoguePortrait.addEventListener("error", () => {
  dialoguePortrait.hidden = true;
  dialogueBox.classList.add("portrait-fallback");
});
dialoguePortrait.addEventListener("load", () => {
  dialoguePortrait.hidden = false;
  dialogueBox.classList.remove("portrait-fallback");
});

const spriteCopito = new Image();
spriteCopito.src = new URL("./assets/sprites/copito_idle.png", import.meta.url).href;
const spriteJulian = new Image();
spriteJulian.src = new URL("./assets/sprites/julian_idle.png", import.meta.url).href;
const spriteHusky = new Image();
spriteHusky.src = new URL("./assets/sprites/husky_idle.png", import.meta.url).href;
const robotSprites = Object.fromEntries([
  ["alcidesbot_melee", "alcidesbot_melee_idle.png"],
  ["alcidesbot_laser", "alcidesbot_laser_idle.png"],
  ["alcidesbot_planter", "alcidesbot_maceta_idle.png"]
].map(([kind,file])=>{const img=new Image();img.src=new URL("./assets/sprites/"+file,import.meta.url).href;return [kind,img];}));

function spriteAsset(file, directory = "sprites") {
  const image = new Image();
  image.src = new URL("./assets/" + directory + "/" + file, import.meta.url).href;
  return image;
}
const backpackOverlay = spriteAsset("backpack_dog_overlay_right.png", "items");
const sugaAttackSprite = spriteAsset("gata_attack.png");
const sugaHealSprite = spriteAsset("suga_heal.png");
const huskyHurtSprite = spriteAsset("husky_hurt.png");

const copitoAnimator = createCopitoAnimator({ idleImage: spriteCopito });

ctx.imageSmoothingEnabled = false;

const UNLOCK_DATE = new Date(2026, 11, 24, 0, 0, 0);
const DEV_UNLOCK = new URLSearchParams(window.location.search).get("unlock") === "1";

const VIEW_WIDTH = canvas.width;
const VIEW_HEIGHT = canvas.height;
let WORLD_WIDTH = 3200;
let WORLD_HEIGHT = 900;
const GRAVITY = 896;
const ZOOM = 1.65;
const CAM_W = VIEW_WIDTH / ZOOM, CAM_H = VIEW_HEIGHT / ZOOM;
const SAVE_KEY = "copito-adventure-save-v1";
const LEVEL_PATHS = {
  agora: "./src/assets/maps/agora/agora.tmj",
  bloque_21: "./src/assets/maps/bloque_21/bloque_21.tmj",
  bloque_20: "./src/assets/maps/bloque_20/bloque_20.tmj",
  bloque_14: "./src/assets/maps/bloque_14/bloque_14.tmj",
  coliseo: "./src/assets/maps/coliseo/coliseo.tmj",
  bloque_16: "./src/assets/maps/bloque_16/bloque_16.tmj",
};

const keys = new Set();
const pressed = new Set();

const player = {
  x: 96,
  y: 344,
  width: 20.8,
  height: 25.6,
  vx: 0,
  vy: 0,
  speed: 240,
  jumpSpeed: 416,
  grounded: false,
  facing: 1,
  health: 5,
  maxHealth: 5,
  invulnerable: 0,
  attackTimer: 0,
  dashTimer: 0,
  dashCooldown: 0,
  hasDash: false,
  checkpointX: 96,
  checkpointY: 344,
};

const camera = { x: 0, y: 0 };
let activeLevel = null;
let loadingLevel = false;
let saveCheckpointId = null;
let dropTimer = 0;
let dashReady = true;
const collectedCoins = new Set();
let money = 0;
const FOOD_KILLS = 5;
let foodKills = 0;
let sugaCooldown = 0;
let sugaCast = null;
const SUGA_COOLDOWN = 10;
let currentArea = "agora";
let levelLoadError = "";
let levelEnemies = [];
const levelTileImages = {};
const progression = {
  hasDash: false,
  suga: false,
  world_map: false,
  map_gadget: false,
  backpack: false,
  dashGateOpened: false,
  food: false,
  mouse_roster: false,
  mouse_split: false,
  b21_key: false,
  b20_clue: false,
  misty_roster: false,
  misty_claw: false,
  b14_arena_clear: false,
  b14_coliseo_clue: false,
  b16_permit_b19: false,
};
let locked = !DEV_UNLOCK && Date.now() < UNLOCK_DATE.getTime();
let paused = true;
let lastTime = performance.now();
let message = "";
let messageTimer = 0;
let shake = 0;
let introActive = true;
let titleScreenActive = true;
let activeDialogue = null;
let dialogueLineIndex = 0;

function updateUnlockScreen() {
  locked = !DEV_UNLOCK && Date.now() < UNLOCK_DATE.getTime();

  if (locked) {
    unlockScreen.hidden = false;
    pauseButton.disabled = true;
    paused = true;

    const remaining = UNLOCK_DATE.getTime() - Date.now();
    const totalSeconds = Math.max(0, Math.floor(remaining / 1000));
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    unlockCountdown.textContent =
      `${days}d ${String(hours).padStart(2, "0")}h ` +
      `${String(minutes).padStart(2, "0")}m ` +
      `${String(seconds).padStart(2, "0")}s`;
  } else {
    unlockScreen.hidden = true;
    pauseButton.disabled = false;
    if (gameMenu.hidden && worldMapBox.hidden && inventoryBox.hidden && !titleScreenActive && !activeDialogue && !loadingLevel) paused = false;
  }
}

function loadSave() {
  try {
    const save = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!save) return;
    player.hasDash = Boolean(save.hasDash);
    player.health = save.health ?? player.maxHealth;
    player.checkpointX = save.checkpointX ?? player.checkpointX;
    player.checkpointY = save.checkpointY ?? player.checkpointY;
    player.x = player.checkpointX;
    player.y = player.checkpointY;
    currentArea = LEVEL_PATHS[save.area] ? save.area : "agora";
    progression.hasDash = player.hasDash;
    if (save.progression) {
      Object.assign(progression, save.progression);
      player.hasDash = Boolean(save.hasDash || progression.hasDash);
      progression.hasDash = player.hasDash || Boolean(progression.dash);
    }
    player.hasDash = progression.hasDash;
    saveCheckpointId = save.checkpointId || null;
    money = save.money || 0;
    foodKills = progression.food ? Math.max(0, Math.min(FOOD_KILLS, Math.floor(Number(save.foodKills) || 0))) : 0;
    sugaCooldown = progression.suga ? Math.max(0, Math.min(SUGA_COOLDOWN, Number(save.sugaCooldown) || 0)) : 0;
    for (const id of save.collectedCoins || []) collectedCoins.add(id);
    // Old integration saved coordinates in the wrong coordinate system.
    if (!saveCheckpointId) { currentArea = "agora"; progression.world_map = progression.map_gadget = progression.backpack = false; progression.dashGateOpened = false; }
  } catch {
    localStorage.removeItem(SAVE_KEY);
  }
}

function saveGame() {
  localStorage.setItem(
    SAVE_KEY,
    JSON.stringify({
      hasDash: player.hasDash,
      health: player.health,
      checkpointX: player.checkpointX,
      checkpointY: player.checkpointY,
      area: currentArea,
      checkpointId: saveCheckpointId,
      money, collectedCoins: [...collectedCoins], foodKills, sugaCooldown,
      progression: { ...progression },
    }),
  );
}

function showMessage(text, seconds = 2.5) {
  message = text;
  messageTimer = seconds;
}

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

function requirementsMet(requirement) {
  if (!requirement) return true;
  return (Array.isArray(requirement) ? requirement : [requirement])
    .every(flag => flag === "dash" ? player.hasDash : Boolean(progression[flag]));
}

function grantFlags(grants) {
  for (const flag of (Array.isArray(grants) ? grants : String(grants || "").split(","))) {
    if (!flag) continue;
    progression[flag] = true;
    if (flag === "dash") progression.hasDash = true;
    if (flag === "world_map") progression.map_gadget = true;
  }
  player.hasDash = Boolean(progression.hasDash);
}
function isGateOpen(gate) {
  if (gate.id === "gate_dash") return Boolean(progression.dashGateOpened);
  return requirementsMet(gate.properties.requires);
}
function snapCamera() {
  camera.x = Math.max(0, Math.min(WORLD_WIDTH - CAM_W, player.x - CAM_W * .42));
  camera.y = Math.max(0, Math.min(WORLD_HEIGHT - CAM_H, player.y - CAM_H * .55));
}
function placeAt(point) {
  player.x = point.x - player.width / 2;
  player.y = point.y - player.height;
  player.vx = player.vy = player.dashTimer = 0;
  player.grounded = true; dashReady = true; dropTimer = 0;
}
async function switchLevel(area, spawnId = null, preserveCheckpoint = false) {
  if (!LEVEL_PATHS[area] || loadingLevel) return false;
  loadingLevel = true;
  levelLoadError = "";
  try {
    const next = await loadTiledMap(LEVEL_PATHS[area]);
    const ts = next.map.tilesets?.[0];
    const image = new Image();
    image.src = new URL(ts.image, new URL(LEVEL_PATHS[area], location.href)).href;
    await image.decode();
    levelTileImages[area] = image;
    activeLevel = next;
    currentArea = area;
    WORLD_WIDTH = next.width; WORLD_HEIGHT = next.height;
    levelEnemies = (next.objects.enemy || []).map(item => ({
      x: item.x - 12, y: item.y - 26, width: 24, height: 26,
      kind: item.properties.kind, vx: 45, vy:0, health: 3, alive: true,
      id: item.id, direction: 1, mode: "patrol", hurtTimer: 0, turnTimer: 0, knockback: 0, reward: item.properties.money || 0, patrolMin: item.x - 48, patrolMax: item.x + 48,
    }));
    const saved = preserveCheckpoint && (next.objects.checkpoint || []).find(item => item.id === saveCheckpointId);
    const spawn = saved || (next.objects.spawn || []).find(item => item.id === spawnId) || next.objects.spawn?.[0];
    if (!spawn) throw new Error("Falta el punto de inicio del mapa");
    sugaCast = null;
    placeAt(spawn);
    saveCheckpointId = spawn.id;
    player.checkpointX = player.x; player.checkpointY = player.y;
    snapCamera();
    return true;
  } catch (error) {
    levelLoadError = error.message;
    activeLevel = null;
    return false;
  } finally {
    loadingLevel = false;
    pressed.clear(); keys.clear();
  }
}
function colliders() {
  if (!activeLevel) return [];
  return activeLevel.solid.concat(activeLevel.oneway,
    (activeLevel.objects.abilityGate || []).filter(g => !isGateOpen(g)));
}

function moveAndCollide(entity, dt) {
  if (entity === player && entity.dashTimer > 0 && entity.vx > 0 && entity.hasDash) {
    const gate = activeLevel?.objects.abilityGate?.find(g => g.id === "gate_dash");
    if (gate && !isGateOpen(gate) && entity.x + entity.width <= gate.x + 1 &&
        entity.x + entity.width + entity.vx * dt >= gate.x &&
        entity.y + entity.height > gate.y && entity.y < gate.y + gate.height) {
      progression.dashGateOpened = true;
      showMessage("Puerta de dash abierta");
    }
  }
  entity.x += entity.vx * dt;
  for (const collider of colliders()) {
    if (collider.kind === "oneway") continue;
    if (!rectsOverlap(entity, collider)) continue;
    if (entity.vx > 0) entity.x = collider.x - entity.width;
    else if (entity.vx < 0) entity.x = collider.x + collider.width;
    entity.vx = 0;
  }

  const previousBottom = entity.y + entity.height;
  entity.y += entity.vy * dt;
  entity.grounded = false;
  for (const collider of colliders()) {
    if (collider.kind === "oneway" && (
      (entity === player && dropTimer > 0) || entity.vy <= 0 ||
      previousBottom > collider.y + 2 ||
      entity.y + entity.height < collider.y
    )) continue;
    if (!rectsOverlap(entity, collider)) continue;
    if (entity.vy > 0) {
      entity.y = collider.y - entity.height;
      entity.grounded = true;
    } else if (entity.vy < 0) {
      entity.y = collider.y + collider.height;
    }
    entity.vy = 0;
  }
}

function hurtEnemy(e, amount, direction) {
  if (!e.alive) return false;
  e.health = Math.max(0, e.health - amount);
  e.hurtTimer = .48;
  e.knockback = direction * 145;
  e.vx = e.knockback;
  e.mode = "hurt";
  if (e.health === 0) {
    e.alive = false;
    money += e.reward;
    if (progression.food) {
      foodKills = Math.min(FOOD_KILLS, foodKills + 1);
      if (foodKills === FOOD_KILLS) showMessage("Ración lista · pulsa H");
      else showMessage("Comida: " + foodKills + "/" + FOOD_KILLS);
    } else showMessage("Enemigo derrotado");
    saveGame();
  }
  return true;
}
function playerAttack() {
  if (player.attackTimer > 0) return;
  player.attackTimer = 0.24;
  const hitbox = {
    x: player.facing > 0 ? player.x + player.width : player.x - 42,
    y: player.y + 2, width: 42, height: player.height - 2,
  };
  for (const e of levelEnemies) {
    if (e.alive && rectsOverlap(hitbox, e)) hurtEnemy(e, 1, player.facing);
  }
}

function consumeFood() {
  if (!progression.food) { showMessage("Aún no tienes comida"); return; }
  if (foodKills < FOOD_KILLS) { showMessage("Comida: "+foodKills+"/"+FOOD_KILLS+" enemigos"); return; }
  if (player.health >= player.maxHealth) { showMessage("Ya tienes toda la vida"); return; }
  player.health = Math.min(player.maxHealth, player.health + 1);
  foodKills = 0;
  showMessage("¡Ñam! +1 corazón");
  saveGame();
}

function supportAt(collisionList, x, feet) {
  return collisionList.find(c => Math.abs(c.y-feet) <= 2 &&
    x >= c.x && x < c.x+c.width);
}
function actorSupport(actor, collisionList) {
  return supportAt(collisionList, actor.x+actor.width/2, actor.y+actor.height);
}
function sharedPlatform(a, b, collisionList) {
  const sa = actorSupport(a, collisionList), sb = actorSupport(b, collisionList);
  return Boolean(sa && sb && sa === sb && Math.abs(a.y+a.height-b.y-b.height) <= 2);
}
function nearHealingCheckpoint() {
  return (activeLevel?.objects.checkpoint || []).some(cp =>
    cp.properties.sugaHeal === true && requirementsMet(cp.properties.requires) &&
    player.grounded && near(cp, 24));
}
function summonSuga() {
  if (!progression.suga) { showMessage("Aún no has encontrado a Suga"); return; }
  if (sugaCast) return;
  if (nearHealingCheckpoint()) {
    if (player.health >= player.maxHealth) { showMessage("Suga: ¡ya estás bien!"); return; }
    sugaCast = { type:"heal", time:0, x:player.x+player.width/2+22*player.facing,
      feet:player.y+player.height, direction:-player.facing, applied:false };
    showMessage("Suga te está curando");
    return;
  }
  if (sugaCooldown > 0) { showMessage("Suga descansa "+Math.ceil(sugaCooldown)+" s"); return; }
  const surfaces = colliders(), px = player.x+player.width/2;
  const target = levelEnemies.filter(e=>e.alive && sharedPlatform(player,e,surfaces) &&
    Math.abs(e.x+e.width/2-px)<=200)
    .sort((a,b)=>Math.abs(a.x+a.width/2-px)-Math.abs(b.x+b.width/2-px))[0];
  if (!target) { showMessage("Suga: no hay enemigo en esta plataforma"); return; }
  const support = actorSupport(target, surfaces);
  const center=target.x+target.width/2;
  const x=Math.max(support.x+8,Math.min(support.x+support.width-8,center-target.direction*26));
  if (Math.abs(x-center)<12) { showMessage("Suga no tiene espacio detrás del enemigo"); return; }
  sugaCast = {type:"attack",time:0,x,feet:target.y+target.height,direction:Math.sign(center-x)||1,target,applied:false};
  sugaCooldown = SUGA_COOLDOWN;
  saveGame();
}
function updateSupport(dt) {
  sugaCooldown = Math.max(0, sugaCooldown-dt);
  if (!sugaCast) return;
  const cast=sugaCast; cast.time += dt;
  const effectAt=cast.type==="heal"?.36:.10, duration=cast.type==="heal" ? 1.44:1.50;
  if (!cast.applied && cast.time>=effectAt) {
    cast.applied=true;
    if (cast.type==="heal") {
      if (nearHealingCheckpoint()) { player.health=player.maxHealth; showMessage("¡Suga te recuperó toda la vida!"); saveGame(); }
      else showMessage("La curación se canceló: vuelve al checkpoint final");
    } else if (cast.target.alive && Math.abs(cast.target.x+cast.target.width/2-cast.x)<=52 &&
               Math.abs(cast.target.y+cast.target.height-cast.feet)<=16) {
      hurtEnemy(cast.target,1,cast.direction);
    }
  }
  if (cast.time>=duration) sugaCast=null;
}

function damagePlayer() {
  if (player.invulnerable > 0) return;
  player.health -= 1;
  player.invulnerable = 1.2;
  player.vx = -player.facing * 250;
  player.vy = -350;
  shake = 12;

  if (player.health <= 0) {
    player.health = player.maxHealth;
    respawn();
    showMessage("Has regresado al checkpoint");
  }
}

function updateLevelEnemies(dt) {
  const surfaces = colliders();
  for (const e of levelEnemies) {
    if (!e.alive) continue;
    const steps = Math.max(1, Math.ceil(dt*120));
    for (let i=0;i<steps;i++) {
      const h = dt/steps;
      e.turnTimer = Math.max(0, e.turnTimer-h);
      // Knockback is a velocity, never a position teleport. Resolve with real collisions.
      if (e.hurtTimer > 0) {
        e.hurtTimer = Math.max(0,e.hurtTimer-h);
        e.mode = "hurt";
        e.vx = e.knockback;
        e.knockback *= Math.pow(.04,h);
      } else {
        const support = actorSupport(e,surfaces);
        const chase = sharedPlatform(e,player,surfaces);
        e.mode = chase ? "chase" : "patrol";
        const delta = player.x+player.width/2-e.x-e.width/2;
        if (chase) {
          if (Math.abs(delta)>3) e.direction = Math.sign(delta);
          e.vx = Math.abs(delta)>4 ? e.direction*90 : 0;
        } else {
          if (e.turnTimer<=0 && e.x < e.patrolMin && e.direction<0) e.direction=1;
          else if (e.turnTimer<=0 && e.x > e.patrolMax && e.direction>0) e.direction=-1;
          else if (e.turnTimer<=0 && ((e.direction>0 && e.x>=e.patrolMax-.5) ||
                   (e.direction<0 && e.x<=e.patrolMin+.5))) {
            e.direction *= -1; e.turnTimer=.18;
          }
          e.vx=e.direction*45;
        }
        // Don't deliberately walk off a ledge; patrol turns once, pursuit waits.
        if (support && e.vx) {
          const probe=e.x+e.width/2+Math.sign(e.vx)*(e.width/2+2);
          if (!supportAt(surfaces,probe,e.y+e.height)) {
            if (!chase && e.turnTimer<=0) { e.direction*=-1; e.turnTimer=.22; }
            e.vx=0;
          }
        }
      }
      const intended=e.vx;
      e.vy=Math.min(1056,e.vy+GRAVITY*h);
      moveAndCollide(e,h);
      if (intended && e.vx===0) {
        if (e.mode==="hurt") e.knockback=0;
        else if (e.mode==="patrol" && e.turnTimer<=0) { e.direction*=-1; e.turnTimer=.22; }
      }
    }
    if (e.y > WORLD_HEIGHT-96) { e.alive=false; continue; }
    if (rectsOverlap(player,e)) damagePlayer();
  }
}

function near(point, radius = 36) {
  return Math.abs(player.x + player.width/2 - point.x) <= radius &&
    Math.abs(player.y + player.height - point.y) <= radius;
}
function respawn() {
  sugaCast = null;
  player.x = player.checkpointX; player.y = player.checkpointY;
  player.vx = player.vy = player.dashTimer = 0;
  player.grounded = true; dashReady = true; dropTimer = 0;
  snapCamera();
}
function interactMap() {
  for (const cp of activeLevel.objects.checkpoint || []) {
    if (!near(cp) || !requirementsMet(cp.properties.requires)) continue;
    const first = !requirementsMet(cp.properties.grants);
    const changed = saveCheckpointId !== cp.id;
    saveCheckpointId = cp.id;
    player.checkpointX = cp.x - player.width/2; player.checkpointY = cp.y - player.height;
    if (first) {
      grantFlags(cp.properties.grants);
      if (cp.id === "cp_dash") showMessage("Orbe adquirido: dash con K o Shift", 4);
      else if (cp.id === "cp_suga") {
        openDialogue({name:"SUGA",portrait:"./src/assets/portraits/gata_portrait.png",portraitAlt:"Suga",theme:"cat",lines:["¿Todavía aquí, Copito?","Si quieres encontrar a Xamantha, sube por la escalera oriental."]});
      } else showMessage("Checkpoint activado");
    } else if (changed) showMessage("Checkpoint guardado");
    if (changed || first) saveGame();
  }
  for (const npc of activeLevel.objects.npcShop || []) {
    if (!near(npc) || !requirementsMet(npc.properties.requires) || requirementsMet(npc.properties.grants)) continue;
    grantFlags(npc.properties.grants);
    if (npc.id === "julian") openDialogue({name:"JULIÁN",portrait:"./src/assets/portraits/julian_excited.png",portraitAlt:"Julián",lines:["¡Copito! Te preparé esta mochila.","Toma el mapa de El Volador. Abre la mochila con I o con su icono. Pulsa M o toca el mapa plegable. Busca la rampa oeste."]});
    saveGame();
  }
  for (const pickup of activeLevel.objects.unlock || []) {
    if (!near(pickup) || !pickup.properties.grants || !requirementsMet(pickup.properties.requires) || requirementsMet(pickup.properties.grants)) continue;
    grantFlags(pickup.properties.grants); showMessage(pickup.id === "food" ? "Comida: derrota 5 enemigos y pulsa H" : "Habilidad adquirida", 4); saveGame();
  }
  for (const coin of activeLevel.objects.coin || []) {
    const id = currentArea+":"+coin.id;
    if (near(coin, 20) && !collectedCoins.has(id)) { collectedCoins.add(id); money += coin.properties.value || 1; }
  }
  for (const exit of activeLevel.objects.worldExit || []) {
    if (!near(exit,24) || !pressed.has("KeyE")) continue;
    if (!requirementsMet(exit.properties.requires)) { showMessage("Salida todavía bloqueada"); continue; }
    const target = exit.properties.targetArea;
    // No saltar a niveles con sistemas aún no implementados.
    showMessage("Salida a "+String(target).replaceAll("_"," ")+" · pendiente de integración", 4);
    saveGame();
  }
}

function updatePlayer(dt) {
  if (!activeLevel || loadingLevel) return;
  const left = keys.has("ArrowLeft") || keys.has("KeyA");
  const right = keys.has("ArrowRight") || keys.has("KeyD");
  const jump = ["ArrowUp","KeyW","KeyX","Space"].some(k=>pressed.has(k));
  const dash = ["KeyK","ShiftLeft","ShiftRight"].some(k=>pressed.has(k));
  const move = Number(right)-Number(left);
  if (move && player.dashTimer <= 0) player.facing = move;
  if (jump && player.grounded) { player.vy = -player.jumpSpeed; player.grounded = false; }
  if (pressed.has("ArrowDown") || pressed.has("KeyS")) {
    dropTimer = .24; player.grounded = false; player.vy = Math.max(player.vy,64);
  }
  if (dash && player.hasDash && dashReady) {
    player.dashTimer = .30; dashReady = false; player.grounded = false; player.vy = 0;
  }
  player.attackTimer = Math.max(0, player.attackTimer - dt);
  player.invulnerable = Math.max(0, player.invulnerable - dt);
  const steps = Math.max(1, Math.ceil(dt*120));
  for (let i=0;i<steps;i++) {
    const h=dt/steps;
    dropTimer=Math.max(0,dropTimer-h);
    const dashing = player.dashTimer > 0;
    player.vx = dashing ? player.facing*707.2 : move*player.speed;
    player.vy = dashing ? 0 : Math.min(1056,player.vy+GRAVITY*h);
    moveAndCollide(player,h);
    if (dashing) player.dashTimer = player.vx === 0 ? 0 : Math.max(0, player.dashTimer-h);
    if (player.grounded) { dashReady=true; player.dashTimer=0; }
  }
  player.x = Math.max(0,Math.min(WORLD_WIDTH-player.width,player.x));
  if (player.y + player.height >= WORLD_HEIGHT-96 || player.y < -player.height ||
      (activeLevel.objects.hazard||[]).some(h=>rectsOverlap(player,h))) { respawn(); return; }
  if (pressed.has("KeyJ")) playerAttack();
  interactMap();
  if (!activeDialogue) {
    if (pressed.has("KeyH")) consumeFood();
    if (pressed.has("KeyF")) summonSuga();
  }
}

function update(dt) {
  if (paused || introActive || activeDialogue || loadingLevel || !activeLevel) {
    syncQuickActions();
    pressed.clear();
    return;
  }
  updatePlayer(dt);
  copitoAnimator.update(player, dt);

  if (!activeDialogue) { updateLevelEnemies(dt); updateSupport(dt); }
  syncQuickActions();

  const targetCameraX = player.x - CAM_W * 0.42;
  camera.x += (targetCameraX - camera.x) * Math.min(1, dt * 5);
  camera.x = Math.max(0, Math.min(WORLD_WIDTH - CAM_W, camera.x));
  const targetCameraY = player.y - CAM_H * 0.55;
  camera.y += (targetCameraY - camera.y) * Math.min(1, dt * 5);
  camera.y = Math.max(0, Math.min(WORLD_HEIGHT - CAM_H, camera.y));

  messageTimer = Math.max(0, messageTimer - dt);
  shake = Math.max(0, shake - dt * 30);
  pressed.clear();
}

function drawWorld() {
  ctx.fillStyle = "#17212b";
  ctx.fillRect(0,0,VIEW_WIDTH,VIEW_HEIGHT);
  if (!activeLevel || loadingLevel) {
    if (!titleScreenActive) {
      ctx.fillStyle="#fff";ctx.font="18px system-ui";ctx.textAlign="center";
      ctx.fillText(levelLoadError ? "Error al cargar: "+levelLoadError : "Cargando Ágora…",VIEW_WIDTH/2,VIEW_HEIGHT/2);
      ctx.textAlign="left";
    }
    return;
  }
  ctx.save();
  ctx.scale(ZOOM,ZOOM);
  ctx.translate(-Math.round(camera.x),-Math.round(camera.y));
  const tileImage = levelTileImages[currentArea];
  const ts = activeLevel.map.tilesets[0], tile = activeLevel.tileSize;
  for (const layer of activeLevel.tileLayers) {
    const x0=Math.max(0,Math.floor(camera.x/tile)), x1=Math.min(layer.width,Math.ceil((camera.x+CAM_W)/tile)+1);
    const y0=Math.max(0,Math.floor(camera.y/tile)), y1=Math.min(layer.height,Math.ceil((camera.y+CAM_H)/tile)+1);
    for(let row=y0;row<y1;row++) for(let col=x0;col<x1;col++) {
      const gid=layer.data[row*layer.width+col]; if(!gid) continue;
      const n=gid-ts.firstgid;
      ctx.drawImage(tileImage,(n%ts.columns)*tile,Math.floor(n/ts.columns)*tile,tile,tile,col*tile,row*tile,tile,tile);
    }
  }
  // A gate is an object: opening it never erases the solid/decor layers.
  for(const gate of activeLevel.objects.abilityGate||[]) {
    if(isGateOpen(gate)) continue;
    ctx.fillStyle="#394453";ctx.fillRect(gate.x,gate.y,gate.width,gate.height);
    ctx.fillStyle=gate.id==="gate_dash"?"#b68bff":"#c9a55d";
    if(gate.height>gate.width) {
      for(let y=gate.y;y<gate.y+gate.height;y+=24)ctx.fillRect(gate.x+4,y,gate.width-8,4);
    } else {
      for(let x=gate.x;x<gate.x+gate.width;x+=24)ctx.fillRect(x,gate.y+4,4,gate.height-8);
    }
  }
  drawMapObjects();drawLevelEnemies();drawPlayer();drawSuga();
  ctx.restore();
}
function drawMapObjects() {
  const label=(x,y,t)=>{ctx.font="bold 10px system-ui";ctx.textAlign="center";ctx.lineWidth=3;ctx.strokeStyle="#15202b";ctx.strokeText(t,x,y);ctx.fillStyle="#fff6e3";ctx.fillText(t,x,y);ctx.textAlign="left";};
  for(const cp of activeLevel.objects.checkpoint||[]) {
    const on=saveCheckpointId===cp.id || (cp.properties.grants && requirementsMet(cp.properties.grants));
    ctx.fillStyle="#424c5d";ctx.fillRect(cp.x-12,cp.y-22,24,22);
    ctx.fillStyle=on?"#6cdbb1":"#b7a4d4";ctx.fillRect(cp.x-8,cp.y-20,16,5);
    if(cp.id==="cp_dash"&&!player.hasDash) {
      const y=cp.y-32+Math.sin(performance.now()/180)*2;
      ctx.fillStyle="#7855bd";ctx.fillRect(cp.x-7,y-7,14,14);
      ctx.fillStyle="#dfcaff";ctx.fillRect(cp.x-5,y-5,10,10);
      ctx.fillStyle="#fff";ctx.fillRect(cp.x-4,y-4,4,4);
    }
    label(cp.x,cp.y-43,cp.id==="cp_dash"?"ORBE · DASH":cp.id==="cp_suga"?"SUGA":"CHECKPOINT");
  }
  for(const npc of activeLevel.objects.npcShop||[]) {
    if(spriteJulian.complete && spriteJulian.naturalWidth)ctx.drawImage(spriteJulian,npc.x-13,npc.y-50,26,50);
    label(npc.x,npc.y-55,"Julián");
  }
  for(const o of activeLevel.objects.unlock||[]) {
    if(requirementsMet(o.properties.grants))continue;
    ctx.fillStyle="#bd8150";ctx.fillRect(o.x-9,o.y-15,18,15);ctx.fillStyle="#f2d2a0";ctx.fillRect(o.x-7,o.y-13,14,4);
    label(o.x,o.y-22,o.id==="food"?"COMIDA":"OBJETO");
  }
  for(const o of activeLevel.objects.coin||[]) {
    if(collectedCoins.has(currentArea+":"+o.id))continue;
    ctx.fillStyle="#bb8434";ctx.fillRect(o.x-4,o.y-8,8,10);ctx.fillStyle="#f5d278";ctx.fillRect(o.x-2,o.y-7,4,7);
  }
  for(const o of activeLevel.objects.worldExit||[]) {
    ctx.fillStyle="#374e50";ctx.fillRect(o.x-13,o.y-32,26,32);
    label(o.x,o.y-38,requirementsMet(o.properties.requires)?"E · "+o.properties.targetArea:"BLOQUEADO");
  }
}

function drawPlayer() {
  ctx.save();
  ctx.translate(player.x + player.width / 2, player.y);
  ctx.scale(player.facing, 1);
  ctx.globalAlpha = player.invulnerable > 0 && Math.floor(player.invulnerable * 12) % 2 ? 0.35 : 1;

  if (!copitoAnimator.draw(ctx, player)) {
    ctx.fillStyle = "#f6f8ff";
    ctx.beginPath();
    ctx.roundRect(-player.width / 2, 0, player.width, player.height, 10);
    ctx.fill();
  }

  if (progression.backpack && backpackOverlay.complete && backpackOverlay.naturalWidth) {
    ctx.drawImage(backpackOverlay, -15, 4, 15, 15);
  }
  if (player.attackTimer > 0) {
    ctx.strokeStyle = "#dbe5ff";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(8, 13, 18, -1.1, 1.1);
    ctx.stroke();
  }

  ctx.restore();
}

function drawSuga() {
  if (!sugaCast) return;
  const cast=sugaCast, heal=cast.type==="heal", image=heal?sugaHealSprite:sugaAttackSprite;
  let frame;
  if (heal) {
    frame=Math.min(3,Math.floor(cast.time/.36));
  } else if (cast.time<.24) {
    frame=Math.floor(cast.time/.12);
  } else {
    frame=2;
  }
  const count=heal?4:3;
  if (!image.complete || image.naturalWidth!==96*count) return;
  ctx.save();
  ctx.translate(cast.x,cast.feet);
  ctx.scale(-cast.direction,1); // Suga's sheet faces left.
  ctx.drawImage(image,frame*96,0,96,80,-24,-36,48,40);
  ctx.restore();
}

function drawLevelEnemies() {
  for (const currentEnemy of levelEnemies) {
    if (!currentEnemy.alive) continue;
    const husky = !robotSprites[currentEnemy.kind];
    const hurt = husky && currentEnemy.hurtTimer>0 && huskyHurtSprite.complete && huskyHurtSprite.naturalWidth===288;
    const image = hurt ? huskyHurtSprite : robotSprites[currentEnemy.kind] || spriteHusky;
    if (image.complete && image.naturalWidth && image.naturalHeight) {
      const h = currentEnemy.height;
      const w = h * (image.naturalWidth / image.naturalHeight);
      ctx.save();
      ctx.translate(currentEnemy.x + currentEnemy.width / 2, currentEnemy.y + currentEnemy.height);
      ctx.scale(currentEnemy.direction, 1);
      ctx.imageSmoothingEnabled = false;
      if (hurt) {
        const frame=Math.min(2,Math.floor((.48-currentEnemy.hurtTimer)/.16));
        ctx.drawImage(image,frame*96,0,96,80,-22,-33,44,37);
      } else {
        if (currentEnemy.hurtTimer>0) ctx.globalAlpha=.65;
        ctx.drawImage(image, -w / 2, -h, w, h);
      }
      ctx.restore();
    } else {
      ctx.fillStyle = "#ea6178";
      ctx.fillRect(currentEnemy.x, currentEnemy.y, currentEnemy.width, currentEnemy.height);
    }
  }
}

function drawHud() {
  ctx.fillStyle = "rgba(8, 10, 18, 0.78)";
  ctx.fillRect(22, 20, 230, 66);
  ctx.fillStyle = "#eaf0ff";
  ctx.font = "700 14px system-ui";
  ctx.fillText("COPITO", 38, 42);

  for (let i = 0; i < player.maxHealth; i += 1) {
    ctx.fillStyle = i < player.health ? "#f06b82" : "#454c67";
    ctx.fillRect(38 + i * 25, 54, 18, 18);
  }

  ctx.fillStyle = "#8ea2ff";
  ctx.font = "600 13px system-ui";
  ctx.fillText(player.hasDash ? "HABILIDAD: DASH" : "HABILIDAD: ---", 140, 42);
  ctx.fillStyle = "#bac5e8";
  ctx.fillText(player.hasDash ? "ORBE CONSEGUIDO" : "BUSCA EL ORBE", 140, 63);
  ctx.fillText("Monedas: "+money, 38, 100);

  if (messageTimer > 0) {
    const width = Math.max(230, ctx.measureText(message).width + 48);
    ctx.fillStyle = "rgba(15, 18, 32, 0.92)";
    ctx.fillRect(VIEW_WIDTH / 2 - width / 2, 68, width, 45);
    ctx.fillStyle = "#fff";
    ctx.font = "700 16px system-ui";
    ctx.textAlign = "center";
    ctx.fillText(message, VIEW_WIDTH / 2, 96);
    ctx.textAlign = "left";
  }

  if (paused && activeLevel) {
    ctx.fillStyle = "rgba(4, 5, 9, 0.72)";
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  }
}

function render() {
  drawWorld();
  drawHud();
}

function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.033);
  lastTime = now;
  update(dt);
  render();
  requestAnimationFrame(loop);
}

function syncQuickActions() {
  const available = !!activeLevel && !loadingLevel && !locked && !titleScreenActive &&
    !activeDialogue && gameMenu.hidden && inventoryBox.hidden && worldMapBox.hidden;
  quickActions.hidden = !available || !(progression.backpack || progression.food || progression.suga);
  inventoryButton.hidden = !progression.backpack;
  quickMap.hidden = !progression.world_map;
  quickFood.hidden = !progression.food;
  quickSuga.hidden = !progression.suga;
  foodStatus.textContent = foodKills===FOOD_KILLS ? "Lista" : foodKills+"/"+FOOD_KILLS;
  sugaStatus.textContent = nearHealingCheckpoint() ? "Curar" : sugaCooldown>0 ? Math.ceil(sugaCooldown)+"s" : "Lista";
  inventoryFoodButton.hidden = !progression.food;
  inventoryFoodStatus.textContent = foodStatus.textContent;
  inventoryMoney.textContent = String(money);
  inventoryMapButton.hidden = !progression.world_map;
}
function openInventory() {
  if (locked || titleScreenActive || activeDialogue || !activeLevel || loadingLevel) return;
  if (!progression.backpack) { showMessage("Encuentra a Julián para obtener la mochila"); return; }
  gameMenu.hidden=true; worldMapBox.hidden=true; inventoryBox.hidden=false; paused=true;
  keys.clear(); pressed.clear(); syncQuickActions(); closeInventoryButton.focus();
}
function closeInventory() {
  inventoryBox.hidden=true; paused=false; keys.clear(); pressed.clear(); lastTime=performance.now();
  syncQuickActions();
}
function useQuickAction(action) {
  if (locked || titleScreenActive || activeDialogue || paused || !activeLevel || loadingLevel) return;
  action(); syncQuickActions();
}

function togglePause() {
  if (locked || titleScreenActive) return;
  setMenuOpen(gameMenu.hidden);
}

function setMenuOpen(open) {
  if (locked) return;
  if (open && activeDialogue) closeDialogue();
  if (open && !worldMapBox.hidden) closeWorldMap();
  if (open && !inventoryBox.hidden) closeInventory();
  gameMenu.hidden = !open;
  paused = open;
  pauseButton.textContent = open ? "Cerrar Menu" : "Menu";
  if (!open) saveStatus.textContent = "";
  pressed.clear();
}

function openDialogue(config) {
  if (locked || titleScreenActive || activeDialogue) return;
  activeDialogue = config;
  dialogueLineIndex = 0;
  dialogueName.textContent = config.name;
  dialoguePortrait.src = config.portrait;
  dialoguePortrait.alt = config.portraitAlt;
  dialogueBox.classList.toggle("cat-dialogue", config.theme === "cat");
  dialogueBox.hidden = false;
  dialogueText.textContent = config.lines[dialogueLineIndex];
  dialogueButton.textContent = config.lines.length > 1 ? "Continuar" : "Cerrar";
  paused = true;
  keys.clear();
  pressed.clear();
  dialogueButton.focus();
}

function advanceDialogue() {
  if (!activeDialogue) return;
  if (dialogueLineIndex < activeDialogue.lines.length - 1) {
    dialogueLineIndex += 1;
    dialogueText.textContent = activeDialogue.lines[dialogueLineIndex];
    dialogueButton.textContent =
      dialogueLineIndex === activeDialogue.lines.length - 1 ? "Cerrar" : "Continuar";
    return;
  }
  closeDialogue();
}

function closeDialogue() {
  if (!activeDialogue) return;
  const onClose = activeDialogue.onClose;
  activeDialogue = null;
  dialogueLineIndex = 0;
  dialogueBox.hidden = true;
  dialogueBox.classList.remove("cat-dialogue");
  introActive = false;
  paused = false;
  keys.clear();
  pressed.clear();
  lastTime = performance.now();
  if (onClose) onClose();
}

function openWorldMap() {
  if (locked || titleScreenActive || activeDialogue) return;
  if (!progression.world_map && !progression.map_gadget) {
    showMessage("Aún no tienes el mapa de El Volador", 2.5);
    return;
  }
  gameMenu.hidden = true;
  inventoryBox.hidden = true;
  worldMapBox.hidden = false;
  paused = true;
  keys.clear();
  pressed.clear();
  const discovered = [currentArea, "agora"].filter(
    (area, index, areas) => areas.indexOf(area) === index,
  );
  worldMapStatus.textContent =
    `Zona actual: ${currentArea.replaceAll("_", " ")} · Descubiertas: ${discovered.join(", ")}`;
  closeWorldMapButton.focus();
}

function closeWorldMap() {
  worldMapBox.hidden = true;
  paused = false;
  keys.clear();
  pressed.clear();
  lastTime = performance.now();
}

window.addEventListener("keydown", (event) => {
  if (titleScreenActive || locked) return;
  if (event.code === "Escape" && !activeDialogue) {
    if (!inventoryBox.hidden) { closeInventory(); return; }
    if (!worldMapBox.hidden) { closeWorldMap(); return; }
  }
  if (event.code === "KeyI" && !event.repeat && !activeDialogue) {
    event.preventDefault();
    if (inventoryBox.hidden) openInventory(); else closeInventory();
    return;
  }
  if (event.code === "KeyM" && !event.repeat && !activeDialogue) {
    if (worldMapBox.hidden) openWorldMap();
    else closeWorldMap();
    return;
  }
  if (activeDialogue) {
    if (
      !event.repeat &&
      (event.code === "Enter" || event.code === "KeyE" || event.code === "KeyJ")
    ) {
      event.preventDefault();
      advanceDialogue();
    }
    return;
  }
  if (locked || !inventoryBox.hidden || !worldMapBox.hidden) return;
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space"].includes(event.code)) {
    event.preventDefault();
  }
  if (!keys.has(event.code)) pressed.add(event.code);
  keys.add(event.code);
  if (event.code === "KeyP" || event.code === "Escape") togglePause();
});

window.addEventListener("keyup", (event) => {
  keys.delete(event.code);
});

window.addEventListener("blur", () => {
  keys.clear();
  pressed.clear();
});

pauseButton.addEventListener("click", togglePause);
continueButton.addEventListener("click", () => setMenuOpen(false));
openWorldMapButton.addEventListener("click", openWorldMap);
closeWorldMapButton.addEventListener("click", closeWorldMap);
inventoryButton.addEventListener("click", openInventory);
closeInventoryButton.addEventListener("click", closeInventory);
inventoryMapButton.addEventListener("click", openWorldMap);
quickMap.addEventListener("click", openWorldMap);
quickFood.addEventListener("click", ()=>useQuickAction(consumeFood));
quickSuga.addEventListener("click", ()=>useQuickAction(summonSuga));
inventoryFoodButton.addEventListener("click", ()=>{closeInventory();useQuickAction(consumeFood);});

dialogueButton.addEventListener("click", advanceDialogue);

saveButton.addEventListener("click", () => {
  saveGame();
  saveStatus.textContent = "Partida guardada";
});

fullscreenButton.addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
      fullscreenButton.textContent = "Salir de pantalla completa";
    } else {
      await document.exitFullscreen();
      fullscreenButton.textContent = "Pantalla completa";
    }
  } catch {
    saveStatus.textContent = "No se pudo cambiar la pantalla completa";
  }
});

document.addEventListener("fullscreenchange", () => {
  fullscreenButton.textContent = document.fullscreenElement
    ? "Salir de pantalla completa"
    : "Pantalla completa";
});

soundVolume.addEventListener("input", () => {
  saveStatus.textContent = `Sonido: ${soundVolume.value}%`;
});

resetButton.addEventListener("click", () => {
  localStorage.removeItem(SAVE_KEY);
  location.reload();
});

document.querySelectorAll("[data-key]").forEach((button) => {
  const code = button.dataset.key;
  const release = () => {
    keys.delete(code);
    button.classList.remove("active");
  };

  button.addEventListener("pointerdown", (event) => {
    if (activeDialogue) return;
    if (locked) return;
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    if (!keys.has(code)) pressed.add(code);
    keys.add(code);
    button.classList.add("active");
  });
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
});

function resetCurrentGame() {
  player.x = 96;
  player.y = 344;
  player.vx = 0;
  player.vy = 0;
  player.health = player.maxHealth;
  player.invulnerable = 0;
  player.attackTimer = 0;
  player.dashTimer = 0;
  player.dashCooldown = 0;
  player.hasDash = false;
  player.checkpointX = 96;
  player.checkpointY = 344;
  camera.x = 0;
  shake = 0;
  pressed.clear();
  keys.clear();
  currentArea = "agora";
  saveCheckpointId = null; money = 0; collectedCoins.clear();
  foodKills=0; sugaCooldown=0; sugaCast=null; inventoryBox.hidden=true; worldMapBox.hidden=true;
  levelEnemies = []; activeLevel = null;
  Object.keys(progression).forEach((key) => {
    progression[key] = false;
  });
}

function startTitleScreen() {
  titleScreen.hidden = false;
  titleScreenActive = true;
  paused = true;
  pauseButton.disabled = locked;
  const hasSave = Boolean(localStorage.getItem(SAVE_KEY));
  continueGameButton.disabled = !hasSave;
  continueGameButton.textContent = hasSave
    ? "Jugar partida anterior"
    : "No hay partida anterior";
}

function enterGame(fromSave) {
  titleScreen.hidden = true;
  titleScreenActive = false;
  paused = false;
  introActive = !fromSave;
  pauseButton.disabled = false;
  if (fromSave) {
    showMessage("Partida cargada", 2.5);
  } else {
    openDialogue({
      name: "XAMANTHA",
      portrait: "./src/assets/portraits/xamantha_portrait.png",
      portraitAlt: "Retrato de Xamantha",
      lines: [
        "Copito, necesito tu ayuda.",
        "Explora el campus y encuentra el orbe perdido. Con él podrás desbloquear el dash.",
      ],
    });
  }
  switchLevel(currentArea, null, fromSave);
}

newGameButton.addEventListener("click", () => {
  localStorage.removeItem(SAVE_KEY);
  resetCurrentGame();
  enterGame(false);
});

continueGameButton.addEventListener("click", () => {
  if (!localStorage.getItem(SAVE_KEY)) return;
  enterGame(true);
});

titleFullscreenButton.addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  } catch {
    titleFullscreenButton.textContent = "No disponible";
  }
});

titleSoundVolume.addEventListener("input", () => {
  soundVolume.value = titleSoundVolume.value;
});

soundVolume.addEventListener("input", () => {
  titleSoundVolume.value = soundVolume.value;
});

titleResetButton.addEventListener("click", () => {
  localStorage.removeItem(SAVE_KEY);
  resetCurrentGame();
  startTitleScreen();
});

loadSave();
introActive = true;
updateUnlockScreen();
startTitleScreen();
window.setInterval(updateUnlockScreen, 1000);
requestAnimationFrame(loop);

// Diagnostic interface is opt-in; not available during normal gameplay.
if (DEV_UNLOCK && new URLSearchParams(location.search).get("debugLevel")==="1") {
  window.__copitoDebug = {
    state:()=>({player:{...player},area:currentArea,progression:{...progression},checkpoint:saveCheckpointId,loadingLevel,levelLoadError,paused,money,camera:{...camera},foodKills,sugaCooldown,cast:sugaCast?.type||null,enemies:levelEnemies.map(e=>({...e}))}),
    tick(dt=1/120){updateLevelEnemies(dt);updateSupport(dt);syncQuickActions();},
    hurtPlayer(hp){player.health=hp;},
    hitEnemy(id){const e=levelEnemies.find(e=>e.id===id);if(!e)throw Error(id);hurtEnemy(e,1,player.facing);},
    sync(){syncQuickActions();},
    go(id){const points=Object.values(activeLevel.objects).flat();const o=points.find(o=>o.id===id);if(!o)throw Error(id);placeAt(o);snapCamera();},
    step(input,dt=1/120){keys.clear();pressed.clear();for(const k of input){keys.add(k);pressed.add(k);}updatePlayer(dt);},
    pos(x,y){placeAt({x,y});snapCamera();}
  };
}
