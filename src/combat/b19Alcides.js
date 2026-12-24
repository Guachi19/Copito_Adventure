import animation from "../data/alcidesAnimations.json" with {type:"json"};
import {drawPuzzleSprite} from "../world/puzzleVisuals.js";
import {arenaWalls, historyPosition} from "./b16Professor.js?v=3";
import {laserHitsActor, drawLaserBeam} from "./laserEffects.js";

export const ALCIDES_HP=30;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const center=a=>({x:a.x+a.width/2,y:a.y+a.height/2});
const floor=f=>f.arena.y+f.arena.height;

export function createAlcidesFight(arena,cameras){
  return {arena,cameras,time:0,history:{},lasers:[],roots:[],nextLaser:3.2,nextRoot:4.5,nextToss:6.2,nextHop:1,
    shotIndex:0,rootIndex:0,tossIndex:0,hop:null,landing:null,toss:null,tossPoseUntil:0,phase:1};
}
function remember(f,actors){
  for(const a of actors){
    const s=f.history[a.id]??=[];
    s.push({t:f.time,...center(a)});
    while(s.length>2&&s[1].t<f.time-4)s.shift();
  }
}
export function rootHeight(root,time){
  if(time<root.fireAt||time>root.end)return 0;
  return 90*Math.min(1,(time-root.fireAt)/.14,(root.end-time)/.18);
}
// Simulation only: movement, attack warnings, then hit/spawn records.
// Reuse the professor's exact delayed-position interpolation and laser renderer.
export function stepAlcidesFight(f,dt,boss,actors,liveSummons=0,parry=null,onCue=null){
  if(!actors.length)return {hits:[],summons:[]};
  if(!f.time)remember(f,actors);
  const previous=f.time;f.time+=Math.max(0,dt);remember(f,actors);
  const t=f.time, y=floor(f),hits=[],summons=[];
  f.phase=boss.health<=10?3:boss.health<=20?2:1;
  boss.hurtTimer=Math.max(0,boss.hurtTimer-dt);
  const nearest=actors.slice().sort((a,b)=>Math.abs(center(a).x-center(boss).x)-Math.abs(center(b).x-center(boss).x))[0];
  if(f.landing&&t>=f.landing.until){f.landing=null;boss.mode="idle";}
  if(!f.hop&&!f.toss&&!f.landing&&t>=f.nextHop&&!(t>=f.nextToss&&liveSummons<3)){
    const x=center(boss).x;
    let target=clamp(center(nearest).x+(center(nearest).x<x? -70:70),f.arena.x+45,f.arena.x+f.arena.width-45);
    if(Math.abs(target-x)<90)target=clamp(x+(x<f.arena.x+f.arena.width/2?170:-170),f.arena.x+45,f.arena.x+f.arena.width-45);
    f.hop={from:x,to:target,prepareStart:t,start:t+animation.jump.prepare,end:t+animation.jump.prepare+animation.jump.airborne};
    boss.direction=Math.sign(target-x)||boss.direction;
  }
  if(f.hop){
    const h=f.hop,k=clamp((t-h.start)/(h.end-h.start),0,1);
    boss.x=h.from+(h.to-h.from)*k-boss.width/2;
    boss.y=y-boss.height-Math.sin(k*Math.PI)*animation.jump.height;
    boss.mode=t<h.start?"prepare":k<.43?"rise":k<.57?"apex":"fall";
    if(t>=h.end){boss.y=y-boss.height;f.hop=null;f.landing={until:t+animation.jump.landing,parried:h.parried};f.nextHop=t+(f.phase===3?1.5:2.05);boss.mode="land";}
  }
  if(f.cameras.length&&t>=f.nextLaser-.85){
    const a=actors[f.shotIndex%actors.length],c=f.cameras[f.shotIndex%f.cameras.length],fireAt=f.nextLaser;
    f.lasers.push({origin:{x:c.x,y:c.y},target:historyPosition(f.history[a.id],fireAt-2),targetId:a.id,fireAt,end:fireAt+.25,hitIds:[]});
    onCue?.("laser_charge",f.lasers.at(-1));
    f.shotIndex++;f.nextLaser+=f.phase===3?2.6:3.3;
  }
  for(const l of f.lasers)if(!l.cancelled&&t>=l.fireAt&&t<=l.end){
    if(previous<l.fireAt)onCue?.("laser_fire",l);
    if(parry?.({kind:"laser",attack:l})){l.cancelled=true;continue;}
    for(const a of actors)if(!l.hitIds.includes(a.id)&&laserHitsActor(l,a)){l.hitIds.push(a.id);hits.push({actorId:a.id,source:l.origin,kind:"laser"});}
  }
  f.lasers=f.lasers.filter(l=>!l.cancelled&&t<=l.end);
  if(t>=f.nextRoot-.85){
    const a=actors[f.rootIndex%actors.length],x=center(a).x;
    const offsets=f.phase===1?[0]:f.phase===2?[-45,45]:[-75,0,75];
    for(const offset of offsets)f.roots.push({x:clamp(x+offset,f.arena.x+24,f.arena.x+f.arena.width-24),y,fireAt:f.nextRoot,end:f.nextRoot+.8,hitIds:[]});
    f.rootIndex++;f.nextRoot+=f.phase===3?3.0:3.8;
  }
  for(const r of f.roots){
    if(r.cancelled)continue;
    const height=rootHeight(r,t);
    if(height>0&&parry?.({kind:"root",attack:r,height})){r.cancelled=true;continue;}
    if(height>0)for(const a of actors)if(!r.hitIds.includes(a.id)&&a.x+a.width>r.x-18&&a.x<r.x+18&&a.y<y&&a.y+a.height>y-height){
      r.hitIds.push(a.id);hits.push({actorId:a.id,source:{x:r.x,y:r.y},kind:"root"});
    }
  }
  f.roots=f.roots.filter(r=>!r.cancelled&&t<=r.end);
  if(!f.toss&&!f.hop&&!f.landing&&t>=f.nextToss&&liveSummons<3){
    const a=actors[f.tossIndex%actors.length];
    f.toss={release:t+animation.toss.prepare,targetX:clamp(center(a).x,f.arena.x+40,f.arena.x+f.arena.width-40),index:f.tossIndex++};
    boss.direction=Math.sign(f.toss.targetX-center(boss).x)||boss.direction;
  }
  if(f.toss&&t>=f.toss.release){
    const s=f.toss;
    summons.push({kind:["alcidesbot_melee","alcidesbot_laser","alcidesbot_planter"][s.index%3],from:{x:center(boss).x,y:boss.y+18},to:{x:s.targetX,y},index:s.index});
    f.toss=null;f.tossPoseUntil=t+animation.toss.releasePose;f.nextToss=t+(f.phase===3?4.2:5.5);
  }
  return {hits,summons};
}

