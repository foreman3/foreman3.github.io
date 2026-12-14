import { CatmullRomCurve3, Vector3 } from './vendor/three.module.min.js';

export const fleet = [
  {name:'Mako', number:7, color:'#ff4821', trim:'#ffcd32', speed:31, grip:1.06, jet:3.6, lift:1, note:'Balanced • quick recovery'},
  {name:'Kestrel', number:21, color:'#01c2bc', trim:'#ddff31', speed:30, grip:1.3, jet:3.9, lift:1.2, note:'Agile • high jumps'},
  {name:'Vortex', number:44, color:'#6242ff', trim:'#ff54af', speed:32.7, grip:.89, jet:2.8, lift:.94, note:'High speed • heavy hull'},
  {name:'Blitz', number:88, color:'#ffbe00', trim:'#00a1ff', speed:30.6, grip:1, jet:5, lift:1.04, note:'Endurance • long turbo'}
];
export const tracks = [
  // Control points are in map space. Each circuit is rescaled to its advertised lap distance.
  // Pace is in m/s. Chase is the distance in metres over which pursuit builds to full power (0 disables it).
  ['Palm Key','atoll','Calm',.26,1260,19,3,26,0,[[0,0],[0,-165],[48,-254],[180,-275],[301,-213],[320,-98],[275,-5],[256,110],[172,162],[44,130]]],
  ['Solar Marina','metro','Light chop',.46,1280,18,3,28.85,44,[[0,0],[0,-163],[51,-247],[171,-235],[264,-280],[354,-232],[371,-130],[256,-53],[251,67],[159,141],[38,109]]],
  ['Reef Runner','atoll','Rolling',.78,1310,18,3,30.25,37,[[0,0],[0,-155],[79,-245],[211,-221],[301,-269],[376,-182],[300,-80],[359,21],[270,125],[169,77],[61,121]]],
  ['Cape Surge','squall','Rough',1.12,1350,17,2,32.15,30,[[0,0],[0,-163],[70,-234],[164,-149],[239,-241],[343,-252],[392,-123],[316,-24],[292,91],[183,132],[91,64],[20,88]]],
  ['Glass Harbor','metro','Cross chop',.9,1380,16,1,32.95,29,[[0,0],[0,-188],[83,-270],[175,-212],[128,-90],[207,-48],[286,-164],[381,-132],[401,3],[304,103],[195,74],[82,151],[9,105]]],
  ['Caldera Run','atoll','Heavy swell',1.36,1430,16,1,33.3,28,[[0,0],[0,-151],[91,-277],[179,-222],[268,-309],[365,-279],[372,-173],[236,-98],[355,3],[300,104],[196,57],[115,152],[23,103]]],
  ['Tempest Strait','squall','Gale',1.68,1490,15,1,33.6,26,[[0,0],[0,-188],[80,-273],[170,-194],[252,-289],[361,-246],[329,-130],[422,-54],[376,57],[265,37],[224,-51],[148,-17],[150,99],[45,143]]]
].map(([name,sky,sea,chop,length,width,goal,pace,chase,points],index)=>({name,sky,sea,chop,length,width,goal,pace,chase,points,index}));

export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const wrap=(x,len)=>((x%len)+len)%len;
export const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const maxSpeed=40;
export const step=1/60;
const {sin,cos,abs}=Math;

// Directional swells shared with the ocean vertex shader, in metres and seconds.
export const waves=[[.079,.183,1.66,.57],[-.257,.068,1.92,.32],[.192,-.35,2.3,.19],[.61,.29,2.88,.09]];
export function surface(x,z,t,chop){
  let y=0;
  for(const [kx,kz,w,a] of waves) y+=a*sin(kx*x+kz*z-w*t);
  return chop*y;
}

