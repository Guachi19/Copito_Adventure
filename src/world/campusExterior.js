// Pixel-art campus exterior. All positions are in a shared 480 x 270 grid.
// Layout is an artistic adaptation of the reference campus map, not a survey.
export const CAMPUS_WIDTH=480,CAMPUS_HEIGHT=270;
const building=(id,label,short,x,y,w,h,gate,reason,style)=>({id,label,short,x,y,w,h,door:{x:x+Math.floor(w/2),y:y+h+7},gate,reason,style});
export const CAMPUS_BUILDINGS=[
  building("bloque_19","Bloque 19","19",163,47,64,30,"b16_permit_b19","Consigue los permisos del Bloque 19","brick"),
  building("bloque_16","Bloque 16","16",130,94,54,29,"b14_coliseo_clue","Encuentra la mochila de Xamantha en el Bloque 14","glass"),
  building("bloque_14","Bloque 14","14",87,132,50,29,"b20_clue","Encuentra la manilla del Bloque 20","brick"),
  building("bloque_20","Bloque 20","20",133,179,48,26,"b21_key","Consigue la llave del Bloque 20","brick"),
  building("bloque_21","Bloque 21","21",196,162,55,34,"food","Desbloquea la comida en Ágora","glass"),
  building("agora","Ágora","ÁGORA",235,108,58,28,null,"","plaza"),
  building("coliseo","Coliseo","COLISEO",359,167,70,39,"b14_coliseo_clue","Encuentra la mochila de Xamantha en el Bloque 14","arena"),
  building("intercampus","Intercampus","BUS",254,210,53,20,"intercampus_unlocked","Habla con Julián en el Coliseo","bus"),
  building("bloque_24","Bloque 24","24",267,158,43,30,null,"","glass"),
  building("bloque_25","Bloque 25","25",316,207,35,21,null,"","brick"),
  building("biblioteca","Biblioteca","BIBLIO",299,91,50,32,null,"","library"),
  building("piscina","Piscina","PISCINA",368,122,55,27,"story_b19_reunion","Completa la historia y reúnete con Xamantha","pool"),
  building("porteria","Portería","ENTRADA",57,179,38,18,null,"","gate")
];
const byId=new Map(CAMPUS_BUILDINGS.map(b=>[b.id,b]));
export const campusBuilding=id=>byId.get(id);
// The exterior paths remain open, but an entrance must honor its story flag.
export function campusAccessReason(id,flags={}){
  const building=byId.get(id);
  if(!building)return "Entrada desconocida";
  if(id==="piscina")return flags.b19_alcides_defeated&&flags.story_b19_reunion?"":building.reason;
  if(building.gate&&!flags[building.gate])return building.reason;
  if(id==="bloque_16"&&!flags.misty_roster&&!flags.mouse_roster)
    return "Copito espera aquí. Rescata a Misty o a los ratones.";
  return "";
}
export function campusCanEnter(id,flags={}){
  return campusAccessReason(id,flags)==="";
}
const boundary=[[37,146],[62,91],[121,24],[251,22],[330,51],[399,111],[462,184],[467,222],[374,245],[196,244],[84,212],[39,180]];
function inPolygon(x,y){
  let inside=false;
  for(let i=0,j=boundary.length-1;i<boundary.length;j=i++){
    const [xi,yi]=boundary[i],[xj,yj]=boundary[j];
    if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside;
  }
  return inside;
}
export function campusWalkable(x,y){
  if(!Number.isFinite(x)||!Number.isFinite(y)||!inPolygon(x,y))return false;
  return !CAMPUS_BUILDINGS.some(b=>x>b.x-3&&x<b.x+b.w+3&&y>b.y-3&&y<b.y+b.h+3);
}
export function makeCampusWalk(area,exitId){
  const b=campusBuilding(area);if(!b)return null;
  return {x:b.door.x,y:b.door.y+3,fromArea:area,fromExit:exitId||null,facing:1,moving:false,walkFrame:0};
}
export function restoreCampusWalk(state,area){
  if(!state||state.fromArea!==area||!campusBuilding(area))return null;
  const w=makeCampusWalk(area,typeof state.fromExit==="string"?state.fromExit:null);
  if(campusWalkable(state.x,state.y)){w.x=state.x;w.y=state.y;}
  return w;
}
export function nearestCampusDoor(w,radius=15){
  let nearest=null,best=radius;
  for(const b of CAMPUS_BUILDINGS){const d=Math.hypot(w.x-b.door.x,w.y-b.door.y);if(d<=best){nearest=b;best=d;}}
  return nearest;
}
export function stepCampusWalk(w,dx,dy,dt,speed=1){
  const prevX=w.x,prevY=w.y;
  const len=Math.hypot(dx,dy);w.moving=!!len;
  if(!len)return;
  if(dx)w.facing=Math.sign(dx);
  const move=86*speed*Math.min(.05,Math.max(0,dt))/len;
  // Small independent axis steps slide along walls instead of tunnelling.
  const nx=w.x+dx*move,ny=w.y+dy*move;
  if(campusWalkable(nx,w.y))w.x=nx;
  if(campusWalkable(w.x,ny))w.y=ny;
  w.moving=w.x!==prevX||w.y!==prevY;
  if(w.moving)w.walkFrame=(w.walkFrame+dt*9)%4;
}

