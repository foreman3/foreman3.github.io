// Independent targets in the basin. Coordinates are east, north and elevation
// in metres. Only the two columns of rising air can replenish lost energy.
const basins=[
  {
    seconds:195, radius:30, value:75, premium:100,
    low:[[0,134,178],[-168,224,157],[151,267,148],[-306,493,132],
      [278,502,109],[-88,584,91],[120,735,73],[-210,802,65]],
    upper:[[-320,330,239],[294,693,253]],
    lift:[[-218,419],[200,577]]
  },
  {
    seconds:255, radius:27, value:60, premium:100,
    low:[[32,158,172],[268,172,157],[-191,248,156],[86,352,129],
      [-309,450,137],[293,532,92],[-44,595,95],[-251,763,65],[180,792,65],[30,891,47]],
    upper:[[353,387,254],[-328,646,264]],
    lift:[[214,332],[-219,575]]
  },
  {
    seconds:285, radius:24, value:56, premium:68,
    low:[[-33,125,179],[174,228,163],[-270,231,144],[290,417,131],
      [-87,416,135],[-301,567,114],[82,568,91],[297,680,102],
      [-160,726,76],[64,832,53],[-242,910,53]],
    upper:[[-337,370,247],[184,415,273],[336,845,228]],
    lift:[[-191,319],[229,571]]
  }
];
const {sin,cos,hypot,abs,max,min}=Math;
const clamp=(n,a,b)=>max(a,min(b,n));
export function soaringCourse(r){
  const {seconds:limit,radius,value,premium,low,upper,lift}=basins[r];
  const height=190,end=930+r*45,finish=[-5,22,-32][r],width=[50,45,42][r];
  const gates=low.concat(upper).map(([x,d,y],i)=>({x,d,y,value:i<low.length?value:premium}));
  const thermals=lift.map(([x,d])=>({x,d,radius:58-r*4,top:326}));
  const landingMax=1000-low.length*value-upper.length*premium;
  const center=d=>74*sin(.009*d)+37*sin(.017*d);
  const wall=403-r*13;
  function floor(x,d){
    const river=abs(x-center(d));
    const bank=clamp((river-17)/16,0,1);
    const apron=clamp((hypot(x-finish,d-end)-width-28)/92,0,1);
    const meadow=apron*(-5+bank*(15+6*sin(.029*x)*cos(.022*d)+4*cos(x*.017+d*.02)));
    // A high rim surrounds the launch cliff, two side bowls and the landing meadow.
    const edge=max(abs(x)-wall+29*sin(.02*d),d-end-135+23*sin(.018*x));
    const shoulder=clamp(edge/(145-r*26),0,1);
    const crest=max(0,edge-120)*1.38;
    const ridge=max(0,-d-38)*3.1+crest+shoulder*(127+r*23+38*sin(.023*x+.014*d)+12*sin(d*.065-x*.052));
    const cliff=height*clamp((11-d)/11,0,1)*clamp((112-abs(x))/56,0,1);
    const crags=r*max(0,1-hypot(x+19,d-502)/113,1-hypot(x-206,d-334)/85);
    return max(cliff>0?cliff:-6,meadow+ridge+crags*46);
  }
  return {mode:1,glide:true,r,height,end,finish,width,limit,radius,gates,n:gates.length,
    thermals,landingMax,center,wall,floor};
}

export function finishGlide(c,s,reason,passMark){
  s.endReason=reason;
  s.points=s.ringPoints+s.landing;
  s.result=s.points>=passMark?'Qualified':reason;
}

export function soar(c,s,x,pitch,dt,approach,passMark){
  const speed=s.speed;
  const cruise=23-8*pitch;
  approach('speed',s.stall?5:s.flaring?7:cruise,2.2);
  approach('bank',x,4.7);
  s.heading+=dt*s.bank*(s.stall?.18:.96);
  approach('vx',sin(s.heading)*s.speed,6);
  approach('forward',cos(s.heading)*s.speed,6);

  // Airspeed exchanged for height is finite. Faster dives dissipate energy,
  // so cycling the stick or flare cannot create a sustained climb.
  let sink=1.23-.85*max(0,pitch)+.26*abs(s.bank)+.035*c.r+max(0,-pitch)*12;
  if(s.flaring)sink=1.15;
  const exchange=(speed-s.speed)/dt*.42;
  let rising=0;
  for(const a of c.thermals){
    const distance=hypot(s.x-a.x,s.d-a.d)/a.radius;
    if(distance<1){
      const strength=min(1,(1-distance)*2.5)*clamp((a.top-s.y)/21,0,1);
      rising=max(rising,23*strength);
    }
  }
  approach('vy',s.stall?-19:clamp(exchange-sink+rising,-18,22),s.flaring?6:4);
  const oldX=s.x,oldD=s.d;
  s.x+=(s.vx+s.wind)*dt;
  s.d+=s.forward*dt;
  s.y+=s.vy*dt;
  // Test the closest pass through each hoop from either side. Never
  // retire missed rings, and never award a second pass through one.
  const dx=s.x-oldX,dd=s.d-oldD;
  for(let i=0;i<c.n;i++){
    if(s.collected[i])continue;
    const g=c.gates[i];
    const ahead=(g.x-oldX)*dx+(g.d-oldD)*dd;
    if(ahead<0||ahead>dx*dx+dd*dd)continue;
    if(hypot(s.x-g.x,s.y-g.y,s.d-g.d)>c.radius)continue;
    s.collected[i]=true;s.hits++;s.ringPoints+=g.value;
    s.notice='+'+g.value+' pts';s.until=s.t+.95;
  }
  const range=hypot(s.x-c.finish,s.d-c.end);
  if(s.y<=max(0,c.floor(s.x,s.d))&&s.t>.55){
    const landed=range<=c.width&&!s.stall&&s.vy>=-12;
    if(landed)s.landing=Math.round(c.landingMax*(1-.18*range/c.width));
    finishGlide(c,s,landed?'Target landing':range<=c.width?'Hard landing':'Flight ended',passMark);
  }else if(s.t>=c.limit)finishGlide(c,s,'Time expired',passMark);
}
