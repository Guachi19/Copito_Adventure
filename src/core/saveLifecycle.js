// A reset invalidates every older in-memory session of the same save slot.
// The epoch lives outside the save so deleting the save cannot erase the
// information needed to reject a late write from an outdated tab.
export function createSaveSlot(storage,key){
  const epochKey=key+":epoch";
  const epoch=storage.getItem(epochKey)||"";
  let invalidated=false;
  function isCurrent(){return !invalidated&&(storage.getItem(epochKey)||"")===epoch;}
  function read(){
    if(!isCurrent())return null;
    try{
      const value=JSON.parse(storage.getItem(key));
      if(!value||typeof value!=="object"||Array.isArray(value))return null;
      // Saves from before the epoch migration are valid until their first reset.
      return (value.saveEpoch||"")===epoch?value:null;
    }catch{return null;}
  }
  function write(value){
    if(!isCurrent())return false;
    storage.setItem(key,JSON.stringify({...value,saveEpoch:epoch}));
    return true;
  }
  function reset(){
    if(!isCurrent())return false;
    invalidated=true;
    const next=globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+"-"+Math.random().toString(36).slice(2);
    storage.setItem(epochKey,next);
    storage.removeItem(key);
    return true;
  }
  return {epochKey,isCurrent,read,write,reset};
}
