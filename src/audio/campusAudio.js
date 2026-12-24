// Original recorded loops. AudioContext plays the assets; it never synthesizes sound.
const TRACKS=Object.freeze({
  music:"campus-beat.mp3",
  nature:"campus-nature.mp3",
  danger:"low-health.mp3",
});
export const VOLUME_KEY="copito-adventure-volume-v1";
const clampVolume=value=>Math.max(0,Math.min(100,Number.isFinite(Number(value))?Number(value):70));

export function readVolume(storage){
  try{
    const value=storage?.getItem(VOLUME_KEY);
    return value==null||value===""?70:clampVolume(value);
  }catch{return 70;}
}

// Keep the warning clearly audible rather than stacking it over normal music.
export function mixFor({enabled=false,inGame=false,quiet=false,critical=false}={}){
  if(!enabled)return {music:0,nature:0,danger:0};
  if(!inGame)return {music:.4,nature:0,danger:0};
  if(quiet)return {music:.22,nature:.35,danger:0};
  return critical?{music:.14,nature:.28,danger:.78}:{music:.48,nature:.85,danger:0};
}

export function createCampusAudio({
  Context=globalThis.AudioContext||globalThis.webkitAudioContext,
  fetchAudio=url=>fetch(url),
  storage=globalThis.localStorage,
}={}){
  let volume=readVolume(storage),mix=mixFor(),context=null,resumePending=null;
  const tracks={};
  function applyTrack(name){
    const track=tracks[name];
    if(!track?.gain)return;
    const target=mix[name]*volume/100;
    if(track.target===target)return;
    track.target=target;
    track.gain.gain.setTargetAtTime(target,context.currentTime,target===0?.07:.18);
  }
  async function loadTrack(name,file){
    try{
      const response=await fetchAudio(new URL("../assets/audio/"+file,import.meta.url));
      if(!response.ok)throw new Error("Audio HTTP "+response.status);
      const buffer=await context.decodeAudioData(await response.arrayBuffer());
      const gain=context.createGain(),source=context.createBufferSource();
      gain.gain.value=0;
      source.buffer=buffer;source.loop=true;
      source.connect(gain);gain.connect(context.destination);
      tracks[name]={source,gain,target:null,status:"ready"};
      applyTrack(name);
      source.start();
    }catch{
      // One missing/unsupported recording must never prevent the game from running.
      tracks[name]={status:"unavailable"};
    }
  }
  function unlock(){
    if(!Context)return;
    try{
      if(!context){
        context=new Context();
        for(const name of Object.keys(TRACKS))tracks[name]={status:"loading"};
        for(const [name,file] of Object.entries(TRACKS))void loadTrack(name,file);
      }
      // Resume within the pointer/key gesture for autoplay restrictions.
      if(context.state!=="running"&&!resumePending){
        resumePending=Promise.resolve(context.resume()).catch(()=>{}).finally(()=>{resumePending=null;});
      }
    }catch{/* unsupported/blocked audio is harmless */}
  }
  return {
    getVolume:()=>volume,
    setVolume(value){
      volume=clampVolume(value);
      try{storage?.setItem(VOLUME_KEY,String(volume));}catch{/* private mode */}
      for(const name of Object.keys(TRACKS))applyTrack(name);
      return volume;
    },
    unlock,
    update(state){
      mix=mixFor(state);
      for(const name of Object.keys(TRACKS))applyTrack(name);
    },
    snapshot(){
      return {volume,context:context?.state??"locked",tracks:Object.fromEntries(Object.keys(TRACKS).map(name=>[name,{status:tracks[name]?.status??"idle",target:tracks[name]?.target??0}]))};
    },
  };
}
