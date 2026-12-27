export function loadRunStats(raw={}){
  const n=k=>Math.max(0,Number.isFinite(Number(raw?.[k]))?Number(raw[k]):0);
  return {seconds:n("seconds"),kills:Math.floor(n("kills")),deaths:Math.floor(n("deaths")),parries:Math.floor(n("parries")),pogos:Math.floor(n("pogos")),finishedSeconds:raw?.finishedSeconds!=null?n("finishedSeconds"):null};
}
export function formatTime(seconds){
  const s=Math.max(0,Math.floor(seconds||0));return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,"0")).join(":");
}
export function rewardModifiers(completed){
  return {melee:completed.has("garden")?.85:1,suga:completed.has("electronics")?.85:1,pebbleRange:completed.has("electronics")?1.2:1,speed:completed.has("pool")?1.15:1};
}
