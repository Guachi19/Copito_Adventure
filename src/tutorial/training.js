// Standalone, repeatable training. No campaign map or campaign unlock is needed.
export const TRAINING_DUMMY_KIND = "tutorial_dummy";
export const TRAINING_FLOOR = 448;
export const TRAINING_LESSONS = [
  {title:"Primeros pasos",teacher:"Xamantha",pet:"copito",layout:"steps",
    hint:"A / D · W o Espacio · S",
    lines:["¡Vamos, Copito! Usa A y D para caminar. Si no estás con los ratones separados, también puedes usar las flechas.",
      "Salta con W o Espacio. S (o flecha abajo) te permite caer rápidamente. Sube los escalones y vuelve al punto de partida."]},
  {title:"Dash y ataques",teacher:"Xamantha",pet:"copito",dummy:650,
    hint:"K o Shift · J",
    lines:["¡Corre, pequeño! Pulsa K o Shift para hacer un dash hacia donde miras. Recuperas el impulso cuando vuelves a tocar el suelo.",
      "J es tu ataque. Golpea al maniquí, espera el breve enfriamiento y vuelve a atacar. ¡No hace falta aporrear el teclado!"]},
  {title:"El olfato de Copito",teacher:"Xamantha",pet:"copito",layout:"scent",
    hint:"Q · WASD · − / +",
    lines:["Tu nariz es extraordinaria, Copito. Desde el suelo, pulsa Q para buscar pistas. Mueve la cámara con WASD y usa − y + para cambiar el zoom.",
      "Localiza el otro checkpoint y pulsa Q otra vez para volver al control normal. Verás una flecha hacia el otro checkpoint durante unos segundos. En la aventura el olfato te ayuda a encontrar objetivos."]},
  {title:"Las garras de Misty",teacher:"Xamantha",pet:"misty",layout:"crate",
    hint:"V junto al checkpoint · J × 3 · K",
    lines:["Misty, es tu turno. Cerca de un checkpoint, V te permite alternar entre tú y Copito.",
      "Con J usas tus garras para combatir y abrir ciertas cajas. Acércate a la caja de práctica, mira hacia ella y dale tres zarpazos. K también te permite dashear."]},
  {title:"Misky y Algodón",teacher:"Xamantha",pet:"mice",layout:"plates",
    hint:"WASD / J / K · flechas / U / L · R · C",
    lines:["¡Mis ratoncitos! T cambia al equipo de ratones junto a un checkpoint. Misky usa WASD, J y K. Algodón usa las flechas, U para atacar y L para el dash.",
      "Párense en las dos placas con sus nombres a la vez. Comparten vida, pero cada uno se mueve por separado. C cambia la cámara entre ambos.",
      "Acérquense y pulsen R para reunirse; R vuelve a separarlos. J o U atacan, y S o flecha abajo permiten el pogo."]},
  {title:"Suga al rescate",teacher:"Xamantha",pet:"copito",dummy:610,health:3,foodReady:true,
    hint:"F (O para Algodón) · H",
    lines:["¡Suga también hace parte del equipo! Junto al checkpoint, F la llama para curarte. Si eres Algodón, usa O. Antes de curarte, prueba H para gastar una ración.",
      "Lejos del checkpoint, F invoca a Suga para atacar un enemigo cercano de la misma plataforma. Si la llamas en el aire sobre un enemigo puede hacer un pogo más potente. Espera su enfriamiento antes de repetir.",
      "La comida se recarga cada cinco enemigos vencidos. H recupera un corazón si tienes una ración lista. Aquí ya tienes una para practicar."]},
  {title:"Mochila y dos bolsillos",teacher:"Julián",pet:"copito",dummy:650,
    hint:"I · equipa hasta dos gadgets",
    lines:["¡Hola, equipo! Pulsa I para abrir la mochila. Aquí están prestados todos mis gadgets; en la aventura tendrás que conseguirlos.",
      "Puedes equipar hasta dos: toca uno para equiparlo y vuelve a tocarlo para retirarlo. Si los dos bolsillos están llenos, libera uno primero.",
      "Combina habilidades según el obstáculo. Por ejemplo, los botines de resorte y el micropropulsor te dan más movilidad. En la aventura, M abre el mapa cuando lo consigas."]},
  {title:"Doble salto",teacher:"Julián",pet:"copito",gadgets:["double_jump"],layout:"high",
    hint:"W · W de nuevo en el aire",
    lines:["Los botines de resorte dan un segundo salto. Pulsa W, suelta y vuelve a pulsarlo mientras estés en el aire.",
      "Intenta subir al andén alto. Un salto normal no basta; saltar otra vez cerca del punto más alto te permite llegar."]},
  {title:"Almohadillas gecko",teacher:"Julián",pet:"copito",gadgets:["wall_grip"],layout:"wall",
    hint:"Mantén D contra el muro · pulsa W",
    lines:["Las almohadillas gecko te ayudan a deslizarte despacio por las paredes. Salta hacia el muro y sigue manteniendo la dirección hacia él.",
      "Pulsa W repetidamente mientras estés pegado a la pared para escalar. Llega a la parte superior sin usar doble salto."]},
  {title:"Dash largo",teacher:"Julián",pet:"copito",gadgets:["long_dash"],layout:"gap",
    hint:"W desde el borde · K en el aire",
    lines:["Este micropropulsor hace el dash más rápido y prolongado. ¡Mira ese hueco! Ve hasta el borde, salta hacia la otra orilla y pulsa K.",
      "Si caes, vuelves al checkpoint. Prueba también cambiar el gadget en la mochila para comparar la distancia del dash normal."]},
  {title:"Dos gadgets combinados",teacher:"Julián",pet:"copito",gadgets:["double_jump","long_dash"],layout:"combo",
    hint:"W · W · K hacia la plataforma elevada",
    lines:["Ahora llevas botines y micropropulsor al mismo tiempo. Salta junto al borde, usa el segundo salto cerca del punto más alto y activa el dash hacia la plataforma elevada del otro lado.",
      "No todos los obstáculos se resuelven con un solo gadget. ¡Experimenta con las combinaciones!"]},
  {title:"Pedradas y barrera",teacher:"Julián",pet:"copito",gadgets:["pebble","barrier"],dummy:650,attacks:true,
    hint:"X / Y · B",
    lines:["Con el morral de pedradas, X lanza una piedra hacia donde miras. Algodón utiliza Y. Espera la recarga entre disparos.",
      "B activa el emisor de barrera; úsalo justo antes de recibir un golpe. La protección dura poco y se recarga. Acércate al maniquí para probarla."]},
  {title:"Parry",teacher:"Julián",pet:"copito",gadgets:["pebble"],dummy:540,attacks:true,
    hint:"Acércate · espera el aviso · J o X",
    lines:["El maniquí prepara un golpe y luego ejecuta su ataque. Cuando veas la señal de aviso, espera hasta que vaya a salir el golpe y responde con J.",
      "Si los ataques se cruzan durante la fase activa, se cancelan: ¡PARRY! Una pedrada bien sincronizada también funciona. No es invulnerabilidad permanente; importa el momento."]},
  {title:"Pogo",teacher:"Julián",pet:"copito",dummy:650,layout:"pogo",
    hint:"W · cae sobre la cabeza · S",
    lines:["Salta por encima del maniquí y cae sobre su cabeza para rebotar. Pulsa S para realizar una caída rápida; Algodón usa flecha abajo.",
      "El rebote recupera tu dash y el doble salto. Si usas la plataforma alta, podrás practicar desde arriba sin tocar los costados."]},
  {title:"Entrenamiento libre",teacher:"Julián",pet:"copito",gadgets:["pebble","barrier"],dummy:660,attacks:true,layout:"free",
    hint:"I · cambia de mascota en el checkpoint",
    lines:["¡Muy bien! El patio es de ustedes. Cambien de mascota junto al checkpoint, equipen dos gadgets y practiquen a su ritmo.",
      "Pueden repetir cualquier lección desde el panel. Cuando estén listos, salgan al menú. Nada de lo que hagan aquí cambia su aventura."]}
];

