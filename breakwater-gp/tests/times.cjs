const {tracks,course,angle,grid,tick,step,clamp,maxSpeed}=require('../race.js');
const assert=require('node:assert/strict');
for(const {index,name} of tracks){
  const t=course(index);
  assert(t.length*3/maxSpeed>=90);
  const times=[];
  for(let skill=0;skill<4;skill++){
    const r=grid(t,0),p=r.p;
    let x=0;
    for(let i=0;i<260/step&&!p.finish;i++){
      if(i%[20,16,11,6][skill]===0){
        const bend=angle(t.at(p.s+26).h-t.at(p.s+6).h);
        x=clamp(-p.lane*.086-p.turn*1.55+bend*.8,-1,1);
        if(skill<2)x=Math.round(x);
      }
      tick(r,{x:skill?x:0,turbo:skill>1&&p.tank>65&&p.speed>27,jump:skill>2&&p.ready});
    }
    assert(p.finish>=90&&p.lapTimes.length===3);
    times.push(Math.round(p.finish)+'s #'+r.place+' ('+p.perfect+' jumps)');
  }
  console.log(name,times.join(' / '));
}

for(const {index} of tracks){
  for(let model=0;model<4;model++){
    // Verify each hull can reach the ring without a turbo or drafting.
    const r=grid(course(index),model);
    r.riders=[r.p];
    while(r.p.s<145)tick(r,{x:0,jump:r.p.ramp>.6&&!r.p.jumps});
    assert.equal(r.p.rings,1);
    assert.equal(r.p.perfect,1);
    assert(r.p.bestAir>1||r.p.air>.8);
  }
}
const jumpTest=key=>{
  const r=grid(course(0),0);
  r.riders=[r.p];
  while(r.p.speed<22||r.p.ready!==key)tick(r,{x:0});
  tick(r,{jump:true,x:0});
  return r.p.vy;
};
assert(jumpTest(true)>jumpTest(false));
console.log('All 28 ramp launches and crest timing passed');
