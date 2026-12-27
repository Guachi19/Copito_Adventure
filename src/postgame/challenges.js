// Side missions share the campaign's gravity, collisions and equipment.
export const RACE_LIMIT=45, WATER_Y=720, START_X=204, DIVE_TIME=1.12;
export const RACERS=["copito","misty","misky","algodon","suga"];
export const racerUnlocked=(id,f)=>id==="copito"||!!(id==="misty"?f.misty_roster:id==="suga"?f.suga:f.mouse_roster);
export function raceStatus(run,dt,feet,x,finish){
  if(!run.racing)return null;
  run.elapsed+=dt;
  const result=feet>=WATER_Y?"water":run.elapsed>=RACE_LIMIT?"timeout":x>=finish?"won":null;
  if(result)run.racing=false;
  return result;
}
export const DOOR_TIME=.46;
// The sensor looks left, through a finite cone. Only a live shield in clear
// view latches its door. Inventory and character flags play no part.
export function seesBarrier(sensor,actors,shieldTime,solids){
  if(shieldTime<=0)return false;
  return actors.some(a=>{
    const dx=sensor.x-(a.x+a.width/2),dy=a.y+a.height/2-sensor.y;
    if(dx<0||dx>128||Math.abs(dy)>17+dx*.42)return false;
    return !solids.some(r=>{
      if(r.kind==="oneway")return false;
      const start=Math.max(0,sensor.x-r.x-r.width),end=Math.min(dx,sensor.x-r.x);
      if(start>end)return false;
      const y1=sensor.y+dy*start/(dx||1),y2=sensor.y+dy*end/(dx||1);
      return Math.max(y1,y2)>=r.y&&Math.min(y1,y2)<=r.y+r.height;
    });
  });
}
export function advanceDoors(run,level,actors,shieldTime,dt){
  for(const g of level.objects.abilityGate){
    const task=g.properties.missionTask;
    if(g.sensor&&!run.flags[task]&&seesBarrier(g.sensor,actors,shieldTime,level.solid))run.flags[task]=true;
    if(run.flags[task])g.open=Math.min(1,g.open+dt/DOOR_TIME);
  }
}
