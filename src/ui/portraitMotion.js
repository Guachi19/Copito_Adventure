import {speechFrames} from "../data/portraitSpeech.js?v=1";

// Alternate frames are hand-designed sprite art. The atlas contains complete
// replacement rectangles from each prepared portrait, including transparent
// pixels, so a jaw can close without double outlines. Nothing is stretched.
const atlasUrl=new URL("../assets/portraits/speech/mouths.webp?v=1",import.meta.url).href;
let atlasReady=null;

function frameFor(url){
  const key=String(url||"").split(/[?#]/)[0].match(/\/portraits\/optimized\/(.+)\.webp$/)?.[1];
  return key&&speechFrames[key];
}
export function preloadPortraitSpeech(url){
  if(!frameFor(url))return Promise.resolve(null);
  if(!atlasReady){
    const image=new Image();
    image.decoding="async";image.src=atlasUrl;
    atlasReady=(typeof image.decode==="function"?image.decode():Promise.resolve())
      .then(()=>image).catch(()=>{atlasReady=null;return null;});
  }
  return atlasReady;
}

// A short, readable cadence with a closed pose between syllables and a
// longer rest at punctuation. No fictitious audio/phoneme synchronization.
function rhythm(line){
  const beats=[];
  for(const token of String(line||"").match(/[\p{L}\p{N}]+|[,.!?;:…]/gu)||[]){
    if(/[\p{L}\p{N}]/u.test(token)){
      const syllables=Math.max(1,(token.match(/[aeiouáéíóúü]+/gi)||[]).length);
      for(let i=0;i<syllables;i++){
        beats.push(true);
        if(i===syllables-1&&token.length>=5)beats.push(true);
        beats.push(false);
      }
    }else beats.push(...Array(/[.!?…]/.test(token)?5:3).fill(false));
  }
  return beats;
}
const STEP_MS=83;

export function portraitMotion(image){
  const layer=image.parentElement?.querySelector("canvas");
  let handle=0,revision=0,beats=[],start=0,ready=null,lastAlt=null;
  function cancel(){
    if(handle)cancelAnimationFrame(handle);
    handle=0;
  }
  function stop(){
    revision++;cancel();ready=null;lastAlt=null;
    if(layer){layer.hidden=true;image.style.opacity="";}
  }
  function draw(now){
    handle=0;
    if(!ready)return;
    const {ctx,frame,atlas}=ready;
    const i=Math.max(0,Math.floor((now-start)/STEP_MS));
    const mouthOpen=!!beats[i],alternate=mouthOpen===frame.open;
    if(alternate!==lastAlt){
      lastAlt=alternate;
      // Two discrete portrait poses, at their original native dimensions.
      // Clear the patch first to replace pixels, including the jaw's alpha.
      ctx.clearRect(0,0,layer.width,layer.height);
      ctx.drawImage(image,0,0);
      if(alternate){
        ctx.clearRect(...frame.target);
        ctx.drawImage(atlas,...frame.source,...frame.target);
      }
    }
    if(i<beats.length)handle=requestAnimationFrame(draw);
  }
  function speak(line=""){
    beats=rhythm(line);start=performance.now();
    if(ready){cancel();draw(start);}
  }
  function play(url){
    stop();
    const frame=frameFor(url);
    if(!layer||!frame||!image.naturalWidth||globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)return;
    const token=revision;
    preloadPortraitSpeech(url).then(atlas=>{
      // A dialogue change/close may happen while the atlas is decoding.
      if(token!==revision||!atlas||!image.naturalWidth)return;
      const [w,h]=frame.size;
      // Only use the patch with its matching optimized source image.
      if(image.naturalWidth!==w||image.naturalHeight!==h)return;
      const ctx=layer.getContext("2d");
      if(!ctx)return;
      layer.width=w;layer.height=h;ctx.imageSmoothingEnabled=false;
      ready={ctx,frame,atlas};lastAlt=null;start=performance.now();
      draw(start);layer.hidden=false;image.style.opacity="0";
    }).catch(()=>{if(token===revision)stop();});
  }
  return {stop,speak,play};
}

// Each group is scoped to its card. Decode only the portraits that are
// speaking and ignore results after the user leaves the dialogue.
export function animateGroup(container,card){
  let active=true;
  const motions=[];
  for(const img of container.querySelectorAll?.("figure img")||[]){
    const motion=portraitMotion(img);motions.push(motion);
    const line=card.lines[0];
    const speaking=card.name==="LOS ANIMALES"||img.alt.toUpperCase()===card.name;
    motion.speak(speaking?(typeof line==="string"?line:line?.text):"");
    Promise.resolve(img.decode?.()).then(()=>{if(active)motion.play(img.src);}).catch(()=>{});
  }
  return ()=>{active=false;for(const motion of motions)motion.stop();};
}
