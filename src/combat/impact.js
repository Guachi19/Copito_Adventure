// Visual state only. Colliders, damage timers and knockback never move with the art.
const impacts=new WeakMap();
export function markImpact(target,direction){
  impacts.set(target,{at:performance.now(),direction:Math.sign(direction)||1});
}
export function recoil(target){
  const hit=impacts.get(target);
  if(!hit)return 0;
  const k=(performance.now()-hit.at)/235;
  return k>=1?0:Math.round(hit.direction*4*(1-k)*Math.sin(5*Math.PI*k));
}
export function recentImpact(target){
  const hit=impacts.get(target);
  return !!hit&&performance.now()-hit.at<145;
}
export function withFlash(ctx,target,paint){
  if(!recentImpact(target))return paint();
  ctx.save();
  try{
    // A red silhouette with the original alpha, including transparent sprite margins.
    ctx.filter="brightness(.6) sepia(1) saturate(20) hue-rotate(332deg) brightness(1.05)";
    paint();
  }finally{ctx.restore();}
}
