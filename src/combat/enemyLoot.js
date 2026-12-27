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
  const x=enemy.x+enemy.width/2-4,y=enemy.y+enemy.height-16;
  const homeX=Number.isFinite(enemy.spawnX)?enemy.spawnX+enemy.width/2-4:x;
  const homeY=Number.isFinite(enemy.spawnY)?enemy.spawnY+enemy.height-16:y;
  return Array.from({length:count},(_,i)=>({
    x,y,width:8,height:10,vx:count===1?0:(i/(count-1)-.5)*160,
    vy:-100-(i%3)*38,value:denomination,age:0,grounded:false,rest:false,homeX,homeY
  }));
}
export function restoreEnemyLoot(saved){
  const result=new Map();
  if(!saved||typeof saved!=="object")return result;
  for(const [area,coins] of Object.entries(saved)){
    if(!Array.isArray(coins))continue;
    const valid=coins.filter(c=>c&&[c.x,c.y,c.vx,c.vy,c.age,c.homeX,c.homeY].every(Number.isFinite)&&[1,5,10].includes(c.value))
      .map(c=>({...c,width:8,height:10,rest:Boolean(c.rest),grounded:Boolean(c.grounded)}));
    if(valid.length)result.set(area,valid);
  }
  return result;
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
    c.vx*=.48;
    if(falling>85)c.vy=-falling*.35;
    else{c.vx=0;c.vy=0;c.rest=true;}
  }
  if(c.y>worldHeight-95){
    // A kill over a void should never destroy its reward.
    c.x=c.homeX;c.y=c.homeY;c.vx=0;c.vy=0;c.rest=true;
  }
}
export function drawEnemyCoin(ctx,c,time){
  const x=Math.round(c.x+c.width/2), y=Math.round(c.y+c.height/2);
  // Crisp pixel art, with a subtle spinning highlight instead of a flat square.
  const width=[8,6,4,6][Math.floor(time/110)%4];
  ctx.fillStyle="#78502f";ctx.fillRect(x-width/2,y-4,width,8);
  ctx.fillRect(x-width/2+1,y-5,width-2,10);
  ctx.fillStyle="#d69a36";ctx.fillRect(x-width/2+1,y-3,width-2,6);
  ctx.fillStyle="#ffe19a";ctx.fillRect(x-width/2+1,y-4,Math.max(1,width-3),2);
  if(width>=6){ctx.fillStyle="#fff1bd";ctx.fillRect(x-width/2+2,y-2,1,4);}
  if(c.value>1){
    ctx.save();ctx.font="bold 9px system-ui";ctx.textAlign="center";ctx.lineWidth=2;
    ctx.strokeStyle="#273631";ctx.strokeText("×"+c.value,x,y-8);ctx.fillStyle="#ffe59a";ctx.fillText("×"+c.value,x,y-8);ctx.restore();
  }
}