export function course(index){
  const data=tracks[index], L=data.length;
  const path=new CatmullRomCurve3(data.points.map(([x,z])=>new Vector3(x,0,z)),true);
  path.arcLengthDivisions=2400;
  const scale=L/path.getLength();
  const pts=path.getSpacedPoints(L).map(p=>p.multiplyScalar(scale));
  const headings=pts.map((_,i)=>{
    const a=pts[wrap(i-2,L)],b=pts[(i+2)%L];
    return Math.atan2(b.x-a.x,a.z-b.z);
  });
  function at(s,lane=0){
    s=wrap(s,L);
    const i=Math.floor(s),f=s-i,p=pts[i],q=pts[i+1];
    const h=headings[i]+angle(headings[i+1]-headings[i])*f;
    return {x:p.x+(q.x-p.x)*f+cos(h)*lane,z:p.z+(q.z-p.z)*f+sin(h)*lane,h};
  }
  const items=[];
  const count=4+Math.floor(index/2);
  for(let i=0;i<count;i++){
    const center=Math.round(113+i*(L-170)/count), sign=i%2?1:-1;
    let s=center,error=Infinity;
    // Keep the run-up on straight water even when a hairpin is nearby.
    for(let k=center-25;k<=center+25;k++){
      const deviation=abs(angle(at(k).h-at(k-16).h))+.45*abs(angle(at(k+12).h-at(k).h))+.002*abs(k-center);
      if(deviation<error){s=k;error=deviation;}
    }
    const lane= i===0?0:sign*(5+(i+index)%4);
    items.push({kind:'ramp',s,lane,w:5.1,...at(s,lane)});
    const lip=at(s,lane),ahead=at(s+22);
    const drift=(lip.x+sin(lip.h)*22-ahead.x)*cos(ahead.h)+(lip.z-cos(lip.h)*22-ahead.z)*sin(ahead.h);
    if(abs(drift)<data.width-2)items.push({kind:'ring',s:s+22,lane:drift,w:3.6});
    if(index>0 && (i%2 || index>=3))items.push({kind:'boom',s:s+17,lane,w:5.8});
    items.push({kind:'cell',s:s+78,lane:-sign*7,w:2.6});
    if(index>=2 && (i%2===0 || index>=4))items.push({kind:'boom',s:s+129,lane:sign*5,w:4.2});
  }
  return {...data,pts,at,items};
}

export function grid(track,model){
  const riders=['You','Vega','Niko','June','Axel','Iris'].map((name,i)=>{
    const s=i?6+Math.floor((i-1)/2)*7:0,lane=i?((i%2?-1:1)*(i===5?1:6)):0;
    const pos=track.at(s,lane);
    return {name,i,s,lane,...pos,speed:0,turn:0,slip:0,steer:0,y:surface(pos.x,pos.z,0,track.chop),
      vy:0,air:0,pitch:0,boost:0,tank:100,cool:0,hit:0,crest:0,buffer:0,finish:0,pursuit:0,
      spec:fleet[i?(i%4):model],jumps:0,perfect:0,rings:0,bestAir:0,lapTimes:[],stamp:0};
  });
  return {track,riders,p:riders[0],time:0,place:6,note:'',ttl:0,signal:'',event:0};
}

function tell(r,message,sound='good',ttl=1.15){
  r.note=message;r.ttl=ttl;r.sound=sound;r.event++;
}

function pursuitSpeed(r,b,pace){
  // Use total race distance so the start line never reverses the gap.
  // Each rider needs a slightly different gap to go all out.
  const gap=r.p.s-b.s;
  const chase=clamp((gap-4-(5-b.i)*9)/r.track.chase,0,1);
  const ahead=clamp((-gap-14)/42,0,1);
  const extra=chase*(maxSpeed-pace)-ahead*2.85;
  b.pursuit+=(extra-b.pursuit)*step*1.3;

  // Wind down catch-up in the last 170 m so a saved turbo can win the sprint.
  const remaining=r.track.length*3-r.p.s;
  return b.pursuit>0 ? b.pursuit*clamp(remaining/170,0,1) : b.pursuit;
}