const solid=(x,y,width,height)=>({x,y,width,height,kind:"solid"});
const ledge=(x,y,width)=>({x,y,width,height:12,kind:"oneway"});
const point=(id,x,y,properties={})=>({id,x,y,width:0,height:0,properties});
export function createTrainingLevel(lesson){
  const y=TRAINING_FLOOR, width=1600, height=640;
  let floor=[solid(0,y,width,height-y)],oneway=[];
  const objects={spawn:[point("practice_spawn",220,y)],checkpoint:[point("practice_cp",220,y)]};
  if(lesson.layout==="steps")oneway=[ledge(430,390,115),ledge(570,332,115),ledge(715,274,140)];
  if(lesson.layout==="scent")objects.checkpoint.push(point("practice_far",1250,y));
  if(lesson.layout==="crate")objects.breakable=[point("tutorial_crate",600,y,{actor:"misty",hitType:"claw",hits:3,sets:"tutorial_crate_open"})];
  if(lesson.layout==="plates")objects.switch=[point("tutorial_misky",520,y,{acceptedActor:"misky",puzzleId:"tutorial_circuit"}),point("tutorial_algodon",750,y,{acceptedActor:"algodon",puzzleId:"tutorial_circuit"})];
  if(lesson.layout==="high")oneway=[ledge(560,300,220)];
  if(lesson.layout==="wall")floor.push(solid(690,210,86,238));
  if(lesson.layout==="gap"||lesson.layout==="combo"){
    const raised=lesson.layout==="combo";
    floor=[solid(0,y,520,height-y),solid(1060,raised?285:y,540,height-(raised?285:y))];
    objects.checkpoint.push(point("practice_far",1200,raised?285:y));
  }
  if(lesson.layout==="pogo")oneway=[ledge(405,375,130),ledge(535,315,100)];
  if(lesson.layout==="free"){floor.push(solid(1050,238,80,210));oneway=[ledge(800,375,105),ledge(920,305,105)];}
  return {width,height,tileSize:32,map:{tilesets:[{firstgid:1,columns:1}]},tileLayers:[],solid:floor,oneway,objects,furniture:[],trainingLesson:lesson};
}

