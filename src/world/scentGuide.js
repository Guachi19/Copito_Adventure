// Ordered story stages (not proximity): the earliest unfinished stage takes
// priority. All unfinished future stages and optional points remain scoutable.
const met=(f,v)=>!v||(Array.isArray(v)?v:[v]).every(k=>k==="dash"?f.hasDash||f.dash:f[k]);
function stage(ids,label,done,...args){const [ready,extra={}]=args;return {ids:Array.isArray(ids)?ids:[ids],label,done,ready:args.length===0||Boolean(ready),...extra};}
function stages(area,f){
  switch(area){
    case "agora": return [
      stage("cp_dash","Orbe de dash",f.hasDash),stage("cp_suga","Encontrar a Suga",f.suga,f.hasDash),
      stage("julian","Julián · mochila y mapa",f.backpack,f.suga),
      stage("food","Desbloquear comida",f.food,f.backpack&&f.world_map),
      stage("exit_21","Salida al Bloque 21",false,f.food)];
    case "bloque_21":return [
      stage("mouse_unlock","Rescatar a Misky y Algodón",f.mouse_roster),
      stage(["plate_m1_a","plate_m1_b"],"Prensa doble",f.b21_press,f.mouse_roster),
      stage(["plate_e_a","plate_e_b"],"Circuito de electrónica",f.b21_circuit,f.b21_press),
      stage("b21_key","Llave del Bloque 20",f.b21_key,f.b21_circuit),
      stage("exit_20","Salida al Bloque 20",false,f.b21_key)];
    case "bloque_20":return [
      stage("b20_alcides","Hablar con Alcides",f.story_b20_alcides||f.b20_clue),
      stage("b20_clue","Manilla XKHC",f.b20_clue),
      stage("b20_exit_b14","Salida al Bloque 14",false,f.b20_clue)];
    case "bloque_14":return [
      stage("b14_arena","Arena · derrota los 12 robots",f.b14_arena_clear||f.misty_roster,true,{point:{x:1600,y:800}}),
      stage("b14_misty","Rescatar a Misty",f.misty_roster,f.b14_arena_clear),
      stage("b14_safe","Abrir caja fuerte con Misty",f.b14_safe_broken||f.b14_coliseo_clue,f.misty_roster),
      stage("b14_coliseo_clue","Mochila de Xamantha",f.b14_coliseo_clue,f.b14_safe_broken),
      stage("b14_exit_coliseo","Salida al Coliseo",false,f.b14_coliseo_clue)];
    case "coliseo":return [
      stage("coliseo_laugh_event","Recuerdo del Coliseo",f.coliseo_scene_seen),
      stage("coliseo_julian","Julián · mejorar mochila y mapa",f.coliseo_julian_seen,f.coliseo_scene_seen),
      stage("coliseo_exit_b16","Salida al Bloque 16",false,f.coliseo_julian_seen)];
    case "intercampus":return [
      stage("intercampus_scent_terminal","Rastro de Nachito · Copito",f.intercampus_scent),
      stage(["intercampus_plate_algodon","intercampus_plate_misky"],"Circuito de Nachito",f.intercampus_mice,f.intercampus_scent),
      stage("intercampus_crate","Caja de Nachito · Misty",f.intercampus_claw,f.intercampus_mice),
      stage("intercampus_nachito","Nachito y carta",f.intercampus_nachito,f.intercampus_claw),
      stage("intercampus_exit_b16","Salida al Bloque 16",false,f.intercampus_nachito)];
    case "bloque_16":return [
      ...[1,2,3].flatMap(i=>[
        stage(["b16_plate_sun_"+i,"b16_plate_moon_"+i],"Desactivar cámaras "+i,f["b16_eye_"+i+"_off"]||f["b16_alarm_"+i+"_broken"],i===1||f["b16_alarm_"+(i-1)+"_broken"]),
        stage("b16_alarmbot_"+i,"Romper seguro "+i+" · Misty",f["b16_alarm_"+i+"_broken"],f["b16_eye_"+i+"_off"])]),
      stage("b16_professor_arena","Profesor · combate",f.b16_professor_defeated||f.b16_permit_b19,f.b16_alarm_3_broken),
      stage("b16_permits_b19","Permisos del Bloque 19",f.b16_permit_b19,f.b16_professor_defeated),
      stage("b16_exit_b19","Salida al Bloque 19",false,f.b16_permit_b19)];
    case "bloque_19":return [
      stage("b19_alcides_arena","Alcides · azotea",f.b19_alcides_defeated),
      stage("b19_xamantha","Reencuentro con Xamantha",f.story_b19_reunion,f.b19_alcides_defeated)];
    default:return [];
  }
}
const areaLabel={agora:"Ágora",bloque_21:"Bloque 21",bloque_20:"Bloque 20",bloque_14:"Bloque 14",bloque_16:"Bloque 16",bloque_19:"Bloque 19",coliseo:"Coliseo",intercampus:"Intercampus"};
function pointFor(o,override){
  return override||{x:o.x+(o.id.endsWith("_arena")?40:0),y:o.y+(o.id.endsWith("_arena")?o.height:0)};
}
function stageMarkers(area,objects,flags){
  const points=new Map(Object.values(objects).flat().map(o=>[o.id,o]));
  const used=new Set(),markers=[],route=stages(area,flags);
  for(const [index,s] of route.entries())for(const id of s.ids){
    const o=points.get(id);if(!o||s.done)continue;
    used.add(id);
    const p=o.properties||{},actor=p.acceptedActor||p.acceptsActor;
    markers.push({id,...pointFor(o,s.point),label:s.label+(actor?" · "+(actor==="algodon"?"Algodón":"Misky"):""),kind:"story",locked:!s.ready,stage:index});
  }
  return {markers,used,route};
}
// Choose an unfinished actionable route step. The final block's alternating
// staircase needs intermediate checkpoints when the next floor is above us.
export function scentTarget(area,objects,flags,checkpoint,actor,dx){
  const {markers}=stageMarkers(area,objects,flags);
  const live=markers.filter(m=>!m.locked);
  if(!live.length)return null;
  const feet=actor.y+actor.height,cx=actor.x+actor.width/2;
  const nextStage=Math.min(...live.map(m=>m.stage));
  if(area==="bloque_19"&&!flags.b19_alcides_defeated){
    const cps=objects.checkpoint||[];
    const current=cps.find(c=>c.id===checkpoint);
    const ceiling=Math.min(feet+160,current?.y??feet+160);
    const next=cps.filter(c=>c.y<ceiling-40&&c.y<feet-100).sort((a,b)=>b.y-a.y)[0];
    if(next)return {id:next.id,x:next.x,y:next.y,label:"Checkpoint · siguiente piso",kind:"checkpoint"};
  }
  return live.filter(m=>m.stage===nextStage)
    .sort((a,b)=>Math.hypot(dx(a.x,cx,feet),a.y-feet)-Math.hypot(dx(b.x,cx,feet),b.y-feet))[0];
}
export function scentMarkers(area,objects,f,checkpoint,actor,dx,collected=[]){
  const {markers,used}=stageMarkers(area,objects,f);
  const collectedSet=new Set(collected);
  const add=(o,label,kind,locked=false)=>{
    if(used.has(o.id))return;
    used.add(o.id);markers.push({id:o.id,...pointFor(o),label,kind,locked});
  };
  for(const o of objects.checkpoint||[])add(o,o.id===checkpoint?"Checkpoint actual":"Checkpoint","checkpoint",!met(f,o.properties?.requires));
  for(const o of objects.worldExit||[]){
    const target=o.properties?.targetArea;
    const locked=!met(f,o.properties?.requires)||(target==="bloque_19"&&!f.b16_permit_b19)||(target==="coliseo"&&area==="agora"&&!f.b14_coliseo_clue);
    add(o,target==="intercampus"&&area==="coliseo"?"Intercampus · Nachito (opcional)":"Salida · "+(areaLabel[target]||target), "exit",locked);
  }
  for(const o of objects.storyNpc||[])if(!f[o.properties?.flag])add(o,o.properties?.npc==="julian"?"Julián":"Alcides","story",!met(f,o.properties?.requires));
  for(const o of objects.npcShop||[])if(!met(f,o.properties?.grants))add(o,"Julián · mochila","story",!met(f,o.properties?.requires));
  for(const o of objects.summon||[])add(o,"Julián · tienda de gadgets","optional",!met(f,o.properties?.requires));
  for(const o of objects.mapUpdate||[])add(o,"Mapa","optional",!met(f,o.properties?.requires));
  for(const o of objects.fantasyCamera||[])if(!met(f,o.properties?.sets))add(o,"Cámara láser","optional",!met(f,o.properties?.requiresFlags));
  for(const o of objects.upgrade||[])if(!collectedSet.has(o.id))add(o,o.kind==="heart"?"Corazón permanente":"Mejora de poder","upgrade");
  const next=scentTarget(area,objects,f,checkpoint,actor,dx);
  return markers.map(m=>({...m,primary:m.id===next?.id}));
}
export function drawScentArrow(ctx,actor,target,dx,remaining){
  if(!target||remaining<=0)return;
  const x=actor.x+actor.width/2,y=actor.y+actor.height/2;
  const angle=Math.atan2(target.y-y,dx(target.x,x,actor.y+actor.height));
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  ctx.globalAlpha=Math.min(1,remaining/.45);ctx.fillStyle="#193e41";
  ctx.beginPath();ctx.moveTo(8,-5);ctx.lineTo(31,-5);ctx.lineTo(31,-11);ctx.lineTo(46,0);ctx.lineTo(31,11);ctx.lineTo(31,5);ctx.lineTo(8,5);ctx.closePath();ctx.fill();
  ctx.fillStyle="#a5f8bd";ctx.beginPath();ctx.moveTo(10,-3);ctx.lineTo(34,-3);ctx.lineTo(34,-7);ctx.lineTo(42,0);ctx.lineTo(34,7);ctx.lineTo(34,3);ctx.lineTo(10,3);ctx.closePath();ctx.fill();ctx.restore();
  ctx.save();ctx.globalAlpha=Math.min(1,remaining/.45);ctx.font="bold 10px system-ui";ctx.textAlign="center";ctx.strokeStyle="#193e41";ctx.lineWidth=3;ctx.strokeText(target.label,x,y-25);ctx.fillStyle="#d7ffab";ctx.fillText(target.label,x,y-25);ctx.restore();
}
// Draw in screen pixels so markers stay readable even at full building zoom.
// Every point retains its icon; labels are laid out to avoid obscuring others.
export function drawScentMarkers(ctx,markers,camera,zoom,width,height,worldWidth,wrapAt){
  const placed=[],points=[];
  for(const m of markers){
    const offsets=wrapAt(m.y)&&width/zoom<worldWidth?[-worldWidth,0,worldWidth]:[0];
    for(const offset of offsets){
      const x=(m.x+offset-camera.x)*zoom,y=(m.y-camera.y)*zoom-10;
      if(x<0||x>width||y<0||y>height)continue;
      points.push({...m,x,y});
    }
  }
  const colors={story:"#85e8ce",checkpoint:"#a9ccff",upgrade:"#f5aafc",optional:"#d7d2ff",exit:"#e8d5a3"};
  ctx.save();ctx.font="bold 11px system-ui";ctx.textAlign="center";
  for(const m of points.sort((a,b)=>Number(b.primary)-Number(a.primary)||Number(a.locked)-Number(b.locked))){
    const color=m.primary?"#ffe08a":m.locked?"#a3a4b3":colors[m.kind]||"#a9ffe2";

    const w=Math.min(width-10,ctx.measureText(m.label).width+12),lx=Math.max(w/2+3,Math.min(width-w/2-3,m.x));
    for(const dy of [-24,-42,-60,18,36,54]){
      const ly=m.y+dy,box={x:lx-w/2,y:ly-11,w,h:15};
      if(box.y<2||box.y+box.h>height||placed.some(b=>box.x<b.x+b.w&&b.x<box.x+box.w&&box.y<b.y+b.h&&b.y<box.y+box.h))continue;
      placed.push(box);ctx.fillStyle="#193b35e8";ctx.fillRect(box.x,box.y,box.w,box.h);
      ctx.fillStyle=color;ctx.fillText(m.label,lx,ly,w-5);break;
    }
  }
  // The priority marker stays above a future locked marker at the same point.
  for(const m of points.slice().reverse()){
    const color=m.primary?"#ffe08a":m.locked?"#a3a4b3":colors[m.kind]||"#a9ffe2";
    ctx.fillStyle="#213f40";ctx.strokeStyle=color;ctx.lineWidth=m.primary?3:1.5;
    ctx.beginPath();ctx.moveTo(m.x,m.y-7);ctx.lineTo(m.x+7,m.y);ctx.lineTo(m.x,m.y+7);ctx.lineTo(m.x-7,m.y);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillStyle=color;ctx.fillRect(m.x-2,m.y-2,4,4);
    if(m.locked){ctx.fillRect(m.x-2,m.y-4,4,2);ctx.fillStyle="#213f40";ctx.fillRect(m.x-1,m.y-3,2,2);}
  }
  ctx.restore();
}
