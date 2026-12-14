import {soaringCourse,soar} from './soaring.js';

export const events = ['Single engine','Hang glider','Skydiving','Drone safari','Jetpack'];
export const places = ['Mirror Valley','Copper Falls','Tempest Gorge'];
export const weather = ['Clear skies','Crosswinds','Rain & gusts'];
export const clamp = (v,a,b)=>Math.min(b,Math.max(a,v));
export const mix = (a,b,t)=>a+(b-a)*t;
export const ease = t=>t*t*(3-2*t);
export const pass = [450,580,710];
export const flareLimit = 2.45;
export const quota = c=>[3,5,7][c.r]+(c.plane?1:0);
export const range = (n)=>Array.from({length:n},(_,i)=>i);
const {sin, cos, PI, abs, hypot} = Math;

export function course(mode,r) {
  if(mode===1)return soaringCourse(r);
  const plane=mode===0, dive=mode===2, drone=mode===3, jet=mode===4;
  const n=5+r*2+(plane?2:0), start=plane?240:100, step=plane?166:106;
  const end=dive?420:drone?1250:start+step*(n-1)+(plane?265:145);
  const height=dive?590:drone?48:0;
  const radius=[26,21,17][r]*(jet?.78:dive?.94:1);
  const limit=drone?[78,69,60][r]:jet?[48,56,64][r]:plane?Infinity:62;
  const width=plane?[25,20,16][r]:[36,29,22][r];
  const xs=[
    [0,0,32,9,-24,-24],
    [0,-36,28,68,6,-56,-14,0],
    [0,65,-21,-84,8,80,-14,-68,25,48]
  ][r].map(x=>jet?-x*.84:x);
  if(plane){
    const turns=[[22,57,38],[-49,25,4],[75,-17,-39]][r];
    xs.splice(n-2,1,...turns);
  }
  // A continuous slalom allows time to turn rather than strafe in freefall.
  if(dive)xs.splice(0,xs.length,...[
    [0,5,17,22,13,-12],
    [0,-9,-18,-9,8,18,12,-10],
    [0,11,19,13,-1,-16,-22,-13,3,26]
  ][r]);
  const finish=xs[n];
  function center(d) {
    if(drone) return (26+r*12)*sin(d*.009)+18*sin(d*.015);
    let u=dive?(d-38)/(215/(n-1)):(d-start)/step;
    u=clamp(u,0,n-.0001);
    const i=Math.floor(u);
    return mix(xs[i],xs[i+1],ease(u-i));
  }
  const gates=range(n).map(i=>{
    const d=dive?38+215*i/(n-1):start+i*step;
    const y=plane?[[42,66,78,54,42,65,39],
      [42,66,78,54,42,72,55,84,40],
      [42,66,78,54,42,72,55,66,48,86,40]][r][i]:
      dive?height-d/.55:
      [31,67,44,70,36,54,78,38,52][i];
    return {x:xs[i],y,d};
  });
  const wall=[222,106,58][r]*(dive?.85:1);
  // A carved river channel with a flat apron around takeoff and landing.
  function floor(x,d){
    const u=x-center(d), w=abs(u);
    const apron=drone?1:Math.min(clamp((d-(plane?112:0))/90,0,1),clamp((end-d-84)/94,0,1));
    const river=drone?0:sin(.012*d)*15;
    const bed=clamp((abs(u-river)-(drone?24:12))/(drone?16:10),0,1);
    let ground=apron*(-5+bed*(9+4*sin(x*.04)*cos(d*.04)));
    const edge=wall+(drone?-16:0)+sin(.031*d+Math.sign(u))*9;
    const hill=clamp((w-edge)/(r===2?29:125),0,1);
    const mass=(80+34*sin(d*.014+u*.009)+23*cos(d*.031-u*.021)+r*30);
    const horizon=clamp((end+700-d)/420,0,1);
    if(d>end+105)ground+=clamp((d-end-105)/230,0,1)*(65+43*sin(x*.018+d*.01)+8*sin(d*.09+x*.04));
    const terrain=ground+horizon*(hill*(mass+sin(x*.14+d*.12)*7)+Math.max(0,w-edge-95)*.23);
    if(!plane)return terrain;
    // Let the valley taper into open water beyond the airfields and ridgelines.
    const coast=Math.min(830-w,d+390,end+800-d)+22*sin(x*.023+d*.017);
    return mix(-6,terrain,ease(clamp(coast/225,0,1)));
  }
  return {mode,thermals:[],r,plane,dive,drone,jet,n,limit,width,end,height,radius,gates,center,finish,wall,floor};
}