export function createTrainingDummy(lesson){
  if(!lesson.dummy)return [];
  return [{id:"practice_dummy",kind:TRAINING_DUMMY_KIND,x:lesson.dummy-14,y:TRAINING_FLOOR-52,width:28,height:52,alive:true,health:999,direction:-1,grounded:true,vx:0,vy:0,hurtTimer:0,flashTimer:0,meleeCooldown:.6,meleeAttack:null,parriedTimer:0,attacks:!!lesson.attacks}];
}

// Drawn at world scale, with a 52-pixel silhouette (two Macetabot bodies).
// Solid collision geometry and visual platform edges share the same coordinates.
export function drawTrainingArena(ctx,level){
  ctx.fillStyle="#c4d8c8";ctx.fillRect(0,0,level.width,level.height);
  ctx.fillStyle="#dce9d6";ctx.fillRect(0,0,level.width,190);
  ctx.fillStyle="#a3bda9";ctx.fillRect(0,188,level.width,7);
  ctx.fillStyle="#769b89";ctx.fillRect(0,326,level.width,8);
  for(let x=25;x<level.width;x+=205){
    ctx.fillStyle="#8fae9e";ctx.fillRect(x,195,184,126);
    ctx.fillStyle="#bedad6";ctx.fillRect(x+5,201,174,114);
    ctx.fillStyle="#e5eee0";ctx.fillRect(x+9,204,80,105);
    ctx.fillStyle="#6b9385";ctx.fillRect(x+90,201,4,114);
    ctx.fillStyle="#a1bbaa";ctx.fillRect(x+2,315,180,4);
    if(!level.solid.some(r=>r.y===TRAINING_FLOOR&&x+20>=r.x&&x+50<=r.x+r.width))continue;
    ctx.fillStyle="#54765d";ctx.fillRect(x+25,408,20,28);
    ctx.fillStyle="#6c9974";ctx.fillRect(x+17,389,36,20);
    ctx.fillStyle="#8eb58a";ctx.fillRect(x+24,381,21,14);
    ctx.fillStyle="#b97e5c";ctx.fillRect(x+20,435,30,13);
  }
  for(const r of level.solid){
    ctx.fillStyle="#536c60";ctx.fillRect(r.x,r.y,r.width,r.height);
    ctx.fillStyle="#b5a076";ctx.fillRect(r.x,r.y,r.width,9);
    ctx.fillStyle="#8b795a";ctx.fillRect(r.x,r.y+9,r.width,5);
    ctx.fillStyle="#657f6d";for(let x=r.x+4;x<r.x+r.width-3;x+=32)ctx.fillRect(x,r.y+17,2,20);
  }
  for(const r of level.oneway){
    ctx.fillStyle="#8a7755";ctx.fillRect(r.x,r.y,r.width,r.height);
    ctx.fillStyle="#d9bd82";ctx.fillRect(r.x,r.y,r.width,4);
    ctx.fillStyle="#4d685b";ctx.fillRect(r.x+4,r.y+8,r.width-8,4);
  }
}

