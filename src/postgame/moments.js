import {pose} from "./keepsakes.js?v=1";

export function restTimer(a,dt){
  const idle=a.grounded&&Math.abs(a.vx)<1&&!a.strike&&!a.rootTrap&&
    ![a.hurtTimer,a.throwTimer,a.dashTimer,a.attackTimer,a.pogoTimer].some(t=>t>0);
  a.rest=idle?(a.rest||0)+dt:0;
}
function breathing(c,x,y,t,draw){
  const breath=1+.026*Math.sin(t*3);
  c.save();c.translate(x,y);c.scale(1-(breath-1)*.45,breath);c.translate(-x,-y);
  draw();c.restore();
}
export function drawPet(c,a,id,draw,other,withSuga){
  if(!a.rest||a.rootTrap||a.strike||a.hurtTimer>0){draw();return false;}
  const x=a.x+a.width/2,y=a.y+a.height,t=a.rest-15;
  const duo=id==="misky"&&other?.rest>=15&&Math.abs(other.x-a.x)<40&&Math.abs(other.y-a.y)<5;
  const strip=duo?"play":({copito:"nap",misty:"groom",suga:"pout"})[id];
  if(t>=0&&strip){
    const frame=id==="copito"?Math.min(3,Math.floor(t*3)):[0,1,2,3,2,1][Math.floor(t*3)%6];
    const w=duo?54:id==="copito"?52:44;
    if(withSuga&&id==="copito"&&t>2)pose(c,"pout",Math.floor(t*2)%4,4,x-43*a.facing,y,41,41,a.facing);
    const center=duo?(x+other.x+other.width/2)/2:x;
    if(pose(c,strip,frame,4,center,y,w,w+1.3*Math.sin(t*3),a.facing))return duo;
  }
  breathing(c,x,y,a.rest,draw);return false;
}

// Cosmetic only. A turn on the same floor never reverses the couple's route.
export function stroll(pair,level,actor,dt,wrap){
  const x=actor.x+actor.width/2,y=actor.y+actor.height;
  if(!actor.grounded)return pair;
  if(!pair||pair.level!==level||Math.abs(y-pair.y)>115){
    const dir=Math.sign(actor.vx)||(x>level.width*.72?-1:1);
    pair={level,x:x-82*dir,y,dir,last:x,time:0,wait:0,moving:false,started:!!actor.vx};
  }
  const p=pair;
  if(!p.started&&Math.abs(actor.vx)>10){
    p.dir=Math.sign(actor.vx);p.x=x-p.dir*82;p.started=true;
  }
  // Follow in unwrapped coordinates across the looping floors.
  let step=x-p.last;
  if(wrap&&Math.abs(step)>level.width/2)step-=Math.sign(step)*level.width;
  p.last=x;p.target=(p.target??x-step)+step;
  const gap=(p.target-p.x)*p.dir-72;
  p.moving=gap>1;
  if(p.moving){
    p.x+=p.dir*Math.min(gap,dt*245);
    p.time+=dt;p.wait=0;
  }else p.wait+=dt;
  if(!wrap)p.x=Math.min(level.width-42,Math.max(42,p.x));
  p.screenX=wrap?((p.x%level.width)+level.width)%level.width:p.x;
  // Keep their feet on the nearest ledge, including steps.
  let best=116;
  for(const r of level.solid.concat(level.oneway,level.furniture||[])){
    if(r.x>p.screenX||r.x+r.width<p.screenX)continue;
    const d=Math.abs(r.y-p.y);
    if(d<best){p.yGoal=r.y;best=d;}
  }
  p.y+=Math.sign((p.yGoal??y)-p.y)*Math.min(Math.abs((p.yGoal??y)-p.y),dt*200);
  return p;
}
export function drawStroll(c,p){
  const sitting=p.wait>.65;
  const f=sitting?[0,1,2,2,2,1,0,3,3,3][Math.floor((p.wait-.65)*3)%10]:p.moving?Math.floor(p.time*7)%4:0;
  pose(c,sitting?"kiss":"couple",f,4,p.screenX,p.y,79,78+Math.sin((p.wait+p.time)*3),p.dir);
}
