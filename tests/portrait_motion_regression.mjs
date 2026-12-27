import assert from "node:assert/strict";
import {createPortraitPresenter} from "../src/ui/dialoguePortraits.js";
import {animateGroup} from "../src/ui/portraitMotion.js?v=2";
import {speechFrames} from "../src/data/portraitSpeech.js";

let serial=0,paints=[],clears=[],clock=0;
const frames=new Map();
globalThis.performance={now:()=>clock};
globalThis.requestAnimationFrame=cb=>{frames.set(++serial,cb);return serial;};
globalThis.cancelAnimationFrame=id=>frames.delete(id);
let atlasLoads=0;
globalThis.Image=class{constructor(){atlasLoads++;}async decode(){}};
const ctx={drawImage(...args){paints.push(args);},clearRect(...args){clears.push(args);}};
const layer={getContext:()=>ctx,hidden:true};
const host={querySelector:()=>layer,animate(){}};
const image={style:{},naturalWidth:512,naturalHeight:640,parentElement:host,decode:async()=>{}};
const presenter=createPortraitPresenter(image,{classList:{remove(){},add(){}}});
const settle=()=>new Promise(resolve=>setImmediate(resolve));
const next=(delta=90)=>{clock+=delta;const [[id,fn]]=frames;frames.delete(id);fn(clock);};
const root="./src/assets/portraits/";
presenter.show(root+"xamantha_portrait.png","Xamantha","A");
await settle();assert(!layer.hidden);assert.equal(frames.size,1);
assert.equal(paints.at(-1).length,9,"a drawn speech sprite, not a deformed mouth");
assert.deepEqual(paints.at(-1).slice(1,5),speechFrames.xamantha_portrait.source);
assert.deepEqual(paints.at(-1).slice(5),speechFrames.xamantha_portrait.target);
assert.deepEqual(clears.at(-1),speechFrames.xamantha_portrait.target);
next();assert.deepEqual(paints.at(-1),[image,0,0],"closed pose");next();assert.equal(frames.size,0);
presenter.show(root+"xamantha_portrait.png","Xamantha","A");
assert.equal(frames.size,1,"same portrait resumes speaking");
assert.equal(paints.at(-1).length,9);
presenter.show(root+"copito_happy.png","Copito","Guau");
presenter.clear();await settle();assert(layer.hidden);assert.equal(frames.size,0);
// A generated expression is allowed to close its originally open mouth.
image.naturalWidth=498;image.naturalHeight=640;image.src=root+"optimized/xamantha_lab_happy.webp";image.alt="Xamantha";
const stop=animateGroup({querySelectorAll:()=>[image]},{name:"XAMANTHA",lines:["A"]});
await settle();assert(!layer.hidden);assert.deepEqual(paints.at(-1),[image,0,0]);
next();assert.equal(paints.at(-1).length,9);stop();assert(layer.hidden);assert.equal(frames.size,0);
assert.equal(atlasLoads,1,"one atlas decode");
presenter.show(root+"coliseo/husky_risa.png","Husky","Hola");
await settle();assert(layer.hidden,"unsupported art stays intact, with CSS breathing only");
globalThis.matchMedia=()=>({matches:true});
presenter.show(root+"xamantha_lab_happy.png","Xamantha","¡Hola!");
await settle();assert(layer.hidden);assert.equal(image.style.visibility,"visible");assert.equal(frames.size,0);
assert.equal(Object.keys(speechFrames).length,26);
for(const frame of Object.values(speechFrames)){
  assert.deepEqual(frame.source.slice(2),frame.target.slice(2),"unaltered patch size");
  assert(frame.target[0]+frame.target[2]<=frame.size[0]);assert(frame.target[1]+frame.target[3]<=frame.size[1]);
}
console.log("26 designed speech poses, closed/open states, reuse, pause, stale/unsupported portraits and reduced motion OK");
