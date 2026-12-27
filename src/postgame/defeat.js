// A deterministic, non-blocking cinematic. No timers run outside the game loop.
export const RESPAWN_IMMUNITY=2;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const wrap=(x,w)=>((x%w)+w)%w;
export function createDefeatMotion({from,to,actors,wrapWidth=0,roomChange=false,reduced=false,restoreHealth=false,message=""}){
  const dx=wrapWidth?wrap(to.x-from.x+wrapWidth/2,wrapWidth)-wrapWidth/2:to.x-from.x;
  const dy=to.y-from.y;
  const collapse=reduced ? .42 : .78;
  const pan=reduced ? .65 : roomChange ? 1.05 : clamp(.92+Math.hypot(dx,dy)/1700,.92,1.75);
  const settle=.24;
  return {from,to,actors,wrapWidth,roomChange,reduced,restoreHealth,message,dx,dy,age:0,collapse,pan,settle,
    total:collapse+pan+settle,transferred:false};
}
export function defeatView(m){
  const elapsed=m.age;
  if(elapsed<m.collapse){
    const t=elapsed/m.collapse;
    return {phase:"collapse",camera:{...m.from},poseAlpha:1-smooth((t-.43)/.57),poseProgress:smooth(t/.75),dim:.12*smooth(t),black:0,bars:smooth(t/.35)};
  }
  const t=clamp((elapsed-m.collapse)/m.pan,0,1),k=smooth(t);
  const cut=m.roomChange||m.reduced;
  const black=cut?Math.sin(Math.PI*t)**.55:0;
  const x=cut?(t<.5?m.from.x:m.to.x):m.from.x+m.dx*k;
  const y=cut?(t<.5?m.from.y:m.to.y):m.from.y+m.dy*k;
  if(elapsed<m.collapse+m.pan){
    return {phase:"travel",camera:{x:m.wrapWidth?wrap(x,m.wrapWidth):x,y},poseAlpha:0,poseProgress:1,
      dim:.12+.13*Math.sin(Math.PI*t),black,bars:1,transfer:cut&&t>=.5};
  }
  const wait=clamp((elapsed-m.collapse-m.pan)/m.settle,0,1);
  return {phase:"settle",camera:{...m.to},poseAlpha:0,poseProgress:1,dim:.12*(1-wait),black:0,bars:1-wait,transfer:cut};
}
export function advanceDefeatMotion(m,dt){
  m.age=Math.min(m.total,m.age+Math.max(0,dt));
  return {...defeatView(m),done:m.age>=m.total};
}
// Non-graphic screen-space framing; the moving camera remains visible.
export function drawDefeatOverlay(ctx,m,width,height){
  const view=defeatView(m);
  ctx.save();
  ctx.fillStyle="#15202a";ctx.globalAlpha=view.dim;ctx.fillRect(0,0,width,height);
  const bar=Math.round(height*.055*view.bars);
  ctx.globalAlpha=.92;ctx.fillStyle="#121823";
  if(bar){ctx.fillRect(0,0,width,bar);ctx.fillRect(0,height-bar,width,bar);}
  if(view.black>0){ctx.globalAlpha=view.black;ctx.fillRect(0,0,width,height);}
  ctx.restore();
}
