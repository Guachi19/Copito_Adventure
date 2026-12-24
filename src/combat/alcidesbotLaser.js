import {clipLaser,laserHitsActor} from "./laserEffects.js";

export const LASER_BOT_RANGE=240;
export const LASER_BOT_CHARGE=.75;
export const LASER_BOT_FIRE=.24;
export const LASER_BOT_RECOVERY=.32;
export const LASER_BOT_COOLDOWN=1.35;
export const LASER_BOT_KIND="alcidesbot_laser";

const center=a=>({x:a.x+a.width/2,y:a.y+a.height/2});

// The existing 128x96 attack atlas faces left. Aim starts at the lens,
// (32,63) in that frame, relative to the foot anchor (64,88).
export function botLaserOrigin(bot,direction=bot.direction){
  const scale=bot.height/80;
  return {x:bot.x+bot.width/2+32*scale*direction,y:bot.y+bot.height-25*scale};
}

export function cancelBotLaser(bot){
  bot.laserAttack=null;
  bot.laserCooldown=LASER_BOT_COOLDOWN;
}

export function startBotLaser(bot,actors,surfaces,distanceX,onCue=null){
  if(bot.laserAttack||bot.laserCooldown>0||bot.hurtTimer>0)return false;
  const candidates=actors.map(actor=>{
    const p=center(actor),dx=distanceX(p.x,center(bot).x);
    return {actor,dx,distance:Math.abs(dx),y:p.y};
  }).filter(c=>c.distance>=28&&c.distance<=LASER_BOT_RANGE&&Math.abs(c.actor.y+c.actor.height-bot.y-bot.height)<=36)
    .sort((a,b)=>a.distance-b.distance);
  for(const c of candidates){
    const direction=Math.sign(c.dx)||1,origin=botLaserOrigin(bot,direction);
    // Preserve a single unwrapped segment across the seam of looping levels.
    const aim={x:center(bot).x+c.dx,y:c.y};
    const target=clipLaser(origin,aim,surfaces);
    if(target.blocked)continue;
    bot.direction=direction;
    bot.laserAttack={origin,aim,target,time:0,hitIds:[]};
    onCue?.("laser_charge",bot.laserAttack);
    return true;
  }
  return false;
}

export function botLaserPhase(attack){
  if(!attack)return "idle";
  if(attack.time<LASER_BOT_CHARGE)return "charge";
  if(attack.time<LASER_BOT_CHARGE+LASER_BOT_FIRE)return "fire";
  return "recovery";
}

// The sheet has idle/preparation, bright charge, muzzle flash and recovery.
export function botLaserFrame(attack){
  const phase=botLaserPhase(attack);
  return phase==="charge"?(attack.time<.34?0:1):phase==="fire"?2:phase==="recovery"?3:null;
}

export function stepBotLaser(bot,dt,actors,surfaces,distanceX,parry=null,onCue=null){
  const shot=bot.laserAttack;
  if(!shot)return [];
  const origin=botLaserOrigin(bot);
  // A falling/knocked-out robot must never leave a beam floating in the air.
  if(Math.hypot(distanceX(origin.x,shot.origin.x),origin.y-shot.origin.y)>3){
    cancelBotLaser(bot);return [];
  }
  const previous=shot.time;
  shot.time+=dt;
  shot.target=clipLaser(shot.origin,shot.aim,surfaces);
  const hits=[];
  if(previous<LASER_BOT_CHARGE+LASER_BOT_FIRE&&shot.time>=LASER_BOT_CHARGE){
    if(previous<LASER_BOT_CHARGE)onCue?.("laser_fire",shot);
    if(parry?.(shot)){cancelBotLaser(bot);return [];}
    for(const actor of actors){
      if(shot.hitIds.includes(actor.id))continue;
      const x=shot.origin.x+distanceX(center(actor).x,shot.origin.x)-actor.width/2;
      if(!laserHitsActor(shot,{...actor,x}))continue;
      // A wall may be within the hit tolerance at the very end of the beam.
      // Require an unobstructed ray to the actor's centre as well.
      if(clipLaser(shot.origin,{x:x+actor.width/2,y:center(actor).y},surfaces).blocked)continue;
      shot.hitIds.push(actor.id);hits.push(actor.id);
    }
  }
  if(shot.time>=LASER_BOT_CHARGE+LASER_BOT_FIRE+LASER_BOT_RECOVERY)cancelBotLaser(bot);
  return hits;
}
