import {createDefeatMotion,advanceDefeatMotion,defeatView,drawDefeatOverlay,RESPAWN_IMMUNITY} from "./postgame/defeat.js?v=1";
import {markImpact,withFlash,recentImpact} from "./combat/impact.js";
import * as gifts from "./postgame/keepsakes.js?v=1";
import * as cafe from "./postgame/cafe.js?v=2";
import {restTimer,drawPet,playOffset,stroll,drawStroll} from "./postgame/moments.js?v=2";
import {drawRest,packDrop} from "./postgame/rest.js?v=1";
import {raceStatus,START_X,DIVE_TIME,RACERS,racerUnlocked,advanceDoors} from "./postgame/challenges.js?v=3";
import {MISSIONS,missionById,missionForArea,missionUnlocked,TASK_LABELS,createMissionRun,createMissionLevel,missionReady,hitMissionRelay} from "./postgame/missions.js?v=5";
import {drawMissionAsset,drawMissionWorld,drawMissionMarkers,preloadMissionArt,drawRaceProgress,drawCheckpoint,drawExit,drawExiting,preloadExit,EXIT_SECONDS} from "./postgame/scenery.js?v=4";
import {createRcCar,stepRcCar,RC_DAMAGE,RC_COOLDOWN} from "./postgame/rcCar.js?v=1";
import {loadRunStats,rewardModifiers} from "./postgame/stats.js?v=2";
import {startEntry,fillVictory} from "./postgame/presentation.js?v=3";
import {CAMPUS_BUILDINGS,campusBuilding,campusCanEnter,campusAccessReason,makeCampusWalk,restoreCampusWalk,nearestCampusDoor,stepCampusWalk,drawCampusMap} from "./world/campusExterior.js?v=5";
import {TRAINING_LESSONS,TRAINING_DUMMY_KIND,TRAINING_FLOOR,createTrainingLevel,createTrainingDummy,drawTrainingArena,drawTrainingDummy} from "./tutorial/training.js?v=1";
import {furnitureFor,loadFurnitureSprites,drawFurniture} from "./world/campusFurniture.js?v=3";
import {rangedTactics,rangedCandidates} from "./combat/rangedTactics.js?v=2";
import {enemyHealth} from "./combat/enemyHealth.js";
import {enemyCoinReward,createEnemyLoot,restoreEnemyLoot,advanceEnemyCoin,enemyCoinReady,drawEnemyCoin} from "./combat/enemyLoot.js?v=2";
import {createCampusAudio} from "./audio/campusAudio.js?v=3";
import {drawPuzzleSprite,circuitFrame,containerFrame,drawAlcidesPose} from "./world/puzzleVisuals.js";
import {scentTarget,scentMarkers,drawScentArrow,drawScentMarkers} from "./world/scentGuide.js?v=4";
import {CAMPUS_UPGRADES,upgradesFor,upgradeStats,drawUpgrade} from "./data/campusUpgrades.js?v=2";
import {createSaveSlot} from "./core/saveLifecycle.js?v=1";
import {displayPortraitUrl,preloadDialoguePortraits,createPortraitPresenter} from "./ui/dialoguePortraits.js?v=6";
import {ALCIDES_HP,createAlcidesFight,stepAlcidesFight,drawAlcidesHazards,rootHeight,drawAlcidesCombat} from "./combat/b19Alcides.js?v=5";
import {CAPSULE_KIND,CAPSULE,createCapsule,advanceCapsule,destroyCapsule,capsuleFrame,drawCapsule} from "./combat/alcidesCapsule.js?v=4";
import {PLANTER_KIND,WHIP_RANGE,startWhip,stepWhip,cancelWhip,whipFrame,drawWhip,whipOrigin} from "./combat/planterWhip.js?v=4";
import {PEBBLE_RANGE,THROW_WINDUP,MELEE_DURATION,meleeHitbox,createPebble,stepPebble,drawCombatEffect,drawPebble,drawBarrier,drawSlash,drawCriticalDanger} from "./combat/combatEffects.js?v=5";
import {drawRootedSprite,preloadRootedSprites} from "./entities/rootedSprite.js?v=4";
import {CIRCUIT_HOLD,createSecurityCameras,cameraEnabled,cameraFiring,cancelSecurityShot,stepSecurityCameras,drawSecurityCamera} from "./combat/securityCameras.js?v=2";
import {drawLaserBeam,clipLaser} from "./combat/laserEffects.js";
import {LASER_BOT_KIND,LASER_BOT_RANGE,startBotLaser,stepBotLaser,cancelBotLaser,botLaserFrame,botLaserPhase,botLaserOrigin} from "./combat/alcidesbotLaser.js?v=4";
import { PROFESSOR_HP, createProfessorFight, stepProfessorFight, arenaWalls, drawProfessorHazards, vialPosition } from "./combat/b16Professor.js?v=3";
import {rectAttack,beamAttack,attackContact,attackOverlapsRect,shiftedAttack,attackCenter,enemyStrikeBox,meleePhase,stompedEnemy,deathCoinCost,POGO_DURATION,ENEMY_WINDUP,ENEMY_ACTIVE,ENEMY_RECOVERY,ENEMY_REACH,PARRY_RADIUS} from "./combat/parry.js?v=2";
import { createCopitoAnimator } from "./entities/copitoAnimation.js?v=2";
import { loadTiledMap } from "./world/tiledLoader.js?v=15";
import { agoraDialogues, agoraFloorAt } from "./data/dialogues.js?v=2";
import { storyScenes } from "./data/storyScenes.js?v=7";
import { playXamanthaFlashback, preloadXamanthaFlashback, xamanthaAnimation } from "./cinematics/xamanthaFlashback.js";
import { drawCampusArt } from "./world/campusArt.js?v=9";
import { coliseoSuggestion, coliseoPunchline, playColiseoCards } from "./data/coliseoDialogues.js?v=2";

const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");
const pauseButton = document.querySelector("#pause-button");
const fullscreenPause=document.querySelector("#fullscreen-pause");
const gameViewport=document.querySelector(".canvas-wrap");
const actionGuide=document.querySelector("#action-guide");
const guideButtons=Object.fromEntries(["move","jump","drop","melee","dash","clone-melee","clone-dash"].map(id=>[id,document.querySelector("#guide-"+id)]));
const unlockScreen = document.querySelector("#unlock-screen");
const unlockCountdown = document.querySelector("#unlock-countdown");
const gameMenu = document.querySelector("#game-menu");
const continueButton = document.querySelector("#continue-button");
const saveButton = document.querySelector("#save-button");
const fullscreenButton = document.querySelector("#fullscreen-button");
const resetButton = document.querySelector("#reset-button");
const titleMenuButton = document.querySelector("#title-menu-button");
const saveStatus = document.querySelector("#save-status");
const soundVolume = document.querySelector("#sound-volume");
const titleScreen = document.querySelector("#title-screen");
const titleReunion = document.querySelector("#title-reunion");
const newGameButton = document.querySelector("#new-game-button");
const continueGameButton = document.querySelector("#continue-game-button");
const titleFullscreenButton = document.querySelector("#title-fullscreen-button");
const titleSoundVolume = document.querySelector("#title-sound-volume");
const campusAudio=createCampusAudio();
const titleResetButton = document.querySelector("#title-reset-button");
const tutorialButton=document.querySelector("#tutorial-button");
const tutorialPanel=document.querySelector("#tutorial-panel");
const tutorialSelect=document.querySelector("#tutorial-lesson-select");
const tutorialHint=document.querySelector("#tutorial-hint");
const tutorialPrev=document.querySelector("#tutorial-prev"),tutorialNext=document.querySelector("#tutorial-next");
const tutorialRepeat=document.querySelector("#tutorial-repeat"),tutorialExit=document.querySelector("#tutorial-exit");
let tutorialLessonIndex=0;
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
const quickSugaClone = document.querySelector("#quick-suga-algodon");
const sugaName = document.querySelector("#suga-name");
const sugaStatusClone = document.querySelector("#suga-status-algodon");
const foodStatus = document.querySelector("#food-status");
const inventoryMoney = document.querySelector("#inventory-money");
const sugaStatus = document.querySelector("#suga-status");
const inventoryFoodStatus = document.querySelector("#inventory-food-status");
const dialogueBox = document.querySelector("#dialogue-box");
const dialoguePortrait = document.querySelector("#dialogue-portrait");
const dialogueName = document.querySelector("#dialogue-name");
const dialogueEnsemble = document.querySelector("#dialogue-ensemble");
const dialogueScene = document.querySelector("#dialogue-scene");
const dialogueVignette = document.querySelector("#dialogue-vignette");
const dialogueMemory = document.querySelector("#dialogue-memory");
const dialogueText = document.querySelector("#dialogue-text");
const dialogueProgress=document.querySelector("#dialogue-progress");
const dialogueButton = document.querySelector("#dialogue-button");
const agoraControls = document.querySelector("#agora-controls");
const portraitPresenter=createPortraitPresenter(dialoguePortrait,dialogueBox);

const furnitureSprites=loadFurnitureSprites();
const spriteCopito = new Image();
spriteCopito.src = new URL("./assets/sprites/copito_idle.png", import.meta.url).href;
const copitoRootHurtSprite = new Image();
copitoRootHurtSprite.src = new URL("./assets/sprites/copito_hurt.png", import.meta.url).href;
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
const campusArtImage = new Image();
campusArtImage.src = new URL("./assets/maps/campus_art.webp", import.meta.url).href;
let campusArtLoaded=false;
const campusPanoramas = {
  agora: new Image(),
  b21b14: new Image(),
  b16b19: new Image(),
};
campusPanoramas.agora.src = new URL("./world/Agora.jpg", import.meta.url).href;
campusPanoramas.b21b14.src = new URL("./world/B21B14.jpg", import.meta.url).href;
campusPanoramas.b16b19.src = new URL("./world/B16B19.jpg", import.meta.url).href;
const campusArtReady=Promise.all([
  campusArtImage.decode(),
  ...Object.values(campusPanoramas).map(image=>image.decode()),
]).then(()=>{campusArtLoaded=true;}).catch(()=>{});
const spriteAlcides = spriteAsset("alcides_idle.png");
const spriteAlcidesCombat=spriteAsset("alcides_combat.png"), spriteAlcidesCapsule=spriteAsset("alcides_capsule.png");
const puzzleAtlas = spriteAsset("puzzle_atlas.png","effects");
const MELEE_COOLDOWN=.5;
const completedMissions=new Set();
let runStats=loadRunStats(),statSaveClock=0,sideRun=null,sideOrigin=null,rcCar=null,rcCooldown=0,drone=null,droneCooldown=0,empCooldown=0,droneTargeting=false,empFlash=0;
let exitMotion=null,defeatMotion=null;
let interior=null,walkPair=null,empOrigin=null;
const inPool=()=>sideRun?.mission.id==="pool";
const poolTeam=document.querySelector("#pool-team"),poolRacer=document.querySelector("#pool-racer");
poolRacer.addEventListener("change",()=>{chooseRacer(poolRacer.value);poolRacer.blur();});
preloadExit();
const missionRewards={archive:"rc_car",garden:"magnet",electronics:"emp",library:"drone"};
const modifiers=()=>rewardModifiers(completedMissions);
const meleeCooldown=()=>MELEE_COOLDOWN*modifiers().melee;
const pebbleRange=()=>PEBBLE_RANGE*modifiers().pebbleRange;
const foodSprite=spriteAsset("food.webp","postgame"),rcSprite=spriteAsset("rc_car.webp","postgame");
const blockKeySprite=spriteAsset("block_key.png","items");
const sideBoard=document.querySelector("#side-board"),missionList=document.querySelector("#side-mission-list"),victoryPanel=document.querySelector("#victory-dashboard");
const missionMenuButton=document.querySelector("#open-side-missions"),victoryMenuButton=document.querySelector("#open-victory"),quickRc=document.querySelector("#quick-rc-car");
const postPanelOpen=()=>!sideBoard.hidden||!victoryPanel.hidden;
let scentGuideTime=0,scentGuide=null;
const collectedUpgrades=new Set();
const stats=()=>{const base=upgradeStats(collectedUpgrades);return {...base,sugaCooldown:base.sugaCooldown*modifiers().suga};};
const damage=base=>base+stats().damageBonus;
const puzzleAnimations=new Map();
function pulsePuzzle(id){puzzleAnimations.set(id,0);}
function tickPuzzleAnimations(dt){for(const [id,t] of puzzleAnimations){if(t+dt>.75)puzzleAnimations.delete(id);else puzzleAnimations.set(id,t+dt);}}
const spriteXamanthaLab = spriteAsset("xamantha_lab_idle.png");
const laserBotAttackSprite = spriteAsset("alcidesbot_laser_attack.png");
const spriteCapsule = spriteAsset("time_capsule.png","items");
const spriteBracelet = spriteAsset("xamantha_bracelet.png","items");
const spritePebble = spriteAsset("pebble_projectile.png","items");
const pogoSprites=Object.fromEntries(["copito","misty","misky","algodon"].map(id=>[id,spriteAsset(id+"_pogo.png")]));
const huskyAttackSprite=spriteAsset("husky_attack.png");
const meleeRobotAttackSprite=spriteAsset("alcidesbot_melee_attack.png");
const throwSprites=Object.fromEntries(["copito","misty","misky","algodon"].map(id=>[id,spriteAsset(id+"_throw.png")]));
const enemyWalkSprites=Object.fromEntries(["husky","alcidesbot_melee","alcidesbot_laser","alcidesbot_planter"].map(id=>[id,spriteAsset(id+"_walk.png")]));
const planterAttackSprite=spriteAsset("alcidesbot_maceta_attack.png");
const spriteNachito = spriteAsset("nachito.webp", "items");
const spriteXamanthaBag = spriteAsset("xamantha_backpack.png", "items");
const spriteIntercampusBus = spriteAsset("bus_intercampus.webp", "maps/intercampus");
const waitingBag=spriteAsset("dog_backpack.png","items");
const backpackOverlay = spriteAsset("backpack_dog_overlay_right.png", "items");
const sugaAttackSprite = spriteAsset("gata_attack.png");
const sugaHealSprite = spriteAsset("suga_heal.png");
const sugaWalkSprite=spriteAsset("suga_walk.png"),sugaPogoSprite=spriteAsset("suga_pogo.png");
const huskyHurtSprite = spriteAsset("husky_hurt.png");

const copitoAnimator = createCopitoAnimator({ idleImage: spriteCopito });

ctx.imageSmoothingEnabled = false;

const UNLOCK_DATE = new Date(2026, 11, 24, 0, 0, 0);
const DEV_UNLOCK = new URLSearchParams(window.location.search).get("unlock") === "1";
const TUTORIAL_MODE = new URLSearchParams(window.location.search).get("tutorial") === "1";
const DEV_ENABLED = !TUTORIAL_MODE && new URLSearchParams(window.location.search).get("dev") === "1";
const DEV_START = DEV_ENABLED && new URLSearchParams(window.location.search).get("devStart") === "1";
const FRESH_START = new URLSearchParams(window.location.search).get("freshGame") === "1";

const VIEW_WIDTH = canvas.width;
const VIEW_HEIGHT = canvas.height;
let WORLD_WIDTH = 3200;
let WORLD_HEIGHT = 900;
const GRAVITY = 896;
const ZOOM = 1.65;
const CAM_W = VIEW_WIDTH / ZOOM, CAM_H = VIEW_HEIGHT / ZOOM;
let scoutZoom=ZOOM,scoutZoomTarget=ZOOM;
const viewZoom=()=>interior||inPool()?1:scout?scoutZoom:drone?ZOOM*.72:ZOOM;
const viewWidth=()=>VIEW_WIDTH/viewZoom(),viewHeight=()=>VIEW_HEIGHT/viewZoom();
const SCOUT_MIN_ZOOM=ZOOM*.45;
const SAVE_KEY = "copito-adventure-save-v1";
const DEV_SAVE_KEY = "copito-adventure-dev-save-v1";
const ACTIVE_SAVE_KEY = TUTORIAL_MODE ? "copito-training-ephemeral" : DEV_ENABLED ? DEV_SAVE_KEY : SAVE_KEY;
// Training runs in a separate document with a nonpersistent save adapter.
const practiceStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}};
const saveSlot=createSaveSlot(TUTORIAL_MODE?practiceStorage:localStorage,ACTIVE_SAVE_KEY);
const bootHadSave=Boolean(saveSlot.read());
let resetPending=false,entryStarted=false;
const LEVEL_PATHS = {
  agora: "./src/assets/maps/agora/agora.tmj",
  bloque_21: "./src/assets/maps/bloque_21/bloque_21.tmj",
  bloque_20: "./src/assets/maps/bloque_20/bloque_20.tmj",
  bloque_14: "./src/assets/maps/bloque_14/bloque_14.tmj",
  coliseo: "./src/assets/maps/coliseo/coliseo.tmj",
  intercampus: "./src/assets/maps/intercampus/intercampus.tmj",
  bloque_16: "./src/assets/maps/bloque_16/bloque_16.tmj",
  bloque_19: "./src/assets/maps/bloque_19/bloque_19.tmj",
};

const keys = new Set();
const zoomKeyCodes=new Map();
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
  respawnProtection:0,
  hurtTimer: 0,
  knockback: 0,
  attackTimer: 0,
  attackCooldown: 0,
  dashTimer: 0,
  dashReady: true,
  dashCooldown: 0,
  hasDash: false,
  checkpointX: 96,
  checkpointY: 344,
};

const camera = { x: 0, y: 0 };
let scout = false, mouseMode = false, mistyMode = false, split = false, focusMouse = false;
const defeatedEnemies = new Set(), objectHits = {};
let partner = null, puzzleHold = {};
let checkpointContacts = new Set();
const visited = new Set(["agora"]);
const quickScout = document.querySelector("#quick-scout");
const scoutZoomOut=document.querySelector("#scout-zoom-out"),scoutZoomIn=document.querySelector("#scout-zoom-in");
const quickMisty = document.querySelector("#quick-misty");
const quickMice = document.querySelector("#quick-mice");
const quickSplit = document.querySelector("#quick-split");
const quickFocus = document.querySelector("#quick-focus");
const touchMice = document.querySelector("#touch-mice");
const touchScout = document.querySelector("#touch-scout");
const campusOverview=document.querySelector("#campus-overview");
const campusWalkControls=document.querySelector("#campus-walk-controls");
const campusCopitoWalk=spriteAsset("copito_walk.png");
const wrapAt = feet => currentArea === "bloque_21" || (currentArea === "bloque_14" && feet >= 1344);
const wrapsActor = a => wrapAt(a.y+a.height);
const wrap = () => scout ? wrapAt(camera.y+viewHeight()*.5) : wrapsActor(focusMouse&&partner?partner:player);
const mod = (x,w) => ((x%w)+w)%w;
const deltaX = (a,b,feet=(focusMouse&&partner?partner:player).y+(focusMouse&&partner?partner:player).height) => wrapAt(feet) ? mod(a-b+WORLD_WIDTH/2,WORLD_WIDTH)-WORLD_WIDTH/2 : a-b;
const mouseSprites = Object.fromEntries(["algodon","misky"].map(id=>[id,
  Object.fromEntries(["idle","walk","jump","fall","attack","dash","hurt"].map(state=>[state,spriteAsset(id+"_"+state+".png")]))]));

const mistySprites=Object.fromEntries(["idle","walk","jump","fall","attack","dash","hurt"].map(state=>[state,spriteAsset("misty_"+state+".png")]));
// Decode and compose every trapped-pet frame before a whip can connect.
const rootedSpritesReady=preloadRootedSprites([
  {id:"copito",hurtImage:copitoRootHurtSprite,idleImage:spriteCopito,backpack:backpackOverlay},
  {id:"misty",hurtImage:mistySprites.hurt,idleImage:mistySprites.idle},
  ...Object.entries(mouseSprites).map(([id,images])=>({id,hurtImage:images.hurt,idleImage:images.idle})),
]);
const deviceSprites=Object.fromEntries(["eye_active_0","eye_active_1","eye_active_2","eye_active_3","eye_off_0","eye_off_1","alarm_active_0","alarm_active_1","alarm_active_2","alarm_active_3","alarm_hit_0","alarm_hit_1","alarm_hit_2","alarm_broken","plate_sun_on","plate_sun_off","plate_moon_on","plate_moon_off","permit_0"].map(id=>[id,spriteAsset(id+".png","enemies/bloque_16")]));
let activeLevel = null;
let loadingLevel = false;
let saveCheckpointId = null;
// The interior stays suspended while the exterior is active. The walk state
// is saved separately, so old checkpoints and campaign progression still work.
let campusWalk=null,campusSaveClock=0;
let dropTimer = 0;
const collectedCoins = new Set(), magnetCoins=new Map();
let enemyLoot=new Map(),lootPickup=null;
const lootArea=()=>interior?"hideaway:"+interior.entry.id:currentArea;
const currentLoot=()=>enemyLoot.get(lootArea())||[];
let money = 0;
const GADGET_IDS = ["double_jump","long_dash","wall_grip","pebble","barrier","rc_car","drone","emp","magnet"];
const gadgetDescriptions = {
  double_jump:"Un segundo salto en el aire",long_dash:"Dash más rápido y largo; termina al agotarse o chocar",
  wall_grip:"Deslízate por muros y salta desde ellos",pebble:"X / Y (Algodón): pedrada y parry · recarga compartida de 2 s",
  barrier:"B: escudo compartido de 2 s (15 s de recarga)",rc_car:"G: carro a control remoto · 5 de daño por enemigo hasta chocar · recarga 8 s",drone:"Z: pilotar · WASD / flechas · J disparar · 15 s, 2 corazones, recarga 60 s",emp:"1: desactivar robots en radio de 960 px · 6 s · recarga 60 s",magnet:"Equipado: atrae monedas a 360 px"
};
let gadgetCatalog=[], equippedGadget=null, equippedGadget2=null, shopMode=false, barrierTimer=0, barrierCooldown=0;
const quickBarrier=document.querySelector("#quick-barrier");
const quickPebble=document.querySelector("#quick-pebble"),quickPebbleClone=document.querySelector("#quick-pebble-algodon");
let pebbleCooldown=0,criticalTime=0;
const ownedGadget=id=>Boolean(progression["gadget_owned_"+id]);
const equipped=id=>(equippedGadget===id || (progression.backpack_second_pocket&&equippedGadget2===id)) && ownedGadget(id);
const gadgetInfo=document.querySelector("#gadget-info");
const gadgetButtons=Object.fromEntries(GADGET_IDS.map(id=>[id,document.querySelector("#gadget-"+id)]));
function syncGadgets(){
  document.querySelector("#shop-julian").hidden=!shopMode;
  document.querySelector(".inventory-card").classList.toggle("shop-open",shopMode);
  document.querySelector("#inventory-title").textContent=shopMode?"Tienda de Julián":"Mochila de Copito";
  document.querySelector("#inventory-empty").hidden=shopMode||GADGET_IDS.some(ownedGadget);
  inventoryMapButton.hidden=shopMode||!progression.world_map;
  inventoryFoodButton.hidden=shopMode||!progression.food;
  document.querySelector("#inventory-bracelet").hidden=shopMode||!progression.b20_clue;
  document.querySelector("#inventory-xamantha-backpack").hidden=shopMode||!progression.b14_coliseo_clue;
  document.querySelector("#inventory-nachito").hidden=shopMode||!progression.intercampus_nachito||progression.b19_nachito_delivered;
  for(const id of GADGET_IDS){
    const item=gadgetCatalog.find(i=>i.id===id)||(id==="rc_car"?{name:"Carro a control remoto",stock:"mission_reward",price:0}:null), button=gadgetButtons[id];
    button.hidden=!item||(shopMode?item.stock==="mission_reward":!ownedGadget(id));
    if(!item)continue;
    document.querySelector("#gadget-name-"+id).textContent=item.name;
    document.querySelector("#gadget-desc-"+id).textContent=gadgetDescriptions[id];
    document.querySelector("#gadget-status-"+id).textContent=ownedGadget(id)
      ? equipped(id)?"Equipado · retirar":TUTORIAL_MODE?"Prestado · equipar":"Comprado · equipar"
      : "Comprar · "+item.price+" monedas";
  }
}
function merchantNearby(){
  return currentArea==="bloque_20" && (activeLevel?.objects.summon||[]).some(o=>o.properties.npc==="julian"&&requirementsMet(o.properties.requires)&&activeActors().some(a=>actorNear(a,o,56)));
}
function chooseGadget(id){
  if(inventoryBox.hidden||!progression.backpack)return;
  const item=gadgetCatalog.find(i=>i.id===id)||(id==="rc_car"?{name:"Carro a control remoto",stock:"mission_reward",price:0}:null);
  if(!item)return;
  if(!ownedGadget(id)){
    if(!shopMode||!merchantNearby()||item.stock==="mission_reward")return;
    if(money<item.price){gadgetInfo.textContent="Te faltan "+(item.price-money)+" monedas.";return;}
    money-=item.price;progression["gadget_owned_"+id]=true;
    if(!equippedGadget)equippedGadget=id;
    else if(progression.backpack_second_pocket&&!equippedGadget2)equippedGadget2=id;
    gadgetInfo.textContent="¡Comprado! Puedes cambiar el gadget equipado en la mochila.";
  }else{
    if(equipped(id)){
      if(equippedGadget===id){equippedGadget=equippedGadget2;equippedGadget2=null;}else equippedGadget2=null;
      gadgetInfo.textContent="Gadget retirado.";
    }else{
      if(!equippedGadget||!progression.backpack_second_pocket)equippedGadget=id;
      else if(!equippedGadget2)equippedGadget2=id;
      else {gadgetInfo.textContent="Los dos bolsillos están llenos. Retira un gadget primero.";return;}
      gadgetInfo.textContent=synergy()||item.name+" equipado.";
    }
    barrierTimer=0;
  }
  saveGame();syncQuickActions();
}
function openMerchant(){
  if(!merchantNearby())return;
  if(!gadgetCatalog.length){showMessage("No se pudo cargar el catálogo de Julián");return;}
  progression.world_map=true;progression.map_gadget=true;saveGame();
  openDialogue({name:"JULIÁN",portrait:"./src/assets/portraits/julian_excited.png",portraitAlt:"Julián feliz",lines:["¡Hola, chicos! Les ofrezco esto."],continueLabel:"Ver tienda",onClose:()=>openInventory(true)});
}

const FOOD_KILLS = 5;
let foodKills = 0;
let sugaCooldown = 0;
let sugaCast = null;
let currentArea = "agora";
let combatEffects=[],pebbles=[],strikeSerial=0,securityCameras=[];
let wallSoundContacts=new WeakSet();
const actorStrike=a=>a.strike&&a.strike.remaining>0&&a.attackTimer>0&&!a.hurtTimer?a.strike:null;
function cancelActorStrike(a){
  if(a.strike)combatEffects=combatEffects.filter(f=>f.strikeId!==a.strike.id);
  a.strike=null;
}
function cancelEnemyMelee(e,parried=false){
  e.meleeAttack=null;e.meleeCooldown=ENEMY_RECOVERY;
  if(parried)e.parriedTimer=.30;
}
function packHazard(shape,feet,cancel,owner=null){return {shape,feet,cancel,owner};}
function enemyHazard(e,shape,cancel){return packHazard(shape,e.y+e.height,cancel,e);}
function enemyMeleeHitbox(e){
  const box=enemyStrikeBox(e),front=e.direction>0?box.x:box.x+box.width,y=box.y+box.height/2;
  const end=clipLaser({x:front,y},{x:front+e.direction*box.width,y},laserBotSurfaces(e));
  const width=Math.abs(end.x-front);
  return {...box,x:e.direction>0?front:front-width,width};
}
function bossHazard(record,feet){
  const a=record.attack;
  const shape=record.kind==="laser"?beamAttack(a.origin,a.target,5):record.kind==="vial"?
    rectAttack({x:record.point.x-7,y:record.point.y-10,width:14,height:20}):
    rectAttack({x:a.x-18,y:a.y-record.height,width:36,height:record.height});
  return packHazard(shape,feet,()=>{a.cancelled=true;});
}
function alcidesLandingHazard(fight,boss){
  const hop=fight?.hop||fight?.landing;
  if(!hop||hop.parried||(fight.hop&&fight.time<=(hop.start+hop.end)/2))return null;
  return enemyHazard(boss,rectAttack({x:boss.x,y:boss.y,width:boss.width,height:boss.height}),()=>{hop.parried=true;});
}
function securityHazard(c){return packHazard(beamAttack(c.shot.origin,c.shot.target,5),c.properties.floorY,()=>cancelSecurityShot(c));}
function currentHazards(){
  const list=[];
  for(const c of securityCameras)if(cameraEnabled(c,progression)&&cameraFiring(c))list.push(securityHazard(c));
  for(const e of levelEnemies){
    if(!e.alive||e.hurtTimer>0||e.empTimer>0)continue;
    if(e.kind==="cafeteria"){
      if(e.mode==="hug")list.push(enemyHazard(e,rectAttack(e),()=>cafe.interruptHug(e)));
      for(const p of e.shots)if(!p.done)list.push(enemyHazard(e,rectAttack(cafe.foodBox(p)),()=>{p.done=true;}));
      continue;
    }
    if(meleePhase(e)==="active"){const box=enemyMeleeHitbox(e);if(box.width>0)list.push(enemyHazard(e,rectAttack(box),()=>cancelEnemyMelee(e,true)));}
    if(e.laserAttack&&botLaserPhase(e.laserAttack)==="fire")list.push(enemyHazard(e,beamAttack(e.laserAttack.origin,e.laserAttack.target,5),()=>cancelBotLaser(e)));
    if(e.whipAttack&&e.whipAttack.time>0)list.push(enemyHazard(e,beamAttack(e.whipAttack.origin,e.whipAttack.target,4),()=>cancelWhip(e)));
  }
  for(const f of [professorFight,alcidesFight])if(f){
    const feet=f.arena.y+f.arena.height;
    for(const a of f.lasers)if(!a.cancelled&&f.time>=a.fireAt&&f.time<=a.end)list.push(bossHazard({kind:"laser",attack:a},feet));
    for(const a of f.vials||[])if(!a.cancelled&&f.time<a.impact)list.push(bossHazard({kind:"vial",attack:a,point:vialPosition(a,f.time)},feet));
    for(const a of f.roots||[])if(!a.cancelled&&rootHeight(a,f.time)>0)list.push(bossHazard({kind:"root",attack:a,height:rootHeight(a,f.time)},feet));
  }
  const boss=levelEnemies.find(e=>e.kind==="alcides"&&e.alive);
  if(boss){const landing=alcidesLandingHazard(alcidesFight,boss);if(landing)list.push(landing);}
  return list;
}
function projectHazard(h,x,feet){
  const c=attackCenter(h.shape);
  return {...h,shape:shiftedAttack(h.shape,x+deltaX(c,x,feet)-c)};
}
function finishParry(h,x,y,feet){
  if(!TUTORIAL_MODE)runStats.parries++;
  h.cancel();
  if(h.owner){h.owner.parriedTimer=.30;h.owner.vx=0;}
  combatEffects.push({type:"parry",x:wrapAt(feet)?mod(x,WORLD_WIDTH):x,y,feet,age:0,duration:.34});
  playGameSound("robot_clank",[],.72,1.48);
}
function parryWithStrike(a,h){
  const strike=actorStrike(a);if(!strike)return false;
  const b=strike.box, x=b.x+b.width/2, y=b.y+b.height/2;
  if(!attackOverlapsRect(projectHazard(h,x,strike.feet).shape,b))return false;
  cancelActorStrike(a);finishParry(h,x,y,strike.feet);return true;
}
function tryParryHazard(h){
  for(const a of activeActors())if(parryWithStrike(a,h))return true;
  for(const p of pebbles){
    if(p.done||p.age<THROW_WINDUP)continue;
    const shape=projectHazard(h,p.x,p.feet).shape;
    if(attackContact(p,p,shape,PARRY_RADIUS)!==null){p.done=true;recoverStone(p);finishParry(h,p.x,p.y,p.feet);return true;}
  }
  return false;
}
function impactProp(box,direction){
  const prop=activeLevel.furniture?.find(r=>actorOverlap(box,r)) ||
    (sideRun&&activeLevel.solid.find(r=>r.sprite&&actorOverlap(box,r))) ||
    (sideRun&&activeLevel.oneway.find(r=>r.sprite&&actorOverlap(box,r)));
  if(!prop)return false;
  markImpact(prop,direction);
  emitEffect("chips",box,{direction});
  return true;
}
function resolvePlayerStrike(a){
  const strike=actorStrike(a);if(!strike)return;
  for(const h of currentHazards())if(parryWithStrike(a,h))return;
  if(!strike.tapped)strike.tapped=impactProp(strike.box,strike.direction);
  for(const e of levelEnemies){
    if(e.alive&&!strike.hitIds.includes(e.id)&&actorOverlap(strike.box,e)){
      strike.hitIds.push(e.id);hurtEnemy(e,damage(1),strike.direction);
      if(activeDialogue)break;
    }
  }
}
function clearCombatVisuals(){
  campusAudio.stopEffects();wallSoundContacts=new WeakSet();
  combatEffects=[];pebbles=[];rcCar=null;drone=null;empFlash=0;magnetCoins.clear();lootPickup=null;
  for(const c of securityCameras)if(c.shot)cancelSecurityShot(c);
  for(const a of activeActors()){a.throwTimer=0;a.rootTrap=null;a.trailTimer=0;a.wallEffectTimer=0;a.pogoTimer=0;a.manualPogo=false;a.manualPogoAge=0;a.pogoEnemyId=null;a.strike=null;a.attackTimer=0;a.attackCooldown=0;}
}
function emitEffect(type,actor,extra={}){
  combatEffects.push({type,x:centerX(actor),y:actor.y+actor.height/2,feet:actor.y+actor.height,direction:actor.facing,age:0,duration:.32,...extra});
}
function actorVisualMotion(a,dt){
  restTimer(a,dt);
  a.throwTimer=Math.max(0,(a.throwTimer||0)-dt);
  a.pogoTimer=Math.max(0,(a.pogoTimer||0)-dt);
  if(a.manualPogo){if(a.grounded)a.manualPogo=false;else a.manualPogoAge+=dt;}
  a.trailTimer=Math.max(0,(a.trailTimer||0)-dt);
  a.wallEffectTimer=Math.max(0,(a.wallEffectTimer||0)-dt);
  if(a.dashTimer>0&&Math.abs(a.vx)>10&&!a.trailTimer){
    emitEffect("dash",a,{duration:.22,long:equipped("long_dash")});a.trailTimer=.035;
  }
  if(a.rootTrap){wallSoundContacts.delete(a);return;}
  const onWall=!a.grounded&&a.vy>0&&touchingWall(a,Math.sign(a.vx)||a.facing);
  if(onWall){
    if(!wallSoundContacts.has(a)){wallSoundContacts.add(a);playGameSound("wall_grip",[],.65);}
    if(!a.wallEffectTimer){emitEffect("wall",a,{x:centerX(a)+a.facing*a.width/2,duration:.26});a.wallEffectTimer=.10;}
  }else wallSoundContacts.delete(a);
}
// Once the whip connects, the root becomes a tether to the robot.
// The victim is carried by the reeling velocity, never by input.
const ROOT_REEL_SPEED=220, ROOT_REEL_GAP=1.5;
function trapActor(actor,bot,wasGrounded){
  if(actor===drone||actor.rootTrap)return false;
  const side=Math.sign(deltaX(centerX(actor),centerX(bot),bot.y+bot.height))||bot.direction||1;
  actor.rootTrap={botId:bot.id,side,age:0,reeling:true,stalled:0};
  actor.facing=side; // face away from the bot and struggle against the pull
  cancelWhip(bot); // replace the free-swinging attack with the attached vine
  actor.grounded=wasGrounded;
  actor.vx=actor.vy=actor.knockback=actor.hurtTimer=0;
  actor.dashTimer=actor.throwTimer=actor.attackTimer=actor.pogoTimer=0;
  actor.manualPogo=false;
  cancelActorStrike(actor);
  if(wasGrounded)resetActorDash(actor);
  showMessage("¡"+actorName(actor)+" atrapado en raíces! "+(actor===partner?"U o L":"J o K/Shift")+" para soltarse",4);
  return true;
}
// Reeling and being tied are independent states: arrival, a solid obstacle
// or a destroyed robot ends the pull, but the victim still has to cut free.
function moveRootedActor(actor,dt){
  const trap=actor.rootTrap;
  trap.age+=dt;
  const stop=()=>{trap.reeling=false;actor.vx=actor.vy=0;if(actor===player)dropTimer=0;else actor.dropTimer=0;};
  if(!trap.reeling){actor.vx=actor.vy=0;return;}
  const bot=levelEnemies.find(e=>e.id===trap.botId&&e.alive&&e.kind===PLANTER_KIND);
  if(!bot){stop();return;}
  const feet=bot.y+bot.height;
  const targetX=centerX(bot)+trap.side*(bot.width/2+actor.width/2+ROOT_REEL_GAP);
  const dx=deltaX(targetX,centerX(actor),actor.y+actor.height);
  const dy=feet-(actor.y+actor.height);
  const distance=Math.hypot(dx,dy);
  if(distance<=1){stop();return;}
  // One-way floors allow a whip to reach across them, so the tether can
  // carry its victim back through them. Solid terrain still collides normally.
  if(actor===player)dropTimer=dy>4 ? .06 : 0;else actor.dropTimer=dy>4 ? .06 : 0;
  const speed=Math.min(ROOT_REEL_SPEED,distance/Math.max(dt,.001));
  actor.vx=dx/distance*speed;
  actor.vy=dy/distance*speed;
  moveAndCollide(actor,dt);
  if(actorSupport(actor,colliders(actor))&&Math.abs(actor.vy)<1){
    actor.grounded=true;resetActorDash(actor);actor.extraJump=false;
  }
  const remaining=Math.hypot(deltaX(targetX,centerX(actor),actor.y+actor.height),feet-(actor.y+actor.height));
  trap.stalled=remaining<distance-.05?0:trap.stalled+dt;
  if(remaining<=1||trap.stalled>.28)stop();
}
function reelingVictim(bot){
  return activeActors().find(a=>a.rootTrap?.reeling&&a.rootTrap.botId===bot.id);
}
function releaseRootTrap(actor){
  if(!actor.rootTrap)return false;
  actor.rootTrap=null;
  actor.vx=actor.vy=0;
  if(actor===player)dropTimer=0;else actor.dropTimer=0;
  emitEffect("root_break",actor,{duration:.40});
  showMessage("¡"+actorName(actor)+" libre de las raíces!",2);
  return true;
}
function teamRooted(){return activeActors().some(a=>Boolean(a.rootTrap));}
function updateCombatVisuals(dt){
  for(const a of activeActors()){
    if(a.strike){resolvePlayerStrike(a);if(a.strike){a.strike.remaining-=dt;if(a.strike.remaining<=0)a.strike=null;}}
    if(activeDialogue)return;
  }
  for(const e of combatEffects)e.age+=dt;
  combatEffects=combatEffects.filter(e=>e.age<e.duration);
  for(const p of pebbles){
    if(p.done)continue;
    const project=a=>({...a,x:p.origin.x+deltaX(centerX(a),p.origin.x,p.feet)-a.width/2});
    const surfaces=colliders({y:p.feet-1,height:1});
    const candidates=levelEnemies.filter(e=>e.alive&&(e.kind===CAPSULE_KIND||Math.abs(e.y+e.height-p.feet)<=2&&
      (()=>{const support=actorSupport(e,surfaces);return support&&support.y===p.support.y&&
        (Math.abs(deltaX(support.x,p.support.x,p.feet))<2&&support.width===p.support.width);})())).map(e=>({...project(e),enemy:e}));
    const hazards=currentHazards().map(h=>projectHazard(h,p.origin.x,p.feet));
    const before=p.age,previous={x:p.x,y:p.y};
    const hit=stepPebble(p,dt,candidates,projectileSurfaces(p),hazards);
    if(!hit?.parry&&hitMissionRelay(sideRun,previous,p)){showMessage("¡Relé desactivado!",3);continue;}
    if(before<=THROW_WINDUP&&p.age>THROW_WINDUP)playGameSound("pebble");
    if(hit?.parry){recoverStone(p);finishParry(hit.parry,p.x,p.y,p.feet);continue;}
    if(p.done){
      if(!hit)impactProp({x:p.x-6,y:p.y-6,width:12,height:12},p.direction);
      combatEffects.push({type:"impact",x:p.x,y:p.y,feet:p.feet,age:0,duration:.25});
      if(hit){recoverStone(p);hurtEnemy(hit.enemy,damage(1),p.direction);showMessage("¡Pedrada!");}
      if(activeDialogue)break;
    }
  }
  pebbles=pebbles.filter(p=>!p.done);
}
function projectileSurfaces(p){
  const base=colliders({y:p.feet-1,height:1});
  if(!wrapAt(p.feet))return base;
  // Projectiles can cross the seam farther than an actor's 64 px collision copy.
  const local=base.filter(c=>c.x>=0&&c.x<WORLD_WIDTH);
  return base.concat(local.filter(c=>c.x<pebbleRange()+32).map(c=>({...c,x:c.x+WORLD_WIDTH})),
    local.filter(c=>c.x+c.width>WORLD_WIDTH-pebbleRange()-32).map(c=>({...c,x:c.x-WORLD_WIDTH})));
}
let levelLoadError = "";
let agoraSurfaces = [], agoraFloor = 1;
let levelEnemies = [];
let professorFight = null, alcidesFight = null;
const professorSprite = new Image();
professorSprite.src = "./src/assets/sprites/b16_professor.png";
const levelTileImages = {};
const progression = {
  hasDash: false,
  story_agora_intro: false,
  story_farewell: false, story_b21_arrival: false, story_b21_end: false,
  story_b20_alcides: false, story_misky_rescue: false, story_misty_memory: false, story_b14_backpack: false,
  coliseo_julian_seen: false, intercampus_unlocked: false,
  intercampus_scent: false, intercampus_mice: false, intercampus_claw: false,
  intercampus_nachito: false, story_nachito_letter: false, backpack_second_pocket: false,
  story_agora_husky_encounter: false,
  story_agora_husky_defeated: false,
  suga: false,
  world_map: false,
  map_gadget: false,
  backpack: false,
  dashGateOpened: false,
  food: false,
  mouse_roster: false,
  mouse_split: false,
  mouse_charge: false, mouse_pogo: false, mouse_dash: false,
  b21_press: false, b21_circuit: false, copito_scent: true,
  b21_key: false,
  b20_clue: false,
  misty_roster: false,
  misty_claw: false, misty_dash: false,
  b14_arena_clear: false,
  b14_coliseo_clue: false,
  coliseo_suggestion_seen: false,
  coliseo_scene_seen: false,
  b16_permit_b19: false, b16_professor_defeated: false,
  b19_alcides_defeated: false, story_b19_aftermath: false, story_b19_reunion: false, b19_nachito_delivered: false,
};
let locked = !DEV_UNLOCK && !DEV_ENABLED && Date.now() < UNLOCK_DATE.getTime();
let paused = true;
let lastTime = performance.now();
let message = "";
let messageTimer = 0;
let shake = 0;
let introActive = true;
let titleScreenActive = true;
let initialPetAnnouncement=false;
let activeDialogue = null;
let flashbackRunning = false, devConsoleVisible = false, devMistyManual = false;
let dialogueLineIndex = 0;
let coliseoArrivalX = null;
const devOverlay = {
  hitboxes: false,
  collisions: false,
  coords: false,
  fps: false,
  state: false,
  invincible: false,
  speed: 240,
  fpsValue: 0,
};

