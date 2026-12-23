// Campus art is presentation only. The Tiled layers remain the source of truth
// for walkable surfaces, physics, object positions and story progression.
const THEMES = {
  agora: { number:"Á", name:"ÁGORA", ink:"#804f35", stone:"#b3a38a", shadow:"#756652", sky:"#b8dbdf" },
  bloque_21: { number:"21", name:"BLOQUE 21", ink:"#79501b", stone:"#b8ad97", shadow:"#746957", sky:"#afdae0" },
  bloque_20: { number:"20", name:"BLOQUE 20", ink:"#994d31", stone:"#c4ac91", shadow:"#8b6a52", sky:"#b9dfe3" },
  bloque_14: { number:"14", name:"BLOQUE 14", ink:"#465c76", stone:"#bcb2a1", shadow:"#73685d", sky:"#b5dbe5" },
  bloque_19: { number:"19", name:"BLOQUE 19", ink:"#406e48", stone:"#c9b7a1", shadow:"#7e8266", sky:"#b9e0de" },
  bloque_16: { number:"16", name:"BLOQUE 16", ink:"#376c66", stone:"#bac4b7", shadow:"#667970", sky:"#b3dcd6" },
  intercampus: {number:"I",name:"INTERCAMPUS",ink:"#427d5f",stone:"#b5b3a0",shadow:"#657868",sky:"#b6dde4"},
  coliseo: { number:"C", name:"COLISEO", ink:"#426d42", stone:"#c4bba5", shadow:"#82765e", sky:"#b9dce5" }
};
// Exact nine-cell source artwork coordinates; slight edge inset avoids grid seams.
const SOURCE_X=[0,724,1448,2170], SOURCE_Y=[0,242,483,725];
const MODULE_HEIGHT=260, MODULE_WIDTH=768;
const PLANS=new WeakMap();

const PALETTES={
  workshop: 0, computers: 1, electronics: 2, cafe: 3, corridor: 4,
  library: 5, biochem: 6, sports: 7, arena: 8
};
const FIXED_FLOORS={
  bloque_14:{1:3456,2:2656,3:1728,4:800},
  bloque_16:{1:3200,2:2432,3:1664,4:896},
  bloque_19:{1:2176,2:1728,3:1280,4:832,5:384},
  bloque_20:{1:1760,2:1120},
  coliseo:{1:864}, intercampus:{1:576}
};
const B21_FLOORS={1:3456,2:2688,3:1792,4:800};

