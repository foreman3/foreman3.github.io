const {tracks,course,angle,grid,tick,step,clamp,maxSpeed}=require('../race.js');
const assert=require('node:assert/strict');
function steering(t,p){
  const bend=angle(t.at(p.s+26).h-t.at(p.s+6).h);
  return clamp(-p.lane*.086-p.turn*1.55+bend*.8,-1,1);
}

function checkPursuit(t){
  // Start on opposite sides of the lap line with a 70 m lead. Only the
  // fastest opponent races here so drafting and traffic can't mask the gap.
  const r=grid(t,0),p=r.p,rival=r.riders[5];
  r.riders=[p,rival];
  p.s=t.length+6;
  rival.s=t.length-64;
  p.speed=rival.speed=30;
  for(let i=0;i<8/step;i++){
    const before=rival.s;
    tick(r,{x:steering(t,p)});
    assert(rival.s-before<=maxSpeed*step+1e-8,'Catch-up must respect the speed limit');
  }
  const gap=p.s-rival.s;
  if(t.index===0)assert(gap>70,'Palm Key should retain its fixed pace');
  else assert(Math.abs(gap)<20,t.name+' should close a breakaway across laps');
}

for(const {index,name} of tracks){
  const t=course(index);
  assert(t.length*3/maxSpeed>=90);
  checkPursuit(t);
  const times=[];
  for(let skill=0;skill<4;skill++){
    const r=grid(t,0),p=r.p;
    let x=0;
    for(let i=0;i<260/step&&!p.finish;i++){
      if(i%[20,16,11,6][skill]===0){
        x=steering(t,p);
        if(skill<2)x=Math.round(x);
      }
      tick(r,{x:skill?x:0,turbo:skill>1&&p.tank>65&&p.speed>27,jump:skill>2&&p.ready});
    }
    assert(p.finish>=90&&p.lapTimes.length===3);
    if(skill===1&&index<3)assert(r.place<=t.goal,name+' should be approachable with steering alone');
    if(skill===2&&index===3)assert.equal(r.place,2,'A clean turbo run should qualify at Cape Surge but leave room to improve');
    if(skill===3){
      assert.equal(r.place,1,name+' must be winnable with well-timed jumps and turbo');
      const lead=p.s-Math.max(...r.riders.slice(1).map(b=>b.s));
      if(index>0)assert(lead<60,name+' should stay competitive through the finish');
    }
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