const paths=[
  [[43,157],[74,157],[112,168],[157,212],[223,213],[280,239],[353,230],[440,225]],
  [[112,168],[114,122],[157,130],[195,86],[195,82]],
  [[157,130],[223,145],[264,145],[325,145],[394,213]],
  [[195,86],[241,88],[264,145]],
  [[223,213],[264,145]],[[280,239],[280,237]],
  [[394,213],[440,225]]
];
let terrain=null;
function polygon(c,pts,fill){c.fillStyle=fill;c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.closePath();c.fill();}
function line(c,pts,color,width){c.strokeStyle=color;c.lineWidth=width;c.lineJoin="round";c.lineCap="round";c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.stroke();}
function rect(c,x,y,w,h,fill){c.fillStyle=fill;c.fillRect(Math.round(x),Math.round(y),w,h);}
function tree(c,x,y,variant){
  rect(c,x-4,y+2,11,4,"#5c7650");rect(c,x-1,y,2,6,"#765a3f");
  rect(c,x-5,y-8,10,10,variant?"#376749":"#426e47");rect(c,x-7,y-5,14,6,variant?"#427f55":"#57834f");
  rect(c,x-4,y-7,8,6,variant?"#6b9e63":"#82a45a");rect(c,x-3,y-8,4,3,"#a4bc73");
}
function nearPath(x,y){
  for(const route of paths)for(let i=1;i<route.length;i++){const [ax,ay]=route[i-1],[bx,by]=route[i],dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));if(Math.hypot(x-ax-t*dx,y-ay-t*dy)<10)return true;}
  return false;
}
function drawBuilding(c,b){
  const {x,y,w,h,style}=b;
  rect(c,x+4,y+5,w+1,h+1,"#4b654b");
  rect(c,x,y,w,h,"#5b5948");
  rect(c,x+1,y+1,w-2,h-2,style==="glass"?"#647e78":style==="arena"?"#a7795e":"#ab795d");
  // Sunlit parapet, shaded facade and alternating window bays.
  rect(c,x+2,y+2,w-4,h-10,style==="glass"?"#afc8b5":style==="arena"?"#c0b59b":style==="plaza"?"#dcc393":"#c4956b");
  rect(c,x+3,y+3,w-6,2,"#eee1bb");rect(c,x+2,y+h-9,w-4,7,"#624c42");
  for(let i=x+5;i<x+w-5;i+=7){rect(c,i,y+h-7,4,4,"#92b3b0");rect(c,i,y+h-7,4,1,"#d5e6cf");}
  if(style==="brick"||style==="glass"){
    rect(c,x+8,y+6,w-16,h-17,style==="glass"?"#6c9690":"#85674f");
    rect(c,x+10,y+8,w-20,h-21,style==="glass"?"#8cb4ac":"#ad8e69");
    for(let i=x+12;i<x+w-12;i+=8){rect(c,i,y+9,1,h-23,"#d3c6a2");}
  }else if(style==="arena"){
    rect(c,x+8,y+6,w-16,h-17,"#5e8b71");rect(c,x+11,y+9,w-22,h-23,"#aebda0");
    for(let i=x+13;i<x+w-12;i+=6)rect(c,i,y+9,1,h-23,"#d8dcc2");
    rect(c,x+15,y+13,w-30,h-31,"#648e83");
  }else if(style==="plaza"){
    rect(c,x+6,y+6,w-12,h-15,"#a9a88b");
    rect(c,x+12,y+8,w-24,h-19,"#d8bf9a");
    for(let i=x+10;i<x+w-8;i+=8)rect(c,i,y+5,2,h-13,"#f0dbc0");
  }else if(style==="pool"){
    rect(c,x+4,y+4,w-8,h-13,"#329ab5");for(let i=y+6;i<y+h-9;i+=4)rect(c,x+6,i,w-12,1,"#ccebed");
  }else if(style==="library"){
    rect(c,x+3,y+3,w-6,h-12,"#77583e");for(let i=x+5;i<x+w-5;i+=6)rect(c,i,y+5,3,h-16,"#b69165");
  }else if(style==="gate"){
    rect(c,x+3,y+3,w-6,3,"#e6dbc2");rect(c,x+4,y+6,3,h-7,"#d6cbb0");rect(c,x+w-7,y+6,3,h-7,"#d6cbb0");
  }else if(style==="bus"){
    rect(c,x+5,y+4,27,10,"#8cb2bd");rect(c,x+7,y+5,21,4,"#314f60");rect(c,x+8,y+14,5,2,"#303b39");rect(c,x+24,y+14,5,2,"#303b39");
  }
  rect(c,b.door.x-5,y+h-8,10,8,"#344840");rect(c,b.door.x-4,y+h-7,8,1,"#e7c586");
  rect(c,b.door.x-6,y+h,12,3,"#c2ac83");
}
function makeTerrain(){
  const image=document.createElement("canvas");image.width=CAMPUS_WIDTH;image.height=CAMPUS_HEIGHT;
  const c=image.getContext("2d");c.imageSmoothingEnabled=false;
  rect(c,0,0,480,270,"#d6d3bc");
  // Surrounding roads, quebrada and bridge evoke the reference geography.
  line(c,[[18,143],[49,66],[111,8],[255,7],[346,38],[410,99],[463,166],[477,215]],"#a9a99b",13);
  line(c,[[18,143],[49,66],[111,8],[255,7],[346,38],[410,99],[463,166],[477,215]],"#e5e1c9",8);
  line(c,[[0,202],[95,230],[194,256],[370,259],[480,241]],"#8e9890",18);
  line(c,[[0,202],[95,230],[194,256],[370,259],[480,241]],"#d8d5bf",12);
  line(c,[[0,216],[53,238],[122,269]],"#7baea7",13);
  polygon(c,boundary,"#536f4b");
  polygon(c,boundary.map(([x,y])=>[x,y-2]),"#72965a");
  let seed=1729;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<1800;i++){const x=Math.floor(random()*480),y=Math.floor(random()*270);if(inPolygon(x,y))rect(c,x,y,1+Math.floor(random()*3),1,random()>.5?"#81a562":"#668b52");}
  // Open green lawn / sports court behind the coliseum.
  rect(c,311,168,38,33,"#89a564");rect(c,313,170,34,29,"#779959");
  c.strokeStyle="#b5c9a0";c.lineWidth=1;c.strokeRect(314,171,32,27);line(c,[[330,171],[330,198]],"#b5c9a0",1);
  c.strokeRect(316,180,5,8);c.strokeRect(339,180,5,8);
  for(const route of paths){line(c,route,"#536f51",11);line(c,route,"#d6c7a4",8);line(c,route,"#e5d9b8",4);}
  for(const b of CAMPUS_BUILDINGS){
    line(c,[[b.door.x,b.door.y],[b.door.x,b.y+b.h],[b.door.x,b.y+b.h-3]],"#ebd5ad",8);
  }
  for(let i=0;i<180;i++){
    const x=44+Math.floor(random()*412),y=27+Math.floor(random()*208);
    if(!inPolygon(x,y)||nearPath(x,y)||CAMPUS_BUILDINGS.some(b=>x>b.x-10&&x<b.x+b.w+10&&y>b.y-12&&y<b.door.y+10)||x>306&&x<355&&y>161&&y<205)continue;
    tree(c,x,y,i%2);
  }
  for(const b of CAMPUS_BUILDINGS)drawBuilding(c,b);
  return image;
}
function textLabel(c,txt,x,y,color,size=7,align="center"){
  c.font="bold "+size+"px monospace";c.textAlign=align;c.textBaseline="middle";c.lineWidth=2;c.strokeStyle="#304536";c.strokeText(txt,x,y);c.fillStyle=color;c.fillText(txt,x,y);
}
function dusk(ctx){
  rect(ctx,0,0,480,270,"#201b4d63");
  const t=globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches?0:performance.now()/1100;
  for(const b of CAMPUS_BUILDINGS){
    const {x,y}=b.door;
    for(let i=0;i<3;i++){
      const r=11-i*3;
      ctx.fillStyle="#ffc76826";ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
    }
    for(const sign of [-1,1]){
      rect(ctx,x+sign*7,y-5,1,5,"#2a2832");
      rect(ctx,x+sign*7-1,y-7,3,3,"#ffc76c");rect(ctx,x+sign*7,y-7,1,2,"#fff7d7");
    }
    rect(ctx,x+Math.sin(t+x)*6-14,y+Math.sin(t*2+y)*3,1,1,"#fff2a9");
  }
}
export function drawCampusMap(ctx,width,height,{flags={},visited=new Set(),walk=null,origin=null,displayArea=null,avatar="copito",sprite=null,frameWidth=null,message="",overview=false}={}){
  if(!terrain)terrain=makeTerrain();
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(terrain,0,0,width,height);ctx.scale(width/CAMPUS_WIDTH,height/CAMPUS_HEIGHT);
  if(flags.story_b19_reunion&&flags.b19_alcides_defeated)dusk(ctx);
  const near=walk&&nearestCampusDoor(walk);
  for(const b of CAMPUS_BUILDINGS){
    const accessible=campusCanEnter(b.id,flags),color=!accessible?"#bac0b4":visited.has(b.id)?"#bce9a1":"#ffe39a";
    rect(ctx,b.x+Math.floor(b.w/2)-Math.max(8,b.short.length*2.2),b.y+Math.floor(b.h/2)-6,Math.max(16,b.short.length*4.4),12,"#304437");
    textLabel(ctx,b.short,b.x+b.w/2,b.y+b.h/2,color,7);
    const {x,y}=b.door;rect(ctx,x-5,y-3,10,7,"#304536");rect(ctx,x-3,y-2,6,4,color);
    if(!accessible){rect(ctx,x-2,y-5,4,3,"#bdc1b7");rect(ctx,x-3,y-1,6,4,"#8e958c");}
    if(near?.id===b.id){ctx.strokeStyle=accessible?"#fff3b6":"#ed9b82";ctx.lineWidth=1;ctx.strokeRect(x-7,y-6,14,12);}
    if(!walk&&displayArea===b.id){ctx.strokeStyle="#fff2b9";ctx.lineWidth=2;ctx.strokeRect(b.x-3,b.y-3,b.w+6,b.h+6);}
  }
  if(walk){
    const {x,y,facing}=walk;rect(ctx,x-6,y+2,12,3,"#465746");
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(facing||1,1);
    if(sprite?.complete&&sprite.naturalWidth){
      const fw=frameWidth||sprite.naturalWidth,fh=sprite.naturalHeight;
      const count=Math.max(1,Math.floor(sprite.naturalWidth/fw)),frame=walk.moving?Math.floor(walk.walkFrame||0)%count:0;
      // Match the transparent margins and foot anchor of each gameplay sheet.
      const w=avatar==="misky"?25:avatar==="misty"?26:fw===80?20:24;
      const h=Math.round(fh*w/fw),bottom=avatar==="misky"?33:fw===96?72:fh;
      ctx.drawImage(sprite,frame*fw,0,fw,fh,-Math.round(w/2),3-Math.round(h*bottom/fh),w,h);
    }else{
      rect(ctx,-4,-6,8,8,"#3b2b37");rect(ctx,-3,-5,6,6,"#ffdf81");
    }
    ctx.restore();rect(ctx,x-2,y-16,4,2,"#ffefa1");
  }
  rect(ctx,0,0,480,18,"#243e34");textLabel(ctx,"EL VOLADOR · CAMPUS",7,9,"#fff1c9",8,"left");textLabel(ctx,"Verde: visitado   Dorado: abierto   Gris: cerrado",473,9,"#c5d7b4",6.5,"right");
  rect(ctx,0,249,480,21,"#243e34");
  if(walk){
    const access=near&&campusCanEnter(near.id,flags);
    const detail=message||(near?(access?"E · Entrar a "+near.label:"Cerrado · "+campusAccessReason(near.id,flags)):"WASD / flechas · Camina hacia una entrada · E para entrar");
    textLabel(ctx,detail,240,256,near&&!access?"#ffc3a4":"#fff2cd",7);
    textLabel(ctx,overview?"Vista del mapa · Cierra para seguir caminando":"P: menú   M: mapa   ·   Explora libremente los senderos",240,265,"#bcd5bd",6);
  }else textLabel(ctx,"Explora el campus. Usa el olfato para seguir las pistas.",240,259,"#fff2cd",7);
  ctx.restore();
}
