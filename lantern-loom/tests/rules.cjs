const assert=require('node:assert/strict'),C=require('../engine.js'),{plan}=require('./pilot.cjs');
const results=[];
for(let level=1;level<=7;level++){const s=C.create(level);while(s.phase==='play'){const a=plan(s,C);C.advance(s,32/120,a);s.events=[];}results.push({level,phase:s.phase,time:+s.time.toFixed(2),damage:s.damage,steps:s.steps,lit:s.lit,edges:s.edges.length,hearts:s.hearts,bells:s.bells});}
console.log(JSON.stringify(results,null,2));
const s=C.create();C.advance(s,32/120,{dir:1});assert.equal(s.filled,1);assert.equal(s.lit,4);assert.equal(s.score,130);const t=C.create();C.advance(t,.5,{dir:-1,pulse:true});assert.equal(t.bells,2);const enemy=t.enemies[0].pos;C.advance(t,.5,{dir:-1,pulse:true});assert.equal(t.bells,2);assert.equal(t.enemies[0].pos,enemy);C.advance(t,3,{dir:-1,pulse:false});assert(t.enemies[0].pos!==enemy);
const a=C.create(),b=C.create();C.advance(a,1,{dir:0});for(let i=0;i<120;i++)C.advance(b,1/120,{dir:0});assert(Math.abs(a.time-b.time)<1e-6);assert.deepEqual(a.player,b.player);
assert.equal(C.neighbor(s,0,2),-1);assert.equal(C.neighbor(s,0,3),-1);
for(const r of results)assert.equal(r.phase,'won',JSON.stringify(r));console.log('Rules and seven route clears passed');
