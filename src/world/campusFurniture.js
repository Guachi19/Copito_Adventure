import {recoil} from "../combat/impact.js";
// World-pixel anchors [type, centerX, floorY]. These obstacles are separate
// from the Tiled terrain so the original map, puzzle anchors and saves remain intact.
export const FURNITURE_TYPES=Object.freeze({
  computer:[56,48], workstation:[76,48], lathe:[72,48],
  mill:[52,56], shelf:[56,56], labbench:[68,56],
});
// Extra placements are appended so existing prop IDs stay stable. Several
// workstations sit in pairs, separated by a jumpable walking/landing space.
const clusters={
  bloque_21:[
    ["mill",1504,3584],["lathe",1920,3520],["mill",3744,3616],["shelf",4320,3488],
    ["computer",4416,2816],["workstation",4832,2752],["computer",5072,2560],["workstation",5440,2656],
    ["computer",1888,2560],["workstation",3040,2848],
    ["shelf",1792,1984],["computer",2208,1920],["shelf",2512,1856],["computer",2848,1792],
    ["computer",4448,1952],["shelf",5792,1856],["shelf",6464,1856],
    ["labbench",5536,928],["workstation",5840,800],["computer",6848,800],
    ["computer",3680,800],["workstation",1280,864],["computer",1856,768],["labbench",2640,896],
  ],
  bloque_14:[
    ["computer",4896,800],["labbench",5248,800],["shelf",5600,800],["workstation",5776,800],["labbench",5952,800],
    ["shelf",720,3456],["computer",1120,3456],["shelf",1520,3456],["computer",2192,3456],
    ["workstation",2544,3456],["shelf",3040,3456],["computer",3952,3456],["shelf",4656,3456],
    ["labbench",5104,3456],["computer",5568,3456],["shelf",6464,3456],["computer",6816,3456],["shelf",7264,3456],
    ["computer",608,2656],["labbench",1280,2656],["shelf",1520,2656],["mill",2192,2656],
    ["lathe",2544,2656],["mill",3040,2656],["labbench",3952,2656],["shelf",4656,2656],
    ["labbench",5088,2656],["computer",6304,2656],["workstation",6480,2656],["shelf",7152,2656],
    ["computer",288,1728],["shelf",1120,1728],["computer",1296,1728],["workstation",2528,1728],
    ["shelf",2800,1728],["computer",3296,1728],["workstation",4496,1728],["shelf",4672,1728],
    ["computer",5264,1728],["labbench",5568,1728],["computer",6096,1728],["workstation",6304,1728],
  ],
  bloque_16:[
    ["shelf",928,3200],["labbench",1424,3200],["computer",1792,3200],["shelf",2272,3200],
    ["labbench",2592,3200],["computer",2944,3200],["shelf",3328,3200],["labbench",3680,3200],
    ["computer",4208,3200],["labbench",4864,3200],["shelf",5040,3200],["labbench",5936,3200],
    ["labbench",288,2432],["shelf",1040,2432],["labbench",1648,2432],["shelf",1824,2432],
    ["computer",2240,2432],["labbench",2592,2432],["shelf",2944,2432],["labbench",5104,2432],
    ["shelf",5808,2432],["labbench",288,1664],["computer",464,1664],["shelf",928,1664],
    ["labbench",1648,1664],["shelf",2816,1664],["labbench",3184,1664],["shelf",3408,1664],
    ["labbench",3856,1664],["shelf",4032,1664],["computer",4384,1664],["labbench",4896,1664],["shelf",5808,1664],
    ["computer",1792,896],["labbench",1968,896],["shelf",2432,896],["labbench",2752,896],
    ["computer",2928,896],["labbench",5104,896],["shelf",5808,896],
  ],
  bloque_19:[
    ["computer",1216,2176],["computer",656,1728],["labbench",656,1280],
    ["shelf",880,1280],["computer",1232,1280],["labbench",1424,1280],["workstation",656,832],
  ],
};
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
  return [...(placements[area]||[]),...(clusters[area]||[])].map(([type,center,feet],i)=>{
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
      ctx.drawImage(img,Math.round(f.x)+recoil(f),Math.round(f.y),f.width,f.height);
    }else{
      // A visible, matching collider even while a sprite is loading.
      ctx.fillStyle="#374749";ctx.fillRect(f.x,f.y,f.width,f.height);
      ctx.fillStyle="#c8bca0";ctx.fillRect(f.x,f.y,f.width,3);
    }
  }
  ctx.restore();
}
