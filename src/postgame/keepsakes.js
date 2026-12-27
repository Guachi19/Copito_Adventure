// Save keys are permanent. Existing quartz rewards from the art studio count.
export const keepsakes=[
  {id:"quartz",name:"Collar de cuarzo",area:"coliseo",x:1510,y:864,scene:"loft",line:"¡Mira, Copito! Ahora Julián y yo tenemos cuarzos a juego."},
  {id:"star",name:"Anillo de estrella",area:"bloque_21",x:1750,y:800,scene:"observatory",line:"¿Viste cómo brilla? Me voy a guardar esta estrellita para las noches de laboratorio."},
  {id:"wings",name:"Horquilla mariposa",area:"bloque_14",x:6400,y:2656,scene:"greenhouse",line:"Misty, ¡quieta! Esta mariposa se queda en mi pelo."},
  {id:"moon",name:"Collar de luna",area:"bloque_16",x:3840,y:2432,scene:"observatory",line:"Cuando salgamos tarde, vamos a buscar una luna igualita a esta."},
  {id:"heart",name:"Anillo de corazón",area:"bloque_20",x:7744,y:1120,scene:"cafe",line:"¿Doña Luz les mandó esto? Ya sé quién los consiente cuando no estoy."},
  {id:"sun",name:"Horquilla girasol",area:"agora",x:5984,y:672,scene:"greenhouse",line:"Me queda preciosa. ¡Ahora sí, foto de todos en el Ágora!"}
];
export const bus={id:"home",name:"Habitación de Xamantha",area:"intercampus",x:3184,y:576,scene:"home"};
export const finished=f=>!!(f.story_b19_reunion&&f.b19_alcides_defeated);
export const found=(item,f)=>!!f["jewel_"+item.id];
export const selection=f=>keepsakes.find(k=>k.id===f.worn&&found(k,f))||keepsakes.find(k=>found(k,f));
export const picture=id=>"./src/assets/postgame/look_"+id+".webp";
export function findEntrance(area,f){
  if(area===bus.area&&finished(f))return bus;
  return keepsakes.find(k=>k.area===area);
}
export const FLOOR=430;
export const EXIT={id:"passage",x:55,y:FLOOR,properties:{}};
export const dresser={x:735,y:FLOOR};
export const hostess={x:502,y:FLOOR};
const rect=(x,y,width,height=14,kind="solid")=>({x,y,width,height,kind});
const layouts={
  greenhouse:[[205,350,168],[395,270,160],[580,190,170]],
  observatory:[[650,348,172],[456,270,164],[265,190,165]],
  loft:[[100,350,185],[328,285,172],[560,210,168]]
};
export function createInterior(entry){
  const shelves=layouts[entry.scene]||[];
  const ledge=shelves.at(-1);
  const chest=ledge?{x:ledge[0]+ledge[2]/2,y:ledge[1]}:{x:740,y:FLOOR};
  return {entry,chest,time:0,width:960,height:540,tileSize:32,map:{tilesets:[{}]},tileLayers:[],furniture:[],
    solid:[rect(0,FLOOR,960,110),rect(0,0,12,540),rect(948,0,12,540)],
    oneway:shelves.map(([x,y,w])=>rect(x,y,w,12,"oneway")),
    objects:{worldExit:[EXIT],checkpoint:[],abilityGate:[],enemy:[],switch:[],spawn:[{x:128,y:FLOOR}]}};
}

