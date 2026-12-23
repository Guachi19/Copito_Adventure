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
const spriteXamantha = new Image();
spriteXamantha.src = new URL("./assets/sprites/xamantha_idle.png", import.meta.url).href;
const spriteJulian = new Image();
spriteJulian.src = new URL("./assets/sprites/julian_idle.png", import.meta.url).href;
const spriteGata = new Image();
spriteGata.src = new URL("./assets/sprites/gata_idle.png", import.meta.url).href;
const spriteHusky = new Image();
spriteHusky.src = new URL("./assets/sprites/husky_idle.png", import.meta.url).href;

const copitoAnimator = createCopitoAnimator({ idleImage: spriteCopito });

ctx.imageSmoothingEnabled = false;

const UNLOCK_DATE = new Date(2026, 11, 24, 0, 0, 0);
const DEV_UNLOCK = new URLSearchParams(window.location.search).get("unlock") === "1";
const DEBUG_SPRITES = new URLSearchParams(window.location.search).get("debugSprites") === "1";

const VIEW_WIDTH = canvas.width;
const VIEW_HEIGHT = canvas.height;
let WORLD_WIDTH = 3200;
let WORLD_HEIGHT = 900;
const GRAVITY = 1800;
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
  width: 69,
  height: 48,
  vx: 0,
  vy: 0,
  speed: 260,
  jumpSpeed: 820,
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

const platforms = [
  { x: 0, y: 500, width: 620, height: 400 },
  { x: 760, y: 500, width: 610, height: 400 },
  { x: 1490, y: 500, width: 530, height: 400 },
  { x: 2150, y: 500, width: 1050, height: 400 },
  { x: 430, y: 390, width: 170, height: 24 },
  { x: 920, y: 385, width: 180, height: 24 },
  { x: 1260, y: 320, width: 130, height: 24 },
  { x: 1580, y: 390, width: 140, height: 24 },
  { x: 1780, y: 310, width: 150, height: 24 },
  { x: 2250, y: 390, width: 170, height: 24 },
  { x: 2550, y: 330, width: 180, height: 24 },
];

const walls = [
  { x: 2010, y: 300, width: 34, height: 200, gate: true },
];

const enemy = {
  x: 1030,
  y: 452,
  width: 42,
  height: 48,
  vx: 74,
  health: 3,
  alive: true,
  direction: 1,
  patrolMin: 850,
  patrolMax: 1260,
};

const orb = {
  x: 1330,
  y: 270,
  width: 26,
  height: 26,
  collected: false,
};

const checkpoint = {
  x: 2340,
  y: 454,
  width: 26,
  height: 46,
  active: false,
};

const xamanthaNpc = {
  x: 560,
  y: 348,
  width: 64,
  height: 152,
};

