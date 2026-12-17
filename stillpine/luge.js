import {clamp,blend,smooth} from './mountain.js';
import {note} from './ride.js';

// Each row is a straight, a bend length (metres) and a signed change in
// heading (degrees). Short easing sections join the arcs to the straights.
const glacier=[
  [125,96,56],[24,128,-117],[34,147,129],[16,106,-74],
  [57,105,-65],[12,147,144],[17,120,-93],[38,91,-49],
  [12,135,127],[26,97,-56],[45,88,62],[15,122,-111],[14,108,64]
];
const viper=[
  [138,87,-68],[10,119,143],[16,105,-127],[14,93,81],
  [37,88,68],[8,132,-174],[51,128,169],[6,95,-112],
  [9,89,100],[9,119,-151],[12,76,64],[32,124,160],
  [52,131,-171],[18,106,104],[8,107,-120],[11,86,77],[12,91,-76]
];
function run(name,description,color,plan,top){
  const bends=[];
  let d=0;
  for(const [straight,length,angle] of plan){
    d+=straight;
    const ease=Math.min(26,length*.24);
    bends.push({start:d,end:d+length,ease,rate:angle*Math.PI/180/(length-ease)});
    d+=length;
  }
  return {luge:true,name,description,color,bends,top,length:d+115};
}
export const lugeRuns=[
  run('Glacier Express','Sweeping banks',0x0375bb,glacier,44),
  run('Viper Ridge','Expert hairpins',0xe12e39,viper,49)
];

const cache=new Map();
export function lugeCourse(route,id){
  if(cache.has(id))return cache.get(id);
  const path=[];
  let x=0,y=0,z=0,yaw=0,index=0;
  for(let d=0;d<=route.length+95;d++){
    while(index<route.bends.length&&d>=route.bends[index].end)index++;
    const b=route.bends[index];
    const curve=b?b.rate*smooth(0,b.ease,Math.min(d-b.start,b.end-d)):0;
    const grade=(route.top>45 ? .144:.12)+.24*(1-smooth(54,218,d))+.04*Math.sin(d/81);
    const design=route.top*(.71+.18*smooth(100,480,d));
    const bank=Math.atan(curve*design*design/9.81)*(route.top>45 ? .73:.8);
    path.push({x,y,z,yaw,curve,bank,grade,turn:index+1});
    const advance=Math.sqrt(1-grade*grade);
    yaw+=curve/2;
    x+=Math.sin(yaw)*advance;z-=Math.cos(yaw)*advance;y-=grade;
    yaw+=curve/2;
  }
  const r={...route,id,path};
  cache.set(id,r);
  return r;
}
export function frame(r,d){
  const i=clamp(Math.floor(d),0,r.path.length-2),f=d-i;
  const a=r.path[i],b=r.path[i+1];
  return {x:blend(a.x,b.x,f),y:blend(a.y,b.y,f),z:blend(a.z,b.z,f),
    yaw:blend(a.yaw,b.yaw,f),bank:blend(a.bank,b.bank,f),
    curve:blend(a.curve,b.curve,f),grade:blend(a.grade,b.grade,f),turn:a.turn};
}
export const rim=3.25;
const arc=bank=>(1.42-Math.abs(bank))/rim;
export const tilt=(bank,x)=>arc(bank)*x-bank;
// Signed distance along a circular ice cross-section. Integrating the
// changing tangent keeps the runners seated on steep outer walls.
export function surface(f,x){
  const angle=tilt(f.bank,x),k=arc(f.bank);
  const side=(Math.sin(angle)+Math.sin(f.bank))/k;
  const rise=(Math.cos(f.bank)-Math.cos(angle))/k;
  return {x:f.x+side*Math.cos(f.yaw),y:f.y+rise,z:f.z+side*Math.sin(f.yaw),angle};
}
export function race(s,input,dt){
  const t=s.tube,{r}=t;
  const f=frame(r,t.d),bank=tilt(f.bank,t.x);
  const lateral=t.speed*t.speed*f.curve;
  // The bank supports the runners, but the sled still wants to travel
  // straight. Steering the runners into the curve counters that skid.
  const bend=smooth(0,.012,Math.abs(f.curve));
  const load=Math.min(50,Math.abs(lateral));
  const skid=Math.sign(f.curve)*bend*(5+.14*load);
  const drift=(-lateral*Math.cos(bank)-9.81*Math.sin(bank))*(1-.65*bend)-skid;
  // The inside runner unloads low on the bank. This gives held keys
  // room to carve without snapping across to the opposite wall.
  const inside=smooth(.75,2.7,Math.sign(f.curve)*t.x);
  const grip=(10+bend*(.24*load-1))*(1-.38*bend*inside);
  t.lean+=((input.x||0)-t.lean)*Math.min(1,dt*8);
  t.v+=dt*(drift+grip*t.lean-2.9*t.v);
  t.x+=dt*t.v;
  const limit=rim-.38;
  if(Math.abs(t.x)>limit){
    t.x=Math.sign(t.x)*limit;
    if(!t.flash){
      t.hits++;t.speed*=.86;
      note(s,'Wall scrape','thud',.5);
    }
    t.flash=.5;
    t.v=0;
    // A brush costs speed. Only time pinned against the rail counts
    // toward a wipeout, so a last-second correction can save the run.
    t.pressure+=dt;
    if(t.pressure>=.75){
      t.crash=t.done=true;
      t.speed=0;
      note(s,'Wipeout','thud');
      return;
    }
  }else t.pressure=Math.max(0,t.pressure-2*dt);
  const drag=(input.push ? .00049:.00074)*t.speed*t.speed;
  const resistance=.12+.08*Math.abs(t.v)+.23*t.lean*t.lean+.035*t.x*t.x;
  const launch=t.d<30?4*(1-t.d/30):0;
  const accel=launch+9.81*f.grade-drag-resistance-(input.brake?11:0);
  t.speed=clamp(t.speed+dt*accel,Math.min(7,t.time*4),r.top);
  t.peak=Math.max(t.peak,t.speed);
  t.d+=dt*t.speed;
}