function updateUnlockScreen() {
  locked = !DEV_UNLOCK && !DEV_ENABLED && Date.now() < UNLOCK_DATE.getTime();
  titleScreen.inert = locked;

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
    if (gameMenu.hidden && worldMapBox.hidden && inventoryBox.hidden && !postPanelOpen() && !titleScreenActive && !activeDialogue && !loadingLevel && !devConsoleVisible) paused = false;
  }
}

function loadSave() {
  try {
    const save = saveSlot.read();
    if (!save) return;
    runStats=loadRunStats(save.runStats);
    for(const id of save.completedMissions||[])if(missionById(id))completedMissions.add(id);
    rcCooldown=Math.max(0,Math.min(RC_COOLDOWN,Number(save.rcCooldown)||0));
    player.hasDash = Boolean(save.hasDash);
    for(const u of CAMPUS_UPGRADES)if(Array.isArray(save.collectedUpgrades)&&save.collectedUpgrades.includes(u.id))collectedUpgrades.add(u.id);
    player.maxHealth=stats().maxHealth;
    const savedHealth=Number(save.health??player.maxHealth);
    player.health=Number.isFinite(savedHealth)?Math.max(1,Math.min(player.maxHealth,Math.floor(savedHealth))):player.maxHealth;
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
    if(completedMissions.has("garden"))progression.jewel_quartz=true;
    if(gifts.finished(progression))progression.intercampus_unlocked=true;
    for(const [mission,id] of Object.entries(missionRewards))if(completedMissions.has(mission))progression["gadget_owned_"+id]=true;
    droneCooldown=Math.max(0,Math.min(60,Number(save.droneCooldown)||0));empCooldown=Math.max(0,Math.min(60,Number(save.empCooldown)||0));
    player.hasDash = progression.hasDash;
    syncCompanionDashFlags();
    if(progression.mouse_roster&&!("story_misky_rescue" in (save.progression||{})))progression.story_misky_rescue=true;
    // Saves created before narrative support must not replay the opening in later areas.
    if (currentArea !== "agora" || progression.hasDash || progression.backpack || progression.suga) {
      for (const flag of ["story_agora_intro","story_agora_husky_encounter","story_agora_husky_defeated"]) {
        if (!(flag in (save.progression || {}))) progression[flag] = true;
      }
    }
    if (progression.story_agora_intro || currentArea !== "agora") progression.story_farewell = true;
    if (visited.has("bloque_21") || currentArea !== "agora") progression.story_b21_arrival = true;
    if (progression.b20_clue) progression.story_b21_end = true;
    if (progression.b14_coliseo_clue && !("story_misty_memory" in (save.progression||{}))) progression.story_misty_memory = progression.story_b14_backpack = true;
    // Legacy saves already holding the permit must not repeat the new boss.
    if(progression.b16_permit_b19)progression.b16_professor_defeated=true;
    saveCheckpointId = save.checkpointId || null;
    campusWalk=restoreCampusWalk(save.campusWalk,currentArea);
    money = Math.max(0,Number(save.money)||0);
    enemyLoot=restoreEnemyLoot(save.enemyLoot);
    equippedGadget=GADGET_IDS.includes(save.equippedGadget)&&ownedGadget(save.equippedGadget)?save.equippedGadget:null;
    equippedGadget2=progression.backpack_second_pocket&&GADGET_IDS.includes(save.equippedGadget2)&&ownedGadget(save.equippedGadget2)&&save.equippedGadget2!==equippedGadget?save.equippedGadget2:null;
    for(const id of save.defeatedEnemies||[])defeatedEnemies.add(id);
    Object.assign(objectHits,save.objectHits||{});
    mistyMode=Boolean(progression.misty_roster&&save.mistyMode);
    barrierCooldown=Math.max(0,Math.min(15,Number(save.barrierCooldown)||0));
    pebbleCooldown=Math.max(0,Math.min(stats().pebbleCooldown,Number(save.pebbleCooldown)||0));
    for(const area of save.visited || []) if(LEVEL_PATHS[area]) visited.add(area);
    visited.add(currentArea);
    mouseMode = !mistyMode && Boolean(progression.mouse_roster && save.mouseMode !== false);
    split = mouseMode && Boolean(save.split);
    foodKills = progression.food ? Math.max(0, Math.min(FOOD_KILLS, Math.floor(Number(save.foodKills) || 0))) : 0;
    sugaCooldown = progression.suga ? Math.max(0, Math.min(stats().sugaCooldown, Number(save.sugaCooldown) || 0)) : 0;
    for (const id of save.collectedCoins || []) collectedCoins.add(id);
    // Old integration saved coordinates in the wrong coordinate system.
    if (!saveCheckpointId) { campusWalk=null;currentArea = "agora"; progression.world_map = progression.map_gadget = progression.backpack = false; progression.dashGateOpened = false; }
  } catch {
    if(!TUTORIAL_MODE&&saveSlot.isCurrent())localStorage.removeItem(ACTIVE_SAVE_KEY);
  }
}

