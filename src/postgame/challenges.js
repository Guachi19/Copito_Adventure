// The library uses a seeded, fully connected maze. Books are placed at
// three distinct dead ends, never inside a wall.
export const RACE_LIMIT=45, WATER_Y=720, POOL_SPEED_BONUS=1.15;
export const MAZE_W=19,MAZE_H=11;
export function createMaze(){
  const cells=Array.from({length:MAZE_H},()=>Array(MAZE_W).fill(1)),stack=[[1,1]];let seed=624;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  cells[1][1]=0;
  while(stack.length){
    const [x,y]=stack.at(-1);
    const next=[[2,0],[-2,0],[0,2],[0,-2]].map(([dx,dy])=>[x+dx,y+dy]).filter(([nx,ny])=>nx>0&&ny>0&&nx<MAZE_W-1&&ny<MAZE_H-1&&cells[ny][nx]);
    if(!next.length){stack.pop();continue;}
    const [nx,ny]=next[Math.floor(random()*next.length)];cells[(y+ny)/2][(x+nx)/2]=cells[ny][nx]=0;stack.push([nx,ny]);
  }
  const exit={x:MAZE_W-2,y:MAZE_H-2},books=[];
  for(let y=1;y<MAZE_H-1;y+=2)for(let x=1;x<MAZE_W-1;x+=2){
    if(x===1&&y===1||x===exit.x&&y===exit.y)continue;
    if([[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>!cells[y+dy][x+dx]).length===1)books.push({x,y,found:false});
  }
  const queue=[[1,1]],prev=new Map([["1,1",null]]),key=(x,y)=>x+","+y;
  for(let i=0;i<queue.length;i++){const [x,y]=queue[i];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=key(nx,ny);if(cells[ny]?.[nx]===0&&!prev.has(k)){prev.set(k,[x,y]);queue.push([nx,ny]);}}}
  const path=[];for(let c=[exit.x,exit.y];c;c=prev.get(key(...c)))path.unshift(c);
  const cellAt=i=>({x:path[i][0],y:path[i][1]});
  const a=Math.max(3,Math.floor(path.length*.30)),b=Math.max(a+3,Math.floor(path.length*.65));
  return {cells,x:1.5,y:1.5,exit,books:books.filter((_,i)=>i===0||i===Math.floor(books.length/2)||i===books.length-1).slice(0,3),shieldGate:cellAt(a),relayGate:cellAt(b),relay:cellAt(b-1),shieldPassed:false,relayOn:false,facing:[1,0],shot:null};
}
export function stepMaze(maze,dx,dy,dt,speed=4.5,shield=false){
  const n=Math.hypot(dx,dy)||1,r=.22;
  if(dx||dy)maze.facing=Math.abs(dx)>=Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)];
  const safe=(x,y)=>[-r,r].every(a=>[-r,r].every(b=>{
    const xx=Math.floor(x+a),yy=Math.floor(y+b);
    if(maze.cells[yy]?.[xx]!==0)return false;
    if(xx===maze.shieldGate.x&&yy===maze.shieldGate.y&&!maze.shieldPassed&&!shield)return false;
    return !(xx===maze.relayGate.x&&yy===maze.relayGate.y&&!maze.relayOn);
  }));
  const x=maze.x+dx/n*speed*dt,y=maze.y+dy/n*speed*dt;
  if(safe(x,maze.y))maze.x=x;if(safe(maze.x,y))maze.y=y;
  if(shield&&Math.floor(maze.x)===maze.shieldGate.x&&Math.floor(maze.y)===maze.shieldGate.y)maze.shieldPassed=true;
  for(const b of maze.books)if(Math.hypot(maze.x-b.x-.5,maze.y-b.y-.5)<.48)b.found=true;
  return maze.shieldPassed&&maze.relayOn&&maze.books.every(b=>b.found)&&Math.hypot(maze.x-maze.exit.x-.5,maze.y-maze.exit.y-.5)<.48;
}
export function shootMazeRelay(maze){
  const [dx,dy]=maze.facing;let x=maze.x,y=maze.y,hit=false;
  for(let i=0;i<50;i++){x+=dx*.1;y+=dy*.1;const cx=Math.floor(x),cy=Math.floor(y);if(maze.cells[cy]?.[cx]!==0)break;
    if(cx===maze.shieldGate.x&&cy===maze.shieldGate.y&&!maze.shieldPassed)break;
    if(cx===maze.relay.x&&cy===maze.relay.y){maze.relayOn=true;hit=true;break;}
    if(cx===maze.relayGate.x&&cy===maze.relayGate.y&&!maze.relayOn)break;
  }
  maze.shot={x,y,time:.16};return hit;
}
export function raceStatus(run,dt,feet,x,finish){
  if(!run.racing)return null;
  run.elapsed+=dt;
  if(feet>WATER_Y||run.elapsed>=RACE_LIMIT){run.racing=false;return "lost";}
  if(x>=finish&&run.flags.jump&&run.flags.dash){run.racing=false;return "won";}
  return null;
}