const cache=new Map();
export function art(id){
  if(!cache.has(id)){
    const im=new Image();im.src=new URL("../assets/postgame/"+id+".webp",import.meta.url).href;cache.set(id,im);
  }
  return cache.get(id);
}
export function pose(c,id,frame,count,x,y,w,h,face=1,alpha=1){
  const im=art(id);if(!im.complete||!im.naturalWidth)return false;
  const fw=im.naturalWidth/count;
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(face,1);c.globalAlpha*=alpha;
  c.drawImage(im,fw*frame,0,fw,im.naturalHeight,-w/2,-h,w,h);
  c.restore();return true;
}
export function tag(c,x,y,text,color="#fff5d4"){
  c.save();c.font="bold 13px system-ui";c.textAlign="center";
  const w=c.measureText(text).width+20;
  x=Math.max(w/2+8,Math.min(952-w/2,x));
  c.fillStyle="#201930ed";c.fillRect(x-w/2,y-16,w,23);
  c.fillStyle=color;c.fillText(text,x,y);c.restore();
}
export function drawHint(c,o,time,near,label,f){
  if(o===bus){
    label(o.x,o.y-104,"E · Habitación de Xamantha");
    pose(c,"icon_star",0,1,o.x,o.y-67+Math.sin(time*3)*2,26,26);
    return;
  }
  const complete=found(o,f),cafe=o.scene==="cafe";
  // A small break in the scenery is visible at normal zoom. No map pin.
  c.save();c.translate(o.x,o.y);
  c.fillStyle="#2418319c";
  for(const [x,y,w,h] of [[-12,-6,24,6],[-10,-13,20,7],[-6,-18,12,5]])c.fillRect(x,y,w,h);
  c.fillStyle=complete?"#99e9c5":cafe?"#ffbb5a":"#ffda97";
  for(let i=0;i<5;i++){
    const p=(time*.45+i/5)%1;
    c.globalAlpha=Math.sin(p*Math.PI);c.fillRect(Math.round(Math.sin(i*5+p)*12),-7-Math.round(p*32),2,3);
  }
  c.restore();
  if(near)label(o.x,o.y-44,complete?"E · Volver a entrar":cafe?"E · Huele a arepa…":"E · Investigar");
}
export function drawInterior(c,room,f,near){
  const {entry,chest,time:t}=room;
  c.fillStyle="#382d4a";c.fillRect(0,0,960,540);
  pose(c,entry.scene,0,1,480,540,960,540);
  c.fillStyle="#170d2355";c.fillRect(0,FLOOR,960,110);
  c.fillStyle="#ffd79088";c.fillRect(0,FLOOR,960,3);
  for(const r of room.oneway){
    c.fillStyle="#392335";c.fillRect(r.x,r.y,r.width,14);
    c.fillStyle="#a95c41";c.fillRect(r.x+3,r.y+3,r.width-6,7);
    c.fillStyle="#ffcb79";c.fillRect(r.x,r.y,r.width,3);
    for(let i=9;i<r.width;i+=24)c.fillRect(r.x+i,r.y+6,3,2);
  }
  if(entry===bus){
    const chosen=selection(f);
    const owned=keepsakes.filter(k=>found(k,f));
    pose(c,"xama_home",0,1,hostess.x,FLOOR,150,150+2*Math.sin(t*3));
    tag(c,hostess.x,FLOOR-166,"E · Xamantha");
    tag(c,dresser.x,FLOOR-98,"E · Probar otro accesorio");
    pose(c,"jewelbox",0,1,dresser.x,FLOOR,92,85);
    c.fillStyle="#211935eb";c.fillRect(209,455,542,73);
    tag(c,312,483,"Joyero  "+owned.length+" / 6","#ffd990");
    tag(c,312,508,chosen?.name||"Por descubrir");
    keepsakes.forEach((k,i)=>{
      const x=440+54*i;
      c.fillStyle=k===chosen?"#f6c76e":"#604f75";c.fillRect(x-24,468,48,48);
      c.fillStyle="#352849";c.fillRect(x-22,470,44,44);
      if(found(k,f))pose(c,"icon_"+k.id,0,1,x,512,40,40);
      else tag(c,x,497,"?","#aea4c7");
    });
    if(!owned.length&&near(dresser,65))tag(c,480,135,"Busca destellos en las plataformas del campus.");
  }else if(!room.boss?.alive){
    if(entry.scene==="cafe")pose(c,"luz",3,4,565,FLOOR,125,104);
    pose(c,"jewelbox",0,1,chest.x,chest.y,58,48);
    if(!found(entry,f)){
      pose(c,"icon_"+entry.id,0,1,chest.x,chest.y-42+4*Math.sin(t*3),44,44);
      tag(c,chest.x,chest.y-96,"E · Recoger");
    }else tag(c,chest.x,chest.y-58,"✓ "+entry.name);
  }
}
