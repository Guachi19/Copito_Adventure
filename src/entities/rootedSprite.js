// Rooted poses in the coordinates of the existing idle sprite sheets. The
// vines wrap the torso and paws without concealing the pets' faces.
const POSES={
  copito:{fw:80,fh:56,
    back:[[[10,46],[3,40],[6,33],[3,27]],[[58,53],[68,48],[72,38]]],
    bands:[[[9,31],[20,34],[34,38],[48,37],[58,31]],[[12,44],[25,47],[41,45],[54,41]],[[20,28],[28,32],[31,49],[40,53],[48,49]]],
    leaves:[[6,32,-1],[24,35,-1],[55,38,1],[40,48,1],[70,40,1]],thick:5},
  misty:{fw:96,fh:80,w:60,h:50,top:-50,
    back:[[[20,65],[12,55],[16,48],[12,42]],[[66,67],[76,63],[82,53]]],
    bands:[[[27,45],[38,50],[53,52],[66,47]],[[24,58],[38,62],[55,61],[69,57]],[[35,42],[40,48],[43,64],[54,68]]],
    leaves:[[17,51,-1],[39,49,-1],[65,55,1],[53,66,1],[80,55,1]],thick:4},
  misky:{fw:56,fh:40,w:36,h:26,top:-23,
    back:[[[14,33],[8,29],[10,23]],[[36,34],[43,31],[46,24]]],
    bands:[[[16,23],[23,26],[33,26],[38,23]],[[15,31],[24,33],[35,31]],[[22,22],[26,26],[27,34]]],
    leaves:[[10,25,-1],[22,26,-1],[36,28,1],[43,26,1]],thick:3},
  algodon:{fw:56,fh:40,w:36,h:26,top:-23,
    back:[[[12,33],[7,27],[9,22]],[[37,34],[46,31],[49,24]]],
    bands:[[[15,24],[23,27],[34,27],[40,23]],[[14,31],[24,34],[36,31]],[[23,22],[27,26],[28,34]]],
    leaves:[[9,24,-1],[23,27,-1],[37,29,1],[46,26,1]],thick:3},
};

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
export function drawRootedSprite(ctx,actor,id,idleImage,backpack=null){
  const p=POSES[id]||POSES.copito;
  const h=p.h||actor.height,w=p.w||p.fw*h/p.fh,top=p.top??-h;
  ctx.save();
  ctx.translate(actor.x+actor.width/2,actor.y+actor.height);
  ctx.scale(actor.facing,1);
  ctx.translate(-w/2,top);
  ctx.scale(w/p.fw,h/p.fh);
  ctx.imageSmoothingEnabled=false;
  for(const points of p.back)vine(ctx,points,p.thick,true);
  if(idleImage?.complete&&idleImage.naturalWidth>=p.fw&&idleImage.naturalHeight>=p.fh){
    ctx.drawImage(idleImage,0,0,p.fw,p.fh,0,0,p.fw,p.fh);
  }else{
    ctx.fillStyle=id==="misty"?"#cbb9e1":"#f6f8ff";
    ctx.fillRect(p.fw*.28,p.fh*.30,p.fw*.44,p.fh*.55);
  }
  if(id==="copito"&&backpack?.complete&&backpack.naturalWidth){
    const scale=h/p.fh;
    ctx.drawImage(backpack,p.fw/2-15/scale,4/scale,15/scale,15/scale);
  }
  for(const points of p.bands)vine(ctx,points,p.thick);
  for(const [x,y,dir] of p.leaves)leaf(ctx,x,y,dir);
  ctx.restore();
}
