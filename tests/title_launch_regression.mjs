import assert from "node:assert/strict";
import fs from "node:fs";
import {pathToFileURL} from "node:url";
const root=process.argv[2]||process.cwd(),no=()=>{};
const elems=new Map(),handlers={};
const ctx=new Proxy({measureText:()=>({width:100}),createLinearGradient:()=>({addColorStop:no})},{get:(o,k)=>o[k]??no});
function el(id){if(!elems.has(id))elems.set(id,{hidden:true,width:960,height:540,events:{},style:{},classList:{add:no,remove:no,toggle:no},addEventListener(k,f){this.events[k]=f},getContext:()=>ctx,focus:no});return elems.get(id);}
globalThis.document={querySelector:el,querySelectorAll:()=>[],addEventListener:no};
globalThis.window=globalThis;window.addEventListener=(key,fn)=>(handlers[key]??=[]).push(fn);window.setInterval=no;
const realNow=Date.now;
Date.now=()=>new Date(2026,11,23,12).getTime();
let target=null;globalThis.location={search:"",href:"http://localhost/index.html",replace(url){target=url;}};
const NORMAL="copito-adventure-save-v1",DEV="copito-adventure-dev-save-v1",original=JSON.stringify({money:987,area:"agora",progression:{}});
const mem=new Map([[NORMAL,original]]);
globalThis.localStorage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v),removeItem:k=>mem.delete(k)};
globalThis.Image=class{complete=true;naturalWidth=80;naturalHeight=56;async decode(){}};
globalThis.fetch=async file=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(root+"/"+file,"utf8"))});
globalThis.requestAnimationFrame=no;
const game=pathToFileURL(root+"/src/game.js").href;
try{
  await import(game+"?normal");
  assert.equal(el("#unlock-screen").hidden,false);assert(el("#title-screen").inert);
  assert.match(el("#title-reunion").innerHTML,/reunion_family\.webp/);
  assert(!el("#title-reunion").innerHTML.includes("nachito"));
  el("#new-game-button").events.click();assert.equal(mem.get(NORMAL),original);
  el("#title-reset-button").events.click();assert.equal(mem.get(NORMAL),original);
  let prevented=false;for(const h of handlers.keydown)h({code:"F2",repeat:false,preventDefault(){prevented=true;}});
  assert(prevented&&target);const url=new URL(target);
  assert.equal(url.searchParams.get("dev"),"1");assert.equal(url.searchParams.get("devStart"),"1");
  assert.equal(mem.get(NORMAL),original);
  // Reload consequence: the developer key is selected before reading any save.
  globalThis.location={href:target,search:url.search};handlers.keydown=[];
  await import(game+"?direct-dev");
  for(let i=0;i<100&&!mem.has(DEV);i++)await new Promise(resolve=>setImmediate(resolve));
  assert.equal(el("#unlock-screen").hidden,true);
  assert.equal(el("#title-screen").hidden,true);
  assert.equal(mem.get(NORMAL),original);
  assert(mem.has(DEV));assert.equal(JSON.parse(mem.get(DEV)).money,0);
  assert.equal(el("#dialogue-name").textContent,"XAMANTHA","regular opening still plays");
  assert(window.__copitoDev);
  console.log("Date gate: F2 navigation, normal save untouched, developer game auto-start, illustrated title OK");
}finally{Date.now=realNow;}