function drive(r,b,input){
  const {track:t,time,p}=r,dt=step,L=t.length,ai=b!==p;
  const s=wrap(b.s,L),spec=b.spec;
  const bend=angle(t.at(s+19).h-t.at(s).h);
  b.hit-=dt;b.cool-=dt;b.flash-=dt;b.boost-=dt;b.buffer-=dt;
  const braking=!ai && input.brake;
  if(!ai && input.turbo && b.boost<=0 && b.tank>=30){
    b.boost=spec.jet*b.tank/100;b.tank=0;tell(r,'Turbo','jet',.75);
  }
  const hot=b.boost>0;
  let target;
  if(ai){
    // Stagger passing lines and the moment each rider makes a run for the lead.
    let line=sin(b.i*9+time*.55)*4+(b.i-3)*2.7;
    if(t.chase){
      const corner=angle(t.at(s+30).h-t.at(s+6).h);
      line=line*.72+clamp(corner*9,-5,5);
    }
    const near=t.items.find(o=>o.kind==='boom'&&o.s>s&&o.s-s<39&&abs(o.lane-line)<o.w+2);
    const aim=near?near.lane+Math.sign(line-near.lane||1)*(near.w+2):line;
    b.slip=clamp((aim-b.lane)*1.55,-10,10);
    b.steer=clamp(b.slip*.075+bend,-1,1);
    b.turn=b.slip*.019;
    const pace=t.pace-(5-b.i)*(t.chase?1.05:.85);
    const push=t.chase?pursuitSpeed(r,b,pace):0;
    const surge=sin(time*.39+b.i)>.905;
    if(surge||push>2)b.boost=.06;
    target=pace+push+sin(time*.72+b.i*3)*1.4+(surge?3.3:0)-abs(bend)*(t.chase?2.6:3);
  }else{
    b.draft=r.riders.some(q=>q!==p&&q.s>p.s+3&&q.s<p.s+16&&abs(p.lane-q.lane)<2.5);
    if(!hot)b.tank=Math.min(100,b.tank+dt*(b.draft?10:3.2));
    b.steer+=(input.x-b.steer)*dt*8;
    // Course-relative yaw. Hulls slide outward at speed and dig in under braking.
    const traction=spec.grip*(braking?1.38:1)*(b.air ? .45:1);
    b.turn+=dt*(b.steer*1.54*traction - bend*b.speed/19*.79 - b.turn*(2.15+.6*traction));
    b.turn=clamp(b.turn,-.8,.8);
    b.slip+=(sin(b.turn)*b.speed-b.slip)*dt*(b.air?2:6)*spec.grip;
    target=braking?13:hot?maxSpeed:spec.speed+(b.draft?1.8:0);
    target-=abs(b.steer)*1.25+abs(b.turn)*3;
    if(input.jump)b.buffer=.19;
  }
  b.lane+=b.slip*dt;
  if(abs(b.lane)>t.width){
    b.lane=Math.sign(b.lane)*(t.width-.2);
    b.turn=-Math.sign(b.lane)*.21;b.slip=-Math.sign(b.lane)*4;
    if(b.hit<=0){
      b.speed*=.74;b.hit=.85;
      if(!ai)tell(r,'Outside buoys','hit');
    }
  }
  if(abs(b.lane)>t.width-1.6)target*=.79;
  b.speed=clamp(b.speed+clamp(target-b.speed,-dt*(braking?24:12),dt*(hot?16:ai?8:10)),0,maxSpeed);
  const last=b.s;
  const inside=clamp(b.lane*bend/19,-.12,.09);
  b.s+=Math.min(maxSpeed,b.speed*cos(b.turn)*(1+inside))*dt;
  const pos=t.at(b.s,b.lane);
  b.h=pos.h+b.turn;b.x=pos.x;b.z=pos.z;
  const water=surface(b.x,b.z,time,t.chop);
  const slope=(surface(b.x+sin(b.h)*1.4,b.z-cos(b.h)*1.4,time,t.chop)-water)/1.4;
  let ramp=0,deck=water;
  for(const o of t.items){
    const d=o.s-s;
    if(o.kind==='ramp'){
      if(d>28||d< -6)continue;
      const dx=b.x-o.x,dz=b.z-o.z;
      const back=dz*cos(o.h)-dx*sin(o.h);
      const across=dx*cos(o.h)+dz*sin(o.h);
      if(back>=0 && back<14 && abs(across)<o.w+.26){
        ramp=1-back/14;
        deck=Math.max(water,surface(o.x,o.z,time,t.chop)+2.4*ramp+.06);
      }
      continue;
    }
    if(d<0||d>b.s-last||abs(b.lane-o.lane)>o.w)continue;
    if(o.kind==='ring' && b.air && abs(b.y+.6-8.4)<3.35){
      b.rings++;b.tank=Math.min(100,b.tank+40);b.speed=Math.min(maxSpeed,b.speed+5);
      if(!ai)tell(r,'Sky ring  +40','good',1.7);
    }
    if(o.kind==='cell' && b.y<water+3){
      b.tank=Math.min(100,b.tank+35);
      if(!ai)tell(r,'Charge +35');
    }
    if(o.kind==='boom' && b.y<water+1.05 && b.hit<=0){
      b.speed*=ai ? .7+.038*t.index:.59;b.hit=.85;
      if(!ai)tell(r,'Barrier hit','hit');
    }
  }
  b.ramp=ramp;
  b.crest-=dt;
  if(water>t.chop*.22&&slope>.007)b.crest=.145;
  const crest=b.crest>0;
  b.ready=!b.air&&b.cool<=0&&b.speed>12&&(ramp>.42||(!ramp&&crest));
  if(!b.air){
    b.y=deck;
    b.pitch+=((ramp ? .17:clamp(slope,-.22,.26))+.035-b.pitch)*dt*12;
    const pressed=ai?false:b.buffer>0;
    const lip=ramp>.94;
    const skip=t.chop>1 && slope<-.14 && water>.48*t.chop && b.speed>23;
    if((lip||((pressed||(!ramp&&skip))&&b.cool<=0))&&b.speed>12){
      const perfect=pressed&&b.ready;
      b.vy=(perfect?(ramp?14:10):lip?8.7:pressed?4.8:2.8)*spec.lift;
      b.air=dt;b.buffer=0;b.jumps++;
      if(perfect){
        b.perfect++;b.tank=Math.min(100,b.tank+22);b.speed=Math.min(maxSpeed,b.speed+4);
        if(!ai)tell(r,ramp?'Big air  +22':'Crest jump  +22','jump');
      }else if(!ai&&!skip)tell(r,lip?'Launch':'Hop','jump',.5);
    }
  }else{
    b.air+=dt;b.vy-=18*dt;b.y+=b.vy*dt;
    b.pitch+=(clamp(b.vy*.036,-.34,.46)-b.pitch)*dt*7;
    if(b.y<=deck && (b.vy<0||ramp)){
      b.bestAir=Math.max(b.bestAir,b.air);
      b.y=deck;b.cool=.65;b.splash=time;
      if(b.air>.78){
        b.tank=Math.min(100,b.tank+10);
        if(!ai&&!(r.note.startsWith('Sky ring')&&r.ttl>0))tell(r,b.air.toFixed(2)+' s air  +10','splash',.85);
      }else if(!ai)b.speed*=.964;
      b.air=0;
    }
  }
  if(Math.floor(last/L)<Math.floor(b.s/L)){
    b.lapTimes.push(time-b.stamp);b.stamp=time;
    if(b.s>=3*L)b.finish=time;
    else if(!ai)tell(r,b.lapTimes.length===2?'Final lap':'Lap 2 / 3','lap',1.8);
  }
}

export function tick(r,input){
  if(r.p.finish)return;
  r.time+=step;r.ttl-=step;
  for(const b of r.riders)if(!b.finish)drive(r,b,input);
  for(const a of r.riders)for(const b of r.riders){
    if(b.i<=a.i||a.finish||b.finish||abs(a.s-b.s)>3.15||abs(a.y-b.y)>1.35)continue;
    const d=b.lane-a.lane;
    if(abs(d)>=1.85)continue;
    const shift=(1.86-abs(d))*.5*Math.sign(d||1);
    a.lane-=shift;b.lane+=shift;
    if(a===r.p && a.hit<=0){
      a.slip-=Math.sign(shift)*3;a.speed*=.94;a.hit=.55;
      tell(r,'Contact','hit',.5);
    }
  }
  r.place=1+r.riders.slice(1).filter(b=>b.finish?(!r.p.finish||b.finish<r.p.finish):b.s>r.p.s).length;
}
