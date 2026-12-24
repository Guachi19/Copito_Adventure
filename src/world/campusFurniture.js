// World-pixel anchors [type, centerX, floorY]. These obstacles are separate
// from the Tiled terrain so the original map, puzzle anchors and saves remain intact.
export const FURNITURE_TYPES=Object.freeze({
  computer:[56,48], workstation:[76,48], lathe:[72,48],
  mill:[52,56], shelf:[56,56], labbench:[68,56],
});
const placements={
  bloque_21:[
    // Manufacturing, computer rooms and electronics (the cafeteria stays open).
    ["lathe",928,3520],["mill",1728,3584],["lathe",2112,3456],
    ["mill",2816,3616],["lathe",3360,3680],["shelf",3904,3552],
    ["mill",5632,3584],
    ["workstation",1664,2560],["computer",2144,2624],["workstation",2496,2688],
    ["computer",2848,2848],["workstation",3328,2752],["shelf",3744,2816],
    ["computer",4160,2880],["workstation",4704,2816],["computer",5280,2688],
    ["workstation",5632,2592],["computer",6016,2656],["workstation",6752,2688],
    ["shelf",1216,1856],["computer",2720,1856],["shelf",4320,1952],["shelf",5536,1856],
    ["computer",1088,864],["workstation",1600,768],["labbench",2080,800],
    ["computer",2432,832],["shelf",2976,960],["labbench",3360,864],
    ["workstation",5248,992],["labbench",5536,736],["computer",6144,800],["shelf",6720,800],
  ],
  bloque_14:[
    ["computer",864,3456],["shelf",1728,3456],["workstation",2048,3456],
    ["computer",2816,3456],["shelf",3520,3456],["labbench",4352,3456],
    ["computer",5312,3456],["shelf",6336,3456],["workstation",7136,3456],
    ["labbench",480,2656],["shelf",1152,2656],["labbench",1728,2656],
    ["lathe",2048,2656],["mill",2816,2656],["shelf",3168,2656],
    ["computer",4352,2656],["labbench",4960,2656],["workstation",5888,2656],["shelf",6784,2656],
    ["computer",480,1728],["workstation",2048,1728],["labbench",2400,1728],
    ["computer",3168,1728],["shelf",3968,1728],["shelf",4960,1728],
    ["workstation",5888,1728],["computer",6784,1728],["shelf",7200,1728],
    // Keep the rescue arena clear; furniture on the other side of the fourth floor.
    ["labbench",4768,800],["shelf",5472,800],["labbench",6528,800],
  ],
  bloque_16:[
    ["labbench",1120,3200],["computer",1664,3200],["shelf",2464,3200],
    ["workstation",3200,3200],["labbench",3904,3200],["shelf",4736,3200],["labbench",5632,3200],
    ["shelf",480,2432],["labbench",1408,2432],["labbench",2112,2432],
    ["computer",2816,2432],["shelf",3200,2432],["shelf",5664,2432],
    ["labbench",800,1664],["labbench",2688,1664],
    ["computer",3552,1664],["labbench",4256,1664],["shelf",4768,1664],["labbench",5632,1664],
    ["shelf",1376,896],["computer",1664,896],["labbench",2624,896],
    ["shelf",3200,896],["workstation",5664,896],
  ],
  bloque_19:[
    ["computer",352,2176],["labbench",960,2176],["shelf",1408,2176],["lathe",1856,2176],
    ["shelf",256,1728],["labbench",896,1728],["workstation",1344,1728],
    ["labbench",1056,1280],["shelf",1824,1280],
    ["computer",256,832],["labbench",896,832],["shelf",1344,832],
    // No obstacles in the final boss arena or its approach.
  ],
};

export function furnitureFor(area){
  return (placements[area]||[]).map(([type,center,feet],i)=>{
    const [width,height]=FURNITURE_TYPES[type];
    return {id:area+"_furniture_"+(i+1),type,x:center-width/2,y:feet-height,width,height,kind:"solid"};
  });
}

export function loadFurnitureSprites(){
  return Object.fromEntries(Object.keys(FURNITURE_TYPES).map(type=>{
    const img=new Image();
    img.src=new URL("../assets/furniture/"+type+".png",import.meta.url).href;
    return [type,img];
  }));
}

export function drawFurniture(ctx,sprites,furniture,camera,width,height){
  ctx.save();ctx.imageSmoothingEnabled=false;
  for(const f of furniture){
    if(f.x+f.width<camera.x||f.x>camera.x+width||f.y+f.height<camera.y||f.y>camera.y+height)continue;
    const img=sprites[f.type];
    if(img?.complete&&img.naturalWidth){
      ctx.drawImage(img,Math.round(f.x),Math.round(f.y),f.width,f.height);
    }else{
      // A visible, matching collider even while a sprite is loading.
      ctx.fillStyle="#374749";ctx.fillRect(f.x,f.y,f.width,f.height);
      ctx.fillStyle="#c8bca0";ctx.fillRect(f.x,f.y,f.width,3);
    }
  }
  ctx.restore();
}