function saveGame() {
  const origin=interior?.origin||sideOrigin;
  if(TUTORIAL_MODE||resetPending||!saveSlot.isCurrent())return;
  entryStarted=true;
  syncCompanionDashFlags();
  saveSlot.write({
      hasDash: player.hasDash,
      health: defeatMotion?.restoreHealth?player.maxHealth:player.health,
      collectedUpgrades:[...collectedUpgrades],
      checkpointX: origin?.x??player.checkpointX,
      checkpointY: origin?.y??player.checkpointY,
      area: origin?.area??currentArea,
      checkpointId: origin?.checkpoint??saveCheckpointId,
      campusWalk:sideOrigin?sideOrigin.walk:campusWalk?{x:campusWalk.x,y:campusWalk.y,fromArea:campusWalk.fromArea,fromExit:campusWalk.fromExit}:null,
      runStats:{...runStats},completedMissions:[...completedMissions],rcCooldown,droneCooldown,empCooldown,
      money, enemyLoot:Object.fromEntries(enemyLoot), equippedGadget, equippedGadget2, defeatedEnemies:[...defeatedEnemies], objectHits:{...objectHits}, barrierCooldown, pebbleCooldown, collectedCoins: [...collectedCoins], foodKills, sugaCooldown,
      progression: { ...progression }, visited:[...visited], ...(inPool()?sideOrigin.team:{mouseMode,mistyMode,split}),
  });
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

// Character identities stay independent of movement slots and map plate IDs.
// Misky is the persistent primary mouse; R creates/rejoins Algodón.
const PRIMARY_MOUSE = "misky", CLONE_MOUSE = "algodon";
const ACTOR_NAMES = {copito:"Copito",misty:"Misty",misky:"Misky",algodon:"Algodón",suga:"Suga"};
function activeActors() { return droneTargeting&&drone?[drone]:partner ? [player, partner] : [player]; }
function actorId(actor) {
  if(actor===player&&inPool())return sideRun.racer;
  if(actor===drone)return "drone";
  if(actor===partner&&partner)return CLONE_MOUSE;
  return mouseMode?PRIMARY_MOUSE:mistyMode?"misty":"copito";
}
function actorName(actor) { return ACTOR_NAMES[actorId(actor)]||"Minidron"; }
function mouseActor(id) { return mouseMode?(id===PRIMARY_MOUSE?player:id===CLONE_MOUSE?partner:null):null; }
function centerX(actor) { return actor.x + actor.width / 2; }
function soundPoint(actor){return {x:centerX(actor),y:actor.y+actor.height/2};}
const isHusky=e=>e.kind==="husky"||e.kind==="husky_puppy";
const isAlcidesBot=e=>typeof e.kind==="string"&&e.kind.startsWith("alcidesbot_");
function announcePet(){
  const id=actorId(player);
  playGameSound(id==="copito"?"copito_bark":id==="misty"?"misty_meow":"mouse_squeak");
}
function barkHusky(e){
  if(e.barkCooldown>0)return;
  e.barkCooldown=1.3;
  playGameSound("husky_bark",[soundPoint(e)],.9,e.kind==="husky_puppy"?1.25:1);
}
function updateEnemyVoice(e,dt,moving){
  if(isHusky(e)){
    e.barkCooldown=Math.max(0,(e.barkCooldown||0)-dt);
    const near=activeActors().some(a=>actorDistance(e,a)<=220&&Math.abs(a.y+a.height-e.y-e.height)<=65);
    if(!near){e.audioAlerted=false;return;}
    if(!e.audioAlerted&&(e.mode==="chase"||e.meleeAttack)){
      e.audioAlerted=true;barkHusky(e);
    }
  }else if(moving&&isAlcidesBot(e)){
    // One subdued clink per walking cycle, never on every simulation frame.
    e.metalStepDistance=(e.metalStepDistance||0)+Math.abs(e.vx)*dt;
    if(e.metalStepDistance>=30){
      e.metalStepDistance%=30;
      const near=activeActors().some(a=>actorDistance(e,a)<=160&&Math.abs(a.y+a.height-e.y-e.height)<=48);
      if(near)playGameSound("robot_step",[soundPoint(e)],.7,e.mode==="chase"?1.12:.94);
    }
  }
}
function actorDistance(a,b) { return Math.abs(deltaX(centerX(a),centerX(b),a.y+a.height)); }
function actorOverlap(a,b) {
  if(!wrapsActor(a)||!wrapsActor(b))return rectsOverlap(a,b);
  const bx=centerX(a)+deltaX(centerX(b),centerX(a),a.y+a.height)-b.width/2;
  return rectsOverlap(a,{...b,x:bx});
}

// Companion dash is an innate ability after rescue, independent of the map,
// Copito's orb, Misty's claw and the optional Long Dash gadget. Keep legacy
// flags in sync for existing map requirements, dev commands and old saves.
function syncCompanionDashFlags(){
  if(progression.mouse_roster)progression.mouse_dash=true;
  if(progression.misty_roster)progression.misty_dash=true;
}
function canActorDash(actor){
  if(actor===partner||mouseMode)return Boolean(progression.mouse_roster);
  if(mistyMode)return Boolean(progression.misty_roster);
  return player.hasDash;
}
function resetActorDash(actor){
  actor.dashReady=true;
  actor.dashTimer=0;
}
function actorDashSpeed(){return equipped("long_dash")?850:707.2;}
function beginActorDash(actor,requested){
  if(!requested||actor.hurtTimer>0||actor.dashTimer>0||!actor.dashReady||!canActorDash(actor))return false;
  const companion=actor===partner||mouseMode,longDash=equipped("long_dash");
  releaseRootTrap(actor);
  actor.dashTimer=longDash?(companion?.67:.70):(companion?.30:.42);
  actor.dashReady=false;actor.grounded=false;actor.vy=0;actor.manualPogo=false;
  emitEffect("dash",actor,{duration:.25,long:equipped("long_dash")});
  playGameSound("dash",[],1,equipped("long_dash")?.88:1.15);
  return true;
}
function updateActorDash(actor,wasDashing,dt){
  if(wasDashing)actor.dashTimer=actor.vx===0?0:Math.max(0,actor.dashTimer-dt);
  if(actor.grounded){resetActorDash(actor);actor.extraJump=false;}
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
  syncCompanionDashFlags();
  player.hasDash = Boolean(progression.hasDash);
}
function isGateOpen(gate) {
  if(sideRun&&gate.properties.missionTask)return gate.open>=1;
  return requirementsMet(gate.properties.requires);
}
function followRace(){
  camera.x=Math.max(0,Math.min(WORLD_WIDTH-viewWidth(),centerX(player)-viewWidth()*.32));
  camera.y=WORLD_HEIGHT-viewHeight()-20;
}
function snapCamera() {
  if(interior){camera.x=camera.y=0;return;}
  if(inPool()){followRace();return;}
  const target = focusMouse && partner ? partner : player;
  camera.x = wrapsActor(target) ? target.x-CAM_W*.42 : Math.max(0, Math.min(WORLD_WIDTH - CAM_W, target.x - CAM_W * .42));
  camera.y = Math.max(0, Math.min(WORLD_HEIGHT - CAM_H, target.y - CAM_H * .55));
}
function placeAt(point) {
  player.rest=0;
  player.x = point.x - player.width / 2;
  player.y = point.y - player.height;
  player.vx = player.vy = player.dashTimer = 0;
  player.grounded = true; player.rootTrap=null; player.manualPogo=false; player.extraJump=false; resetActorDash(player); dropTimer = 0;
}
async function switchLevel(area, spawnId = null, preserveCheckpoint = false, cinematic = false) {
  if (defeatMotion||interior||TUTORIAL_MODE||resetPending||!saveSlot.isCurrent()||!LEVEL_PATHS[area] || loadingLevel) return false;
  if(area==="bloque_16"&&!progression.misty_roster&&!progression.mouse_roster){
    showMessage("Copito espera en la entrada. Rescata a Misty o a los ratones.",4);return false;
  }
  const enteredFromCampus=!!campusWalk&&cinematic;
  loadingLevel = true;
  const transition=cinematic&&new URLSearchParams(location.search).get("debugLevel")!=="1"?startEntry(area,progression):null;
  scentGuideTime=0;scentGuide=null;puzzleAnimations.clear();
  preloadAreaPortraits(area);
  levelLoadError = "";
  try {
    const next = await loadTiledMap(LEVEL_PATHS[area]);
    if(area==="bloque_14") void preloadXamanthaFlashback();
    if(!gadgetCatalog.length){
      try{const response=await fetch("./src/assets/items/gadgets.json",{cache:"no-cache"});if(response.ok)gadgetCatalog=(await response.json()).items.filter(i=>i.stock==="julian_shop"||i.stock==="mission_reward");}catch{}
    }
    const ts = next.map.tilesets?.[0];
    const image = new Image();
    image.src = new URL(ts.image, new URL(LEVEL_PATHS[area], location.href)).href;
    await image.decode();
    await Promise.all([campusArtReady,rootedSpritesReady]); // prepare textures before gameplay
    levelTileImages[area] = image;
    const saved = preserveCheckpoint && Object.values(next.objects).flat().find(item => item.id === saveCheckpointId && ((next.objects.checkpoint||[]).includes(item)||(next.objects.spawn||[]).includes(item)||(next.objects.worldExit||[]).includes(item)));
    const spawn = saved || [...(next.objects.spawn||[]),...(next.objects.worldExit||[])].find(item => item.id === spawnId) || next.objects.spawn?.[0];
    if (!spawn) throw new Error("Falta el punto de inicio del mapa");
    if (area === "agora") {
      try {
        const response = await fetch("./src/assets/maps/agora/agora_progression.json");
        if (response.ok) agoraSurfaces = (await response.json()).surfaces || [];
      } catch { agoraSurfaces = []; }
    }
    if(resetPending||!saveSlot.isCurrent())return false;
    clearCombatVisuals();
    next.objects.upgrade=upgradesFor(area);
    next.furniture=furnitureFor(area);
    activeLevel = next;
    securityCameras=createSecurityCameras(next.objects.securityCamera);
    currentArea = area;
    if(!preserveCheckpoint)campusWalk=null;
    WORLD_WIDTH = next.width; WORLD_HEIGHT = next.height;
    professorFight=null;alcidesFight=null;
    levelEnemies = (next.objects.enemy || []).map(item => ({
      x: item.x - 12, y: item.y - 26, width: 24, height: 26,
      kind: item.properties.kind||item.properties.enemyType, vx: 45, vy:0, health: enemyHealth(item.properties.kind||item.properties.enemyType), alive: !defeatedEnemies.has(area+":"+item.id), persistent:!!item.properties.persistentDefeat, spawnX:item.x-12, spawnY:item.y-26,
      id: item.id, respawnSeconds: Number(item.properties.respawnSeconds)||0, respawnTimer:0, direction: 1, mode: "patrol", hurtTimer: 0, turnTimer: 0, knockback: 0, reward: enemyCoinReward(item.properties.kind||item.properties.enemyType), patrolMin: item.x - 48, patrolMax: item.x + 48,
    }));
    const professor=levelEnemies.find(e=>e.kind==="professor");
    if(professor)Object.assign(professor,{width:44,height:68,x:professor.spawnX+12-22,y:professor.spawnY+26-68,health:PROFESSOR_HP,alive:false});
    const alcides=levelEnemies.find(e=>e.kind==="alcides");
    if(alcides)Object.assign(alcides,{width:40,height:64,x:alcides.spawnX+12-20,y:alcides.spawnY+26-64,health:ALCIDES_HP,alive:false});
    scout = false; focusMouse = false; puzzleHold = {}; checkpointContacts.clear();
    // Once rescued, the duo is a global playable roster; portals do not change selection.
    if(!progression.mouse_roster) mouseMode=false;
    if(!progression.misty_roster)mistyMode=false;
    if(area==="bloque_16"&&!mouseMode&&!mistyMode){
      if(progression.misty_roster)mistyMode=true;
      else if(progression.mouse_roster){mouseMode=true;split=true;}
      else throw new Error("Rescata al equipo antes de entrar");
    }
    checkArena();
    split=mouseMode && split;
    setBody(mouseMode);
    partner=null; visited.add(area);
    sugaCast = null;barrierTimer=0;
    placeAt(spawn);
    if (area === "agora") agoraFloor = agoraFloorAt(player, agoraSurfaces, next.tileSize);
    coliseoArrivalX = area==="coliseo"?centerX(player):null;
    player.hurtTimer=player.knockback=player.invulnerable=player.respawnProtection=player.attackTimer=0;
    saveCheckpointId = spawn.id;
    player.checkpointX = player.x; player.checkpointY = player.y;
    if (split&&!campusWalk) createPartner();
    snapCamera();
    if(enteredFromCampus)beginEntrance();
    saveGame();
    return true;
  } catch (error) {
    levelLoadError = error.message;
    showMessage("No se pudo abrir el nivel: "+levelLoadError,4);
    return false;
  } finally {
    if(transition)await transition.finish();
    loadingLevel = false;
    pressed.clear(); keys.clear();
  }
}
function colliders(actor=focusMouse&&partner?partner:player) {
  if (!activeLevel) return [];
  const base = activeLevel.solid.concat(activeLevel.oneway,activeLevel.furniture||[],
    (activeLevel.objects.abilityGate || []).filter(g => !isGateOpen(g)),
    professorFight ? arenaWalls(professorFight.arena) : [], alcidesFight ? arenaWalls(alcidesFight.arena) : []);
  if(!wrapsActor(actor)) return base;
  const seam=base.filter(c=>currentArea!=="bloque_14"||c.y>=1344);
  return base.concat(seam.filter(c=>c.x<64).map(c=>({...c,x:c.x+WORLD_WIDTH})),seam.filter(c=>c.x+c.width>WORLD_WIDTH-64).map(c=>({...c,x:c.x-WORLD_WIDTH})));
}

function touchingWall(actor,dir){
  if(!equipped("wall_grip")||!dir)return false;
  return colliders(actor).some(c=>c.kind==="solid" && actor.y+actor.height-5>c.y && actor.y+5<c.y+c.height &&
    Math.abs(dir>0?actor.x+actor.width-c.x:actor.x-(c.x+c.width))<2);
}
function jumpActor(actor, jump, direction, speed){
  if(actor.grounded){actor.extraJump=false;}
  if(!jump||actor.hurtTimer||actor.rootTrap)return;
  if(actor.grounded){actor.vy=-speed;actor.grounded=false;actor.manualPogo=false;}
  else if(touchingWall(actor,direction)){actor.vy=-speed;actor.grounded=false;actor.manualPogo=false;emitEffect("wall",actor,{x:centerX(actor)+direction*actor.width/2,direction,duration:.36});playGameSound("wall_grip");}
  else if(equipped("double_jump")&&!actor.extraJump){actor.extraJump=true;actor.vy=-speed;actor.grounded=false;actor.manualPogo=false;emitEffect("double_jump",actor,{y:actor.y+actor.height,duration:.40});playGameSound("double_jump");}
}
function beginManualPogo(actor){
  if(actor.hurtTimer||actor.rootTrap)return;
  if(actor===player)dropTimer=.24;else actor.dropTimer=.24;
  if(!actor.manualPogo){playGameSound("slash",[],.85,1.12);actor.manualPogo=true;actor.manualPogoAge=0;actor.pogoTimer=0;actor.pogoEnemyId=null;cancelActorStrike(actor);actor.throwTimer=0;}
  actor.grounded=false;actor.dashTimer=0;actor.vy=Math.max(actor.vy,280);
}
function activateBarrier(){
  if(!equipped("barrier"))return;
  if(barrierCooldown>0){showMessage("Barrera recargando");return;}
  barrierTimer=2;barrierCooldown=15;playGameSound("barrier");for(const a of activeActors())emitEffect("barrier",a,{duration:.4});showMessage("Barrera activa");saveGame();
}
function moveAndCollide(entity, dt, surfaces=null) {
  const penetrates=c=>entity.x+entity.width>c.x+1e-7&&entity.x<c.x+c.width-1e-7&&entity.y+entity.height>c.y+1e-7&&entity.y<c.y+c.height-1e-7;
  entity.x += entity.vx * dt;
  for (const collider of (surfaces??colliders(entity))) {
    if (collider.kind === "oneway") continue;
    if (!penetrates(collider)) continue;
    if (entity.vx > 0) entity.x = collider.x - entity.width;
    else if (entity.vx < 0) entity.x = collider.x + collider.width;
    entity.vx = 0;
  }

  if(wrapsActor(entity)){
    const center=entity.x+entity.width/2;
    if(center<0||center>=WORLD_WIDTH)entity.x=mod(center,WORLD_WIDTH)-entity.width/2;
  }
  const previousBottom = entity.y + entity.height, descending=entity.vy>0;
  entity.y += entity.vy * dt;
  entity.grounded = false;
  for (const collider of (surfaces??colliders(entity))) {
    if (collider.kind === "oneway" && (
      ((entity === player ? dropTimer : entity.dropTimer || 0) > 0) || entity.vy <= 0 ||
      previousBottom > collider.y + 2 ||
      entity.y + entity.height < collider.y
    )) continue;
    if (!penetrates(collider)) continue;
    if (entity.vy > 0) {
      entity.y = collider.y - entity.height;
      entity.grounded = true;
    } else if (entity.vy < 0) {
      entity.y = collider.y + collider.height;
    }
    entity.vy = 0;
  }
  if(descending&&(entity===player||entity===partner)&&!entity.hurtTimer&&!entity.rootTrap){
    const e=stompedEnemy(entity,previousBottom,entity.y+entity.height,levelEnemies,
      (a,b)=>deltaX(a,b,previousBottom));
    if(e)bounceOnEnemy(entity,e);
  }
  if(!wrapsActor(entity))entity.x=Math.max(0,Math.min(WORLD_WIDTH-entity.width,entity.x));
}

function checkArena(){
  if(currentArea!=="bloque_14")return;
  const arena=levelEnemies.filter(e=>e.persistent);
  if(arena.length===12&&arena.every(e=>!e.alive)&&!progression.b14_arena_clear){
    grantFlags("b14_arena_clear");showMessage("¡Arena superada! Rescata a Misty con E.",5);
  }
}
function flashDamage(actor,direction,particles=true){
  markImpact(actor,direction);
  if(particles)emitEffect("damage",actor,{direction,duration:.31});
}
function hurtEnemy(e,amount,direction){
  const before=e.health;
  const landed=applyEnemyDamage(e,amount,direction);
  if(landed&&(e.health<before||!e.alive||e.kind===TRAINING_DUMMY_KIND))flashDamage(e,direction);
  return landed;
}
function dropEnemyReward(e){
  if(TUTORIAL_MODE)return;
  const coins=createEnemyLoot(e);
  if(!coins.length)return;
  const area=lootArea(),list=enemyLoot.get(area);
  if(list)list.push(...coins);else enemyLoot.set(area,coins);
}
function updateEnemyLoot(dt,collect=true){
  if(lootPickup){lootPickup.age+=dt;if(lootPickup.age>=.75)lootPickup=null;}
  const area=lootArea(),coins=enemyLoot.get(area);
  if(!coins?.length)return;
  const actors=collect?activeActors():[],magnet=collect&&equipped("magnet");
  const surfaces=new Map();
  let gained=0,collector=null;
  for(let i=coins.length-1;i>=0;i--){
    const c=coins[i],point=()=>({x:c.x+c.width/2,y:c.y+c.height});
    const p0=point(),distance=a=>Math.hypot(deltaX(centerX(a),p0.x,a.y+a.height),a.y+a.height-p0.y);
    const target=magnet&&enemyCoinReady(c)?actors.filter(a=>distance(a)<=WHIP_RANGE).sort((a,b)=>distance(a)-distance(b))[0]:null;
    if(target){
      c.age+=dt;
      const dx=deltaX(centerX(target),p0.x,target.y+target.height),dy=target.y+target.height-p0.y;
      const scale=Math.min(1,420*dt/(Math.hypot(dx,dy)||1));
      c.x+=dx*scale;c.y+=dy*scale;
      if(wrapAt(c.y+c.height))c.x=mod(c.x+c.width/2,WORLD_WIDTH)-c.width/2;
      c.vx=c.vy=0;c.rest=false;
    }else{
      advanceEnemyCoin(c,dt,(coin,step)=>{
        const key=wrapsActor(coin);
        if(!surfaces.has(key))surfaces.set(key,colliders(coin));
        moveAndCollide(coin,step,surfaces.get(key));
      },WORLD_HEIGHT);
    }
    if(!enemyCoinReady(c))continue; // Never collect before the visible bounce.
    const p=point(),actor=actors.find(a=>actorNear(a,p,16));
    if(actor){gained+=c.value;collector=actor;coins.splice(i,1);}
  }
  if(!coins.length)enemyLoot.delete(area);
  if(gained){
    money+=gained;
    lootPickup={actor:collector,value:gained+(lootPickup?.actor===collector&&lootPickup.age<.35?lootPickup.value:0),age:0};
    saveGame();
  }
}
function applyEnemyDamage(e, amount, direction) {
  if (!e.alive) return false;
  if(e.kind==="cafeteria"){
    if(e.hurtTimer>0)return false;
    e.health=Math.max(0,e.health-amount);e.hurtTimer=.2;
    if(!e.health){
      e.alive=false;e.shots=[];sugaCast=null;runStats.kills++;
      if(!progression.luz_won)dropEnemyReward(e);
      progression.luz_won=true;saveGame();
      openDialogue({name:"Doña Luz",portrait:"./src/assets/postgame/luz_face.webp",lines:[
        "Ay, está bien, mis cielos. Les empaco las arepitas para el camino.",
        "En ese cofrecito está el anillo de Xamantha. Se le cayó cuando vino a almorzar. ¿Me le dan un abrazo?"
      ]});
    }
    return true;
  }
  if(e.kind===TRAINING_DUMMY_KIND){
    e.flashTimer=.18;showMessage("¡Golpe de práctica!",1);return true;
  }
  if(e.kind===CAPSULE_KIND){
    if(!destroyCapsule(e))return false;
    playGameSound("robot_clank",[soundPoint(e)],.85,.86);
    emitEffect("capsuleBreak",e,{x:centerX(e),feet:e.y+e.height,duration:CAPSULE.break});return true;
  }
  if(e.kind==="alcides"){
    if(!alcidesFight||e.hurtTimer>0)return false;
    e.health=Math.max(0,e.health-amount);e.hurtTimer=.18;
    if(!e.health){
      clearAlcidesSummons();e.alive=false;alcidesFight=null;sugaCast=null;
      if(!TUTORIAL_MODE)runStats.kills++;
      if(!progression.b19_alcides_defeated)dropEnemyReward(e);
      grantFlags("b19_alcides_defeated");saveGame();
      playStory("b19Aftermath","story_b19_aftermath",()=>showMessage("Acércate a Xamantha",5));
    }
    return true;
  }
  if(e.kind==="professor"){
    if(!professorFight || e.hurtTimer>0)return false;
    e.health=Math.max(0,e.health-amount);e.hurtTimer=.18;
    if(!e.health){
      e.alive=false;professorFight=null;sugaCast=null;
      if(!TUTORIAL_MODE)runStats.kills++;
      if(!progression.b16_professor_defeated)dropEnemyReward(e);
      grantFlags("b16_professor_defeated");saveGame();
      openDialogue({name:"PROFESOR",portrait:"./src/assets/portraits/b16_professor.png",lines:["¡Está bien, está bien! Llévense los permisos del Bloque 19. ¡Pero fuera de mi laboratorio!"],onClose:()=>showMessage("Recoge los permisos con E",5)});
    }
    return true;
  }
  if(e.health<=amount){
  if(e.kind===LASER_BOT_KIND)cancelBotLaser(e);
  if(e.kind===PLANTER_KIND)cancelWhip(e);
}

if(e.meleeAttack)cancelEnemyMelee(e);
  if(isAlcidesBot(e))playGameSound("robot_clank",[soundPoint(e)],.95,e.health<=amount?.84:1.06);
  e.health = Math.max(0, e.health - amount);
  e.hurtTimer = .48;
  e.knockback = direction * 145;
  e.vx = e.knockback;
  e.mode = "hurt";
  if (e.health === 0) {
    e.alive = false;
    if(!TUTORIAL_MODE)runStats.kills++;
    e.respawnTimer=e.respawnSeconds;
    if(e.persistent)defeatedEnemies.add(currentArea+":"+e.id);
    dropEnemyReward(e);
    if(e.summoned){saveGame();return true;}
    if (progression.food) {
      foodKills = Math.min(FOOD_KILLS, foodKills + 1);
      if (foodKills === FOOD_KILLS) showMessage("Ración lista · pulsa H");
      else showMessage("Comida: " + foodKills + "/" + FOOD_KILLS);
    } else showMessage("Enemigo derrotado");
    if (currentArea === "agora" && e.id === "enemy_1" && !progression.backpack) {
      playAgoraStory("firstHuskyDefeated", "story_agora_husky_defeated");
    }
    if(!drone)checkArena();saveGame();
  }
  return true;
}
function bounceOnEnemy(actor,e){
  if(!TUTORIAL_MODE)runStats.pogos++;
  // Only a downward foot crossing triggers this; side contact stays dangerous.
  if(!actor.manualPogo)playGameSound("slash",[],.9,1.12);
  actor.y=e.y-actor.height-.5;actor.vy=-380;actor.grounded=false;actor.dashTimer=0;
  actor.manualPogo=false;actor.pogoEnemyId=e.id;actor.pogoTimer=POGO_DURATION;actor.throwTimer=0;
  cancelActorStrike(actor);actor.attackTimer=MELEE_DURATION;
  actor.dashReady=true;actor.extraJump=false;
  hurtEnemy(e,damage(1),actor.facing);
  emitEffect("pogo",actor,{y:e.y,duration:POGO_DURATION});
  if(e.kind===TRAINING_DUMMY_KIND)showMessage("¡POGO! Impulso recuperado",1.3);
}
function stompProtects(actor,e){return actor.pogoEnemyId===e.id&&actor.pogoTimer>0;}

function clawObject(actor){
  if(!mistyMode||actor!==player||!progression.misty_claw)return false;
  const objects=[...(activeLevel.objects.breakable||[]),...(activeLevel.objects.fantasyAlarmBot||[])];
  const target=objects.find(o=>!requirementsMet(o.properties.sets)&&actorNear(actor,o,56)&&actor.facing*deltaX(o.x,centerX(actor),actor.y+actor.height)>=-12);
  if(!target)return false;
  const p=target.properties;
  if(!requirementsMet(p.requires||p.requiresFlags)){showMessage(currentArea==="intercampus"?"Primero activa las placas con los ratones":"Primero desactiva el ojo mágico con los ratones");return true;}
  if(p.actor!=="misty"||p.hitType!=="claw")return false;
  const id=currentArea+":"+target.id;
  objectHits[id]=Math.min(p.hits,(objectHits[id]||0)+1);
  emitEffect("chips",actor,{x:target.x,y:target.y-20});
  pulsePuzzle(target.id);
  if(objectHits[id]===p.hits){grantFlags(p.sets);showMessage(target.id==="tutorial_crate"?"¡Caja de práctica abierta!":target.id==="b14_safe"?"¡Caja abierta! Pulsa E para recoger la mochila.":target.id==="intercampus_crate"?"¡Caja abierta! Recupera a Nachito con E.":"¡Alarma de fantasía rota!",4);}
  else showMessage("Garra de Misty · "+objectHits[id]+"/"+p.hits);
  saveGame();return true;
}
function playerAttack(actor=player) {
  // An escape slash is always available, even during the normal melee cooldown.
  // It cuts the vines instead of granting a free damaging strike or parry.
  if(releaseRootTrap(actor)){
    actor.attackCooldown=Math.max(actor.attackCooldown||0,meleeCooldown());
    actor.attackTimer=MELEE_DURATION;
    playGameSound("slash",[],1,actor===partner||mouseMode?1.12:1);
    return;
  }
  if (actor.attackTimer > 0 || actor.attackCooldown > 0 || actor.hurtTimer > 0) return;
  actor.attackCooldown=meleeCooldown();
  actor.attackTimer=MELEE_DURATION;
  const box=meleeHitbox(actor,mouseMode),id=++strikeSerial;
  actor.strike={id,box,direction:actor.facing,feet:actor.y+actor.height,remaining:MELEE_DURATION,hitIds:[]};
  emitEffect("slash",actor,{box,id:actorId(actor),duration:MELEE_DURATION,strikeId:id});
  playGameSound("slash",[],1,actor===partner||mouseMode?1.12:1);
  // Clashes take priority over damage; the claw puzzle remains a melee action.
  for(const h of currentHazards())if(parryWithStrike(actor,h))return;
  if(hitMissionClaw(actor)||clawObject(actor)){actor.strike=null;return;}
  resolvePlayerStrike(actor);
}
function throwPebble(actor=player){
  if(!actor||actor.rootTrap||!equipped("pebble")||actor.hurtTimer>0||actor.attackTimer>0)return false;
  if(pebbleCooldown>0)return false;
  const surfaces=colliders(actor),support=actorSupport(actor,surfaces);
  if(!support){showMessage("Pedrada: desde una plataforma",1);return false;}
  const target=levelEnemies.filter(e=>e.alive&&sharedPlatform(actor,e,surfaces)&&actor.facing*deltaX(centerX(e),centerX(actor),actor.y+actor.height)>=0&&actorDistance(actor,e)<=pebbleRange())
    .sort((a,b)=>actorDistance(actor,a)-actorDistance(actor,b))[0];
  const aim=target?{x:centerX(actor)+deltaX(centerX(target),centerX(actor),actor.y+actor.height),y:target.y+target.height/2}:null;
  const projectile=createPebble(actor,aim,support,pebbleRange());
  projectile.preview=clipLaser(projectile.origin,projectile.end,projectileSurfaces(projectile));
  pebbles.push(projectile);actor.throwTimer=.32;actor.attackTimer=.32;
  pebbleCooldown=stats().pebbleCooldown;saveGame();return true;
}

function consumeFood() {
  if (!progression.food) { showMessage("Aún no tienes comida"); return; }
  if (foodKills < FOOD_KILLS) { showMessage("Comida: "+foodKills+"/"+FOOD_KILLS+" enemigos"); return; }
  if (player.health >= player.maxHealth) { showMessage("Ya tienes toda la vida"); return; }
  player.health = Math.min(player.maxHealth, player.health + 1);
  playGameSound("heal");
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
function nearHealingCheckpoint(actor=player) {
  return activeActors().includes(actor) && (activeLevel?.objects.checkpoint || []).some(cp =>
    requirementsMet(cp.properties.requires) &&
    actor.grounded && actorNear(actor, cp, 24));
}
function summonSuga(actor=player) {
  if (!actor || !activeActors().includes(actor)) return;
  if (!progression.suga) { showMessage("Aún no has encontrado a Suga"); return; }
  if (sugaCast) return;
  if (nearHealingCheckpoint(actor)) {
    if (player.health >= player.maxHealth) { showMessage("Suga: ¡ya estás bien!"); return; }
    sugaCast = { type:"heal", time:0, x:centerX(actor)+22*actor.facing,
      feet:actor.y+actor.height, direction:-actor.facing, actor, actorName:actorName(actor), applied:false };
    playGameSound("suga_meow");
    showMessage("Suga está curando a "+actorName(actor));
    return;
  }
  if (sugaCooldown > 0) { showMessage("Suga descansa"); return; }
  const surfaces = colliders(actor), airborne=!actor.grounded;
  const actorFeet=actor.y+actor.height;
  const below=airborne?surfaces.filter(c=>c.y>=actorFeet-2&&c.y-actorFeet<=240&&centerX(actor)>=c.x&&centerX(actor)<c.x+c.width)
    .sort((a,b)=>a.y-b.y)[0]:null;
  const target=levelEnemies.filter(e=>e.alive&&e.kind!==CAPSULE_KIND&&actorDistance(actor,e)<=200&&
    (airborne?below&&actorSupport(e,surfaces)===below&&e.y>=actor.y:sharedPlatform(actor,e,surfaces)))
    .sort((a,b)=>actorDistance(actor,a)-actorDistance(actor,b))[0];
  if(!target){showMessage(airborne?"Suga: no hay enemigo debajo":"Suga: no hay enemigo en esta plataforma");return;}
  const support=actorSupport(target,surfaces), center=centerX(target);
  const rear=-target.direction||-1;
  const bound=x=>Math.max(support.x+8,Math.min(support.x+support.width-8,x));
  const attackX=bound(center+rear*26);
  if(!airborne&&Math.abs(attackX-center)<12){showMessage("Suga no tiene espacio detrás del enemigo");return;}
  const x=airborne?center:bound(center+rear*88);
  sugaCast={type:airborne?"pogo":"attack",stage:airborne?"pogo":"walk",time:0,stageTime:0,x,
    feet:airborne?target.y-84:target.y+target.height,direction:airborne?(actor.facing||1):Math.sign(center-x)||1,
    target,support,rear,actorName:actorName(actor),applied:false};
  sugaCooldown=stats().sugaCooldown;
  playGameSound("suga_meow");
  saveGame();
}
function updateSupport(dt) {
  sugaCooldown = Math.max(0, sugaCooldown-dt);
  barrierTimer=Math.max(0,barrierTimer-dt);barrierCooldown=Math.max(0,barrierCooldown-dt);
  const wasPebbleCooldown=pebbleCooldown;pebbleCooldown=Math.max(0,pebbleCooldown-dt);
  if(wasPebbleCooldown>0&&!pebbleCooldown)saveGame();
  if(!sugaCast)return;
  const cast=sugaCast;cast.time+=dt;cast.stageTime=(cast.stageTime||0)+dt;
  if(cast.type==="heal"){
    if(!cast.applied&&cast.time>=.36){
      cast.applied=true;
      if(nearHealingCheckpoint(cast.actor)){const restored=player.health<player.maxHealth;player.health=player.maxHealth;if(restored)playGameSound("heal");showMessage(mouseMode?"¡Suga recuperó toda la vida compartida!":"¡Suga te recuperó toda la vida!");saveGame();}
      else showMessage("La curación se canceló: vuelve al checkpoint");
    }
    if(cast.time>=1.44)sugaCast=null;
    return;
  }
  const e=cast.target,s=cast.support;
  const support=actorSupport(e,colliders(e));
  const reachable=e.alive&&support&&support.y===s.y&&Math.abs(deltaX(support.x,s.x,s.y))<2&&support.width===s.width;
  if(!cast.applied&&!reachable){sugaCast=null;return;}
  if(cast.type==="pogo"){
    const fall=.44, rebound=.30;
    if(!cast.applied){
      cast.x=centerX(e);
      cast.feet=e.y-84*(1-Math.min(1,cast.time/fall));
      if(cast.time>=fall){
        if(!TUTORIAL_MODE)runStats.pogos++;
        cast.applied=true;cast.impactFeet=e.y;cast.stage="rebound";cast.stageTime=0;
        playGameSound("slash",[],1,.9);hurtEnemy(e,damage(3),cast.direction);emitEffect("pogo",e,{x:cast.x,y:cast.impactFeet,feet:cast.impactFeet,duration:.30});
      }
    }else cast.feet=cast.impactFeet-30*Math.sin(Math.min(1,cast.stageTime/rebound)*Math.PI/2);
    if(cast.time>=fall+rebound)sugaCast=null;
    return;
  }
  if(cast.stage==="walk"){
    const dest=Math.max(s.x+8,Math.min(s.x+s.width-8,centerX(e)+cast.rear*26));
    const dx=dest-cast.x;
    cast.x+=Math.sign(dx)*Math.min(Math.abs(dx),260*dt);
    cast.direction=Math.sign(dx)||cast.direction;
    if(Math.abs(dest-cast.x)<=2){
      cast.stage="attack";cast.stageTime=0;cast.direction=Math.sign(centerX(e)-cast.x)||1;
    }else if(cast.time>1.35){sugaCast=null;}
    return;
  }
  if(!cast.applied&&cast.stageTime>=.12){
    cast.applied=true;playGameSound("slash");
    if(reachable&&Math.abs(deltaX(centerX(e),cast.x,cast.feet))<=52&&Math.abs(e.y+e.height-cast.feet)<=16)hurtEnemy(e,damage(1),cast.direction);
  }
  if(cast.stageTime>=.58)sugaCast=null;
}

function damagePlayer(actor=player, source=null) {
  if(defeatMotion)return false;
  // One pool and one immunity timer: simultaneous contacts cost only one heart.
  if(actor===drone){if(!drone||drone.invulnerable>0)return false;drone.hp--;flashDamage(drone,-drone.facing);drone.invulnerable=.8;if(!drone.hp)drone.destroyed=true;return false;}
  if (devOverlay.invincible) return false;
  if (player.invulnerable > 0) return false;
  if(barrierTimer>0){barrierTimer=0;player.invulnerable=.8;playGameSound("barrier",[],.7,1.22);emitEffect("barrier",actor,{duration:.4});showMessage("¡Barrera bloqueó el golpe!");return false;}
  player.health -= 1;
  player.invulnerable = 1.2;
  const direction=source ? Math.sign(deltaX(centerX(actor),centerX(source),actor.y+actor.height))||-actor.facing : -actor.facing;
  flashDamage(actor,direction,false); // Pets flash from the impact, without red particles.
  // Further hits can deal damage, but cannot knock a rooted animal free.
  if(actor.rootTrap){
    actor.vx=actor.vy=actor.knockback=actor.hurtTimer=0;
  }else{
    actor.hurtTimer = .20;
    actor.knockback = actor.vx = direction * 250;
    actor.vy = -350;
    actor.grounded = false;
  }
  actor.dashTimer = actor.attackTimer = actor.throwTimer = actor.pogoTimer = 0;actor.manualPogo=false;
  cancelActorStrike(actor);
  shake = 12;

  if (player.health <= 0) {
    const lostInCafe=!!interior?.boss?.alive;
    if(!TUTORIAL_MODE)runStats.deaths++;
    const cost=deathCoinCost(money);money-=cost;player.health=0;criticalTime=0;
    beginDefeat(true,(lostInCafe?"Doña Luz te dio de comer · De vuelta al Bloque 20":"Regreso al checkpoint")+(cost?" · −"+cost+" monedas":""));
    saveGame();return false;
  }
  saveGame();return true;
}

function laserBotSurfaces(bot) {
  let list=colliders(bot);
  const radius=(bot.kind===LASER_BOT_KIND?LASER_BOT_RANGE:bot.kind===PLANTER_KIND?WHIP_RANGE:100)+40;
  if(wrapsActor(bot)){
    const local=list.filter(c=>c.x>=0&&c.x<WORLD_WIDTH&&(currentArea!=="bloque_14"||c.y>=1344));
    list=list.concat(local.filter(c=>c.x<radius).map(c=>({...c,x:c.x+WORLD_WIDTH})),
      local.filter(c=>c.x+c.width>WORLD_WIDTH-radius).map(c=>({...c,x:c.x-WORLD_WIDTH})));
  }
  const x=centerX(bot),y=bot.y+bot.height/2;
  // Diagonal attacks must check the entire circle, not only the old horizontal band.
  return list.filter(c=>c.x<=x+radius&&c.x+c.width>=x-radius&&c.y<=y+radius&&c.y+c.height>=y-radius);
}
// A stationary, reusable opponent. Its strike uses the same timing, damage,
// parry cancellation and hitbox as regular melee enemies.
function updateTrainingDummy(e,dt){
  e.flashTimer=Math.max(0,e.flashTimer-dt);
  e.parriedTimer=Math.max(0,e.parriedTimer-dt);
  e.meleeCooldown=Math.max(0,e.meleeCooldown-dt);
  if(!e.attacks)return;
  if(!e.meleeAttack&&!e.meleeCooldown&&!e.parriedTimer){
    const a=activeActors().find(a=>a.grounded&&Math.abs(a.y+a.height-e.y-e.height)<2&&
      Math.abs(centerX(a)-centerX(e))<e.width/2+ENEMY_REACH+a.width/2&&
      !actorOverlap(a,e));
    if(a){e.direction=Math.sign(centerX(a)-centerX(e))||e.direction;e.meleeAttack={time:0,hitIds:[]};}
  }
  const swing=e.meleeAttack;if(!swing)return;
  const old=swing.time;swing.time+=dt;
  if(old<ENEMY_WINDUP&&swing.time>=ENEMY_WINDUP)playGameSound("slash",[soundPoint(e)],.55,.9);
  if(old<ENEMY_WINDUP+ENEMY_ACTIVE&&swing.time>=ENEMY_WINDUP){
    const box=enemyMeleeHitbox(e);
    if(box.width>0&&!tryParryHazard(enemyHazard(e,rectAttack(box),()=>cancelEnemyMelee(e,true)))){
      for(const a of activeActors())if(!swing.hitIds.includes(actorId(a))&&!stompProtects(a,e)&&actorOverlap(box,a)){
        swing.hitIds.push(actorId(a));damagePlayer(a,e);
      }
    }
  }
  if(e.meleeAttack&&swing.time>=ENEMY_WINDUP+ENEMY_ACTIVE+ENEMY_RECOVERY){
    e.meleeAttack=null;e.meleeCooldown=.65;
  }
}
function updateLevelEnemies(dt) {
  if(defeatMotion)return;
  const surfaces = colliders();
  if(securityCameras.length){
    const hits=stepSecurityCameras(securityCameras,dt,activeActors().map(a=>({...a,id:actorId(a)})),surfaces,progression,c=>tryParryHazard(securityHazard(c)),playLaserSound);
    for(const hit of hits){
      const a=activeActors().find(a=>actorId(a)===hit.actorId);
      if(a)damagePlayer(a,{...hit.source,width:0,height:0});
    }
  }
  for (const e of levelEnemies) {
    if(defeatMotion)return;
    if(e.kind==="cafeteria"){
      if(e.alive)cafe.stepLuz(e,activeActors(),dt,(box,cancel)=>{
        if(interior?.boss!==e||tryParryHazard(enemyHazard(e,rectAttack(box),cancel)))return;
        const victim=activeActors().find(a=>rectsOverlap(a,box));
        if(victim){cancel();damagePlayer(victim,e);}
      });
      continue;
    }
    if(e.kind===TRAINING_DUMMY_KIND){updateTrainingDummy(e,dt);continue;}
    if(e.kind==="professor"){updateProfessor(dt,e);continue;}
    if(e.kind==="alcides"){updateAlcides(dt,e);continue;}
    if(e.kind===CAPSULE_KIND){
      const mode=e.mode;advanceCapsule(e,dt);
      if(e.alive&&mode!==e.mode&&(e.mode==="assembly"||isAlcidesBot(e)))playGameSound("robot_clank",[soundPoint(e)],.75,e.mode==="assembly"?.85:1.16);
      continue;
    }
    if (!e.alive) {
      if(e.respawnSeconds>0){
        e.respawnTimer=Math.max(0,e.respawnTimer-dt);
        const nearSpawn=activeActors().some(a=>Math.abs(centerX(a)-e.spawnX)<160&&Math.abs(a.y-e.spawnY)<100);
        if(!e.respawnTimer&&!nearSpawn)Object.assign(e,{alive:true,health:enemyHealth(e.kind),x:e.spawnX,y:e.spawnY,vx:45,vy:0,direction:1,mode:"patrol",hurtTimer:0,turnTimer:0,knockback:0,laserAttack:null,laserCooldown:0,whipAttack:null,whipCooldown:0,meleeAttack:null,meleeCooldown:0,parriedTimer:0,barkCooldown:0,audioAlerted:false,metalStepDistance:0,rangedRetreat:false});
      }
      continue;
    }
    if(e.empTimer>0){e.empTimer=Math.max(0,e.empTimer-dt);e.vx=0;e.vy=Math.min(1056,e.vy+GRAVITY*dt);moveAndCollide(e,dt);continue;}
    const laserBot=e.kind===LASER_BOT_KIND,planter=e.kind===PLANTER_KIND;
    const distanceX=(a,b)=>deltaX(a,b,e.y+e.height);
    e.parriedTimer=Math.max(0,(e.parriedTimer||0)-dt);
    e.meleeCooldown=Math.max(0,(e.meleeCooldown||0)-dt);
    if(!laserBot&&!planter&&!e.meleeAttack&&!e.meleeCooldown&&!e.hurtTimer&&actorSupport(e,surfaces)){
      const target=activeActors().filter(a=>{
        if(actorOverlap(a,e)||!sharedPlatform(e,a,surfaces))return false;
        const direction=Math.sign(distanceX(centerX(a),centerX(e)))||e.direction;
        const box=enemyMeleeHitbox({...e,direction});
        return box.width>0&&actorOverlap(box,a);
      })
        .sort((a,b)=>actorDistance(e,a)-actorDistance(e,b))[0];
      if(target){
        const direction=Math.sign(distanceX(centerX(target),centerX(e)))||e.direction;
        if(!clipLaser({x:centerX(e),y:e.y+e.height/2},{x:centerX(e)+distanceX(centerX(target),centerX(e)),y:target.y+target.height/2},laserBotSurfaces(e)).blocked){
          e.direction=direction;e.meleeAttack={time:0,hitIds:[]};
        }
      }
    }
    // Detect in a 2D circle, including targets above and below. Walls
    // and solid floors still provide cover. Never move a committed attack.
    const ranged=laserBot||planter;
    const victim=planter?reelingVictim(e):null;
    const range=laserBot?LASER_BOT_RANGE:WHIP_RANGE;
    const nearby=ranged?rangedCandidates(e,activeActors(),distanceX,range).map(c=>c.actor):[];
    const rangedSurfaces=nearby.length?laserBotSurfaces(e):[];
    const originFor=laserBot?botLaserOrigin:(bot,dir)=>whipOrigin({...bot,direction:dir});
    const MELEE_TRIGGER = 70;
const MELEE_SPEED = 140;

const closeTarget = ranged
  ? activeActors()
      .filter(a =>
        sharedPlatform(e,a,surfaces) &&
        actorDistance(e,a)<=MELEE_TRIGGER
      )
      .sort((a,b)=>actorDistance(e,a)-actorDistance(e,b))[0]
  : null;

const committed =
  e.laserAttack ||
  e.whipAttack ||
  victim ||
  e.meleeAttack ||
  e.hurtTimer>0 ||
  e.parriedTimer>0;

const tactics = nearby.length && !committed && !closeTarget
  ? rangedTactics(
      e,nearby,rangedSurfaces,
      distanceX,range,originFor
    )
  : null;
    if(laserBot){
      e.laserCooldown=Math.max(0,(e.laserCooldown||0)-dt);
      if(!committed&&!closeTarget&&e.laserCooldown===0&&!tactics?.retreat){
        if(nearby.length&&actorSupport(e,rangedSurfaces)){
          startBotLaser(e,nearby.map(a=>({...a,id:actorName(a)})),rangedSurfaces,distanceX,playLaserSound);
        }
      }
    }
    if(planter){
      e.whipCooldown=Math.max(victim ? .6 : 0,(e.whipCooldown||0)-dt);
      if(!committed&&!closeTarget&&!e.whipCooldown&&!tactics?.retreat&&actorSupport(e,rangedSurfaces)){
        if(nearby.length&&startWhip(e,nearby.map(a=>({...a,id:actorId(a)})),rangedSurfaces,distanceX))playGameSound("robot_clank",[soundPoint(e)],.55,.9);
      }
    }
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
      } else if(laserBot&&e.laserAttack){
        e.vx=0;
        e.mode=botLaserPhase(e.laserAttack);
      } else if(planter&&(e.whipAttack||victim)){
        e.vx=0;e.mode="whip";
        if(victim)e.direction=Math.sign(distanceX(centerX(victim),centerX(e)))||e.direction;
      } else if(e.meleeAttack){e.vx=0;e.mode="melee";
      } else if(ranged&&closeTarget&&!e.parriedTimer){

    const dx = distanceX(
      centerX(closeTarget),
      centerX(e)
    );

    e.direction = Math.sign(dx)||e.direction;
    e.rangedRetreat = false;
    e.mode = "chase";

    e.vx = Math.abs(dx)>2
      ? e.direction*MELEE_SPEED
      : 0;

    const ahead = centerX(e)
      + e.direction*(e.width/2+4);

    if(!supportAt(surfaces,ahead,e.y+e.height)){
      e.vx=0;
    }

} else if(ranged&&tactics){
        // Walk backwards while looking at the player. At an edge or a wall,
        // hold position and fire if the line of sight is available.
        e.rangedRetreat=!!tactics.retreat;
        e.direction=tactics.direction;
        e.vx=tactics.vx;
        e.mode=e.rangedRetreat?"retreat":tactics.seek?"seek":"aim";
        // Recheck immediate terrain during each substep of a longer frame.
        const ahead=e.x+e.width/2+Math.sign(e.vx)*(e.width/2+4);
        if(e.vx&&!supportAt(rangedSurfaces,ahead,e.y+e.height))e.vx=0;
      } else {
        e.rangedRetreat=false;
        const support = actorSupport(e,surfaces);
        const target = ranged?null:activeActors().filter(a=>sharedPlatform(e,a,surfaces)&&!(currentArea==="bloque_19"&&!e.summoned&&(activeLevel.objects.checkpoint||[]).some(cp=>actorNear(a,cp,100)))&&(!["bloque_14","bloque_20","intercampus","bloque_19","bloque_16"].includes(currentArea)||actorDistance(e,a)<=260))
          .sort((a,b)=>actorDistance(e,a)-actorDistance(e,b))[0];
        const chase = Boolean(target);
        e.mode = chase ? "chase" : "patrol";
        const delta = target ? deltaX(centerX(target),centerX(e),e.y+e.height) : 0;
        if (chase) {
          const engagement=(e.width+(target?.width||e.width))/2+10;
          const distance=Math.abs(delta);
          if(distance>engagement) e.direction=Math.sign(delta);
          e.vx=distance>engagement?e.direction*90:0;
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
    const moving=["patrol","chase","retreat","seek"].includes(e.mode)&&e.grounded&&Math.abs(e.vx)>1;
    if(moving)e.walkTime=(e.walkTime||0)+dt;
    updateEnemyVoice(e,dt,moving);
    if (e.y > WORLD_HEIGHT-(wrapsActor(e)?0:96)) {
      if(laserBot)cancelBotLaser(e);
      if(planter)cancelWhip(e);
      if(e.persistent){e.x=e.spawnX;e.y=e.spawnY;e.vx=e.vy=0;e.hurtTimer=0;}else {e.alive=false;e.respawnTimer=e.respawnSeconds;}
      continue;
    }
    if(e.meleeAttack){
      const swing=e.meleeAttack,old=swing.time;swing.time+=dt;
      if(old<ENEMY_WINDUP&&swing.time>=ENEMY_WINDUP){
        if(isAlcidesBot(e))playGameSound("robot_clank",[soundPoint(e)],.65,.97);
        else{
          playGameSound("slash",[soundPoint(e)],.45,.9);
          if(isHusky(e))barkHusky(e);
        }
      }
      if(old<ENEMY_WINDUP+ENEMY_ACTIVE&&swing.time>=ENEMY_WINDUP){
        const box=enemyMeleeHitbox(e);
        if(box.width>0&&!tryParryHazard(enemyHazard(e,rectAttack(box),()=>cancelEnemyMelee(e,true)))){
          for(const a of activeActors())if(!swing.hitIds.includes(actorId(a))&&!stompProtects(a,e)&&actorOverlap(box,a)){
            swing.hitIds.push(actorId(a));damagePlayer(a,e);
          }
        }
      }
      if(e.meleeAttack&&swing.time>=ENEMY_WINDUP+ENEMY_ACTIVE+ENEMY_RECOVERY)e.meleeAttack=null;
    }
    if(laserBot&&e.laserAttack){
      const shot=e.laserAttack;
      const actors=activeActors();
      const hitIds=stepBotLaser(e,dt,actors.map(a=>({...a,id:actorName(a)})),laserBotSurfaces(e),distanceX,shot=>tryParryHazard(enemyHazard(e,beamAttack(shot.origin,shot.target,5),()=>cancelBotLaser(e))),playLaserSound);
      if(e.laserAttack)e.mode=botLaserPhase(e.laserAttack);
      for(const id of hitIds){
        const actor=activeActors().find(a=>actorName(a)===id);
        if(actor)damagePlayer(actor,{...shot.origin,width:0,height:0});
      }
    }
    if(planter&&e.whipAttack){
      const actors=activeActors();
      const hits=stepWhip(e,dt,actors.map(a=>({...a,id:actorId(a)})),laserBotSurfaces(e),distanceX,w=>tryParryHazard(enemyHazard(e,beamAttack(w.origin,w.target,4),()=>cancelWhip(e))));
      for(const id of hits){
        const actor=activeActors().find(a=>actorId(a)===id);
        if(!actor)continue;
        const wasGrounded=actor.grounded;
        if(damagePlayer(actor,e)&&trapActor(actor,e,wasGrounded))break;
      }
    }
    // Select the actor that actually made contact; damage is shared, recoil is local.
    const hit = activeActors().filter(a=>!e.parriedTimer&&!stompProtects(a,e)&&actorOverlap(a,e))
      .sort((a,b)=>actorDistance(a,e)-actorDistance(b,e))[0];
    if (hit) damagePlayer(hit,e);
  }
}

function actorNear(actor, point, radius=36) {
  return Math.abs(deltaX(actor.x+actor.width/2,point.x,actor.y+actor.height))<=radius &&
    Math.abs(actor.y+actor.height-point.y)<=radius;
}
function near(point,radius=36) { return actorNear(player,point,radius); }
function setBody(mouse) {
  const x=player.x+player.width/2, feet=player.y+player.height;
  const cx=player.checkpointX+player.width/2, cf=player.checkpointY+player.height;
  player.width=mouse?14.4:mistyMode?22.4:20.8; player.height=mouse?15.36:mistyMode?25.6:25.6;
  player.x=x-player.width/2; player.y=feet-player.height;
  player.checkpointX=cx-player.width/2; player.checkpointY=cf-player.height;
}
function createPartner() {
  partner={x:player.x,y:player.y,width:14.4,height:15.36,vx:0,vy:0,
    grounded:player.grounded,facing:1,dashTimer:0,attackTimer:0,attackCooldown:0,hurtTimer:0,knockback:0,dashReady:true,dropTimer:0};
}
function teamOnly(){return currentArea==="bloque_16"||interior?.origin.area==="bloque_16";}
function selectCharacter(character,force=false){
  if(exitMotion||defeatMotion)return;
  if(professorFight||alcidesFight){showMessage("Termina el combate antes de cambiar de mascota");return;}
  if(!activeLevel||loadingLevel)return;
  if(!force&&teamRooted()){showMessage("Libera al equipo antes de cambiar de mascota");return;}
  if(character==="mice"&&!progression.mouse_roster||character==="misty"&&!progression.misty_roster)return;
  if(character==="copito"&&teamOnly()){showMessage("Copito espera en la entrada");return;}
  if(!force && !(activeLevel.objects.checkpoint||[]).some(cp=>requirementsMet(cp.properties.requires)&&activeActors().some(a=>actorNear(a,cp,48)))){
    showMessage("Cambia de personaje junto a un checkpoint");return;
  }
  if(partner && !actorNear(partner,{x:centerX(player),y:player.y+player.height},48)){showMessage("Reúne a los ratones primero");return;}
  const previous=actorId(player);
  const outgoing=doorActors();
  clearCombatVisuals();player.rest=0;mouseMode=character==="mice";mistyMode=character==="misty";split=mouseMode;
  setBody(mouseMode);resetActorDash(player);partner=null;if(split)createPartner();
  scout=false;scentGuideTime=0;scentGuide=null;focusMouse=false;puzzleHold={};sugaCast=null;saveGame();
  if(previous!==actorId(player)){
    initialPetAnnouncement=false;announcePet();
    const door={x:centerX(player),y:player.y+player.height,temporary:true};
    beginExit(door,()=>beginEntrance(door,.36),outgoing,.36);
  }
  showMessage(mouseMode?"Misky: WASD/K · Algodón: flechas/L · R: reunir":mistyMode?"Misty activa · J: garra · K: dash":"Copito activo · Q: olfato",4);
}
function toggleMice(force=false){
  selectCharacter(mouseMode?(teamOnly()?"misty":"copito"):"mice",force);
}
function toggleMisty(){
  if(!progression.misty_roster)return;
  selectCharacter(mistyMode?(teamOnly()?"mice":"copito"):"misty");
}
function toggleSplit(){
  if(professorFight||alcidesFight){showMessage("Los ratones deben mantenerse separados durante el combate");return;}
  if(!mouseMode || !progression.mouse_split)return;
  if(teamRooted()){showMessage("Libera las raíces antes de reunir a los ratones");return;}
  if(split && !actorNear(partner,{x:player.x+player.width/2,y:player.y+player.height},48)){
    showMessage("Acerca a ambos ratones para reunirlos");return;
  }
  split=!split; partner=null; focusMouse=false; puzzleHold={};
  if(split){createPartner();playGameSound("mouse_squeak",[],.9,1.18);}
  saveGame();showMessage(split?"Misky (WASD) · Algodón (flechas)":"Misky reunida con Algodón");
}
const scentActor=()=>focusMouse&&partner?partner:player;
function trainingAwareScentTarget(){
  if(currentArea==="tutorial"){
    const cp=activeLevel.objects.checkpoint?.find(p=>p.id==="practice_far"&&p.id!==saveCheckpointId);
    return cp?{id:cp.id,x:cp.x,y:cp.y,label:"Checkpoint de práctica",kind:"checkpoint"}:null;
  }
  return scentTarget(currentArea,activeLevel.objects,progression,saveCheckpointId,scentActor(),deltaX);
}
function currentScentMarkers(){
  if(!activeLevel)return [];
  const markers=scentMarkers(currentArea,activeLevel.objects,progression,saveCheckpointId,scentActor(),deltaX,collectedUpgrades);
  if(currentArea==="tutorial"){const goal=trainingAwareScentTarget();return markers.map(m=>({...m,primary:m.id===goal?.id}));}
  return markers;
}
function beginScentGuide(){
  scentGuide=trainingAwareScentTarget();
  scentGuideTime=scentGuide?5:0;
}
function toggleScout(){
  if(defeatMotion||interior)return;
  if(sideRun||drone){showMessage("Consulta las señales del encargo",2);return;}
  if(alcidesFight||professorFight||!progression.copito_scent||!activeLevel)return;
  if(!scout&&teamRooted()){showMessage("Libera las raíces antes de buscar pistas");return;}
  if(!scout&&activeActors().some(a=>!a.grounded||a.dashTimer>0)){showMessage("Detente en el suelo para buscar pistas");return;}
  if(!scout&&currentArea==="intercampus"&&!progression.intercampus_scent&&(activeLevel.objects.scent||[]).some(o=>near(o,65))){
    if(mouseMode||mistyMode){showMessage("Copito debe localizar el rastro de Nachito");return;}
    grantFlags("intercampus_scent");beginScentGuide();saveGame();showMessage("¡Rastro de Nachito localizado! Ahora activa las dos placas con los ratones.",5);return;
  }
  scout=!scout;keys.clear();pressed.clear();
  if(scout){
    scoutZoom=scoutZoomTarget=ZOOM;scentGuideTime=0;scentGuide=null;
    for(const a of activeActors())a.vx=a.vy=0;
    showMessage("Olfato · WASD: cámara · −: alejar · +: volver al zoom normal · Q: salir",5);
  }else{scoutZoom=scoutZoomTarget=ZOOM;snapCamera();beginScentGuide();}
}
function updateScout(dt){
  const dx=Number(keys.has("ArrowRight")||keys.has("KeyD"))-Number(keys.has("ArrowLeft")||keys.has("KeyA"));
  const dy=Number(keys.has("ArrowDown")||keys.has("KeyS"))-Number(keys.has("ArrowUp")||keys.has("KeyW"));
  const out=["Minus","NumpadSubtract"],inn=["Equal","NumpadAdd"];
  const minZoom=SCOUT_MIN_ZOOM;
  if(out.some(k=>pressed.has(k)))scoutZoomTarget*=.84;
  if(out.some(k=>keys.has(k)))scoutZoomTarget*=Math.exp(-1.65*dt);
  if(inn.some(k=>keys.has(k)||pressed.has(k)))scoutZoomTarget=ZOOM;
  scoutZoomTarget=Math.min(ZOOM,Math.max(minZoom,scoutZoomTarget));
  let cx=camera.x+viewWidth()/2,cy=camera.y+viewHeight()/2;
  scoutZoom+=(scoutZoomTarget-scoutZoom)*Math.min(1,dt*10);
  if(Math.abs(scoutZoom-scoutZoomTarget)<.001)scoutZoom=scoutZoomTarget;
  const w=viewWidth(),h=viewHeight(),speed=520*ZOOM/scoutZoom*dt/(dx&&dy?Math.SQRT2:1);
  cx+=dx*speed;cy+=dy*speed;
  const limit=(pos,world,size)=>size>=world?(world-size)/2:Math.max(0,Math.min(world-size,pos-size/2));
  camera.y=limit(cy,WORLD_HEIGHT,h);
  camera.x=w<WORLD_WIDTH&&wrapAt(camera.y+h/2)?mod(cx-w/2,WORLD_WIDTH):limit(cx,WORLD_WIDTH,w);
}
function updatePuzzles(dt){
  if(interior)return;
  if(sideRun){updateMissionPuzzles(dt);return;}
  for(const a of activeActors())a.circuitWork=Math.max(0,(a.circuitWork||0)-dt);
  const animatePlates=plates=>{
    if(!mouseMode||!split||!partner)return;
    for(const p of plates){const a=mouseActor(p.properties.acceptedActor||p.properties.acceptsActor);if(a?.grounded&&actorNear(a,p,18))a.circuitWork=.35;}
  };
  if(currentArea==="tutorial"){
    const plates=activeLevel.objects.switch||[];
    animatePlates(plates);
    if(progression.tutorial_circuit||plates.length!==2)return;
    const held=mouseMode&&split&&partner&&plates.every(p=>{
      const a=mouseActor(p.properties.acceptedActor);return a?.grounded&&actorNear(a,p,18);
    });
    puzzleHold.tutorial_circuit=held?(puzzleHold.tutorial_circuit||0)+dt:0;
    if(puzzleHold.tutorial_circuit>=.5){pulsePuzzle("tutorial_circuit");progression.tutorial_circuit=true;showMessage("¡Circuito de práctica activado!",4);}
    return;
  }
  if(currentArea==="intercampus"){
    if(!progression.intercampus_scent||progression.intercampus_mice)return;
    const plates=(activeLevel.objects.switch||[]).filter(o=>o.properties.puzzleId==="intercampus_mice");
    animatePlates(plates);
    const held=mouseMode&&split&&partner&&plates.length===2&&plates.every(o=>{const a=mouseActor(o.properties.acceptedActor);return a&&a.grounded&&actorNear(a,o,18);});
    puzzleHold.intercampus_mice=held?(puzzleHold.intercampus_mice||0)+dt:0;
    if(puzzleHold.intercampus_mice>=.5){pulsePuzzle("intercampus_mice");grantFlags("intercampus_mice");saveGame();showMessage("¡Circuito encendido! Reúne los ratones y cambia a Misty (V) en el checkpoint.",5);}
    return;
  }
  if(currentArea==="bloque_16"){
    for(const eye of activeLevel.objects.fantasyCamera||[]){
      const p=eye.properties;
      if(requirementsMet(p.sets)||!requirementsMet(p.requiresFlags))continue;
      const plates=(activeLevel.objects.magicPlate||[]).filter(o=>p.plateIds.includes(o.id));
      animatePlates(plates);
      const held=mouseMode&&split&&partner&&plates.length===2&&plates.every(o=>{
        const a=mouseActor(o.properties.acceptsActor);
        return a&&a.grounded&&actorNear(a,o,18);
      });
      puzzleHold[eye.id]=held?(puzzleHold[eye.id]||0)+dt:0;
      if(puzzleHold[eye.id]>=(p.holdSeconds||CIRCUIT_HOLD)){pulsePuzzle(eye.id);grantFlags(p.sets);for(const c of securityCameras)if(c.properties.offFlag===p.sets)c.shot=null;saveGame();showMessage("¡Cámaras apagadas! Reúne a los ratones y cambia a Misty",5);}
    }
    return;
  }
  if(currentArea!=="bloque_21") return;
  for(const id of ["b21_press","b21_circuit"]){
    if(progression[id])continue;
    const plates=(activeLevel.objects.switch||[]).filter(p=>p.properties.puzzleId===id);
    if(id==="b21_press"||progression.b21_press)animatePlates(plates);
    const held=split && partner && (id==="b21_press"||progression.b21_press) && plates.length===2 &&
      plates.every(p=>{const a=mouseActor(p.properties.acceptedActor);return a&&a.grounded&&actorNear(a,p,18);});
    puzzleHold[id]=held?(puzzleHold[id]||0)+dt:0;
    if(puzzleHold[id]>=.4){pulsePuzzle(id);grantFlags(id);saveGame();showMessage(id==="b21_press"?"Prensa doble desbloqueada":"Circuito activado: busca la llave",4);}
  }
}
function updatePartner(dt){
  if(!partner)return;
  const a=partner, move=Number(keys.has("ArrowRight"))-Number(keys.has("ArrowLeft"));
  if(move && !a.dashTimer && !a.hurtTimer&&(!a.rootTrap||pressed.has("KeyL")))a.facing=move;
  jumpActor(a,pressed.has("ArrowUp"),move,416);
  if(pressed.has("ArrowDown"))beginManualPogo(a);
  beginActorDash(a,pressed.has("KeyL"));
  for(let i=0,n=Math.max(1,Math.ceil(dt*120));i<n;i++){
    const h=dt/n; a.dropTimer=Math.max(0,a.dropTimer-h);
    if(a.rootTrap){moveRootedActor(a,h);continue;}
    const dash=a.dashTimer>0;
    a.vx=a.hurtTimer>0?a.knockback:dash?a.facing*actorDashSpeed():move*player.speed*modifiers().speed;
    a.hurtTimer=Math.max(0,a.hurtTimer-h);
    a.vy=dash?0:Math.min(touchingWall(a,move)?85:1056,a.vy+GRAVITY*h);moveAndCollide(a,h);
    updateActorDash(a,dash,h);
    if(activeDialogue)return;
  }
  actorVisualMotion(a,dt);
  a.attackTimer=Math.max(0,a.attackTimer-dt);
  a.attackCooldown=Math.max(0,(a.attackCooldown||0)-dt);
  if(pressed.has("KeyU"))playerAttack(a);
  if(pressed.has("KeyY"))throwPebble(a);
  if(a.y+a.height>=WORLD_HEIGHT||a.y<-a.height||(activeLevel.objects.hazard||[]).some(h=>rectsOverlap(a,h))){beginDefeat(false,"Los dos ratones vuelven al checkpoint");}
}

function resetProfessorFight(){
  professorFight=null;
  const e=levelEnemies.find(e=>e.kind==="professor");
  if(e)Object.assign(e,{alive:false,health:PROFESSOR_HP,hurtTimer:0,mode:"idle",x:e.spawnX+12-e.width/2,y:e.spawnY+26-e.height});
}
function startProfessorFight(){
  if(currentArea!=="bloque_16"||professorFight||progression.b16_professor_defeated||activeDialogue||(!mistyMode&&!mouseMode))return false;
  const arena=activeLevel.objects.bossArena?.[0],boss=levelEnemies.find(e=>e.kind==="professor");
  if(!arena||!boss||!requirementsMet(arena.properties.requiresFlags))return false;
  if(!activeActors().every(a=>a.x>=arena.x+6&&a.x+a.width<=arena.x+arena.width-6&&a.y>=arena.y&&a.y+a.height<=arena.y+arena.height+2&&a.y+a.height>arena.y+arena.height-130))return false;
  const cp=activeLevel.objects.checkpoint.find(o=>o.id==="b16_checkpoint_professor");
  saveCheckpointId=cp.id;player.checkpointX=cp.x-player.width/2;player.checkpointY=cp.y-player.height;
  resetProfessorFight();boss.alive=true;boss.direction=1;
  professorFight=createProfessorFight(arena,activeLevel.objects.bossCamera);
  saveGame();
  openDialogue({name:"PROFESOR",portrait:"./src/assets/portraits/b16_professor.png",lines:["¡¿Animales en mi laboratorio?! ¡Aquí no se admiten mascotas!","¡A ver si logran esquivar mis reactivos y las cámaras!"],onClose:()=>showMessage("Cámaras: apuntan a tu posición de hace 2 segundos. ¡Muévete!",5)});
  return true;
}
function updateProfessor(dt,boss){
  if(!professorFight||!boss.alive||activeDialogue)return;
  const fight=professorFight,actors=activeActors();
  const closest=actors.slice().sort((a,b)=>Math.abs(centerX(a)-centerX(boss))-Math.abs(centerX(b)-centerX(boss)))[0];
  const difference=centerX(closest)-centerX(boss);
  boss.direction=Math.sign(difference)||boss.direction;
  boss.hurtTimer=Math.max(0,boss.hurtTimer-dt);
  if(!fight.windup && !boss.hurtTimer && Math.abs(difference)>45){
    boss.mode="walk";
    boss.x=Math.max(fight.arena.x+4,Math.min(fight.arena.x+fight.arena.width-boss.width-4,boss.x+boss.direction*52*dt));
  }else boss.mode="idle";
  const hits=stepProfessorFight(fight,dt,boss,actors.map(a=>({...a,id:actorName(a)})),record=>tryParryHazard(bossHazard(record,fight.arena.y+fight.arena.height)),playLaserSound);
  for(const hit of hits){
    if(professorFight!==fight)break;
    const actor=actors.find(a=>actorName(a)===hit.actorId);
    if(actor)damagePlayer(actor,{x:hit.source.x,y:hit.source.y,width:0,height:0});
  }
}
function clearAlcidesSummons(){
  for(const e of levelEnemies)if(e.summoned)e.alive=false;
  levelEnemies=levelEnemies.filter(e=>!e.summoned);
}
function resetAlcidesFight(){
  alcidesFight=null;clearAlcidesSummons();
  const e=levelEnemies.find(e=>e.kind==="alcides");
  if(e)Object.assign(e,{alive:false,health:ALCIDES_HP,hurtTimer:0,mode:"idle",x:e.spawnX+12-e.width/2,y:e.spawnY+26-e.height});
}
function startAlcidesFight(){
  if(currentArea!=="bloque_19"||alcidesFight||progression.b19_alcides_defeated||activeDialogue)return false;
  const arena=activeLevel.objects.bossArena?.[0],boss=levelEnemies.find(e=>e.kind==="alcides");
  if(!arena||!boss||!requirementsMet(arena.properties.requiresFlags))return false;
  if(!activeActors().every(a=>a.x>=arena.x+6&&a.x+a.width<=arena.x+arena.width-6&&a.y>=arena.y&&a.y+a.height<=arena.y+arena.height+2&&a.y+a.height>arena.y+arena.height-120))return false;
  const cp=activeLevel.objects.checkpoint.find(o=>o.id==="b19_checkpoint_roof");
  saveCheckpointId=cp.id;player.checkpointX=cp.x-player.width/2;player.checkpointY=cp.y-player.height;
  resetAlcidesFight();boss.alive=true;boss.direction=-1;
  alcidesFight=createAlcidesFight(arena,activeLevel.objects.bossCamera);
  saveGame();
  openDialogue({name:"ALCIDES",portrait:"./src/assets/portraits/alcides_portrait.png",lines:["¡Mire quiénes llegaron! Vamos a probar unos prototipos.","¡A ver qué tan bien se mueven!"],onClose:()=>showMessage("Esquiva las cámaras, los robots y las raíces",5)});
  return true;
}
function spawnAlcidesBot(s){
  // The projectile is a one-hit capsule, not a functioning robot.
  levelEnemies=levelEnemies.filter(e=>!e.summoned||e.alive);
  levelEnemies.push(createCapsule(s));
}
function updateAlcides(dt,boss){
  if(!alcidesFight||!boss.alive||activeDialogue)return;
  const fight=alcidesFight,actors=activeActors();
  const {hits,summons}=stepAlcidesFight(fight,dt,boss,actors.map(a=>({...a,id:actorName(a)})),levelEnemies.filter(e=>e.summoned&&e.alive).length,record=>tryParryHazard(bossHazard(record,fight.arena.y+fight.arena.height)),playLaserSound);
  for(const s of summons)spawnAlcidesBot(s);
  for(const hit of hits){
    if(alcidesFight!==fight)break;
    const a=actors.find(a=>actorName(a)===hit.actorId);
    if(a)damagePlayer(a,{...hit.source,width:0,height:0});
  }
  // A descending leap can hit; standing in front of Alcides is a melee opening.
  if(alcidesFight===fight){
    const landing=alcidesLandingHazard(fight,boss);
    if(landing&&!tryParryHazard(landing)){
      const hit=actors.find(a=>!stompProtects(a,boss)&&actorOverlap(a,boss));if(hit)damagePlayer(hit,boss);
    }
  }
}
function checkB19Story(){
  if(currentArea!=="bloque_19"||activeDialogue)return false;
  if(!progression.b19_alcides_defeated)return startAlcidesFight();
  if(!progression.story_b19_aftermath)return playStory("b19Aftermath","story_b19_aftermath",()=>showMessage("Acércate a Xamantha",5));
  if(progression.story_b19_reunion)return false;
  const xama=activeLevel.objects.npc.find(o=>o.id==="b19_xamantha");
  if(!activeActors().every(a=>actorNear(a,xama,64)))return false;
  const gift=progression.intercampus_nachito;
  return playStory(gift?"b19ReunionGift":"b19ReunionNoGift","story_b19_reunion",()=>{
    if(gift){grantFlags("b19_nachito_delivered");saveGame();}
    progression.intercampus_unlocked=true;
    showMessage("¡Aventura completada!",6);
    if(runStats.finishedSeconds===null)runStats.finishedSeconds=runStats.seconds;
    saveGame();showVictoryDashboard();
  });
}
function respawnNow() {
  walkPair=null;player.rest=0;
  if(interior){leaveInterior(true);return;}
  if(professorFight)resetProfessorFight();
  if(alcidesFight)resetAlcidesFight();
  for(const e of levelEnemies){if(e.kind===LASER_BOT_KIND)cancelBotLaser(e);if(e.kind===PLANTER_KIND)cancelWhip(e);if(e.meleeAttack)cancelEnemyMelee(e);}
  clearCombatVisuals();
  sugaCast = null;barrierTimer=0;
  player.x = player.checkpointX; player.y = player.checkpointY;
  player.vx = player.vy = player.dashTimer = player.hurtTimer = player.knockback = player.attackTimer = 0;
  player.grounded = true; player.rootTrap=null; player.manualPogo=false; player.extraJump=false; resetActorDash(player); dropTimer = 0;
  scout=false;scentGuideTime=0;scentGuide=null;focusMouse=false;puzzleHold={};checkpointContacts.clear();if(split)createPartner();
  snapCamera();
}
function checkpointCamera(){
  const x=player.checkpointX,y=player.checkpointY;
  return {x:wrapAt(y+player.height)?mod(x-CAM_W*.42,WORLD_WIDTH):Math.max(0,Math.min(WORLD_WIDTH-CAM_W,x-CAM_W*.42)),
    y:Math.max(0,Math.min(WORLD_HEIGHT-CAM_H,y-CAM_H*.55))};
}
function beginDefeat(restoreHealth,message="Regreso al checkpoint"){
  if(defeatMotion)return;
  const snapshots=activeActors().map(a=>({id:actorId(a),x:centerX(a),y:a.y+a.height,height:a.height,width:a.width,facing:a.facing||1}));
  const from={...camera},to=interior?from:checkpointCamera();
  const canWrap=!interior&&wrapAt(player.y+player.height)&&wrapAt(player.checkpointY+player.height);
  defeatMotion=createDefeatMotion({from,to,actors:snapshots,wrapWidth:canWrap?WORLD_WIDTH:0,roomChange:!!interior,
    reduced:!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,restoreHealth,message});
  // Freeze gameplay immediately, including the second mouse and all projectiles.
  clearCombatVisuals();sugaCast=null;barrierTimer=0;scout=false;droneTargeting=false;
  for(const a of activeActors()){a.vx=a.vy=a.knockback=a.hurtTimer=a.dashTimer=0;a.rest=0;a.circuitWork=0;}
  walkPair=null;shake=0;messageTimer=0;clearPostKeys();syncQuickActions();
}
function advanceDefeat(dt){
  const m=defeatMotion,view=advanceDefeatMotion(m,dt);
  // An interior has a separate coordinate system. Cut under the dark part of
  // the transition and restore the actual checkpoint outside the secret room.
  if(m.roomChange){
    if(view.transfer&&!m.transferred){
      leaveInterior(true);m.transferred=true;m.to={...camera};
    }
  }else{
    camera.x=view.camera.x;camera.y=view.camera.y;
  }
  if(view.done){
    if(m.restoreHealth)player.health=player.maxHealth;
    respawnNow();
    player.invulnerable=player.respawnProtection=RESPAWN_IMMUNITY;
    copitoAnimator.update(player,0);
    defeatMotion=null;clearPostKeys();showMessage(m.message,3);
    saveGame();syncQuickActions();
  }
  keys.clear();pressed.clear();
}
function paintDefeatedPets(view){
  if(view.poseAlpha<=0)return;
  for(const a of defeatMotion.actors){
    const mouse=a.id==="misky"||a.id==="algodon",copito=a.id==="copito";
    const hurt=mouse?mouseSprites[a.id].hurt:copito?copitoRootHurtSprite:mistySprites.hurt;
    const idle=mouse?mouseSprites[a.id].idle:copito?spriteCopito:mistySprites.idle;
    const fw=mouse?56:96,fh=mouse?40:80,w=mouse?36:copito?96*a.height/56:60,h=w*fh/fw;
    const anchor=mouse?35.4:copito?72:80;
    ctx.save();ctx.globalAlpha*=view.poseAlpha;
    ctx.translate(a.x,a.y+2*view.poseProgress);ctx.scale(a.facing,1);
    // Use the genuine hurt frames, then a small whole-sprite slump and fade.
    // Never reshape the face or add blood-like debris.
    ctx.rotate(-.16*view.poseProgress);
    ctx.imageSmoothingEnabled=false;
    if(hurt?.complete&&hurt.naturalWidth>=fw&&hurt.naturalHeight>=fh){
      const frame=Math.min(Math.floor(hurt.naturalWidth/fw)-1,Math.floor(defeatMotion.age/.11));
      ctx.drawImage(hurt,frame*fw,0,fw,fh,-w/2,-h*anchor/fh,w,h);
    }else if(idle?.complete&&idle.naturalWidth){
      if(copito)ctx.drawImage(idle,0,0,80,56,-40*a.height/56,-a.height,80*a.height/56,a.height);
      else ctx.drawImage(idle,0,0,fw,fh,-w/2,-h*anchor/fh,w,h);
    }else{ctx.fillStyle="#f6f2e6";ctx.fillRect(-a.width/2,-a.height,a.width,a.height);}
    if(copito&&progression.backpack&&backpackOverlay.complete&&backpackOverlay.naturalWidth)ctx.drawImage(backpackOverlay,-15,4-a.height,15,15);
    ctx.restore();
  }
}
function petOpacity(low){
  if(player.invulnerable<=0)return 1;
  if(player.respawnProtection>0){
    if(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)return .78;
    return Math.floor(player.respawnProtection*7)%2?low:1;
  }
  return Math.floor(player.invulnerable*12)%2?low:1;
}
function preloadAreaPortraits(area){
  const scenes={
    agora:[...storyScenes.farewell,...Object.values(agoraDialogues),...storyScenes.b21Arrival],
    bloque_21:[...storyScenes.miskyRescue,...storyScenes.b21End,...storyScenes.b20Alcides],
    bloque_20:[...storyScenes.b20Alcides,...storyScenes.mistyMemory],
    bloque_14:[...storyScenes.mistyMemory,...storyScenes.b14Backpack,...coliseoSuggestion,...coliseoPunchline],
    coliseo:[...coliseoSuggestion,...coliseoPunchline,...storyScenes.coliseoJulian],
    intercampus:[...storyScenes.nachito],
    bloque_16:[{portrait:"./src/assets/portraits/b16_professor.png"}],
    bloque_19:[{portrait:"./src/assets/portraits/alcides_portrait.png"},...storyScenes.b19Aftermath,...storyScenes.b19ReunionGift,...storyScenes.b19ReunionNoGift],
  };
  preloadDialoguePortraits(scenes[area]);
}
function playStory(scene,flag,onComplete){
  if(progression[flag]||activeDialogue)return false;
  preloadDialoguePortraits(storyScenes[scene]);
  return playColiseoCards(openDialogue,storyScenes[scene],()=>{grantFlags(flag);saveGame();onComplete?.();});
}
function playColiseoSuggestion(onComplete){
  if(progression.coliseo_suggestion_seen)return false;
  preloadDialoguePortraits(coliseoSuggestion);
  return playColiseoCards(openDialogue,coliseoSuggestion,()=>{
    grantFlags("coliseo_suggestion_seen");saveGame();onComplete?.();
  });
}
function startColiseoPunchline(event){
  const finish=()=>{
    grantFlags([event.properties.sets,"coliseo_scene_seen"]);
    saveGame();
  };
  preloadDialoguePortraits(coliseoPunchline);
  const play=()=>playColiseoCards(openDialogue,coliseoPunchline,finish);
  if(!progression.coliseo_suggestion_seen)return playColiseoSuggestion(play);
  return play();
}
function checkColiseoScene(){
  if(currentArea!=="coliseo"||progression.coliseo_scene_seen||activeDialogue||scout||coliseoArrivalX===null)return false;
  const event=(activeLevel.objects.event||[]).find(o=>o.id==="coliseo_laugh_event");
  if(!event||!requirementsMet(event.properties.requires))return false;
  const distance=Number(event.properties.triggerDistance)||120;
  if(!activeActors().some(a=>Math.abs(centerX(a)-coliseoArrivalX)>=distance))return false;
  return startColiseoPunchline(event);
}

function roomEntrance(){
  if(interior||TUTORIAL_MODE||sideRun||campusWalk||professorFight||alcidesFight)return null;
  return gifts.findEntrance(currentArea,progression);
}
function atEntrance(entry){
  return player.grounded&&near(entry,entry===gifts.bus?68:34);
}
function resetRoomActors(point){
  clearCombatVisuals();sugaCast=null;barrierTimer=0;scout=false;focusMouse=false;
  scentGuide=null;scentGuideTime=0;messageTimer=0;walkPair=null;partner=null;
  player.strike=null;player.hurtTimer=player.throwTimer=player.attackTimer=player.knockback=0;
  placeAt(point);player.invulnerable=1;player.respawnProtection=0;
  if(split)createPartner();
  snapCamera();clearPostKeys();
}
function enterInterior(entry){
  // Suspend the actual block. Autosaves keep its checkpoint, never a transient room ID.
  const origin={level:activeLevel,enemies:levelEnemies,cameras:securityCameras,area:currentArea,
    point:{x:centerX(player),y:player.y+player.height},checkpoint:saveCheckpointId,x:player.checkpointX,y:player.checkpointY};
  interior=gifts.createInterior(entry);interior.origin=origin;
  activeLevel=interior;currentArea="hideaway";WORLD_WIDTH=interior.width;WORLD_HEIGHT=interior.height;
  securityCameras=[];levelEnemies=[];
  resetRoomActors(interior.objects.spawn[0]);
  beginEntrance(gifts.EXIT);
  player.checkpointX=player.x;player.checkpointY=player.y;
  gifts.art(entry.scene);
  if(entry.scene==="cafe"&&!progression.luz_won){
    interior.boss=cafe.createLuz();levelEnemies=[interior.boss];
    openDialogue({name:"Doña Luz",portrait:"./src/assets/postgame/luz_face.webp",lines:[
      "¡Ay, mis amores! ¿Cómo así que ya se van? Primero otra arepita, después un abrazo…",
      "¿Que los espera Xamantha? ¡Pues que venga ella también! De aquí no se me escapa ni una patica."
    ]});
  }
  if(entry===gifts.bus&&new URLSearchParams(location.search).get("debugLevel")!=="1"){
    loadingLevel=true;
    const transition=startEntry("home",progression);
    void transition.finish().finally(()=>{loadingLevel=false;clearPostKeys();syncQuickActions();});
  }
}
function leaveInterior(respawning=false){
  if(!interior)return;
  const o=interior.origin;interior=null;
  currentArea=o.area;activeLevel=o.level;levelEnemies=o.enemies;securityCameras=o.cameras;
  WORLD_WIDTH=activeLevel.width;WORLD_HEIGHT=activeLevel.height;
  saveCheckpointId=o.checkpoint;player.checkpointX=o.x;player.checkpointY=o.y;
  resetRoomActors(respawning?{x:o.x+player.width/2,y:o.y+player.height}:o.point);
  if(!respawning)beginEntrance({...o.point,temporary:true});
  saveGame();
}
function wear(k){
  progression["jewel_"+k.id]=true;progression.worn=k.id;saveGame();
}
function interactInterior(){
  if(!pressed.has("KeyE")||!player.grounded||teamRooted())return;
  const {entry,chest,boss}=interior;
  if(near(gifts.EXIT,38)){
    if(boss?.alive){showMessage("¡Todavía falta el abrazo!",2);return;}
    beginExit(gifts.EXIT,leaveInterior);return;
  }
  if(entry===gifts.bus){
    const change=near(gifts.dresser,68);
    if(!change&&!near(gifts.hostess,62))return;
    const owned=gifts.keepsakes.filter(k=>gifts.found(k,progression));
    let k=gifts.selection(progression);
    if(change&&owned.length){k=owned[(owned.indexOf(k)+1)%owned.length];wear(k);}
    openDialogue({name:"Xamantha",portrait:k?gifts.picture(k.id):"./src/assets/portraits/xamantha_portrait.png",
      lines:[k?k.line:"¡Ven, Copito! Guardé un joyero para los tesoros que encuentres. ¿Has visto esos destellos en el campus?"]});
  }else if(!boss?.alive&&near(chest,43)&&!gifts.found(entry,progression)){
    wear(entry);
    openDialogue({name:entry.name,portrait:gifts.picture(entry.id),lines:["¡Lo encontraste! Xamantha ya puede lucirlo."]});
  }
}
function updatePair(dt){
  const o=activeLevel.objects;
  if(!gifts.finished(progression)||interior||TUTORIAL_MODE||inPool()||o.npcShop?.length||
    o.summon?.some(n=>n.properties.npc==="julian")||o.npc?.some(n=>n.id==="b19_xamantha")||
    o.storyNpc?.some(n=>n.properties.npc==="julian"&&requirementsMet(n.properties.requires))){
    walkPair=null;return;
  }
  walkPair=stroll(walkPair,activeLevel,player,dt,wrapsActor(player));
}
function synergy(){
  if(equipped("emp")&&equipped("drone"))return "Pulso aéreo · Z para volar y 1 para lanzar la EMP desde el minidrón.";
  if(equipped("emp")&&equipped("rc_car"))return "Pulso móvil · G para lanzar el carro y 1 para emitir la EMP desde él.";
  if(equipped("magnet")&&equipped("pebble"))return "Retorno magnético · Acierta una pedrada o haz parry con ella para ahorrar 0,8 s.";
  return "";
}
function recoverStone(p){
  if(!equipped("magnet")||!equipped("pebble"))return;
  pebbleCooldown=Math.max(0,pebbleCooldown-.8);
  combatEffects.push({type:"return",x:p.x,y:p.y,feet:p.feet,duration:.28,age:0});
  saveGame();
}

function interactMap(dt=1/60) {
  if(interior){interactInterior();return;}
  const entry=roomEntrance();
  if(entry&&pressed.has("KeyE")&&atEntrance(entry)&&!teamRooted()){
    if(partner&&!actorNear(partner,entry,75)){showMessage("Reúne a los ratones para entrar",2);return;}
    enterInterior(entry);return;
  }
  if(sideRun){interactMission();return;}
  if(currentArea==="tutorial"){
    for(const cp of activeLevel.objects.checkpoint||[]){
      if(activeActors().some(a=>a.grounded&&actorNear(a,cp,24))&&saveCheckpointId!==cp.id){
        saveCheckpointId=cp.id;player.checkpointX=cp.x-player.width/2;player.checkpointY=cp.y-player.height;
        showMessage("Checkpoint de práctica",2);
      }
    }
    if(pressed.has("KeyE")&&near({x:120,y:TRAINING_FLOOR},45))showTrainingDialogue();
    return;
  }
  const trappedTeam=teamRooted();
  if(startProfessorFight()||checkB19Story())return;
  if(checkColiseoScene())return;
  if(currentArea==="bloque_14"&&progression.b14_coliseo_clue&&!progression.story_b14_backpack&&playStory("b14Backpack","story_b14_backpack",()=>playColiseoSuggestion()))return;
  if(currentArea==="bloque_14"&&progression.misty_roster&&!progression.story_misty_memory&&!(DEV_ENABLED&&devMistyManual)&&playStory("mistyMemory","story_misty_memory"))return;
  for(const npc of activeLevel.objects.storyNpc||[]){
    const p=npc.properties;
    if(npc.id==="b20_alcides"&&!progression.b21_key)continue;
    if(!requirementsMet(p.requires)||progression[p.flag]||!activeActors().some(a=>actorNear(a,npc,80)))continue;
    if(playStory(p.scene,p.flag,()=>{if(p.grants){grantFlags(p.grants);saveGame();showMessage("¡Mochila y mapa actualizados! Intercampus o Bloque 16.",5);}}))return;
  }
  const contacts = new Set();
  const previousContacts = checkpointContacts;
  checkpointContacts = contacts;
  for (const cp of activeLevel.objects.checkpoint || []) {
    if (!requirementsMet(cp.properties.requires) || !activeActors().some(a=>actorNear(a,cp))) continue;
    contacts.add(cp.id);
    // Entering a checkpoint saves it once. Standing on different checkpoints must
    // not cause the shared respawn point to alternate every frame.
    if (previousContacts.has(cp.id)) continue;
    const first = !requirementsMet(cp.properties.grants);
    const changed = saveCheckpointId !== cp.id;
    saveCheckpointId = cp.id;
    player.checkpointX = cp.x - player.width/2; player.checkpointY = cp.y - player.height;
    if (first) {
      grantFlags(cp.properties.grants);
      if (cp.id === "cp_dash") showMessage("Orbe adquirido: dash con K o Shift", 4);
      else if (cp.id === "cp_suga") {
        playGameSound("suga_meow");
        openDialogue({...agoraDialogues.suga, onClose: () => showMessage("F: invoca a Suga · cura en los checkpoints", 4)});
      } else showMessage("Checkpoint activado");
    } else if (changed) showMessage("Checkpoint guardado");
    if (changed || first) saveGame();
    if (activeDialogue) return;
  }
  for (const npc of activeLevel.objects.npcShop || []) {
    if (!near(npc) || !requirementsMet(npc.properties.requires) || requirementsMet(npc.properties.grants)) continue;
    grantFlags(npc.properties.grants);
    if (currentArea === "agora" && npc.id === "julian") {
      openDialogue({...agoraDialogues.backpack, onClose: () => showMessage("I: mochila · M: mapa · busca el Bloque 21", 5)});
    }
    saveGame();
    if (activeDialogue) return;
  }
  if(pressed.has("KeyE")&&merchantNearby()){openMerchant();return;}
  if(pressed.has("KeyE")){
    for(const o of activeLevel.objects.unlock||[]){
      const p=o.properties;
      if(p.character!=="misty"||!near(o,56)||requirementsMet(p.sets))continue;
      if(trappedTeam){showMessage("Libera al equipo antes de rescatar a Misty");continue;}
      if(!requirementsMet(p.requires)){showMessage("Derrota los 12 robots de la arena");continue;}
      if(partner&&!actorNear(partner,{x:centerX(player),y:player.y+player.height},48)){showMessage("Reúne al equipo para rescatar a Misty");continue;}
      grantFlags(p.sets);selectCharacter("misty",true);saveGame();
      if(playStory("mistyMemory","story_misty_memory",()=>showMessage("¡Misty rescatada! J: garra · V: cambiar en checkpoints",5)))return;
    }
    for(const o of [...(activeLevel.objects.event||[]),...(activeLevel.objects.permit||[])]){
      if(o.id==="coliseo_laugh_event")continue; // automatic cinematic, never an E pickup
      const p=o.properties;
      if(!p.sets||requirementsMet(p.sets)||!activeActors().some(a=>actorNear(a,o,48)))continue;
      if(!requirementsMet(p.requires||p.requiresFlags)){showMessage("Completa primero los objetivos anteriores");continue;}
      grantFlags(p.sets);
      if(p.reward)grantFlags(p.reward);
      saveGame();showMessage(p.reward?"¡Segundo bolsillo de la mochila recibido!":"¡Permisos del Bloque 19! Regresa con Copito.",5);
    }
  }
  for (const pickup of activeLevel.objects.unlock || []) {
    if (!near(pickup) || !pickup.properties.grants || !requirementsMet(pickup.properties.requires) || requirementsMet(pickup.properties.grants)) continue;
    if(pickup.id==="mouse_unlock"){
      if(trappedTeam)continue;
      const rescue=()=>{grantFlags(pickup.properties.grants);selectCharacter("mice",true);saveGame();showMessage("¡Misky y Algodón rescatados! Misky: WASD · Algodón: flechas · R: reunir",5);};
      if(playStory("miskyRescue","story_misky_rescue",rescue))return;
      if(progression.story_misky_rescue)rescue();
      continue;
    }
    grantFlags(pickup.properties.grants);
    showMessage(pickup.id === "food" ? "Comida: derrota 5 enemigos y pulsa H" : "Habilidad adquirida", 4);
    saveGame();
  }
  for(const item of activeLevel.objects.key||[]){
    if(requirementsMet(item.properties.requires)&&!requirementsMet(item.properties.grants)&&
      (near(item,24)||(partner&&actorNear(partner,item,24)))){
      grantFlags(item.properties.grants);saveGame();showMessage("Llave del Bloque 20 conseguida",4);
    }
  }
  for(const u of activeLevel.objects.upgrade||[]){
    if(collectedUpgrades.has(u.id)||!activeActors().some(a=>actorNear(a,u,20)))continue;
    const old=stats();collectedUpgrades.add(u.id);const next=stats();
    if(u.kind==="heart"){
      player.maxHealth=next.maxHealth;player.health=Math.min(player.maxHealth,player.health+1);
      playGameSound("heal");
      showMessage("¡Corazón permanente! Vida máxima "+player.maxHealth+"/9",5);
    }else{
      // Preserve the completed fraction when an already-running recharge is shortened.
      sugaCooldown*=next.sugaCooldown/old.sugaCooldown;
      pebbleCooldown*=next.pebbleCooldown/old.pebbleCooldown;
      showMessage("¡Poder +"+next.damageBonus+"!"+(next.power===2?" · Suga y pedrada: recarga −30%":""),5);
    }
    saveGame();
  }
  for (const coin of activeLevel.objects.coin || []) {
    const id = currentArea+":"+coin.id;
    if(collectedCoins.has(id))continue;
    let pos=magnetCoins.get(id)||{x:coin.x,y:coin.y};
    if(equipped("magnet")){
      const distance=a=>Math.hypot(deltaX(centerX(a),pos.x,a.y+a.height),a.y+a.height-pos.y);
      const target=activeActors().filter(a=>distance(a)<=WHIP_RANGE).sort((a,b)=>distance(a)-distance(b))[0];
      if(target){const dx=deltaX(centerX(target),pos.x,target.y+target.height),dy=target.y+target.height-pos.y,len=Math.hypot(dx,dy)||1,step=Math.min(1,840*dt/len);
        pos={x:pos.x+dx*step,y:pos.y+dy*step};if(wrapAt(pos.y))pos.x=mod(pos.x,WORLD_WIDTH);magnetCoins.set(id,pos);}
    }
    if(activeActors().some(a=>actorNear(a,pos,20))){magnetCoins.delete(id);collectedCoins.add(id);money+=coin.properties.value||1;saveGame();}
  }
  // Clue dependencies are checked at the pickup as well as at campus doors.
  if(pressed.has("KeyE")){
    for(const clue of activeLevel.objects.clue||[]){
      if(!clue.properties.sets || requirementsMet(clue.properties.sets) ||
        !requirementsMet(clue.properties.requires) || !activeActors().some(a=>actorNear(a,clue,56))) continue;
      if(clue.id==="b20_clue"&&!progression.b21_key){showMessage("Busca primero la llave en el Bloque 21.");continue;}
      if(clue.id==="b14_coliseo_clue"&&!progression.b20_clue){showMessage("Busca primero la manilla en el Bloque 20.");continue;}
      grantFlags(clue.properties.sets);
      saveGame();
      if(currentArea==="intercampus"){playStory("nachito","story_nachito_letter");return;}
      showMessage(currentArea==="bloque_20"?"¡Manilla lila XKHC! Sigue la pista en el Bloque 14.":"¡Mochila de Xamantha! Busca al equipo en el Coliseo.",5);
      if(currentArea==="bloque_14"&&clue.id==="b14_coliseo_clue"&&playStory("b14Backpack","story_b14_backpack",()=>playColiseoSuggestion()))return;
    }
  }
  for (const exit of activeLevel.objects.worldExit || []) {
    if (!activeActors().some(a=>actorNear(a,exit,24)) || !pressed.has("KeyE")) continue;
    if(trappedTeam){showMessage("Libera al equipo antes de salir");continue;}
    if(professorFight||alcidesFight){showMessage("Termina el combate antes de salir");continue;}
    if(!campusBuilding(currentArea))continue;
    if(!activeActors().every(a=>actorNear(a,exit,64))){showMessage("Reúne al equipo antes de salir");continue;}
    // Both ends of the level lead to the campus.
    beginExit(exit,()=>openCampusExterior(exit));
    return;
  }
}

function doorActors(){
  return activeActors().map(a=>({id:actorId(a),x:centerX(a),y:a.y+a.height,facing:a.facing||1}));
}
function beginExit(exit,done,actors=doorActors(),seconds=EXIT_SECONDS){
  if(exitMotion||defeatMotion||loadingLevel)return;
  exitMotion={exit,done,age:0,seconds,actors};
  clearPostKeys();syncQuickActions();
}
function beginEntrance(door,seconds=.54){
  const actors=doorActors(),{x,y}=actors[0];
  const exit=door||activeLevel.objects.worldExit?.find(o=>Math.abs(o.y-y)<8&&Math.abs(o.x-x)<190)
    ||{x,y,temporary:true};
  exitMotion={exit,entering:true,age:0,seconds,actors};
  clearPostKeys();syncQuickActions();
}
function paintDoorPet(id,frame){
  const mouse=id==="misky"||id==="algodon";
  const sheet=mouse?mouseSprites[id].walk:id==="misty"?mistySprites.walk:id==="suga"?sugaWalkSprite:campusCopitoWalk;
  const fw=mouse?56:96,fh=mouse?40:80,w=mouse?36:id==="copito"?44:60,h=w*fh/fw;
  if(!sheet?.complete||!sheet.naturalWidth)return;
  if(id==="suga")ctx.scale(-1,1);
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(sheet,frame*fw,0,fw,fh,-w/2,-h*(id==="misty"?1:.9),w,h);
  if(id==="copito"&&progression.backpack&&backpackOverlay.naturalWidth)ctx.drawImage(backpackOverlay,-15,-21,15,15);
}
function advanceExit(dt){
  exitMotion.age+=dt;
  if(exitMotion.age>=exitMotion.seconds){
    const {done}=exitMotion;exitMotion=null;clearPostKeys();done?.();syncQuickActions();
  }
  pressed.clear();
}
function openCampusExterior(exit){
  if(TUTORIAL_MODE||campusWalk||loadingLevel)return;
  const walk=makeCampusWalk(currentArea,exit.id);
  if(!walk)return;
  clearCombatVisuals();sugaCast=null;barrierTimer=0;scout=false;scentGuideTime=0;scentGuide=null;
  campusWalk=walk;campusSaveClock=0;
  // Keep the indoor formation in the save, but only Misky walks outdoors.
  partner=null;focusMouse=false;
  // Preserve the door as the actual interior return point, also on reload.
  saveCheckpointId=exit.id;player.checkpointX=exit.x-player.width/2;player.checkpointY=exit.y-player.height;
  keys.clear();pressed.clear();messageTimer=0;
  saveGame();syncQuickActions();
}
function chooseCampusEntry(building){
  if(!campusWalk||!building||loadingLevel||activeDialogue)return;
  if(!campusCanEnter(building.id,progression)){
    showMessage(campusAccessReason(building.id,progression),3);return;
  }
  const side=missionForArea(building.id);if(side){enterSideMission(side.id,true);return;}
  const route=campusWalk;
  const target=building.id;
  const spawn=target===route.fromArea?route.fromExit:target==="bloque_21"?"b21_entry":null;
  const enter=()=>{
    if(!campusWalk||loadingLevel)return;
    // Recheck roster and race eligibility after dialogue.
    if(!campusCanEnter(target,progression)){showMessage(campusAccessReason(building.id,progression),3);return;}
    if(target==="bloque_19"&&(mouseMode||mistyMode)){
      // The finale requires Copito. The group was already reunited at the
      // exit, but the suspended interior may no longer be next to a checkpoint.
      mouseMode=false;mistyMode=false;split=false;partner=null;setBody(false);resetActorDash(player);
    }
    void switchLevel(target,spawn||null,false,true);
  };
  if(target!==route.fromArea){
    if(target==="bloque_21"&&progression.food&&playStory("b21Arrival","story_b21_arrival",enter))return;
    if(target==="bloque_20"&&progression.b21_key&&playStory("b21End","story_b21_end",enter))return;
    if(target==="coliseo"&&progression.b14_coliseo_clue&&playColiseoSuggestion(enter))return;
  }
  enter();
}
function updateCampusExterior(dt){
  const dx=Number(keys.has("KeyD")||keys.has("ArrowRight"))-Number(keys.has("KeyA")||keys.has("ArrowLeft"));
  const dy=Number(keys.has("KeyS")||keys.has("ArrowDown"))-Number(keys.has("KeyW")||keys.has("ArrowUp"));
  stepCampusWalk(campusWalk,dx,dy,dt,modifiers().speed);
  if(pressed.has("KeyE")){
    const building=nearestCampusDoor(campusWalk);
    if(building)chooseCampusEntry(building);else showMessage("Acércate a la entrada de un bloque",2);
  }
  if(campusWalk){
    campusSaveClock+=dt;
    if(campusSaveClock>=1.5){campusSaveClock=0;saveGame();}
  }
  messageTimer=Math.max(0,messageTimer-dt);
  // Cooldowns should continue to recover while walking outdoors.
  sugaCooldown=Math.max(0,sugaCooldown-dt);barrierCooldown=Math.max(0,barrierCooldown-dt);pebbleCooldown=Math.max(0,pebbleCooldown-dt);rcCooldown=Math.max(0,rcCooldown-dt);
  syncQuickActions();pressed.clear();
}
function updatePlayer(dt) {
  if (!activeLevel || loadingLevel || activeDialogue || defeatMotion) return;
  if(scout){if(pressed.has("KeyQ"))toggleScout();else updateScout(dt);return;}
  if(!inPool()){
    if(pressed.has("KeyT"))toggleMice();
    if(pressed.has("KeyV"))toggleMisty();
    if(exitMotion||defeatMotion)return;
    if(pressed.has("KeyR"))toggleSplit();
  }
  if(pressed.has("KeyC")&&partner){focusMouse=!focusMouse;snapCamera();}
  if(!inPool()&&pressed.has("KeyQ"))toggleScout();
  if(scout){updateScout(dt);return;}
  scentGuideTime=Math.max(0,scentGuideTime-dt);
  if(scentGuideTime>0)scentGuide=trainingAwareScentTarget();
  tickPuzzleAnimations(dt);
  const left = (!split && keys.has("ArrowLeft")) || keys.has("KeyA");
  const right = (!split && keys.has("ArrowRight")) || keys.has("KeyD");
  const jump = (split?["KeyW"]:["ArrowUp","KeyW","Space"]).some(k=>pressed.has(k));
  const dash = ["KeyK","ShiftLeft","ShiftRight"].some(k=>pressed.has(k));
  const move = Number(right)-Number(left);
  if (move && player.dashTimer <= 0 && !player.hurtTimer&&(!player.rootTrap||dash)) player.facing = move;
  jumpActor(player,jump,move,player.jumpSpeed);
  if (!player.hurtTimer && ((!split && pressed.has("ArrowDown")) || pressed.has("KeyS"))) {
    beginManualPogo(player);
  }
  beginActorDash(player,dash);
  player.attackTimer = Math.max(0, player.attackTimer - dt);
  player.attackCooldown=Math.max(0,(player.attackCooldown||0)-dt);
  player.invulnerable = Math.max(0, player.invulnerable - dt);
  player.respawnProtection=Math.max(0,(player.respawnProtection||0)-dt);
  const steps = Math.max(1, Math.ceil(dt*120));
  for (let i=0;i<steps;i++) {
    const h=dt/steps;
    dropTimer=Math.max(0,dropTimer-h);
    if(player.rootTrap){moveRootedActor(player,h);continue;}
    const dashing = player.dashTimer > 0;
    player.vx = player.hurtTimer>0 ? player.knockback : dashing ? player.facing*actorDashSpeed() : move*player.speed*modifiers().speed;
    player.hurtTimer=Math.max(0,player.hurtTimer-h);
    player.vy = dashing ? 0 : Math.min(touchingWall(player,move)?85:1056,player.vy+GRAVITY*h);
    moveAndCollide(player,h);
    updateActorDash(player,dashing,h);
    if(activeDialogue)return;
  }
  actorVisualMotion(player,dt);
  if(!wrapsActor(player))player.x = Math.max(0,Math.min(WORLD_WIDTH-player.width,player.x));
  if(inPool()){
    const run=sideRun;
    if(run.phase==="ready"&&centerX(player)>=START_X){startPoolRace();return;}
    const result=raceStatus(run,dt,player.y+player.height,centerX(player),activeLevel.goal.x);
    if(result==="water"||result==="timeout"){
      resetPoolRace(result==="water"?"¡Al agua! Vuelve a la bandera.":"Xamantha ganó. ¡Inténtalo otra vez!");
      return;
    }
    if(result==="won"){
      run.flags.race=true;run.phase="won";
      beginExit(activeLevel.objects.worldExit[1],finishMission);return;
    }
    interactMission();return;
  }
  if (player.y + player.height >= WORLD_HEIGHT-(wrapsActor(player)?0:96) || player.y < -player.height ||
      (activeLevel.objects.hazard||[]).some(h=>rectsOverlap(player,h))) { beginDefeat(false); return; }
  if (currentArea === "agora" && !mouseMode && !progression.backpack && !progression.story_agora_husky_encounter) {
    const husky = levelEnemies.find(e => e.id === "enemy_1" && e.alive);
    if (husky && actorDistance(player, husky) <= 175 &&
        Math.abs(player.y + player.height - husky.y - husky.height) <= 100){
      husky.audioAlerted=true;barkHusky(husky);
      if(playAgoraStory("firstHusky", "story_agora_husky_encounter"))return;
    }
  }
  if (pressed.has("KeyJ"))playerAttack();
  if (pressed.has("KeyX"))throwPebble(player);
  if (pressed.has("KeyG"))launchRcCar(player);
  if (activeDialogue) return;
  updatePartner(dt);if(activeDialogue||defeatMotion)return;updatePuzzles(dt);
  interactMap(dt);
  if(loadingLevel||exitMotion)return;
  if (!activeDialogue && inventoryBox.hidden) {
    if (pressed.has("KeyB")) activateBarrier();
    if (pressed.has("KeyH")) consumeFood();
    if (pressed.has("KeyF")) summonSuga(player);
    if (partner && pressed.has("KeyO")) summonSuga(partner);
  }
}

// Keep the active pet above the dialogue panel without moving its collider.
function frameDialoguePet(dt){
  if(!activeDialogue||activeDialogue.vignette||activeDialogue.portraits?.length||
     campusWalk||scout||interior||inPool()||loadingLevel||defeatMotion||!activeLevel)return;
  const actor=focusMouse&&partner?partner:player;
  const safeFeet=viewHeight()*.32;
  const target=Math.max(0,Math.min(WORLD_HEIGHT-viewHeight(),actor.y+actor.height-safeFeet));
  // Never pan away from a pet that is already above the card.
  if(target>camera.y)camera.y+=(target-camera.y)*Math.min(1,Math.max(0,dt)*12);
}
function update(dt) {
  if(activeDialogue)frameDialoguePet(dt);
  if (resetPending || paused || devConsoleVisible || introActive || activeDialogue || loadingLevel || !activeLevel) {
    syncQuickActions();
    pressed.clear();
    return;
  }
  if(defeatMotion){advanceDefeat(dt);return;}
  if(exitMotion){advanceExit(dt);return;}
  if(sideRun){
    sideRun.time+=dt;
    if(sideRun.swap&&sideRun.time-sideRun.swap.at>=.31)sideRun.swap=null;
  }
  if(interior)interior.time+=dt;
  droneCooldown=Math.max(0,droneCooldown-dt);empCooldown=Math.max(0,empCooldown-dt);empFlash=Math.max(0,empFlash-dt);
  if(!TUTORIAL_MODE){
    runStats.seconds+=dt;statSaveClock+=dt;
    if(statSaveClock>=15){statSaveClock=0;saveGame();}
  }
  if(campusWalk){updateCampusExterior(dt);return;}
  if(inPool()){
    for(const [i,id] of RACERS.entries())if(pressed.has("Digit"+(i+1))||pressed.has("Numpad"+(i+1)))chooseRacer(id);
    if(sideRun.phase==="dive"){
      sideRun.dive=Math.min(DIVE_TIME,sideRun.dive+dt);
      if(sideRun.dive>=DIVE_TIME){sideRun.phase="race";sideRun.racing=true;messageTimer=0;}
      pressed.clear();return;
    }
  }
  if(drone){updateDrone(dt);if(!defeatMotion)updateEnemyLoot(dt,false);syncQuickActions();pressed.clear();return;}
  if(!inPool()&&pressed.has("KeyZ")&&toggleDrone()){syncQuickActions();pressed.clear();return;}
  if(!inPool()&&pressed.has("Digit1"))activateEMP();
  if(initialPetAnnouncement){initialPetAnnouncement=false;announcePet();}
  updatePlayer(dt);
  if(defeatMotion){pressed.clear();return;}
  if(exitMotion){pressed.clear();return;}
  if(loadingLevel){pressed.clear();return;}
  if(campusWalk){syncQuickActions();pressed.clear();return;}
  if(activeDialogue){syncQuickActions();pressed.clear();return;}
  if(scout){syncQuickActions();messageTimer=Math.max(0,messageTimer-dt);pressed.clear();return;}
  copitoAnimator.update(player, dt);

  if(!activeDialogue){
    updateCombatVisuals(dt);if(!activeDialogue)updateLevelEnemies(dt);
    if(defeatMotion){pressed.clear();return;}
    updateSupport(dt);updateRcCar(dt);
  }
  if(!activeDialogue&&!defeatMotion)updateEnemyLoot(dt);
  pebbles=pebbles.filter(p=>!p.done);
  criticalTime=player.health===1?criticalTime+dt:0;
  syncQuickActions();

  updatePair(dt);
  if(interior)snapCamera();
  else if(inPool())followRace();
  else followActor(dt);

  messageTimer = Math.max(0, messageTimer - dt);
  shake = Math.max(0, shake - dt * 30);
  pressed.clear();
}
function followActor(dt){
  const target=focusMouse&&partner?partner:player;
  const targetCameraX = target.x - CAM_W * 0.42;
  camera.x += deltaX(targetCameraX,camera.x,target.y+target.height) * Math.min(1, dt * 5);
  camera.x = wrap()?mod(camera.x,WORLD_WIDTH):Math.max(0,Math.min(WORLD_WIDTH-CAM_W,camera.x));
  const targetCameraY = target.y - CAM_H * 0.55;
  camera.y += (targetCameraY - camera.y) * Math.min(1, dt * 5);
  camera.y = Math.max(0, Math.min(WORLD_HEIGHT - CAM_H, camera.y));
}

function drawWorld() {
  ctx.fillStyle = "#617f7e";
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
  const zoom=viewZoom(),camW=viewWidth(),camH=viewHeight();
  ctx.scale(zoom,zoom);
  ctx.translate(-Math.round(camera.x),-Math.round(camera.y));
  const tileImage = levelTileImages[currentArea];
  const ts = activeLevel.map.tilesets[0], tile = activeLevel.tileSize;
  const baseCameraX=camera.x;
  const deathView=defeatMotion?defeatView(defeatMotion):null;
  const wrappedView=defeatMotion?(Boolean(defeatMotion.wrapWidth)||wrapAt(camera.y+camH*.55+player.height)):scout?(camW<WORLD_WIDTH&&(currentArea==="bloque_21"||currentArea==="bloque_14"&&camera.y+camH>1344)):wrap();
  for(const offset of (wrappedView?[-WORLD_WIDTH,0,WORLD_WIDTH]:[0])){
  if(baseCameraX+camW<offset || baseCameraX>offset+WORLD_WIDTH)continue;
  ctx.save();ctx.translate(offset,0);camera.x=baseCameraX-offset;
  if(currentArea==="bloque_14"&&offset){ctx.beginPath();ctx.rect(0,1344,WORLD_WIDTH,WORLD_HEIGHT-1344);ctx.clip();}
  if(interior)gifts.drawInterior(ctx,interior,progression,near);
  else if(sideRun)drawMissionWorld(ctx,activeLevel,sideRun,camera,camW);
  else if(currentArea==="tutorial")drawTrainingArena(ctx,activeLevel);
  else if(!campusArtLoaded||!drawCampusArt(ctx,campusArtImage,campusPanoramas,activeLevel,currentArea,camera,camW,camH,offset)) for (const layer of activeLevel.tileLayers) {
    const x0=Math.max(0,Math.floor(camera.x/tile)), x1=Math.min(layer.width,Math.ceil((camera.x+camW)/tile)+1);
    const y0=Math.max(0,Math.floor(camera.y/tile)), y1=Math.min(layer.height,Math.ceil((camera.y+camH)/tile)+1);
    for(let row=y0;row<y1;row++) for(let col=x0;col<x1;col++) {
      const gid=layer.data[row*layer.width+col]; if(!gid) continue;
      const n=gid-ts.firstgid;
      ctx.drawImage(tileImage,(n%ts.columns)*tile,Math.floor(n/ts.columns)*tile,tile,tile,col*tile,row*tile,tile,tile);
    }
  }
  if(currentArea==="intercampus"&&spriteIntercampusBus.complete&&spriteIntercampusBus.naturalWidth){
    // Parked shuttles are scenery; their pixels never change collision geometry.
    for(const x of [384,1680,3008])if(x+350>camera.x&&x<camera.x+camW)ctx.drawImage(spriteIntercampusBus,x,414,350,174);
  }
  drawFurniture(ctx,furnitureSprites,activeLevel.furniture||[],camera,camW,camH);
  // A gate is an object: opening it never erases the solid/decor layers.
  for(const gate of activeLevel.objects.abilityGate||[]) {
    if(gate.properties.missionTask||isGateOpen(gate))continue;
    ctx.fillStyle="#394453";ctx.fillRect(gate.x,gate.y,gate.width,gate.height);
    ctx.fillStyle="#c9a55d";
    if(gate.height>gate.width) {
      for(let y=gate.y;y<gate.y+gate.height;y+=24)ctx.fillRect(gate.x+4,y,gate.width-8,4);
    } else {
      for(let x=gate.x;x<gate.x+gate.width;x+=24)ctx.fillRect(x,gate.y+4,4,gate.height-8);
    }
  }
  drawMapObjects();
  // Draw the attached vine behind the trapped pet and robot, even after
  // the original attack has been replaced by the reeling state.
  for(const a of activeActors()){
    const trap=a.rootTrap;if(!trap?.reeling)continue;
    const bot=levelEnemies.find(e=>e.alive&&e.id===trap.botId);if(!bot)continue;
    const origin=whipOrigin(bot),x=centerX(a)-trap.side*a.width*.14;
    const target={x:origin.x+deltaX(x,origin.x,bot.y+bot.height),y:a.y+a.height*.52};
    drawWhip(ctx,{origin,target,aim:target,time:trap.age,tether:true});
  }
  drawLevelEnemies();
  if(rcCar&&!rcCar.done){ctx.save();ctx.translate(rcCar.x,rcCar.feet);ctx.scale(rcCar.direction<0?1:-1,1);if(rcSprite.complete&&rcSprite.naturalWidth)ctx.drawImage(rcSprite,-16,-24,32,24);else{ctx.fillStyle="#b48ae0";ctx.fillRect(-14,-13,28,13);}ctx.restore();}
  for(const f of combatEffects.filter(f=>f.type==="dash"))drawCombatEffect(ctx,f);
  if(defeatMotion){
    if(deathView.phase==="collapse")paintDefeatedPets(deathView);
  }else if(exitMotion&&!activeDialogue){
    if(exitMotion.exit.temporary)drawExit(ctx,exitMotion.exit,exitMotion,()=>{},"");
    drawExiting(ctx,exitMotion,paintDoorPet);
  }else if(inPool()&&sideRun.swap){
    // A short visual handoff follows the swimmer's actual position. The race clock,
    // inputs and mid-air dash state keep running throughout.
    const {from,at}=sideRun.swap,age=sideRun.time-at;
    const entering=age>=.155,exit={x:centerX(player),y:player.y+player.height};
    const motion={exit,age:entering?age-.155:age,seconds:.155,entering,actors:[{...exit,id:entering?sideRun.racer:from,facing:player.facing}]};
    drawExiting(ctx,motion,paintDoorPet);
  }else{
    if(walkPair&&walkPair.level===activeLevel)drawStroll(ctx,walkPair);
    if(actorId(player)==="copito"&&progression.suga&&!sugaCast&&player.rest>17)drawRestingSuga();
    // Rooted poses already contain a pre-rendered impact variant.
    if(player.rootTrap)drawPet(ctx,player,drawPlayer);
    else withFlash(ctx,player,()=>drawPet(ctx,player,drawPlayer));
    drawSuga();
    if(partner){
      if(partner.rootTrap)drawPet(ctx,partner,()=>drawMouse(partner));
      else withFlash(ctx,partner,()=>drawPet(ctx,partner,()=>drawMouse(partner)));
    }
  }
  if(!scout)drawScentArrow(ctx,scentActor(),scentGuide,deltaX,scentGuideTime);
  for(const f of combatEffects.filter(f=>f.type!=="dash")){
    const x=wrapAt(f.feet)?mod(f.x,WORLD_WIDTH):f.x;
    if(f.type==="return"){
      const t=f.age/f.duration;
      const px=x+deltaX(centerX(player),x,f.feet)*t,py=f.y+(player.y+player.height/2-f.y)*t-32*Math.sin(Math.PI*t);
      ctx.fillStyle="#c789ff";ctx.fillRect(px-5,py-5,10,10);ctx.fillStyle="#fff2d8";ctx.fillRect(px-3,py-3,6,6);
      continue;
    }
    if(f.type==="capsuleBreak"){drawCapsule(ctx,spriteAlcidesCapsule,5,x,f.feet);continue;}
    drawCombatEffect(ctx,{...f,x,box:f.box?{...f.box,x:f.box.x+x-f.x}:undefined});
  }
  for(const p of pebbles){
    if(p.done)continue;
    const x=wrapAt(p.feet)?mod(p.x,WORLD_WIDTH):p.x;
    drawPebble(ctx,{...p,x},spritePebble);
  }
  for(const e of levelEnemies){
    if(!e.alive)continue;
    if(e.meleeAttack){
      const phase=meleePhase(e),box=enemyMeleeHitbox(e);
      if(phase==="windup"){
        ctx.save();ctx.strokeStyle="#f5c96e";ctx.lineWidth=1;ctx.setLineDash?.([3,3]);ctx.strokeRect(box.x,box.y,box.width,box.height);ctx.restore();
      }else if(phase==="active")drawSlash(ctx,{box,direction:e.direction,age:Math.max(0,e.meleeAttack.time-ENEMY_WINDUP),duration:ENEMY_ACTIVE,id:"enemy"});
    }
    if(e.whipAttack)drawWhip(ctx,e.whipAttack);
    if(!e.laserAttack)continue;
    const phase=botLaserPhase(e.laserAttack);
    if(phase==="charge"||phase==="fire")drawLaserBeam(ctx,e.laserAttack,phase==="fire");
  }
  for(const c of securityCameras)drawSecurityCamera(ctx,c,progression);
  if(professorFight)drawProfessorHazards(ctx,professorFight);
  if(alcidesFight)drawAlcidesHazards(ctx,alcidesFight,puzzleAtlas);
  if (devOverlay.hitboxes) {
    ctx.strokeStyle="#ff4bd8";ctx.lineWidth=1;
    for(const actor of activeActors()){
      ctx.strokeRect(actor.x,actor.y,actor.width,actor.height);
    }
    ctx.strokeStyle="#ff6a6a";
    for(const enemy of levelEnemies){if(enemy.alive){
      ctx.strokeRect(enemy.x,enemy.y,enemy.width,enemy.height);
      const radius=enemy.kind===LASER_BOT_KIND?LASER_BOT_RANGE:enemy.kind===PLANTER_KIND?WHIP_RANGE:0;
      if(radius){ctx.save();ctx.globalAlpha=.3;ctx.beginPath();ctx.arc(centerX(enemy),enemy.y+enemy.height/2,radius,0,Math.PI*2);ctx.stroke();ctx.restore();}
    }}
  }
  if (devOverlay.collisions) {
    ctx.strokeStyle="#55ddff";ctx.lineWidth=1;
    for(const collider of colliders()){ctx.strokeRect(collider.x,collider.y,collider.width,collider.height);}
  }
  if(barrierTimer>0){for(const a of activeActors())drawBarrier(ctx,a,barrierTimer);}
  camera.x=baseCameraX;ctx.restore();
  }
  ctx.restore();
  if(scout)drawScentMarkers(ctx,currentScentMarkers(),camera,zoom,VIEW_WIDTH,VIEW_HEIGHT,WORLD_WIDTH,wrapAt);
}
function drawMapObjects() {
  const label=(x,y,t)=>{ctx.font="bold 10px system-ui";ctx.textAlign="center";ctx.lineWidth=3;ctx.strokeStyle="#15202b";ctx.strokeText(t,x,y);ctx.fillStyle="#fff6e3";ctx.fillText(t,x,y);ctx.textAlign="left";};
  const entry=roomEntrance();
  if(entry)gifts.drawHint(ctx,entry,performance.now()/1000,atEntrance(entry),label,progression);
  if(sideRun)drawMissionMarkers(ctx,activeLevel,sideRun,label,missionReady(sideRun,levelEnemies));
  if(drone){withFlash(ctx,drone,()=>drawMissionAsset(ctx,"drone",drone.x-9,drone.y-7,drone.width+18,drone.height+14));
    if(drone.beam){ctx.strokeStyle="#a6f9ff";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(centerX(drone),drone.y+drone.height/2);ctx.lineTo(drone.beam.x,drone.beam.y);ctx.stroke();}
  }
  if(empFlash){ctx.strokeStyle="#b9e7ff";ctx.globalAlpha=empFlash/.5;ctx.lineWidth=5;ctx.beginPath();ctx.arc(empOrigin.x,empOrigin.y,2*LASER_BOT_RANGE*(1-empFlash/.5),0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}
  for(const e of levelEnemies)if(e.alive&&e.empTimer>0){ctx.fillStyle="#8ce7ff";ctx.fillRect(e.x,e.y-8,e.width,3);label(centerX(e),e.y-13,"EMP");}
  if(currentArea==="tutorial"){
    const teacher=TRAINING_LESSONS[tutorialLessonIndex].teacher;
    const im=teacher==="Xamantha"?spriteXamanthaLab:spriteJulian;
    if(im.complete&&im.naturalWidth)ctx.drawImage(im,103,TRAINING_FLOOR-78,34,78);
    label(120,TRAINING_FLOOR-84,teacher+" · E");
  }
  for(const cp of activeLevel.objects.checkpoint||[]) {
    if(!requirementsMet(cp.properties.requires))continue;
    const on=saveCheckpointId===cp.id || (cp.properties.grants && requirementsMet(cp.properties.grants));
    drawCheckpoint(ctx,cp,on,cp.id==="cp_dash"&&!player.hasDash,label);
  }
  for(const npc of activeLevel.objects.npcShop||[]) {
    if(spriteJulian.complete && spriteJulian.naturalWidth)ctx.drawImage(spriteJulian,npc.x-13,npc.y-50,26,50);
    label(npc.x,npc.y-55,"Julián");
  }
  for(const npc of activeLevel.objects.summon||[]){
    if(npc.properties.npc!=="julian")continue;
    ctx.fillStyle="#734e3c";ctx.fillRect(npc.x-49,npc.y-14,98,14);
    ctx.fillStyle="#d5b17c";ctx.fillRect(npc.x-49,npc.y-18,98,5);
    if(spriteJulian.complete&&spriteJulian.naturalWidth)ctx.drawImage(spriteJulian,npc.x-19,npc.y-76,38,64);
    label(npc.x,npc.y-86,"JULIÁN · E: TIENDA");
    label(npc.x,npc.y-98,"GADGETS Y MAPA");
  }
  for(const o of activeLevel.objects.unlock||[]) {
    if(o.properties.character==="misty"){
      if(progression.misty_roster)continue;
      const im=mistySprites.idle;
      if(im.complete&&im.naturalWidth)ctx.drawImage(im,0,0,96,80,o.x-30,o.y-50,60,50);
      label(o.x,o.y-55,progression.b14_arena_clear?"MISTY · E: RESCATAR":"MISTY · ARENA BLOQUEADA");
      continue;
    }
    if(requirementsMet(o.properties.grants))continue;
    if(o.id==="mouse_unlock"){
      const y=o.y-4+Math.sin(performance.now()/260)*3;
      if(spriteCapsule.complete&&spriteCapsule.naturalWidth)ctx.drawImage(spriteCapsule,o.x-22,y-40,44,40);
      else{ctx.fillStyle="#ba9770";ctx.fillRect(o.x-16,y-28,32,24);}
      label(o.x,o.y-51,"CÁPSULA DEL TIEMPO");continue;
    }
    if(o.id==="food"&&foodSprite.complete&&foodSprite.naturalWidth)ctx.drawImage(foodSprite,o.x-18,o.y-26,36,26);
    else{ctx.fillStyle="#bd8150";ctx.fillRect(o.x-9,o.y-15,18,15);ctx.fillStyle="#f2d2a0";ctx.fillRect(o.x-7,o.y-13,14,4);}
    label(o.x,o.y-22,o.id==="food"?"COMIDA":"OBJETO");
  }
  for(const p of activeLevel.objects.switch||[]){
    const a=mouseActor(p.properties.acceptedActor);
    const held=split&&a&&a.grounded&&actorNear(a,p,18);
    const done=progression[p.properties.puzzleId],frame=circuitFrame(done,held,puzzleAnimations.get(p.properties.puzzleId));
    if(!drawPuzzleSprite(ctx,puzzleAtlas,p.properties.acceptedActor==="algodon"?"sun":"moon",frame,p.x,p.y+2,38,38)){ctx.fillStyle=held?"#70dbb2":"#617c7f";ctx.fillRect(p.x-16,p.y-5,32,5);}
    label(p.x,p.y-29,p.properties.acceptedActor==="algodon"?"ALGODÓN":"MISKY");
  }
  for(const o of activeLevel.objects.key||[]){
    if(requirementsMet(o.properties.grants))continue;
    const ready=requirementsMet(o.properties.requires),t=performance.now()/420;
    const bob=ready?Math.round(Math.sin(t)*2):0;
    ctx.save();ctx.globalAlpha=ready?1:.46;ctx.imageSmoothingEnabled=false;
    if(blockKeySprite.complete&&blockKeySprite.naturalWidth)
      ctx.drawImage(blockKeySprite,Math.round(o.x-19),Math.round(o.y-42+bob),38,38);
    else{
      // Minimal silhouette until the local sprite has decoded.
      ctx.strokeStyle="#edb64e";ctx.lineWidth=3;ctx.beginPath();ctx.arc(o.x-6,o.y-23,6,0,Math.PI*2);ctx.stroke();
      ctx.fillStyle="#edb64e";ctx.fillRect(o.x,o.y-24,13,4);ctx.fillRect(o.x+9,o.y-20,4,6);
    }
    ctx.restore();
    label(o.x,o.y-46,ready?"LLAVE B20":"LLAVE B20 · CIRCUITO");
  }
  if(currentArea==="bloque_20"){
    for(const clue of activeLevel.objects.clue||[]){
      if(!requirementsMet(clue.properties.requires))continue;
      const collected=requirementsMet(clue.properties.sets);
      const x=clue.x,y=clue.y-26+Math.sin(performance.now()/250)*3;
      ctx.save();ctx.globalAlpha=.22;ctx.fillStyle="#edb1ff";ctx.beginPath();ctx.arc(x,y,43,0,Math.PI*2);ctx.fill();ctx.restore();
      if(collected)continue;
      if(spriteBracelet.complete&&spriteBracelet.naturalWidth)ctx.drawImage(spriteBracelet,x-35,y-20,70,40);
      else{ctx.strokeStyle="#c99aef";ctx.lineWidth=8;ctx.beginPath();ctx.ellipse(x,y,28,14,0,0,Math.PI*2);ctx.stroke();}
      label(x,y-43,"MANILLA DE XAMANTHA");label(x,y-30,progression.b21_key?"E · RECOGER":"LLAVE · BLOQUE 21");
    }
  }
  for(const o of activeLevel.objects.breakable||[]){
    const broken=requirementsMet(o.properties.sets);
    const isNachito=o.id==="intercampus_crate"||o.id==="tutorial_crate";
    const frame=containerFrame(objectHits[currentArea+":"+o.id]||0,broken,puzzleAnimations.get(o.id));
    drawPuzzleSprite(ctx,puzzleAtlas,isNachito?"crate":"safe",frame,o.x,o.y+1,60,60);
    if(o.id==="b14_safe"&&broken&&!progression.b14_coliseo_clue){
      if(spriteXamanthaBag.complete&&spriteXamanthaBag.naturalWidth)ctx.drawImage(spriteXamanthaBag,o.x-17,o.y-43,34,38);else{ctx.fillStyle="#764b87";ctx.fillRect(o.x-17,o.y-37,34,32);ctx.fillStyle="#bd91dc";ctx.fillRect(o.x-13,o.y-20,26,11);ctx.strokeStyle="#ead3fa";ctx.strokeRect(o.x-8,o.y-44,16,8);}
    }
    label(o.x,o.y-57,broken?(isNachito?"CAJA ABIERTA":progression.b14_coliseo_clue?"MOCHILA RECOGIDA":progression.b20_clue?"E · MOCHILA DE XAMANTHA":"MANILLA · BLOQUE 20"):(isNachito?"MISTY · J: GARRA":"CAJA FUERTE · MISTY"));
    if(!broken)label(o.x,o.y-69,(objectHits[currentArea+":"+o.id]||0)+"/"+o.properties.hits+" GARRAS");
  }
  const device=(o,id,w=44,h=44)=>{const im=deviceSprites[id];if(im?.complete&&im.naturalWidth)ctx.drawImage(im,o.x-w/2,o.y-h,w,h);else{ctx.fillStyle="#b7a4d4";ctx.fillRect(o.x-w/2,o.y-h,w,h);}};
  for(const o of activeLevel.objects.magicPlate||[]){
    const p=o.properties,a=mouseActor(p.acceptsActor),done=progression[p.circuit+"_off"];
    const on=mouseMode&&split&&a&&a.grounded&&actorNear(a,o,18);
    drawPuzzleSprite(ctx,puzzleAtlas,p.symbol,circuitFrame(done,on,puzzleAnimations.get(p.circuit)),o.x,o.y+2,40,40);
    label(o.x,o.y-35,p.acceptsActor==="algodon"?"SOL · ALGODÓN":"LUNA · MISKY");
  }
  for(const o of activeLevel.objects.fantasyCamera||[]){
    const on=requirementsMet(o.properties.sets);
    const age=puzzleAnimations.get(o.id);
    device(o,on?"eye_off_"+(age!=null&&age<.16?"1":"0"):"eye_active_"+Math.floor(performance.now()/160)%4,48,48);label(o.x,o.y-53,on?"CÁMARAS APAGADAS":"CONTROL DE CÁMARAS");
    if(!on){
      const held=Math.min(1,(puzzleHold[o.id]||0)/(o.properties.holdSeconds||CIRCUIT_HOLD));
      ctx.fillStyle="#263442";ctx.fillRect(o.x-22,o.y-65,44,5);
      ctx.fillStyle="#6de4c1";ctx.fillRect(o.x-21,o.y-64,42*held,3);
    }
  }
  for(const o of activeLevel.objects.fantasyAlarmBot||[]){
    const broken=requirementsMet(o.properties.sets),hits=objectHits[currentArea+":"+o.id]||0;
    const elapsed=puzzleAnimations.get(o.id);
    device(o,elapsed!=null&&elapsed<.32?"alarm_hit_"+Math.min(2,Math.floor(elapsed/.11)):broken?"alarm_broken":hits?"alarm_hit_0":"alarm_active_"+Math.floor(performance.now()/160)%4,44,44);
    label(o.x,o.y-48,broken?"ROTO":requirementsMet(o.properties.requiresFlags)?"MISTY · "+hits+"/2":"CÁMARAS ACTIVAS");
  }
  for(const o of activeLevel.objects.permit||[]){
    if(requirementsMet(o.properties.sets))continue;
    device(o,"permit_0");label(o.x,o.y-49,requirementsMet(o.properties.requiresFlags)?"E · PERMISOS B19":"PERMISOS BLOQUEADOS");
  }
  for(const o of activeLevel.objects.storyNpc||[]){
    const p=o.properties;if(!requirementsMet(p.requires))continue;
    const im=p.npc==="julian"?spriteJulian:spriteAlcides;
    if(p.npc==="alcides")drawAlcidesPose(ctx,spriteAlcides,o.x,o.y,-1,"idle",false,false);
    else if(im.complete&&im.naturalWidth)ctx.drawImage(im,o.x-24,o.y-64,48,64);
    label(o.x,o.y-72,p.npc==="julian"?"JULIÁN":"ALCIDES");
  }
  for(const o of activeLevel.objects.scent||[]){
    const done=progression.intercampus_scent;drawPuzzleSprite(ctx,puzzleAtlas,"moon",done?1:0,o.x,o.y+1,46,46);
    label(o.x,o.y-41,done?"RASTRO ENCONTRADO":"COPITO · Q: OLFATO");
  }
  if(currentArea==="intercampus"){
    for(const o of activeLevel.objects.clue||[]){
      if(requirementsMet(o.properties.sets))continue;
      const ready=requirementsMet(o.properties.requires);
      if(ready&&spriteNachito.complete&&spriteNachito.naturalWidth)ctx.drawImage(spriteNachito,o.x-26,o.y-55,52,52);
      else if(!ready)continue;
      label(o.x,o.y-56,ready?"E · NACHITO Y CARTA":"NACHITO · CIRCUITO BLOQUEADO");
    }
    label(2560,450,"1. COPITO  ·  2. MISKY + ALGODÓN  ·  3. MISTY");
    label(3040,520,"SALIDA AL CAMPUS →");
  }
  if(currentArea==="bloque_19"){
    for(const [x,y,t] of [[2210,2176,"↑ PISO 2"],[96,1728,"↑ PISO 3"],[2210,1280,"↑ PISO 4"],[96,832,"↑ AZOTEA"]])label(x,y-95,t);
    if(!progression.b19_alcides_defeated)label(1330,384-100,progression.b16_permit_b19?"ALCIDES · AZOTEA →":"PERMISOS · BLOQUE 16");
    if(progression.b19_alcides_defeated){
      const o=activeLevel.objects.npc.find(n=>n.id==="b19_xamantha");
      if(spriteXamanthaLab.complete&&spriteXamanthaLab.naturalWidth)ctx.drawImage(spriteXamanthaLab,o.x-17,o.y-78,34,78);
      label(o.x,o.y-85,"XAMANTHA");
      // Alcides stays on the roof, relaxed after the fight.
      drawAlcidesPose(ctx,spriteAlcides,o.x-160,o.y,1,"idle",false,false);
    }
  }
  for(const o of activeLevel.objects.npc||[]){
    if(o.id==="b16_copito_wait"&&(mouseMode||mistyMode)){
      const t=performance.now()/1000,bob=Math.round(Math.sin(t*2.4));
      ctx.save();ctx.translate(o.x,o.y);ctx.imageSmoothingEnabled=false;
      ctx.fillStyle="#14223188";ctx.fillRect(-18,-3,36,3);
      if(waitingBag.naturalWidth)ctx.drawImage(waitingBag,-22,-39,42,42);
      ctx.fillStyle="#47344b";ctx.fillRect(-15,-24,28,7);
      if(spriteCopito.naturalWidth)ctx.drawImage(spriteCopito,32,0,48,35,-15,-40+bob,34,25);
      if(waitingBag.naturalWidth)ctx.drawImage(waitingBag,0,waitingBag.naturalHeight*.38,waitingBag.naturalWidth,waitingBag.naturalHeight*.62,-22,-23,42,26);
      ctx.restore();
      label(o.x,o.y-44,"COPITO · ESPERA AQUÍ");
    }
  }
  for(const o of activeLevel.objects.event||[]){
    if(o.id==="coliseo_laugh_event"||requirementsMet(o.properties.sets))continue;
    ctx.fillStyle="#e2cc91";ctx.fillRect(o.x-20,o.y-32,40,32);label(o.x,o.y-38,"E · SEGUNDO BOLSILLO");
  }
  for(const u of activeLevel.objects.upgrade||[])if(!collectedUpgrades.has(u.id))drawUpgrade(ctx,u,performance.now());
  for(const o of activeLevel.objects.coin||[]) {
    if(collectedCoins.has(currentArea+":"+o.id))continue;
    const p=magnetCoins.get(currentArea+":"+o.id)||o;ctx.fillStyle="#bb8434";ctx.fillRect(p.x-4,p.y-8,8,10);ctx.fillStyle="#f5d278";ctx.fillRect(p.x-2,p.y-7,4,7);
  }
  for(const coin of currentLoot()){
    if(coin.x+18>=camera.x&&coin.x-18<=camera.x+viewWidth()&&coin.y+18>=camera.y&&coin.y-18<=camera.y+viewHeight())
      drawEnemyCoin(ctx,coin,performance.now());
  }
  if(lootPickup){
    const {actor,value,age}=lootPickup;
    ctx.save();ctx.globalAlpha=Math.min(1,(.75-age)*4);ctx.font="bold 12px system-ui";ctx.textAlign="center";ctx.lineWidth=3;ctx.strokeStyle="#354237";
    const x=centerX(actor),y=actor.y-13-age*24;
    ctx.strokeText("+"+value+" monedas",x,y);ctx.fillStyle="#ffe39a";ctx.fillText("+"+value+" monedas",x,y);ctx.restore();
  }
  if(currentArea==="bloque_14"){
    for(const [x,y,t] of [[6080,3456,"↑ PISO 2"],[864,2656,"↑ PISO 3"],[640,1728,"↑ ARENA · MISTY"],[7040,1728,"↑ CAJA FUERTE"]])label(x,y-90,t);
    label(3700,800,"PISO 4 · BAJA CON S PARA CRUZAR");
  }
  if(currentArea==="bloque_16"){
    for(const [x,y,t] of [[5440,3200,"↑ PISO 2"],[640,2432,"↑ PISO 3"],[5440,1664,"↑ PISO 4"]])label(x,y-90,t);
  }
  for(const o of activeLevel.objects.worldExit||[]) {
    const claim=o.id==="side_end"&&missionReady(sideRun,levelEnemies);
    drawExit(ctx,o,exitMotion,label,interior?(interior.boss?.alive?"Cerrado":"E · Regresar"):claim?"E · COBRAR Y SALIR":sideOrigin&&!sideOrigin.walk?"E · VOLVER":"E · CAMPUS");
  }
}

function drawThrow(a){
  if(!(a.throwTimer>0)||a.hurtTimer>0)return false;
  const id=actorId(a),im=throwSprites[id];
  if(!im?.complete||im.naturalWidth!==384||im.naturalHeight!==80)return false;
  const frame=Math.min(3,Math.max(0,Math.floor((.32-a.throwTimer)/.08)));
  const w=id==="misky"||id==="algodon"?36:id==="misty"?60:44,h=w*80/96;
  ctx.save();ctx.translate(centerX(a),a.y+a.height);ctx.scale(a.facing,1);
  if(player.respawnProtection>0)ctx.globalAlpha*=petOpacity(.55);
  ctx.drawImage(im,frame*96,0,96,80,-w/2,-h*.9,w,h);
  if(id==="copito"&&progression.backpack&&backpackOverlay.complete&&backpackOverlay.naturalWidth)ctx.drawImage(backpackOverlay,-15,-21,15,15);
  ctx.restore();return true;
}
function drawPogo(a){
  if(!(a.pogoTimer>0)&&!a.manualPogo)return false;
  const id=actorId(a),im=pogoSprites[id],mouse=id==="misky"||id==="algodon";
  const fw=mouse?56:96,fh=mouse?40:80,frame=a.manualPogo?Math.min(1,Math.floor(a.manualPogoAge/.10)):Math.min(2,Math.floor((POGO_DURATION-a.pogoTimer)/(.1)));
  if(!im?.complete||im.naturalWidth!==fw*3||im.naturalHeight!==fh)return false;
  const w=mouse?36:id==="misty"?60:44,h=w*fh/fw;
  ctx.save();ctx.translate(centerX(a),a.y+a.height);ctx.scale(a.facing,1);
  if(player.respawnProtection>0)ctx.globalAlpha*=petOpacity(.55);
  if(a.manualPogo){
    for(const sign of [-1,1]){
      ctx.fillStyle="#8ce6db";ctx.fillRect(sign*w*.29,-h*.7,2,h*.54);
      ctx.fillStyle="#fff4d7";ctx.fillRect(sign*w*.23,-h*.38,2,h*.3);
    }
  }
  ctx.drawImage(im,Math.max(0,frame)*fw,0,fw,fh,-w/2,-h*.9,w,h);
  if(id==="copito"&&progression.backpack&&backpackOverlay.complete&&backpackOverlay.naturalWidth)ctx.drawImage(backpackOverlay,-15,-21,15,15);
  ctx.restore();return true;
}
function drawMouse(a){
  const id=actorId(a);
  const offset=playOffset(a,a===player?partner:player,a===player);
  ctx.save();ctx.translate(offset.x,offset.y);
  const state=a.hurtTimer>0?"hurt":a.dashTimer>0?"dash":a.attackTimer>0||a.circuitWork>0?"attack":!a.grounded?(a.vy<0?"jump":"fall"):Math.abs(a.vx)>12?"walk":"idle";
  const im=mouseSprites[id][state];
  if(a.rootTrap)drawRootedSprite(ctx,a,id,mouseSprites[id].hurt,mouseSprites[id].idle);
  else if(!drawPogo(a)&&!drawThrow(a)){
  ctx.save();ctx.translate(a.x+a.width/2,a.y+a.height);ctx.scale(a.facing,1);
  ctx.globalAlpha = petOpacity(.55);
  if(im.complete&&im.naturalWidth>=56){
    const count=Math.max(1,Math.floor(im.naturalWidth/56));
    const frame=state==="attack"?a.attackTimer>0?Math.max(0,Math.min(count-1,Math.floor((.24-a.attackTimer)/.24*count))):Math.floor(performance.now()/100)%count:state==="idle"||state==="hurt"?0:Math.floor(performance.now()/100)%count;
    ctx.drawImage(im,frame*56,0,56,40,-18,-23,36,26);
  }else{ctx.fillStyle="#fff";ctx.fillRect(-a.width/2,-a.height,a.width,a.height);}
  ctx.restore();}
  ctx.filter="none";
  ctx.fillStyle=id==="misky"?"#e1a9ff":"#fff";ctx.font="bold 10px system-ui";
  ctx.textAlign="center";
  ctx.fillText(id==="misky"?"Misky":"Algodón",centerX(a),a.y-13);
  // Both world-space bars represent the same pool, even with the camera on Algodón.
  const w=28, x=centerX(a)-w/2, y=a.y-9;
  ctx.fillStyle="#27303e";ctx.fillRect(x,y,w,3);
  ctx.fillStyle="#f06b82";ctx.fillRect(x,y,w*player.health/player.maxHealth,3);
  ctx.restore();
}
function drawRestingSuga(){
  if(!sugaWalkSprite.complete||!sugaWalkSprite.naturalWidth)return;
  const time=player.rest-17;
  const x=centerX(player)-37*player.facing,y=player.y+player.height;
  ctx.save();ctx.translate(x,y);ctx.scale(-player.facing,1+.026*Math.sin(time*3));
  ctx.globalAlpha*=Math.min(1,time*3);
  if(!drawRest(ctx,"suga",sugaWalkSprite,time+15,-24,-36,48,40)){
    ctx.drawImage(sugaWalkSprite,0,0,96,80,-24,-36,48,40);
  }
  ctx.restore();
}
function drawPlayer() {
  if(inPool()&&sideRun.racer==="suga"){
    const im=player.manualPogo?sugaPogoSprite:sugaWalkSprite;
    const frame=player.grounded&&Math.abs(player.vx)<1?0:Math.floor(performance.now()/(player.dashTimer>0?55:105))%4;
    ctx.save();ctx.translate(centerX(player),player.y+player.height);ctx.scale(-player.facing,1);
    if(im.complete&&im.naturalWidth&&!drawRest(ctx,"suga",im,player.rest,-30,-48,60,50)){
      ctx.drawImage(im,frame*96,0,96,80,-30,-48,60,50);
    }
    ctx.restore();return;
  }
  if(mouseMode){drawMouse(player);return;}
  if(player.rootTrap){
    drawRootedSprite(ctx,player,actorId(player),mistyMode?mistySprites.hurt:copitoRootHurtSprite,mistyMode?mistySprites.idle:spriteCopito,!mistyMode&&progression.backpack?backpackOverlay:null);
    return;
  }
  if(drawPogo(player)||drawThrow(player))return;
  if(mistyMode){
    const a=player,state=a.hurtTimer>0?"hurt":a.dashTimer>0?"dash":a.attackTimer>0?"attack":!a.grounded?(a.vy<0?"jump":"fall"):Math.abs(a.vx)>12?"walk":"idle",im=mistySprites[state];
    ctx.save();ctx.translate(centerX(a),a.y+a.height);ctx.scale(a.facing,1);
    ctx.globalAlpha=petOpacity(.55);
    if(im.complete&&im.naturalWidth>=96){
      const count=Math.max(1,Math.floor(im.naturalWidth/96)),frame=state==="attack"?Math.max(0,Math.min(count-1,Math.floor((.24-a.attackTimer)/.24*count))):Math.floor(performance.now()/100)%count;
      if(state!=="idle"||!drawRest(ctx,"misty",im,a.rest,-30,-50,60,50)){
        ctx.drawImage(im,frame*96,0,96,80,-30,-50,60,50);
      }
    }else{ctx.fillStyle="#cbb9e1";ctx.fillRect(-11,-26,22,26);}
    ctx.restore();return;
  }
  ctx.save();
  ctx.translate(player.x + player.width / 2, player.y);
  ctx.scale(player.facing, 1);
  ctx.globalAlpha = petOpacity(.35);

  const scale=player.height/56;
  const sleeping=copitoAnimator.state==="idle"&&drawRest(ctx,"copito",spriteCopito,player.rest,-40*scale,0,80*scale,player.height);
  if (!sleeping&&!copitoAnimator.draw(ctx, player)) {
    ctx.fillStyle = "#f6f8ff";
    ctx.beginPath();
    ctx.roundRect(-player.width / 2, 0, player.width, player.height, 10);
    ctx.fill();
  }

  if (progression.backpack && backpackOverlay.complete && backpackOverlay.naturalWidth) {
    ctx.drawImage(backpackOverlay, -15, 4+(sleeping?packDrop(player.rest,player.height):0), 15, 15);
  }

  ctx.restore();
}

function drawSuga() {
  if (!sugaCast) return;
  const cast=sugaCast;
  let image,frame,count;
  if(cast.type==="heal"){image=sugaHealSprite;count=4;frame=Math.min(3,Math.floor(cast.time/.36));}
  else if(cast.stage==="walk"){image=sugaWalkSprite;count=4;frame=Math.floor(cast.stageTime/.10)%4;}
  else if(cast.type==="pogo"){image=sugaPogoSprite;count=4;frame=cast.applied?3:Math.min(2,Math.floor(cast.time/.145));}
  else{image=sugaAttackSprite;count=3;frame=Math.min(2,Math.floor(cast.stageTime/.12));}
  if(!image.complete||image.naturalWidth!==96*count)return;
  ctx.save();
  ctx.translate(cast.x,cast.feet);
  ctx.scale(-cast.direction,1); // Suga's sheet faces left.
  ctx.drawImage(image,frame*96,0,96,80,-24,-36,48,40);
  ctx.restore();
}

function drawEnemyWalk(e){
  const id=robotSprites[e.kind]?e.kind:"husky",image=enemyWalkSprites[id];
  if(!image?.complete||image.naturalWidth!==384||image.naturalHeight!==80||!["patrol","chase","retreat","seek"].includes(e.mode)||!e.grounded||Math.abs(e.vx)<1)return false;
  const frame=Math.floor((e.walkTime||0)/(["chase","retreat","seek"].includes(e.mode)?.09:.145))%4;
  const scale=e.height/80,w=96*scale,h=80*scale;
  ctx.save();ctx.translate(centerX(e),e.y+e.height);ctx.scale(e.direction,1);
  ctx.drawImage(image,frame*96,0,96,80,-w/2,-h*.9,w,h);ctx.restore();return true;
}
function drawLevelEnemies() {
  for (const currentEnemy of levelEnemies) {
    if (!currentEnemy.alive&&(!recentImpact(currentEnemy)||["alcides","professor","cafeteria",CAPSULE_KIND].includes(currentEnemy.kind))) continue;
    if(currentEnemy.kind==="cafeteria"){cafe.drawLuz(ctx,currentEnemy);continue;}
    withFlash(ctx,currentEnemy,()=>drawEnemySprite(currentEnemy));
  }
}
function drawEnemySprite(currentEnemy){
    if(currentEnemy.kind===TRAINING_DUMMY_KIND){drawTrainingDummy(ctx,currentEnemy);return;}
    if(currentEnemy.kind==="alcides"){
      const feet=currentEnemy.y+currentEnemy.height, floor=alcidesFight?alcidesFight.arena.y+alcidesFight.arena.height:feet;
      ctx.save();ctx.globalAlpha=.25;ctx.fillStyle="#1c2928";ctx.beginPath();ctx.ellipse(centerX(currentEnemy),floor-2,24,3,0,0,Math.PI*2);ctx.fill();ctx.restore();
      if(!drawAlcidesCombat(ctx,spriteAlcidesCombat,alcidesFight,currentEnemy))drawAlcidesPose(ctx,spriteAlcides,centerX(currentEnemy),feet,currentEnemy.direction,["prepare","land"].includes(currentEnemy.mode)?"crouch":["rise","fall","apex"].includes(currentEnemy.mode)?"hop":currentEnemy.mode,currentEnemy.hurtTimer>0,Boolean(alcidesFight?.toss),alcidesFight?.time||0);
      return;
    }
    if(currentEnemy.kind===CAPSULE_KIND){
      drawCapsule(ctx,spriteAlcidesCapsule,capsuleFrame(currentEnemy),centerX(currentEnemy),currentEnemy.y+currentEnemy.height);
      return;
    }
    if(currentEnemy.kind==="professor"){
      ctx.save();ctx.translate(centerX(currentEnemy),currentEnemy.y+currentEnemy.height);
      ctx.scale(currentEnemy.direction,1);ctx.imageSmoothingEnabled=false;
      const frame=currentEnemy.hurtTimer>0?3:professorFight?.windup?1:professorFight?.vials.some(v=>professorFight.time-v.start<.2)?2:currentEnemy.mode==="walk"&&Math.floor(professorFight.time*7)%2?1:0;
      if(professorSprite.complete&&professorSprite.naturalWidth===384){
        ctx.drawImage(professorSprite,frame*96,0,96,128,-33,-82,66,82);
      }else{
        ctx.fillStyle="#f0e0c6";ctx.fillRect(-22,-54,44,54);ctx.fillStyle="#81757d";ctx.fillRect(-17,-70,34,24);
        ctx.fillStyle="#803d4e";ctx.fillRect(-4,-48,8,32);ctx.fillStyle="#3b233a";ctx.fillRect(-16,-62,12,4);ctx.fillRect(4,-62,12,4);
      }
      ctx.restore();return;
    }
    if(currentEnemy.meleeAttack){
      const bot=currentEnemy.kind==="alcidesbot_melee",im=bot?meleeRobotAttackSprite:huskyAttackSprite;
      const fw=bot?128:96,fh=bot?96:80,count=bot?4:3,phase=meleePhase(currentEnemy);
      if(im.complete&&im.naturalWidth===fw*count){
        const frame=phase==="windup"?0:phase==="active"?1:count-1,scale=currentEnemy.height/70;
        ctx.save();ctx.translate(centerX(currentEnemy),currentEnemy.y+currentEnemy.height);ctx.scale(bot?-currentEnemy.direction:currentEnemy.direction,1);
        ctx.drawImage(im,frame*fw,0,fw,fh,-fw*scale/2,-(fh-8)*scale,fw*scale,fh*scale);ctx.restore();return;
      }
    }
    const reeling=currentEnemy.kind===PLANTER_KIND?reelingVictim(currentEnemy):null;
    if(currentEnemy.kind===PLANTER_KIND&&(currentEnemy.whipAttack||reeling)&&planterAttackSprite.complete&&planterAttackSprite.naturalWidth===512){
      const scale=currentEnemy.height/80,frame=reeling?3:whipFrame(currentEnemy.whipAttack);
      ctx.save();ctx.translate(centerX(currentEnemy),currentEnemy.y+currentEnemy.height);ctx.scale(-currentEnemy.direction,1);
      ctx.drawImage(planterAttackSprite,frame*128,0,128,96,-64*scale,-88*scale,128*scale,96*scale);ctx.restore();return;
    }
    if(drawEnemyWalk(currentEnemy))return;
    if(currentEnemy.kind===LASER_BOT_KIND){
      const idle=robotSprites[LASER_BOT_KIND],frame=botLaserFrame(currentEnemy.laserAttack);
      const attack=frame!==null&&laserBotAttackSprite.complete&&laserBotAttackSprite.naturalWidth===512&&laserBotAttackSprite.naturalHeight===96;
      const image=attack?laserBotAttackSprite:idle,scale=currentEnemy.height/80;
      ctx.save();ctx.translate(centerX(currentEnemy),currentEnemy.y+currentEnemy.height);
      ctx.scale(-currentEnemy.direction,1);ctx.imageSmoothingEnabled=false;
      if(currentEnemy.hurtTimer>0)ctx.globalAlpha=.65;
      if(attack)ctx.drawImage(image,frame*128,0,128,96,-64*scale,-88*scale,128*scale,96*scale);
      else if(idle.complete&&idle.naturalWidth)ctx.drawImage(idle,-48*scale,-72*scale,96*scale,80*scale);
      else{ctx.fillStyle="#ea6178";ctx.fillRect(-currentEnemy.width/2,-currentEnemy.height,currentEnemy.width,currentEnemy.height);}
      ctx.restore();return;
    }
    const husky = !robotSprites[currentEnemy.kind];
    const hurt = husky && currentEnemy.hurtTimer>0 && huskyHurtSprite.complete && huskyHurtSprite.naturalWidth===288;
    const image = hurt ? huskyHurtSprite : robotSprites[currentEnemy.kind] || spriteHusky;
    if (image.complete && image.naturalWidth && image.naturalHeight) {
      const h = currentEnemy.height;
      const w = h * (image.naturalWidth / image.naturalHeight);
      ctx.save();
      ctx.translate(currentEnemy.x + currentEnemy.width / 2, currentEnemy.y + currentEnemy.height);
      ctx.scale(husky?currentEnemy.direction:-currentEnemy.direction, 1);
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

function drawHud() {
  ctx.save();
  const roomNames={home:"CUARTO DE XAMANTHA",cafe:"CAFETERÍA · BLOQUE 20",loft:"ALTILLO",greenhouse:"INVERNADERO",observatory:"OBSERVATORIO"};
  const areaName=interior?roomNames[interior.entry.scene]:sideRun?sideRun.mission.location.toUpperCase():({tutorial:"ENTRENAMIENTO",agora:"ÁGORA",bloque_21:"BLOQUE 21",bloque_20:"BLOQUE 20",bloque_14:"BLOQUE 14",bloque_16:"BLOQUE 16",bloque_19:"BLOQUE 19",coliseo:"COLISEO",intercampus:"INTERCAMPUS"})[currentArea]||"CAMPUS";
  const objective=drone?("MINIDRON · "+Math.ceil(drone.time)+" s · "+drone.hp+"/2 corazones"):sideRun?missionObjective():currentArea==="bloque_19"?(progression.story_b19_reunion?"Aventura completada":progression.b19_alcides_defeated?"Encuentra a Xamantha":alcidesFight?"Combate · azotea":player.y+player.height<=420?"Azotea":"Piso "+Math.max(1,Math.min(4,1+Math.round((2176-player.y-player.height)/448)))):currentArea==="bloque_14"&&!progression.misty_roster
    ?"Arena · "+levelEnemies.filter(e=>e.persistent&&!e.alive).length+"/12"
    :currentArea==="bloque_16"?(professorFight?"Combate · archivo":progression.b16_professor_defeated?"Profesor derrotado":"Circuitos · "+[1,2,3].filter(i=>progression["b16_alarm_"+i+"_broken"]).length+"/3"):"";
  const w=mouseMode?248:225,h=objective?133:110;
  ctx.fillStyle="#1b3027";ctx.fillRect(15,15,w,h);
  ctx.fillStyle="#dcae58";ctx.fillRect(15,15,w,3);ctx.fillRect(15,18,3,h-3);
  ctx.fillStyle="#fff0cd";ctx.font="700 13px system-ui";
  ctx.fillText(drone?"MINIDRON":mouseMode?(split?"MISKY + ALGODÓN":"MISKY"):mistyMode?"MISTY":"COPITO",28,36);
  ctx.fillStyle="#e5c17a";ctx.font="700 11px system-ui";ctx.fillText(areaName,28,51,player.health===1?w-103:w-24);
  // Pixel hearts remain unmistakable against the much brighter scene.
  const pixels=["0110110","1111111","1111111","0111110","0011100","0001000"];
  for(let i=0;i<(drone?2:player.maxHealth);i++){
    ctx.fillStyle=i<(drone?drone.hp:player.health)?"#ee8277":"#596d60";
    for(let y=0;y<pixels.length;y++)for(let x=0;x<7;x++){
      if(pixels[y][x]==="1")ctx.fillRect(28+i*21+x*2,61+y*2,2,2);
    }
  }
  ctx.font="600 12px system-ui";ctx.fillStyle="#f5e6c6";
  ctx.fillText(TUTORIAL_MODE?"Práctica sin guardar":"Monedas: "+money,28,91);
  if(stats().power){ctx.fillStyle="#eac7ff";ctx.fillText("Poder +"+stats().power,28+114,91);}
  if(player.health===1){ctx.fillStyle="#ff8585";ctx.fillText("PELIGRO",w-65,51);}
  ctx.fillStyle="#c9ddc5";
  ctx.fillText(mouseMode?"Cámara: "+actorName(focusMouse&&partner?partner:player):mistyMode?"Garra de Misty":player.hasDash?"Dash disponible":"Busca el orbe",28,109);
  if(objective){ctx.fillStyle="#ffdc86";ctx.fillText(objective,28,132,w-23);}
  if(scout){
    ctx.fillStyle="#29463b";ctx.fillRect(15,15+h+4,265,65);
    ctx.fillStyle="#e3f4ce";ctx.fillText("OLFATO · "+Math.round(scoutZoom/ZOOM*100)+"% · WASD · − / + · Q",28,15+h+20);
    ctx.font="600 10px system-ui";ctx.fillStyle="#ffe08a";ctx.fillText("Amarillo: objetivo",28,15+h+37);ctx.fillStyle="#f5aafc";ctx.fillText("Rosa: mejora",132,15+h+37);ctx.fillStyle="#a3a4b3";ctx.fillText("Gris: bloqueo",209,15+h+37);
    ctx.fillStyle="#ffe08a";const goal=trainingAwareScentTarget();
    ctx.fillText(goal?"Siguiente: "+goal.label:TUTORIAL_MODE?"Patio de entrenamiento":"Objetivos principales completados",28,15+h+54,240);
  }
  if(messageTimer>0){
    ctx.font="700 14px system-ui";
    const width=Math.min(VIEW_WIDTH-32,Math.max(230,ctx.measureText(message).width+34));
    const x=(VIEW_WIDTH-width)/2,y=interior?154:VIEW_HEIGHT-115;
    ctx.fillStyle="rgba(29,48,41,.96)";ctx.fillRect(x,y,width,39);
    ctx.fillStyle="#e6bd68";ctx.fillRect(x,y,width,2);
    ctx.fillStyle="#fff0d4";ctx.textAlign="center";ctx.fillText(message,VIEW_WIDTH/2,y+25,width-22);
    ctx.textAlign = "left";
  }

  const boss=interior?.boss||((professorFight||alcidesFight)&&levelEnemies.find(e=>e.alive&&
    ((alcidesFight&&e.kind==="alcides")||(professorFight&&e.kind==="professor"))));
  if(boss?.alive){
    const [name,max]=boss.kind==="cafeteria"?["DOÑA LUZ",cafe.LUZ_HP]:
      boss.kind==="alcides"?["ALCIDES",ALCIDES_HP]:["PROFESOR",PROFESSOR_HP];
    const x=VIEW_WIDTH/2-155,y=20;
    ctx.fillStyle="#1b3027";ctx.fillRect(x,y,310,46);
    ctx.fillStyle="#dcae58";ctx.fillRect(x,y,310,3);
    ctx.fillStyle="#fff0cd";ctx.font="bold 13px system-ui";ctx.textAlign="center";
    ctx.fillText(name+" · "+boss.health+"/"+max,VIEW_WIDTH/2,y+19);
    ctx.fillStyle="#596d60";ctx.fillRect(x+10,y+26,290,10);
    ctx.fillStyle="#ee8277";ctx.fillRect(x+10,y+26,290*boss.health/max,10);ctx.textAlign="left";
  }
  if (devOverlay.coords || devOverlay.fps || devOverlay.state) {
    ctx.fillStyle="rgba(5, 8, 18, 0.88)";
    ctx.fillRect(VIEW_WIDTH-286,18,268,devOverlay.state?112:78);
    ctx.fillStyle="#aef4dc";ctx.font="700 12px system-ui";
    let y=38;
    if(devOverlay.fps){ctx.fillText("FPS: "+Math.round(devOverlay.fpsValue),VIEW_WIDTH-270,y);y+=18;}
    if(devOverlay.coords){ctx.fillText(`POS: ${Math.round(player.x)}, ${Math.round(player.y)} · MAP: ${currentArea}`,VIEW_WIDTH-270,y);y+=18;}
    if(devOverlay.state){
      ctx.fillStyle="#cbd4ef";ctx.fillText(`HP ${player.health}/${player.maxHealth} · VX ${Math.round(player.vx)} · VY ${Math.round(player.vy)}`,VIEW_WIDTH-270,y);y+=18;
      ctx.fillText(`Checkpoint: ${saveCheckpointId||"-"} · Speed: ${player.speed}`,VIEW_WIDTH-270,y);
    }
  }
  if(paused&&activeLevel&&!activeDialogue){ctx.fillStyle="rgba(15,25,20,.69)";ctx.fillRect(0,0,VIEW_WIDTH,VIEW_HEIGHT);}
  ctx.restore();
}

function campusAvatar(walk){
  const id=actorId(player);
  const set=id==="misky"?mouseSprites.misky:id==="misty"?mistySprites:{idle:spriteCopito,walk:campusCopitoWalk};
  const ready=img=>img.complete&&img.naturalWidth>0;
  const moving=ready(set.walk)&&(walk?.moving||!ready(set.idle));
  return {avatar:id,sprite:moving?set.walk:set.idle,frameWidth:id==="misky"?56:id==="misty"||moving?96:80};
}
function render() {
  if(campusWalk&&!titleScreenActive){
    drawCampusMap(ctx,VIEW_WIDTH,VIEW_HEIGHT,{flags:progression,visited,walk:campusWalk,origin:campusWalk.fromArea,...campusAvatar(campusWalk),
      message:loadingLevel?"Entrando al edificio…":messageTimer>0?message:""});
    return;
  }
  drawWorld();
  if(activeLevel&&!drone&&player.health===1&&!titleScreenActive)drawCriticalDanger(ctx,VIEW_WIDTH,VIEW_HEIGHT,criticalTime,Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches));
  if(inPool()){
    drawRaceProgress(ctx,sideRun,centerX(player),activeLevel.goal.x,actorName(player),messageTimer>0?message:"");
  }else drawHud();
  if(defeatMotion)drawDefeatOverlay(ctx,defeatMotion,VIEW_WIDTH,VIEW_HEIGHT);
}

// Play cues at simulation transitions, never from a render or particle loop.
function playGameSound(name,points=[],strength=1,rate=1){
  if(points.length){
    const actors=activeActors();
    const distance=Math.min(...points.flatMap(p=>actors.map(a=>Math.hypot(deltaX(p.x,centerX(a),a.y+a.height),p.y-(a.y+a.height/2)))));
    if(distance>640)return false;
    strength*=Math.max(.18,1-Math.max(0,distance-90)/650);
  }
  updateAudio();
  return campusAudio.playEffect(name,{strength,rate});
}
function playLaserSound(name,shot){
  playGameSound(name,[shot.origin,shot.target].filter(Boolean));
}

function updateAudio(){
  const inGame=!titleScreenActive&&(Boolean(activeLevel)||loadingLevel);
  campusAudio.update({
    enabled:!locked&&!document.hidden&&(titleScreenActive||inGame),
    inGame,
    quiet:paused||Boolean(activeDialogue)||introActive||loadingLevel||devConsoleVisible,
    critical:player.health===1,
    allowTail:Boolean(activeDialogue)&&!loadingLevel&&!devConsoleVisible,
  });
}

function unlockAudio(){
  updateAudio();
  if(!locked)campusAudio.unlock();
}

function clearPostKeys(){keys.clear();pressed.clear();lastTime=performance.now();}
function openMissionBoard(){
  if(interior)return;
  if(exitMotion||defeatMotion)return;
  if(TUTORIAL_MODE||drone||locked||titleScreenActive||!activeLevel||activeDialogue||loadingLevel||professorFight||alcidesFight||teamRooted()||!victoryPanel.hidden)return;
  inventoryBox.hidden=true;worldMapBox.hidden=true;gameMenu.hidden=true;shopMode=false;scout=false;paused=true;
  missionList.replaceChildren();
  for(const m of MISSIONS){
    const card=document.createElement("article");card.className="mission-card";
    const heading=document.createElement("h3");heading.textContent=m.location+" · "+m.name;
    const desc=document.createElement("p");desc.textContent=m.teacher+": "+m.brief;
    const needs=document.createElement("small");needs.textContent="Necesitas usar: "+m.needs;
    const reward=document.createElement("p");reward.textContent="Recompensa: "+m.reward;
    const button=document.createElement("button");button.type="button";
    button.textContent=!missionUnlocked(m,progression)?"Completa la historia":sideRun?.mission.id===m.id?"En curso":completedMissions.has(m.id)?"Repetir encargo":"Entrar al encargo";
    button.disabled=!missionUnlocked(m,progression)||Boolean(sideRun);
    button.addEventListener("click",()=>enterSideMission(m.id));
    for(const el of [heading,desc,needs,reward,button])card.appendChild(el);
    missionList.appendChild(card);
  }
  for(const [id,done] of [["reward-drone",completedMissions.has("library")],["reward-emp",completedMissions.has("electronics")],["reward-magnet",completedMissions.has("garden")],["reward-car",completedMissions.has("archive")],["reward-quartz",progression.jewel_quartz],["reward-watch",completedMissions.has("garden")||completedMissions.has("electronics")],["reward-sling",completedMissions.has("electronics")]])document.querySelector("#"+id).classList.toggle("locked",!done);
  document.querySelector("#leave-side-mission").hidden=!sideRun;
  sideBoard.hidden=false;clearPostKeys();syncQuickActions();
}
function closeMissionBoard(){sideBoard.hidden=true;paused=false;pauseButton.textContent="Menu";clearPostKeys();syncQuickActions();}
function showVictoryDashboard(){
  if(TUTORIAL_MODE||!progression.story_b19_reunion)return;
  if(!activeLevel||activeDialogue)return;
  gameMenu.hidden=true;inventoryBox.hidden=true;worldMapBox.hidden=true;sideBoard.hidden=true;paused=true;clearPostKeys();
  const summary={bosses:Number(Boolean(progression.b16_professor_defeated))+Number(Boolean(progression.b19_alcides_defeated)),areas:[...visited].filter(a=>LEVEL_PATHS[a]).length,
    hearts:CAMPUS_UPGRADES.filter(u=>u.kind==="heart"&&collectedUpgrades.has(u.id)).length,powers:CAMPUS_UPGRADES.filter(u=>u.kind==="power"&&collectedUpgrades.has(u.id)).length,gadgets:GADGET_IDS.filter(ownedGadget).length,missions:completedMissions.size,coins:money};
  fillVictory(runStats,summary);syncQuickActions();
}
function closeVictory(){victoryPanel.hidden=true;paused=false;clearPostKeys();syncQuickActions();}
function enterSideMission(id,fromCampus=false){
  if(interior)return;
  if(exitMotion||defeatMotion)return;
  if(TUTORIAL_MODE||drone||sideRun||loadingLevel||!activeLevel||!missionById(id)||!missionUnlocked(missionById(id),progression))return;
  const initialRacer=actorId(player);
  sideOrigin={team:{mouseMode,mistyMode,split},area:currentArea,checkpoint:saveCheckpointId,x:player.checkpointX,y:player.checkpointY,walk:campusWalk?{...campusWalk}:null};
  sideRun=createMissionRun(id);clearCombatVisuals();sugaCast=null;barrierTimer=0;campusWalk=null;
  currentArea="mission_"+id;activeLevel=createMissionLevel(id);WORLD_WIDTH=activeLevel.width;WORLD_HEIGHT=activeLevel.height;
  securityCameras=[];professorFight=null;alcidesFight=null;scout=false;focusMouse=false;puzzleHold={};checkpointContacts.clear();
  levelEnemies=activeLevel.objects.enemy.map(item=>({x:item.x-12,y:item.y-26,width:24,height:26,kind:item.properties.kind,vx:45,vy:0,health:enemyHealth(item.properties.kind),alive:true,persistent:false,
    spawnX:item.x-12,spawnY:item.y-26,id:item.id,respawnSeconds:0,respawnTimer:0,direction:1,mode:"patrol",hurtTimer:0,turnTimer:0,knockback:0,reward:enemyCoinReward(item.properties.kind),patrolMin:item.x-48,patrolMax:item.x+48}));
  preloadMissionArt(id);
  player.hurtTimer=player.attackTimer=0;
  if(id==="pool"){
    split=false;sideRun.racer=initialRacer;
    for(const option of poolRacer.options||[])option.disabled=!racerUnlocked(option.value,progression);
    poolRacer.value=sideRun.racer;
  }
  setBody(mouseMode);partner=null;placeAt(activeLevel.objects.spawn[0]);if(split)createPartner();
  player.checkpointX=player.x;player.checkpointY=player.y;saveCheckpointId="mission_start";
  snapCamera();closeMissionBoard();saveGame();if(inPool())messageTimer=0;else showMessage(sideRun.mission.teacher+": "+sideRun.mission.needs,5);
  if(fromCampus)beginEntrance(activeLevel.objects.worldExit[0]);
  if(fromCampus&&new URLSearchParams(location.search).get("debugLevel")!=="1"){paused=true;const entry=startEntry(sideRun.mission.area,progression);void entry.finish().then(()=>{if(sideRun?.mission.id===id){paused=false;clearPostKeys();}});}
}
async function leaveSideMission(){
  if(defeatMotion||!sideRun||!sideOrigin||loadingLevel)return false;
  // A full campaign load restores the original checkpoint. Unfinished
  // challenges are intentionally replayable, never saved as campaign flags.
  const origin=sideOrigin,run=sideRun,missionCheckpoint=saveCheckpointId;
  const previous={mouseMode,mistyMode,split};
  if(inPool())({mouseMode,mistyMode,split}=origin.team);
  sideBoard.hidden=true;paused=true;sideRun=null;
  saveCheckpointId=origin.checkpoint;
  const ok=await switchLevel(origin.area,origin.checkpoint,true);
  if(!ok){({mouseMode,mistyMode,split}=previous);sideRun=run;saveCheckpointId=missionCheckpoint;paused=false;showMessage("No se pudo regresar al campus",4);return false;}
  sideOrigin=null;campusWalk=origin.walk;
  if(campusWalk){partner=null;focusMouse=false;}
  paused=false;clearPostKeys();saveGame();syncQuickActions();return true;
}
function updateMissionPuzzles(dt){
  advanceDoors(sideRun,activeLevel,activeActors(),barrierTimer,dt);
  for(const book of activeLevel.objects.books){
    if(sideRun.flags[book.id]||!activeActors().some(a=>actorNear(a,book,29)))continue;
    sideRun.flags[book.id]=true;
    showMessage(missionReady(sideRun,levelEnemies)?"¡Tres libros! Busca la salida de la galería este.":"Libro recuperado · "+TASK_LABELS[book.id],3);
  }
  if(sideRun.mission.id!=="garden"||sideRun.flags.plates)return;
  const held=mouseMode&&split&&partner&&player.grounded&&partner.grounded&&actorNear(player,{x:150,y:704},21)&&actorNear(partner,{x:330,y:704},21);
  sideRun.plateTime=held?sideRun.plateTime+dt:0;
  if(sideRun.plateTime>=.5){sideRun.flags.plates=true;showMessage("¡Circuito abierto! Reúne a los ratones y cambia a Misty en el checkpoint.",5);}
}
function hitMissionClaw(actor){
  if(sideRun?.mission.id!=="garden"||!sideRun.flags.plates||sideRun.flags.claw||!mistyMode||!progression.misty_claw||actor!==player)return false;
  if(!actorNear(actor,{x:850,y:536},56)||actor.facing<0)return false;
  emitEffect("chips",actor,{x:850,y:520});
  sideRun.clawHits++;
  if(sideRun.clawHits>=3){sideRun.flags.claw=true;showMessage("¡Enredadera cortada!",3);}
  else showMessage("Garras "+sideRun.clawHits+"/3");
  return true;
}
function interactMission(){
  for(const cp of activeLevel.objects.checkpoint){
    if(cp.id===saveCheckpointId||!activeActors().some(a=>a.grounded&&actorNear(a,cp,24)))continue;
    saveCheckpointId=cp.id;player.checkpointX=cp.x-player.width/2;player.checkpointY=cp.y-player.height;showMessage("Checkpoint del encargo",2);
  }
  if(!pressed.has("KeyE")||teamRooted())return;
  for(const exit of activeLevel.objects.worldExit){
    if(!activeActors().some(a=>actorNear(a,exit,27)))continue;
    if(!activeActors().every(a=>actorNear(a,exit,64))){showMessage("Reúne al equipo antes de salir");return;}
    const claim=exit.id==="side_end"&&missionReady(sideRun,levelEnemies);
    beginExit(exit,claim?finishMission:leaveSideMission);return;
  }
  if(inPool())return;
  const teacher=activeLevel.objects.teacher[0];
  if(near(teacher,32))openDialogue({name:sideRun.mission.teacher,portrait:"./src/assets/postgame/"+sideRun.mission.sprite+".webp",lines:[sideRun.mission.brief,sideRun.mission.needs]});
}
function missionObjective(){
  const run=sideRun,m=run.mission,done=m.tasks.filter(t=>run.flags[t]).length;
  if(missionReady(run,levelEnemies))return "Premio en la salida final · E";
  if(m.id==="library")return "Libros "+done+"/3 · "+TASK_LABELS[m.tasks.find(t=>!run.flags[t])];
  return "Robots "+levelEnemies.filter(e=>!e.alive).length+"/"+levelEnemies.length+(m.tasks.length?" · Pruebas "+done+"/"+m.tasks.length:"");
}
function finishMission(){
  if(!sideRun||!missionReady(sideRun,levelEnemies))return;
  const mission=sideRun.mission,fresh=!completedMissions.has(mission.id);
  if(fresh){completedMissions.add(mission.id);money+=mission.coins;const gadget=missionRewards[mission.id];
    if(mission.id==="garden"&&!progression.jewel_quartz){progression.jewel_quartz=true;progression.worn="quartz";}
    if(gadget){progression["gadget_owned_"+gadget]=true;if(!equippedGadget)equippedGadget=gadget;}
  }
  saveGame();void leaveSideMission().then(ok=>{if(ok){showMessage("¡"+mission.name+" completado! "+(fresh?mission.reward:"Encargo repetido"),6);openMissionBoard();}});
}
function chooseRacer(id){
  if(!inPool()||paused||defeatMotion||exitMotion||!RACERS.includes(id)||!racerUnlocked(id,progression))return;
  if(sideRun.racer!==id)sideRun.swap={from:sideRun.racer,at:sideRun.time};
  sideRun.racer=id;poolRacer.value=id;
  mouseMode=id==="misky"||id==="algodon";mistyMode=id==="misty";
  // Preserve feet, momentum, extra jump and dash state when switching mid-race.
  setBody(mouseMode);
}
function startPoolRace(){
  const run=sideRun;
  placeAt({x:START_X,y:640});clearCombatVisuals();messageTimer=0;
  run.phase="intro";
  openDialogue({name:"Xamantha",portrait:"./src/assets/postgame/xamantha_pool.webp",
    portraitAlt:"Xamantha con su traje de natación rosado",
    lines:["¡Ánimo, Copito! No me vencerás en esta carrera."],continueLabel:"¡A nadar!",
    onClose:()=>{if(sideRun===run){run.phase="dive";run.dive=0;}}});
}
function resetPoolRace(message){
  Object.assign(sideRun,{elapsed:0,dive:0,racing:false,phase:"ready",flags:{}});
  respawnNow();showMessage(message,3);
}
function toggleDrone(){
  if(interior)return false;
  if(drone){drone=null;snapCamera();showMessage("Minidron recuperado",2);return true;}
  if(!equipped("drone")||droneCooldown>0||scout||inPool()||professorFight||alcidesFight||teamRooted())return false;
  drone={x:centerX(player)-10,y:Math.max(0,player.y-20),width:20,height:16,facing:player.facing,time:15,hp:2,invulnerable:0,fireCooldown:0,beam:null,grounded:false};
  droneCooldown=60;saveGame();showMessage("Minidron · WASD / J disparar / Z volver",3);return true;
}
function updateDrone(dt){
  const d=drone;if(pressed.has("KeyZ")){toggleDrone();return;}
  if(pressed.has("Digit1"))activateEMP();
  d.time-=dt;d.invulnerable=Math.max(0,d.invulnerable-dt);d.fireCooldown=Math.max(0,d.fireCooldown-dt);
  if(d.beam){d.beam.time-=dt;if(d.beam.time<=0)d.beam=null;}
  const dx=Number(keys.has("KeyD")||keys.has("ArrowRight"))-Number(keys.has("KeyA")||keys.has("ArrowLeft")),dy=Number(keys.has("KeyS")||keys.has("ArrowDown"))-Number(keys.has("KeyW")||keys.has("ArrowUp"));
  const len=Math.hypot(dx,dy)||1,surfaces=colliders(d);
  const move=(x,y)=>{const n={...d,x,y};return x>=0&&x+d.width<=WORLD_WIDTH&&y>=0&&y+d.height<=WORLD_HEIGHT&&!surfaces.some(r=>rectsOverlap(n,r));};
  const x=d.x+dx*320*dt/len,y=d.y+dy*320*dt/len;if(move(x,d.y))d.x=x;if(move(d.x,y))d.y=y;if(dx)d.facing=Math.sign(dx);
  if((pressed.has("KeyJ")||keys.has("KeyJ"))&&!d.fireCooldown){
    d.fireCooldown=.45;const origin={x:centerX(d),y:d.y+d.height/2},range=LASER_BOT_RANGE*1.15;
    const targets=levelEnemies.filter(e=>e.alive&&isAlcidesBot(e)).map(e=>({e,x:centerX(e),y:e.y+e.height/2}));
    if(sideRun?.mission.id==="electronics"&&sideRun.flags.shield&&!sideRun.flags.relay)targets.push({relay:true,x:1000,y:518});
    const target=targets.filter(t=>Math.hypot(t.x-origin.x,t.y-origin.y)<=range&&!clipLaser(origin,t,surfaces).blocked).sort((a,b)=>Math.hypot(a.x-origin.x,a.y-origin.y)-Math.hypot(b.x-origin.x,b.y-origin.y))[0];
    const end=target||clipLaser(origin,{x:origin.x+d.facing*range,y:origin.y},surfaces);
    d.beam={x:end.x,y:end.y,time:.12};
    if(target?.relay){sideRun.flags.relay=true;showMessage("¡Relé remoto activado!",3);}
    if(target?.e){const e=target.e; // Story-critical kills are reserved for the pets.
      if(!e.persistent||e.health>1)hurtEnemy(e,1,Math.sign(e.x-d.x)||d.facing);}
  }
  droneTargeting=true;try{updateLevelEnemies(dt);}finally{droneTargeting=false;}
  const w=viewWidth(),h=viewHeight();camera.x=Math.max(0,Math.min(WORLD_WIDTH-w,centerX(d)-w/2));camera.y=Math.max(0,Math.min(WORLD_HEIGHT-h,d.y-h/2));
  messageTimer=Math.max(0,messageTimer-dt);
  if(d.time<=0||d.destroyed){drone=null;snapCamera();showMessage(d.destroyed?"Minidron destruido":"Tiempo de vuelo agotado",3);}
}
function activateEMP(){
  if(!equipped("emp")||empCooldown>0||scout||inPool())return false;
  const actor=drone||player;
  empOrigin=rcCar&&!rcCar.done&&equipped("rc_car")&&!drone?{x:rcCar.x,y:rcCar.feet-9}:{x:centerX(actor),y:actor.y+actor.height/2};
  empCooldown=60;empFlash=.5;
  for(const e of levelEnemies)if(e.alive&&isAlcidesBot(e)&&Math.hypot(deltaX(centerX(e),empOrigin.x,e.y+e.height),e.y+e.height/2-empOrigin.y)<=2*LASER_BOT_RANGE){
    e.empTimer=6;e.mode="disabled";e.hurtTimer=0;e.vx=0;cancelBotLaser(e);cancelWhip(e);if(e.meleeAttack)cancelEnemyMelee(e);
    for(const a of activeActors())if(a.rootTrap?.botId===e.id)releaseRootTrap(a);
  }
  showMessage("¡Pulso electromagnético!",3);saveGame();return true;
}
function launchRcCar(actor){
  if(!equipped("rc_car")||rcCooldown>0||!actor||actor.rootTrap||actor.hurtTimer||!actor.grounded)return false;
  const feet=actor.y+actor.height;if(!actorSupport(actor,colliders(actor)))return false;
  rcCar=createRcCar(centerX(actor),feet,actor.facing);rcCooldown=RC_COOLDOWN;showMessage("¡Carro RC en marcha!",2);saveGame();return true;
}
function updateRcCar(dt){
  rcCooldown=Math.max(0,rcCooldown-dt);
  if(!rcCar||rcCar.done)return;
  const car=rcCar,feet=car.feet,probe={x:car.x,y:feet-14,width:1,height:14};
  const surfaces=colliders(probe);
  const local=e=>({...e,x:car.x+deltaX(e.x,car.x,feet),enemy:e});
  const hits=stepRcCar(car,dt,surfaces,levelEnemies.filter(e=>e.alive).map(local),(x,y)=>Boolean(supportAt(surfaces,wrapAt(y)?mod(x,WORLD_WIDTH):x,y)),Math.max(3200,WORLD_WIDTH*2));
  for(const e of hits){hurtEnemy(e.enemy,RC_DAMAGE,car.direction);if(activeDialogue)break;}
  if(wrapAt(feet))car.x=mod(car.x,WORLD_WIDTH);
  if(car.done){
    impactProp({x:car.x+car.direction*13-3,y:feet-12,width:6,height:10},car.direction);
    rcCar=null;
  }
}
missionMenuButton.addEventListener("click",openMissionBoard);
victoryMenuButton.addEventListener("click",showVictoryDashboard);
document.querySelector("#close-side-board").addEventListener("click",closeMissionBoard);
document.querySelector("#leave-side-mission").addEventListener("click",()=>void leaveSideMission());
document.querySelector("#victory-continue").addEventListener("click",closeVictory);
document.querySelector("#victory-title-menu").addEventListener("click",()=>{closeVictory();returnToTitleScreen();});

function loop(now) {
  const dt = Math.max(0,Math.min((now - lastTime) / 1000, 0.033));
  devOverlay.fpsValue = dt > 0 ? devOverlay.fpsValue * 0.9 + (1/dt) * 0.1 : devOverlay.fpsValue;
  lastTime = now;
  update(dt);
  updateAudio();
  render();
  requestAnimationFrame(loop);
}

const guideArtCache=new WeakMap();
function actionArt(el,id,state,frame=0){
  if(id==="suga"&&state!=="pogo")state="walk";
  const mouse=id==="misky"||id==="algodon",counts={walk:4,jump:mouse||id==="misty"?1:2,fall:mouse||id==="misty"?1:2,attack:id==="copito"?3:4,dash:3,throw:4,pogo:id==="suga"?4:3};
  // Use actual gameplay sprite sheets, cropped to the action pose.
  const count=counts[state]||1,key=id+":"+state+":"+frame;
  if(guideArtCache.get(el)===key)return;guideArtCache.set(el,key);
  el.style?.setProperty?.("--art","url('./src/assets/sprites/"+id+"_"+state+".png')");
  el.style?.setProperty?.("--art-size",(count*100)+"% 100%");
  el.style?.setProperty?.("--art-position",(count===1?0:Math.min(frame,count-1)/(count-1)*100)+"% 0%");
}
function setRecharge(el,remaining,total){
  const ratio=Math.max(0,Math.min(1,1-(remaining||0)/total));
  el.style?.setProperty?.("--ready",(ratio*100).toFixed(1)+"%");
}
function syncActionGuide(available){
  actionGuide.hidden=!available||scout||paused;
  fullscreenPause.hidden=!available;
  if(actionGuide.hidden)return;
  const id=actorId(player);
  for(const [name,state,frame] of [["move","walk",1],["jump","jump",0],["drop","pogo",1],["melee","attack",1],["dash","dash",1]])actionArt(guideButtons[name],id,state,frame);
  guideButtons.dash.hidden=!canActorDash(player);
  guideButtons["clone-melee"].hidden=guideButtons["clone-dash"].hidden=!partner;
  setRecharge(guideButtons.melee,player.attackCooldown,meleeCooldown());
  setRecharge(guideButtons.dash,player.dashReady?0:1,1);
  if(partner){
    actionArt(guideButtons["clone-melee"],"algodon","attack",1);actionArt(guideButtons["clone-dash"],"algodon","dash",1);
    setRecharge(guideButtons["clone-melee"],partner.attackCooldown,meleeCooldown());
    setRecharge(guideButtons["clone-dash"],partner.dashReady?0:1,1);
  }
}
function syncQuickActions() {
  const available = !defeatMotion && !exitMotion && !!activeLevel && !loadingLevel && !locked && !titleScreenActive &&
    !activeDialogue && gameMenu.hidden && inventoryBox.hidden && worldMapBox.hidden&&!postPanelOpen();
  missionMenuButton.hidden=TUTORIAL_MODE||!!interior;victoryMenuButton.hidden=TUTORIAL_MODE||!progression.story_b19_reunion;
  gameViewport.classList.toggle("campus-exterior-active",!!campusWalk&&!titleScreenActive);
  quickActions.hidden = !available||!!campusWalk;
  if(campusWalkControls)campusWalkControls.hidden=!campusWalk||!available||paused;
  if(tutorialPanel)tutorialPanel.hidden=!TUTORIAL_MODE||currentArea!=="tutorial"||!available||paused||scout;
  syncActionGuide(available&&!campusWalk);
  poolTeam.hidden=!inPool()||!available||paused;
  guideButtons.melee.hidden=inPool();
  if(campusWalk){fullscreenPause.hidden=!available;agoraControls.hidden=true;return;}
  if (currentArea === "agora" && activeLevel) agoraFloor = agoraFloorAt(player, agoraSurfaces, activeLevel.tileSize, agoraFloor);
  agoraControls.hidden = !available || paused || currentArea !== "agora" || agoraFloor !== 1 || mouseMode || scout;
  for(const [id,cooldown] of [["drone",droneCooldown],["emp",empCooldown]]){const b=document.querySelector("#quick-"+id);b.hidden=!equipped(id);b.disabled=id==="drone"&&drone?false:cooldown>0;document.querySelector("#"+id+"-status").textContent=id==="drone"&&drone?"Volver":cooldown>0?Math.ceil(cooldown)+" s":"Listo";}
  quickRc.hidden=!equipped("rc_car");quickRc.disabled=rcCooldown>0;document.querySelector("#rc-status").textContent=rcCooldown>0?"Recarga":"Listo";
  quickBarrier.hidden=!equipped("barrier");quickBarrier.disabled=barrierCooldown>0;setRecharge(quickBarrier,barrierCooldown,15);
  quickPebble.hidden=!equipped("pebble");quickPebbleClone.hidden=!equipped("pebble")||!partner;
  actionArt(quickPebble,actorId(player),"throw",2);actionArt(quickPebbleClone,"algodon","throw",2);
  setRecharge(quickPebble,pebbleCooldown,stats().pebbleCooldown);setRecharge(quickPebbleClone,pebbleCooldown,stats().pebbleCooldown);
  quickPebble.disabled=quickPebbleClone.disabled=pebbleCooldown>0;
  quickScout.hidden=!progression.copito_scent||Boolean(professorFight||alcidesFight);quickScout.textContent=scout?"Volver (Q)":"Olfato (Q)";scoutZoomOut.hidden=scoutZoomIn.hidden=!scout;
  quickMice.hidden=!progression.mouse_roster||(teamOnly()&&mouseMode&&!progression.misty_roster);quickMice.textContent=mouseMode?(teamOnly()?"Misty (T)":"Copito (T)"):"Ratones (T)";
  quickMisty.hidden=!progression.misty_roster||(teamOnly()&&mistyMode&&!progression.mouse_roster);quickMisty.textContent=mistyMode?(teamOnly()?"Ratones (V)":"Copito (V)"):"Misty (V)";
  quickSplit.hidden=!mouseMode;quickSplit.textContent=split?"Reunir (R)":"Dividir (R)";quickFocus.hidden=!partner;touchMice.hidden=!split;touchScout.hidden=!scout;
  inventoryButton.hidden = !progression.backpack;
  quickMap.hidden = !progression.world_map;
  quickFood.hidden = !progression.food;
  quickSuga.hidden = !progression.suga;
  quickSugaClone.hidden = !progression.suga || !partner;
  sugaName.textContent = mouseMode ? "Suga · Misky" : mistyMode?"Suga · Misty":"Suga";
  foodStatus.textContent = foodKills===FOOD_KILLS ? "Lista" : foodKills+"/"+FOOD_KILLS;
  const sugaLabel = actor => nearHealingCheckpoint(actor) ? "Curar" : sugaCooldown>0 ? "Recarga" : "Lista";
  sugaStatus.textContent = sugaLabel(player);
  sugaStatusClone.textContent = partner ? sugaLabel(partner) : "";
  setRecharge(quickSuga,nearHealingCheckpoint(player)?0:sugaCooldown,stats().sugaCooldown);
  setRecharge(quickSugaClone,partner&&nearHealingCheckpoint(partner)?0:sugaCooldown,stats().sugaCooldown);
  inventoryFoodButton.hidden = !progression.food;
  inventoryFoodStatus.textContent = foodStatus.textContent;
  inventoryMoney.textContent = String(money);
  inventoryMapButton.hidden = !progression.world_map;
  if(inPool()){
    for(const b of [quickRc,quickBarrier,quickPebble,quickPebbleClone,quickMice,quickMisty,quickSplit,quickFocus,quickFood,quickSuga,quickSugaClone,quickScout,document.querySelector("#quick-drone"),document.querySelector("#quick-emp")])b.hidden=true;
  }
  if(interior){quickScout.hidden=true;document.querySelector("#quick-drone").hidden=true;}
  if(scout){for(const b of [quickRc,quickBarrier,quickPebble,quickPebbleClone,quickMice,quickMisty,quickSplit,quickFocus,quickFood,quickSuga,quickSugaClone])b.hidden=true;touchMice.hidden=true;}
  if(!inventoryBox.hidden)syncGadgets();
}
function openInventory(shop=false) {
  if(exitMotion||defeatMotion)return;
  if(campusWalk){showMessage("Los gadgets se utilizan dentro de los bloques",2);return;}
  if (drone || locked || titleScreenActive || activeDialogue || !activeLevel || loadingLevel) return;
  if (!progression.backpack) { showMessage("Encuentra a Julián para obtener la mochila"); return; }
  gameMenu.hidden=true; worldMapBox.hidden=true; inventoryBox.hidden=false; paused=true;
  shopMode=shop===true;gadgetInfo.textContent=shopMode?"¡Hola! Elige un gadget. El mapa queda actualizado gratis.":synergy()?synergy():progression.backpack_second_pocket?"Puedes equipar dos gadgets.":"Puedes equipar un gadget a la vez.";
  keys.clear(); pressed.clear(); syncQuickActions(); closeInventoryButton.focus();
}
function closeInventory() {
  inventoryBox.hidden=true; shopMode=false; paused=false; keys.clear(); pressed.clear(); lastTime=performance.now();
  syncQuickActions();
}
function useQuickAction(action) {
  if (defeatMotion || exitMotion || campusWalk || scout || locked || titleScreenActive || activeDialogue || paused || !activeLevel || loadingLevel) return;
  if(drone&&action!==toggleDrone&&action!==activateEMP)return;
  if(inPool())return;
  action(); syncQuickActions();
}

function togglePause() {
  if(exitMotion||defeatMotion)return;
  if (locked || titleScreenActive || activeDialogue || postPanelOpen() || loadingLevel) return;
  setMenuOpen(gameMenu.hidden);
}

function setMenuOpen(open) {
  if (locked) return;
  if (open && (activeDialogue||defeatMotion)) return;
  if (open && !worldMapBox.hidden) closeWorldMap();
  if (open && !inventoryBox.hidden) closeInventory();
  gameMenu.hidden = !open;
  paused = open;
  pauseButton.textContent = open ? "Cerrar Menu" : "Menu";
  if (!open) saveStatus.textContent = "";
  keys.clear();pressed.clear();
}

let stopFlashback = () => {};
// One original illustration, based on the existing portraits, for both scenes.
function reunionMarkup({gift=false}={}){
  return '<div class="reunion-scene" role="img" aria-label="Julián y Xamantha se abrazan junto a Copito, Misty, Suga, Algodón y Misky"><img class="reunion-family" src="./src/assets/cinematics/reunion_family.webp" alt="Todos abrazados">'+(gift?'<img class="reunion-nachito" src="./src/assets/items/nachito.webp" alt="Nachito">':"")+'</div>';
}

function renderDialogueEnsemble(config){
  stopFlashback();
  stopFlashback = () => {};
  flashbackRunning = false;
  const group=Array.isArray(config.portraits)&&config.portraits.length>0;
  portraitPresenter.clear(group);
  dialogueBox.classList.toggle("ensemble-dialogue",group);
  dialogueBox.classList.toggle("coliseo-cutaway",Boolean(config.scene));
  dialogueEnsemble.hidden=!group;
  if(group)dialogueEnsemble.style.setProperty("--speakers",String(config.portraits.length));
  dialogueScene.hidden=!config.scene;
  dialogueScene.textContent=config.scene||"";
  dialogueBox.classList.toggle("story-vignette",Boolean(config.vignette));
  dialogueVignette.hidden=!config.vignette;
  dialogueVignette.innerHTML=config.vignette==="pat-head"?'<img class="cinematic-art" src="'+config.illustration+'" alt="Xamantha acaricia a Copito">':config.vignette==="xamantha-flashback"?'<canvas class="flashback-canvas" data-clip="'+config.flashbackClip+'" width="'+xamanthaAnimation.stage.width+'" height="'+xamanthaAnimation.stage.height+'" role="img" aria-label="Recuerdo de Xamantha: deja su mochila y sale con ropa casual"></canvas>':"";
  if (config.vignette==="xamantha-flashback") {
    flashbackRunning = Boolean(config.timedLines);
    const finish = () => {
      if (activeDialogue !== config) return;
      flashbackRunning = false;
      dialogueLineIndex = config.lines.length - 1;
      renderDialogueLine();
    };
    stopFlashback=playXamanthaFlashback(dialogueVignette.querySelector?.("canvas"),config.flashbackClip,{
      isVisible: () => activeDialogue === config && !dialogueBox.hidden && !devConsoleVisible,
      onProgress: elapsed => {
        if (activeDialogue !== config || !config.timedLines) return;
        let index = 0;
        while (index + 1 < config.timedLines.length && elapsed >= config.timedLines[index+1]) index++;
        if (index !== dialogueLineIndex) {dialogueLineIndex=index;renderDialogueLine();}
      },
      onComplete: finish,
      onError: () => {
        // Still allow reading both original lines if graphics cannot be decoded.
        queueMicrotask(() => {if (activeDialogue === config) {flashbackRunning=false;renderDialogueLine();}});
      },
    });
  }
  if(config.vignette==="reunion") dialogueVignette.innerHTML=reunionMarkup({gift:config.gift});
  dialogueMemory.hidden=true;dialogueMemory.innerHTML="";
  dialogueEnsemble.innerHTML=group?config.portraits.map(p=>'<figure><div class="group-bust"><img src="'+displayPortraitUrl(p.src)+'" alt="'+p.name+'"></div><figcaption>'+p.name+'</figcaption></figure>').join(""):"";
  return group;
}
function renderDialogueLine() {
  const config = activeDialogue;
  const line = config.lines[dialogueLineIndex];
  const data = typeof line === "string" ? {text: line} : line;
  dialogueName.textContent = data.name || config.name;
  const src=data.portrait||config.portrait;
  const look=gifts.selection(progression);
  const portrait=look&&/\/xamantha_(portrait|lab_happy)\.png$/.test(src)?gifts.picture(look.id):src;
  if (!config.portraits?.length) portraitPresenter.show(portrait,
    (data.portraitAlt || config.portraitAlt || config.name) + (data.expression ? " · " + data.expression : ""));
  const total=config.total||config.lines.length;
  dialogueProgress.hidden=total<=1;
  dialogueProgress.textContent=total>1?((config.lineStart||0)+dialogueLineIndex+1)+" / "+total:"";
  dialogueBox.classList.toggle("dialogue-long",data.text.length>120);
  dialogueText.textContent = data.text;
  dialogueText.scrollTop=0;
  dialogueText.tabIndex=dialogueText.scrollHeight>dialogueText.clientHeight?0:-1;
  if(!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches){
    dialogueText.animate?.([{opacity:.35,translate:"0 3px"},{opacity:1,translate:"0 0"}],{duration:145,easing:"ease-out"});
  }
  dialogueBox.classList.toggle("cat-dialogue", (data.theme || config.theme) === "cat");
  dialogueMemory.hidden=!data.memory;
  dialogueMemory.innerHTML=data.memory?'<img src="'+displayPortraitUrl(data.memory)+'" alt="Recuerdo de Xamantha">':"";
  dialogueButton.disabled = flashbackRunning;
  dialogueButton.textContent = flashbackRunning ? "Recuerdo en curso…" : dialogueLineIndex === config.lines.length - 1 ? (config.continueLabel || "Cerrar") : "Continuar";
}

function openDialogue(config) {
  if (defeatMotion || locked || titleScreenActive || activeDialogue) return false;
  activeDialogue = config;
  preloadDialoguePortraits([config]);
  dialogueLineIndex = 0;
  const group=renderDialogueEnsemble(config);
  dialoguePortrait.hidden=group;
  dialogueBox.classList.toggle("cat-dialogue", config.theme === "cat");
  dialogueBox.hidden = false;
  renderDialogueLine();
  paused = true;
  keys.clear();
  pressed.clear();
  syncQuickActions();
  if(!flashbackRunning)dialogueButton.focus();
  return true;
}

function playAgoraStory(scene, flag) {
  if (currentArea !== "agora" || progression[flag]) return false;
  if (!openDialogue(agoraDialogues[scene])) return false;
  progression[flag] = true;
  saveGame();
  return true;
}

function advanceDialogue() {
  if (!activeDialogue || flashbackRunning || devConsoleVisible) return;
  if (dialogueLineIndex < activeDialogue.lines.length - 1) {
    dialogueLineIndex += 1;
    renderDialogueLine();
    return;
  }
  closeDialogue();
}

function closeDialogue(complete = true) {
  if (!activeDialogue) return;
  const onClose = activeDialogue.onClose;
  activeDialogue = null;
  dialogueLineIndex = 0;
  dialogueBox.hidden = true;
  dialogueBox.classList.remove("cat-dialogue","dialogue-long");
  renderDialogueEnsemble({});
  dialoguePortrait.hidden=false;
  // The portrait layer is independent of the in-world pet. On return,
  // refresh the animation immediately even if the dialogue paused a pose.
  if(activeLevel&&!campusWalk&&!defeatMotion){
    copitoAnimator.update(player,0);
    const feet=player.y+player.height;
    if(!interior&&!inPool()&&!scout&&(feet<camera.y||feet>camera.y+viewHeight()))snapCamera();
  }
  introActive = false;
  paused = false;
  keys.clear();
  pressed.clear();
  lastTime = performance.now();
  if (complete && onClose) onClose();
  syncQuickActions();
}

function openWorldMap() {
  if(exitMotion||defeatMotion)return;
  if (locked || titleScreenActive || activeDialogue) return;
  if(TUTORIAL_MODE){showMessage("El mapa de El Volador está disponible en la aventura",2.5);return;}
  if (!campusWalk && !progression.world_map && !progression.map_gadget) {
    showMessage("Aún no tienes el mapa de El Volador", 2.5);
    return;
  }
  gameMenu.hidden = true;
  inventoryBox.hidden = true; shopMode=false;
  worldMapBox.hidden = false;
  paused = true;
  keys.clear();
  pressed.clear();
  if(campusOverview){
    const c=campusOverview.getContext("2d");
    drawCampusMap(c,campusOverview.width,campusOverview.height,{flags:progression,visited,origin:campusWalk?.fromArea||interior?.origin.area||currentArea,
      walk:campusWalk,displayArea:sideRun?.mission.area||interior?.origin.area||currentArea,...campusAvatar(campusWalk),overview:true});
  }
  worldMapStatus.textContent=campusWalk?"Zona actual: campus exterior":"Zona actual: "+(campusBuilding(interior?.origin.area||currentArea)?.label||"Campus");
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
  // Reload into the independent dev save; never modify the normal player's progress.
  if(defeatMotion||exitMotion&&!activeDialogue||event.target===poolRacer||TUTORIAL_MODE&&event.target===tutorialSelect)return;
  if(event.code==="F2"&&!event.repeat&&!TUTORIAL_MODE&&!DEV_ENABLED&&titleScreenActive){
    event.preventDefault();
    const url=new URL(window.location.href);
    url.searchParams.set("dev","1");url.searchParams.set("devStart","1");
    window.location.replace(url.href);
    return;
  }
  if (titleScreenActive || locked || devConsoleVisible || event.defaultPrevented || event.code === "F2") return;
  if(postPanelOpen()){
    if(event.code==="Escape"){event.preventDefault();if(!victoryPanel.hidden)closeVictory();else closeMissionBoard();}
    return;
  }
  if(loadingLevel)return;
  if(event.code==="KeyN"&&!event.repeat&&!activeDialogue&&!TUTORIAL_MODE){event.preventDefault();openMissionBoard();return;}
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
  const controlCode=scout&&event.key==="+"?"Equal":scout&&event.key==="-"?"Minus":event.code;
  if(scout&&controlCode!==event.code)zoomKeyCodes.set(event.code,controlCode);
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space","Equal","Minus","NumpadSubtract","NumpadAdd"].includes(controlCode)) {
    event.preventDefault();
  }
  if (!keys.has(controlCode)) pressed.add(controlCode);
  keys.add(controlCode);
  if (event.code === "KeyP" || event.code === "Escape") togglePause();
});

window.addEventListener("keyup", (event) => {
  keys.delete(event.code);keys.delete(zoomKeyCodes.get(event.code));zoomKeyCodes.delete(event.code);
});

window.addEventListener("blur", () => {
  keys.clear();
  pressed.clear();
});

pauseButton.addEventListener("click", togglePause);
fullscreenPause.addEventListener("click",togglePause);
continueButton.addEventListener("click", () => setMenuOpen(false));
titleMenuButton.addEventListener("click", returnToTitleScreen);
openWorldMapButton.addEventListener("click", openWorldMap);
closeWorldMapButton.addEventListener("click", closeWorldMap);
inventoryButton.addEventListener("click", openInventory);
closeInventoryButton.addEventListener("click", closeInventory);
inventoryMapButton.addEventListener("click", openWorldMap);
quickMap.addEventListener("click", openWorldMap);
quickFood.addEventListener("click", ()=>useQuickAction(consumeFood));
quickSuga.addEventListener("click", ()=>useQuickAction(()=>summonSuga(player)));
quickSugaClone.addEventListener("click", ()=>useQuickAction(()=>summonSuga(partner)));
quickScout.addEventListener("click",()=>{if(locked||titleScreenActive||activeDialogue||paused||!activeLevel||loadingLevel)return;toggleScout();syncQuickActions();});
quickBarrier.addEventListener("click",()=>useQuickAction(activateBarrier));
quickRc.addEventListener("click",()=>useQuickAction(()=>launchRcCar(player)));
document.querySelector("#quick-drone").addEventListener("click",()=>useQuickAction(toggleDrone));
document.querySelector("#quick-emp").addEventListener("click",()=>useQuickAction(activateEMP));
quickPebble.addEventListener("click",()=>useQuickAction(()=>throwPebble(player)));
quickPebbleClone.addEventListener("click",()=>useQuickAction(()=>throwPebble(partner)));
quickMice.addEventListener("click",()=>useQuickAction(toggleMice));
quickMisty.addEventListener("click",()=>useQuickAction(toggleMisty));
quickSplit.addEventListener("click",()=>useQuickAction(toggleSplit));
quickFocus.addEventListener("click",()=>useQuickAction(()=>{focusMouse=!focusMouse;snapCamera();}));
inventoryFoodButton.addEventListener("click", ()=>{closeInventory();useQuickAction(consumeFood);});
for(const id of GADGET_IDS)gadgetButtons[id].addEventListener("click",()=>chooseGadget(id));

dialogueButton.addEventListener("click", advanceDialogue);

saveButton.addEventListener("click", () => {
  saveGame();
  saveStatus.textContent = "Partida guardada";
});

async function toggleGameFullscreen(){
  try{
    if(!document.fullscreenElement)await gameViewport.requestFullscreen();
    else await document.exitFullscreen();
  }catch{saveStatus.textContent="No se pudo cambiar la pantalla completa";}
}
fullscreenButton.addEventListener("click",toggleGameFullscreen);
titleFullscreenButton.addEventListener("click",toggleGameFullscreen);
document.addEventListener("fullscreenchange",()=>{
  const text=document.fullscreenElement?"Salir de pantalla completa":"Pantalla completa";
  fullscreenButton.textContent=titleFullscreenButton.textContent=text;
});

resetButton.addEventListener("click", () => TUTORIAL_MODE?startTrainingLesson(0):rebootGame(true));

document.querySelectorAll("[data-key]").forEach((button) => {
  const code = button.dataset.key;
  const release = () => {
    keys.delete(code);
    button.classList.remove("active");
  };

  button.addEventListener("pointerdown", (event) => {
    if (activeDialogue||defeatMotion) return;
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

// A restart is a new document, not a partial cleanup of the old simulation.
// This also cancels every pending map load, cutscene, cooldown and combat timer.
function rebootGame(startImmediately=false,discardSave=true) {
  if(resetPending)return;
  resetPending=true;paused=true;
  keys.clear();pressed.clear();campusAudio.stopEffects();
  if(discardSave)saveSlot.reset();
  const url=new URL(window.location.href);
  url.searchParams.delete("devStart");
  url.searchParams.delete("freshGame");
  if(startImmediately)url.searchParams.set("freshGame","1");
  window.location.replace(url.href);
}
// Another open tab of the same slot must not resurrect the previous run.
window.addEventListener("storage",event=>{
  if(event.key===saveSlot.epochKey&&!saveSlot.isCurrent())rebootGame(false,false);
});

function startTitleScreen() {
  initialPetAnnouncement=false;
  titleReunion.innerHTML = reunionMarkup();
  titleScreen.hidden = false;
  titleScreenActive = true;
  paused = true;
  pauseButton.disabled = locked;
  const hasSave = Boolean(saveSlot.read());
  continueGameButton.disabled = !hasSave;
  continueGameButton.textContent = hasSave
    ? "Jugar partida anterior"
    : "No hay partida anterior";
}

function returnToTitleScreen() {
  if(defeatMotion)return;
  if(interior)leaveInterior();
  exitMotion=null;defeatMotion=null;
  if(sideRun){void leaveSideMission().then(ok=>{if(ok)returnToTitleScreen();});return;}
  if(TUTORIAL_MODE){navigateTutorial(false);return;}
  drone=null;saveGame();
  devConsoleVisible = false;
  const devConsole=document.querySelector("#dev-console");
  if(devConsole)devConsole.hidden=true;
  gameMenu.hidden=true;
  worldMapBox.hidden=true;
  inventoryBox.hidden=true;
  shopMode=false;
  scout=false;
  scentGuideTime=0;
  scentGuide=null;
  paused=true;
  keys.clear();pressed.clear();
  startTitleScreen();
}

async function enterGame(fromSave) {
  if (TUTORIAL_MODE || resetPending || !saveSlot.isCurrent() || locked || loadingLevel) return;
  entryStarted=true;
  titleScreen.hidden = true;
  titleScreenActive = false;
  paused = true;
  introActive = true;
  pauseButton.disabled = false;
  const loaded = await switchLevel(currentArea, null, fromSave,!fromSave);
  if(resetPending||!saveSlot.isCurrent())return;
  if (!loaded) { introActive = false; paused = false; return; }
  if(campusWalk){introActive=false;paused=false;syncQuickActions();return;}
  initialPetAnnouncement=true;
  if(currentArea==="agora"&&!progression.story_agora_intro&&playStory("farewell","story_farewell",()=>playAgoraStory("intro","story_agora_intro")))return;
  if (playAgoraStory("intro", "story_agora_intro")) return;
  if(currentArea==="intercampus"&&progression.intercampus_nachito&&!progression.story_nachito_letter&&playStory("nachito","story_nachito_letter"))return;
  introActive = false;
  paused = false;
  if (fromSave) showMessage("Partida cargada", 2.5);
  syncQuickActions();
}

function navigateTutorial(enter){
  if(resetPending)return;
  resetPending=true;paused=true;keys.clear();pressed.clear();campusAudio.stopEffects();
  const url=new URL(window.location.href);
  url.searchParams.delete("devStart");url.searchParams.delete("freshGame");
  if(enter)url.searchParams.set("tutorial","1");else url.searchParams.delete("tutorial");
  window.location.replace(url.href);
}
function showTrainingDialogue(){
  const lesson=TRAINING_LESSONS[tutorialLessonIndex];
  openDialogue({name:lesson.teacher.toUpperCase(),
    portrait:lesson.teacher==="Xamantha"?"./src/assets/portraits/xamantha_portrait.png":"./src/assets/portraits/julian_excited.png",
    portraitAlt:lesson.teacher,lines:lesson.lines,continueLabel:"¡A practicar!"});
}
function startTrainingLesson(index){
  if(!TUTORIAL_MODE||locked||resetPending||!TRAINING_LESSONS[index])return;
  if(activeDialogue)closeDialogue(false);
  exitMotion=null;defeatMotion=null;clearCombatVisuals();
  tutorialLessonIndex=index;
  const lesson=TRAINING_LESSONS[index];
  currentArea="tutorial";activeLevel=createTrainingLevel(lesson);
  WORLD_WIDTH=activeLevel.width;WORLD_HEIGHT=activeLevel.height;
  levelEnemies=createTrainingDummy(lesson);securityCameras=[];professorFight=null;alcidesFight=null;
  // These are temporary training capabilities, not campaign unlocks.
  for(const flag of ["hasDash","backpack","backpack_second_pocket","copito_scent","suga","food","mouse_roster","mouse_split","mouse_charge","mouse_pogo","mouse_dash","misty_roster","misty_claw","misty_dash"])progression[flag]=true;
  for(const id of GADGET_IDS)progression["gadget_owned_"+id]=!Object.values(missionRewards).includes(id);
  progression.tutorial_crate_open=false;progression.tutorial_circuit=false;
  for(const id of Object.keys(objectHits))delete objectHits[id];
  puzzleAnimations.clear();puzzleHold={};checkpointContacts.clear();
  collectedUpgrades.clear();collectedCoins.clear();enemyLoot.clear();defeatedEnemies.clear();visited.clear();visited.add("tutorial");
  scout=false;scoutZoom=scoutZoomTarget=ZOOM;scentGuideTime=0;scentGuide=null;focusMouse=false;
  money=0;foodKills=lesson.foodReady?FOOD_KILLS:0;sugaCast=null;sugaCooldown=0;barrierCooldown=barrierTimer=pebbleCooldown=criticalTime=0;
  equippedGadget=lesson.gadgets?.[0]||null;equippedGadget2=lesson.gadgets?.[1]||null;
  mouseMode=lesson.pet==="mice";mistyMode=lesson.pet==="misty";split=mouseMode;partner=null;
  setBody(mouseMode);
  Object.assign(player,{hasDash:true,maxHealth:5,health:lesson.health??5,facing:1,speed:240,invulnerable:0,respawnProtection:0,hurtTimer:0,knockback:0,attackTimer:0,attackCooldown:0,pogoTimer:0,strike:null});
  placeAt(activeLevel.objects.spawn[0]);player.checkpointX=player.x;player.checkpointY=player.y;
  saveCheckpointId=activeLevel.objects.checkpoint[0].id;
  if(split)createPartner();
  snapCamera();messageTimer=0;shake=0;
  initialPetAnnouncement=false;titleScreenActive=false;titleScreen.hidden=true;introActive=false;paused=false;
  gameMenu.hidden=true;inventoryBox.hidden=true;worldMapBox.hidden=true;shopMode=false;
  pauseButton.textContent="Menu";saveButton.hidden=true;saveStatus.hidden=true;openWorldMapButton.hidden=true;
  titleMenuButton.textContent="Salir del tutorial";resetButton.textContent="Reiniciar tutorial";
  tutorialSelect.value=String(index);tutorialHint.textContent=lesson.teacher+" · "+lesson.hint;
  tutorialPrev.disabled=index===0;tutorialNext.textContent=index===TRAINING_LESSONS.length-1?"Finalizar":"Siguiente";
  showTrainingDialogue();syncQuickActions();
}
async function enterTutorial(){
  if(locked||resetPending)return;
  titleScreen.hidden=true;titleScreenActive=false;loadingLevel=true;
  pauseButton.disabled=true;
  await rootedSpritesReady;
  if(!gadgetCatalog.length){
    try{const response=await fetch("./src/assets/items/gadgets.json",{cache:"no-cache"});if(response.ok)gadgetCatalog=(await response.json()).items.filter(i=>i.stock==="julian_shop"||i.stock==="mission_reward");}catch{}
  }
  if(!gadgetCatalog.length){
    gadgetCatalog=[
      {id:"double_jump",name:"Botines de resorte",description:"Impulso extra en el aire."},
      {id:"long_dash",name:"Micropropulsor",description:"Dash más largo."},
      {id:"wall_grip",name:"Almohadillas gecko",description:"Adhesión a muros."},
      {id:"pebble",name:"Morral de pedradas",description:"Ataque a distancia."},
      {id:"barrier",name:"Emisor de barrera",description:"Escudo breve."}
    ];
  }
  for(let i=0;i<TRAINING_LESSONS.length;i++){
    const option=document.createElement("option");option.value=String(i);option.textContent=(i+1)+". "+TRAINING_LESSONS[i].title;tutorialSelect.appendChild(option);
  }
  tutorialSelect.addEventListener("change",()=>{const i=Number(tutorialSelect.value);tutorialSelect.blur();startTrainingLesson(i);});
  tutorialPrev.addEventListener("click",()=>startTrainingLesson(tutorialLessonIndex-1));
  tutorialNext.addEventListener("click",()=>tutorialLessonIndex===TRAINING_LESSONS.length-1?navigateTutorial(false):startTrainingLesson(tutorialLessonIndex+1));
  tutorialRepeat.addEventListener("click",()=>startTrainingLesson(tutorialLessonIndex));
  tutorialExit.addEventListener("click",()=>navigateTutorial(false));
  loadingLevel=false;pauseButton.disabled=false;startTrainingLesson(0);
}
tutorialButton?.addEventListener("click",()=>{
  if(!locked&&!loadingLevel&&!resetPending)navigateTutorial(true);
});
newGameButton.addEventListener("click", () => {
  if (TUTORIAL_MODE || locked || loadingLevel || resetPending) return;
  // A document that has never started a run is already fully clean.
  if(!bootHadSave&&!entryStarted&&!activeLevel&&saveSlot.isCurrent()&&!saveSlot.read()){
    void enterGame(false);
  }else rebootGame(true);
});

continueGameButton.addEventListener("click", () => {
  if (locked || loadingLevel || resetPending || !saveSlot.read()) return;
  enterGame(true);
});

// Both menus share one persistent volume, including complete mute at 0%.
soundVolume.value=titleSoundVolume.value=String(campusAudio.getVolume());
function setSoundVolume(value){
  const volume=campusAudio.setVolume(value);
  soundVolume.value=titleSoundVolume.value=String(volume);
  saveStatus.textContent = `Sonido: ${volume}%`;
  unlockAudio();
}
titleSoundVolume.addEventListener("input",()=>setSoundVolume(titleSoundVolume.value));
soundVolume.addEventListener("input",()=>setSoundVolume(soundVolume.value));
document.addEventListener("pointerdown",unlockAudio,{capture:true});
document.addEventListener("keydown",unlockAudio,{capture:true});
document.addEventListener("click",unlockAudio,{capture:true});
document.addEventListener("visibilitychange",updateAudio);

titleResetButton.addEventListener("click", () => {
  if (TUTORIAL_MODE || locked || loadingLevel || resetPending) return;
  rebootGame(false);
});


if(!TUTORIAL_MODE){loadSave();preloadAreaPortraits(currentArea);}
introActive = true;
updateUnlockScreen();
startTitleScreen();
window.setInterval(updateUnlockScreen, 1000);
requestAnimationFrame(loop);

// Diagnostic interface is opt-in; not available during normal gameplay.
if (DEV_UNLOCK && new URLSearchParams(location.search).get("debugLevel")==="1") {
  window.__copitoDebug = {
    state:()=>({defeat:defeatMotion&&{phase:defeatView(defeatMotion).phase,age:defeatMotion.age,total:defeatMotion.total,restoreHealth:defeatMotion.restoreHealth},room:interior?.entry.id,empOrigin,walkPair:walkPair&&{x:walkPair.screenX,y:walkPair.y,wait:walkPair.wait},runStats:{...runStats},completedMissions:[...completedMissions],sideMission:sideRun&&{id:sideRun.mission.id,flags:{...sideRun.flags},clawHits:sideRun.clawHits,elapsed:sideRun.elapsed,racing:sideRun.racing,phase:sideRun.phase,dive:sideRun.dive,racer:sideRun.racer,doors:activeLevel.objects.abilityGate.map(g=>g.open)},exiting:exitMotion?.exit.id,motion:exitMotion&&(exitMotion.entering?"enter":"exit"),rcCar:rcCar&&{...rcCar},rcCooldown,drone:drone&&{...drone},droneCooldown,empCooldown,player:{...player},partner:partner&&{...partner},playerId:actorId(player),partnerId:partner?actorId(partner):null,mouseMode,mistyMode,split,scout,scoutZoom,scoutZoomTarget,scentMarkers:currentScentMarkers(),upgrades:[...collectedUpgrades],upgradeStats:stats(),scentGuide:scentGuide&&{...scentGuide},scentGuideTime,puzzleAnimations:[...puzzleAnimations],visited:[...visited],area:currentArea,furniture:(activeLevel?.furniture||[]).map(f=>({...f})),progression:{...progression},checkpoint:saveCheckpointId,campusExterior:campusWalk?{...campusWalk}:null,loadingLevel,levelLoadError,paused,money,enemyLoot:currentLoot().map(c=>({...c})),equippedGadget,equippedGadget2,objectHits:{...objectHits},shopMode,barrierTimer,pebbleCooldown,criticalTime,camera:{...camera},foodKills,sugaCooldown,cast:sugaCast?.type||null,castActor:sugaCast?.actorName||null,castStage:sugaCast?.stage||null,castX:sugaCast?.x??null,castFeet:sugaCast?.feet??null,castTarget:sugaCast?.target?.id||null,securityCameras:JSON.parse(JSON.stringify(securityCameras)),combatEffects:combatEffects.map(f=>({...f})),pebbles:pebbles.map(p=>({...p})),professorFight:professorFight&&JSON.parse(JSON.stringify(professorFight)),alcidesFight:alcidesFight&&JSON.parse(JSON.stringify(alcidesFight)),enemies:levelEnemies.map(e=>({...e}))}),
    tick(dt=1/120){if(defeatMotion){advanceDefeat(dt);return;}updateCombatVisuals(dt);if(!activeDialogue)updateLevelEnemies(dt);updateSupport(dt);syncQuickActions();},
    hurtPlayer(hp){player.health=hp;},
    audio:()=>campusAudio.snapshot(),
    hitEnemy(id){const e=levelEnemies.find(e=>e.id===id);if(!e)throw Error(id);hurtEnemy(e,1,player.facing);},
    sync(){syncQuickActions();},
    render(){render();},
    go(id){const points=Object.values(activeLevel.objects).flat();const o=points.find(o=>o.id===id);if(!o)throw Error(id);placeAt(o);snapCamera();},
    step(input,dt=1/120){keys.clear();pressed.clear();for(const k of input){keys.add(k);pressed.add(k);}updatePlayer(dt);},
    pos(x,y){placeAt({x,y});snapCamera();},
    partnerPos(x,y){if(!partner)throw Error("No partner");partner.x=x-partner.width/2;partner.y=y-partner.height;partner.vx=partner.vy=0;partner.grounded=true;partner.rootTrap=null;},
    frame(input,dt=1/120){keys.clear();pressed.clear();for(const k of input){keys.add(k);pressed.add(k);}update(dt);},
    waitLevel:()=>new Promise(resolve=>{const check=()=>loadingLevel?setTimeout(check,5):resolve();check();})
  };
}

if (DEV_ENABLED) {
  const DEV_MAPS = {
    agora: "./src/assets/maps/agora/agora.tmj",
    bloque_21: "./src/assets/maps/bloque_21/bloque_21.tmj",
    bloque_20: "./src/assets/maps/bloque_20/bloque_20.tmj",
    bloque_14: "./src/assets/maps/bloque_14/bloque_14.tmj",
    coliseo: "./src/assets/maps/coliseo/coliseo.tmj",
    bloque_16: "./src/assets/maps/bloque_16/bloque_16.tmj",
    intercampus: LEVEL_PATHS.intercampus,
    bloque_19: LEVEL_PATHS.bloque_19,
  };
  const DEV_PROGRESSION = {
    agora: "./src/assets/maps/agora/agora_progression.json",
    bloque_21: "./src/assets/maps/bloque_21/bloque_21_progression.json",
    bloque_20: "./src/assets/maps/bloque_20/bloque_20_progression.json",
    bloque_14: "./src/assets/maps/bloque_14/bloque_14_progression.json",
    coliseo: "./src/assets/maps/coliseo/coliseo_progression.json",
    bloque_16: "./src/assets/maps/bloque_16/bloque_16_progression.json",
    bloque_19: "./src/assets/maps/bloque_19/bloque_19_progression.json",
  };
  const devRegistries = { maps:Object.keys(DEV_MAPS), checkpoints:[], events:[{area:"bloque_14",id:"misty_memory",record:{type:"event",id:"misty_memory",properties:{sets:"story_misty_memory"}}}], dialogues:[], combats:[], rooms:[] };
  const devHistory=[];
  let devUi=null;
  let devHistoryIndex=-1;
  let devPanelTab="maps";

  function setDevConsoleVisible(open) {
    devConsoleVisible = open;
    if (devUi) devUi.root.hidden = !open;
    paused = open || Boolean(activeDialogue) || !gameMenu.hidden || !worldMapBox.hidden || !inventoryBox.hidden;
    keys.clear();pressed.clear();
    if (open && devUi) {devUi.input.focus();devRenderPanel();}
    else if (activeDialogue && !flashbackRunning) dialogueButton.focus();
  }

  function devEnableGame() {
    entryStarted=true;
    titleScreen.hidden=true;
    titleScreenActive=false;
    locked=false;
    paused=false;
    introActive=false;
  }

  async function devLoadRegistries() {
    for(const [area,path] of Object.entries(DEV_PROGRESSION)){
      try{
        const response=await fetch(path,{cache:"no-store"});
        if(!response.ok)continue;
        const data=await response.json();
        const walk=(value,parentKey="")=>{
          if(Array.isArray(value)){
            for(const item of value)walk(item,parentKey);
          }else if(value&&typeof value==="object"){
            if(value.type==="checkpoint")devRegistries.checkpoints.push({area,id:value.id,record:value});
            if(value.type==="event")devRegistries.events.push({area,id:value.id,record:value});
            if(value.type==="dialogue")devRegistries.dialogues.push({area,id:value.id,record:value});
            if(value.rooms&&Array.isArray(value.rooms))devRegistries.rooms.push(...value.rooms.map(room=>({...room,area})));
            if(value.arena&&value.arena.id)devRegistries.combats.push({area,id:value.arena.id,record:value.arena,type:"arena"});
            if(value.enemyType&&value.id)devRegistries.combats.push({area,id:value.id,record:value,type:"boss"});
            for(const [key,item] of Object.entries(value))walk(item,key);
          }
        };
        walk(data);
      }catch{}
    }
  }
  devLoadRegistries().then(()=>devRenderPanel());

  async function devWaitLevel() {
    for(let i=0;i<400&&loadingLevel;i++)await new Promise(resolve=>setTimeout(resolve,5));
  }

  async function devMap(area) {
    if(!DEV_MAPS[area])throw new Error("Mapa desconocido: "+area);
    devEnableGame();
    if(area==="bloque_19")devGrantPrerequisites(area);
    await switchLevel(area);
    await devWaitLevel();
  }

  function devGrantPrerequisites(area, target=null) {
    const mapChain={
      agora:[],
      bloque_21:["food"],
      bloque_20:["b21_key"],
      bloque_14:["b20_clue"],
      coliseo:["b14_coliseo_clue"],
      bloque_16:["b14_coliseo_clue","misty_roster","misty_claw","mouse_roster","mouse_split"],
      bloque_19:["b16_permit_b19","b14_coliseo_clue","misty_roster","misty_claw","mouse_roster","mouse_split","mouse_pogo","suga","food","hasDash"],
    };
    for(const flag of mapChain[area]||[])progression[flag]=true;
    progression.backpack=true;progression.world_map=true;progression.map_gadget=true;
    if(target){
      const props=target.properties||target.record?.properties||{};
      for(const key of [props.requires,props.grants,props.sets,props.reward].flatMap(v=>Array.isArray(v)?v:String(v||"").split(","))){
        if(key){progression[key]=true;if(key==="dash")player.hasDash=true;}
      }
    }
    if(progression.b16_permit_b19)progression.b16_professor_defeated=true;
    syncCompanionDashFlags();
    player.hasDash=Boolean(progression.hasDash||progression.dash);
  }

  async function devTeleport(arg) {
    const parts=arg.trim().split(/\s+/);
    if(!parts.length)return "Uso: tp <mapa|objeto|x,y> [floor|room|spawn]";
    devEnableGame();
    const first=parts[0];
    if(first==="campus"){
      if(campusWalk)return "Ya estás en el campus exterior";
      const exit=activeLevel?.objects.worldExit?.[0];
      if(!exit)throw new Error("Carga primero un bloque del campus");
      openCampusExterior(exit);return "Campus exterior (permisos sin modificar)";
    }
    if(DEV_MAPS[first]){
      await devMap(first);
      if(parts[1]&&/^\d+$/.test(parts[1])){
        const room=devRegistries.rooms.find(r=>r.area===first&&String(r.floor)===parts[1]);
        if(room){
          const spawn=[...(activeLevel.objects.spawn||[]),...(activeLevel.objects.checkpoint||[])].find(o=>o.properties.floor==room.floor);
          if(spawn){placeAt(spawn);saveCheckpointId=spawn.id||saveCheckpointId;player.checkpointX=player.x;player.checkpointY=player.y;}
        }
      }else if(parts[1]){
        const point=Object.values(activeLevel.objects).flat().find(o=>o.id===parts[1]||(o.properties.name===parts[1]));
        if(point){placeAt(point);snapCamera();}else throw new Error("Punto desconocido: "+parts[1]);
      }
      snapCamera();return "Teletransporte a "+first+(parts[1]?"/"+parts[1]:"");
    }
    if(first.includes(",")){
      if(campusWalk)throw new Error("Usa tp <bloque> para volver al mapa interior");
      const [x,y]=first.split(",").map(Number);
      if(!Number.isFinite(x)||!Number.isFinite(y))throw new Error("Coordenadas inválidas");
      placeAt({x,y});snapCamera();return `Teletransporte a ${x},${y}`;
    }
    if(campusWalk)throw new Error("Usa tp <bloque> para volver al mapa interior");
    const point=activeLevel&&Object.values(activeLevel.objects).flat().find(o=>o.id===first);
    if(!point)throw new Error("Mapa, punto o coordenada desconocida: "+first);
    placeAt(point);snapCamera();return "Teletransporte a "+first;
  }

  async function devCheckpoint(action,id) {
    if(action==="list")return devRegistries.checkpoints.map(c=>c.area+"/"+c.id).join("\n");
    if(!id)throw new Error("Uso: checkpoint load|reset|list [id]");
    if(action==="reset"){
      const cp=devRegistries.checkpoints.find(c=>c.id===id);
      if(!cp)throw new Error("Checkpoint desconocido: "+id);
      devGrantPrerequisites(cp.area);
      saveCheckpointId=null;
      await devMap(cp.area);
      const point=activeLevel.objects.checkpoint?.find(o=>o.id===id)||activeLevel.objects.spawn?.find(o=>o.id===id);
      if(point){placeAt(point);saveCheckpointId=id;player.checkpointX=player.x;player.checkpointY=player.y;}
      return "Checkpoint reiniciado: "+id;
    }
    if(action==="load"){
      const cp=devRegistries.checkpoints.find(c=>c.id===id);
      if(!cp)throw new Error("Checkpoint desconocido: "+id);
      devEnableGame();
      await devMap(cp.area);
      devGrantPrerequisites(cp.area,cp.record);
      const point=activeLevel.objects.checkpoint?.find(o=>o.id===id)||activeLevel.objects.spawn?.find(o=>o.id===id);
      if(!point)throw new Error("El checkpoint no existe en el TMJ activo: "+id);
      placeAt(point);saveCheckpointId=id;player.checkpointX=player.x;player.checkpointY=player.y;
      grantFlags(cp.record.properties?.grants);
      saveGame();snapCamera();syncQuickActions();
      return "Checkpoint cargado con requisitos previos: "+cp.area+"/"+id;
    }
    throw new Error("Acción de checkpoint desconocida: "+action);
  }

  async function devEvent(action,id) {
    if(action==="list")return devRegistries.events.map(e=>e.area+"/"+e.id).join("\n");

    if(["b19_aftermath","b19_reunion","b19_reunion_gift","b19_reunion_no_gift"].includes(id)){
      if(activeDialogue)closeDialogue(false);
      const aftermath=id==="b19_aftermath";
      if(action==="reset"){
        progression[aftermath?"story_b19_aftermath":"story_b19_reunion"]=false;
        if(!aftermath)progression.b19_nachito_delivered=false;
        saveGame();return "Evento reiniciado: "+id;
      }
      if(action!=="activate")throw new Error("Acción de evento desconocida: "+action);
      devEnableGame();if(!activeLevel)await devMap(currentArea);
      setDevConsoleVisible(false);
      const gift=id==="b19_reunion_gift"||(id==="b19_reunion"&&progression.intercampus_nachito);
      const scene=aftermath?"b19Aftermath":gift?"b19ReunionGift":"b19ReunionNoGift";
      playColiseoCards(openDialogue,storyScenes[scene]);return "Evento activado: "+id;
    }
    if(id==="misky_rescue"){
      if(activeDialogue)closeDialogue(false);
      if(action==="reset"){
        progression.story_misky_rescue=false;
        saveGame();return "Encuentro de Misky reiniciado";
      }
      if(action!=="activate")throw new Error("Acción de evento desconocida: "+action);
      devEnableGame();if(!activeLevel)await devMap(currentArea);
      setDevConsoleVisible(false);
      playColiseoCards(openDialogue,storyScenes.miskyRescue);
      return "Encuentro de Misky iniciado";
    }
    if(id==="misty_memory"){
      if(action==="activate"){
        devEnableGame();
        if(activeDialogue)closeDialogue(false);
        if (!activeLevel) await devMap(currentArea);
        gameMenu.hidden=worldMapBox.hidden=inventoryBox.hidden=true;
        devMistyManual=true;
        // Release the overlay before beginning the first visible frame.
        setDevConsoleVisible(false);
        if(!playColiseoCards(openDialogue,storyScenes.mistyMemory)){
          throw new Error("No se pudo iniciar el recuerdo de Misty");
        }
        return "Cinemática de Xamantha iniciada";
      }
      if(action==="reset"){
        if(activeDialogue?.flashbackClip==="mistyMemory")closeDialogue(false);
        devMistyManual=true;
        progression.story_misty_memory=false;
        paused=devConsoleVisible||Boolean(activeDialogue);
        saveGame();
        return "Recuerdo de Misty reiniciado";
      }
    }
    if(!id)throw new Error("Uso: event activate|reset|list [id]");
    const event=devRegistries.events.find(e=>e.id===id);
    if(!event)throw new Error("Evento desconocido: "+id);
    const props=event.record.properties||{};
    if(action==="activate"){devGrantPrerequisites(event.area,props.requires?{properties:{requires:props.requires}}:null);grantFlags(props.sets||props.grants);saveGame();return "Evento activado: "+id;}
    if(action==="reset"){for(const key of [props.sets,props.grants,props.reward].flatMap(v=>Array.isArray(v)?v:String(v||"").split(",")))if(key)progression[key]=false;saveGame();return "Evento reiniciado: "+id;}
    throw new Error("Acción de evento desconocida: "+action);
  }

  async function devDialogue(action,id) {
    if(action==="list")return devRegistries.dialogues.map(d=>d.area+"/"+d.id).join("\n")||"suga\njulian\nxamantha";
    if(!id)throw new Error("Uso: dialogue activate|reset|list [id]");
    if(action==="reset"){closeDialogue();return "Diálogo cerrado/reiniciado: "+id;}
    if(action!=="activate")throw new Error("Acción de diálogo desconocida: "+action);
    devEnableGame();
    if(activeDialogue)closeDialogue();
    const registry=devRegistries.dialogues.find(d=>d.id===id);
    const text=typeof registry?.record?.dialogue==="string"?registry.record.dialogue:"Diálogo de desarrollo: "+id;
    openDialogue({name:id.toUpperCase(),portrait:"./src/assets/portraits/xamantha_portrait.png",portraitAlt:id,lines:[text]});
    return "Diálogo activado: "+id;
  }

  async function devCombat(action,id) {
    if(action==="list")return [...new Map(devRegistries.combats.map(c=>[c.area+"/"+c.id,c])).values()].map(c=>c.area+"/"+c.id).join("\n");
    if(!id)throw new Error("Uso: combat start|reset|list [id]");
    const combat=devRegistries.combats.find(c=>c.id===id);
    if(!combat)throw new Error("Combate desconocido: "+id);
    if(id==="b19_alcides"&&(action==="start"||action==="reset")){
      if(activeDialogue)closeDialogue(false);
      resetAlcidesFight();
      for(const key of ["b19_alcides_defeated","story_b19_aftermath","story_b19_reunion","b19_nachito_delivered"])progression[key]=false;
      await devMap("bloque_19");selectCharacter("copito",true);
      const cp=activeLevel.objects.checkpoint.find(o=>o.id==="b19_checkpoint_roof");
      placeAt(cp);saveCheckpointId=cp.id;player.checkpointX=player.x;player.checkpointY=player.y;
      if(action==="start"){setDevConsoleVisible(false);placeAt({x:1430,y:384});startAlcidesFight();}
      saveGame();snapCamera();syncQuickActions();
      return action==="start"?"Combate iniciado: bloque_19/b19_alcides":"Combate reiniciado: b19_alcides";
    }
    if(id==="b16_professor"&&(action==="start"||action==="reset")){
      if(activeDialogue)closeDialogue(false);
      resetProfessorFight();
      devGrantPrerequisites("bloque_16");
      progression.b16_professor_defeated=progression.b16_permit_b19=false;
      for(let i=1;i<=3;i++)grantFlags(["b16_eye_"+i+"_off","b16_alarm_"+i+"_broken"]);
      await devMap("bloque_16");
      selectCharacter("misty",true);
      const cp=activeLevel.objects.checkpoint.find(o=>o.id==="b16_checkpoint_professor");
      placeAt(cp);saveCheckpointId=cp.id;player.checkpointX=player.x;player.checkpointY=player.y;
      if(action==="start"){
        setDevConsoleVisible(false);
        placeAt({x:735,y:896});startProfessorFight();
      }
      saveGame();snapCamera();syncQuickActions();return action==="start"?"Combate iniciado: bloque_16/b16_professor":"Combate reiniciado: b16_professor";
    }
    if(action==="reset"){for(const key of combat.record.requiredDefeatedIds||[])progression[key]=false;if(combat.record.sets)progression[combat.record.sets]=false;await devMap(combat.area);saveGame();return "Combate reiniciado: "+id;}
    if(action!=="start")throw new Error("Acción de combate desconocida: "+action);
    devEnableGame();
    await devMap(combat.area);
    devGrantPrerequisites(combat.area);
    const set=combat.record.sets;
    if(set)progression[set]=false;
    const point=activeLevel.objects.checkpoint?.find(o=>o.id==="b14_checkpoint_pre_arena")||activeLevel.objects.spawn?.[0];
    if(point){placeAt(point);saveCheckpointId=point.id;player.checkpointX=player.x;player.checkpointY=player.y;}
    saveGame();snapCamera();syncQuickActions();
    return "Combate iniciado: "+combat.area+"/"+id;
  }

  function devUnlock(type,id) {
    if(!type||type==="all"){
      for(const key of ["backpack","world_map","map_gadget","suga","mouse_roster","mouse_split","mouse_charge","mouse_pogo","mouse_dash","food","b21_press","b21_circuit","b21_key","b20_clue","b14_arena_clear","b14_coliseo_clue","b16_professor_defeated","b16_permit_b19","misty_roster","misty_claw","hasDash","dashGateOpened"])progression[key]=true;
      player.hasDash=true;player.health=player.maxHealth;
      for(const gadget of GADGET_IDS)progression["gadget_owned_"+gadget]=true;
      equippedGadget="double_jump";
    }else if(type==="character"){
      const chars={copito:true,algodon:"mouse_roster",misky:"mouse_roster",suga:"suga",misty:"misty_roster",julian:"backpack"};
      const flag=chars[id];if(flag===undefined)throw new Error("Personaje desconocido: "+id);if(flag===true){}else progression[flag]=true;if(id==="algodon"||id==="misky"){progression.mouse_roster=true;progression.mouse_split=true;}
    }else if(type==="item"){
      if(!GADGET_IDS.includes(id))throw new Error("Objeto desconocido: "+id);
      progression["gadget_owned_"+id]=true;equippedGadget=id;
    }else if(type==="ability"){
      const abilities={dash:"hasDash",double_jump:"gadget_owned_double_jump",long_dash:"gadget_owned_long_dash",wall_grip:"gadget_owned_wall_grip",pebble:"gadget_owned_pebble",barrier:"gadget_owned_barrier",mouse_dash:"mouse_dash",misty_dash:"misty_dash",mouse_pogo:"mouse_pogo",mouse_charge:"mouse_charge",suga:"suga"};
      const flag=abilities[id];if(!flag)throw new Error("Habilidad desconocida: "+id);progression[flag]=true;if(id==="double_jump")progression.gadget_owned_double_jump=true;if(id==="long_dash")progression.gadget_owned_long_dash=true;if(id==="wall_grip")progression.gadget_owned_wall_grip=true;if(id==="pebble")progression.gadget_owned_pebble=true;if(id==="barrier")progression.gadget_owned_barrier=true;if(flag==="hasDash")player.hasDash=true;
    }else if(type==="permission"){
      if(!id)throw new Error("Permiso requerido");
      progression[id]=true;if(id==="b16_permit_b19")progression.b16_professor_defeated=true;
    }else throw new Error("Tipo desbloqueable desconocido: "+type);
    player.hasDash=Boolean(progression.hasDash);saveGame();syncQuickActions();return "Desbloqueado: "+(type==="all"?"todo":type+"/"+id);
  }

  function devExecute(line) {
    const [command,...rest]=line.trim().match(/(?:[^"\s]+|"[^"]*")+/g)?.map(s=>s.replace(/^"|"$/g,""))||[];
    if(!command)return "";
    const args=rest.join(" ");
    switch(command){
      case "help": return [
        "help",
        "map <área>",
        "tp <mapa|objeto|x,y> [piso|spawn]",
        "checkpoint list|load|reset [id]",
        "event list|activate|reset [id]",
        "dialogue list|activate|reset [id]",
        "combat list|start|reset [id]",
        "unlock all",
        "unlock character <copito|algodon|misky|suga|misty|julian>",
        "unlock item <gadget>",
        "unlock ability <habilidad>",
        "unlock permission <flag>",
        "invincible on|off",
        "heal",
        "speed <px/s>",
        "debug hitboxes|collisions|coords|fps|state on|off",
        "panel [maps|checkpoints|events|combat]",
        "save",
        "reset"
      ].join("\n");
      case "map": return devMap(rest[0]).then(()=> "Mapa cargado: "+rest[0]);
      case "tp": return devTeleport(args);
      case "checkpoint": return devCheckpoint(rest[0],rest[1]);
      case "event": return devEvent(rest[0],rest[1]);
      case "dialogue": return devDialogue(rest[0],rest[1]);
      case "combat": return devCombat(rest[0],rest[1]);
      case "unlock": return devUnlock(rest[0],rest[1]);
      case "invincible": devOverlay.invincible=rest[0]!=="off";return "Invulnerabilidad "+(devOverlay.invincible?"activada":"desactivada");
      case "heal": player.health=player.maxHealth;saveGame();return "Vida recuperada";
      case "speed": {const speed=Number(rest[0]);if(!Number.isFinite(speed)||speed<=0)throw new Error("Velocidad inválida");devOverlay.speed=speed;player.speed=speed;return "Velocidad: "+speed+" px/s";}
      case "debug": {const name=rest[0],value=rest[1];if(!(name in devOverlay)||value===undefined)throw new Error("Uso: debug <hitboxes|collisions|coords|fps|state> on|off");devOverlay[name]=value==="on";return "Debug "+name+": "+(devOverlay[name]?"on":"off");}
      case "panel": devPanelTab=rest[0]||"maps";devRenderPanel();if(devUi)setDevConsoleVisible(true);return "Panel visual abierto";
      case "save": saveGame();return "Partida de prueba guardada en "+DEV_SAVE_KEY;
      case "reset": rebootGame(true);return "Reiniciando toda la partida de prueba…";
      default: throw new Error("Comando desconocido: "+command+" (usa help)");
    }
  }

  function devCandidates(line) {
    const commands=["help","map","tp","checkpoint","event","dialogue","combat","unlock","invincible","heal","speed","debug","panel","save","reset"];
    const parts=line.trim().split(/\s+/);
    if(parts.length<=1)return commands.filter(c=>c.startsWith(parts[0]||"")).map(c=>c+" ");
    const command=parts[0];
    if(command==="map")return devRegistries.maps.filter(v=>v.startsWith(parts[1]||""));
    if(command==="tp"){const activeIds=Object.values(activeLevel?.objects||{}).flat().map(o=>o.id).filter(Boolean);return [...devRegistries.maps,...activeIds].filter(v=>String(v).startsWith(parts[1]||""));}
    if(command==="checkpoint")return parts.length===2?["list","load","reset"].filter(v=>v.startsWith(parts[1])):devRegistries.checkpoints.map(c=>c.id).filter(v=>v.startsWith(parts[2]||""));
    if(command==="event")return parts.length===2?["list","activate","reset"].filter(v=>v.startsWith(parts[1])):devRegistries.events.map(e=>e.id).filter(v=>v.startsWith(parts[2]||""));
    if(command==="dialogue")return parts.length===2?["list","activate","reset"]:devRegistries.dialogues.map(d=>d.id);
    if(command==="combat")return parts.length===2?["list","start","reset"].filter(v=>v.startsWith(parts[1])):[...new Set(devRegistries.combats.map(c=>c.id))].filter(v=>v.startsWith(parts[2]||""));
    if(command==="unlock")return parts.length===2?["all","character","item","ability","permission"]:parts[1]==="character"?["copito","algodon","misky","suga","misty","julian"]:parts[1]==="item"?GADGET_IDS:["dash","double_jump","long_dash","wall_grip","pebble","barrier","mouse_dash","misty_dash","mouse_pogo","mouse_charge","suga"];
    if(command==="invincible")return ["on","off"];
    if(command==="debug")return parts.length===2?["hitboxes","collisions","coords","fps","state"]:["on","off"];
    if(command==="panel")return ["maps","checkpoints","events","combat"];
    return [];
  }

  function devRenderPanel() {
    if(!devUi)return;
    for(const [name,button] of Object.entries(devUi.tabs)){
      button.classList.toggle("active",name===devPanelTab);
    }
    let list=[];
    if(devPanelTab==="maps")list=devRegistries.maps.map(area=>({label:area,action:`map ${area}`}));
    if(devPanelTab==="checkpoints")list=devRegistries.checkpoints.map(c=>({label:c.area+"/"+c.id,action:`checkpoint load ${c.id}`}));
    if(devPanelTab==="events")list=devRegistries.events.map(e=>({label:e.area+"/"+e.id,action:`event activate ${e.id}`}));
    if(devPanelTab==="combat")list=[...new Map(devRegistries.combats.map(c=>[c.area+"/"+c.id,c])).values()].map(c=>({label:c.area+"/"+c.id,action:`combat start ${c.id}`}));
    devUi.list.replaceChildren();
    for(const item of list){
      const button=document.createElement("button");button.type="button";button.textContent=item.label;
      button.addEventListener("click",()=>{void devRun(item.action);});
      devUi.list.appendChild(button);
    }
  }

  async function devRun(line) {
    devHistory.push(line);devHistoryIndex=devHistory.length;
    const lineElement=document.createElement("div");lineElement.className="dev-command";lineElement.textContent="> "+line;
    devUi.output.appendChild(lineElement);
    try{
      const result=await devExecute(line);
      if(result){const output=document.createElement("div");output.className="dev-output";output.textContent=result;devUi.output.appendChild(output);}
      devRenderPanel();
    }catch(error){const output=document.createElement("div");output.className="dev-error";output.textContent=error.message;devUi.output.appendChild(output);}
    devUi.output.scrollTop=devUi.output.scrollHeight;
  }

  if(typeof document.createElement==="function"){
    const root=document.createElement("div");root.id="dev-console";root.className="dev-console";root.hidden=true;
    root.innerHTML=`<div class="dev-console-header"><strong>Herramientas de desarrollo</strong><button type="button" class="dev-close" aria-label="Cerrar consola">×</button></div><div class="dev-tabs"><button type="button" data-tab="maps">Mapas</button><button type="button" data-tab="checkpoints">Checkpoints</button><button type="button" data-tab="events">Eventos</button><button type="button" data-tab="combat">Combates</button></div><div class="dev-console-body"><div class="dev-output-panel"><div class="dev-output" id="dev-output"></div><div class="dev-input-row"><span>&gt;</span><input id="dev-input" autocomplete="off" spellcheck="false"></div></div><div class="dev-panel-list" id="dev-panel-list"></div></div>`;
    const canvasWrap=document.querySelector(".game-stage")||document.querySelector(".canvas-wrap");if(canvasWrap)canvasWrap.appendChild(root);
    devUi={root,tabs:{},output:root.querySelector("#dev-output"),input:root.querySelector("#dev-input"),list:root.querySelector("#dev-panel-list")};
    root.querySelectorAll("[data-tab]").forEach(button=>{devUi.tabs[button.dataset.tab]=button;button.addEventListener("click",()=>{devPanelTab=button.dataset.tab;devRenderPanel();});});
    root.querySelector(".dev-close").addEventListener("click",()=>setDevConsoleVisible(false));
    devUi.input.addEventListener("keydown",(event)=>{
      if(event.code==="F2")return;
      event.stopPropagation();
      if(event.key==="Enter"){event.preventDefault();const line=devUi.input.value.trim();if(line){void devRun(line);}devUi.input.value="";}
      else if(event.key==="ArrowUp"){event.preventDefault();if(devHistoryIndex>0)devHistoryIndex-=1;devUi.input.value=devHistory[devHistoryIndex]||"";devUi.input.setSelectionRange(devUi.input.value.length,devUi.input.value.length);}
      else if(event.key==="ArrowDown"){event.preventDefault();if(devHistoryIndex<devHistory.length)devHistoryIndex+=1;devUi.input.value=devHistoryIndex<devHistory.length?devHistory[devHistoryIndex]:"";devUi.input.setSelectionRange(devUi.input.value.length,devUi.input.value.length);}
      else if(event.key==="Tab"){event.preventDefault();const candidates=devCandidates(devUi.input.value);if(candidates.length===1)devUi.input.value=devUi.input.value.trim().split(/\s+/).slice(0,-1).concat(candidates[0]).join(" ").replace(/ $/,"");}
    });
    devRenderPanel();
  }

  window.addEventListener("keydown",(event)=>{
    if(event.code==="F2"&&!event.repeat){
      if(defeatMotion)return;
      event.preventDefault();
      if(!devUi)return;
      if(titleScreenActive&&!activeLevel)void enterGame(Boolean(saveSlot.read()));
      else devEnableGame();
      setDevConsoleVisible(!devConsoleVisible);
    }
  });

  window.__copitoDev = {
    registries:devRegistries,
    candidates:devCandidates,
    execute:devRun,
    executeCommand:devExecute,
    overlay:devOverlay,
    state:()=>window.__copitoDebug?.state?.()||null,
  };
}

// The restart's auto-start flag is one-shot: regular reloads return to the
// title, and bookmarks cannot silently erase an existing save.
if(TUTORIAL_MODE){if(locked)navigateTutorial(false);else void enterTutorial();}
else if(FRESH_START){
  const url=new URL(window.location.href);
  url.searchParams.delete("freshGame");
  window.history?.replaceState(null,"",url.href);
  if(titleScreenActive&&!saveSlot.read())void enterGame(false);
}else if(DEV_START&&titleScreenActive)void enterGame(Boolean(saveSlot.read()));
