const assert=require('node:assert/strict');
const {session,arrive,go,update}=require('../ride.js');
const {foot}=require('../mountain.js');
const {elapsedTime,routes,tubing,slide,course,slope,depth,line,enterLodge,nearby,sit,walk,room,guideTo,splash,consume}=require('../valley.js');
const {frame,surface,rim}=require('../luge.js');
const {score}=require('../music.js');
assert.equal(elapsedTime(59.999),'1:00.00');
const s=session();
s.bests=routes.map(()=>0);
for(let i=0;i<6;i++){
  arrive(s,i*4,foot-.04);go(s);
  for(let j=0;j<100&&s.mode==='ski';j++)update(s,{});
  assert.equal(s.mode,'base');
}
for(let i=0;i<4;i++){
  // Measure the built surface, independently of the course definitions.
  const r=course(i),threshold=i===2?35:25;
  let drops=0,metres=0,peak=0,previous=0;
  for(let d=1;d<=r.length;d++){
    const fall=slope(r,d-1)-slope(r,d),forward=depth(r,d-1)-depth(r,d);
    const cross=line(r,d)-line(r,d-1);
    assert(fall>0&&forward>0&&Math.abs(Math.hypot(fall,forward,cross)-1)<1e-6);
    const degrees=Math.asin(fall)*180/Math.PI;
    if(degrees>=threshold){
      if(previous<threshold)drops++;
      metres++;
    }
    if(d>1)assert(Math.abs(degrees-previous)<1.65);
    peak=Math.max(peak,degrees);previous=degrees;
  }
  assert.equal(drops,[3,3,5,4][i]);
  if(i===2)assert(metres===r.length/2&&peak>=48);
  else if(i===3)assert(metres===581&&peak>=40);
  else assert(metres<r.length*.16&&peak<38);
  const times=[];
  for(const drive of [0,1]){
    tubing(s,i);const t=s.tube;let speed=0;
    for(let n=0;n<12000&&!t.done;n++){
      const gate=t.r.items.find(o=>o.d>t.d),row=gate?t.r.items.filter(o=>o.d===gate.d):[];
      let goal=0;
      if(gate?.ramp)goal=row.reduce((a,b)=>a.ramp>b.ramp?a:b).x;
      else if(gate)goal=-Math.sign(row.reduce((sum,p)=>sum+p.x,0))*(row.length===2?5:4);
      slide(s,{x:drive*Math.max(-1,Math.min(1,(goal-t.x)*.37-t.v*.125)),push:drive});
      assert(Math.abs(t.x)<=8.21);
      speed=Math.max(speed,t.speed);
    }
    assert(t.done&&t.time>50&&t.time<160);
    if(!drive)assert(t.hits>0);
    else assert.equal(t.hits,0);
    if(drive&&i===1)assert.equal(t.jumps,12);
    if(drive&&i===2)assert(speed>52);
    if(drive&&i===3)assert.equal(t.jumps,7);
    assert(t.record);times.push(t.time);
  }
  assert(times[0]>times[1]);assert.equal(s.bests[i],times[1]);
  console.log(r.name,{drops,metres,peak:Math.round(peak),times});
}
for(const i of [4,5]){
  const r=course(i);
  assert(r.luge&&r.length>2000);
  assert.equal(r.bends.length,i===4?13:17);
  for(const sign of [-1,1]){
    const banked=r.path.find(f=>sign*f.bank>.85);
    assert(banked&&surface(banked,-sign*rim).y>surface(banked,sign*rim).y+3);
  }
  const times=[];
  for(const drive of ['coast','tuck','brake','left','right','release','recover','keys','analog']){
    const best=s.bests[i];
    tubing(s,i);const t=s.tube;
    slide(s,{jump:true});assert(t.helmet&&!t.air);
    slide(s,{jump:true});assert(!t.helmet);
    let x=0;
    for(let n=0;n<9000&&!t.done;n++){
      // Sample every 200 ms, with a short delay entering and exiting turns.
      if(n%12===0){
        const dir=Math.sign(frame(r,t.d-5).curve);
        if(drive==='left')x=-1;
        if(drive==='right')x=1;
        if(drive==='release')x=t.d<600?dir:0;
        if(drive==='recover')x=t.hits?dir:0;
        if(drive==='keys')x=dir;
        if(drive==='analog')x=dir*.68;
      }
      slide(s,{x,push:['tuck','analog','release','recover'].includes(drive),brake:drive==='brake'});
      assert(Math.abs(t.x)<rim&&t.speed<=r.top);
    }
    assert(t.done);
    if(['recover','keys','analog'].includes(drive)){
      assert(!t.crash&&t.d===r.length);
      if(drive==='recover')assert(t.hits>0);
      else assert.equal(t.hits,0);
      if(drive==='analog')assert(t.peak*3.6>(i===4?150:160));
      times.push(t.time);
    }else{
      assert(t.crash&&t.hits>0&&!t.record&&t.d<r.length);
      assert.equal(s.bests[i],best);
    }
  }
  assert(times[0]>times[2]&&times[1]>times[2]&&s.bests[i]===times[2]);
  console.log(r.name,{times});
}
enterLodge(s);const l=s.lodge;
const tick=(count=1,input={})=>{for(let j=0;j<count;j++)walk(s,{x:0,y:0,look:0,pitch:0,...input})};
for(const [i,id] of ['bar','hearth','table','patio',''].entries()){
  guideTo(l,i);
  assert(l.path.length);
  tick(1300);assert.equal(l.path.length,0);assert.equal(nearby(l),id);
  if(i===0){l.sips=6;l.bites=4;consume(s,false);assert.equal(l.sips,5)}
  if(i>0&&i<4){sit(s,id);assert.equal(l.seat,id);sit(s)}
}
assert.equal(room(l),'Gift shop');
// Follow the back halls on foot using the same floor constraints as the stick.
for(const [x,z] of [[7.5,-12.54],[2.57,-12.54],[2.57,-16.65],[11.67,-16.65],[11.67,-24],[4.28,-24]]){
  for(let i=0;i<300&&Math.hypot(x-l.x,z-l.z)>.06;i++){
    s.angle=Math.atan2(x-l.x,l.z-z);tick(1,{y:1});
  }
  assert(Math.hypot(x-l.x,z-l.z)<.1);
}
assert.equal(nearby(l),'sauna');sit(s,'sauna');
splash(s);assert(l.heat>90&&l.steam>0);
tick(10799);assert.equal(l.guest,0);
tick(180);assert(l.guest>2&&l.stage===0);
tick(250);assert(l.guest===0&&l.stage===1);
tick(10770);assert.equal(l.guest,0);
tick(540);assert(l.guest>7&&l.stage===1);
sit(s);assert.equal(l.wait,0);
guideTo(l,0);tick(2200);assert.equal(nearby(l),'bar');
const {events,time}=score();
assert.equal(new Set(events.map(e=>e[3])).size,5);
assert(events.every(([t,n])=>t>=0&&t<time&&Number.isFinite(n)));
console.log('Valley stations, lodge walks, sauna timing and guitar score passed');

// The guest is one deforming body. Every vertex must reference valid
// joints and keep unit weight through the compact export.
const [vertices,,joints,encoded]=require('../people-data.js').default.cedarBody;
const weights=Buffer.from(encoded,'base64');
assert.equal(weights.length,8*vertices);
const used=new Set();
for(const [i,[name,parent,position]] of joints.entries()){
  assert(parent<i&&parent>=-1&&position.every(Number.isFinite),name);
}
for(let i=0;i<weights.length;i+=8){
  let total=0;
  for(let j=0;j<4;j++){
    const index=weights[i+j],value=weights[i+j+4];
    assert(index<joints.length);
    if(value)used.add(index);
    total+=value;
  }
  assert.equal(total,255);
}
assert.equal(used.size,joints.length);
console.log(vertices,'vertices bound to',joints.length,'joints');
