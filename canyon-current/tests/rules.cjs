const assert=require('node:assert/strict'),C=require('../engine.js'),P=require('./pilot.cjs');
for(let l=1;l<=7;l++){const s=C.create(l),expected=Math.ceil((s.cfg.length-120-1180)/1300);assert.equal(s.objects.filter(o=>o.type==='gate').length,expected);for(const f of s.objects.filter(o=>o.type==='fuel'))for(const g of s.objects.filter(o=>o.type==='gate'))assert(Math.abs(f.z-g.z)>=180);}
// The air brake cannot regenerate under a held thumb after exhaustion.
let s=C.create(1);s.objects=[];C.advance(s,4,{brake:true});assert.equal(s.brake,0);let d=s.distance;C.advance(s,1,{brake:true});assert(Math.abs(s.distance-d-s.cfg.speed)<.01);C.advance(s,2,{});assert(s.brake>.85);
// One collision removes one hull section and grants a real recovery window.
s=C.create(5);s.shield=0;assert(C.damage(s,'test'));assert.equal(s.hull,3);assert.equal(C.damage(s,'test'),false);assert.equal(s.hull,3);assert.equal(s.damage,1);
// A fuel pass refills; shots can destroy exactly the same pontoon.
s=C.create(1);s.objects=[{type:'fuel',x:s.x,z:1,hp:2,dead:false}];s.fuel=20;C.advance(s,.01,{});assert(s.fuel>53);assert.equal(s.refuels,1);
s=C.create(1);s.objects=[{type:'fuel',x:s.x,z:130,hp:2,dead:false}];C.advance(s,.7,{fire:true});assert(s.objects[0].dead);assert(s.events.some(e=>e.type==='fuelLost'));assert.equal(s.refuels,0);
// A closed gate blocks the river; a shot-out gate makes a safe passage.
s=C.create(5);s.shield=0;s.objects=[{type:'gate',x:s.x,z:15,hp:4,dead:false}];C.advance(s,.01,{});assert.equal(s.damage,1);assert(s.objects[0].dead);
s=C.create(5);s.shield=0;s.objects=[{type:'gate',x:s.x,z:500,hp:4,dead:false}];C.advance(s,3,{fire:true});assert.equal(s.damage,0);assert(s.objects[0].dead);assert(s.score>300);
// Delta subdivisions yield the same deterministic route and bounded bullets.
let a=C.create(1),b=C.create(1);C.advance(a,1,{fire:true});for(let i=0;i<120;i++)C.tick(b,1/120,{fire:true});assert(Math.abs(a.distance-b.distance)<.0001);assert.equal(a.shots,b.shots);assert(a.bullets.length<10);
const precise=Array.from({length:7},(_,i)=>P.run(i+1));for(const r of precise)assert.equal(r.phase,'won');
const developing=Array.from({length:7},(_,i)=>P.run(i+1,{reaction:.3,error:10}));assert(developing.slice(0,5).every(r=>r.phase==='won'));assert.equal(developing[5].phase,'lost');assert.equal(developing[6].phase,'lost');
console.log(JSON.stringify({checks:'brake exhaustion/refill, hull shielding, fuel skim/destruction, gate collision/clearance, fixed steps',precise,developing},null,2));
