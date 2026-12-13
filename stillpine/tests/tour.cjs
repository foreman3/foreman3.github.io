const assert=require('node:assert/strict');
const {session,arrive,update,go,chair,skip,coverage,stop}=require('../ride.js');
const {trails,direction,turn,clamp,clearing,height,route,ground,lifts,cable}=require('../mountain.js');

for(const t of trails){
 const results=[];
 for(const board of [false,true]){
  const s=session();s.board=board;arrive(s,t.id);go(s);
  let drift=0,lastAir=false,jumps=0;
  for(let k=0;k<14000&&s.mode==='ski';k++){
    const {r,side}=s.loc;
    const error=turn(s.yaw-direction(t,r)),aim=clearing(t,r+6);
    const cross=t.kind==='Glade'?turn(direction(t,r)-s.loc.h)*.57:0;
    const x=clamp((aim-side)*.2-error*1.13+cross,-1,1);
    update(s,{x});
    if(s.air&&!lastAir)jumps++;
    lastAir=s.air;drift=Math.max(drift,Math.abs(side));
  }
  assert.equal(s.mode,'base',t.name+' on '+(board?'board':'skis'));
  assert.equal(coverage(s,t.id),24,t.name+' should record the whole route');
  assert(s.time>60);
  if(t.kind==='Jumps')assert(jumps>=6);
  results.push([s.mode,Math.round(s.time),s.loc.r.toFixed(),coverage(s,t.id),drift.toFixed(1),jumps].join('/'));
 }
 console.log(t.name,...results);
}
let s=session();
arrive(s,21,300);s.board=true;go(s);s.speed=22;
for(let i=0;i<320;i++)update(s,{x:i<65?1:-1});
assert(s.airtime>1.5);
console.log('Pipe air',s.airtime,s.mode,s.loc.side);
for(const f of lifts){
 chair(s,f.id);let min=Infinity;
 for(let k=0;k<7000&&s.mode==='lift';k++){
  update(s,{});
  if(s.mode==='lift')min=Math.min(min,s.y-ground(s));
 }
 assert(min>1.9);
 assert.equal(s.mode,'summit');
 chair(s,f.id);skip(s);
 assert.equal(s.mode,'summit');
 assert.equal(s.face,f.id);
 console.log(f.name,min,s.mode);
}

arrive(s,11);go(s);
while(s.mode==='ski'&&s.loc.r<1500)update(s,{});
assert.equal(s.mode,'hit');assert.equal(s.speed,0);
for(let i=0;i<84;i++)update(s,{});
assert.equal(s.mode,'still');
go(s);for(let i=0;i<60;i++)update(s,{});
assert.equal(s.mode,'ski','Recovery leaves room to steer');
const before=s.meters;
for(let i=0;i<90;i++)update(s,{brake:true});
assert.equal(s.mode,'still');
assert(s.meters>before);
console.log('Collision, recovery and braking passed');
