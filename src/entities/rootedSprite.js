import {markImpact,withFlash,recentImpact} from "../combat/impact.js";

// The rooted state is a dedicated animated pose. It reuses the pets' original
// hurt art (squeezed eyes, startled mouth and raised paws). Restraints are
// composited once at native resolution, never pixel by pixel during a hit.
const POSES={
  copito:{fw:96,fh:80,anchor:72,
    frames:[
      {back:[[[26,60],[16,57],[15,46],[19,40]],[[65,67],[79,60],[82,51]]],
       bands:[[[27,44],[38,48],[50,50],[64,46]],[[27,55],[39,59],[53,60],[63,56]],[[37,43],[39,51],[46,59],[55,64]],[[53,65],[63,67],[73,65]]],
       leaves:[[17,47,-1],[34,49,-1],[62,48,1],[46,59,1],[73,65,1]]},
      {back:[[[25,58],[16,54],[14,44]],[[61,63],[77,60],[82,51]]],
       bands:[[[24,42],[36,46],[50,47],[63,43]],[[25,53],[37,57],[51,58],[61,53]],[[36,41],[39,49],[47,57],[55,61]],[[54,61],[62,65],[70,59],[75,56]]],
       leaves:[[16,46,-1],[34,46,-1],[60,45,1],[45,56,1],[75,56,1]]}
    ],mouth:[79,31],thick:4},
  misty:{fw:96,fh:80,w:60,h:50,anchor:80,
    frames:[{back:[[[25,62],[16,58],[12,53],[15,46]],[[65,68],[78,62],[82,54]]],
      bands:[[[28,44],[39,48],[51,51],[65,49]],[[27,54],[41,58],[56,60],[68,57]],[[35,43],[39,50],[45,62],[53,66]],[[54,63],[66,68],[74,65]]],
      leaves:[[15,52,-1],[37,47,-1],[65,53,1],[51,64,1],[78,61,1]]}],mouth:[84,44],thick:4},
  misky:{fw:56,fh:40,w:36,h:26,anchor:35.4,
    frames:[{back:[[[20,32],[12,29],[10,23]],[[32,34],[43,30],[45,24]]],
      bands:[[[20,21],[24,24],[31,26],[36,23]],[[18,29],[25,32],[34,31]],[[23,21],[25,27],[29,33]],[[28,32],[35,34]]],
      leaves:[[12,24,-1],[23,24,-1],[35,26,1],[40,30,1]]}],mouth:[42,17],thick:3},
  algodon:{fw:56,fh:40,w:36,h:26,anchor:35.4,
    frames:[{back:[[[20,32],[13,28],[12,22]],[[32,34],[43,30],[46,24]]],
      bands:[[[20,20],[25,24],[32,25],[37,23]],[[19,28],[25,31],[34,31]],[[24,21],[26,27],[29,33]],[[28,32],[35,34]]],
      leaves:[[12,23,-1],[24,24,-1],[36,26,1],[43,28,1]]}],mouth:[43,17],thick:3},
};
const cycle=[0,1,0,0,1,0];

