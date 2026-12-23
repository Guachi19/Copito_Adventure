import fs from "node:fs";
import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";

const root=process.argv[2] || process.cwd();
const elems=new Map(), events=new Map(), no=()=>{};
const ctx=new Proxy({measureText:()=>({width:100}),createLinearGradient:()=>({addColorStop:no})},{get:(o,k)=>o[k]??no});
function el(id){
  if(!elems.has(id)) elems.set(id,{hidden:true,width:960,height:540,events:{},style:{},classList:{add:no,remove:no,toggle:no},addEventListener(k,f){this.events[k]=f},getContext:()=>ctx,focus:no});
  return elems.get(id);
}
globalThis.document={querySelector:el,querySelectorAll:()=>[],addEventListener:no};
globalThis.window=globalThis;window.addEventListener=(name,fn)=>events.set(name,fn);window.setInterval=no;
globalThis.location={search:"?unlock=1&debugLevel=1",href:"http://localhost/index.html"};
const mem=new Map();globalThis.localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)};
globalThis.Image=class {complete=true;naturalWidth=80;naturalHeight=56;async decode(){}};
globalThis.fetch=async path=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(root+"/"+path,"utf8"))});
globalThis.requestAnimationFrame=no;
const game=pathToFileURL(root+"/src/game.js").href;
await import(game);
el("#new-game-button").events.click();
await window.__copitoDebug.waitLevel();
const advance=()=>el("#dialogue-button").events.click();
const dialogue=(name,text,portrait)=>{
  assert(!el("#dialogue-box").hidden);
  assert.equal(el("#dialogue-name").textContent,name);
  assert.equal(el("#dialogue-text").textContent,text);
  assert.match(el("#dialogue-portrait").src,new RegExp(portrait+"$"));
  assert(fs.existsSync(root+"/"+el("#dialogue-portrait").src));
};
const d=()=>window.__copitoDebug, state=()=>d().state(), frame=(...keys)=>d().frame(keys);
const saved=()=>JSON.parse([...mem.values()][0]);
const tutorial=()=>!el("#agora-controls").hidden;
dialogue("COPITO","Ñaaaaaam, acabo de despertar, Tengo algo de... Y mi Xamantha!?","copito_worried.png");
assert(state().paused && !tutorial());
const pausedX=state().player.x;
frame("KeyD","KeyJ");assert.equal(state().player.x,pausedX);assert.equal(state().player.attackTimer,0);
el("#pause-button").events.click();assert(!el("#dialogue-box").hidden);
advance();
dialogue("COPITO","Ay noooo tengo que encontrarla, dónde está que le ocurrió, seguramente Julián sabe dónde está ella","copito_neutral.png");
advance();assert(el("#dialogue-box").hidden && !state().paused && tutorial());
assert(saved().progression.story_agora_intro);

const husky=state().enemies.find(e=>e.id==="enemy_1");
d().pos(husky.x-200,husky.y+husky.height);frame();assert(el("#dialogue-box").hidden);
d().pos(husky.x-100,husky.y+husky.height);frame();
dialogue("COPITO","Grrrrrr un Husky","copito_angry.png");
assert(state().paused && saved().progression.story_agora_husky_encounter);
events.get("keydown")({code:"KeyJ",repeat:false,preventDefault:no});assert(el("#dialogue-box").hidden);
frame();assert(el("#dialogue-box").hidden,"encounter must not repeat");
for(let i=0;i<3;i++)d().hitEnemy("enemy_1");
dialogue("COPITO","Seguramente ustedes tienen a mi Xamantha","copito_angry.png");
assert(saved().progression.story_agora_husky_defeated);
advance();assert(!state().paused);
d().go("cp_dash");frame();assert(state().progression.hasDash && tutorial());
d().go("cp_suga");frame();
dialogue("SUGA","Ñam, mi dueño se preocupa demasiado por ti, déjame ayudarte mientras tanto","gata_portrait.png");
assert(state().progression.suga);advance();frame();assert(el("#dialogue-box").hidden && tutorial());

d().go("julian");frame();
dialogue("JULIÁN","Hola Copito, no, yo venía acá creyendo que estabas con Xamantha","julian_excited.png");
assert(state().progression.backpack && state().progression.world_map);
advance();
dialogue("JULIÁN","pero la verdad, he visto muchos Alcidesbot rondando por ahí, tal vez tiene relación, ve al bloque 21 y busca a Alcides, tengo tu mochila, ten querido","julian_worried.png");
advance();frame();assert(!tutorial(),"tutorial must be hidden on the second floor");
assert(el("#dialogue-box").hidden && !state().paused);
d().go("food");frame();d().go("cp_roof");frame();assert(!tutorial(),"tutorial must be hidden on the third floor");

await import(game+"?reload=1");
el("#continue-game-button").events.click();
await d().waitLevel();
assert(el("#dialogue-box").hidden && !state().paused && !tutorial());
assert(state().progression.story_agora_intro && state().progression.story_agora_husky_encounter && state().progression.story_agora_husky_defeated);
d().go("cp_suga");frame();assert(el("#dialogue-box").hidden && tutorial());
d().go("julian");frame();assert(el("#dialogue-box").hidden && !tutorial());
d().go("exit_21");frame("KeyE");await d().waitLevel();d().sync();
assert.equal(state().area,"bloque_21");assert(!tutorial(),"tutorial must never appear outside Ágora");

el("#new-game-button").events.click();await d().waitLevel();
dialogue("COPITO","Ñaaaaaam, acabo de despertar, Tengo algo de... Y mi Xamantha!?","copito_worried.png");
assert(!state().progression.story_agora_husky_encounter && !state().progression.story_agora_husky_defeated);
console.log("Ágora: all five story scenes, expression changes, input pause, one-time flags, floor-only tutorial, saved reload, level transition and new-game reset OK");
