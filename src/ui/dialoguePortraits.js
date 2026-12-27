import {portraitMotion,preloadPortraitSpeech} from "./portraitMotion.js?v=2";
// Keep source art intact; use small versions for the in-game dialogue cards.
import {optimizedPortraits} from "../data/optimizedPortraits.js";

const root="./src/assets/portraits/";
const optimized=new Set(optimizedPortraits);
const cache=new Map();

export function displayPortraitUrl(source){
  if(typeof source!=="string"||!source.startsWith(root))return source;
  const relative=source.slice(root.length);
  return optimized.has(relative)?root+"optimized/"+relative.replace(/\.png$/,".webp"):source;
}

// Decoded Image objects stay in memory for the session, so revisiting a
// dialogue does not need another request or decode. Failed loads can retry.
export function preloadPortrait(source){
  if(!source)return;
  const url=displayPortraitUrl(source);
  void preloadPortraitSpeech(url);
  if(cache.has(url))return cache.get(url).ready;
  const image=new Image();
  image.decoding="async";
  image.src=url;
  const ready=(typeof image.decode==="function"?image.decode():Promise.resolve())
    .catch(()=>{cache.delete(url);});
  cache.set(url,{image,ready});
  return ready;
}

export function preloadDialoguePortraits(cards){
  for(const card of cards||[]){
    if(!card)continue;
    preloadPortrait(card.portrait);preloadPortrait(card.memory);
    for(const p of card.portraits||[])preloadPortrait(p.src);
    for(const line of card.lines||[])if(typeof line==="object"){
      preloadPortrait(line.portrait);preloadPortrait(line.memory);
    }
  }
}

// Changing <img src> alone can keep the previous decoded bitmap on screen.
// Reserve its space, hide it before the swap, and only reveal the image for
// the newest request after decoding. Closing the dialogue cancels pending UI.
export function createPortraitPresenter(image,box){
  let revision=0,displayed=null;
  const motion=portraitMotion(image);
  const host=image.parentElement||image;
  const hide=()=>{motion.stop();image.style.visibility="hidden";};
  function clear(group=false){
    revision++;displayed=null;
    hide();image.hidden=group;
    box.classList.remove("portrait-fallback");
  }
  function show(source,alt,line){
    motion.speak(line);
    const url=displayPortraitUrl(source),request=++revision;
    image.alt=alt;
    if(displayed===url&&url&&image.style.visibility==="visible")return;
    displayed=null;
    hide();image.hidden=false;
    box.classList.remove("portrait-fallback");
    const reveal=loaded=>{
      if(request!==revision)return;
      displayed=loaded;image.style.visibility="visible";
      if(!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches){
        motion.play(loaded);
        host.animate?.([{opacity:0,translate:"-11px 6px"},{opacity:1,translate:"0 0"}],
          {duration:275,easing:"cubic-bezier(.18,.72,.25,1)"});
      }
    };
    const fallback=()=>{
      if(request!==revision)return;
      image.hidden=true;hide();box.classList.add("portrait-fallback");
    };
    const load=(candidate,allowOriginal)=>{
      if(request!==revision)return;
      image.src=candidate;
      // Modern browsers decode the exact pending src; the token also protects
      // against a late result after clicking Continue or leaving a scene.
      if(typeof image.decode!=="function"){reveal(candidate);return;}
      image.decode().then(()=>reveal(candidate)).catch(()=>{
        if(request!==revision)return;
        if(allowOriginal&&source!==candidate)load(source,false);else fallback();
      });
    };
    if(url)load(url,true);else fallback();
  }
  return {show,clear};
}
