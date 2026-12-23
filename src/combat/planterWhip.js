import {clipLaser} from "./laserEffects.js";
import {LASER_BOT_RANGE} from "./alcidesbotLaser.js";

export const PLANTER_KIND="alcidesbot_planter";
export const WHIP_RANGE=LASER_BOT_RANGE;
export const WHIP_DURATION=4;
export const WHIP_EXTENSION=2.35;
export const WHIP_COOLDOWN=1.6;
export const WHIP_RADIUS=4;
const center=a=>({x:a.x+a.width/2,y:a.y+a.height/2});
const clamp=(n)=>Math.max(0,Math.min(1,n));

export function whipOrigin(bot){
  return {x:center(bot).x+bot.direction*bot.width*.24,y:bot.y+bot.height*.48};
}
export function cancelWhip(bot){
  bot.whipAttack=null;bot.whipCooldown=WHIP_COOLDOWN;
}
export function startWhip(bot,actors,surfaces,dx){
  if(bot.whipAttack||bot.whipCooldown>0||bot.hurtTimer>0)return false;
  const p=center(bot);
  const targets=actors.map(a=>({a,x:dx(center(a).x,p.x)}))
    .filter(({a,x})=>Math.abs(x)>=28&&Math.abs(x)<=WHIP_RANGE&&Math.abs(a.y+a.height-bot.y-bot.height)<=36)
    .sort((a,b)=>Math.abs(a.x)-Math.abs(b.x));
  for(const {a,x} of targets){
    const direction=Math.sign(x)||1;
    const origin=whipOrigin({...bot,direction});
    const aim={x:p.x+x,y:center(a).y};
    if(clipLaser(origin,aim,surfaces).blocked)continue;
    bot.direction=direction;
    bot.whipAttack={origin,aim,time:0,target:{...origin},hitIds:[]};
    return true;
  }
  return false;
}
export function whipFraction(time){
  return time<=WHIP_EXTENSION?clamp(time/WHIP_EXTENSION):clamp((WHIP_DURATION-time)/(WHIP_DURATION-WHIP_EXTENSION));
}
export function whipFrame(attack){
  if(!attack)return null;
  return attack.time<.55?0:attack.time<1.35?1:attack.time<WHIP_EXTENSION?2:3;
}
export function stepWhip(bot,dt,actors,surfaces,dx,parry=null){
  const w=bot.whipAttack;if(!w)return [];
  const origin=whipOrigin(bot);
  if(Math.hypot(dx(origin.x,w.origin.x),origin.y-w.origin.y)>3){cancelWhip(bot);return [];}
  const old=w.time;w.time=Math.min(WHIP_DURATION,w.time+dt);
  const k=whipFraction(w.time);
  const point=f=>({x:w.origin.x+(w.aim.x-w.origin.x)*f,y:w.origin.y+(w.aim.y-w.origin.y)*f});
  w.target=clipLaser(w.origin,point(k),surfaces);
  // Sweep the maximum extension reached during this tick; do not skip a hit on a long frame.
  const max=old<=WHIP_EXTENSION&&w.time>=WHIP_EXTENSION?1:Math.max(k,whipFraction(old));
  const swept=clipLaser(w.origin,point(max),surfaces);
  if(max>0&&parry?.({...w,target:swept})){cancelWhip(bot);return [];}
  const hits=[];
  if(max>0)for(const actor of actors){
    if(w.hitIds.includes(actor.id))continue;
    const x=w.origin.x+dx(center(actor).x,w.origin.x)-actor.width/2;
    const rect={x:x-WHIP_RADIUS,y:actor.y-WHIP_RADIUS,width:actor.width+WHIP_RADIUS*2,height:actor.height+WHIP_RADIUS*2};
    if(!clipLaser(w.origin,swept,[rect]).blocked)continue;
    if(clipLaser(w.origin,{x:x+actor.width/2,y:center(actor).y},surfaces).blocked)continue;
    w.hitIds.push(actor.id);hits.push(actor.id);
  }
  if(w.time>=WHIP_DURATION)cancelWhip(bot);
  return hits;
}

export function drawWhip(ctx,w){
  const {origin:o,target:t}=w;
  const dx=t.x-o.x,dy=t.y-o.y,len=Math.hypot(dx,dy);
  if(len<1)return;
  ctx.save();ctx.lineJoin="round";ctx.lineCap="round";
  // The faint dotted guide is a warning, not a hitbox.
  ctx.strokeStyle="#a8d28c";ctx.globalAlpha=.45;ctx.lineWidth=1;
  ctx.setLineDash?.([4,5]);ctx.beginPath();ctx.moveTo(o.x,o.y);ctx.lineTo(w.aim.x,w.aim.y);ctx.stroke();ctx.setLineDash?.([]);
  ctx.globalAlpha=1;
  const n=Math.max(2,Math.ceil(len/9)),points=[];
  for(let i=0;i<=n;i++){const f=i/n,offset=i===0||i===n?0:Math.sin(i*2+w.time*6)*1.4;points.push({x:o.x+dx*f-dy/len*offset,y:o.y+dy*f+dx/len*offset});}
  const path=()=>{ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));};
  ctx.strokeStyle="#3a3624";ctx.lineWidth=8;path();ctx.stroke();
  ctx.strokeStyle="#825f34";ctx.lineWidth=5;path();ctx.stroke();
  ctx.strokeStyle="#b5d264";ctx.lineWidth=2;path();ctx.stroke();
  ctx.fillStyle="#d5e88b";
  for(let i=1;i<points.length-1;i+=2){const p=points[i],s=i%4===1?1:-1;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-dy/len*4*s-dx/len*4,p.y+dx/len*4*s-dy/len*4);ctx.lineTo(p.x+dx/len*3,p.y+dy/len*3);ctx.closePath();ctx.fill();}
  ctx.strokeStyle="#e1e7a1";ctx.lineWidth=2;ctx.beginPath();ctx.arc(t.x,t.y,4,0,Math.PI*2);ctx.stroke();ctx.restore();
}
