const assert=require('node:assert/strict'),E=require('../engine.js'),M=require('../music.js');
assert.equal(E.levels.length,16);
assert.deepEqual(['Easy','Medium','Hard','Very hard'].map(d=>E.levels.filter(c=>c.difficulty===d).length),[3,5,5,3]);
assert.deepEqual(['1960s','1970s','1980s','1990s'].map(d=>E.levels.filter(c=>c.decade===d).length),[4,4,4,4]);
const charts=new Set(),scores=new Set();
for(let id=1;id<=16;id++){
 const s=E.create(id),beat=60/s.cfg.bpm,score=M.score(s.cfg);charts.add(JSON.stringify(s.notes.map(n=>[n.at,n.lane,n.hold])));scores.add(JSON.stringify(score));
 for(const n of s.notes){assert(Math.abs(n.at/beat*2-Math.round(n.at/beat*2))<1e-9);assert(n.at>=2*beat);const next=s.notes.find(m=>m.lane===n.lane&&m.at>n.at);if(next)assert(next.at>=n.at+n.hold+.19999,'Lane must permit release');}
 assert(s.notes.length>=32);assert(score.length>300);assert(score.every(n=>Number.isFinite(n.hz)&&n.hz>0&&n.duration>0));
 if(s.cfg.tier===0)assert(s.notes.every(n=>!n.hold));else assert(s.notes.some(n=>n.hold));
 const ev=[];for(const n of s.notes){ev.push({at:n.at,lane:n.lane,on:true});ev.push({at:n.at+(n.hold||.03),lane:n.lane,on:false});}ev.sort((a,b)=>a.at-b.at||Number(a.on)-Number(b.on));
 for(const e of ev){E.advance(s,Math.max(0,e.at-s.time));if(e.on)E.press(s,e.lane);else E.release(s,e.lane);}E.advance(s,s.end-s.time+.1);assert.equal(s.phase,'won');assert.equal(s.misses,0);assert.equal(s.earned,s.total*100);
}
assert.equal(charts.size,16);assert.equal(scores.size,16);
const s=E.create(5),hold=s.notes.find(n=>n.hold);E.advance(s,hold.at+2.5);E.press(s,hold.lane);E.release(s,hold.lane);assert.equal(hold.tail,0);
console.log('PASS 16 unique playable charts and arrangements; 3/5/5/3 split; four decades; perfect clears; hold penalties.');
