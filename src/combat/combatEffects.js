import {attackContact,PARRY_RADIUS} from "./parry.js";
import {clipLaser} from "./laserEffects.js";

export const PEBBLE_RANGE=150;
export const PEBBLE_SPEED=420;
export const THROW_WINDUP=.11;
export const MELEE_DURATION=.24;
export function meleeHitbox(actor,mouse){
  return {
    x:actor.facing>0?actor.x+(mouse?0:actor.width):actor.x-42,
    y:actor.y+(mouse?-5:2),width:42+(mouse?actor.width:0),height:actor.height+(mouse?7:-2),
  };
}
const center=a=>({x:a.x+a.width/2,y:a.y+a.height/2});
export function createPebble(actor,aim,support,range=PEBBLE_RANGE){
  const origin=center(actor),direction=actor.facing;
  const end={x:origin.x+direction*range,y:aim?.y??origin.y};
  if(aim){const span=Math.abs(aim.x-origin.x);if(span>1)end.y=origin.y+(aim.y-origin.y)*range/span;}
  return {x:origin.x,y:origin.y,origin,end,direction,feet:support.y,support:{x:support.x,y:support.y,width:support.width},age:0,distance:0,range,done:false};
}
export function stepPebble(p,dt,enemies,surfaces,hazards=[]){
  if(p.done)return null;
  const age=p.age;p.age+=dt;
  const active=Math.max(0,p.age-THROW_WINDUP)-Math.max(0,age-THROW_WINDUP);
  if(!active)return null;
  const from={x:p.x,y:p.y};
  const range=p.range||PEBBLE_RANGE;
  p.distance=Math.min(range,p.distance+active*PEBBLE_SPEED);
  const k=p.distance/range;
  const intended={x:p.origin.x+(p.end.x-p.origin.x)*k,y:p.origin.y+(p.end.y-p.origin.y)*k};
  const end=clipLaser(from,intended,surfaces);
  let target=null,nearest=Math.hypot(end.x-from.x,end.y-from.y)+.00001;
  for(const e of enemies){
    const box={x:e.x-3,y:e.y-3,width:e.width+6,height:e.height+6};
    const hit=clipLaser(from,end,[box]);
    const dist=Math.hypot(hit.x-from.x,hit.y-from.y);
    if(hit.blocked&&dist<nearest){nearest=dist;target=e;intended.x=hit.x;intended.y=hit.y;}
  }
  // The stone can collide with an active attack before reaching its owner.
  const len=Math.hypot(end.x-from.x,end.y-from.y);
  let clash=null;
  for(const hazard of hazards){
    const u=attackContact(from,end,hazard.shape,PARRY_RADIUS);
    if(u!==null&&u*len<=nearest){nearest=u*len;clash={hazard,u};}
  }
  if(clash){
    p.x=from.x+(end.x-from.x)*clash.u;p.y=from.y+(end.y-from.y)*clash.u;p.done=true;
    return {parry:clash.hazard};
  }
  p.x=target?intended.x:end.x;p.y=target?intended.y:end.y;
  p.done=Boolean(target)||end.blocked||p.distance>=range;
  return target;
}
export function drawSlash(ctx,f){
  const {box:b,direction,age,duration,id}=f;
  const k=age/duration;
  const color=id==="enemy"?"#ffab93":id==="misty"?"#f2bbf5":id==="misky"||id==="algodon"?"#e1d2ff":"#b4eaff";
  ctx.save();ctx.translate(direction>0?b.x:b.x+b.width,b.y);ctx.scale(direction,1);
  // All visible pixels lie inside the same rectangle used for the damage check.
  ctx.beginPath();ctx.rect(0,0,b.width,b.height);ctx.clip();
  const w=b.width,h=b.height;
  ctx.globalAlpha=(1-k)*.24;ctx.fillStyle=color;ctx.fillRect(0,0,w,h);
  ctx.globalAlpha=Math.max(.15,1-k);ctx.fillStyle=id==="enemy"?"#a64a47":"#7590d7";
  ctx.beginPath();ctx.moveTo(0,h*.18);ctx.quadraticCurveTo(w*.8,-h*.28,w,h*.43);ctx.quadraticCurveTo(w*.8,h*1.1,w*.14,h*.94);ctx.quadraticCurveTo(w*.82,h*.63,w*.68,h*.35);ctx.closePath();ctx.fill();
  ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(0,h*.16);ctx.quadraticCurveTo(w*.83,-h*.12,w*.96,h*.44);ctx.quadraticCurveTo(w*.80,h*.96,w*.17,h*.91);ctx.quadraticCurveTo(w*.70,h*.61,w*.61,h*.34);ctx.closePath();ctx.fill();
  ctx.fillStyle="#fff8e9";ctx.beginPath();ctx.moveTo(w*.18,h*.16);ctx.quadraticCurveTo(w*.84,h*.03,w*.92,h*.43);ctx.lineTo(w*.75,h*.45);ctx.quadraticCurveTo(w*.62,h*.24,w*.18,h*.16);ctx.fill();
  ctx.globalAlpha=(1-k)*.8;ctx.fillStyle="#fff";for(let i=0;i<3;i++)ctx.fillRect(w*(.58+i*.13),h*(.18+i*.26),2,2);
  ctx.restore();
}
export function drawCombatEffect(ctx,f){
  if(f.type==="slash"){drawSlash(ctx,f);return;}
  const k=Math.min(1,f.age/f.duration),alpha=1-k;
  ctx.save();ctx.translate(f.x,f.y);ctx.globalAlpha=alpha;
  const direction=f.direction||1;
  if(f.type==="parry"||f.type==="damage"||f.type==="chips"){
    const guard=f.type==="parry",hurt=f.type==="damage",radius=guard?32:hurt?23:14;
    const palette=guard?["#8ce6db","#ffcb66","#fff4d7"]:hurt?["#c93456","#ff6556","#ffe4aa"]:["#9eddd2","#e6a45c","#fff1bd"];
    if(guard){
      for(const side of [-1,1]){
        ctx.strokeStyle=side>0?palette[0]:palette[1];ctx.lineWidth=3-2*k;
        const a=k*1.7+side*Math.PI/2;
        ctx.beginPath();ctx.arc(0,0,7+19*k,a-1.3,a+1.3);ctx.stroke();
      }
      // A four-point glint instead of a text prompt.
      ctx.fillStyle=palette[2];
      for(let i=-4;i<=4;i++){
        const h=Math.round(14*(1-k)/(1+Math.abs(i)*1.6));
        ctx.fillRect(i*2-1,-h,2,h*2);
      }
    }
    for(let i=0;i<(guard?12:hurt?10:6);i++){
      const a=i*2.4,r=4+radius*(.6+i%3*.2)*Math.sqrt(k);
      const x=Math.round(Math.cos(a)*r+(guard?0:direction*k*10));
      const y=Math.round(Math.sin(a)*r+(guard?0:18*k*k-10*k));
      ctx.fillStyle=palette[i%3];ctx.fillRect(x,y,i%2?2:4,i%3?3:2);
    }
  }else if(f.type==="root_break"){
    for(let i=0;i<10;i++){
      const angle=i*Math.PI/5,r=5+k*24;
      const x=Math.round(Math.cos(angle)*r),y=Math.round(Math.sin(angle)*r+k*k*10);
      ctx.fillStyle="#345b34";ctx.fillRect(x-2,y-2,5,4);
      ctx.fillStyle=i%2?"#a4c76b":"#719e47";ctx.fillRect(x-1,y-2,3,2);
    }
  }else if(f.type==="pogo"){
    for(const side of [-1,1]){
      ctx.strokeStyle=side===1?"#8ce6db":"#fff4d7";ctx.lineWidth=2;
      ctx.beginPath();ctx.ellipse(0,side*k*4,6+22*Math.sqrt(k),3+3*k,0,0,Math.PI*2);ctx.stroke();
    }
    for(let i=-3;i<=3;i++){
      ctx.fillStyle=i%2?"#8ce6db":"#fff4d7";
      ctx.fillRect(Math.round(i*(2+6*k)),-Math.round(k*(29-5*Math.abs(i))),2,2+6*alpha);
    }
  }else if(f.type==="dash"){
    ctx.scale(direction,1);
    const color=f.long?"#e5a8ff":"#b1eefe";
    ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(11,0);ctx.lineTo(-32,-7);ctx.lineTo(-18,0);ctx.lineTo(-37,8);ctx.closePath();ctx.fill();
    ctx.fillStyle="#fff5db";ctx.fillRect(-22,-1,29,2);
  }else if(f.type==="wall"){
    ctx.fillStyle="#f5ce72";for(let i=0;i<5;i++)ctx.fillRect(direction*(i*3+k*10),i*5-11+k*8,3,3);
    ctx.strokeStyle="#e9a95e";ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(0,11);ctx.stroke();
  }else{
    const color=f.type==="double_jump"?"#a6ddff":f.type==="barrier"?"#a5faff":"#f6cb87";
    ctx.strokeStyle=color;ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(0,0,5+k*17,3+k*10,0,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle=color;for(let i=0;i<8;i++){const angle=i*Math.PI/4;ctx.fillRect(Math.cos(angle)*(5+k*20),Math.sin(angle)*(3+k*13),2,2);}
  }
  ctx.restore();
}
export function drawPebble(ctx,p,image){
  if(p.age<THROW_WINDUP){
    if(p.preview){
      ctx.save();ctx.globalAlpha=.45;ctx.strokeStyle="#ffdd98";ctx.lineWidth=1;ctx.setLineDash?.([3,6]);
      ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.preview.x+p.x-p.origin.x,p.preview.y);ctx.stroke();ctx.restore();
    }
    return;
  }
  ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.direction,1);
  ctx.fillStyle="#ebcd91";ctx.globalAlpha=.6;ctx.fillRect(-16,-1,13,2);ctx.globalAlpha=1;
  if(image?.complete&&image.naturalWidth)ctx.drawImage(image,-5,-5,10,10);
  else {ctx.fillStyle="#4b4850";ctx.fillRect(-4,-3,8,6);ctx.fillStyle="#b1a79d";ctx.fillRect(-3,-3,5,3);}
  ctx.restore();
}
export function drawBarrier(ctx,a,time){
  ctx.save();ctx.translate(a.x+a.width/2,a.y+a.height/2);
  const r=24;
  ctx.fillStyle="#8af0fa26";ctx.strokeStyle="#96e9ff";ctx.lineWidth=2;
  ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.strokeStyle="#efffff";ctx.lineWidth=1.5;
  for(let i=0;i<6;i++){
    const angle=i*Math.PI/3+time*2;ctx.beginPath();ctx.arc(0,0,r+3,angle,angle+.42);ctx.stroke();
  }
  ctx.restore();
}


// Red edges breathe slowly, leaving the action and HUD readable. Reduced
// motion keeps a static warning instead of a pulse.
export function drawCriticalDanger(ctx,width,height,time,reduced=false){
  const pulse=reduced?.65:.48+.24*Math.pow(Math.max(0,Math.sin(time*4.3)),2)+.12*Math.pow(Math.max(0,Math.sin(time*4.3-.8)),8);
  ctx.save();
  const gradient=ctx.createRadialGradient(width/2,height/2,Math.min(width,height)*.24,width/2,height/2,Math.hypot(width,height)*.52);
  gradient.addColorStop(0,"rgba(130,10,23,0)");
  gradient.addColorStop(.58,"rgba(160,16,32,0)");
  gradient.addColorStop(1,"rgba(220,24,48,"+pulse+")");
  ctx.fillStyle=gradient;ctx.fillRect(0,0,width,height);
  ctx.strokeStyle="rgba(225,45,66,"+(pulse*.72)+")";ctx.lineWidth=3;ctx.strokeRect(2,2,width-4,height-4);
  ctx.restore();
}
