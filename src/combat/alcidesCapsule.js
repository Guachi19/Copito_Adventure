import animation from "../data/alcidesAnimations.json" with {type:"json"};
import {enemyHealth} from "./enemyHealth.js";
import {enemyCoinReward} from "./enemyLoot.js?v=1";
export const CAPSULE_KIND="alcides_capsule";
export const CAPSULE=animation.capsule;
export function createCapsule(s){
  return {id:"b19_summon_"+s.index,kind:CAPSULE_KIND,robotKind:s.kind,summoned:true,alive:true,health:1,width:20,height:18,
    x:s.from.x-10,y:s.from.y-18,vx:0,vy:0,direction:s.to.x<s.from.x?-1:1,mode:"thrown",hurtTimer:0,turnTimer:0,knockback:0,reward:0,respawnSeconds:0,
    patrolMin:s.to.x-48,patrolMax:s.to.x+48,summonFlight:{from:s.from,to:s.to,time:0,duration:CAPSULE.flight}};
}
export function advanceCapsule(e,dt){
  if(!e.alive||e.kind!==CAPSULE_KIND)return;
  if(e.summonFlight){
    const s=e.summonFlight;s.time=Math.min(s.duration,s.time+dt);
    const k=s.time/s.duration;
    e.x=s.from.x+(s.to.x-s.from.x)*k-e.width/2;
    e.y=s.from.y+(s.to.y-s.from.y)*k-Math.sin(k*Math.PI)*76-e.height;
    if(k>=1){e.summonFlight=null;e.mode="assembly";e.assemblyTimer=CAPSULE.assembly;}
    return;
  }
  e.assemblyTimer=Math.max(0,e.assemblyTimer-dt);
  if(e.assemblyTimer===0){
    const x=e.x+e.width/2-12,y=e.y+e.height-26;
    Object.assign(e,{kind:e.robotKind,health:enemyHealth(e.robotKind),reward:enemyCoinReward(e.robotKind),width:24,height:26,x,y,spawnX:x,spawnY:y,mode:"patrol",grounded:true,vx:0,vy:0});
  }
}
export function destroyCapsule(e){
  if(e.kind!==CAPSULE_KIND||!e.alive)return false;
  Object.assign(e,{alive:false,health:0,summonFlight:null,assemblyTimer:0,mode:"destroyed"});
  return true;
}
export function capsuleFrame(e){
  if(e.summonFlight)return Math.floor(e.summonFlight.time*12)%2;
  return Math.min(4,2+Math.floor((1-e.assemblyTimer/CAPSULE.assembly)*3));
}
export function drawCapsule(ctx,image,frame,x,feet){
  const size=CAPSULE.frameSize,w=36,h=36;
  if(image?.complete&&image.naturalWidth===size*CAPSULE.frameCount&&image.naturalHeight===size){
    ctx.drawImage(image,frame*size,0,size,size,x-w/2,feet-h,w,h);
  }else{
    ctx.fillStyle="#263d49";ctx.fillRect(x-10,feet-18,20,18);
    ctx.fillStyle="#e4bb54";ctx.fillRect(x-8,feet-15,6,12);
    ctx.fillStyle="#4df4d0";ctx.fillRect(x-2,feet-15,8,12);
  }
}
