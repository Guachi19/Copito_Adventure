import assert from "node:assert/strict";
import {drawRest,packDrop} from "../src/postgame/rest.js";
import {drawPet,restTimer,playOffset} from "../src/postgame/moments.js";

const sources=new Set(),frames=[];
const ctx=new Proxy({drawImage(img){sources.add(img);}}, {get:(obj,k)=>obj[k]??(()=>{})});
globalThis.document={createElement(tag){
  assert.equal(tag,"canvas");
  return {getContext:()=>ctx};
}};
const display={drawImage(...args){frames.push(args);}};
for(const [id,w,h,columns,time] of [["copito",80,56,1,16.4],["misty",96,80,1,16.04],["suga",96,80,4,16.03]]){
  sources.clear();
  const sprite={complete:true,naturalWidth:w*columns,naturalHeight:h};
  const paint=t=>drawRest(display,id,sprite,t,-w/2,-h,w,h);
  assert.equal(paint(14.99),false);
  assert.equal(paint(15),false);
  assert(paint(time));
  assert.deepEqual([...sources],[sprite],id+" uses only its gameplay image");
  const [surface,x,y,width,height]=frames.at(-1);
  assert.equal(x+width/2,0);
  assert.equal(y+height/2,-h/2);
  assert.equal(width,surface.width);
  assert.equal(height,surface.height);
  paint(time);assert.equal(frames.at(-1)[0],surface);
}
assert.equal(packDrop(15,56),0);
assert.equal(packDrop(17,56),10);
const a={x:100,y:200,width:14.4,height:15.36,grounded:true,vx:0};
restTimer(a,15.2);
const b={...a};
assert(playOffset(a,b,true).x<0);
assert(playOffset(b,a,false).x>0);
assert(playOffset(a,b,true).y<0);
assert.equal(playOffset(a,null,true).x,0);
let draws=0;
drawPet(ctx,a,()=>draws++);
assert.equal(draws,1);
assert.deepEqual(a,b);
for(const action of [{vx:1},{strike:{}},{rootTrap:{}},{grounded:false},{dashTimer:.3},{hurtTimer:.2},{circuitWork:.1}]){
  const moving={...a,...action};
  restTimer(moving,.01);
  assert.equal(moving.rest,0);
  assert.deepEqual(playOffset(moving,b,true),{x:0,y:0});
}
console.log("Native pet frames, scale, backpack, paired mice and rest cancellation OK.");
