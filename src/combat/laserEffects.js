// Shared world-space beam geometry and rendering for cameras and Alcidesbots.
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));

export function laserHitsActor(laser, actor){
  const p={x:actor.x+actor.width/2,y:actor.y+actor.height/2};
  const dx=laser.target.x-laser.origin.x,dy=laser.target.y-laser.origin.y;
  const u=clamp(((p.x-laser.origin.x)*dx+(p.y-laser.origin.y)*dy)/(dx*dx+dy*dy||1),0,1);
  return Math.hypot(p.x-laser.origin.x-u*dx,p.y-laser.origin.y-u*dy)<=Math.min(actor.width,actor.height)/2+5;
}

// Clip to the first solid surface, including closed gates. One-way platforms
// are intentionally transparent to beams, just as they are to lateral movement.
export function clipLaser(origin,target,surfaces){
  const dx=target.x-origin.x,dy=target.y-origin.y;
  let end=1;
  for(const c of surfaces){
    if(c.kind==="oneway")continue;
    let enter=0,exit=end;
    for(const [p,d,min,max] of [[origin.x,dx,c.x,c.x+c.width],[origin.y,dy,c.y,c.y+c.height]]){
      if(Math.abs(d)<1e-9){if(p<min||p>max){enter=1;exit=0;break;}continue;}
      const a=(min-p)/d,b=(max-p)/d;
      enter=Math.max(enter,Math.min(a,b));exit=Math.min(exit,Math.max(a,b));
      if(exit<enter)break;
    }
    if(exit>=enter&&enter<=end)end=enter;
  }
  return {x:origin.x+dx*end,y:origin.y+dy*end,blocked:end<1-1e-8};
}

export function drawLaserBeam(ctx,laser,firing){
  ctx.save();
  ctx.strokeStyle=firing?"#ff497b":"#f5ab38";ctx.lineWidth=firing?7:2;
  ctx.setLineDash?.(firing?[]:[7,5]);ctx.beginPath();ctx.moveTo(laser.origin.x,laser.origin.y);ctx.lineTo(laser.target.x,laser.target.y);ctx.stroke();
  ctx.setLineDash?.([]);ctx.strokeStyle=firing?"#fff0fd":"#ffde86";ctx.lineWidth=2;
  if(firing){
    ctx.beginPath();ctx.moveTo(laser.origin.x,laser.origin.y);ctx.lineTo(laser.target.x,laser.target.y);ctx.stroke();
  }
  ctx.beginPath();ctx.arc(laser.target.x,laser.target.y,12,0,Math.PI*2);ctx.stroke();
  ctx.restore();
}
