import {sample,cycle} from './conditions.js';
import {animate,endAir} from './freestyle.js';
import {smooth,wallPoint,trails,route,locate,height,ground,treesNear,direction,turn,clamp,wrap,cable,faceOf,foot,top,PI,sights,sector,clearing} from './mountain.js';
export const step=1/60;
const {sin,cos,abs}=Math;
export function session(){
  return {snow:{},time:0,hour:8.1,clock:true,board:false,first:false,mode:'still',angle:0,tilt:0,
    explored:Array(24).fill(0),tracks:[],spots:[],species:[],meters:0,vertical:0,airtime:0,
    notice:'',ttl:0,hit:0,event:0,trail:0,fall:0,stopTime:0};
}
export function note(s,msg,event='soft',t=2.4){
  s.notice=msg;s.ttl=t;s.event++;s.sound=event;
}
export function arrive(s,id,r=top){
  endAir(s);s.reentry=0;
  const tr=trails[id],p=route(tr,r,r>200?clearing(tr,r):0);
  Object.assign(s,p,{y:ground(p),loc:locate(p.x,p.z),trail:id,mode:'still',speed:0,yaw:direction(tr,r),angle:0,tilt:0,
    steer:0,skid:0,air:0,vy:0,roll:0,pitch:0,hit:0,stopTime:0,cool:0,ttl:0,trace:null,face:tr.face,ride:0});
  sample(cycle(s.hour),s.loc,s.snow);
}
export function chair(s,face=s.face){
  endAir(s);s.reentry=0;
  s.face=face;s.mode='lift';s.skid=0;s.ride=0;s.air=0;s.speed=0;s.hit=0;
  s.angle=0;s.tilt=0;s.yaw=face*sector+PI;s.roll=s.pitch=0;
  ride(s,0);
  note(s,'On the chair','bell');
}
function ride(s,dt){
  s.ride=Math.min(1,s.ride+dt/116);
  const r=1560-1480*s.ride;
  const p=cable(s.face,r);
  s.x=p.x;s.z=p.z;s.y=p.y-3.2;s.loc=locate(p.x,p.z);
  if(s.ride>=1){
    const id=trails[s.trail].face===s.face?s.trail:s.face*4;
    arrive(s,id);s.mode='summit';
    note(s,'Summit','bell');
  }
}
export function skip(s){if(s.mode==='lift')ride(s,117)}
export function knock(s){
  const tr=s.loc.tr;
  s.mode='hit';s.skid=0;s.hit=1.3;s.speed=0;s.fall++;
  endAir(s);s.y=ground(s);s.trail=tr.id;
  note(s,'Caught a tree · Catch your breath','thud',1.3);
}
export function stop(s){
  endAir(s);s.reentry=0;
  s.mode='still';s.speed=0;s.steer=0;s.skid=0;s.air=0;s.vy=0;s.stopTime=0;s.y=ground(s);
}
export function go(s){
  if(s.mode==='still'){
    s.mode='ski';s.speed=3.3;s.angle=0;s.tilt=0;s.ttl=0;
    s.yaw=direction(s.loc.tr,s.loc.r);
  }
}
export function coverage(s,id){
  return s.explored[id].toString(2).replaceAll('0','').length;
}
export function saveTrail(s){
  const {r,side,tr,w}=s.loc;
  if(!s.trace||Math.hypot(s.x-s.trace[0],s.z-s.trace[1])>8){
    const point=[Math.round(s.x),Math.round(s.z)];
    if(!s.trace)point.push(1);
    s.trace=point;s.tracks.push(point);
    if(s.tracks.length>14000)s.tracks.splice(0,1000);
  }
  if(abs(side)>w+1)return;
  if(tr.id!==s.trail){
    s.trail=tr.id;note(s,tr.name);
  }
  const seg=clamp(Math.floor((r-top)/60),0,23);
  s.explored[tr.id]|=1<<seg;
}
// Resolve motion down the pipe separately from the turn up its wall.
// The transition redirects transverse speed upward. The flight follows
// the local pipe axis and loses only a little lateral distance before contact.
function launch(s,jump){
  const {r,side,tr}=s.loc;
  const sign=Math.sign(side),angle=turn(s.yaw-direction(tr,r));
  const across=Math.max(0,sign*sin(angle)*s.speed);
  const duration=clamp(.86+.076*across+(jump ? .32:0),1.16,2.18);
  const advance=s.speed*clamp(cos(angle),.46,.92)*duration;
  const landing=side-sign*clamp(abs(side)*.15,.65,1.8);
  const p=wallPoint(tr,r+advance,landing);
  s.flight={tr,r,side,angle,duration,advance,landing,y:s.y,drop:ground(p)-s.y};
}
function flyWall(s,t){
  const f=s.flight,u=clamp(t/f.duration,0,1);
  const r=f.r+u*f.advance;
  const side=f.side+(f.landing-f.side)*u*u;
  const p=wallPoint(f.tr,r,side);
  s.meters+=Math.hypot(p.x-s.x,p.z-s.z);
  s.x=p.x;s.z=p.z;
  const k=6.4*f.duration*f.duration;
  s.y=f.y+u*(f.drop+k*(1-u));
  s.vy=(f.drop+k*(1-2*u))/f.duration;
  const curve=u*u*(3-2*u);
  s.yaw=direction(f.tr,r)+f.angle*(1-curve)-Math.sign(side)*.79*curve;
}
function land(s,snow){
  s.airtime=Math.max(s.airtime,s.air);
  if(s.chain.length)note(s,s.chain.join(' + '),'bell',2);
  else if(s.air>.62)note(s,s.air.toFixed(1)+' s in the air','land',1.4);
  if(s.flight){
    // Recover downhill momentum through the transition, with a little
    // energy lost to the landing. This lets successive walls link up.
    s.speed=Math.min(s.board?33:36,Math.sqrt(s.speed**2+16*Math.max(0,-s.flight.drop)));
    s.reentry=Math.sign(s.flight.side);
    s.steer=0;
  }
  endAir(s);s.cool=.36;s.y=snow;
}

