// Atlas frames use a shared 48x48 cell and are anchored to the floor.
// Art never decides hitboxes, unlock flags or damage.
export const PUZZLE_CELL=48;
export const PUZZLE_ROWS=Object.freeze({sun:0,moon:1,safe:2,crate:3,warning:4,root:5,assembly:6,target:7});
export function drawPuzzleSprite(ctx,image,row,frame,x,y,w,h){
  if(!image?.complete||image.naturalWidth!==288||image.naturalHeight!==384)return false;
  ctx.drawImage(image,Math.max(0,Math.min(5,Math.floor(frame)))*48,PUZZLE_ROWS[row]*48,48,48,x-w/2,y-h,w,h);
  return true;
}
export function circuitFrame(done,held,age){
  return done?(age==null?5:Math.min(5,2+Math.floor(age/.11))):held?1:0;
}
export function containerFrame(hits,broken,age){
  if(!broken)return Math.min(2,hits);
  return age==null?5:Math.min(5,3+Math.floor(age/.14));
}
export function drawAlcidesPose(ctx,image,x,feet,direction,mode,hurt,toss,time=0){
  ctx.save();ctx.translate(x,feet);ctx.scale(direction,1);
  // Existing sprite faces left. Trim transparent padding, align sole pixels
  // to collision feet, articulate the knees and torso during windup and jump.
  ctx.scale(-1,1);
  if(hurt)ctx.globalAlpha=.66;
  const crouch=mode==="crouch",hop=mode==="hop",squat=crouch?10:hop?5:0;
  if(image?.complete&&image.naturalWidth===96&&image.naturalHeight===128){
    const w=38,legH=crouch?17:hop?22:27,torsoH=45;
    // Bend from the knees on windup; draw the torso and legs separately.
    // Source bounding box: (27,26)-(68,120); the soles are exactly y=120.
    ctx.drawImage(image,27,85,41,35,-w/2,-legH,w,legH);
    ctx.drawImage(image,27,26,41,59,-w/2,-legH-torsoH,w,torsoH);
  }else{ctx.fillStyle="#c5b88f";ctx.fillRect(-17,-64+squat,34,64-squat);}
  if(toss){ctx.fillStyle="#74dfcc";const k=Math.floor(time*15)%3;ctx.fillRect(-5,-83-k,10,5);ctx.fillStyle="#eaffd1";ctx.fillRect(-2,-85-k,4,3);}
  ctx.restore();
}