function roomStyle(area,room){
  const p=room.properties||{}, id=String(p.roomId||p.theme||room.id||"").toLowerCase();
  const floor=Number(p.floor)||1;
  if(area==="bloque_21"){
    if(/stairs|tower|east_bottom|east_top|lobby|terrace/.test(id))return {art:"corridor",label:/terrace/.test(id)?"TERRAZA":"PASARELA"};
    if(floor===1)return {art:"workshop",label:/mouse/.test(id)?"MANUFACTURA · RESCATE":"MANUFACTURA"};
    if(floor===2)return {art:"computers",label:/mid/.test(id)?"REDES Y SERVIDORES":"SALA DE CÓMPUTO"};
    if(floor===3)return {art:"cafe",label:"CAFE Y COMEDOR"};
    return {art:"electronics",label:"ELECTRÓNICA"};
  }
  if(area==="bloque_20"){
    if(/comercio/.test(id))return {art:"cafe",label:"COMERCIO"};
    if(/galeria/.test(id))return {art:"library",label:"GALERÍA"};
    if(/pista|mirador|balcon/.test(id))return {art:"corridor",label:"MIRADOR"};
    return {art:"corridor",label:/jardin/.test(id)?"JARDÍN":/bancas/.test(id)?"BANCAS":"PASEO"};
  }
  if(area==="bloque_14"){
    if(/arena/.test(id))return {art:"arena",label:"ARENA"};
    if(/safe_room/.test(id))return {art:"library",label:"ARCHIVO · CAJA FUERTE"};
    if(/taller/.test(id))return {art:"workshop",label:"TALLER"};
    if(/laboratorio/.test(id))return {art:"electronics",label:"LABORATORIOS"};
    if(/aulas|archivo|biblioteca|oficinas/.test(id))return {art:"library",label:/aulas/.test(id)?"AULAS":/oficinas/.test(id)?"OFICINAS":"ARCHIVO"};
    return {art:"corridor",label:"GALERÍA"};
  }
  if(area==="bloque_19")return floor===5?{art:"corridor",label:"AZOTEA"}:floor===1?{art:"corridor",label:"VESTÍBULO"}:floor===2?{art:"workshop",label:"PROTOTIPOS"}:floor===3?{art:"biochem",label:"LABORATORIOS"}:{art:"electronics",label:"DECANATURA"};
  if(area==="bloque_16"){
    if(floor===1)return {art:"corridor",label:"VESTÍBULO"};
    if(/archivo|expedientes/.test(id))return {art:"library",label:"ARCHIVO"};
    if(/control/.test(id))return {art:"electronics",label:"LABORATORIO"};
    return {art:"biochem",label:/microscop/.test(id)?"MICROSCOPÍA":/reactiv/.test(id)?"REACTIVOS":"BIOQUÍMICA"};
  }
  if(area==="intercampus")return {art:"corridor",label:/equipaje/.test(id)?"EQUIPAJE · CIRCUITO":"PARADERO INTERCAMPUS"};
  if(area==="coliseo")return {art:"sports",label:/court/.test(id)?"CANCHA":"GRADERÍA"};
  if(floor===3||/ramp|bridge|upper|sunken/.test(id))return {art:"corridor",label:floor===3?"JARDÍN DE CUBIERTA":"PASAJE"};
  if(/shop/.test(id))return {art:"workshop",label:"TALLER"};
  if(/east/.test(id)&&floor===2)return {art:"cafe",label:"COMEDOR"};
  return {art:"arena",label:"MANTENIMIENTO"};
}

function topSurfaces(level){
  const result=[];
  const tile=level.tileSize;
  for(const l of level.tileLayers){
    if(l.name!=="solid"&&l.name!=="oneway")continue;
    for(let row=0;row<l.height;row++){
      let start=-1;
      for(let col=0;col<=l.width;col++){
        const top=col<l.width&&l.data[row*l.width+col]&&(l.name==="oneway"||row===0||!l.data[(row-1)*l.width+col]);
        if(top&&start<0)start=col;
        if(!top&&start>=0){result.push({x:start*tile,end:col*tile,y:row*tile});start=-1;}
      }
    }
  }
  return result;
}
function floorAnchor(area,room,left,right,surfaces){
  const floor=Number(room.properties?.floor)||1;
  const exact=FIXED_FLOORS[area]?.[floor];if(exact!==undefined)return exact;
  const nominal=area==="bloque_21"?B21_FLOORS[floor]:(room.y+room.height*.65);
  const range=area==="bloque_21"?224:Math.max(128,room.height*.5);
  let bestY=nominal,best=-Infinity;
  for(const s of surfaces){
    const overlap=Math.min(right,s.end)-Math.max(left,s.x);
    if(overlap<=0||Math.abs(s.y-nominal)>range)continue;
    const score=overlap-Math.abs(s.y-nominal)*.65;
    if(score>best){best=score;bestY=s.y;}
  }
  return Math.round(bestY/32)*32;
}
export function campusArtPlan(level,area){
  const old=PLANS.get(level);
  if(old?.area===area)return old;
  const spans=topSurfaces(level),panels=[];
  const rooms=level.objects.rooms||[];
  for(const room of rooms){
    if(room.width<=0||room.height<=0)continue;
    const style=roomStyle(area,room);
    // Use equal-width bays, avoiding a sliver at the edge of a room.
    const count=Math.max(1,Math.round(room.width/MODULE_WIDTH));
    const w=room.width/count;
    for(let i=0;i<count;i++){
      const x=Math.round(room.x+i*w),end=Math.round(room.x+(i+1)*w);
      const feet=floorAnchor(area,room,x,end,spans);
      const art=style.art;
      // Equally spaced façades vary by room, not with camera position.
      panels.push({x,y:feet-MODULE_HEIGHT,w:end-x,h:MODULE_HEIGHT,feet,art,label:style.label,floor:Number(room.properties?.floor)||1,room:room.id});
    }
  }
  const plan={area,panels,spans};
  PLANS.set(level,plan);return plan;
}
function panelSource(art){
  const i=PALETTES[art],c=i%3,r=Math.floor(i/3);
  return [SOURCE_X[c]+2,SOURCE_Y[r]+2,SOURCE_X[c+1]-SOURCE_X[c]-4,SOURCE_Y[r+1]-SOURCE_Y[r]-4];
}
function intersects(x,y,w,h,v){return x+w>v.x&&x<v.x+v.w&&y+h>v.y&&y<v.y+v.h;}
function hash(x,y){return ((Math.imul(x+1,374761393)^Math.imul(y+1,668265263))>>>0)%97;}
function rect(ctx,color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}

