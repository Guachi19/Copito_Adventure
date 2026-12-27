import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const no=()=>{},ctx=new Proxy({measureText:()=>({width:100}),createLinearGradient:()=>({addColorStop:no})},{get:(o,k)=>o[k]??no});
function node(){return {hidden:true,width:960,height:540,children:[],events:{},style:{setProperty:no},classList:{add:no,remove:no,toggle:no},appendChild(el){this.children.push(el);return el;},replaceChildren(){this.children=[];},addEventListener(k,f){this.events[k]=f;},removeEventListener:no,getContext:()=>ctx,querySelector:el,focus:no,blur:no,setAttribute:no,removeAttribute:no};}
const elems=new Map();function el(id){if(!elems.has(id))elems.set(id,node());return elems.get(id);}
globalThis.document={querySelector:el,querySelectorAll:()=>[],addEventListener:no,createElement:node};
globalThis.window=globalThis;window.addEventListener=no;window.setInterval=no;
globalThis.location={search:"?unlock=1&debugLevel=1",href:"http://localhost/index.html"};
const db=new Map(),KEY="copito-adventure-save-v1";
globalThis.localStorage={getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)};
globalThis.Image=class {complete=true;naturalWidth=80;naturalHeight=56;async decode(){}};
globalThis.fetch=async input=>{const f=path.resolve(String(input));return {ok:fs.existsSync(f),json:async()=>JSON.parse(fs.readFileSync(f,"utf8"))};};
globalThis.requestAnimationFrame=no;globalThis.cancelAnimationFrame=no;
const drawings=[];
ctx.drawImage=(im,...args)=>{if(im?.src)drawings.push([im.src,...args]);};
globalThis.Image=class {
  complete=true;
  set src(url){
    this.url=url;
    const path=String(url).split("/").at(-1);
    if(path==="copito_idle.png"){this.naturalWidth=80;this.naturalHeight=56;}
    else if(path.startsWith("copito_")){this.naturalWidth=96*(path.includes("walk")?4:/jump|fall/.test(path)?2:3);this.naturalHeight=80;}
    else{this.naturalWidth=96;this.naturalHeight=80;}
  }
  get src(){return this.url;}
  async decode(){}
};
await import("../src/game.js");
const d=window.__copitoDebug,state=()=>d.state(),click=id=>el("#"+id).events.click();
click("new-game-button");await d.waitLevel();await new Promise(r=>setImmediate(r));
const box=el("#dialogue-box"),portrait=el("#dialogue-portrait"),memory=el("#dialogue-memory"),button=el("#dialogue-button");
const start=state().player,frames=(n,keys=[])=>{for(let i=0;i<n;i++)d.frame(keys);};
const renderCopito=()=>{drawings.length=0;d.render();assert(drawings.some(([url])=>/\/sprites\/copito_(idle|walk)\.png$/.test(url)),"the original gameplay sprite is rendered");};
assert.equal(el("#dialogue-name").textContent,"XAMANTHA");
assert.equal(box.hidden,false);assert.equal(state().paused,true);
assert.equal(el("#dialogue-vignette").hidden,false);
renderCopito();
click("dialogue-button");await new Promise(r=>setImmediate(r));
assert.equal(el("#dialogue-name").textContent,"COPITO");
assert.match(portrait.src,/copito_worried\.webp$/);
assert.equal(portrait.style.visibility,"visible");
assert.equal(memory.hidden,false);assert.match(memory.innerHTML,/xamantha_portrait\.webp/);
assert(el("#dialogue-vignette").hidden);
frames(120,["KeyD","KeyJ"]);renderCopito();
assert.equal(state().player.x,start.x,"talking doesn't move or attack");
assert.equal(state().player.y,start.y);
assert((start.y+start.height-state().camera.y)*1.65<540*.34,"the pet is framed above the dialogue");
click("dialogue-button");await new Promise(r=>setImmediate(r));
assert.match(portrait.src,/copito_neutral\.webp$/);assert(memory.hidden);assert.equal(memory.innerHTML,"");
renderCopito();
click("dialogue-button");
assert(box.hidden);assert.equal(state().paused,false);assert.equal(state().motion,null);assert.equal(state().defeat,null);
assert.equal(state().player.health,start.health);assert.equal(state().player.x,start.x);
assert(state().progression.story_farewell&&state().progression.story_agora_intro);
renderCopito();
frames(120);renderCopito();
frames(30,["KeyD"]);assert(state().player.x>start.x);renderCopito();
const html=fs.readFileSync("index.html","utf8"),css=fs.readFileSync("src/ui/dialogue.css","utf8");
assert(/class="dialogue-portrait">\s*<img[^>]+>\s*<div id="dialogue-memory"/.test(html),"remembered character is anchored to portrait");
assert(css.includes("#dialogue-box[hidden]"));assert(css.includes("grid-area:1 / 1"));assert(css.includes("grid-area:1 / 2"));
console.log("New game: farewell, Copito's two lines, visible pet above panel, anchored memory, close, animation and movement OK.");
