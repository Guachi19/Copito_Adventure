import fs from "node:fs";
import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";

const root=process.argv[2]||process.cwd();
const elems=new Map();
const no=()=>{};
const ctx=new Proxy({measureText:()=>({width:100}),createLinearGradient:()=>({addColorStop:no})},{get:(object,key)=>object[key]??no});
function elem(id){
  if(!elems.has(id))elems.set(id,{hidden:true,width:960,height:540,events:{},style:{},classList:{add:no,remove:no,toggle:no},addEventListener(key,handler){this.events[key]=handler},getContext:()=>ctx,focus:no});
  return elems.get(id);
}
globalThis.document={querySelector:elem,querySelectorAll:()=>[],addEventListener:no};
globalThis.window=globalThis;
window.addEventListener=no;
window.setInterval=no;
globalThis.location={search:"?unlock=1&dev=1",href:"http://localhost/index.html"};
const mem=new Map();
globalThis.localStorage={getItem:key=>mem.get(key)||null,setItem:(key,value)=>mem.set(key,value),removeItem:key=>mem.delete(key)};
globalThis.Image=class{complete=true;naturalWidth=80;naturalHeight=56;async decode(){}};
globalThis.fetch=async file=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(root+"/"+file,"utf8"))});
globalThis.requestAnimationFrame=no;

await import(pathToFileURL(root+"/src/game.js").href);
assert(window.__copitoDev,"El modo desarrollador debe exponerse solo con dev=1");

assert.equal(await window.__copitoDev.executeCommand("unlock all"),"Desbloqueado: todo");
assert.equal(mem.has("copito-adventure-save-v1"),false,"Debe haber una partida normal independiente");
assert(mem.has("copito-adventure-dev-save-v1"),"Debió guardarse la partida de prueba");

assert.equal(window.__copitoDev.executeCommand("invincible on"),"Invulnerabilidad activada");
assert.equal(window.__copitoDev.executeCommand("speed 360"),"Velocidad: 360 px/s");
assert.equal(window.__copitoDev.executeCommand("heal"),"Vida recuperada");
assert.match(await window.__copitoDev.executeCommand("help"),/checkpoint list\|load\|reset/);
await window.__copitoDev.executeCommand("map agora");
assert.equal(window.__copitoDev.executeCommand("debug coords on"),"Debug coords: on");
assert.equal(window.__copitoDev.executeCommand("debug hitboxes on"),"Debug hitboxes: on");

console.log("Dev console: save aislado, ayuda, invulnerabilidad, velocidad y debug OK");
