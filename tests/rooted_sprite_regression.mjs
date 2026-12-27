import assert from "node:assert/strict";
import {preloadRootedSprites,drawRootedSprite} from "../src/entities/rootedSprite.js";
import {markImpact} from "../src/combat/impact.js";

let created=0,decoded=0,preloadRects=0;
function context(preparing=false){
  const stack=[];
  return {filter:"none",images:[],rects:0,transforms:[],
    save(){stack.push(this.filter);},restore(){this.filter=stack.pop();},
    translate(...args){this.transforms.push(args);},scale(){},rotate(){},
    fillRect(){this.rects++;if(preparing)preloadRects++;},
    drawImage(img,...args){this.images.push({img,args,filter:this.filter});}};
}
globalThis.document={createElement(tag){
  assert.equal(tag,"canvas");created++;
  const ctx=context(true);return {width:0,height:0,ctx,getContext:()=>ctx};
}};
const image=(w,h)=>({complete:true,naturalWidth:w,naturalHeight:h,async decode(){decoded++;}});
const sources=[
  {id:"copito",hurtImage:image(192,80),idleImage:image(80,56),backpack:image(32,32)},
  {id:"misty",hurtImage:image(96,80),idleImage:image(96,80)},
  ...["misky","algodon"].map(id=>({id,hurtImage:image(56,40),idleImage:image(56,40)}))
];
const live=context();
const a={x:50,y:100,width:20.8,height:25.6,grounded:true,vx:220,facing:-1,rootTrap:{age:0,side:1,reeling:true}};
// Early/fallback render must not allocate surfaces or run vine pixel loops.
drawRootedSprite(live,a,"copito",sources[0].hurtImage,sources[0].idleImage);
assert.equal(created,0);assert(live.rects<=4);
await preloadRootedSprites(sources);
assert.equal(decoded,9);
assert.equal(created,60);
assert(preloadRects>10000);
const start=preloadRects;
for(const config of sources){
  for(const pack of config.backpack?[null,config.backpack]:[null]){
    const normal=new Set(),red=new Set();
    for(let beat=0;beat<6;beat++){
      const actor={...a,rootTrap:{...a.rootTrap,age:(beat+.25)/10}};
      const paint=()=>{const c=context();c.filter="brightness(1)";drawRootedSprite(c,actor,config.id,config.hurtImage,config.idleImage,pack);
        assert.equal(c.rects,actor.rootTrap.reeling?2:0);assert.equal(c.images.length,1);assert.equal(c.images[0].filter,"none");
        assert.equal(c.filter,"brightness(1)");assert.deepEqual(c.images[0].args,[-8,-8]);return c.images[0].img;};
      const n=paint();normal.add(n);assert.equal(paint(),n);
      markImpact(actor,1);const r=paint();red.add(r);assert.notEqual(r,n);
      assert.equal(r.ctx.images[0].img,n);assert.notEqual(r.ctx.images[0].filter,"none");
      actor.rootTrap.reeling=false;actor.rootTrap.age=(beat+.25)/6;
      assert.equal(paint(),r);
    }
    assert.equal(normal.size,6);assert.equal(red.size,6);
  }
}
assert.equal(created,60);assert.equal(preloadRects,start);
// A failed asset decode must not reject the load or trigger costly live baking.
const fallback={id:"misty",hurtImage:{complete:false,decode:async()=>{throw Error("broken");}},idleImage:image(96,80)};
await preloadRootedSprites([fallback]);
const f=context();drawRootedSprite(f,a,"misty",fallback.hurtImage,fallback.idleImage);
assert.equal(f.images.length,1);assert.equal(f.rects,2);
console.log("Rooted sprite: 30 poses and 30 red variants preloaded; one image and at most two dust rectangles per frame, reused for every pet.");
