// One economy for campaign, secret rooms, side missions and assembled summons.
export function enemyCoinReward(kind){
  switch(kind){
    case "husky": case "husky_puppy": return 3;
    case "alcidesbot_melee": return 4;
    case "alcidesbot_laser": case "alcidesbot_planter": return 5;
    case "professor": case "cafeteria": return 50;
    case "alcides": return 120;
    default: return 0; // Training dummies and unassembled capsules are not enemies.
  }
}
export function createEnemyLoot(enemy){
  const total=enemyCoinReward(enemy.kind);
  if(!total)return [];
  const denomination=total>=100?10:total>=50?5:1;
  const count=total/denomination;
  const x=enemy.x+enemy.width/2-4,y=enemy.y+enemy.height*.45-8;
  const homeX=Number.isFinite(enemy.spawnX)?enemy.spawnX+enemy.width/2-4:x;
  const homeY=Number.isFinite(enemy.spawnY)?enemy.spawnY+enemy.height-16:y;
  return Array.from({length:count},(_,i)=>({
    x,y,width:8,height:10,vx:count===1?0:(i/(count-1)-.5)*218,
    vy:-220-(i%3)*35,value:denomination,age:0,grounded:false,rest:false,firstLandAt:null,homeX,homeY
  }));
}
export function restoreEnemyLoot(saved){
  const result=new Map();
  if(!saved||typeof saved!=="object")return result;
  for(const [area,coins] of Object.entries(saved)){
    if(!Array.isArray(coins))continue;
    const valid=coins.filter(c=>c&&[c.x,c.y,c.vx,c.vy,c.age,c.homeX,c.homeY].every(Number.isFinite)&&[1,5,10].includes(c.value))
      .map(c=>({...c,width:8,height:10,rest:Boolean(c.rest),grounded:Boolean(c.grounded),firstLandAt:Number.isFinite(c.firstLandAt)?c.firstLandAt:(c.rest?Math.max(0,c.age-.3):null)}));
    if(valid.length)result.set(area,valid);
  }
  return result;
}
// Even if a pet or magnet stands on the drop, show the arc, the first
// platform collision and a visible section of rebound before collection.
export function enemyCoinReady(c){
  return c.age>=.9&&(c.rest||(Number.isFinite(c.firstLandAt)&&c.age-c.firstLandAt>=.24));
}
// Use the same solid/one-way collision rules as the pets. A rested coin does
// not run the collision solver every frame; the magnet can wake it up.
export function advanceEnemyCoin(c,dt,move,worldHeight){
  c.age+=dt;
  if(c.rest)return;
  c.vy=Math.min(680,c.vy+850*dt);
  const falling=c.vy;
  move(c,dt);
  if(c.grounded){
    if(c.firstLandAt===null)c.firstLandAt=c.age;
    c.vx*=.55;
    if(falling>85)c.vy=-falling*.52;
    else{c.vx=0;c.vy=0;c.rest=true;}
  }
  if(c.y>worldHeight-95){
    // A kill over a void should never destroy its reward.
    c.x=c.homeX;c.y=c.homeY;c.vx=0;c.vy=0;c.rest=true;c.firstLandAt??=c.age;
  }
}
export function drawEnemyCoin(ctx,c,time){
  // The rendered coin is bigger than its collider, anchored to its feet.
  // A dark outline, bright gold face and glint remain legible at scout zoom.
  const x=Math.round(c.x+c.width/2), y=Math.round(c.y+c.height-7);
  const width=[12,10,8,10][Math.floor(time/140)%4];
  const left=x-width/2;
  ctx.fillStyle="#78502f";ctx.fillRect(left,y-5,width,10);
  ctx.fillRect(left+2,y-7,width-4,14);
  ctx.fillStyle="#d69a36";ctx.fillRect(left+1,y-4,width-2,8);
  ctx.fillRect(left+3,y-6,width-6,12);
  ctx.fillStyle="#ffe19a";ctx.fillRect(left+2,y-5,width-4,3);
  ctx.fillRect(left+1,y-2,2,5);
  ctx.fillStyle="#fff1bd";ctx.fillRect(left+3,y-4,2,2);
  ctx.fillStyle="#ae7427";ctx.fillRect(left+width-3,y-1,2,5);
  if(!c.rest&&c.age<1.15){
    const phase=(time+Math.round(c.homeX)*13)%630;
    if(phase<210){
      ctx.fillStyle="#fff4c8";ctx.fillRect(x+width/2+3,y-7,1,5);ctx.fillRect(x+width/2+1,y-5,5,1);
    }
  }
  if(c.value>1){
    ctx.save();ctx.font="bold 10px system-ui";ctx.textAlign="center";ctx.lineWidth=2;
    ctx.strokeStyle="#273631";ctx.strokeText("×"+c.value,x,y-10);ctx.fillStyle="#ffe59a";ctx.fillText("×"+c.value,x,y-10);ctx.restore();
  }
}
