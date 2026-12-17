import {blend,clamp,smooth,turn,wrap} from './mountain.js';
import {step,note} from './ride.js';
import {lugeRuns,lugeCourse,race} from './luge.js';

export const drinks=['Hot cocoa','Coffee','Beer','Red wine','Alpine spritz'];
export const dishes=['Tomato soup','Grilled cheese','Apple pie'];
export const routes=[
  {name:'Switchback',length:1520,top:23,bend:14,period:35,color:0x139884,description:'Winding gates and three drops',
    drops:[[142,205,30],[699,782,34],[1290,1366,32]]},
  {name:'Cloud Nine',length:1790,top:28,bend:10,period:50,color:0xe46b28,description:'Twelve kickers and three drops',
    drops:[[272,320,32],[848,894,35],[1424,1472,37]]},
  {name:'Straight Lightning',length:2480,top:44,bend:12,period:68,color:0x4560c6,description:'Five steep drops over half the course',
    drops:[[108,334,41],[568,812,44],[1038,1298,47],[1530,1772,43],[2020,2288,49]]},
  {name:'Timberline',length:2180,top:32,bend:15,period:43,color:0x9244bb,description:'Forest tunnels and split jumps',
    drops:[[200,320,34],[674,815,39],[1250,1390,36],[1720,1900,41]]},
  ...lugeRuns
];
export function elapsedTime(t){
  const ticks=Math.round(t*100);
  return Math.floor(ticks/6000)+':'+((ticks%6000)/100).toFixed(2).padStart(5,'0');
}
export function line(r,d){
  return r.bend*Math.sin(d/r.period)+8*Math.sin(d/24+r.period)*.34+18*Math.sin(d/107);
}
// Distances are measured on the snow, including turns and changes of pitch.
// Bake once per route so the rider, obstacles and camera sample the same track.
const profiles=new Map();
function profile(r){
  const count=r.length+310;
  const y=new Float64Array(count),z=new Float64Array(count);
  const steep=r===routes[2],threshold=steep?35:25,transition=steep?62:30;
  const drops=r.drops.map(([start,end,angle])=>{
    // The given endpoints mark the threshold crossings on a cosine blend.
    const lead=transition*Math.acos(1-2*(threshold-10)/(angle-10))/Math.PI;
    return {from:start-lead,to:end+lead,angle};
  });
  for(let i=1;i<count;i++){
    const d=i-.5;
    let degrees=10,roll=1;
    for(const {from,to,angle} of drops){
      const edge=Math.min(d-from,to-d);
      if(edge<=0){roll=Math.min(roll,smooth(0,24,-edge));continue;}
      roll=0;
      const t=Math.min(1,edge/transition);
      degrees=blend(10,angle,.5-.5*Math.cos(Math.PI*t));
      break;
    }
    degrees+=roll*(2.6*Math.sin(d/31)-2*Math.cos(d/14));
    const dy=Math.sin(degrees*Math.PI/180),dx=line(r,i)-line(r,i-1);
    y[i]=y[i-1]-dy;
    z[i]=z[i-1]-Math.sqrt(1-dy*dy-dx*dx);
  }
  return {y,z};
}
function sample(values,d){
  const i=clamp(Math.floor(d),0,values.length-2);
  return blend(values[i],values[i+1],d-i);
}
export const slope=(r,d)=>sample(r.profile.y,d);
export const depth=(r,d)=>sample(r.profile.z,d);
export const descent=(r,d)=>(slope(r,d-1)-slope(r,d+1))*.5;
export function kicker(o,d,x){
  const f=(d-o.d+11)/11;
  return o.ramp&&f>0&&f<=1&&Math.abs(x-o.x)<o.w?o.ramp*f*f:0;
}
export function course(id){
  const r=routes[id],items=[];
  if(r.luge)return lugeCourse(r,id);
  const spacing=[51,72,82,76][id];
  for(let i=0,d=60;d<r.length-44;i++,d+=spacing){
    const sign=(i%2?-1:1)*(id===3&&i%8>=4?-1:1);
    if(id===3&&i%4===1){
      // Take the kicker on either side or thread the narrow centre gap.
      for(const side of [-1,1])items.push({d,x:side*4.9,w:2.7,ramp:side===(i%8===1?1:-1)?2.7:1.65});
    }else if((id===1&&i%2===0)||(id!==1&&id!==3&&i%6===4)){
      items.push({d,x:id===1?((i/2)%3-1)*2:sign*2,w:id===1?5:4,ramp:id===1?2.25:1.65});
    }else if(id===0||i%3===1){
      const gap=(id===0?4:3)*(id===1?(i%4===1?-1:1):sign);
      for(let x=-7;x<=7;x+=2)if(Math.abs(x-gap)>3)items.push({d,x,w:1.55});
    }else{
      for(const x of [-5,0,5])if(x!==sign*5)items.push({d,x,w:1.65});
    }
  }
  if(!profiles.has(id))profiles.set(id,profile(r));
  return {...r,id,items,profile:profiles.get(id)};
}
export function tubing(s,id){
  s.mode='tube';s.ttl=s.angle=s.tilt=s.hit=0;
  s.tube={r:course(id),d:0,x:0,v:0,speed:0,time:0,count:2.6,height:0,vy:0,air:false,lean:0,peak:0,helmet:false,
    hits:0,jumps:0,cool:0,flash:0,pressure:0,crash:false,done:false};
}
export function slide(s,input,dt=step){
  const t=s.tube,{r}=t;
  if(t.done)return;
  if(r.luge&&input.jump)t.helmet=!t.helmet;
  if(t.count>0){
    t.count-=dt;
    if(t.count<=0)note(s,'Go!','bell',.52);
    return;
  }
  t.cool-=dt;t.flash=Math.max(0,t.flash-dt);
  if(r.luge)race(s,input,dt);
  else tubeStep(s,input,dt);
  t.time+=dt;
  if(t.d>=r.length){
    t.time-=(t.d-r.length)/t.speed;t.d=r.length;
    t.done=true;t.record=!s.bests[r.id]||t.time<s.bests[r.id];
    if(t.record)s.bests[r.id]=t.time;
    note(s,t.record?'Personal best':'Finish','bell');
  }
}
function tubeStep(s,input,dt){
  const t=s.tube,{r}=t;
  const pace=t.speed/r.top;
  const grade=descent(r,t.d);
  // Leave time to pick a line between the big drops on Straight Lightning.
  const cruise=r.id===2?blend(.8,1,smooth(.22,.56,grade)):1;
  const target=r.top*(input.brake ? .38:cruise*(input.push?1:.93));
  // The cruising speed includes the ordinary 10-degree slope. Let gravity
  // build speed on the headwalls and carry it back into the runout.
  const gravity=9.81*(grade-Math.sin(Math.PI/18));
  const drag=input.brake ? .88:pace>1 ? .38:.56;
  t.speed=clamp(t.speed+dt*((target-t.speed)*drag+gravity),0,r.top*1.34);
  const old=t.d;
  t.d+=t.speed*dt;
  const bend=(line(r,t.d+4)+line(r,t.d-4)-2*line(r,t.d))/16;
  const steering=t.air?Math.max(11,t.speed*.33):31;
  t.v+=(input.x*steering-bend*t.speed*t.speed*.81-t.v*(t.air ? .72:2.67))*dt;
  t.x+=t.v*dt;
  if(Math.abs(t.x)>8.2){
    t.x=Math.sign(t.x)*8.19;t.v=-Math.sign(t.x)*3.5;
    t.speed*=.86;
  }
  if(t.air){
    t.vy-=13.4*dt;t.height+=t.vy*dt;
    if(t.height<=0){
      t.height=0;t.air=false;t.cool=.26;
      s.event++;s.sound='land';
    }
  }else{
    t.height=0;
    for(const o of r.items){
      if(o.d<old||o.d>t.d+11)continue;
      t.height=Math.max(t.height,kicker(o,t.d,t.x));
      if(o.d>t.d||Math.abs(t.x-o.x)>=o.w)continue;
      if(o.ramp){
        t.air=true;t.vy=5+pace*4;t.height=o.ramp;t.jumps++;
        t.speed=Math.min(r.top*1.34,t.speed+3);note(s,'Lift off!','jump',.7);
      }else if(!t.flash){
        t.hits++;t.speed*=.43;t.flash=.42;t.v=t.x>o.x?4:-4;
        note(s,'Bumped!','thud',.73);
      }
      break;
    }
    if(input.jump&&!t.air&&t.cool<=0&&t.height===0){
      t.air=true;t.vy=5.35;t.jumps++;s.event++;s.sound='jump';
    }
  }
}