export function drawTrainingDummy(ctx,e){
  const phase=e.meleeAttack?.time??-1, wind=phase>=0&&phase<.28, swing=phase>=.28&&phase<.46;
  ctx.save();ctx.translate(Math.round(e.x+e.width/2),Math.round(e.y+e.height));ctx.scale(e.direction,1);
  ctx.fillStyle="#39423c";ctx.fillRect(-15,-3,30,3);
  ctx.fillStyle="#6b4935";ctx.fillRect(-11,-23,9,20);ctx.fillRect(2,-23,9,20);
  ctx.fillStyle="#b58b5b";ctx.fillRect(-9,-23,5,17);ctx.fillRect(4,-23,5,17);
  ctx.fillStyle="#4f392c";ctx.fillRect(-12,-37,24,16);ctx.fillRect(-9,-52,18,16);
  ctx.fillStyle=e.flashTimer>0?"#f9e6b0":"#d3a672";ctx.fillRect(-7,-49,14,11);ctx.fillRect(-10,-35,20,12);
  ctx.fillStyle="#937052";ctx.fillRect(-3,-37,6,3);ctx.fillRect(-3,-22,6,3);
  ctx.fillStyle="#5c4434";ctx.fillRect(2,-46,2,2);ctx.fillRect(5,-46,2,2);ctx.fillRect(2,-41,4,1);
  ctx.fillStyle="#b78d61";ctx.fillRect(-16,-34,7,14);ctx.fillRect(-15,-21,5,6);
  ctx.fillStyle=wind?"#e3b948":swing?"#ef8659":"#c7a173";
  if(wind){ctx.fillRect(10,-41,7,12);ctx.fillRect(15,-45,6,7);}
  else if(swing){ctx.fillRect(10,-30,21,6);ctx.fillRect(28,-32,7,10);}
  else{ctx.fillRect(10,-34,7,13);ctx.fillRect(11,-21,5,7);}
  ctx.fillStyle="#e1d6b6";ctx.fillRect(-4,-31,8,4);
  if(wind){ctx.fillStyle="#ffd96f";ctx.fillRect(-2,-62,4,7);ctx.fillRect(-2,-53,4,2);}
  if(e.parriedTimer>0){ctx.fillStyle="#bcf1e0";ctx.fillRect(-17,-43,3,3);ctx.fillRect(15,-49,3,3);}
  ctx.restore();
  ctx.save();ctx.font="bold 10px system-ui";ctx.textAlign="center";ctx.strokeStyle="#283e35";ctx.lineWidth=3;
  ctx.strokeText("MANIQUÍ",e.x+e.width/2,e.y-12);ctx.fillStyle="#fff4d8";ctx.fillText("MANIQUÍ",e.x+e.width/2,e.y-12);ctx.restore();
}
