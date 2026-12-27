import {withFlash} from "../combat/impact.js";
import {pose,tag,FLOOR} from "./keepsakes.js?v=1";

export const LUZ_HP=14;
export function createLuz(){
  return {id:"luz",kind:"cafeteria",x:696,y:FLOOR-68,width:48,height:68,direction:-1,
    health:LUZ_HP,alive:true,vx:0,vy:0,hurtTimer:0,mode:"walk",timer:1.1,turn:0,time:0,shots:[]};
}
function phase(b,mode,t){b.mode=mode;b.timer=t;}
export function interruptHug(b){phase(b,"rest",1.1);}
export const foodBox=p=>({x:p.x-12,y:p.y-8,width:24,height:16});
export function stepLuz(b,actors,dt,hit){
  if(!b.alive)return;
  b.time+=dt;b.timer-=dt;b.hurtTimer=Math.max(0,b.hurtTimer-dt);
  const hot=b.health<=LUZ_HP/2,mid=b.x+24;
  const gap=a=>a.x+a.width/2-mid;
  const target=actors.reduce((a,c)=>Math.abs(gap(a))<Math.abs(gap(c))?a:c);
  if(b.mode==="walk"){
    b.direction=Math.sign(gap(target))||b.direction;
    if(Math.abs(gap(target))>90)b.x+=b.direction*(hot?96:68)*dt;
    if(b.timer<=0){
      b.aim=mid+gap(target);
      phase(b,b.turn++%2?"open":"serve",hot?.55:.76);
    }
  }else if(b.mode==="serve"&&b.timer<=0){
    for(const dx of hot?[-110,0,110]:[-90,0]){
      const end=Math.min(926,Math.max(34,b.aim+dx));
      b.shots.push({x:mid,start:mid,y:FLOOR-49,end,t:0});
    }
    phase(b,"walk",hot?.76:1.12);
  }else if(b.mode==="open"&&b.timer<=0){
    phase(b,"hug",Math.min(1.45,(Math.abs(b.aim-mid)+110)/440));
  }else if(b.mode==="hug"){
    b.x+=b.direction*440*dt;
    if(b.x<=22||b.x>=890||b.timer<=0)phase(b,"rest",.85);
    else hit(b,()=>interruptHug(b));
  }else if(b.mode==="rest"&&b.timer<=0)phase(b,"walk",.55);
  b.x=Math.max(22,Math.min(890,b.x));
  for(const p of b.shots){
    if(p.done)continue;
    p.t+=dt/(hot?.8:1);
    p.x=p.start+(p.end-p.start)*p.t;
    p.y=FLOOR-49+42*p.t-520*p.t*(1-p.t);
    hit(foodBox(p),()=>{p.done=true;});
    if(p.t>=1)p.done=true;
  }
  b.shots=b.shots.filter(p=>!p.done);
}
export function drawLuz(c,b){
  const frame={serve:1,open:2,hug:2,rest:3}[b.mode]??0;
  withFlash(c,b,()=>pose(c,"luz",frame,4,b.x+24,FLOOR,95,92+Math.sin(b.time*8)*2,-b.direction,b.hurtTimer?.6:1));
  if(b.mode==="open"||b.mode==="serve"){
    tag(c,b.x+24,FLOOR-103,b.mode==="open"?"¡Un abracito!":"¡Otra arepita!","#ffcf8d");
    c.fillStyle="#ff8558";c.fillRect(b.aim-16,FLOOR-4,32,4);
  }
  for(const p of b.shots){
    if(p.done)continue;
    c.fillStyle="#ff8158";c.fillRect(p.end-13,FLOOR-4,26,4);
    c.save();c.translate(p.x,p.y);c.rotate(p.t*9);
    for(const [w,h,color] of [[14,9,"#6c321d"],[12,7,"#efa747"],[10,5,"#ffe79a"]]){
      c.fillStyle=color;c.beginPath();c.ellipse(0,0,w,h,0,0,Math.PI*2);c.fill();
    }
    c.fillStyle="#bb6e31";for(const i of [-5,0,5])c.fillRect(i-1,-3,2,6);c.restore();
  }
}