function pixelLine(ctx,points,width,color,dy=0){
  ctx.fillStyle=color;
  for(let i=1;i<points.length;i++){
    const [x0,y0]=points[i-1], [x1,y1]=points[i];
    const steps=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);
    for(let j=0;j<=steps;j++){
      const x=Math.round(x0+(x1-x0)*j/steps);
      const y=Math.round(y0+(y1-y0)*j/steps)+dy;
      ctx.fillRect(x-Math.floor(width/2),y-Math.floor(width/2),width,width);
    }
  }
}
function vine(ctx,points,width,behind=false){
  pixelLine(ctx,points,width+2,behind?"#203f2d":"#25452c");
  pixelLine(ctx,points,width,behind?"#39613c":"#4f823e");
  pixelLine(ctx,points,1,behind?"#608447":"#a4c76b",-1);
}
function leaf(ctx,x,y,dir){
  ctx.save();ctx.translate(x,y);ctx.scale(dir,1);
  ctx.fillStyle="#29482d";ctx.fillRect(0,-3,6,4);ctx.fillRect(3,-5,5,4);ctx.fillRect(7,-6,2,3);
  ctx.fillStyle="#7ead4d";ctx.fillRect(1,-2,5,2);ctx.fillRect(4,-4,3,3);
  ctx.fillStyle="#bddc78";ctx.fillRect(4,-4,2,1);
  ctx.restore();
}
// Short, hand-pixeled effort marks around the muzzle and a moving sweat drop.
function complaint(ctx,p,beat){
  if(beat===4||beat===5)return;
  const [x,y]=p.mouth,m=p.fw<80?1:2,spread=beat===1||beat===2?m:0;
  ctx.fillStyle="#553b33";
  ctx.fillRect(x+m,y-6*m-spread,4*m,m*2);
  ctx.fillRect(x+3*m,y-2*m,4*m,m*2);
  ctx.fillStyle="#ffe5a5";
  ctx.fillRect(x+2*m,y-6*m-spread,2*m,m);
  ctx.fillRect(x+4*m,y-2*m,2*m,m);
  if(beat<3){
    const sx=x-5*m,sy=y-11*m+beat*m;
    ctx.fillStyle="#326d84";ctx.fillRect(sx,sy,m*2,m*4);
    ctx.fillStyle="#a9e9fa";ctx.fillRect(sx+m,sy+m,m,m*2);
  }
}
// Eight transparent pixels preserve the muzzle's effort marks and leaf tips
// that can extend beyond the original frame. Five variants, six frames each:
// Copito with/without backpack, Misty, Misky and Algodón.
const PAD=8, framesByPet=new Map();
const pulseAt=[0,1,-1,1,0,-1], bobAt=[0,-1,0,-1,0,0];
const frameAt=(p,beat)=>p.frames.length>1?cycle[beat]:0;
const keyFor=(id,pack)=>id==="copito"&&pack?"copito:backpack":id;

function drawBody(ctx,p,id,frame,scale,hurtImage,idleImage,backpack){
  if(hurtImage?.complete&&hurtImage.naturalWidth>=p.fw&&hurtImage.naturalHeight>=p.fh){
    const f=Math.min(frame,Math.floor(hurtImage.naturalWidth/p.fw)-1);
    ctx.drawImage(hurtImage,f*p.fw,0,p.fw,p.fh,0,0,p.fw,p.fh);
  }else if(idleImage?.complete&&idleImage.naturalWidth){
    if(id==="copito")ctx.drawImage(idleImage,0,0,80,56,8,16,80,56);
    else ctx.drawImage(idleImage,0,0,p.fw,p.fh,0,0,p.fw,p.fh);
  }else{
    ctx.fillStyle=id==="misty"?"#cbb9e1":"#f6f8ff";
    ctx.fillRect(p.fw*.28,p.fh*.30,p.fw*.44,p.fh*.55);
  }
  if(id==="copito"&&backpack?.complete&&backpack.naturalWidth){
    ctx.drawImage(backpack,p.fw/2-15/scale,16+4/scale,15/scale,15/scale);
  }
}

function surface(p){
  const canvas=document.createElement("canvas");
  canvas.width=p.fw+PAD*2;canvas.height=p.fh+PAD*2;
  const ctx=canvas.getContext("2d");
  if(!ctx)throw new Error("Canvas 2D unavailable");
  ctx.imageSmoothingEnabled=false;
  return {canvas,ctx};
}