export function launch(c){
  return {x:0,y:c.height,d:0,forward:c.dive||c.glide?19:0,vx:0,vy:0,speed:c.plane?0:19,bank:0,t:0,wind:0,
    heading:0,lean:0,flare:0,stall:false,flaring:false,collected:c.glide||c.plane?Array(c.n).fill(false):null,ringPoints:0,landing:0,hits:0,perfect:0,next:0,air:!c.plane,chute:false,notice:'',until:0,route:[0,0,0],yaw:0,pitch:-.12,zoom:1,manual:false,drift:0,trim:0};
}
export function say(s,msg,life=1.45){s.notice=msg;s.until=s.t+life}
export function deploy(s){
  if(s.chute)return;
  s.chute=true;s.opened=s.y;
  say(s,s.y>165?'Early canopy · steer for the pad':s.y<62?'Low opening!':'Clean opening');
}
export function path(c,s,d){
  const v=[0,...s.route,0], u=clamp(d/c.end*4,0,3.9999), i=Math.floor(u);
  return c.center(d)+mix(v[i],v[i+1],ease(u-i));
}
// The plane can cross the fixed hoops from either direction, in any order.
function planeRings(c,s,x,y,d){
  if(s.d===d)return;
  for(const [i,g] of c.gates.entries()){
    if(s.collected[i])continue;
    const t=(g.d-d)/(s.d-d);
    if(t<0||t>1)continue;
    const err=hypot(mix(x,s.x,t)-g.x,mix(y,s.y,t)-g.y);
    if(err>c.radius)continue;
    s.collected[i]=true;
    s.hits++;
    if(err<=c.radius*.45)s.perfect++;
  }
}
// Stick input is positive forward. Positive pitch is nose up.
export function advance(c,s,input,dt){
  if(s.result)return;
  const {plane,glide,dive,drone,jet,r}=c;
  const {x,power,brake}=input;
  const up=(plane||glide)?-input.up:input.up;
  s.t+=dt;
  const approach=(key,value,gain)=>s[key]=mix(s[key],value,1-Math.exp(-dt*gain));
  s.wind=r*(2.5*sin(s.t*.8)+1.6*cos(s.t*1.41)+r*.9*sin(s.t*2.35));
  if(drone){
    s.speed=c.end/c.limit*(brake?.5:1);
    s.d+=dt*s.speed;
    const route=path(c,s,s.d),centerX=c.center(s.d);
    if(s.manual){
      s.drift=clamp(s.drift+x*dt*17,-32,32);
      s.trim=clamp(s.trim+up*dt*16,-32,45);
    }else{
      s.yaw=clamp(s.yaw+x*dt*1.32/s.zoom,-1.53,1.53);
      s.pitch=clamp(s.pitch+up*dt*.94/s.zoom,-1.28,.62);
    }
    s.x=clamp(route+s.drift+s.wind*.6,centerX-22,centerX+22);
    s.y=Math.max(10,47+11*sin(s.d*.011)+r*6*cos(s.t*.8)+s.trim);
    if(s.t>=c.limit||s.d>=c.end)s.result='review';
    return;
  }
  if(glide||(dive&&s.chute)){
    // Bleed off airspeed during a flare. A short release can't reset a stall.
    s.flare=clamp(s.flare+dt*(power?1:-1.65),0,flareLimit);
    if(s.flare>=flareLimit)s.stall=true;
    if(s.flare<.65)s.stall=false;
    s.flaring=power&&!s.stall;
  }
  if(glide)return soar(c,s,x,up,dt,approach,pass[r]);
  if(s.t>c.limit){s.result='Time expired';return}
  const remain=c.end-s.d;
  if(dive){
    approach('bank',x,6);
    s.heading+=dt*s.bank*(s.chute?1.38:1.9);
    if(s.chute){
      approach('speed',s.stall?1:s.flaring?2.2:8+up*6,3);
      approach('vy',s.stall?-18:s.flaring?(s.flare<.72?2.3:-1.65):-6.3,s.flaring?6:2.4);
    }else{
      // A short forward lean builds tracking speed. Holding it folds into a dive.
      s.lean+=clamp(up-s.lean,-dt*1.8,dt*(up>0?.64:1.8));
      const tuck=ease(clamp((s.lean-.58)/.42,0,1));
      const track=19.25+s.lean*(s.lean>0?32:16);
      approach('speed',track*(1-tuck),4);
      approach('vy',-35-7*s.lean-46*tuck,4);
      if(s.y<30){s.result='Canopy not deployed';return}
    }
    approach('vx',sin(s.heading)*s.speed,5);
    approach('forward',cos(s.heading)*s.speed,5);
  }else if(plane){
    approach('speed',brake?20:power?46:32, s.air?1.05:.65);
    if(!s.air && s.speed>=23 && (up>0||power)){
      s.air=true;s.vy=8;s.liftUntil=s.t+4.2;
    }
    if(!s.air && s.d>148){s.result='Runway overrun';return}
    // Rolling out stops the turn and keeps the new heading.
    approach('bank',s.air?x:0,4.8);
    s.heading+=dt*s.bank*clamp(25/s.speed,.54,1);
    s.vx=sin(s.heading)*s.speed;
    s.forward=cos(s.heading)*s.speed;
    if(up!==0)s.liftUntil=0;
    const climb=s.t<s.liftUntil?7:up*15;
    approach('vy',s.air?climb-(s.speed<21?3:0):0,3.1);
    // Soften an intentional touchdown without steering or pulling down a flyover.
    if(s.air&&s.y<6&&s.vy<0&&up<=0&&abs(remain)<96&&abs(s.x-c.finish)<c.width){
      approach('vy',-3,14);
    }
  }else{
    approach('speed',brake?5:power?36:17,2.5);
    approach('vy',s.d<59&&s.y<30&&up===0?12:up*21-(up===0?1:0),3.6);
    const assist=clamp((s.d-c.gates.at(-1).d)/55,0,1);
    if(assist>0&&(r<2||s.y<10)){
      const glideSlope=-(s.y+1.4)*s.speed/Math.max(11,remain-6);
      approach('vy',clamp(glideSlope,-13,-3.6),assist*(r===0?19:10)*(up===0?1:.06));
    }
    approach('bank',x,5);
    approach('vx',s.bank*32,6);
  }
  const oldX=s.x,oldY=s.y,oldD=s.d;
  s.d+=dt*(jet?s.speed:s.forward);
  s.x+=dt*(s.vx+(s.air?s.wind:0));
  s.y=clamp(s.y+dt*s.vy,-1,plane?500:c.height+205);
  const g=c.gates[s.next];
  if(plane)planeRings(c,s,oldX,oldY,oldD);
  else if(g && (dive?s.y<=g.y:s.d>=g.d)){
    const err=hypot(s.x-g.x,dive?s.d-g.d:s.y-g.y);
    s.next++;
    if(err<=c.radius){
      s.hits++;
      if(err<=c.radius*.45)s.perfect++;
      say(s,err<=c.radius*.45?'Bullseye':'Ring cleared',1);
    }else say(s,'Missed ring',1);
  }
  if(!s.air)return;
  const dist=hypot(s.x-c.finish,s.d-c.end);
  const ground=c.floor(s.x,s.d);
  if(s.y<=Math.max(0,ground)){
    const offset=plane?abs(s.x-c.finish):dist;
    if(offset>c.width||(plane&&abs(c.end-s.d)>84))s.result=ground>12?'Terrain strike':'Off the landing zone';
    else if(s.stall||-s.vy>[17,13,10][r] || (plane&&s.speed>40))s.result='Hard landing';
    else{
      const accuracy=1-offset/c.width;
      s.landing=Math.round(140+115*accuracy+45*clamp(1-abs(s.vy)/10,0,1));
      const rings=(s.hits*510+s.perfect*90)/c.n;
      const control=clamp(1-abs(s.vx)/24,0,1);
      if(dive){
        s.timePoints=Math.round(180*clamp((44-s.t)/22,0,1));
        s.points=Math.round(rings*520/600+s.landing+s.timePoints);
      }else{
        const bonus=jet?clamp((c.limit-s.t)/10,0,1):control;
        s.points=Math.round(rings+s.landing+bonus*100);
      }
      s.result=s.hits>=quota(c)&&s.points>=pass[r]?'Qualified':'Below qualifying mark';
    }
  }else if(!plane&&s.d>c.end+c.width)s.result='Overshot landing zone';
}
