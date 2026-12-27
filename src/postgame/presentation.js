import {formatTime} from "./stats.js";
const labels={agora:"Ágora",bloque_21:"Bloque 21",bloque_20:"Bloque 20",bloque_14:"Bloque 14",coliseo:"Coliseo",intercampus:"Intercampus",bloque_16:"Bloque 16",bloque_19:"Bloque 19",bloque_24:"Bloque 24",bloque_25:"Bloque 25",biblioteca:"Biblioteca",piscina:"Piscina",porteria:"Portería"};
const art=name=>new URL("../assets/postgame/"+name+".webp",import.meta.url).href;
export function unlockedPets(flags){
  return ["copito",...(flags.suga?["suga"]:[]),...(flags.misty_roster?["misty"]:[]),...(flags.mouse_roster?["misky","algodon"]:[])];
}
export function startEntry(area,flags){
  const panel=document.querySelector("#entry-cinematic");
  if(!panel||!labels[area])return {finish:async()=>{}};
  const backdrop=panel.querySelector(".entry-backdrop"),party=panel.querySelector(".entry-party"),bar=panel.querySelector("progress");
  const title=panel.querySelector("#entry-title"),skip=panel.querySelector("#entry-skip");
  backdrop.style.backgroundImage="url('"+art(area)+"')";title.textContent=labels[area];
  party.replaceChildren();
  for(const id of unlockedPets(flags)){
    const img=document.createElement("img");img.src=art(id);img.alt=id;
    img.className="entry-pet entry-"+id;party.appendChild(img);
  }
  bar.value=0;panel.hidden=false;panel.classList.remove("entry-running");void panel.offsetWidth;panel.classList.add("entry-running");
  const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const duration=reduced?250:2400,start=performance.now();
  let skipped=false,ready=false,timer=null,resolveSkip;
  const minTime=new Promise(resolve=>{resolveSkip=resolve;timer=setTimeout(resolve,duration);});
  const skipHandler=()=>{skipped=true;clearTimeout(timer);resolveSkip();bar.value=ready?100:90;};
  skip.addEventListener("click",skipHandler);
  function tick(now){
    if(panel.hidden)return;
    bar.value=ready?100:Math.min(94,((now-start)/duration)*94);
    if(!ready&&!skipped)requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  return {async finish(){
    ready=true;bar.value=100;await minTime;
    clearTimeout(timer);skip.removeEventListener("click",skipHandler);panel.hidden=true;panel.classList.remove("entry-running");
  }};
}
export function fillVictory(stats,summary){
  const panel=document.querySelector("#victory-dashboard");
  if(!panel)return;
  const values={time:formatTime(stats.finishedSeconds??stats.seconds),bosses:summary.bosses+"/2",enemies:stats.kills,
    deaths:stats.deaths,parries:stats.parries,pogos:stats.pogos,areas:summary.areas+"/8",hearts:summary.hearts+"/4",
    powers:summary.powers+"/2",gadgets:summary.gadgets+"/9",missions:summary.missions+"/5",coins:summary.coins};
  for(const [key,value] of Object.entries(values))panel.querySelector('[data-result="'+key+'"]').textContent=String(value);
  panel.hidden=false;
}
