export const PI=Math.PI, sector=PI/3, top=100, foot=1540, day=24;
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export const blend=(a,b,t)=>a+(b-a)*t;
export const wrap=(x,m)=>((x%m)+m)%m;
export function smooth(a,b,x){
  const t=clamp((x-a)/(b-a),0,1);
  return t*t*(3-2*t);
}
export const turn=a=>wrap(a+PI,PI*2)-PI;
export const faceOf=h=>wrap(Math.round(h/sector),6);
export function random(seed){
  return ()=>((seed=seed*16807%2147483647)/2147483647);
}
export const faces=[
  ['Morning Bowl','Lark','First light over the eastern peaks'],
  ['Crystal Basin','Cascade','Blue ice and steep granite walls'],
  ['Timber Hollow','Juniper','A quiet refuge for elk and foxes'],
  ['Lantern Vale','Beacon','Warm windows above a frozen lake'],
  ['Copper Ridge','Solstice','Two steep headwalls below the summit · Expert terrain'],
  ['North Park','Atlas','Sculpted snow and a long halfpipe']
];
export const colors=['#16865a','#1670a9','#242e43','#513980','#873a28'];
export const grades=['Green','Blue','Black','Double black','Extreme'];
// Four lines per chair. The fifth field controls the character of the bends.
const catalog=[
  ['Sunbeam',0,'Meadow',28,1],['Daybreak',0,'Cruiser',24,2],['Bluebird',1,'Rollers',21,3],['Larch Lane',1,'Glade',23,4],
  ['Icefall',1,'Frozen falls',22,4],['Opal',1,'Cruiser',21,2],['Serac',2,'Moguls',19,5],['The Flume',3,'Chute',12,7],
  ['Whisper',0,'Cruiser',26,2],['Fox Tracks',1,'Glade',24,3],['Elkwood',2,'Glade',23,5],['Old Growth',4,'Glade',21,7],
  ['Lamplight',0,'Village',26,1],['Chapel Bells',1,'Rollers',21,3],['Powder Room',2,'Moguls',19,5],['Black Spruce',3,'Glade',21,6],
  ['Afterglow',2,'Steeps',21,2],['Red Tail',3,'Steep chute',15,5],['Knuckle',3,'Moguls',16,6],['Last Light',4,'Chute',10,8],
  ['Cloud Nine',1,'Jumps',26,2],['Moonwall',2,'Halfpipe',22,1],['Flight Deck',3,'Jumps',22,4],['Avalanche',4,'Moguls',16,7]
];
const {sin,cos,abs,hypot}=Math;
export const trails=catalog.map(([name,grade,kind,width,bend],id)=>{
  const face=id>>2,branch=(id%4)-1.5;
  const jumps=[];
  if(kind!=='Halfpipe'&&kind!=='Moguls'){
    const park=kind==='Jumps';
    for(let r=park?208:326+id%3*52;r<1380;r+=park?148:420){
      jumps.push({r,offset:park?0:(jumps.length%2?1:-1)*width*.46,height:park?3.1+grade*.4:1.26+grade*.22});
    }
  }
  // Tabulate the fan of trails once. The map, snow surface, signage and
  // steering all use this same centreline, including the return to the lift.
  const heading=new Float64Array(1901);
  for(let r=0;r<heading.length;r++){
    const spread=blend(.211,.013,smooth(800,1570,r));
    const envelope=smooth(120,480,r)*(1-smooth(1110,1480,r));
    const arc=sin(r*.009+id*1.8)+.45*sin(r*(.014+bend*.001)+id);
    heading[r]=face*sector+spread*branch+envelope*arc*(5+bend*2.65)/Math.max(1,r);
  }
  return {id,name,kind,grade,width,bend,face,jumps,heading};
});
export function polar(h,r,d=0){
  return {x:r*sin(h)+d*cos(h),z:-r*cos(h)+d*sin(h)};
}
function bearing(tr,r){
  const i=clamp(Math.floor(r),0,1899);
  return blend(tr.heading[i],tr.heading[i+1],r-i);
}
export function route(tr,r,d=0){return polar(bearing(tr,r),r,d)}
// Invert locate's signed arc length, even where the pipe bends.
export function wallPoint(tr,r,side){return polar(bearing(tr,r)+side/r,r)}
export function direction(tr,r){
  const h=bearing(tr,r);
  return h+Math.atan((bearing(tr,r+3)-bearing(tr,r-3))*r/6);
}
export function clearing(tr,r){
  return tr.kind==='Glade'?Math.sin(r*.038+tr.id)*4:0;
}
export function locate(x,z){
  const r=hypot(x,z),h=Math.atan2(x,-z),f=faceOf(h);
  let tr,side=1e9;
  for(let k=f*4;k<f*4+4;k++){
    const delta=turn(h-bearing(trails[k],r))*r;
    if(abs(delta)<abs(side)){side=delta;tr=trails[k];}
  }
  const w=Math.min(tr.width,9+r*.046);
  return {r,h,tr,side,w};
}

