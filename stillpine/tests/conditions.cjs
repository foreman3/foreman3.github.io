const assert=require('node:assert/strict');
const {session,arrive,go,update}=require('../ride.js');
const {turn}=require('../mountain.js');
const {snowName}=require('../conditions.js');

function start(hour,board=false,id=4,speed=22){
  const s=session();
  Object.assign(s,{hour,board,clock:false});
  arrive(s,id,500);
  go(s);
  s.speed=speed;
  return s;
}
function carve(hour,board,speed){
  const s=start(hour,board,4,speed);
  const heading=s.yaw;
  let skid=0;
  for(let i=0;i<30;i++){
    update(s,{x:1});
    skid=Math.max(skid,s.skid);
  }
  const dist=s.meters,radius=dist/turn(s.yaw-heading);
  for(let i=0;i<360&&s.mode==='ski';i++)update(s,{brake:true});
  assert.equal(s.mode,'still');
  assert.equal(s.skid,0);
  return {skid,radius,stop:s.meters-dist};
}
const midday=start(12);
assert.equal(snowName(midday.snow),'Soft');
assert.equal(snowName(start(12,false,16).snow),'Packed');
assert.equal(snowName(start(8).snow),'Powder');
assert.equal(snowName(start(17.5).snow),'Icy');
assert(start(17.5,false,9).snow.ice<start(17.5,false,8).snow.ice);
assert.deepEqual(start(0).snow,start(24).snow);
for(const board of [false,true]){
  const samples=[8,12,15.5,16,17.5].map(hour=>carve(hour,board,22));
  for(const key of ['skid','radius','stop']){
    for(let i=1;i<samples.length;i++)assert(samples[i][key]>samples[i-1][key],key);
  }
  const fast=carve(17.5,board,32);
  assert(fast.radius>samples.at(-1).radius&&fast.skid>samples.at(-1).skid);
  // Compare the same line before and after the full midday thaw.
  function glide(hour){
    const s=start(hour,board);
    for(let i=0;i<360;i++)update(s,{});
    assert.equal(s.mode,'ski');
    return s.speed;
  }
  const [powder,packed,soft,ice]=[8,11,12,17.5].map(glide);
  assert(powder<soft&&soft<packed&&packed<ice);
  console.log(board?'Board':'Skis',samples);
}
