import {recoil} from "../combat/impact.js";
import {RACE_LIMIT,WATER_Y,START_X,DIVE_TIME} from "./challenges.js?v=3";

const images=new Map();
function asset(name){
  if(!images.has(name)&&typeof Image!=="undefined"){
    const im=new Image();
    im.src=new URL("../assets/postgame/"+name+".webp?v=3",import.meta.url).href;
    images.set(name,im);
  }
  return images.get(name);
}
export function preloadMissionArt(id){
  const names=id==="pool"?["dive","swimmer","race_flag","xamantha_pool","piscina"]:["sensor","book","doorway"];
  names.forEach(asset);
}
export function drawMissionAsset(ctx,name,x,y,w,h){
  const i=asset(name);
  if(!i?.complete||!i.naturalWidth)return false;
  ctx.drawImage(i,x,y,w,h);
  return true;
}
function frame(ctx,name,col,row,cols,rows,x,y,w,h){
  const im=asset(name);
  if(!im?.complete||!im.naturalWidth)return;
  const cw=im.naturalWidth/cols,ch=im.naturalHeight/rows;
  ctx.drawImage(im,col*cw,row*ch,cw,ch,Math.round(x),Math.round(y),w,h);
}
const clamp=x=>Math.max(0,Math.min(1,x));
function glow(ctx,x,y,r,color){
  ctx.save();ctx.fillStyle=color;
  for(let i=1;i<=3;i++){
    ctx.globalAlpha=.14;ctx.beginPath();ctx.arc(x,y,r*i/3,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
}
export function drawCheckpoint(ctx,cp,on,orb,label){
  const {x,y}=cp,t=performance.now()/300;
  ctx.save();ctx.globalAlpha=on?1:.74;
  drawMissionAsset(ctx,"checkpoint",x-17,y-42,34,42);ctx.restore();
  if(on){
    glow(ctx,x,y-15,14+2*Math.sin(t),"#80ffdd");
    for(let j=0;j<3;j++){
      ctx.fillStyle="#d9ffe2";ctx.fillRect(x+14*Math.cos(t+j*4),y-8-(t*6+j*13)%35,1.5,1.5);
    }
  }
  if(orb){
    const cy=y-59+Math.sin(t)*3;
    glow(ctx,x,cy,21,"#ca87ff");drawMissionAsset(ctx,"dash_orb",x-13,cy-14,26,28);
    label(x,y-80,"ORBE DE DASH");
  }else if(cp.id==="cp_suga"||on&&!cp.id.startsWith("mission_"))label(x,y-46,cp.id==="cp_suga"?"SUGA":"GUARDADO");
}

// Sliding leaves sit behind the stone frame. The sprites step into the opening.
export const EXIT_SECONDS=.86;
export function drawExit(ctx,o,motion,label,caption){
  const {x,y}=o,t=motion?.exit===o?motion.age/motion.seconds:0;
  const open=clamp(Math.min(t/.25,(1-t)/.20)),w=17*(1-open);
  ctx.save();
  if(o.temporary)ctx.globalAlpha*=motion.entering?clamp((1-t)*4):clamp(t*4);
  ctx.fillStyle="#162031";ctx.fillRect(x-18,y-42,36,42);
  for(const sign of [-1,1]){
    const left=sign===1?x+17-w:x-17;
    ctx.fillStyle="#694034";ctx.fillRect(left,y-40,w,40);
    ctx.fillStyle="#b6753e";ctx.fillRect(left,y-39,w,3);ctx.fillRect(left,y-7,w,2);
    if(w>4){ctx.fillStyle="#ffda76";ctx.fillRect(x+sign*(19-w)-1,y-19,2,4);}
  }
  drawMissionAsset(ctx,"doorway",x-27,y-60,54,60);
  ctx.restore();
  if(motion?.exit!==o)label(x,y-65,caption);
}
export function drawExiting(ctx,motion,paint){
  const {exit,actors}=motion;
  const clock=clamp(motion.age/motion.seconds),t=motion.entering?1-clock:clock;
  for(const [i,a] of actors.entries()){
    const p=clamp((t-i*.06)/.8),ease=p*p*(3-2*p);
    const dx=exit.x-a.x+(actors.length>1?(i?5:-5):0);
    const x=a.x+dx*ease,y=a.y+(exit.y-a.y-8)*ease-3*Math.sin(Math.PI*p);
    const scale=1-.38*ease,dir=dx?Math.sign(dx)*(motion.entering?-1:1):a.facing;
    ctx.save();ctx.globalAlpha=1-clamp((p-.62)/.38);
    ctx.translate(Math.round(x),Math.round(y));ctx.scale(dir*scale,scale);
    paint(a.id,Math.floor(clock*7)%4);
    ctx.restore();
  }
}
export function preloadExit(){asset("doorway");}

function drawShutter(ctx,g,run){
  const {x,y,width:w,height:h,open:p,sensor}=g,task=g.properties.missionTask;
  const lit=run.flags[task],lamp=lit?"#8bffac":"#ffd065",height=Math.ceil(h*(1-p));
  ctx.fillStyle="#172a32";ctx.fillRect(x-3,y-5,w+6,h+5);
  ctx.fillStyle="#abc1ac";ctx.fillRect(x-3,y,3,h);ctx.fillRect(x+w,y,3,h);
  ctx.fillStyle=lamp;ctx.fillRect(x+4,y-4,w-8,3);
  // Draw only the visible slats as they retract past the top of the frame.
  for(let bottom=y+height;bottom>y;bottom-=10){
    const top=Math.max(y,bottom-10);
    ctx.fillStyle="#456278";ctx.fillRect(x,top,w,bottom-top);
    ctx.fillStyle="#86a5aa";ctx.fillRect(x,top,w,1);
    ctx.fillStyle="#233949";ctx.fillRect(x,bottom-1,w,1);
    if(bottom-top>4){ctx.fillStyle="#e6b960";ctx.fillRect(x+3,bottom-4,3,2);ctx.fillRect(x+w-6,bottom-4,3,2);}
  }
  if(task==="claw"&&!lit){
    for(let i=0;i<3-run.clawHits;i++)for(let k=0;k<18;k++){
      ctx.fillStyle=k%2?"#649846":"#98c85b";ctx.fillRect(x-6+i*13+7*Math.sin(k*.5+i),y+4*k,7,6);
    }
  }
  if(!sensor)return;
  const sx=sensor.x,sy=sensor.y;
  if(!lit){
    ctx.save();ctx.globalAlpha=.18;ctx.fillStyle="#8ffcff";
    ctx.beginPath();ctx.moveTo(sx,sy-17);ctx.lineTo(sx-128,sy-71);
    ctx.lineTo(sx-128,sy+26);ctx.lineTo(sx,sy+17);ctx.fill();
    ctx.globalAlpha=.65;ctx.strokeStyle="#a2fffe";ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx-128,sy-22+44*Math.sin(run.time*4));ctx.stroke();ctx.restore();
  }
  drawMissionAsset(ctx,"sensor",sx-11,sy-11,28,24);
  glow(ctx,sx,sy,9,lamp);ctx.fillStyle=lamp;ctx.fillRect(sx-2,sy-2,4,4);
}

function water(ctx,run,left,right){
  const y=WATER_Y,t=run.time;
  const grad=ctx.createLinearGradient(0,y,0,y+115);
  grad.addColorStop(0,"#37cbd8");grad.addColorStop(.45,"#167fae");grad.addColorStop(1,"#15436c");
  ctx.fillStyle=grad;ctx.fillRect(left,y,right-left,116);
  for(let x=Math.floor(left/32)*32;x<right;x+=32){
    ctx.fillStyle="#96f4ef33";ctx.fillRect(x,y+5,2,110);
    for(let i=0;i<6;i++){
      const dy=12+17*i+3*Math.sin(t*2+i+x*.08);
      ctx.fillStyle=i%2?"#8fe9ed44":"#a0ffff59";
      ctx.fillRect(x+Math.round(12*Math.cos(x+i+t*1.5)),y+Math.round(dy),18,2);
      ctx.fillRect(x+14,y+Math.round(dy)+2,9,2);
    }
    ctx.fillStyle="#bfffffc4";ctx.fillRect(x+8*Math.sin(x),y+95-(t*29+x*3)%91,2,2);
    ctx.fillStyle=x%64?"#ee7465":"#e1f4e5";ctx.fillRect(x,y+47,30,5);
  }
}
function swimmer(ctx,run,goal){
  const u=clamp(run.dive/DIVE_TIME),t=run.elapsed;
  if(u<1){
    // Feet stay planted during the crouch. The center of mass then follows
    // an arc; each pose has its own feet/hand anchor in the sprite sheet.
    const p=clamp((u-.22)/.78),i=u<.12?0:u<.25?1:u<.43?2:u<.63?3:u<.80?4:5;
    const x=320+157*p,y=640-210*p+315*p*p;
    frame(ctx,"dive",i,0,6,1,x-50,y-100,100,100);
    return;
  }
  const x=477+(goal-477)*clamp(t/RACE_LIMIT),y=WATER_Y;
  const bob=Math.sin(t*9)*2+Math.max(0,1-t*2)*17;
  frame(ctx,"swimmer",Math.floor(t*10)%8,0,8,1,x-62,y-37+bob,124,62);
  ctx.fillStyle="#28bdda77";ctx.fillRect(x-66,y,132,24);
  for(let j=0;j<23;j++){
    const age=(t*2.5+j*.19)%1,spurt=t<.55;
    const cx=x+(spurt?Math.cos(j)*age*54:j%3? -48-age*62:32-age*14);
    const cy=y+4-age*(1-age)*(spurt?145:40)*(.35+Math.abs(Math.cos(j))*.65);
    ctx.fillStyle=j%2?"#cfffff":"#78e8ff";ctx.fillRect(Math.round(cx),Math.round(cy),j%4+2,2);
  }
}
function drawPool(ctx,level,run,left,right){
  const bg=asset("piscina");
  if(bg?.complete&&bg.naturalWidth){
    // Reflect adjoining spans at the tree line. The live water meets the far coping.
    for(let x=Math.floor(left/1000)*1000;x<right;x+=1000){
      const flip=x%2000!==0;
      ctx.save();ctx.translate(x+(flip?1000:0),0);ctx.scale(flip?-1:1,1);
      ctx.drawImage(bg,0,0,bg.naturalWidth,bg.naturalHeight*.72,0,250,1000,WATER_Y-250);
      ctx.restore();
    }
  }
  ctx.fillStyle="#cedae1";ctx.fillRect(left,WATER_Y-5,right-left,5);
  water(ctx,run,left,right);
  for(const r of level.solid){
    if(r.x>right||r.x+r.width<left||r.height>r.width)continue;
    ctx.fillStyle="#1f4c6a";ctx.fillRect(r.x,r.y,r.width,r.height);
    for(let x=r.x;x<r.x+r.width;x+=24){
      const w=Math.min(23,r.x+r.width-x);
      ctx.fillStyle="#e3eee7";ctx.fillRect(x,r.y,w,6);
      ctx.fillStyle=x%48<24?"#377da0":"#5399b4";ctx.fillRect(x,r.y+7,w,10);
    }
  }
  swimmer(ctx,run,level.goal.x);
  for(let x=Math.floor(left/8)*8;x<right;x+=8){
    const y=WATER_Y+Math.round(2*Math.sin(x*.07+run.time*4)+Math.cos(x*.14-run.time*5));
    ctx.fillStyle="#5ad8eb";ctx.fillRect(x,y,8,4);
    ctx.fillStyle="#daffff";ctx.fillRect(x,y,8,1.5);
  }
}
export function drawRaceProgress(ctx,run,playerX,goal,pet,notice){
  const left=110,span=173;
  const time=Math.max(0,RACE_LIMIT-run.elapsed).toFixed(1);
  const title=run.phase==="won"?"¡Ganaste!":run.phase==="race"?time+" s":run.phase==="dive"?"¡Prepárate!":"Toca la bandera";
  ctx.save();ctx.fillStyle="#1b3027";ctx.fillRect(16,16,282,83);
  ctx.fillStyle="#dcae58";ctx.fillRect(16,16,282,3);ctx.font="bold 14px system-ui";
  ctx.fillText("PISCINA",29,40);
  ctx.textAlign="right";ctx.fillStyle="#fff6d9";ctx.fillText(title,283,40);ctx.textAlign="left";
  ctx.font="bold 12px system-ui";
  for(const [j,f] of [clamp((playerX-START_X)/(goal-START_X)),clamp(run.elapsed/RACE_LIMIT)].entries()){
    const y=55+j*22;
    ctx.fillStyle="#53758e";ctx.fillRect(left,y,span,6);
    ctx.fillStyle=j?"#ff86bb":"#ffde78";ctx.fillText(j?"Xamantha":pet,29,y+7);
    ctx.fillRect(left,y,span*f,6);ctx.fillRect(left+span*f-3,y-2,6,10);
  }
  if(notice){
    ctx.fillStyle="#1b3027";ctx.fillRect(16,103,282,25);
    ctx.fillStyle="#fff6d9";ctx.fillText(notice,28,120,259);
  }
  ctx.restore();
}

export function drawMissionWorld(ctx,level,run,camera,camW){
  const {width,height}=level,id=run.mission.id;
  const left=Math.floor(camera.x)-24,right=Math.ceil(camera.x+camW)+24;
  ctx.fillStyle="#263c3c";ctx.fillRect(0,0,width,height);
  if(id==="pool"){drawPool(ctx,level,run,left,right);return;}
  const library=id==="library",backdrop=id==="archive"?"architecture_studio":run.mission.area;
  const tileHeight=library?720:height,tw=tileHeight*2;
  for(let x=Math.floor(left/tw)*tw;x<right;x+=tw)for(let y=0;y<height;y+=tileHeight){
    drawMissionAsset(ctx,backdrop,x,y,tw,tileHeight);
  }
  ctx.fillStyle=library?"#29183588":"#07152565";ctx.fillRect(left,0,right-left,height);
  for(const r of [...level.solid,...level.oneway]){
    if(r.x+r.width<left||r.x>right)continue;
    if(r.sprite&&drawMissionAsset(ctx,r.sprite,r.x+recoil(r),r.y,r.width,r.height))continue;
    const {x,y,width:w,height:h}=r;
    ctx.fillStyle=library?"#352439":"#1e3039";ctx.fillRect(x,y,w,h);
    ctx.fillStyle=library?"#965538":"#516271";ctx.fillRect(x+2,y+3,w-4,h-6);
    ctx.fillStyle=library?"#ffc373":"#e8c98c";ctx.fillRect(x,y,w,3);
    if(r.pier||h>w){
      for(let j=y+16;j<y+h-1;j+=26){ctx.fillStyle="#25314290";ctx.fillRect(x+1,j,w-2,2);}
    }else{
      for(let j=x+8;j<x+w-4;j+=28){ctx.fillStyle="#e2bc7a";ctx.fillRect(j,y+6,2,2);}
      if(library&&r.kind==="oneway"){
        const px=x+w/2;
        ctx.fillStyle="#402832";ctx.fillRect(px-1,y+16,2,20);ctx.fillRect(px-8,y+34,16,5);
        ctx.fillStyle="#ffeab2";ctx.fillRect(px-5,y+39,10,5);glow(ctx,px,y+43,25,"#ffbc5a");
      }
    }
  }
  for(const g of level.objects.abilityGate)drawShutter(ctx,g,run);
}
export function drawMissionMarkers(ctx,level,run,label,ready){
  const id=run.mission.id;
  if(id==="pool"){
    label(5090,507,"↑ ↑  +  DASH LARGO");
    for(const x of [START_X,level.goal.x]){
      for(let i=0;i<6;i++)for(let j=0;j<2;j++){
        ctx.fillStyle=(i+j)%2?"#273650":"#fff9db";ctx.fillRect(x-12+4*i,636+4*j,4,4);
      }
      drawMissionAsset(ctx,"race_flag",x-6,583,55,55);
      label(x,576,x===START_X?"SALIDA":"META");
    }
    return;
  }
  const t=level.objects.teacher[0];
  drawMissionAsset(ctx,run.mission.sprite,t.x-21,t.y-66,42,66);label(t.x,t.y-70,run.mission.teacher+" · E");
  for(const g of level.objects.abilityGate){
    if(g.sensor&&g.open===0)label(g.sensor.x-55,g.sensor.y-48,"B · BARRERA");
  }
  if(id==="garden"){
    for(const x of [150,330]){
      ctx.fillStyle="#252039";ctx.fillRect(x-18,698,36,6);ctx.fillStyle=run.flags.plates?"#97ffb6":"#ffc869";
      ctx.fillRect(x-16,698,32,3);label(x,674,x===150?"MISKY":"ALGODÓN");
    }
    if(!run.flags.claw)label(808,456,"GARRAS "+run.clawHits+"/3");
  }else if(id==="electronics"){
    ctx.fillStyle="#152e44";ctx.fillRect(990,508,20,20);
    ctx.fillStyle=run.flags.relay?"#85ffaf":"#ff6751";ctx.fillRect(994,512,12,12);
    label(1000,498,run.flags.relay?"RELÉ ACTIVO":"RELÉ · X");
  }else if(id==="library"){
    for(const b of level.objects.books)if(!run.flags[b.id]){
      const y=b.y-23+Math.sin(run.time*3)*3;
      glow(ctx,b.x,y,26,"#ffc763");drawMissionAsset(ctx,"book",b.x-16,y-16,32,32);
    }
    for(const [x,y,title] of [[390,1090,"← SALA OESTE"],[1280,1255,"ARCHIVO →"],[1640,325,"ALTILLO →"],[3040,785,"SALIDA →"]])label(x,y,title);
  }else if(id==="archive")label(605,348,"GALERÍA →");
  if(ready)label(level.goal.x-38,level.goal.y-30,"¡LISTO!");
}
