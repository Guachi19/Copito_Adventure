// Local coordinates belong to the actual gameplay sheets. Animate the existing
// pixels at native resolution, then let the normal renderer scale and flip them.
const poses=new WeakMap();
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
const inset=12;
function layer(c,im,outline,x=0,y=0,angle=0,ox=0,oy=0,detail=null){
  c.save();
  c.translate(ox+x,oy+y);c.rotate(angle);c.translate(-ox,-oy);
  c.beginPath();c.moveTo(outline[0],outline[1]);
  for(let i=2;i<outline.length;i+=2)c.lineTo(outline[i],outline[i+1]);
  c.closePath();c.clip();
  c.drawImage(im,0,0);
  if(detail)detail(c);
  c.restore();
}
function shutEyes(c){
  c.fillStyle="#ffdfbd";c.fillRect(57,11,9,5);c.fillRect(58,10,7,7);
  c.fillStyle="#f6ceac";c.fillRect(70,10,5,4);
  c.fillStyle="#452530";
  for(const [x,y,w] of [[57,13,8],[70,11,5]]){
    c.fillRect(x,y,2,2);c.fillRect(x+1,y+1,w-2,2);c.fillRect(x+w-2,y,2,2);
  }
}
function nap(c,im,f){
  const bend=smooth(f/6),nod=smooth((f-2)/8);
  // Back legs fold, front paws slide forward, then the muzzle settles on top.
  layer(c,im,[13,40,26,43,26,56,13,56],4*bend,0);
  layer(c,im,[0,40,19,40,13,49,14,56,0,56],7*bend,0,-.5*bend,9,54);
  layer(c,im,[47,40,61,40,61,56,48,56],12*bend,6*bend,-.78*bend,51,44);
  layer(c,im,[0,0,37,0,39,20,44,24,61,31,62,43,38,46,20,44,0,45],0,10*bend);
  if(f>=3)c.drawImage(im,32,32,14,7,38,25+10*bend,17,10);
  layer(c,im,[38,39,49,40,48,56,37,56],9*bend,6*bend,-.96*bend,43,43);
  layer(c,im,[37,0,80,0,80,35,60,34,39,23,37,20],-3*nod,10*bend+8*nod,.29*nod,45,24,f>=7?shutEyes:null);
}
function groom(c,im,f){
  const lift=Math.min(1,f/4),lick=Math.max(0,f-4)/3;
  layer(c,im,[0,0,58,0,59,41,74,46,77,80,65,80,63,52,57,52,56,80,0,80]);
  // The far leg stays planted behind the moving paw.
  layer(c,im,[63,48,74,49,74,80,64,80]);
  layer(c,im,[58,0,96,0,96,48,72,47,59,41],0,lick,.23*lift+.22*lick,64,42,ctx=>{
    if(f<5)return;
    ctx.fillStyle="#fff0e7";ctx.fillRect(71,30,6,6);
    ctx.fillStyle="#492838";ctx.fillRect(71,33,6,1);ctx.fillRect(72,34,4,1);
    ctx.fillStyle="#e78291";ctx.fillRect(79,39,3,2);
  });
  layer(c,im,[58,49,65,51,63,65,66,73,56,73,56,55],0,0,-1.95*lift-.08*lick,60,52);
}
function pout(c,im,f){
  const h=f/5;
  layer(c,im,[0,47,28,47,40,41,63,42,64,54,65,63,66,80,0,80]);
  layer(c,im,[62,45,96,45,96,65,66,64],0,0,-.45*h,64,56);
  layer(c,im,[0,0,55,0,44,41,39,46,26,48,0,47],0,-h,.20*h,35,44,ctx=>{
    if(f<4)return;
    ctx.fillStyle="#e88739";ctx.fillRect(29,35,8,4);
    ctx.fillStyle="#592e26";ctx.fillRect(29,36,8,2);
  });
}
const specs={
  copito:{width:80,height:56,render:nap},
  misty:{width:96,height:80,render:groom},
  suga:{width:96,height:80,render:pout}
};
function frameFor(id,t){
  if(id==="copito")return Math.min(10,Math.floor(t*9));
  if(id==="misty")return [0,1,2,3,4,5,6,7,6,5,4,5,6,7,6,5,4,3,2,1,0,0,0,0][Math.floor(t*7)%24];
  return [0,1,2,3,4,5,5,5,4,3,2,1,0,0,0,0][Math.floor(t*5)%16];
}
// Cache only the few finite joint poses. Breathing is still applied live.
export function drawRest(c,id,im,seconds,x,y,w,h){
  if(!(seconds>15)||!im.complete||!im.naturalWidth)return false;
  const spec=specs[id],f=frameFor(id,seconds-15);
  if(!f||im.naturalWidth<spec.width||im.naturalHeight!==spec.height)return false;
  if(!poses.has(im))poses.set(im,[]);
  const frames=poses.get(im);
  if(!frames[f]){
    const sheet=document.createElement("canvas");
    sheet.width=spec.width+inset*2;sheet.height=spec.height+inset*2;
    const ctx=sheet.getContext("2d");ctx.imageSmoothingEnabled=false;
    ctx.translate(inset,inset);spec.render(ctx,im,f);
    frames[f]=sheet;
  }
  const sx=w/spec.width,sy=h/spec.height;
  c.drawImage(frames[f],x-inset*sx,y-inset*sy,frames[f].width*sx,frames[f].height*sy);
  return true;
}
export function packDrop(seconds,height){
  return 10*smooth((seconds-15)*9/6)*height/56;
}
