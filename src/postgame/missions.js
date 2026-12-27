// Side contracts never set campaign progression flags. They have their own
// transient challenges, with only completed contracts persisted in the save.
export const MISSIONS = [
  {id:"archive",name:"Planos perdidos",teacher:"Profesor de Ingeniería",floors:3,reward:"Carro RC · 100 monedas",coins:100,
    brief:"Recupera los planos del taller. Sube con doble salto, atraviesa el puente roto con dash largo y limpia las tres plantas.",needs:"Botines de resorte + micropropulsor",tasks:["jump","dash"],color:"#a6c9d5"},
  {id:"garden",name:"Invernadero invadido",teacher:"Profesora de Biología",floors:2,reward:"Collar de cuarzo · ataque −15% de recarga · 120 monedas",coins:120,
    brief:"Los macetabots invadieron el invernadero. Misky y Algodón deben activar el circuito; Misty debe cortar la enredadera blindada.",needs:"Misky + Algodón + Misty",tasks:["plates","claw"],color:"#91d5a3"},
  {id:"electronics",name:"Cortocircuito",teacher:"Profesor de Electrónica",floors:2,reward:"Ilustración exclusiva · Suga −15% de recarga · pedrada +20% de alcance · 150 monedas",coins:150,
    brief:"Cruza el arco eléctrico con la barrera activa y apaga el relé remoto con una pedrada. Derrota a los robots de ambas plantas.",needs:"Barrera + pedrada",tasks:["shield","relay"],color:"#ddbf83"}
];
export const missionById=id=>MISSIONS.find(m=>m.id===id);
export const TASK_LABELS={jump:"Doble salto en la plataforma",dash:"Cruzar puente con dash largo",plates:"Activar las dos placas a la vez",claw:"Cortar enredadera con Misty",shield:"Cruzar arco con barrera activa",relay:"Impactar el relé con pedrada"};
export function createMissionRun(id){
  const mission=missionById(id);
  if(!mission)throw new Error("Encargo desconocido");
  return {mission,flags:{},clawHits:0,plateTime:0};
}
export function missionReady(run,enemies){
  return !!run&&run.mission.tasks.every(t=>run.flags[t])&&enemies.length>0&&enemies.every(e=>!e.alive);
}
export const rect=(x,y,width,height,kind="solid")=>({x,y,width,height,kind});
const point=(id,x,y,properties={})=>({id,x,y,width:0,height:0,point:true,properties});
const gate=(id,x,y,w,h,task)=>({...rect(x,y,w,h),id,properties:{missionTask:task}});
export function createMissionLevel(id){
  const run=createMissionRun(id),base=704,width=1568,height=832;
  const solid=[rect(0,base,width,32),rect(0,0,24,height),rect(width-24,0,24,height)];
  const oneWay=(x,y,w)=>rect(x,y,w,16,"oneway");
  const oneway=[],enemies=[],checkpoint=[point("mission_start",80,base)],abilityGate=[];
  const bots=(kind,xs,y)=>xs.forEach(x=>enemies.push(point("mission_enemy_"+enemies.length,x,y,{kind,money:0,respawnSeconds:0})));
  let goal;
  if(id==="archive"){
    // 168 px lift: a 96 px ordinary jump cannot reach it. Bridge gap is
    // 424 px at the same altitude; the normal 297 px dash cannot span it.
    oneway.push(oneWay(110,536,510),oneWay(1044,536,494),oneWay(1100,452,150),oneWay(1244,368,294));
    checkpoint.push(point("mission_mid",185,536),point("mission_top",1140,536));
    abilityGate.push(gate("jump_gate",355,0,24,536,"jump"),gate("dash_gate",1112,0,24,536,"dash"));
    bots("alcidesbot_melee",[420,770,1250],base);
    bots("alcidesbot_laser",[440,1310,1470],536);
    bots("alcidesbot_planter",[1380,1500],368);
    goal=point("mission_goal",1500,368);
  }else if(id==="garden"){
    oneway.push(oneWay(465,620,170),oneWay(580,536,958));
    checkpoint.push(point("mission_mid",625,536),point("mission_top",1030,536));
    abilityGate.push(gate("plates_gate",440,0,24,base,"plates"),gate("claw_gate",850,0,28,base,"claw"));
    bots("husky",[220,360],base);bots("alcidesbot_planter",[670,780,1090,1320],536);
    bots("alcidesbot_melee",[1050,1430],base);
    goal=point("mission_goal",1485,536);
  }else{
    oneway.push(oneWay(490,620,170),oneWay(620,536,918));
    checkpoint.push(point("mission_mid",690,536),point("mission_top",1100,536));
    // Conductive field is solid until passed with live barrier; the relay is
    // physically on the accessible side of its own full-height door.
    abilityGate.push(gate("shield_gate",410,0,22,base,"shield"),gate("relay_gate",1050,0,24,base,"relay"));
    bots("alcidesbot_melee",[195,325,730],base);
    bots("alcidesbot_laser",[800,930,1230,1450],536);
    bots("alcidesbot_planter",[1280],base);
    goal=point("mission_goal",1490,536);
  }
  return {map:{tilesets:[{}]},width,height,tileSize:32,solid,oneway,tileLayers:[],furniture:[],objects:{spawn:[point("mission_start",80,base)],checkpoint,enemy:enemies,abilityGate},goal};
}
// A route-specific check, not a check for ownership. A real projectile must hit
// relay; other challenges are marked by the actual traversal and actor states.
export function checkMissionMovement(run,actor,center,feet,hasLongDash,shieldActive){
  if(!run)return null;
  if(run.mission.id==="archive"){
    if(!run.flags.jump&&actor.extraJump&&actor.grounded===false&&feet<=550&&center>=110&&center<355){run.flags.jump=true;return "jump";}
    if(!run.flags.dash&&actor.dashTimer>0&&hasLongDash&&actor.facing>0&&center>=1000&&center<=1120&&feet>=410&&feet<=545){run.flags.dash=true;return "dash";}
  }
  if(run.mission.id==="electronics"&&!run.flags.shield&&shieldActive&&center>=370&&center<=410&&feet>=650&&feet<=710){run.flags.shield=true;return "shield";}
  return null;
}
export function hitMissionRelay(run,previous,projectile){
  if(run?.mission.id!=="electronics"||!run.flags.shield||run.flags.relay||projectile.age<.11)return false;
  // Swept collision with the exposed relay, which is on the second floor.
  const x=1000,y=518;
  if(Math.min(previous.x,projectile.x)>x+9||Math.max(previous.x,projectile.x)<x-9||Math.min(previous.y,projectile.y)>y+14||Math.max(previous.y,projectile.y)<y-14)return false;
  run.flags.relay=true;projectile.done=true;return true;
}
export function drawMissionWorld(ctx,level,run){
  const {width,height}=level,accent=run.mission.color;
  ctx.fillStyle="#263c3c";ctx.fillRect(0,0,width,height);
  for(let x=32;x<width;x+=160){
    for(let y of [384,552,720]){
      ctx.fillStyle="#192e32";ctx.fillRect(x,y-140,135,120);
      ctx.fillStyle=accent;ctx.globalAlpha=.33;ctx.fillRect(x+4,y-136,127,112);ctx.globalAlpha=1;
      ctx.fillStyle="#233b42";ctx.fillRect(x+65,y-136,5,112);ctx.fillRect(x+4,y-88,127,5);
      ctx.fillStyle="#617b78";ctx.fillRect(x,y-23,135,4);
    }
    ctx.fillStyle="#344f4a";ctx.fillRect(x+139,0,8,height);
  }
  for(const r of [...level.solid,...level.oneway]){
    ctx.fillStyle="#273139";ctx.fillRect(r.x,r.y,r.width,r.height);
    ctx.fillStyle="#c9a55d";ctx.fillRect(r.x,r.y,r.width,4);
    ctx.fillStyle="#605954";for(let x=r.x;x<r.x+r.width;x+=32)ctx.fillRect(x,r.y+7,2,Math.max(0,r.height-7));
  }
}
export function drawMissionMarkers(ctx,level,run,label,ready=false){
  const marker=(x,y,text,done)=>{
    ctx.fillStyle=done?"#77da9f":"#f0bf65";ctx.fillRect(x-13,y-18,26,18);ctx.fillStyle="#253c40";ctx.fillRect(x-9,y-14,18,9);label(x,y-24,text);
  };
  if(run.mission.id==="archive"){
    label(185,536-40,run.flags.jump?"DOBLE SALTO ✓":"DOBLE SALTO ↑");
    label(585,536-30,"DASH LARGO →");
  }else if(run.mission.id==="garden"){
    marker(150,704,"MISKY",run.flags.plates);marker(330,704,"ALGODÓN",run.flags.plates);
    label(834,536-44,run.flags.claw?"ENREDADERA ABIERTA":("GARRAS "+run.clawHits+"/3"));
  }else{
    ctx.fillStyle=run.flags.shield?"#8fe4b2":"#f3c866";ctx.globalAlpha=.55;ctx.fillRect(375,612,35,92);ctx.globalAlpha=1;
    label(400,597,"BARRERA · B");
    marker(1000,536,"RELÉ · X",run.flags.relay);
  }
  marker(level.goal.x,level.goal.y,ready?"PREMIO · E":"ENCARGO · E",ready);
}