const camera = { x: 0, y: 0 };
let activeLevel = null;
let currentArea = "agora";
let levelLoadError = "";
let levelEnemies = [];
const levelTileImages = {};
const progression = {
  hasDash: false,
  suga: false,
  world_map: true,
  map_gadget: true,
  backpack: true,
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
  catHintSeen: false,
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
let catHintSeen = false;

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
    if (gameMenu.hidden && !titleScreenActive && !activeDialogue) paused = false;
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
    orb.collected = Boolean(save.orbCollected);
    checkpoint.active = Boolean(save.checkpointActive);
    enemy.alive = save.enemyAlive !== false;
    catHintSeen = Boolean(save.catHintSeen);
    currentArea = LEVEL_PATHS[save.area] ? save.area : "agora";
    progression.hasDash = player.hasDash;
    if (save.progression) {
      Object.assign(progression, save.progression);
      player.hasDash = Boolean(save.hasDash || progression.hasDash);
      progression.hasDash = player.hasDash;
    }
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
      orbCollected: orb.collected,
      checkpointActive: checkpoint.active,
      enemyAlive: enemy.alive,
      catHintSeen,
      area: currentArea,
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

function isGateOpen(gate) {
  const requirement = gate.properties.requires;
  if (!requirement) return true;
  if (gate.id === "gate_dash") return true;
  if (requirement === "dash") return player.hasDash || progression.hasDash;
  if (requirement === "world_map") return progression.world_map;
  return Boolean(progression[requirement]);
}

function isOpenGateTile(column, row) {
  if (!activeLevel) return false;
  const tile = {
    x: column * activeLevel.tileSize,
    y: row * activeLevel.tileSize,
    width: activeLevel.tileSize,
    height: activeLevel.tileSize,
  };
  return (activeLevel.objects.abilityGate || []).some((gate) => {
    if (!isGateOpen(gate)) return false;
    return rectsOverlap(tile, {
      x: gate.x,
      y: gate.y,
      width: gate.width,
      height: gate.height,
    });
  });
}

async function switchLevel(area, spawnId = null, preserveCheckpoint = false) {
  if (!LEVEL_PATHS[area]) return false;
  levelLoadError = "";
  try {
    activeLevel = await loadTiledMap(LEVEL_PATHS[area]);
  } catch (error) {
    levelLoadError = error.message;
    activeLevel = null;
    return false;
  }

  currentArea = area;
  if (!levelTileImages[area]) {
    const image = new Image();
    const fileName = `${area}_tiles.png`;
    image.src = new URL(`./assets/maps/${area}/${fileName}`, import.meta.url).href;
    levelTileImages[area] = image;
  }
  if (area === "agora") {
    progression.world_map = true;
    progression.map_gadget = true;
    progression.backpack = true;
  }
  levelEnemies = (activeLevel.objects.enemy || []).map((item) => ({
    x: item.x,
    y: item.y - 48,
    width: 42,
    height: 48,
    vx: 74,
    health: 3,
    alive: true,
    direction: 1,
    patrolMin: item.x - 96,
    patrolMax: item.x + 96,
  }));
  WORLD_WIDTH = activeLevel.width;
  WORLD_HEIGHT = activeLevel.height;
  const spawns = activeLevel.objects.spawn || [];
  const spawn = spawns.find((item) => item.id === spawnId) || spawns[0];
  if (spawn) {
    player.x = spawn.x;
    player.y = spawn.y - player.height;
  }
  if (!preserveCheckpoint) {
    player.checkpointX = player.x;
    player.checkpointY = player.y;
  }
  camera.x = 0;
  camera.y = 0;
  pressed.clear();
  keys.clear();
  return true;
}

function colliders() {
  if (activeLevel) {
    const openGateAreas = (activeLevel.objects.abilityGate || [])
      .filter((gate) => {
        return isGateOpen(gate);
      })
      .map((gate) => gate);

    const solid = activeLevel.solid.filter((collider) =>
      !openGateAreas.some((gate) =>
        rectsOverlap(collider, {
          x: gate.x,
          y: gate.y,
          width: gate.width,
          height: gate.height,
        }),
      ),
    );
    return walls
      .filter((wall) => !wall.gate || !player.hasDash)
      .concat(solid, activeLevel.oneway);
  }
  return walls.filter((wall) => !wall.gate || !player.hasDash).concat(platforms);
}

function moveAndCollide(entity, dt) {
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
      entity.vy <= 0 ||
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

function playerAttack() {
  if (player.attackTimer > 0) return;
  player.attackTimer = 0.24;
  const hitbox = {
    x: player.facing > 0 ? player.x + player.width : player.x - 42,
    y: player.y + 8,
    width: 42,
    height: 34,
  };

  if (enemy.alive && rectsOverlap(hitbox, enemy)) {
    enemy.health -= 1;
    enemy.x += player.facing * 18;
    enemy.vx = player.facing * 130;
    shake = 7;
    if (enemy.health <= 0) {
      enemy.alive = false;
      showMessage("Enemigo derrotado");
    }
  }

  for (const currentEnemy of levelEnemies) {
    if (!currentEnemy.alive || !rectsOverlap(hitbox, currentEnemy)) continue;
    currentEnemy.health -= 1;
    currentEnemy.x += player.facing * 18;
    currentEnemy.vx = player.facing * 130;
    if (currentEnemy.health <= 0) {
      currentEnemy.alive = false;
      showMessage("Enemigo derrotado");
    }
  }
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
    player.x = player.checkpointX;
    player.y = player.checkpointY;
    player.vx = 0;
    player.vy = 0;
    showMessage("Has regresado al checkpoint");
  }
}

function updateEnemy(dt) {
  if (!enemy.alive) return;
  enemy.x += enemy.vx * dt;
  if (enemy.x <= enemy.patrolMin || enemy.x >= enemy.patrolMax) {
    enemy.direction *= -1;
    enemy.vx = enemy.direction * 74;
  }
  enemy.y = 452;
  if (rectsOverlap(player, enemy)) damagePlayer();
}

function updateLevelEnemies(dt) {
  for (const currentEnemy of levelEnemies) {
    if (!currentEnemy.alive) continue;
    currentEnemy.x += currentEnemy.vx * dt;
    if (currentEnemy.x <= currentEnemy.patrolMin || currentEnemy.x >= currentEnemy.patrolMax) {
      currentEnemy.direction *= -1;
      currentEnemy.vx = currentEnemy.direction * 74;
    }
    if (rectsOverlap(player, currentEnemy)) damagePlayer();
  }
}

function updatePlayer(dt) {
  const left = keys.has("ArrowLeft") || keys.has("KeyA");
  const right = keys.has("ArrowRight") || keys.has("KeyD");
  const jump = pressed.has("ArrowUp") || pressed.has("KeyW") || pressed.has("KeyX") || pressed.has("Space");
  const dash = pressed.has("KeyK");

  if (left) {
    player.vx = -player.speed;
    player.facing = -1;
  } else if (right) {
    player.vx = player.speed;
    player.facing = 1;
  } else {
    player.vx *= Math.pow(0.001, dt);
  }

  if (jump && player.grounded) {
    player.vy = -player.jumpSpeed;
    player.grounded = false;
  }

  if (dash && player.hasDash && player.dashCooldown <= 0) {
    player.dashTimer = 0.16;
    player.dashCooldown = 0.55;
    player.vx = player.facing * 760;
  }

  if (player.dashTimer > 0) {
    player.dashTimer -= dt;
    player.vx = player.facing * 760;
    player.vy = 0;
  } else {
    player.vy += GRAVITY * dt;
  }

  player.attackTimer = Math.max(0, player.attackTimer - dt);
  player.invulnerable = Math.max(0, player.invulnerable - dt);
  player.dashCooldown = Math.max(0, player.dashCooldown - dt);

  moveAndCollide(player, dt);
  if (currentArea === "bloque_21") {
    player.x = ((player.x % WORLD_WIDTH) + WORLD_WIDTH) % WORLD_WIDTH;
  } else {
    player.x = Math.max(0, Math.min(WORLD_WIDTH - player.width, player.x));
  }

  if (player.y > WORLD_HEIGHT) {
    damagePlayer();
    player.x = player.checkpointX;
    player.y = player.checkpointY;
    player.vy = 0;
  }

  if (pressed.has("KeyJ")) playerAttack();

  if (!orb.collected && rectsOverlap(player, orb)) {
    orb.collected = true;
    player.hasDash = true;
    showMessage("Dash desbloqueado: pulsa K");
  }

  if (rectsOverlap(player, checkpoint)) {
    checkpoint.active = true;
    player.checkpointX = checkpoint.x;
    player.checkpointY = checkpoint.y;
    if (!catHintSeen && !activeDialogue) {
      openDialogue({
        name: "GATITA",
        portrait: "./src/assets/portraits/gata_portrait.png",
        portraitAlt: "Retrato de la gatita",
        theme: "cat",
        lines: [
          "¿Y tú qué haces todavía aquí, Copito?",
          "Si quieres encontrar a Xamantha, tendrás que investigar más allá de este lugar.",
          "Y no creas que te estoy ayudando porque me caigas bien... ¡anda, ve!",
        ],
        onClose: () => {
          catHintSeen = true;
          saveGame();
        },
      });
    }
  }

  if (activeLevel) {
    for (const cp of activeLevel.objects.checkpoint || []) {
      const hitbox = { x: cp.x - 16, y: cp.y - cp.height - 48, width: 32, height: 48 };
      if (!rectsOverlap(player, hitbox)) continue;
      player.checkpointX = cp.x;
      player.checkpointY = cp.y - player.height;
      const grants = String(cp.properties.grants || "").split(",");
      for (const grant of grants) {
        if (grant) {
          progression[grant] = true;
        }
      }
      player.hasDash = Boolean(progression.hasDash);
      if (cp.properties.save) saveGame();
    }

    for (const pickup of activeLevel.objects.unlock || []) {
      if (!pickup.properties.grants) continue;
      const hitbox = { x: pickup.x - 16, y: pickup.y - 48, width: 32, height: 48 };
      if (!rectsOverlap(player, hitbox)) continue;
      const grant = String(pickup.properties.grants);
      if (!progression[grant]) {
        progression[grant] = true;
        player.hasDash = Boolean(progression.hasDash);
        showMessage(`${grant.replaceAll("_", " ")} adquirido`);
        saveGame();
      }
    }

    for (const exit of activeLevel.objects.worldExit || []) {
      const hitbox = { x: exit.x - 24, y: exit.y - 64, width: 48, height: 64 };
      if (!rectsOverlap(player, hitbox)) continue;
      const requirement = exit.properties.requires;
      if (requirement && !progression[requirement]) {
        showMessage(`Se requiere ${requirement}`, 2);
        continue;
      }
      const target = exit.properties.targetArea;
      if (!LEVEL_PATHS[target]) {
        openDialogue({
          name: "BLOQUE 19",
          portrait: "./src/assets/portraits/xamantha_portrait.png",
          portraitAlt: "Xamantha",
          lines: [
            "El Bloque 19 aún no tiene nivel jugable.",
            "Tu progreso y el permiso permanecen guardados.",
          ],
        });
        continue;
      }
      saveGame();
      switchLevel(target);
      break;
    }
  }
}

function update(dt) {
  if (paused || introActive || activeDialogue) {
    pressed.clear();
    return;
  }
  updatePlayer(dt);
  copitoAnimator.update(player, dt);
  updateEnemy(dt);
  updateLevelEnemies(dt);

  const targetCameraX = player.x - VIEW_WIDTH * 0.42;
  camera.x += (targetCameraX - camera.x) * Math.min(1, dt * 5);
  camera.x = Math.max(0, Math.min(WORLD_WIDTH - VIEW_WIDTH, camera.x));
  const targetCameraY = player.y - VIEW_HEIGHT * 0.55;
  camera.y += (targetCameraY - camera.y) * Math.min(1, dt * 5);
  camera.y = Math.max(0, Math.min(WORLD_HEIGHT - VIEW_HEIGHT, camera.y));

  messageTimer = Math.max(0, messageTimer - dt);
  shake = Math.max(0, shake - dt * 30);
  pressed.clear();
}

function drawWorld() {
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  gradient.addColorStop(0, "#10152a");
  gradient.addColorStop(1, "#090b12");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  const parallax = camera.x * 0.18;
  ctx.fillStyle = "#192344";
  for (let i = 0; i < 12; i += 1) {
    const x = ((i * 190 - parallax) % 1400 + 1400) % 1400 - 100;
    ctx.fillRect(x, 80 + (i % 3) * 35, 96, 310);
  }

  ctx.save();
  ctx.translate(
    -camera.x + (shake ? (Math.random() - 0.5) * shake : 0),
    -camera.y,
  );

  if (activeLevel) {
    const tileImage = levelTileImages[currentArea];
    if (tileImage && tileImage.complete && tileImage.naturalWidth) {
      const tileset = activeLevel.map.tilesets && activeLevel.map.tilesets[0];
      const columns = tileset && tileset.columns ? tileset.columns : 8;
      ctx.imageSmoothingEnabled = false;
      for (const layer of activeLevel.tileLayers) {
        if (layer.name === "rooms" || layer.name === "seams") continue;
        for (let index = 0; index < layer.data.length; index += 1) {
          const gid = layer.data[index];
          if (!gid) continue;
          const sourceColumn = (gid - 1) % columns;
          const sourceRow = Math.floor((gid - 1) / columns);
          const column = index % layer.width;
          const row = Math.floor(index / layer.width);
          if (isOpenGateTile(column, row)) {
            continue;
          }
          ctx.drawImage(
            tileImage,
            sourceColumn * 32,
            sourceRow * 32,
            32,
            32,
            column * 32,
            row * 32,
            32,
            32,
          );
        }
      }
    }
  }

  ctx.fillStyle = "#23283d";
  const visiblePlatforms = activeLevel
    ? activeLevel.solid.concat(activeLevel.oneway)
    : platforms;
  for (const platform of activeLevel ? [] : visiblePlatforms) {
    ctx.fillStyle = platform.kind === "oneway" ? "#7d6b50" : "#23283d";
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    ctx.fillStyle = platform.kind === "oneway" ? "#d2bd7d" : "#4b577f";
    ctx.fillRect(platform.x, platform.y, platform.width, platform.kind === "oneway" ? 6 : 5);
    ctx.fillStyle = "#23283d";
  }

  for (const wall of walls) {
    if (wall.gate && player.hasDash) continue;
    ctx.fillStyle = "#8f55d4";
    ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
    ctx.fillStyle = "#c49af1";
    ctx.fillRect(wall.x + 5, wall.y + 5, wall.width - 10, 5);
  }

  if (!activeLevel) {
    drawCheckpoint();
    drawOrb();
    drawEnemy();
    drawXamantha();
  } else {
    drawLevelEnemies();
  }
  drawDebugSprites();
  drawPlayer();

  ctx.restore();
}

function drawXamantha() {
  if (spriteXamantha.complete && spriteXamantha.naturalWidth) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(
      spriteXamantha,
      xamanthaNpc.x,
      xamanthaNpc.y,
      xamanthaNpc.width,
      xamanthaNpc.height,
    );
  } else {
    ctx.fillStyle = "#b77974";
    ctx.fillRect(xamanthaNpc.x, xamanthaNpc.y, xamanthaNpc.width, xamanthaNpc.height);
  }
}

