// x is right, y is uphill. Lengths are in court units, time in seconds.
export const courts=[
  ['Cloud Steps','Ring all three drums',[[-5,3.8],[0,.8],[5,3.8]],0xffdfad,4,'The first gate leads to the maple and river paths.'],
  ['Maple Wind','Lead the drifting drums',[[-5,4],[5,4],[-3,-1],[3,-1]],0xff9073,5,'The forest keeps moving. Aiming shows the current positions.'],
  ['River Song','Follow the gold halo',[[-5,1],[3,5],[5,0],[-3,5]],0x74edff,5,'Each gold ring calls the next note. A wrong note rebounds.'],
  ['Ember Works','Crack the brass shells',[[-6,3],[6,3],[0,5],[0,-.8]],0xff7752,5,'Hit each shield twice, or burn through it with a flare.'],
  ['Frost Mirror','Bank or flare past ice',[[-6,4],[6,4],[0,5],[-3,-1],[3,-1]],0x8cb8ff,5,'Blue ice deflects shots. Try a bank or flare through it.'],
  ['Thunder Bell','Ring in order • dodge sparks',[[5,5],[-5,0],[-5,5],[5,0],[0,2]],0xc39aff,6,'The storm sends sparks downhill. Flare to scatter one.'],
  ['Star Wheel','Break the spinning guard',[[0,5],[-5,2],[5,2],[0,-1]],0xffacd8,5,'Spinning shells protect the summit. A flare pierces a shell.'],
  ['Dragon Crown','Free the dragon • dodge fire',[[-6,4],[0,5],[6,4],[-4,-1],[4,-1]],0xffce65,6,'Break the chains and send your pearl to the dragon. Watch for fire!'],
  ['Moon Garden','Play the hidden melody',[[0,6],[6,0],[-4,4],[4,4],[-6,0],[0,-1]],0x99ffff,7,'The night garden floats above the world. Play it to earn a second flare.']
]
export const limit=1.18
export const clamp=(n,r=limit)=>Math.max(-r,Math.min(r,n))
export const ordered=i=>[2,5,8].includes(i)
const armored=i=>[3,6,7].includes(i)
export const ready=s=>s.drums.every(d=>d.lit)
export const nextDrum=s=>s.drums.findIndex(d=>!d.lit)
export const open=(s,i)=>[
  true,s.done.includes(0),s.done.includes(0),s.done.includes(1),s.done.includes(2),
  s.done.includes(1)&&s.done.includes(2),[3,4,5].every(k=>s.done.includes(k)),s.done.includes(6),s.scales.length>=4
][i]
export const seal=i=>[i%2?-7.55:7.55,i===3?1.15:1.91]
export const maxFlare=s=>s.done.includes(8)?2:s.done.includes(1)||s.done.includes(2)?1:0
const valid=a=>Array.isArray(a)?courts.map((_,i)=>i).filter(i=>a.includes(i)):[]
export function fresh(data){
  const best=courts.map((_,i)=>Number.isSafeInteger(data?.best?.[i])&&data.best[i]>0?data.best[i]:0)
  const scores=courts.map((_,i)=>Number.isSafeInteger(data?.scores?.[i])&&data.scores[i]>0?data.scores[i]:0)
  let s={scores,t:0,events:[],points:0,ttl:0,rev:1,done:valid(data?.done),scales:valid(data?.scales),best}
  reset(s,open(s,data?.region)===true&&Number.isInteger(data.region)?data.region:0)
  if(Array.isArray(data?.hp)&&data.hp.length===s.drums.length&&Number.isSafeInteger(data.shots)&&data.shots>=0){
    s.shots=data.shots;s.claimed=!!data.claimed
    if(Number.isSafeInteger(data.points)&&data.points>0)s.points=data.points
    s.drums.forEach((d,i)=>{
      let n=data.hp[i]
      if(Number.isInteger(n)&&n>=0&&n<=d.hp){d.hp=n;d.lit=n===0}
    })
  }
  if(ready(s))s.ice=[]
  if(data?.rest&&s.done.includes(s.region))s.rest=true
  return s
}
export function record(s){
  let {done,scales,region,shots,points,best,rest}=s
  return {claimed:s.claimed,scores:s.scores,done,scales,region,shots,points,best,rest,hp:s.drums.map(d=>d.hp)}
}
export function reset(s,i=s.region){
  if(!open(s,i))return
  Object.assign(s,{region:i,drums:courts[i][2].map(([x,y])=>({x,y,lit:false,flash:0,hp:armored(i)?2:1})),
    ice:i===4?[[-3,2],[3,2],[0,.2]]:[],shots:0,claimed:false,points:0,chain:0,ttl:0,flip:0,travel:0,rest:false,
    deflected:-1,spark:null,returning:0,clock:0})
  dock(s,-1)
  s.rev++
}
function dock(s,side){
  Object.assign(s,{side,x:side*2.55,y:-6.08,vx:0,vy:0,aim:-side*(ready(s)?.135:.32),
    age:0,chain:0,banks:0,power:0,flares:maxFlare(s),returning:0})
}
function say(s,note,time=1.6){s.note=note;s.ttl=time}
export function fire(s){
  if(s.travel||s.rest||s.returning)return
  if(!s.side){
    if(!s.flares||s.power>0)return
    s.power=.34;s.flares--;s.events.push('flare')
    s.vy=Math.max(16,Math.abs(s.vy))
    return
  }
  s.vx=Math.sin(s.aim)*26;s.vy=Math.cos(s.aim)*26
  s.flip=s.side;s.side=0;s.shots++;s.rev++
  s.events.push('launch')
}
function finish(s){
  let i=s.region
  if(!s.done.includes(i))s.done.push(i)
  s.scores[i]=Math.max(s.points,s.scores[i])
  s.best[i]=Math.min(s.shots,s.best[i]||Infinity)
  s.events.push('win');s.travel=.001;s.rev++;s.ttl=0
}
function contact(b,x,y,r){
  const dx=b.x-x,dy=b.y-y,l=Math.hypot(dx,dy)||.001
  if(l>r)return false
  let v=(b.vx*dx+b.vy*dy)/l
  if(v>=0)return false
  b.x=x+dx*r/l;b.y=y+dy*r/l
  b.vx-=2*v*dx/l;b.vy-=2*v*dy/l
  return true
}
function integrate(b,dt){
  b.vy-=dt*16
  b.x+=b.vx*dt;b.y+=b.vy*dt
  if(Math.abs(b.x)>9.45){
    b.x=clamp(b.x,9.45)
    b.vx*=-.92;b.banks++
    return true
  }
}
function caught(b){
  return b.y< -6.08+Math.max(0,Math.abs(b.x)-4.92)*.5
}
export function preview(s,out){
  let b={x:s.x,y:s.y,vx:26*Math.sin(s.aim),vy:26*Math.cos(s.aim),banks:0}
  let n=0
  for(let i=1;i<=out.length*5;i++){
    integrate(b,1/180)
    if(b.y>8.45||caught(b)||s.drums.some(d=>!d.lit&&Math.hypot(b.x-d.x,b.y-d.y)<1.54)||
       s.ice.some(([x,y])=>Math.hypot(b.x-x,b.y-y)<1.52))break
    if(!(i%5)){let p=out[n++];p.x=b.x;p.y=b.y;p.bank=b.banks}
  }
  return n
}
function stepTargets(s,dt){
  for(let [i,d] of s.drums.entries()){
    d.flash=Math.max(0,d.flash-dt)
    const [x,y]=courts[s.region][2][i],t=s.clock
    if(s.region===1||s.region===8)d.x=x+Math.sin(t*1.55+i*1.6)*(s.region===8?1.12:1.58)
    if(s.region===6){
      let a=i*Math.PI/2+t*.81
      d.x=5.1*Math.sin(a);d.y=2.23+3.85*Math.cos(a)
    }
  }
  if(s.region===5||s.region===7){
    let a=s.clock%2.6
    s.spark=a<1.7&&s.deflected!==Math.floor(s.clock/2.6)?{x:Math.sin(Math.floor(s.clock/2.6)*3.9+a*1.6)*4.6,y:8-9*a}:null
  }
}
function collect(s){
  let [x,y]=seal(s.region)
  if(s.claimed||Math.hypot(s.x-x,s.y-y)>1.25)return
  if(!s.banks){say(s,'Bank off a side rail first');return}
  s.claimed=true;s.rev++;s.events.push('scale');s.points+=750
  if(s.scales.includes(s.region)){say(s,'Echo bank  •  +750');return}
  s.scales.push(s.region)
  say(s,s.scales.length===9?'Nine scales  •  golden pearl!':s.scales.length===4?'Moon Garden revealed!':'Moon scale  •  '+s.scales.length+' / 9',2)
}
function strike(s,d,i){
  if(d.lit||d.flash>.29)return
  if(s.power){
    if(Math.hypot(s.x-d.x,s.y-d.y)>1.64)return
  }else if(!contact(s,d.x,d.y,1.54))return
  if(ordered(s.region)&&i!==nextDrum(s)){
    s.events.push('miss');say(s,'Gold ring first',.8);d.flash=.37;return
  }
  d.hp=Math.max(0,d.hp-(s.power?2:1));d.lit=!d.hp;d.flash=.45
  s.points+=100*++s.chain*(1+s.banks)
  if(s.chain>1)say(s,'Chain ×'+s.chain+'  •  +'+100*s.chain*(1+s.banks),1)
  else if(!d.lit)say(s,'Shell cracked  •  hit again',1)
  s.events.push(d.lit?'hit'+i:'crack');s.rev++
  if(ready(s)){s.events.push('open');s.ice=[]}
}
export function tick(s,axis,dt){
  s.t+=dt;s.ttl-=dt
  if(s.rest)return
  if(s.travel){
    s.travel+=dt
    if(s.travel>=2.5){s.travel=0;s.rest=true;s.rev++}
    return
  }
  s.clock+=dt
  stepTargets(s,dt)
  if(s.side){s.aim=clamp(s.aim+axis*dt*1.43);return}
  if(s.returning){
    s.returning+=dt
    s.x+=(Math.sign(s.x)*2.55-s.x)*Math.min(1,dt*17)
    s.y+=(-6.08-s.y)*Math.min(1,dt*17)
    if(s.returning>.19)dock(s,Math.sign(s.x)||1)
    return
  }
  s.age+=dt;s.power=Math.max(0,s.power-dt)
  s.vx=clamp(s.vx+axis*dt*21,26)
  if(integrate(s,dt)){
    s.events.push('wall')
    if(s.scales.length===9)s.power=Math.max(.22,s.power)
  }
  if(s.y>8.45){
    s.y=8.45
    if(Math.abs(s.x)<1.65&&ready(s)){finish(s);return}
    s.vy*=-.86;s.events.push('wall')
  }
  collect(s)
  if(!s.power)for(const [x,y] of s.ice)if(contact(s,x,y,1.52))s.events.push('ice')
  if(s.spark&&Math.hypot(s.spark.x-s.x,s.spark.y-s.y)<1.12){
    if(!s.power){s.vy=-20;s.vx*=.5;s.events.push('miss');say(s,'Fireball! Try a flare',1)}
    s.deflected=Math.floor(s.clock/2.6);s.spark=null
  }
  s.drums.forEach((d,i)=>strike(s,d,i))
  if(caught(s)||s.age>5){
    s.returning=.001;s.events.push('catch')
    if(Math.abs(s.x)<.55){say(s,'Centre drain  •  new pearl',1);s.points=Math.max(0,s.points-50)}
  }
}
