// All times are simulation seconds; no dependence on a browser clock.
export const PROFESSOR_HP = 14;
export const LASER_DELAY = 2;
const LASER_WARNING = .75, LASER_DURATION = .24;
const center = a => ({x:a.x+a.width/2,y:a.y+a.height/2});
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));

export function createProfessorFight(arena, cameras) {
  return {arena,cameras,time:0,history:{},lasers:[],vials:[],nextShot:3.2,nextThrow:1.1,shotIndex:0,throwIndex:0,windup:null};
}

export function historyPosition(samples, time) {
  if (!samples?.length) return null;
  if(time<=samples[0].t)return {...samples[0],t:time};
  for(let i=1;i<samples.length;i++){
    const a=samples[i-1],b=samples[i];
    if(time<=b.t){const w=(time-a.t)/(b.t-a.t||1);return {t:time,x:a.x+(b.x-a.x)*w,y:a.y+(b.y-a.y)*w};}
  }
  return {...samples.at(-1),t:time};
}
function remember(fight, actors) {
  for(const actor of actors){
    const samples=fight.history[actor.id]??=[];
    samples.push({t:fight.time,...center(actor)});
    while(samples.length>2&&samples[1].t<fight.time-4)samples.shift();
  }
}
export function laserHitsActor(laser, actor){
  const p=center(actor),dx=laser.target.x-laser.origin.x,dy=laser.target.y-laser.origin.y;
  const u=clamp(((p.x-laser.origin.x)*dx+(p.y-laser.origin.y)*dy)/(dx*dx+dy*dy||1),0,1);
  return Math.hypot(p.x-laser.origin.x-u*dx,p.y-laser.origin.y-u*dy)<=Math.min(actor.width,actor.height)/2+5;
}

export function vialPosition(vial,time){
  const progress=clamp((time-vial.start)/(vial.impact-vial.start),0,1);
  return {x:vial.from.x+(vial.target.x-vial.from.x)*progress,y:vial.from.y+(vial.target.y-vial.from.y)*progress-Math.sin(progress*Math.PI)*85};
}

// Returns hit records so the game keeps its existing shared-heart, barrier and
// knockback system. History is independent for Misty and each mouse.
export function stepProfessorFight(fight, dt, boss, actors) {
  if(!actors.length)return [];
  if(fight.time===0)remember(fight,actors);
  fight.time+=Math.max(0,dt);remember(fight,actors);
  const t=fight.time, hits=[];
  if(t>=fight.nextShot-LASER_WARNING){
    const fireAt=fight.nextShot;
    const actor=actors[fight.shotIndex%actors.length];
    const camera=fight.cameras[fight.shotIndex%fight.cameras.length];
    const target=historyPosition(fight.history[actor.id],fireAt-LASER_DELAY);
    fight.lasers.push({origin:{x:camera.x,y:camera.y},target,targetId:actor.id,fireAt,end:fireAt+LASER_DURATION,hitIds:[]});
    fight.shotIndex++;fight.nextShot+=2.8;
  }
  for(const laser of fight.lasers){
    if(t>=laser.fireAt&&t<=laser.end){
      for(const actor of actors)if(!laser.hitIds.includes(actor.id)&&laserHitsActor(laser,actor)){
        laser.hitIds.push(actor.id);hits.push({actorId:actor.id,source:laser.origin,kind:"laser"});
      }
    }
  }
  fight.lasers=fight.lasers.filter(laser=>t<=laser.end);
  if(!fight.windup&&t>=fight.nextThrow){
    const actor=actors[fight.throwIndex%actors.length];
    fight.windup={release:t+.5,actorId:actor.id};
    fight.throwIndex++;
    fight.nextThrow=t+2.3;
  }
  if(fight.windup&&t>=fight.windup.release){
    const target=actors.find(a=>a.id===fight.windup.actorId)||actors[0];
    fight.vials.push({from:{x:boss.x+boss.width/2,y:boss.y+18},target:{x:center(target).x,y:fight.arena.y+fight.arena.height-5},start:t,impact:t+.85,end:t+1.3,hitIds:[]});
    fight.windup=null;
  }
  for(const vial of fight.vials){
    const p=vialPosition(vial,t);
    for(const actor of actors){
      const a=center(actor),hit=t<vial.impact?Math.hypot(a.x-p.x,a.y-p.y)<Math.min(actor.width,actor.height)/2+8:
        Math.abs(a.x-vial.target.x)<36&&Math.abs(a.y-vial.target.y)<30;
      if(hit&&!vial.hitIds.includes(actor.id)){vial.hitIds.push(actor.id);hits.push({actorId:actor.id,source:p,kind:"reagent"});}
    }
  }
  fight.vials=fight.vials.filter(v=>t<=v.end);
  return hits;
}

export function arenaWalls(arena) {
  const {x,y,width,height}=arena;
  return [{x:x-12,y,width:12,height,kind:"solid"},{x:x+width,y,width:12,height,kind:"solid"},{x:x-12,y:y-12,width:width+24,height:12,kind:"solid"}];
}

export function drawProfessorHazards(ctx, fight) {
  const {arena,time}=fight;
  ctx.save();
  for(const wall of arenaWalls(arena).slice(0,2)){
    ctx.fillStyle="#4c4262";ctx.fillRect(wall.x,wall.y,wall.width,wall.height);
    ctx.fillStyle="#dbb66a";for(let y=wall.y;y<wall.y+wall.height;y+=24)ctx.fillRect(wall.x+2,y,wall.width-4,5);
  }
  for(const c of fight.cameras){
    ctx.fillStyle="#382f4b";ctx.fillRect(c.x-16,c.y-11,32,18);
    ctx.fillStyle="#c3b4d5";ctx.fillRect(c.x-12,c.y-8,24,10);
    ctx.fillStyle="#ec5867";ctx.beginPath();ctx.arc(c.x,c.y,5,0,Math.PI*2);ctx.fill();
  }
  for(const l of fight.lasers){
    const firing=time>=l.fireAt;
    ctx.strokeStyle=firing?"#ff497b":"#f5ab38";ctx.lineWidth=firing?7:2;
    ctx.setLineDash?.(firing?[]:[7,5]);ctx.beginPath();ctx.moveTo(l.origin.x,l.origin.y);ctx.lineTo(l.target.x,l.target.y);ctx.stroke();
    ctx.setLineDash?.([]);ctx.strokeStyle=firing?"#fff0fd":"#ffde86";ctx.lineWidth=2;
    if(firing){ctx.beginPath();ctx.moveTo(l.origin.x,l.origin.y);ctx.lineTo(l.target.x,l.target.y);ctx.stroke();}
    ctx.beginPath();ctx.arc(l.target.x,l.target.y,12,0,Math.PI*2);ctx.stroke();
  }
  for(const v of fight.vials){
    if(time<v.impact){
      const p=vialPosition(v,time);ctx.fillStyle="#e3d7f4";ctx.fillRect(p.x-5,p.y-9,10,15);
      ctx.fillStyle="#9447cc";ctx.fillRect(p.x-4,p.y-2,8,7);ctx.fillStyle="#bf9e72";ctx.fillRect(p.x-3,p.y-12,6,4);
    }else{
      ctx.fillStyle="rgba(172,70,218,.52)";ctx.beginPath();ctx.ellipse(v.target.x,v.target.y,36,7,0,0,Math.PI*2);ctx.fill();
    }
  }
  ctx.restore();
}