function drawDistantFacade(ctx,atlas,theme,level,v){
  // Large, desaturated architectural openings implicitly separate background
  // architecture from the sharp collision geometry in the foreground.
  const bay=level.width/Math.max(1,Math.round(level.width/384));
  const left=Math.max(0,Math.floor(v.x/bay)*bay),right=Math.min(level.width,v.x+v.w);
  const top=Math.max(0,Math.floor(v.y/320)*320),bottom=Math.min(level.height,v.y+v.h);
  const sky=ctx.createLinearGradient(0,Math.max(0,v.y),0,Math.max(0,v.y)+Math.max(1,v.h));
  sky.addColorStop(0,theme.sky);sky.addColorStop(1,"#d7c6a4");
  rect(ctx,sky,Math.max(0,v.x),Math.max(0,v.y),Math.min(level.width,v.x+v.w)-Math.max(0,v.x),Math.min(level.height,v.y+v.h)-Math.max(0,v.y));
  for(let y=top;y<bottom;y+=320){
    for(let x=left;x<right;x+=bay){
      const w=Math.min(bay,level.width-x), h=Math.min(320,level.height-y);
      if(w<=0||h<=0)continue;
      ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
      ctx.translate(x,y);ctx.scale(bay/384,1);
      rect(ctx,theme.stone,0,0,384,320);
      ctx.drawImage(atlas,8,90,17,20,0,0,384,320);
      rect(ctx,"rgba(187,173,148,.68)",0,0,384,320);
      // An actual landscape detail sampled from the open-air atlas panel.
      ctx.drawImage(atlas,788,310,274,96,24,20,336,180);
      ctx.drawImage(atlas,783,375,261,33,24,200,336,90);
      rect(ctx,"rgba(207,209,189,.43)",24,20,336,270);
      rect(ctx,"#8f846e",16,12,8,286);rect(ctx,"#8f846e",360,12,8,286);
      rect(ctx,"rgba(89,82,69,.45)",188,20,5,270);
      rect(ctx,"rgba(89,82,69,.45)",24,155,336,4);
      rect(ctx,"#dfd0b2",6,0,12,320);
      rect(ctx,"rgba(120,101,77,.23)",20,300,348,1);
      ctx.restore();
    }
  }
}

function plaque(ctx,theme,p){
  // Signs are part of the building, at a height visible around the player.
  const w=Math.min(170,p.w-33),x=p.x+Math.max(16,(p.w-w)/2),y=p.feet-147;
  if(w<80)return;
  rect(ctx,"rgba(40,31,24,.45)",x+2,y+3,w,37);
  rect(ctx,"#48382a",x,y,w,37);
  rect(ctx,theme.ink,x+2,y+2,32,33);
  rect(ctx,"#e5b653",x,y,w,2);
  ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#ffde79";ctx.font="bold 18px system-ui";
  ctx.fillText(theme.number,x+18,y+19);
  ctx.textAlign="left";ctx.font="bold 10px system-ui";ctx.fillStyle="#fff2cf";
  ctx.fillText(theme.name+" · P"+p.floor,x+42,y+11,Math.max(20,w-47));
  ctx.font="bold 10px system-ui";ctx.fillStyle="#e8c38a";
  ctx.fillText(p.label,x+42,y+25,Math.max(20,w-47));
}
function drawPanels(ctx,atlas,plan,theme,level,v){
  for(const p of plan.panels){
    if(!intersects(p.x,p.y,p.w,p.h,v))continue;
    const source=panelSource(p.art);
    ctx.save();ctx.beginPath();ctx.rect(p.x,p.y,p.w,p.h);ctx.clip();
    ctx.drawImage(atlas,...source,p.x,p.y,p.w,p.h);
    // Deliberately lower background contrast so small characters remain readable.
    rect(ctx,"rgba(65,48,34,.10)",p.x,p.y,p.w,p.h);
    // Baseboard anchors the backdrop to, but never alters, the physical floor.
    rect(ctx,theme.shadow,p.x,p.feet-5,p.w,5);
    ctx.restore();
    plaque(ctx,theme,p);
  }
}

