import fs from "node:fs";
import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";
const root=process.argv[2]||process.cwd();
const {loadTiledMap}=await import(pathToFileURL(root+"/src/world/tiledLoader.js"));
const {campusArtPlan,drawCampusArt}=await import(pathToFileURL(root+"/src/world/campusArt.js"));
globalThis.fetch=async path=>({ok:true,json:async()=>JSON.parse(fs.readFileSync(root+"/"+path,"utf8"))});
const atlasFile=fs.readFileSync(root+"/src/assets/maps/campus_art.webp");
assert.equal(atlasFile.toString("ascii",0,4),"RIFF");
assert.equal(atlasFile.toString("ascii",8,12),"WEBP");
const image={complete:true,naturalWidth:2170,naturalHeight:725};
const calls=[];let rectangles=0;
const ctx=new Proxy({fillRect:()=>rectangles++,createLinearGradient:()=>({addColorStop(){}}),drawImage:(...args)=>calls.push(args)},{get:(o,k)=>o[k]??(()=>{})});
const expected={
  agora:["arena","corridor"],bloque_21:["workshop","computers","electronics","cafe","corridor"],
  bloque_20:["corridor","cafe","library"],bloque_14:["arena","library","electronics","workshop","corridor"],
  bloque_16:["biochem","electronics","library","corridor"],coliseo:["sports"],intercampus:["corridor"]
};
for(const area of Object.keys(expected)){
  const level=await loadTiledMap("src/assets/maps/"+area+"/"+area+".tmj");
  const before=JSON.stringify([level.solid,level.oneway,level.objects,level.tileLayers]);
  const plan=campusArtPlan(level,area);
  assert.equal(campusArtPlan(level,area),plan,"stable per-level cached plan");
  const styles=new Set(plan.panels.map(p=>p.art));
  for(const style of expected[area])assert(styles.has(style),area+": "+style);
  for(const p of plan.panels){
    assert(p.x>=0&&p.x+p.w<=level.width&&p.w>0&&p.feet>0&&p.feet<=level.height);
    assert(Number.isFinite(p.y)&&p.label&&p.room);
  }
  for(const o of [...(level.objects.spawn||[]),...(level.objects.checkpoint||[])]){
    calls.length=0;rectangles=0;
    const camera={x:Math.max(0,Math.min(level.width-582,o.x-244)),y:Math.max(0,Math.min(level.height-327,o.y-206))};
    assert(drawCampusArt(ctx,image,level,area,camera,582,327));
    assert(area==="bloque_16"?rectangles>100:calls.length>10,area+": artwork visible at "+o.id);
    assert(calls.every(a=>a[1]>=0&&a[2]>=0&&a[1]+a[3]<=2170&&a[2]+a[4]<=725),area+": valid atlas crop");
  }
  assert.equal(JSON.stringify([level.solid,level.oneway,level.objects,level.tileLayers]),before,"no collision or progression mutation");
  assert(!drawCampusArt(ctx,{complete:false},level,area,{x:0,y:0},582,327),"legacy tile fallback");
  console.log(area+": "+plan.panels.length+" decorative bays; all checkpoints and geometry unchanged");
}
console.log("Campus artwork, atlas bounds, cache, fallback and gameplay-layer isolation OK");
