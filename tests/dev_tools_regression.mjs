import fs from "node:fs";
import assert from "node:assert/strict";
import path from "node:path";

const root=process.argv[2]||process.cwd();
const maps={
  agora:"agora",
  bloque_21:"bloque_21",
  bloque_20:"bloque_20",
  bloque_14:"bloque_14",
  coliseo:"coliseo",
  bloque_16:"bloque_16",
  bloque_19:"bloque_19",
};

function readJson(file){return JSON.parse(fs.readFileSync(path.join(root,file),"utf8"));}

const loaded={};
for(const [area,folder] of Object.entries(maps)){
  const tmj=`src/assets/maps/${folder}/${folder}.tmj`;
  const progression=`src/assets/maps/${folder}/${folder}_progression.json`;
  assert(fs.existsSync(path.join(root,tmj)),`Mapa inaccesible: ${area} no existe ${tmj}`);
  const map=readJson(tmj);
  assert(map.width>0&&map.height>0&&map.tilewidth>0,`Mapa inválido: ${area}`);
  const objects=Object.fromEntries((map.layers||[])
    .filter(layer=>layer.type==="objectgroup")
    .map(layer=>[layer.name,(layer.objects||[]).map(object=>({id:object.name||String(object.id),properties:Object.fromEntries((object.properties||[]).map(property=>[property.name,property.value]))}))]));
  assert((objects.spawn||[]).length>0,`Mapa sin punto de entrada: ${area}`);
  loaded[area]={map,objects,progression:fs.existsSync(path.join(root,progression))?readJson(progression):null};

  for(const exit of objects.worldExit||[]){
    const target=exit.properties.targetArea;
    if(!target||target==="pending")continue;
    if(Object.hasOwn(maps,target)){
      assert(fs.existsSync(path.join(root,`src/assets/maps/${maps[target]}/${maps[target]}.tmj`)),`Transición rota ${area}->${target}`);
    }
  }
}

const knownFlags=new Set(["dash","backpack","world_map","map_gadget","suga","food","mouse_roster","mouse_split","mouse_pogo","mouse_dash","copito_scent"]);
for(const [area,data] of Object.entries(loaded)){
  if(!data.progression)continue;
  const walk=(value)=>{
    if(Array.isArray(value)){for(const item of value)walk(item);return;}
    if(!value||typeof value!=="object")return;
    for(const key of ["requires","grants","sets","reward","requiredFlag","finalClue"]){
      const raw=value[key];
      if(raw){for(const flag of (Array.isArray(raw)?raw:String(raw).split(","))){if(flag)knownFlags.add(flag.trim());}}
    }
    for(const item of Object.values(value))walk(item);
  };
  walk(data.progression);
}

for(const [area,data] of Object.entries(loaded)){
  if(!data.progression)continue;
  const tmjIds=new Set(Object.values(data.objects).flat().map(object=>object.id));
  const checkpoints=[];
  const events=[];
  const walk=(value)=>{
    if(Array.isArray(value)){for(const item of value)walk(item);return;}
    if(!value||typeof value!=="object")return;
    if(value.type==="checkpoint")checkpoints.push(value);
    if(value.type==="event")events.push(value);
    for(const item of Object.values(value))walk(item);
  };
  walk(data.progression);
  for(const checkpoint of checkpoints){
    assert(checkpoint.id,`Checkpoint sin id en ${area}`);
    const tmjVisible=tmjIds.has(checkpoint.id);
    if(checkpoint.properties&&Object.hasOwn(checkpoint.properties,"x")&&checkpoint.properties.x===undefined)assert(false);
    assert(tmjVisible||loaded[area].objects.checkpoint?.some(o=>o.id===checkpoint.id),`Checkpoint inválido ${area}/${checkpoint.id}: no está en el TMJ`);
  }
  for(const event of events){
    const required=event.properties?.requires;
    const requirements=(Array.isArray(required)?required:[required]).filter(Boolean);
    for(const flag of requirements){
      assert(knownFlags.has(flag),`Evento ${area}/${event.id} depende de bandera desconocida: ${flag}`);
    }
  }
}

console.log("Dev tools: mapas, checkpoints, eventos y transiciones válidos");