function drawDebugSprites() {
  if (!DEBUG_SPRITES) return;

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  if (spriteJulian.complete && spriteJulian.naturalWidth) {
    ctx.drawImage(spriteJulian, 620, 348, 64, 152);
  }

  if (spriteGata.complete && spriteGata.naturalWidth) {
    ctx.drawImage(spriteGata, 700, 436, 56, 64);
  }

  ctx.restore();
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

  if (player.attackTimer > 0) {
    ctx.strokeStyle = "#dbe5ff";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(15, 27, 28, -1.1, 1.1);
    ctx.stroke();
  }

  ctx.restore();
}

function drawLevelEnemies() {
  for (const currentEnemy of levelEnemies) {
    if (!currentEnemy.alive) continue;
    if (spriteHusky.complete && spriteHusky.naturalWidth && spriteHusky.naturalHeight) {
      const h = currentEnemy.height;
      const w = h * (spriteHusky.naturalWidth / spriteHusky.naturalHeight);
      ctx.save();
      ctx.translate(currentEnemy.x + currentEnemy.width / 2, currentEnemy.y + currentEnemy.height);
      ctx.scale(currentEnemy.direction, 1);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(spriteHusky, -w / 2, -h, w, h);
      ctx.restore();
    } else {
      ctx.fillStyle = "#ea6178";
      ctx.fillRect(currentEnemy.x, currentEnemy.y, currentEnemy.width, currentEnemy.height);
    }
  }
}

