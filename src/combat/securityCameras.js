import {clipLaser,laserHitsActor,drawLaserBeam} from "./laserEffects.js";

export const CIRCUIT_HOLD=1.25;
export const CAMERA_WARNING=.65;
export const CAMERA_FIRE=.22;
export const CAMERA_RECOVERY=3.15;
const RANGE=245;
const center=a=>({x:a.x+a.width/2,y:a.y+a.height/2});

export function createSecurityCameras(objects=[]){
  return objects.map(o=>({...o,shot:null,cooldown:Number(o.properties.stagger)||0}));
}
export const cameraEnabled=(camera,progression)=>!progression[camera.properties.offFlag];
export const cameraFiring=c=>c.shot&&c.shot.time>=CAMERA_WARNING&&c.shot.time<CAMERA_WARNING+CAMERA_FIRE;
export function cancelSecurityShot(c){
  c.shot=null;c.cooldown=CAMERA_RECOVERY;
}
export function stepSecurityCameras(cameras,dt,actors,surfaces,progression,parry=null,onCue=null){
  const hits=[];
  for(const c of cameras){
    if(!cameraEnabled(c,progression)){
      c.shot=null;continue;
    }
    const floor=c.properties.floorY;
    const local=actors.filter(a=>Math.abs(a.y+a.height-floor)<=130&&Math.abs(center(a).x-c.x)<=RANGE)
      .sort((a,b)=>Math.abs(center(a).x-c.x)-Math.abs(center(b).x-c.x));
    if(!c.shot&&local.length){
      c.cooldown=Math.max(0,c.cooldown-dt);
      if(c.cooldown===0){
        const origin={x:c.x,y:c.y},aim=center(local[0]),target=clipLaser(origin,aim,surfaces);
        if(!target.blocked){c.shot={origin,aim,target,time:0,hitIds:[]};onCue?.("laser_charge",c.shot);}
      }
    }
    if(!c.shot)continue;
    const s=c.shot,old=s.time;
    s.time+=dt;s.target=clipLaser(s.origin,s.aim,surfaces);
    if(old<CAMERA_WARNING+CAMERA_FIRE&&s.time>=CAMERA_WARNING){
      if(old<CAMERA_WARNING)onCue?.("laser_fire",s);
      if(parry?.(c)){cancelSecurityShot(c);continue;}
      for(const a of local){
        if(s.hitIds.includes(a.id)||!laserHitsActor(s,a)||clipLaser(s.origin,center(a),surfaces).blocked)continue;
        s.hitIds.push(a.id);hits.push({actorId:a.id,source:s.origin});
      }
    }
    if(s.time>=CAMERA_WARNING+CAMERA_FIRE)cancelSecurityShot(c);
  }
  return hits;
}

export function drawSecurityCamera(ctx,c,progression){
  const enabled=cameraEnabled(c,progression),firing=cameraFiring(c),charging=enabled&&c.shot&&!firing;
  const {x,y}=c;
  ctx.save();
  // Metal mount, polygonal pixel lens, and status lights. Beam starts at the lens.
  ctx.fillStyle="#48515d";ctx.fillRect(x-3,y-23,6,15);ctx.fillRect(x-12,y-24,24,4);
  ctx.fillStyle="#333d4b";ctx.fillRect(x-17,y-10,34,18);
  ctx.fillStyle="#a2adb6";ctx.fillRect(x-14,y-9,28,4);
  ctx.fillStyle="#637381";ctx.fillRect(x-13,y-4,26,11);
  ctx.fillStyle="#263442";ctx.fillRect(x-8,y-5,16,14);
  ctx.fillStyle=enabled?(firing?"#ff285c":charging?"#ffd34b":"#df685e"):"#65cb9e";
  ctx.fillRect(x-4,y-3,8,7);
  ctx.fillStyle="#dce8e9";ctx.fillRect(x-2,y-2,3,2);
  if(enabled&&c.shot)drawLaserBeam(ctx,c.shot,Boolean(firing));
  ctx.restore();
}