export function drawAlcidesHazards(ctx,f,atlas){
  const t=f.time;
  ctx.save();
  for(const w of arenaWalls(f.arena).slice(0,2)){
    ctx.fillStyle="#493f4b";ctx.fillRect(w.x,w.y,w.width,w.height);
    ctx.fillStyle="#d8b768";for(let y=w.y;y<w.y+w.height;y+=22)ctx.fillRect(w.x+2,y,w.width-4,5);
  }
  for(const c of f.cameras){
    ctx.fillStyle="#304342";ctx.fillRect(c.x-18,c.y-13,36,22);
    ctx.fillStyle="#a9c0ad";ctx.fillRect(c.x-14,c.y-10,28,12);
    ctx.fillStyle="#ff5b79";ctx.fillRect(c.x-5,c.y-5,10,10);
  }
  for(const l of f.lasers)if(!l.cancelled){
    drawLaserBeam(ctx,l,t>=l.fireAt);
    if(t<l.fireAt)drawPuzzleSprite(ctx,atlas,"target",Math.floor(t*12)%6,l.target.x,l.target.y+16,32,32);
  }
  if(f.hop&&t<f.hop.start){
    if(!drawPuzzleSprite(ctx,atlas,"warning",Math.floor(t*12)%6,f.hop.to,floor(f),64,48)){ctx.fillStyle="#f3ba56";ctx.fillRect(f.hop.to-24,floor(f)-5,48,5);}
  }
  for(const r of f.roots){
    if(r.cancelled)continue;
    if(t<r.fireAt){
      if(!drawPuzzleSprite(ctx,atlas,"warning",Math.floor(t*12)%6,r.x,r.y,44,44)){ctx.fillStyle="#ffe08b";ctx.fillRect(r.x-18,r.y-5,36,5);}
      continue;
    }
    const h=rootHeight(r,t);if(h<=0)continue;
    // The visible roots rise and retract with the actual 36-wide damage volume.
    if(!drawPuzzleSprite(ctx,atlas,"root",0,r.x,r.y,36,h)){ctx.fillStyle="#896b43";ctx.fillRect(r.x-18,r.y-h,36,h);}
  }
  ctx.restore();
}

export function alcidesFrame(f,boss){
  const p=animation.poses;
  if(f?.toss)return f.toss.release-f.time>.18?p.anticipate:p.toss;
  if(f?.time<f?.tossPoseUntil)return p.toss;
  if(f?.hop&&f.time<f.hop.start){
    const progress=(f.time-f.hop.prepareStart)/animation.jump.prepare;
    return progress<.18?p.anticipate:p.crouch;
  }
  return p[boss.mode]??p.idle;
}
export function drawAlcidesCombat(ctx,image,f,boss){
  const {frameWidth:w,frameHeight:h,anchor,frameCount}=animation;
  if(!image?.complete||image.naturalWidth!==w*frameCount||image.naturalHeight!==h)return false;
  const scale=.68;
  ctx.save();ctx.translate(boss.x+boss.width/2,boss.y+boss.height);
  ctx.scale(boss.direction,1);ctx.imageSmoothingEnabled=false;
  if(boss.hurtTimer>0)ctx.globalAlpha=.66;
  ctx.drawImage(image,alcidesFrame(f,boss)*w,0,w,h,-anchor[0]*scale,-anchor[1]*scale,w*scale,h*scale);
  ctx.restore();return true;
}
