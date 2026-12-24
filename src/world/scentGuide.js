// The order follows each map's actual narrative goals. Checkpoints are
// intermediate waypoints rather than shortcuts straight to the last clue.
export function scentTarget(area,objects,flags,checkpoint,actor,dx){
  const f=flags, point=id=>Object.values(objects).flat().find(o=>o.id===id);
  const routes={
    agora:[["cp_dash",!f.hasDash],["cp_suga",!f.suga],["julian",!f.backpack],["food",!f.food],["cp_roof",true],["exit_21",f.food]],
    bloque_21:[["checkpoint_entry",true],["mouse_unlock",!f.mouse_roster],["checkpoint_mouse",f.mouse_roster],["plate_m1_a",!f.b21_press],["checkpoint_canteen",f.b21_press&&!f.b21_key],["plate_e_a",f.b21_press&&!f.b21_circuit],["b21_key",f.b21_circuit&&!f.b21_key],["checkpoint_final",f.b21_key],["exit_20",f.b21_key]],
    bloque_20:[["b20_alcides",!f.story_b20_alcides],["b20_checkpoint",!f.b20_clue],["b20_checkpoint_upper",!f.b20_clue],["b20_clue",!f.b20_clue],["b20_exit_b14",f.b20_clue]],
    bloque_14:[["b14_checkpoint_entry",!f.misty_roster],["b14_checkpoint_mid",!f.misty_roster],["b14_checkpoint_pre_arena",!f.misty_roster],["b14_misty",!f.misty_roster],["b14_safe",f.misty_roster&&!f.b14_safe_broken],["b14_coliseo_clue",f.b14_safe_broken&&!f.b14_coliseo_clue],["b14_checkpoint_final",f.b14_coliseo_clue],["b14_exit_coliseo",f.b14_coliseo_clue]],
    coliseo:[["coliseo_laugh_event",!f.coliseo_scene_seen],["coliseo_cp",!f.coliseo_julian_seen],["coliseo_cp_end",!f.coliseo_julian_seen],["coliseo_julian",!f.coliseo_julian_seen],["coliseo_exit_intercampus",f.intercampus_unlocked&&!f.intercampus_nachito],["coliseo_exit_b16",f.coliseo_julian_seen]],
    intercampus:[["intercampus_cp_entry",true],["intercampus_cp_mid",!f.intercampus_scent],["intercampus_cp_circuit",!f.intercampus_scent],["intercampus_scent_terminal",!f.intercampus_scent],["intercampus_plate_misky",f.intercampus_scent&&!f.intercampus_mice],["intercampus_crate",f.intercampus_mice&&!f.intercampus_claw],["intercampus_nachito",f.intercampus_claw&&!f.intercampus_nachito],["intercampus_exit_b16",f.intercampus_nachito]],
    bloque_16:[["b16_checkpoint_entry",!f.b16_permit_b19],["b16_checkpoint_f2",!f.b16_alarm_1_broken],["b16_plate_moon_1",!f.b16_eye_1_off],["b16_alarmbot_1",f.b16_eye_1_off&&!f.b16_alarm_1_broken],["b16_checkpoint_f3",f.b16_alarm_1_broken&&!f.b16_alarm_2_broken],["b16_plate_moon_2",f.b16_alarm_1_broken&&!f.b16_eye_2_off],["b16_alarmbot_2",f.b16_eye_2_off&&!f.b16_alarm_2_broken],["b16_checkpoint_f4",f.b16_alarm_2_broken&&!f.b16_alarm_3_broken],["b16_plate_moon_3",f.b16_alarm_2_broken&&!f.b16_eye_3_off],["b16_alarmbot_3",f.b16_eye_3_off&&!f.b16_alarm_3_broken],["b16_checkpoint_professor",f.b16_alarm_3_broken&&!f.b16_professor_defeated],["b16_professor_arena",f.b16_alarm_3_broken&&!f.b16_professor_defeated],["b16_permits_b19",f.b16_professor_defeated&&!f.b16_permit_b19],["b16_exit_b19",f.b16_permit_b19]],
    bloque_19:[...["f1","f2","f3","f4","roof"].map(n=>["b19_checkpoint_"+n,!f.b19_alcides_defeated]),["b19_alcides_arena",!f.b19_alcides_defeated],["b19_xamantha",f.b19_alcides_defeated&&!f.story_b19_reunion]]
  };
  const route=routes[area]||[], cpIndex=route.findIndex(([id])=>id===checkpoint);
  const checkpoints=new Set((objects.checkpoint||[]).map(o=>o.id));
  const cx=actor.x+actor.width/2,feet=actor.y+actor.height;
  for(let i=0;i<route.length;i++){
    const [id,active]=route[i],o=point(id);if(!active||!o)continue;
    const isCheckpoint=checkpoints.has(id);
    if(isCheckpoint&&(i<=cpIndex||o.y>feet+160))continue;
    if(isCheckpoint&&Math.abs(dx(o.x,cx,feet))<38&&Math.abs(o.y-feet)<38)continue;
    // Arenas store their top-left corner; aim at the entrance on the floor.
    return {id,x:o.x+(id.endsWith("_arena")?40:0),y:o.y+(id.endsWith("_arena")?o.height:0),label:isCheckpoint?"CHECKPOINT":id.includes("exit")?"SALIDA":id.includes("clue")||id.includes("nachito")?"PISTA":"OBJETIVO"};
  }
  return null;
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
