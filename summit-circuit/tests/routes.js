import {course,launch,advance,deploy,clamp} from '../flight.js';

// Fly sampled keyboard inputs at 10 Hz. This also checks steering authority in gusts.
export function testDrive(c,s){
  const g=c.gates[s.next]||{x:c.finish,d:c.end,y:0};
  const dx=g.x-s.x, dy=g.y-s.y, dd=g.d-s.d;
  if(c.dive&&!s.chute&&s.y<128)deploy(s);
  const tap=(v,pad)=>Math.abs(v)>pad?Math.sign(v):0;
  const x=tap(dx-s.vx*.38-s.bank*3-s.wind*.5,2.4);
  let up=tap(dy-s.vy*.25,2);
  if(c.dive)up=s.chute?tap(dd-s.y*8/6.3,4):tap(dd+dy*.55,4);
  if(c.glide)up=tap(dy+dd*.18-(s.vy+4)*.2,2);
  if(!c.dive&&s.next>=c.n){
    const rate=s.y*s.speed/Math.max(12,dd);
    up=c.r!==2||s.y<10?0:tap(-rate-s.vy,1);
  }
  const power=c.plane?!s.air:c.jet&&dd>58&&Math.abs(dx)<dd*.62;
  const brake=!c.dive&&!c.glide&&(Math.abs(dx)>dd*.71&&Math.abs(dx)>8||c.jet&&s.next===c.n&&dd<42);
  return {x,up,power,brake};
}
if(typeof window==="undefined")for(const r of [0,1,2])for(const mode of [0,1,2,4]){
  const c=course(mode,r),s=launch(c);
  while(!s.result){
    const input=testDrive(c,s);
    for(let j=0;j<9;j++)advance(c,s,input,1/90);
  }
  console.log(r,mode,s.result,s.hits,s.points,Math.round(s.t),[s.x-c.finish,s.d-c.end,s.y,s.vy].map(Math.round));
  if(s.result!=='Qualified')process.exitCode=1;
}
