// Both ranged bot families keep a firing distance instead of rushing players.
// Hysteresis prevents oscillation at the edge of the retreat zone.
export const RETREAT_START=88;
export const RETREAT_END=128;
export const RETREAT_SPEED=92;
const centerX=a=>a.x+a.width/2;
const feet=a=>a.y+a.height;
const overlap=(a,b)=>a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;

export function rangedTactics(bot,actors,surfaces,distanceX,range){
  const target=actors.map(actor=>({actor,dx:distanceX(centerX(actor),centerX(bot))}))
    .filter(({actor,dx})=>Math.abs(dx)<=range&&Math.abs(feet(actor)-feet(bot))<=36)
    .sort((a,b)=>Math.abs(a.dx)-Math.abs(b.dx))[0];
  if(!target)return null;
  const direction=Math.abs(target.dx)>1?Math.sign(target.dx):bot.direction||1;
  const retreat=Math.abs(target.dx)<(bot.rangedRetreat?RETREAT_END:RETREAT_START);
  const back=-direction;
  const probe=centerX(bot)+back*(bot.width/2+4);
  const grounded=surfaces.some(c=>Math.abs(c.y-feet(bot))<=2&&centerX(bot)>=c.x&&centerX(bot)<c.x+c.width);
  const safe=grounded&&surfaces.some(c=>Math.abs(c.y-feet(bot))<=2&&probe>=c.x&&probe<c.x+c.width)
    &&!surfaces.some(c=>c.kind==="solid"&&overlap({...bot,x:bot.x+back*4},c));
  return {target:target.actor,direction,retreat:retreat&&safe,vx:retreat&&safe?back*RETREAT_SPEED:0};
}