// Floor plan in metres. Positive Z points toward the valley entrance.
// Each rectangle is walkable space, with a small overlap at open doors.
export const floorPlan=[
  [-5.65,5.74,-5.71,5.67], [3.55,5.44,-7,-5.4],[-4.5,5.74,-15.7,-6.4],
  [5.4,7,1.85,4.28],[6.42,9.16,-7.6,4.32],
  [1.35,9.16,-13.68,-7.1],[1.56,3.34,-17.4,-13.44],
  [1.56,12.63,-17.69,-15.88],[10.96,12.63,-24.84,-17.28],
  [7,12.63,-24.84,-23.1],[2.26,7.2,-26.66,-21.33]
];
const upstairs=[
  [-5.8,-3.62,-3.67,3.77],[-1.79,1.79,-6,-4.47],
  [.21,1.77,-2.15,-.79],[-2.3,-1,-3.2,-1.96],
  [2.21,4.46,.33,2.41],[1.42,2.4,.89,1.88],[4.3,5.22,.89,1.88],
  [.72,3.66,-13,-9.75],[-.84,.62,-14.47,-13.02],
  [3.58,4.84,-14.53,-13.07],[1.1,2.52,-9.38,-8.14],
];
const downstairs=[
  [4.03,6.54,-11.82,-9.62],[1,2.01,-12.2,-8.53],
  [7.17,9.35,-13.88,-12.98],[4,5.72,-22.46,-21.1],[2.1,7.31,-26.85,-25.27]
];
const inside=(a,x,z)=>x>=a[0]&&x<=a[1]&&z>=a[2]&&z<=a[3];
export function accessible(x,z,lower=false){
  return floorPlan.some((a,i)=>(i===4||(i>4)===lower)&&inside(a,x,z))
    &&!(lower?downstairs:upstairs).some(a=>inside(a,x,z));
}
export function elevation(x,z){
  if(x>=6&&z<1)return -3.6*clamp((1-z)/7,0,1);
  return z<-15.76?-3.6:0;
}
export function room(l){
  const {x,z}=l;
  if(l.lower&&z<-21&&x<7.6)return 'Cedar sauna';
  if(l.lower&&z<-14)return 'Lower hall';
  if(l.lower&&z<-7)return 'Gift shop';
  if(x>6)return 'Stairwell';
  if(z<-6)return 'Fireside terrace';
  if(x<-2.4)return 'Pine bar';
  return 'Great room';
}
export const seats={
  hearth:[.99,-1.48,-.29,'Sit by fire'],
  table:[1.96,1.38,Math.PI/2,'Sit at table'],
  patio:[1.84,-8.84,.15,'Sit by pit'],
  sauna:[4.25,-25.98,Math.PI,'Sit down']
};
export function enterLodge(s){
  s.mode='lodge';s.angle=s.tilt=s.ttl=s.hit=0;
  s.lodge={x:.1,z:4.74,lower:false,seat:'',drink:-1,food:-1,sips:0,bites:0,
    motion:0,elapsed:0,steam:0,heat:79,guest:0,wait:0,stage:0,walk:0,path:[]};
}
export function nearby(l){
  if(l.seat)return l.seat;
  if(l.lower)return l.z<-22.5&&l.x<7.25?'sauna':'';
  if(l.x<-2.08&&l.z<3.55&&l.z>-3.9)return 'bar';
  if(l.z<-6.9&&l.x<5.35)return 'patio';
  if(l.x<1.87&&l.x>-2.06&&l.z<.21)return 'hearth';
  if(l.x>1.08&&l.x<5.45&&l.z>-.43&&l.z<3.19)return 'table';
  return '';
}
export function sit(s,id){
  const l=s.lodge;
  if(l.seat){
    [l.x,l.z,s.angle]=l.standing;l.seat='';l.wait=l.guest=l.stage=0;
  }else{
    l.standing=[l.x,l.z,s.angle];
    [l.x,l.z,s.angle]=seats[id];l.seat=id;
  }
  s.tilt=l.seat==='hearth'?-.125:l.seat==='patio'?-.17:0;
  l.path=[];l.manualLook=false;s.ttl=0;
}
export function consume(s,food){
  const l=s.lodge;
  if(l.motion>0)return;
  if(!(food?l.bites:l.sips)){note(s,food?'Order food at the bar':'Order a drink at the bar');return;}
  l.motion=1.36;l.eating=food;
  if(food)l.bites--;else l.sips--;
  s.event++;s.sound=food?'bite':'sip';
}
export function splash(s){
  const l=s.lodge;
  if(l.seat!=='sauna'||l.steam>7)return;
  l.steam=9;l.heat=Math.min(107,l.heat+12);s.event++;s.sound='steam';
}
export function walk(s,input,dt=step){
  const l=s.lodge;
  l.elapsed+=dt;l.motion=Math.max(0,l.motion-dt);
  l.heat+=(79-l.heat)*dt*.029;l.steam=Math.max(0,l.steam-dt);
  if(l.seat==='sauna'){
    // Only uninterrupted seated simulation time counts. Pausing, background
    // tabs and an open menu all stop this clock.
    if(input.look||input.pitch)l.manualLook=true;
    l.wait+=dt;
    if(l.wait>=180-1e-7){
      l.guest=Math.max(0,l.wait-180);
      if(!l.manualLook&&!s.reduced){
        const target=l.stage?(l.guest<4?2.1:l.guest<10?1.61:Math.PI):l.guest<5?2.28:Math.PI;
        s.angle+=turn(target-s.angle)*dt*2.55;
      }
      if(!l.stage&&l.guest>=7){l.wait=l.guest=0;l.stage=1;}
    }
  }
  s.angle=turn(s.angle+input.look*dt*1.97);
  s.tilt=clamp(s.tilt+input.pitch*dt,-.97,1.04);
  if(l.seat)return;
  if(input.x||input.y||input.look)l.path=[];
  let dx=Math.cos(s.angle)*input.x+Math.sin(s.angle)*input.y;
  let dz=Math.sin(s.angle)*input.x-Math.cos(s.angle)*input.y;
  if(l.path.length){
    const [x,z,heading]=l.path[0];
    dx=x-l.x;dz=z-l.z;
    if(Math.hypot(dx,dz)<.078){
      l.path.shift();dx=dz=0;
      if(heading!==undefined)s.angle=heading;
    }else{
      s.angle=turn(s.angle+turn(Math.atan2(dx,-dz)-s.angle)*dt*6);
      const k=Math.hypot(dx,dz);dx/=k;dz/=k;
    }
  }
  const speed=dt*3.2/Math.max(1,Math.hypot(dx,dz));
  const tryStep=(x,z)=>{
    const lower=x>=6.42&&z<-7?true:x>=6.42&&z>-6?false:l.lower;
    if(!accessible(x,z,lower))return;
    // The terrace overlaps the shop in plan. The stairwell is the only
    // connection between the two storeys.
    l.lower=lower;
    l.walk+=Math.hypot(x-l.x,z-l.z);l.x=x;l.z=z;
  };
  tryStep(l.x+dx*speed,l.z);tryStep(l.x,l.z+dz*speed);
}
export function valleyTick(s,input){
  s.time+=step;s.ttl-=step;
  if(s.clock)s.hour=wrap(s.hour+step/100,24);
  if(s.mode==='tube')slide(s,input);
  else walk(s,input);
}