function feature(tr,r,d){
  if(tr.kind==='Halfpipe'){
    const a=clamp((abs(d)-3)/9,0,1);
    // Round off the coping so the lip stays smooth on the mobile mesh.
    const u=clamp((abs(d)-10.56)/2.32,0,1);
    const rise=a<.84?7*(1-Math.sqrt(1-a*a)):3.202+3.798*u*u*(3-2*u)+2.794*u*(1-u)**2;
    return rise * smooth(144,220,r)*(1-smooth(1220,1330,r))*(1-smooth(14,21,abs(d)));
  }
  if(tr.kind==='Moguls'){
    const period=11-tr.grade*.95;
    const row=Math.round(r/period),u=(r/period-row)*2;
    const v=wrap(d/5.8+row*.5+.5,1)*2-1;
    return (1.02+tr.grade*.16)*Math.max(0,1-u*u-v*v)**2*smooth(160,230,r)*(1-smooth(1290,1420,r));
  }
  for(const j of tr.jumps){
    const dist=r-j.r;
    if(dist>=-11&&dist<5){
      const shape=dist<0?((11+dist)/11)**1.5:1-smooth(0,5,dist);
      return j.height*shape*(1-smooth(3,5.4,abs(d-j.offset)));
    }
  }
  return 0;
}
// Coordinates of the frozen cove below Lamplight, also used in the snow shader.
export function shore(x,z){return hypot((x-123)/154,(z-1719)/90)}
export function height(x,z,loc=locate(x,z)){
  const {r,h,tr,side,w}=loc;
  const slope=clamp(r-70,0,1480);
  let mountain=495-slope*.33-Math.max(0,r-1550)*.042;
  // Redistribute the same vertical drop into two headwalls and gentler
  // runouts. Blend out before adjoining faces and both lift terminals.
  if(tr.face===4&&r>120&&r<1500){
    const across=turn(h-4*sector);
    const weight=1-smooth(.35,.515,abs(across));
    const t=clamp((across+.34)/.68,0,1);
    const upper=smooth(285+55*t,570-34*t,r);
    const lower=smooth(944-12*t,1184-60*t,r);
    mountain+=weight*(.20*(r-120)-138*(upper+lower));
  }
  if(z>1580&&x>-100&&x<360){
    return blend(-.6,mountain,smooth(1,1.43,shore(x,z)));
  }
  const envelope=smooth(80,360,r)*(1-smooth(1190,1540,r));
  const ridges=sin(h*4+r*.003)*16+cos(h*7-r*.004)*8+sin(r*.017+h*3)*4;
  const grain=sin(x*.11+z*.045)*cos(z*.1)+.4*sin(z*.17+x*.185);
  const powder=smooth(w*.8,w+13,abs(side));
  const roll=(.42+powder*1.22)*grain+sin(.031*r+h*4)*1.08;
  const relief=feature(tr,r,side)*(1-smooth(w*.87,w,abs(side)));
  return mountain+envelope*ridges+smooth(80,145,r)*(1-smooth(1460,1580,r))*roll+relief;
}
export function ground(p){return height(p.x,p.z)}
// Peak sustained pitch along the actual centreline, excluding the
// instantaneous slope of individual moguls.
export function peakPitch(tr){
  let peak=0;
  for(let r=top;r<foot-30;r+=5){
    const p=route(tr,r),q=route(tr,r+30);
    peak=Math.max(peak,Math.atan2(ground(p)-ground(q),hypot(q.x-p.x,q.z-p.z)));
  }
  return Math.round(peak*180/PI);
}
export const lifts=faces.map(([,name],id)=>{
  const h=id*sector;
  const posts=[];
  for(let i=0;i<=19;i++){
    const r=80+1480*i/19,p=polar(h,r);
    const y=ground(p);
    posts.push({...p,y,cable:y+(i===0||i===19?5.7:id===4?19:14.5),r});
  }
  return {name,h,id,posts};
});
export function cable(f,r,side=2.25){
  const {h,posts}=lifts[f],u=clamp((r-80)/1480*19,0,19),i=Math.min(18,Math.floor(u)),a=u-i;
  const y=blend(posts[i].cable,posts[i+1].cable,a)-Math.sin(a*PI)*1.25;
  return {...polar(h,r,side),y};
}

// Deterministic forest cells keep the same trees visible when riding back up.
const forest=new Map();
export const size=48;
export function cell(i,j){
  const key=i*1000+j;
  if(forest.has(key))return forest.get(key);
  const rand=random(65721+(i+60)*203542+(j+60)*36839),trees=[];
  for(let k=0;k<60;k++){
    const x=(i+rand())*size,z=(j+rand())*size,l=locate(x,z);
    const {r,h,tr,side,w}=l;
    if(r<96||r>1740||shore(x,z)<1.1||abs(turn(h-tr.face*sector)*r)<7)continue;
    const edge=abs(side)-w;
    if(edge<0){
      if(tr.kind!=='Glade'||r<205||r>1430||rand()>.28+tr.grade*.116)continue;
      if(abs(side-clearing(tr,r))<Math.max(2.4,5.7-tr.grade))continue;
    }
    if(r>1440&&r<1580&&abs(turn(h-tr.face*sector)*r)<86)continue;
    if(tr.id===4&&Math.abs(r-615)<33&&side<0&&side>-50)continue;
    if(rand()>smooth(96,285,r)*.8+.18||trees.some(t=>(x-t.x)**2+(z-t.z)**2<12))continue;
    const tall=(4.2+rand()*11)*(.56+.5*smooth(96,460,r));
    trees.push({x,z,y:height(x,z,l),tall,tint:rand()});
  }
  forest.set(key,trees);
  return trees;
}
export function treesNear(x,z,r,visit){
  for(let i=Math.floor((x-r)/size);i<=Math.floor((x+r)/size);i++)
    for(let j=Math.floor((z-r)/size);j<=Math.floor((z+r)/size);j++)
      for(const tree of cell(i,j))if((tree.x-x)**2+(tree.z-z)**2<=r*r)visit(tree);
}

export const sights=[
  [0,550,29,'Sunrise Cairn'],[4,615,-31,'Cathedral Falls'],[9,848,32,'Fox Hollow'],
  [12,1125,36,'Lake Orla'],[16,728,-30,'Copper Lookout'],[21,415,33,'Moonwall']
].map(([id,r,d,name])=>({id,r,d,name,...route(trails[id],r,d)}));
