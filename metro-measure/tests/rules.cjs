const assert=require('node:assert/strict'),E=require('../engine.js');
for(let level=1;level<=7;level++){
 const s=E.create(level),beat=60/s.cfg.bpm;
 for(const n of s.notes){assert(Math.abs(n.at/beat*2-Math.round(n.at/beat*2))<1e-9,'Music/visual grid must align');assert(n.at>=2*beat);const next=s.notes.find(m=>m.lane===n.lane&&m.at>n.at);if(next)assert(next.at>=n.at+n.hold+.19999,'Holds must leave a releasable lane');}
 assert(s.notes.length>=24);assert(s.total>=s.notes.length);
 if(level<3)assert(s.notes.every(n=>!n.hold));
 if(level>=3)assert(s.notes.some(n=>n.hold));
 if(level>=4)assert(s.notes.some(n=>s.notes.some(m=>m!==n&&n.at===m.at)));
}
assert(E.levels[4].goal===70&&E.levels[5].goal===85&&E.levels[6].goal===96);
const s=E.create(3),hold=s.notes.find(n=>n.hold);E.advance(s,hold.at+2.5);E.press(s,hold.lane);const points=s.earned;E.release(s,hold.lane);assert.equal(s.earned,points);assert.equal(hold.tail,0);assert.equal(s.held[hold.lane],false);
console.log('PASS seven charts: musical grid, playable hold spacing, gradual mechanics, recovery goals and early-release scoring');
