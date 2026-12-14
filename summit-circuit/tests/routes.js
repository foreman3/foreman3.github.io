import {course,launch,advance,deploy,clamp} from '../flight.js';

// These are example flights used exclusively by the test pilot. The two
// itineraries approach several rings from opposite sides at 10 Hz.
const lowRoutes=[
  [0,1,2,4,5,7],
  [0,2,4,3,5,6,7,9],
  [0,1,4,2,5,6,7,8,10,9]
];
const fullRoutes=[
  [0,1,3,'L',8,2,'R',9,4,6,5,7],
  [0,2,4,'L',11,1,3,'R',10,6,5,8,7,9],
  [0,2,'L',11,1,4,5,'R',12,13,3,7,6,8,10,9]
];
function glideTest(c,s,high){
  const path=high?fullRoutes[c.r]:lowRoutes[c.r];
  s.leg??=0;
  const id=path[s.leg];
  const thermal=typeof id==='string';
  const g=thermal?c.thermals.find(a=>(id==='L')===(a.x<0)):c.gates[id]||{x:c.finish,d:c.end,y:0};
  const dx=g.x-s.x,dd=g.d-s.d,range=Math.hypot(dx,dd);
  const angle=Math.atan2(dx-s.wind*Math.min(1.7,range/21),dd)-s.heading;
  const turn=Math.atan2(Math.sin(angle),Math.cos(angle));
  const x=clamp(turn*3.5-s.bank*.72,-1,1);
  if(thermal&&range<23)s.circling=true;
  if(thermal&&s.circling&&s.y<273)return {x:1,up:0};
  if((thermal&&s.circling)||(!thermal&&id!==undefined&&range<15&&Math.abs(turn)>2.1)||s.collected[id]){
    s.circling=false;s.leg++;
    return glideTest(c,s,high);
  }
  if(!thermal&&s.y-g.y>range*.4+20&&Math.abs(turn)<2)s.spiral=true;
  if(s.spiral){
    if(s.y-g.y>range*.3+9||Math.abs(turn)>.46)return {x:1,up:1};
    s.spiral=false;
  }
  const dist=range+Math.abs(turn)*19;
  const need=(s.y-(g.y||-2.5))*23/Math.max(15,dist);
  const up=thermal?0:clamp((need-1.4)/(need<1.4?1.4:8),-.72,1);
  return {x,up};
}
export function testDrive(c,s,high=false){
  if(c.glide)return glideTest(c,s,high);
  const gate=c.plane?c.gates.find(g=>g.d>s.d):c.gates[s.next];
  const g=gate||{x:c.finish,d:c.end,y:0};
  const dx=g.x-s.x, dy=g.y-s.y, dd=g.d-s.d;
  if(c.dive&&!s.chute&&s.y<128)deploy(s);
  const tap=(v,pad)=>Math.abs(v)>pad?Math.sign(v):0;
  if(c.plane){
    const angle=Math.atan2(dx-s.wind*Math.min(.65,dd/32),Math.max(9,dd));
    const x=tap(angle-s.heading-s.bank*.16,.05);
    const up=gate?tap(-dy+s.vy*.29,1.7):tap(s.y*32/Math.max(12,dd)+s.vy,1);
    return {x,up,power:!s.air,brake:false};
  }
  if(c.dive){
    const angle=Math.atan2(dx-s.wind*.55,Math.max(10,dd));
    const x=tap(angle-s.heading-s.bank*.2,.1);
    const up=s.chute?tap(dd-s.y*8/6.3,5):tap(dd+dy*.55-s.lean*11,4);
    return {x,up,power:s.chute&&(s.flaring||s.y<1.7),brake:false};
  }
  const x=tap(dx-s.vx*.38-s.bank*3-s.wind*.5,2.4);
  let up=tap(dy-s.vy*.25,2);
  if(s.next>=c.n){
    const rate=s.y*s.speed/Math.max(12,dd);
    up=c.r!==2||s.y<10?0:tap(-rate-s.vy,1);
  }
  const power=dd>58&&Math.abs(dx)<dd*.62;
  const brake=Math.abs(dx)>dd*.71&&Math.abs(dx)>8||s.next===c.n&&dd<42;
  return {x,up,power,brake};
}
if(typeof window==="undefined")for(const r of [0,1,2])for(const mode of [0,1,2,4])for(const high of mode===1?[false,true]:[false]){
  const c=course(mode,r),s=launch(c);
  // Remove both columns to prove that the low route can qualify on its own.
  if(c.glide&&!high)c.thermals=[];
  while(!s.result&&s.t<300){
    const input=testDrive(c,s,high);
    for(let j=0;j<9;j++)advance(c,s,input,1/90);
  }
  console.log(r,mode,s.result,s.hits+' rings',s.points+' pts',Math.round(s.t)+'s');
  if(s.result!=='Qualified'||(high&&(s.hits!==c.n||!s.landing)))process.exitCode=1;
}

if(typeof window==='undefined'){
  const c=course(0,0),s=launch(c);
  const fly=(seconds,x=0,up=0)=>{
    for(let i=0;i<seconds*90;i++)advance(c,s,{x,up},1/90);
  };
  // Fly level through a full circle, well past the old deadline and runway.
  Object.assign(s,{air:true,d:c.end-40,x:c.finish,y:175,t:110,speed:32});
  fly(5);
  if(s.result||s.d<c.end+100||s.y!==175)throw Error('Plane forced onto final');
  fly(8.1,1);fly(1);
  if(s.heading<2*Math.PI||s.forward<31||s.result)throw Error('Cannot fly a full circle');
  // Miss the first hoop, approach a later one backwards, then retry the first.
  for(const [i,heading,miss] of [[0,0,40],[3,Math.PI,0],[3,0,0],[0,Math.PI,0]]){
    const g=c.gates[i];
    Object.assign(s,{heading,bank:0,d:g.d-10*Math.cos(heading),y:g.y+miss,x:g.x});
    fly(.6);
  }
  if(s.notice||s.hits!==2||s.perfect!==2||!s.collected[0]||!s.collected[3])throw Error('Plane ring collection');
  Object.assign(s,{d:c.end+95,x:c.finish,y:18,heading:Math.PI});
  fly(4,0,1);
  if(!s.landing)throw Error('Reverse approach failed');
}

if(typeof window==='undefined'){
  const c=course(1,0),s=launch(c);
  const step=()=>advance(c,s,{x:0,up:0},1/90);
  // Cross a later ring backwards, revisit it, then fly through the first.
  for(const [id,heading] of [[3,Math.PI],[3,0],[0,0]]){
    const g=c.gates[id],forward=23*Math.cos(heading);
    Object.assign(s,{x:g.x,d:g.d-forward,y:g.y+1,heading,speed:23,forward});
    for(let i=0;i<120;i++)step();
  }
  const score=c.gates[3].value+c.gates[0].value;
  if(s.hits!==2||s.ringPoints!==score)throw Error('Duplicate or out-of-order collection');
  s.t=c.limit-.001;step();
  if(s.endReason!=='Time expired'||s.points!==score)throw Error('Timeout lost ring points');
}
