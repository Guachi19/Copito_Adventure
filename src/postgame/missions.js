import {enemyCoinReward} from "../combat/enemyLoot.js?v=2";
// Side contracts never set campaign progression flags. They have their own
// transient challenges, with only completed contracts persisted in the save.
export const MISSIONS = [
  {id:"archive",name:"Planos perdidos",area:"bloque_24",location:"Bloque 24 · Arquitectura",teacher:"Profesor de Arquitectura",sprite:"professor_arch",floors:3,reward:"Carro RC · 100 monedas",coins:100,
    brief:"Recupera los planos del taller. Sube con doble salto, atraviesa el puente roto con dash largo y limpia las tres plantas.",needs:"Botines de resorte + micropropulsor",tasks:[],color:"#a6c9d5"},
  {id:"garden",name:"Taller de arte invadido",area:"bloque_25",location:"Bloque 25 · Artes",teacher:"Profesora de Artes",sprite:"professor_art",floors:3,reward:"Imán · Collar de cuarzo · ataque −15% de recarga · 120 monedas",coins:120,
    brief:"Los macetabots invadieron el taller de escultura. Misky y Algodón deben activar el circuito. Misty debe cortar la enredadera blindada. Alcanza la galería alta con doble salto y muéstrale tu barrera al sensor de la galería.",needs:"Misky + Algodón + Misty + doble salto + barrera",tasks:["plates","claw","art_shield"],color:"#91d5a3"},
  {id:"electronics",name:"Cortocircuito",area:"porteria",location:"Portería",teacher:"Vigilante del campus",sprite:"guard",floors:2,reward:"Granada electromagnética · Suga −15% de recarga · pedrada +20% de alcance · 150 monedas",coins:150,
    brief:"Acércate al sensor con la barrera activa y apaga el relé remoto con una pedrada. Derrota a los robots de ambas plantas.",needs:"Barrera + pedrada (o minidron)",tasks:["shield","relay"],color:"#ddbf83"},
  {id:"library",name:"Libros extraviados",area:"biblioteca",location:"Biblioteca",teacher:"Bibliotecaria",sprite:"librarian",floors:7,reward:"Minidron · 100 monedas",coins:100,brief:"Busca un libro en la sala oeste, otro en el archivo de abajo y el último en el altillo este. El sensor del archivo reconoce tu barrera.",needs:"Doble salto + dash largo · cambia a barrera en el archivo",tasks:["west","archive","loft"],color:"#b6a3d4"},
  {id:"pool",name:"Carrera contra Xamantha",area:"piscina",location:"Piscina",teacher:"Xamantha",floors:1,reward:"Velocidad de movimiento +15%",coins:0,brief:"Gánale a Xamantha antes de 45 segundos. Si tocas el agua, pierdes. Usa doble salto y dash largo.",needs:"Doble salto + dash largo · final de la historia",tasks:["race"],color:"#80daec"}
];
export const missionById=id=>MISSIONS.find(m=>m.id===id);
export const missionForArea=id=>MISSIONS.find(m=>m.area===id);
export const missionUnlocked=(m,flags)=>m.id!=="pool"||!!(flags.b19_alcides_defeated&&flags.story_b19_reunion);
export const TASK_LABELS={
  plates:"Activar las dos placas",claw:"Cortar la enredadera",shield:"Mostrar la barrera al sensor",
  relay:"Activar el relé",art_shield:"Activar el sensor de la galería",
  west:"Sala oeste",archive:"Archivo inferior",loft:"Altillo este",race:"Ganar en 45 segundos"
};
export function createMissionRun(id){
  const mission=missionById(id);
  if(!mission)throw new Error("Encargo desconocido");
  return {mission,flags:{},clawHits:0,plateTime:0,time:0,...(id==="pool"?{racing:false,elapsed:0,dive:0,phase:"ready",racer:"copito"}:{})};
}
export function missionReady(run,enemies){
  return !!run&&run.mission.tasks.every(t=>run.flags[t])&&enemies.every(e=>!e.alive);
}
export const rect=(x,y,width,height,kind="solid")=>({x,y,width,height,kind});
const point=(id,x,y,properties={})=>({id,x,y,width:0,height:0,point:true,properties});
export function createMissionLevel(id){
  if(!missionById(id))throw new Error("Encargo desconocido");
  const library=id==="library",pool=id==="pool";
  const width=pool?8800:library?3680:id==="archive"?2100:1568;
  const height=library?1440:832,base=library?1312:pool?640:704;
  const solid=[rect(0,base,pool?370:width,32),rect(0,0,24,height),rect(width-24,0,24,height)];
  const oneway=[],enemies=[],checkpoint=[point("mission_start",100,base)],abilityGate=[],books=[];
  const step=(x,y,w)=>oneway.push(rect(x,y,w,16,"oneway"));
  const props=(x,y,w,h,sprite)=>solid.push({...rect(x,y-h,w,h),sprite});
  const cp=(x,y)=>checkpoint.push(point("mission_cp_"+checkpoint.length,x,y));
  const bots=(kind,xs,y)=>xs.forEach(x=>enemies.push(point("mission_enemy_"+enemies.length,x,y,{kind,money:enemyCoinReward(kind),respawnSeconds:0})));
  function door(task,x,y,scanner=false){
    // The doorway fits into a structural wall. The shutter retracts into its lintel.
    solid.push({...rect(x,0,42,y-76),pier:true});
    if(y<base)solid.push({...rect(x,y,42,base-y),pier:true});
    const g={...rect(x,y-76,42,76),id:"door_"+task,properties:{missionTask:task},open:0};
    if(scanner)g.sensor={x:x-8,y:y-26};
    abilityGate.push(g);
  }
  let goal;
  if(id==="archive"){
    // The upper gallery is beyond a normal double jump + short dash.
    step(140,548,510);step(340,392,330);step(1410,392,666);
    cp(184,548);cp(496,392);cp(1500,392);
    props(785,base,74,52,"model_table");props(1090,base,74,51,"drafting_table");
    props(1630,392,58,42,"maquette");props(1840,base,74,55,"model_table");
    bots("alcidesbot_melee",[420,920,1250,1780],base);
    bots("alcidesbot_laser",[460],548);bots("alcidesbot_planter",[545,1780,1900],392);
    goal=point("mission_goal",1960,392);
  }else if(id==="garden"){
    step(468,620,165);step(568,536,744);step(948,368,595);
    cp(625,536);cp(1030,536);cp(1160,368);
    door("plates",440,base);door("claw",850,536);door("art_shield",1310,368,true);
    props(535,base,44,47,"easel");props(970,base,52,52,"sculpture");props(1180,536,40,40,"easel");
    bots("husky",[215,355],base);bots("alcidesbot_planter",[670,780,1090],536);
    bots("alcidesbot_melee",[1050,1230],base);bots("alcidesbot_laser",[1190,1430],368);
    goal=point("mission_goal",1440,368);
  }else if(id==="electronics"){
    step(490,620,170);step(1320,620,165);step(620,536,918);
    cp(690,536);cp(1150,536);
    door("shield",410,base,true);door("relay",1050,536);
    bots("alcidesbot_melee",[245,325,730],base);
    bots("alcidesbot_laser",[800,930,1230,1390],536);
    bots("alcidesbot_planter",[1280],base);
    goal=point("mission_goal",1440,536);
  }else if(library){
    // West reading room, central stacks, sealed archive and east mezzanine.
    // Branches loop back through drop-through galleries. No overhead mode.
    for(const triplet of [
      [330,1156,420],[235,1000,325],[48,844,370],
      [760,1076,205],[850,920,315],[650,770,275],[445,620,190],
      [1130,1156,274],[1390,1000,390],[1590,844,310],
      [1740,688,355],[1540,532,190],[1330,376,388],
      [1970,1000,230],[2230,850,270],[2370,1000,210],[2540,1156,338],
      [2870,1000,280],[3110,844,540],[2920,688,292],
      [2448,376,450],[3030,376,530],
      [3230,1156,190],[3420,1000,235]
    ])step(...triplet);
    // The archive is entered from the left, with no hole in its ceiling.
    solid.push({...rect(1350,1198,1070,38),pier:true},{...rect(2376,1236,44,76),pier:true});
    const lock={...rect(1450,1236,42,76),id:"door_shield",properties:{missionTask:"shield"},open:0,sensor:{x:1442,y:1286}};
    abilityGate.push(lock);
    for(const [x,y,w,h] of [[652,base,67,64],[950,base,55,61],[2780,base,68,62],[3180,base,60,64],[1610,1000,56,50],[3390,844,52,46]])props(x,y,w,h,"bookshelf");
    cp(587,1156);cp(1020,920);cp(1550,1000);cp(1420,376);cp(2630,376);cp(2770,1156);cp(3220,844);
    books.push(point("west",130,844),point("archive",2270,base),point("loft",3460,376));
    goal=point("mission_goal",3440,844);
  }else{
    // The 750px rising gap combines both jumps with a long dash. Each landing has
    // room to stop, even at a 30 Hz input rate and with the speed reward.
    for(const [x,y,w] of [[790,640,300],[1180,500,290],[1860,500,315],[2490,580,305],
      [3160,580,260],[3510,440,300],[4200,440,300],[4860,560,310],
      [5920,420,300],[6600,420,318],[7310,550,310],[7950,580,284],[8530,640,246]])solid.push(rect(x,y,w,24));
    goal=point("mission_goal",8660,640);
  }
  const teacher=point("mission_teacher",id==="garden"?265:196,base);
  const worldExit=[point("side_entry",46,base),point("side_end",width-56,goal.y)];
  return {map:{tilesets:[{}]},width,height,tileSize:32,solid,oneway,tileLayers:[],furniture:[],
    objects:{spawn:[checkpoint[0]],teacher:[teacher],checkpoint,enemy:enemies,abilityGate,books,worldExit},goal};
}
export function hitMissionRelay(run,previous,projectile){
  if(run?.mission.id!=="electronics"||!run.flags.shield||run.flags.relay||projectile.age<.11)return false;
  // Swept collision with the exposed relay, which is on the second floor.
  const x=1000,y=518;
  if(Math.min(previous.x,projectile.x)>x+9||Math.max(previous.x,projectile.x)<x-9||Math.min(previous.y,projectile.y)>y+14||Math.max(previous.y,projectile.y)<y-14)return false;
  run.flags.relay=true;projectile.done=true;return true;
}
