// Permanent collectibles. Each heart asks for a different equipped gadget.
export const CAMPUS_UPGRADES=Object.freeze([
  {id:"heart_agora",area:"agora",kind:"heart",x:4400,y:3020,requiresGadget:"double_jump"},
  {id:"heart_b21",area:"bloque_21",kind:"heart",x:4752,y:544,requiresGadget:"pebble"},
  {id:"power_b20",area:"bloque_20",kind:"power",x:256,y:1120},
  // The former B14 Gecko-pad heart is now on the isolated B20 balcony.
  {id:"heart_b14",area:"bloque_20",kind:"heart",x:5600,y:1120,requiresGadget:"long_dash"},
  {id:"heart_intercampus",area:"intercampus",kind:"heart",x:1680,y:416,requiresGadget:"barrier"},
  {id:"power_b16",area:"bloque_16",kind:"power",x:6016,y:896}
]);
export const upgradesFor=area=>CAMPUS_UPGRADES.filter(o=>o.area===area).map(o=>({...o,properties:{kind:o.kind,requiresGadget:o.requiresGadget||null}}));
export function upgradeStats(collected){
  const ids=new Set(collected||[]);
  let hearts=0,power=0;
  for(const u of CAMPUS_UPGRADES)if(ids.has(u.id)){if(u.kind==="heart")hearts++;else power++;}
  return {hearts,power,maxHealth:5+hearts,damageBonus:power,sugaCooldown:power===2?7:10,pebbleCooldown:power===2?1.4:2};
}
export function drawUpgrade(ctx,o,time){
  const y=o.y-21+Math.sin(time/230)*3;
  ctx.save();ctx.translate(o.x,y);
  const pixels=o.kind==="heart"?["01100110","12211221","12322321","12222221","01222210","00122100","00011000"]:
    ["00011000","00133100","01322310","13244231","13244231","01322310","00133100","00011000"];
  const palette=o.kind==="heart"?["","#6b322f","#ed7077","#ffe4bf"]:["","#493568","#b98bf0","#eed3ff","#fff6a4"];
  ctx.globalAlpha=.16;ctx.fillStyle=o.kind==="heart"?"#ff777b":"#cc9bff";ctx.beginPath();ctx.arc(0,0,15,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
  for(let row=0;row<pixels.length;row++)for(let c=0;c<8;c++){const n=Number(pixels[row][c]);if(n){ctx.fillStyle=palette[n];ctx.fillRect(c*2-8,row*2-8,2,2);}}
  ctx.restore();
}