function drawPlatforms(ctx,atlas,theme,level,v){
  // Render only actual collision GIDs. The visible top is at exactly row * tile.
  const tile=level.tileSize;
  for(const l of level.tileLayers){
    if(l.name!=="solid"&&l.name!=="oneway")continue;
    const one=l.name==="oneway";
    const x0=Math.max(0,Math.floor(v.x/tile)),x1=Math.min(l.width,Math.ceil((v.x+v.w)/tile));
    const y0=Math.max(0,Math.floor(v.y/tile)),y1=Math.min(l.height,Math.ceil((v.y+v.h)/tile));
    for(let row=y0;row<y1;row++) for(let col=x0;col<x1;col++){
      if(!l.data[row*l.width+col])continue;
      const x=col*tile,y=row*tile,top=one||row===0||!l.data[(row-1)*l.width+col];
      const bottom=one||row===l.height-1||!l.data[(row+1)*l.width+col];
      const h=one?19:tile;
      const n=hash(col,row);
      rect(ctx,theme.stone,x,y,tile,h);
      // Concrete grain sampled from a pillar in the generated asset.
      ctx.drawImage(atlas,6+(n%2),91+(n%4),18,22,x,y,tile,h);
      rect(ctx,"rgba(196,174,134,.20)",x,y,tile,h);
      if((col+row%2)%2===0)rect(ctx,"rgba(84,68,52,.37)",x,y+1,1,h-2);
      if(top){
        rect(ctx,"#f2dfb4",x,y,tile,3);
        rect(ctx,"#b18137",x,y+3,tile,2);
      }
      if(bottom){
        rect(ctx,theme.shadow,x,y+h-3,tile,3);
        if(one)rect(ctx,"#d0a04a",x,y+h-6,tile,3);
      }
      if(n%3===0&&h>12)rect(ctx,"rgba(76,66,55,.28)",x+8,y+8,2,1);
    }
  }
}

/** Draw the art behind gameplay objects. Return false for the original tileset fallback. */
export function drawCampusArt(ctx,atlas,level,area,camera,w,h){
  const theme=THEMES[area];
  if(!theme||!atlas?.complete||atlas.naturalWidth<2160||atlas.naturalHeight<720)return false;
  const v={x:camera.x,y:camera.y,w,h};
  if(v.x>=level.width||v.x+v.w<=0||v.y>=level.height||v.y+v.h<=0)return true;
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.beginPath();ctx.rect(0,0,level.width,level.height);ctx.clip();
  drawDistantFacade(ctx,atlas,theme,level,v);
  const plan=campusArtPlan(level,area);
  drawPanels(ctx,atlas,plan,theme,level,v);
  if(area==="bloque_19"&&v.y<384){
    // The rooftop opens onto the landscape, with the skyline and greenery.
    const sky=ctx.createLinearGradient(0,0,0,384);
    sky.addColorStop(0,"#8fc7dd");sky.addColorStop(1,"#f4deb1");
    rect(ctx,sky,0,0,level.width,384);
    for(let x=0;x<level.width;x+=768){
      ctx.drawImage(atlas,788,310,274,96,x,115,768,232);
      rect(ctx,"rgba(217,237,205,.27)",x,115,768,232);
      rect(ctx,"#77956a",x,348,768,36);
      rect(ctx,"#d3bc8e",x,347,768,4);
      plaque(ctx,theme,{x,w:768,feet:384,floor:5,label:"AZOTEA"});
    }
  }
  drawPlatforms(ctx,atlas,theme,level,v);
  ctx.restore();return true;
}
