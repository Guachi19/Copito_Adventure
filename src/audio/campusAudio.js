// Original recorded loops and one-shots. AudioContext only plays existing recordings.
const TRACKS=Object.freeze({
  music:"campus-beat.mp3",
  nature:"campus-nature.mp3",
  danger:"low-health.mp3",
});
export const EFFECTS=Object.freeze({
  slash:["slash.mp3",.58],
  pebble:["pebble.mp3",.55],
  dash:["dash.mp3",.49],
  double_jump:["double-jump.mp3",.50],
  wall_grip:["wall-grip.mp3",.43],
  barrier:["barrier.mp3",.56],
  laser_charge:["laser-charge.mp3",.36],
  laser_fire:["laser-fire.mp3",.58],
  parry:["parry.mp3",.64],
  heal:["heal.mp3",.65],
  copito_bark:["copito-bark.mp3",.66],
  husky_bark:["husky-bark.mp3",.58],
  suga_meow:["suga-meow.mp3",.66],
  misty_meow:["misty-meow.mp3",.66],
  mouse_squeak:["mouse-squeak.mp3",.58],
  robot_clank:["robot-clank.mp3",.58],
  robot_step:["robot-step.mp3",.34],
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
  const tracks={},effects={},voices=new Set();
  let effectsBus=null,output=null,effectsTarget=null,effectsAllowed=false,effectsAudible=false;
  function stopVoice(voice){
    voices.delete(voice);
    try{voice.source.stop();}catch{/* already stopped */}
    voice.source.disconnect?.();voice.gain.disconnect?.();
  }
  function stopEffects(){for(const voice of [...voices])stopVoice(voice);}
  function applyEffectsGain(){
    if(!effectsBus)return;
    const target=effectsAudible?volume/100:0;
    if(effectsTarget===target)return;
    effectsTarget=target;
    effectsBus.gain.setTargetAtTime(target,context.currentTime,.045);
  }
  async function loadEffect(name,[file]){
    try{
      const response=await fetchAudio(new URL("../assets/audio/"+file,import.meta.url));
      if(!response.ok)throw new Error("Audio HTTP "+response.status);
      const buffer=await context.decodeAudioData(await response.arrayBuffer());
      effects[name]={buffer,status:"ready",played:0};
    }catch{effects[name]={status:"unavailable",played:0};}
  }
  function playEffect(name,{strength=1,rate=1}={}){
    const effect=effects[name];
    if(!effectsAllowed||!volume||!effectsBus||context?.state!=="running"||effect?.status!=="ready")return false;
    const gainValue=EFFECTS[name][1]*Math.max(0,Math.min(1,Number(strength)||0));
    if(!gainValue)return false;
    // Closely staggered effects can overlap, but cameras cannot flood the mix.
    const same=[...voices].filter(v=>v.name===name);
    if(same.length>=(name==="robot_step"?2:3))stopVoice(same[0]);
    if(voices.size>=10)stopVoice(voices.values().next().value);
    try{
      const source=context.createBufferSource(),gain=context.createGain();
      gain.gain.value=gainValue;
      source.buffer=effect.buffer;
      if(source.playbackRate)source.playbackRate.value=Math.max(.75,Math.min(1.35,Number(rate)||1));
      source.connect(gain);gain.connect(effectsBus);
      const voice={name,source,gain};
      source.onended=()=>{voices.delete(voice);source.disconnect?.();gain.disconnect?.();};
      source.start();voices.add(voice);effect.played++;
      return true;
    }catch{return false;}
  }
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
      source.connect(gain);gain.connect(output);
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
        // Gentle limiting for simultaneous attacks/cameras at full volume.
        output=context.destination;
        if(context.createDynamicsCompressor){
          const limiter=context.createDynamicsCompressor();
          limiter.threshold.value=-10;limiter.knee.value=12;limiter.ratio.value=8;
          limiter.attack.value=.003;limiter.release.value=.12;
          limiter.connect(context.destination);output=limiter;
        }
        effectsBus=context.createGain();effectsBus.gain.value=0;effectsBus.connect(output);
        applyEffectsGain();
        for(const name of Object.keys(EFFECTS))effects[name]={status:"loading",played:0};
        for(const [name,definition] of Object.entries(EFFECTS))void loadEffect(name,definition);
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
      if(!volume)stopEffects();
      applyEffectsGain();
      return volume;
    },
    unlock,
    playEffect,
    stopEffects,
    update(state){
      mix=mixFor(state);
      const allowed=Boolean(state?.enabled&&state.inGame&&!state.quiet);
      const audible=allowed||Boolean(state?.enabled&&state.inGame&&state.allowTail);
      // A slash that triggers a dialogue may finish its short tail; menus,
      // hidden tabs, map changes and muting silence ongoing action sounds.
      if(effectsAudible&&!audible)stopEffects();
      effectsAllowed=allowed;effectsAudible=audible;applyEffectsGain();
      for(const name of Object.keys(TRACKS))applyTrack(name);
    },
    snapshot(){
      return {volume,context:context?.state??"locked",tracks:Object.fromEntries(Object.keys(TRACKS).map(name=>[name,{status:tracks[name]?.status??"idle",target:tracks[name]?.target??0}])),effects:Object.fromEntries(Object.keys(EFFECTS).map(name=>[name,{status:effects[name]?.status??"idle",played:effects[name]?.played??0,active:[...voices].filter(v=>v.name===name).length}]))};
    },
  };
}
