const assert=require('node:assert/strict');
const {session,arrive,go,stop,update,chair}=require('../ride.js');
const {trails,ground,route,turn,direction}=require('../mountain.js');
const {tap}=require('../freestyle.js');

function start(board=true,r=340,speed=21){
  const s=session();arrive(s,21,r);s.board=board;go(s);s.speed=speed;
  return s;
}
for(const board of [true,false])for(const side of [-1,1])for(const steering of [0,-1,1]){
  for(const jump of [false,true]){
    const s=start(board);
    for(let i=0;i<180&&!s.air;i++)update(s,{x:side,jump:jump&&side*s.loc.side>7.5});
    assert(s.flight);
    const lip=s.loc.side*side;
    let high=0;
    for(let i=0;i<180&&s.air;i++){
      update(s,{x:steering});
      high=Math.max(high,s.y-ground(s));
      assert(s.loc.side*side>lip-2);
    }
    assert(!s.air&&s.reentry===side&&high>2);
    assert.equal(s.y,ground(s));
    assert(turn(s.yaw-direction(s.loc.tr,s.loc.r))*side<0);
    for(let i=0;i<95&&s.loc.side*side>3.5;i++)update(s,{x:steering});
    assert(s.loc.side*side<3.5);
  }
}
for(const speed of [4,21,32]){
  const s=start(true,235,speed);
  let x=1,count=0;
  for(let i=0;i<18000&&s.loc.r<1220;i++){
    const prev=s.flight;
    update(s,{x});
    if(!prev&&s.flight){x*=-1;count++;}
    if(prev&&!s.flight)assert(prev.side*s.loc.side>75);
    assert(Math.abs(s.loc.side)<12);
  }
  assert(s.loc.r>=1220&&count>20);
}
const s=start();
while(!s.flight)update(s,{x:1});
for(const code of ['LL','DD']){
  for(const b of code)tap(s,b);
  assert(s.trick);
  for(let i=0;i<40;i++)update(s,{});
}
assert.equal(s.chain.length,2);
while(s.air)update(s,{});
assert.match(s.notice,/360 \+ Backflip/);
assert(!s.trick&&!s.chain.length);
while(!s.flight)update(s,{x:-1});
tap(s,'J');
for(let i=0;i<28;i++)update(s,{});
tap(s,'J');assert(!s.trick);
tap(s,'J');assert(s.trick);
stop(s);assert(!s.trick&&!s.air&&!s.flight);
go(s);update(s,{jump:true});tap(s,'U');tap(s,'U');assert(s.trick);
chair(s);assert(!s.trick&&!s.air&&!s.flight);
for(const tr of trails.slice(16,20)){
  for(const [start,end] of [[280,580],[900,1190]]){
    let steep=0;
    for(let r=start;r<end;r+=10){
      const p=route(tr,r),q=route(tr,r+10);
      const slope=Math.atan2(ground(p)-ground(q),Math.hypot(p.x-q.x,p.z-q.z));
      if(slope>35*Math.PI/180)steep+=10;
    }
    assert(steep>=70,tr.name+' headwall too short');
  }
}
console.log('Same-wall landings, linked turns, tricks, resets and all eight headwalls passed');
