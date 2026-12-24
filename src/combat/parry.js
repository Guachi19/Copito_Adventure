// Simulation geometry for clashing attacks. A parry consumes both attacks,
// never grants general invulnerability and never awards damage or coins.
export const PARRY_RADIUS=3;
export const ENEMY_WINDUP=.28;
export const ENEMY_ACTIVE=.18;
export const ENEMY_RECOVERY=.45;
export const ENEMY_REACH=42;
export const POGO_DURATION=.30;
export const PEBBLE_COOLDOWN=2;
export const deathCoinCost=coins=>Math.min(Math.max(0,coins),Math.ceil(Math.max(0,coins)/10));

export const rectAttack=box=>({box});
export const beamAttack=(origin,target,radius=4)=>({origin,target,radius});
const overlap=(a,b)=>a.x<=b.x+b.width&&a.x+a.width>=b.x&&a.y<=b.y+b.height&&a.y+a.height>=b.y;
const pad=(b,r)=>({x:b.x-r,y:b.y-r,width:b.width+2*r,height:b.height+2*r});

// Fraction of a finite swept segment at first contact, including endpoints.
export function segmentRectContact(from,to,box,radius=0){
  const b=pad(box,radius);
  let enter=0,exit=1;
  for(const [p,d,min,max] of [[from.x,to.x-from.x,b.x,b.x+b.width],[from.y,to.y-from.y,b.y,b.y+b.height]]){
    if(Math.abs(d)<1e-9){if(p<min||p>max)return null;continue;}
    const a=(min-p)/d,c=(max-p)/d;
    enter=Math.max(enter,Math.min(a,c));exit=Math.min(exit,Math.max(a,c));
    if(exit<enter)return null;
  }
  return enter;
}
function segmentCircleContact(from,to,center,radius){
  const x=from.x-center.x,y=from.y-center.y,dx=to.x-from.x,dy=to.y-from.y;
  const c=x*x+y*y-radius*radius;if(c<=0)return 0;
  const a=dx*dx+dy*dy;if(a<1e-12)return null;
  const b=2*(x*dx+y*dy),disc=b*b-4*a*c;if(disc<0)return null;
  const u=(-b-Math.sqrt(disc))/(2*a);return u>=0&&u<=1?u:null;
}
export function attackContact(from,to,shape,radius=0){
  if(shape.box)return segmentRectContact(from,to,shape.box,radius);
  const {origin,target}=shape,r=shape.radius+radius;
  const dx=target.x-origin.x,dy=target.y-origin.y,len=Math.hypot(dx,dy);
  if(len<1e-6)return segmentCircleContact(from,to,origin,r);
  const local=p=>({x:((p.x-origin.x)*dx+(p.y-origin.y)*dy)/len,y:((p.y-origin.y)*dx-(p.x-origin.x)*dy)/len});
  const contacts=[segmentRectContact(local(from),local(to),{x:0,y:-r,width:len,height:r*2}),
    segmentCircleContact(from,to,origin,r),segmentCircleContact(from,to,target,r)].filter(v=>v!==null);
  return contacts.length?Math.min(...contacts):null;
}
export function attackOverlapsRect(shape,box){
  return shape.box?overlap(shape.box,box):segmentRectContact(shape.origin,shape.target,box,shape.radius)!==null;
}
export function shiftedAttack(shape,x){
  return shape.box?{...shape,box:{...shape.box,x:shape.box.x+x}}:{...shape,origin:{...shape.origin,x:shape.origin.x+x},target:{...shape.target,x:shape.target.x+x}};
}
export const attackCenter=shape=>shape.box?shape.box.x+shape.box.width/2:(shape.origin.x+shape.target.x)/2;
export function enemyStrikeBox(e){
  return {x:e.direction>0?e.x+e.width:e.x-ENEMY_REACH,y:e.y+2,width:ENEMY_REACH,height:e.height-2};
}
export function meleePhase(e){
  if(!e.meleeAttack)return "idle";
  if(e.meleeAttack.time<ENEMY_WINDUP)return "windup";
  if(e.meleeAttack.time<ENEMY_WINDUP+ENEMY_ACTIVE)return "active";
  return "recovery";
}
export function stompedEnemy(actor,previousFeet,feet,enemies,distanceX){
  if(feet<=previousFeet+1e-6)return null;
  return enemies.filter(e=>e.alive&&(!e.summonFlight||e.kind==="alcides_capsule")&&previousFeet<=e.y+1&&feet>=e.y&&
    Math.abs(distanceX(actor.x+actor.width/2,e.x+e.width/2))<(actor.width+e.width)/2-1)
    .sort((a,b)=>a.y-b.y)[0]||null;
}