export function update(s,input,dt=step){
  s.time+=dt;s.ttl-=dt;
  if(s.clock)s.hour=wrap(s.hour+dt/100,24);
  s.angle=turn(s.angle+(input.look||0)*dt*1.7);
  s.tilt=clamp(s.tilt+(input.pitch||0)*dt,-1.08,1.12);
  if(s.mode==='lift'){ride(s,dt);return;}
  const {powder,soft,ice}=sample(cycle(s.hour),s.loc,s.snow);
  if(s.mode==='hit'){
    s.hit=Math.max(0,s.hit-dt);
    if(!s.hit){
      arrive(s,s.trail,Math.max(top,s.loc.r-6));
      note(s,'Back on the trail');
    }
    return;
  }
  if(s.mode!=='ski'){
    s.stopTime+=dt;
    if(s.mode==='still'&&input.push)go(s);
    return;
  }
  const {r,tr,side,w,h}=s.loc;
  const onTrail=abs(side)<w+3;
  const pipe=tr.kind==='Halfpipe'&&r>170&&r<1300&&onTrail;
  if(!pipe||side*s.reentry<3.2)s.reentry=0;
  const steering=input.x||0;
  s.steer+=(steering-s.steer)*dt*(s.board?5.4:7.4);
  const bumps=onTrail&&tr.kind==='Moguls';
  const assist=pipe||tr.grade<2?1:Math.max(.32,1.1-.2*tr.grade);
  const guide=onTrail?turn(direction(tr,r)-h)*assist:0;
  // Set an edge to traverse. Releasing the edge points down the local fall line.
  let aim=guide+s.steer*(s.board?1.27:1.17);
  if(s.reentry)aim=guide-s.reentry*clamp(.48-s.steer*s.reentry*.44,.42,1.1);
  if(!steering&&onTrail&&!pipe&&tr.grade<2)aim-=clamp(side*.027,-.24,.24);
  let yaw=turn(s.yaw-h);
  const wall=pipe?clamp((abs(side)-3)/8,0,1):0;
  if(!s.air){
    // The edges rotate first. The velocity vector catches up as they bite.
    // The halfpipe walls redirect momentum through the transition themselves.
    const pace=smooth(9,36,s.speed);
    const braking=input.brake?1.45:1;
    const edge=(s.board?2.85:3.35)*braking;
    if(pipe){
      yaw+=clamp(turn(aim-yaw)*edge,-2.35,2.35)*dt;
      s.skid=0;
    }else{
      const bite=1+.44*powder+.09*soft;
      const angle=yaw+s.skid;
      const swivel=clamp(turn(aim-angle)*edge,-2.35,2.35)*bite;
      const ski=clamp(angle+swivel*dt,-1.37,1.37);
      const lag=(.024+.13*pace+ice*(.19+.24*pace))/(bite*braking);
      const limit=2.55*bite*(1-.41*pace)*(1-.57*ice)*braking;
      yaw+=clamp((ski-yaw)*(1-Math.exp(-dt/lag)),-limit*dt,limit*dt);
      s.skid=clamp(ski-yaw,-.76,.76);
    }
    if(wall>0)yaw-=Math.sign(side)*wall*dt*1.55;
  }else if(!s.flight)yaw+=steering*dt*.37;
  s.yaw=h+clamp(yaw,-1.37,1.37);
  const dx=sin(s.yaw),dz=-cos(s.yaw);
  const floor=height(s.x,s.z,s.loc);
  const rise=(height(s.x+dx*1.6,s.z+dz*1.6)-floor)/1.6;
  const cross=(height(s.x+dz*.7,s.z-dx*.7)-height(s.x-dz*.7,s.z+dx*.7))/1.4;
  s.cool-=dt;
  if(s.air)s.air+=dt;
  else{
    const steep=clamp(-rise,-.7,.85);
    const drag=((input.push ? .0034:.0095)+(s.board ? .00075:0))*(1+.87*powder+.34*soft-.61*ice)+(onTrail?0:.006);
    const resistance=bumps?Math.min(1.5,abs(rise+.33)*s.speed*.22):0;
    const speedup=steep*9.81+.36+(input.push?1.38:0)-drag*s.speed*s.speed-abs(s.steer)*(.61+.42*powder-.39*ice)-resistance;
    if(bumps)s.yaw+=cross*dt*1.75;
    const brake=14+3.5*powder-6.2*ice;
    s.speed=clamp(s.speed+dt*(input.brake?-brake:speedup),input.brake?0:3.15,(s.board?33:36)+(pipe?0:5));
    if((input.brake&&s.speed<.6)||input.stop){stop(s);return;}
    const ramp=tr.jumps.find(j=>r>j.r-1.25&&r<j.r+.2&&abs(side-j.offset)<4.5);
    const ridingUp=pipe&&!s.reentry&&side*sin(turn(s.yaw-direction(tr,r)))>0;
    const lip=ridingUp&&((abs(side)>=10.85&&s.speed>8)||(input.jump&&s.cool<=0&&abs(side)>4));
    if(ridingUp&&!lip&&abs(side)>9.6&&s.speed<=8){
      // A slow rider runs out of momentum and banks back into the trough.
      s.reentry=Math.sign(side);s.steer=0;
      s.yaw=direction(tr,r);
    }
    const bump=bumps&&rise<-.78&&s.speed>20;
    if(lip||s.cool<=0&&(input.jump||(ramp&&s.speed>8)||bump)){
      if(lip)launch(s,input.jump);
      else s.vy=(input.jump?5.65:0)+(ramp?Math.min(6,ramp.height*1.4):bump?1.15:clamp(rise*s.speed,-4,3));
      s.skid=0;s.air=dt;s.event++;s.sound='jump';
    }
  }
  if(s.flight)flyWall(s,s.air);
  else{
    const dist=s.speed*dt/Math.sqrt(1+(s.air?0:clamp(rise,-.8,.8)**2));
    s.x+=dx*dist;s.z+=dz*dist;s.meters+=dist;
  }
  s.loc=locate(s.x,s.z);
  const snow=height(s.x,s.z,s.loc);
  s.vertical+=Math.max(0,floor-snow);
  if(s.air){
    if(!s.flight){s.vy-=12.8*dt;s.y+=s.vy*dt;}
    animate(s,dt,s.y-snow);
    if(s.y<=snow||s.flight&&s.air>=s.flight.duration)land(s,snow);
  }else s.y=snow;
  s.pitch+=((s.air?clamp(s.vy*.035,-.42,.4):Math.atan(rise))-s.pitch)*dt*11;
  s.roll+=((s.air?0:clamp(-cross*.52-s.steer*.28,-.85,.85))-s.roll)*dt*8;
  s.face=faceOf(s.loc.h);
  saveTrail(s);
  treesNear(s.x,s.z,1.35,t=>{
    if(s.mode==='ski'&&s.y<t.y+t.tall&&Math.hypot(t.x-s.x,t.z-s.z)<.63+t.tall*.025)knock(s);
  });
  for(const p of sights)if(!s.spots.includes(p.id)&&Math.hypot(p.x-s.x,p.z-s.z)<70){
    s.spots.push(p.id);note(s,p.name,'bell',3.2);
  }
  if(s.loc.r>=foot){
    stop(s);s.mode='base';s.angle=0;s.tilt=0;s.yaw=s.face*sector;
    note(s,'Valley station','bell');
  }
}