// Route a guided walk across the same floor as manual control. The two
// overlapping floors only meet on the stairs.
export const destinations=[
  ['Pine bar',-3.05,1,-Math.PI/2],['Armchair',0,-.4,0],['Dining table',1.25,1.3,Math.PI/2],
  ['Terrace',2,-7.96,0],['Gift shop',7.75,-9,-Math.PI/2]
];
export function guideTo(l,index){
  const [,x,z,h]=destinations[index],lower=index===4;
  const queue=[[l.x,l.z,l.lower,null]],seen=new Set();
  for(let i=0;i<queue.length;i++){
    const p=queue[i],[a,b,down]=p;
    if(lower===down&&Math.hypot(a-x,b-z)<.32){
      const path=[[x,z,h]];
      for(let node=p;node[3];node=node[3])path.unshift([node[0],node[1]]);
      l.path=path;
      return;
    }
    for(const [u,v] of [[0,-.25],[.25,0],[0,.25],[-.25,0]]){
      const X=a+u,Z=b+v,next=X>=6.42&&Z<-7?true:X>=6.42&&Z>-6?false:down;
      const key=Math.round(X*4)*500+Math.round(Z*4)+(next?50000:0);
      if(!seen.has(key)&&accessible(X,Z,next)){
        seen.add(key);queue.push([X,Z,next,p]);
      }
    }
  }
}
