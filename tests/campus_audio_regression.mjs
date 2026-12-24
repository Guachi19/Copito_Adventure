import assert from "node:assert/strict";
import {createCampusAudio,mixFor,readVolume,VOLUME_KEY} from "../src/audio/campusAudio.js";

const memory=new Map(),storage={getItem:key=>memory.get(key)??null,setItem:(key,value)=>memory.set(key,value)};
assert.equal(readVolume(storage),70);
assert.deepEqual(mixFor({enabled:false,critical:true}),{music:0,nature:0,danger:0});
assert.equal(mixFor({enabled:true,inGame:true,quiet:true,critical:true}).danger,0);
assert(mixFor({enabled:true,inGame:true,critical:true}).music<mixFor({enabled:true,inGame:true}).music);
let created=0,starts=0,resumes=0;
const changes=[];
class FakeContext {
  constructor(){created++;this.state="suspended";this.currentTime=1;this.destination={};}
  async resume(){resumes++;this.state="running";}
  async decodeAudioData(){return {};}
  createGain(){return {gain:{value:0,setTargetAtTime(...args){changes.push(args);}},connect(){}};}
  createBufferSource(){return {connect(){},start(){assert(this.loop);starts++;}};}
}
const requested=[];
const audio=createCampusAudio({Context:FakeContext,storage,fetchAudio:async url=>{
  requested.push(url.pathname.split("/").pop());
  return {ok:true,arrayBuffer:async()=>new ArrayBuffer(1)};
}});
const game={enabled:true,inGame:true};
audio.update(game);
assert.equal(created,0,"no audio context until interaction");
audio.unlock();audio.unlock();
await new Promise(resolve=>setImmediate(resolve));
assert.equal(created,1);assert.equal(resumes,1);assert.equal(starts,3);
assert.deepEqual(requested.sort(),["campus-beat.mp3","campus-nature.mp3","low-health.mp3"]);
let state=audio.snapshot();
assert(state.tracks.music.target>0&&state.tracks.nature.target>0&&state.tracks.danger.target===0);
const calls=changes.length;
for(let i=0;i<100;i++)audio.update(game);
assert.equal(changes.length,calls,"do not enqueue gain ramps each frame");
audio.update({...game,critical:true});
state=audio.snapshot();assert(state.tracks.danger.target>0&&state.tracks.music.target<.2);
audio.update(game);assert.equal(audio.snapshot().tracks.danger.target,0);
audio.update({...game,critical:true,quiet:true});assert.equal(audio.snapshot().tracks.danger.target,0);
audio.setVolume(0);
assert(Object.values(audio.snapshot().tracks).every(t=>t.target===0));
assert.equal(memory.get(VOLUME_KEY),"0");
assert.equal(createCampusAudio({Context:FakeContext,storage}).getVolume(),0);
audio.setVolume(140);assert.equal(audio.getVolume(),100);
audio.update({...game,enabled:false});assert(Object.values(audio.snapshot().tracks).every(t=>t.target===0));
audio.update({enabled:true,inGame:false});assert(audio.snapshot().tracks.music.target>0&&audio.snapshot().tracks.nature.target===0);
assert.equal(starts,3,"tracks are not duplicated across menus or maps");
const broken=createCampusAudio({Context:FakeContext,storage,fetchAudio:async url=>{
  if(url.pathname.endsWith("low-health.mp3"))throw new Error("network");
  return {ok:true,arrayBuffer:async()=>new ArrayBuffer(1)};
}});
broken.unlock();await new Promise(resolve=>setImmediate(resolve));
assert.equal(broken.snapshot().tracks.danger.status,"unavailable");
assert.equal(broken.snapshot().tracks.music.status,"ready");
console.log("Audio: gesture unlock, loop mixing, low HP, pause, mute, persistence, hidden tab and failure isolation OK");
