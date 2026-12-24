import {clipLaser} from "./laserEffects.js";

// Both ranged bot families keep a firing distance instead of rushing players.
export const RETREAT_START=88;
export const RETREAT_END=128;
export const RETREAT_SPEED=92;
export const SEEK_SPEED=76;
const centerX=a=>a.x+a.width/2;
const centerY=a=>a.y+a.height/2;
const feet=a=>a.y+a.height;
const overlap=(a,b)=>a.x<b.x+b.width-1e-7&&a.x+a.width>b.x+1e-7&&a.y<b.y+b.height-1e-7&&a.y+a.height>b.y+1e-7;

// One circle, shared by acquisition, tactical movement and weapon attacks.
// distanceX preserves a single unwrapped segment on the ring maps.
export function rangedCandidates(bot,actors,distanceX,range){
  return actors.map(actor=>{
    const dx=distanceX(centerX(actor),centerX(bot)),dy=centerY(actor)-centerY(bot);
    return {actor,dx,dy,distance:Math.hypot(dx,dy),y:centerY(actor)};
  }).filter(c=>c.distance<=range).sort((a,b)=>a.distance-b.distance);
}
const facing=(bot,dx)=>Math.abs(dx)>1?Math.sign(dx):bot.direction||1;
const defaultOrigin=bot=>({x:centerX(bot),y:centerY(bot)});
function clearShot(bot,target,surfaces,originFor){
  const origin=originFor(bot,facing(bot,target.dx));
  return !clipLaser(origin,{x:centerX(bot)+target.dx,y:target.y},surfaces).blocked;
}
function canWalk(bot,surfaces,dx){
  const from=centerX(bot),to=from+dx+Math.sign(dx)*bot.width/2;
  const lo=Math.min(from,to),hi=Math.max(from,to);
  // Check continuous support along the entire proposed segment (also works
  // across a ring seam), then sweep the body against every solid obstacle.
  // This is cheaper than stepping a virtual robot through the scene.
  const supports=surfaces.filter(c=>Math.abs(c.y-feet(bot))<=2&&c.x<=hi&&c.x+c.width>=lo).sort((a,b)=>a.x-b.x);
  let covered=lo;
  for(const c of supports){
    if(c.x>covered+1e-7)break;
    covered=Math.max(covered,c.x+c.width);
    if(covered>=hi)break;
  }
  if(covered<hi)return false;
  const sweep={...bot,x:bot.x+Math.min(0,dx),width:bot.width+Math.abs(dx)};
  return !surfaces.some(c=>c.kind!=="oneway"&&overlap(sweep,c));
}

export function rangedTactics(bot,actors,surfaces,distanceX,range,originFor=defaultOrigin,{seek=true}={}){
  const candidates=rangedCandidates(bot,actors,distanceX,range);
  if(!candidates.length)return null;
  const visible=candidates.find(c=>clearShot(bot,c,surfaces,originFor));
  const target=visible||candidates[0];
  const direction=facing(bot,target.dx),back=-direction;
  const retreat=target.distance<(bot.rangedRetreat?RETREAT_END:RETREAT_START);
  if(retreat&&canWalk(bot,surfaces,back*4))return {target:target.actor,direction,retreat:true,vx:back*RETREAT_SPEED};
  if(!visible&&seek){
    // Try to find an open firing angle nearby, without jumping off the floor
    // or walking through cover. Prefer moving away to a safer angle.
    for(const offset of [24,48,72,96,120]){
      for(const side of [back,direction]){
        const dx=offset*side;
        if(!canWalk(bot,surfaces,dx))continue;
        const position={...bot,x:bot.x+dx};
        const [next]=rangedCandidates(position,[target.actor],distanceX,range);
        if(next&&next.distance>=28&&clearShot(position,next,surfaces,originFor))
          return {target:target.actor,direction,retreat:false,seek:true,vx:side*SEEK_SPEED};
      }
    }
  }
  return {target:target.actor,direction,retreat:false,vx:0};
}
