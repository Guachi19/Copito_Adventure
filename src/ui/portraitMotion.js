// Anchors on a 120×120 reference grid, independent of each portrait's aspect ratio.
// Mouth centre, half width, open mouth half height (0 for closed lips), loose hair edge.
const features={
  algodon_risa:[81,71,6,6],copito_risa:[72,55,13,8],husky_risa:[80,69,11,9],
  julian_risa:[58,46,6,4,1],misky_risa:[76,71,6,6],misty_risa:[77,45,7,6],
  suga_risa:[52,51,4,3],xamantha_risa:[55,52,6,5,1],
  alcides_angry:[46,52,7,3],alcides_happy:[47,47,6,0],alcides_portrait:[45,51,5,0],
  algodon_angry:[87,67,5,4],algodon_happy:[85,63,8,8],algodon_worried:[86,67,4,3],
  b16_professor:[37,38,5,0,1],
  copito_angry:[94,54,7,3],copito_happy:[73,55,12,7],copito_neutral:[74,60,7,0],
  copito_worried:[95,57,6,4],gata_portrait:[33,45,4,0],
  julian_excited:[57,53,5,3,1],julian_worried:[50,54,4,0,1],
  misky_angry:[87,67,5,4],misky_happy:[85,63,8,8],misky_worried:[86,67,4,3],
  misty_angry:[83,49,4,0],misty_happy:[77,44,7,5],misty_worried:[81,52,4,3],
  xamantha_angry:[62,56,3,2,1],xamantha_lab_happy:[51,51,4,2,1],
  xamantha_lab_scared:[51,54,3,2,1],xamantha_laughing:[50,49,5,5,1],
  xamantha_portrait:[54,46,3,0,1],look_heart:[59,61,5,5,-1],look_moon:[64,49,6,6,1],
  look_quartz:[60,53,6,6,1],look_star:[58,56,5,4,-1],look_sun:[45,59,6,5,-1],
  look_wings:[50,59,6,5,-1],luz_face:[66,40,5,4,-1],xamantha_pool:[54,46,5,4,1]
};

// Let punctuation interrupt the syllables and stop talking once the line ends.
function rhythm(line){
  const beats=[];
  for(const c of line){
    if(/[aeiouáéíóúü]/i.test(c))beats.push(1,.58);
    else if(/[.!?…]/.test(c))beats.push(0,0,0,0);
    else if(/[, ]/.test(c))beats.push(0);
  }
  return beats;
}
export function portraitMotion(image){
  const layer=image.parentElement?.querySelector("canvas");
  let handle=0,beats=[],start=0;
  function stop(){
    if(handle)cancelAnimationFrame(handle);
    handle=0;
    if(layer){layer.hidden=true;image.style.opacity="";}
  }
  function speak(line=""){beats=rhythm(line);start=performance.now();}
  function play(url){
    const id=url.split("/").pop().split(".")[0],anchor=features[id];
    if(!layer||!anchor||!image.naturalWidth||globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)return;
    const ctx=layer.getContext("2d");
    if(!ctx)return;
    const [x,y,w,h,edge]=anchor;
    const scale=Math.min(1,640/Math.max(image.naturalWidth,image.naturalHeight));
    const W=layer.width=Math.round(image.naturalWidth*scale),H=layer.height=Math.round(image.naturalHeight*scale);
    const sx=W/120,sy=H/120;
    ctx.scale(sx,sy);
    const fur=/^(misty|misky|algodon|copito|gata)/.test(id);
    const cut=edge<0?28:86;
    const first=performance.now();
    start=first;
    let last=-Infinity;
    function draw(now){
      handle=requestAnimationFrame(draw);
      if(now-last<48)return;
      last=now;
      const beat=Math.max(0,Math.floor((now-start)/68)),voice=beats[beat]||0;
      ctx.clearRect(0,0,120,120);
      // Separate the outer locks from the face. Only the ends drift, never the eyes or glasses.
      if(edge){
        const offset=1.2*Math.sin((now-first)/540);
        const side=edge<0?0:cut,rest=edge<0?cut:0;
        ctx.drawImage(image,rest/120*image.naturalWidth,0,(edge<0?120-cut:cut)/120*image.naturalWidth,image.naturalHeight,
          rest,0,edge<0?120-cut:cut,120);
        ctx.drawImage(image,side/120*image.naturalWidth,0,(edge<0?cut:120-cut)/120*image.naturalWidth,image.naturalHeight,
          side+(edge<0?offset:0),0,(edge<0?cut:120-cut)+edge*offset,120);
      }else ctx.drawImage(image,0,0,120,120);
      if(h){
        // Close and reopen the original mouth. Sample the lower jaw with it.
        const shift=(1-voice)*Math.min(h*.68,3.2);
        ctx.save();ctx.beginPath();ctx.ellipse(x,y,w+1,h+1,0,0,Math.PI*2);ctx.clip();
        ctx.drawImage(image,(x-w-1)/120*image.naturalWidth,(y-h-1)/120*image.naturalHeight,
          (2*w+2)/120*image.naturalWidth,(2*h+2+shift)/120*image.naturalHeight,
          x-w-1,y-h-1,2*w+2,2*h+2);
        ctx.restore();
      }else if(voice){
        const r=w*.38*voice;
        ctx.fillStyle=fur?"#4a2128":"#6d3039";
        ctx.beginPath();ctx.ellipse(x,y+r*.42,w*.72,r,0,0,Math.PI*2);ctx.fill();
        ctx.fillStyle="#e58378";ctx.fillRect(x-w*.3,y+r*.79,w*.6,r*.4);
      }
    }
    draw(first);layer.hidden=false;image.style.opacity="0";
  }
  return {stop,speak,play};
}


// Each group is scoped to one card. Ignore images that finish decoding after it closes.
export function animateGroup(container,card){
  let active=true;
  const motions=[];
  for(const img of container.querySelectorAll?.("figure img")||[]){
    const motion=portraitMotion(img);
    motions.push(motion);
    const line=card.lines[0];
    const speaking=card.name==="LOS ANIMALES"||img.alt.toUpperCase()===card.name;
    motion.speak(speaking?(typeof line==="string"?line:line.text):"");
    img.decode?.().then(()=>{if(active)motion.play(img.src);}).catch(()=>{});
  }
  return ()=>{active=false;for(const motion of motions)motion.stop();};
}
