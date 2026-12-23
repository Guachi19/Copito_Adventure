import assert from "node:assert/strict";
import {createProfessorFight,stepProfessorFight,historyPosition,laserHitsActor,arenaWalls,PROFESSOR_HP} from "../src/combat/b16Professor.js";
const arena={x:256,y:384,width:544,height:512},cameras=[{x:300,y:718},{x:764,y:718}];
const fight=createProfessorFight(arena,cameras),boss={x:478,y:828,width:44,height:68};
const actors=[{id:"Algodón",x:350,y:880,width:14,height:16},{id:"Misky",x:600,y:880,width:14,height:16}];
assert.equal(PROFESSOR_HP,14);
assert.equal(arenaWalls(arena).length,3);
assert.equal(historyPosition([{t:1,x:0,y:0},{t:2,x:10,y:20}],1.5).x,5);
let first,second,sawWindup=false,sawVial=false;
for(let n=0;n<800;n++){
 const t=n*.01;
 actors[0].x=350+t*25;actors[1].x=600-t*15;
 stepProfessorFight(fight,.01,boss,actors);
 sawWindup ||= Boolean(fight.windup);sawVial ||= fight.vials.length>0;
 if(fight.lasers.length&&!first)first=structuredClone(fight.lasers[0]);
 if(fight.lasers.some(l=>l.targetId==="Misky")&&!second)second=structuredClone(fight.lasers.find(l=>l.targetId==="Misky"));
}
assert(sawWindup&&sawVial);
assert(first&&second);
assert.equal(first.targetId,"Algodón");assert.equal(second.targetId,"Misky");
assert(Math.abs(first.fireAt-first.target.t-2)<1e-8);
assert(Math.abs(second.fireAt-second.target.t-2)<1e-8);
assert(Math.abs(first.target.x-(350+(first.fireAt-2-.01)*25+7))<.3);
assert(Math.abs(second.target.x-(600-(second.fireAt-2-.01)*15+7))<.3);
assert(laserHitsActor(first,{x:first.target.x-7,y:first.target.y-8,width:14,height:16}));
assert(!laserHitsActor(first,{x:first.target.x+100,y:first.target.y-8,width:14,height:16}));
console.log("Professor: independent histories, interpolated exact 2s laser aim, telegraph, hit geometry, reagent windup/projectile and shutters OK");
