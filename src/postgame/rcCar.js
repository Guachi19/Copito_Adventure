// One car per activation, each enemy can be hit once. A swept step prevents
// tunnelling through thin walls or skipping targets at low frame rates.
export const RC_DAMAGE=5,RC_COOLDOWN=8,RC_SPEED=390;
export function createRcCar(x,feet,direction){
  return {x,feet,direction:direction<0?-1:1,travel:0,hitIds:[],done:false};
}
export function stepRcCar(car,dt,solids,enemies,hasSupport,maxTravel=3200){
  if(car.done)return [];
  const start=car.x,next=start+car.direction*RC_SPEED*dt;
  let stop=next,hitWall=false;
  for(const r of solids){
    if(r.kind==="oneway"||r.y>=car.feet-1||r.y+r.height<=car.feet-13)continue;
    const edge=car.direction>0?r.x-12:r.x+r.width+12;
    if(car.direction>0?edge>=start-1&&edge<=stop:edge<=start+1&&edge>=stop){stop=edge;hitWall=true;}
  }
  const hits=[];
  for(const e of enemies){
    if(!e.alive||car.hitIds.includes(e.id)||e.y>=car.feet||e.y+e.height<car.feet-15)continue;
    if(e.x<=Math.max(start,stop)+12&&e.x+e.width>=Math.min(start,stop)-12){car.hitIds.push(e.id);hits.push(e);}
  }
  car.travel+=Math.abs(stop-start);car.x=stop;
  car.done=hitWall||!hasSupport(stop,car.feet)||car.travel>=maxTravel;
  return hits;
}