function bakeFrame(id,p,beat,scale,hurtImage,idleImage,backpack){
  const {canvas,ctx}=surface(p);
  const frame=frameAt(p,beat),pose=p.frames[frame],pulse=pulseAt[beat];
  ctx.translate(PAD,PAD);
  for(const points of pose.back)vine(ctx,points,p.thick,true);
  drawBody(ctx,p,id,frame,scale,hurtImage,idleImage,backpack);
  for(const points of pose.bands)vine(ctx,points,p.thick);
  for(const [i,[x,y,dir]] of pose.leaves.entries())leaf(ctx,x,y+(i%2?pulse:0),dir);
  complaint(ctx,p,beat);
  // Tint on the tiny auxiliary canvas, not the screen canvas. Applying a
  // filter to every individual vine pixel was particularly costly on impact.
  const hit=surface(p);
  // Use the common impact painter on a temporary target to match its tint.
  const preview={};markImpact(preview,1);
  withFlash(hit.ctx,preview,()=>hit.ctx.drawImage(canvas,0,0));
  return {normal:canvas,hit:hit.canvas};
}

/** Called during startup/map loading, including the backpack variant. */
export async function preloadRootedSprites(sources){
  await Promise.all(sources.map(async ({id,hurtImage,idleImage,backpack=null,actorHeight=25.6})=>{
    const p=POSES[id];if(!p)return;
    await Promise.allSettled([hurtImage,idleImage,backpack].filter(Boolean).map(async image=>image.decode?.()));
    const scale=p.h?p.h/p.fh:actorHeight/56;
    for(const pack of backpack?[null,backpack]:[null]){
      try{
        const frames=cycle.map((_,beat)=>bakeFrame(id,p,beat,scale,hurtImage,idleImage,pack));
        framesByPet.set(keyFor(id,pack),frames);
      }catch{
        // Missing/broken canvas support must never prevent the game loading.
        // The live path below has a bounded fallback, with no pixel loops.
      }
    }
  }));
}

export function drawRootedSprite(ctx,actor,id,hurtImage,idleImage,backpack=null){
  const p=POSES[id]||POSES.copito,trap=actor.rootTrap;
  const t=trap?.age||0,reeling=Boolean(trap?.reeling);
  const beat=Math.floor(t*(reeling?10:6))%cycle.length;
  const h=p.h||actor.height*p.fh/56,w=p.w||p.fw*h/p.fh;
  const scale=h/p.fh,pulse=pulseAt[beat],bob=bobAt[beat];
  const flashing=recentImpact(actor);
  const cached=framesByPet.get(keyFor(id,backpack))?.[beat];
  // Same anchor, rotation, recoil and timing as the original pose.
  ctx.save();ctx.filter="none";
  ctx.translate(actor.x+actor.width/2,actor.y+actor.height);
  ctx.scale(trap?.side||actor.facing,1);
  if(reeling&&actor.grounded&&Math.abs(actor.vx)>8){
    const x=actor.width/2+2+(beat%3)*2;
    ctx.fillStyle=flashing?"#cb3940":"#ae9572";ctx.fillRect(x,-1,3,1);
    ctx.fillStyle=flashing?"#ff7368":"#d4bd98";ctx.fillRect(x+4,-2-(beat%2),2,1);
  }
  ctx.translate(pulse*scale,bob*scale);
  ctx.rotate((reeling ? .075 : .025)+pulse*.035);
  ctx.scale(1+pulse*.018,1-pulse*.018);
  ctx.translate(-w/2,-p.anchor*scale);
  ctx.scale(w/p.fw,scale);ctx.imageSmoothingEnabled=false;
  if(cached){
    ctx.drawImage(flashing?cached.hit:cached.normal,-PAD,-PAD);
  }else{
    // Only used if the auxiliary canvas cannot be prepared. Keep the real
    // hurt pose and simple restraints; do not build a cache during gameplay.
    drawBody(ctx,p,id,frameAt(p,beat),scale,hurtImage,idleImage,backpack);
    ctx.fillStyle=flashing?"#e65255":"#4f823e";
    ctx.fillRect(p.fw*.28,p.fh*.55,p.fw*.43,p.thick);
    ctx.fillRect(p.fw*.26,p.fh*.69,p.fw*.45,p.thick);
  }
  ctx.restore();
}