function drawEnemy() {
  if (!enemy.alive) return;
  if (spriteHusky.complete && spriteHusky.naturalWidth && spriteHusky.naturalHeight) {
    const h = enemy.height;
    const w = h * (spriteHusky.naturalWidth / spriteHusky.naturalHeight);
    ctx.save();
    ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height);
    ctx.scale(enemy.direction, 1);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(spriteHusky, -w / 2, -h, w, h);
    ctx.restore();
    return;
  }
  ctx.fillStyle = "#ea6178";
  ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
  ctx.fillStyle = "#ff9daf";
  ctx.fillRect(enemy.x + 7, enemy.y + 9, 28, 8);
  ctx.fillStyle = "#281121";
  ctx.fillRect(enemy.x + 10, enemy.y + 20, 6, 6);
  ctx.fillRect(enemy.x + 26, enemy.y + 20, 6, 6);
}

function drawOrb() {
  if (orb.collected) return;
  const pulse = 1 + Math.sin(performance.now() / 180) * 0.12;
  ctx.save();
  ctx.translate(orb.x + orb.width / 2, orb.y + orb.height / 2);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = "#b293ff";
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ecddff";
  ctx.beginPath();
  ctx.arc(-4, -4, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCheckpoint() {
  ctx.fillStyle = checkpoint.active ? "#79e6c2" : "#59617c";
  ctx.fillRect(checkpoint.x, checkpoint.y, checkpoint.width, checkpoint.height);
  ctx.fillStyle = "#eef9ff";
  ctx.fillRect(checkpoint.x + 6, checkpoint.y + 8, 14, 10);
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
  ctx.fillText("ORBE " + (orb.collected ? "CONSEGUIDO" : "EN EL MAPA"), 140, 63);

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

  if (paused) {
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

function togglePause() {
  if (locked || titleScreenActive) return;
  setMenuOpen(gameMenu.hidden);
}

function setMenuOpen(open) {
  if (locked) return;
  if (open && activeDialogue) closeDialogue();
  if (open && !worldMapBox.hidden) closeWorldMap();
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

function openWorldMapOverlay() {
  if (locked || titleScreenActive || activeDialogue) return;
  gameMenu.hidden = true;
  worldMapBox.hidden = false;
  paused = true;
  keys.clear();
  pressed.clear();
  worldMapStatus.textContent =
    `Zona actual: ${currentArea.replaceAll("_", " ")} · Ágora descubierta`;
  closeWorldMapButton.focus();
}

window.addEventListener("keydown", (event) => {
  if (titleScreenActive) return;
  if (event.code === "KeyM" && !event.repeat && !activeDialogue) {
    if (worldMapBox.hidden) openWorldMapOverlay();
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
  if (locked) return;
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(event.code)) {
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
openWorldMapButton.addEventListener("click", () => {
  gameMenu.hidden = true;
  worldMapBox.hidden = false;
  paused = true;
  keys.clear();
  pressed.clear();
});
closeWorldMapButton.addEventListener("click", () => {
  worldMapBox.hidden = true;
  paused = false;
  keys.clear();
  pressed.clear();
  lastTime = performance.now();
});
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
  orb.collected = false;
  checkpoint.active = false;
  catHintSeen = false;
  enemy.health = 3;
  enemy.alive = true;
  enemy.x = 1030;
  enemy.direction = 1;
  enemy.vx = 74;
  camera.x = 0;
  shake = 0;
  pressed.clear();
  keys.clear();
  currentArea = "agora";
  levelEnemies = [];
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
  switchLevel(currentArea, null, fromSave).then(() => {
    if (fromSave) {
      player.x = player.checkpointX;
      player.y = player.checkpointY;
    }
  });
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
