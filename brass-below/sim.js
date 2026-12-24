// Metres, positive y up. Local bell and harbour positions relative to each shaft.
export const zones=[
  ['Sun Porch',0,0,4,23,'Hook the bell, then tow it right.'],
  ['Pipe Garden',-64,0,13,-21,'Pulse all three organ pipes to break the seal.'],
  ['Ray Nursery',64,0,-15,22,'Pulse by the calf. Lead it slowly to the adult.'],
  ['Cinder Works',0,-38,-22,22,'Pulse at the vent to quiet its updraft.'],
  ['Fang Forest',-64,-38,-21,21,'Red jellies cut the cable. Pulse close by to stun them.'],
  ['Moon Vault',64,-38,21,-21,'Sound the moon pipes in order. High, low, middle.'],
  ['The Sleeping Sea',0,-76,0,0,'Bring six voices. Pulse in each of the whale’s three stars.']
]
export const shelves=[[-105,-73,-23,-10],[-55,-9,-23,-10],[9,55,-23,-10],[73,105,-23,-10],
  [-105,-10,-62,-48],[10,105,-62,-48],[-105,105,-102,-88],
  [-109,-96,-100,16],[96,109,-100,16],[-36,-31,-48,-40],[30,35,-35,-22],
  [-71,-65,-48,-42],[68,73,-48,-41]]
export const pt=(x,y)=>({x,y})
export const pipes=[pt(-79,3),pt(-64,-4),pt(-52,4),pt(50,-42),pt(63,-37),pt(78,-31)]
export const score=[5,3,4]
export const shells=[pt(-19,6),pt(-90,-6),pt(88,7),pt(-13,-27),pt(-86,-28),pt(87,-44)]
export const stars=[pt(5,-75),pt(-5,-71),pt(1,-79)]
export const course=[[-77,-76],[-54,-68],[-35,-82],[-14,-73],[13,-80],[39,-69],[65,-83],[86,-74]].map(a=>pt(...a))
export const rivalTime=13.6
export const home=pt(74,3)
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const body=(x,y)=>({x,y,vx:0,vy:0})
const bell=i=>{
  const [,x,y,a,b]=zones[i]
  return {...body(x+a,y-2),dock:pt(x+b,y-2)}
}

export function record({done,visited,pearls,lit,ray,awake,best,region}){
  return {done,visited,pearls,lit,ray,awake,best,region}
}

export function fresh(data){
  const list=(k,n=6)=>Array.isArray(data?.[k])?Array.from(new Set(data[k].filter(i=>Number.isInteger(i)&&i>=0&&i<n))):[]
  const done=list('done'),visited=Array.from(new Set([0,...list('visited',7),...done]))
  const awake=done.length===6&&data?.awake===true
  let s={t:0,rev:0,events:[],done,visited,awake,lit:list('lit'),ray:data?.ray===true,
    best:Number.isFinite(data?.best)&&data.best>0?data.best:0,pearls:list('pearls'),
    bells:Array.from({length:6},(_,i)=>bell(i)),face:1}
  for(const i of done)Object.assign(s.bells[i],s.bells[i].dock)
  reset(s,visited.includes(data?.region)?data.region:0)
  return s
}

export function reset(s,i=s.region){
  if(s.hook>=0)s.bells[s.hook]=bell(s.hook)
  if(i<6&&!s.done.includes(i))s.bells[i]=bell(i)
  const [,x,y]=zones[i]
  Object.assign(s,body(x,y),{region:i,ttl:0,pulse:0,hook:-1,follow:false,calf:pt(49,3),beat:0,run:0,clock:0,dash:0,grace:0,quiet:i===3?4:0,stun:0,flash:0,ring:0})
  s.rev++
}

export function tell(s,n,voice='chime'){
  s.note=n;s.ttl=2.1;s.events.push(voice)
}

export function open(s,i){
  if(i===2)return s.ray
  if(i===1||i===5)return (i===1?[0,1,2]:score).every(j=>s.lit.includes(j))
  return true
}

export function hook(s){
  if(s.hook>=0){s.hook=-1;tell(s,'Cable released','low');return}
  const i=s.bells.findIndex((b,i)=>!s.done.includes(i)&&distance(s,b)<6.5)
  if(i<0)return tell(s,'Move closer to a bell','low')
  if(!open(s,i))return tell(s,zones[i][5],'low')
  s.hook=i;tell(s,'Cable locked','hook')
}

export function jelly(s,i){
  return pt(-73+10*i,-37+5.5*Math.sin(s.t*1.36+i*2.3))
}

export function pulse(s){
  if(s.pulse>0)return
  s.origin=pt(s.x,s.y)
  if(s.region<6&&!s.pearls.includes(s.region)){
    const shell=shells[s.region],dist=distance(s,shell)
    if(dist>5&&dist<32)tell(s,arrow(s,shell,'Faint echo'))
  }
  s.pulse=.68;s.events.push('pulse')
  if(Math.abs(s.x)<10&&Math.abs(s.y+38)<12){s.quiet=6;tell(s,'Vent asleep for 6 seconds')}
  if([0,1,2].some(i=>distance(s,jelly(s,i))<10)){s.stun=5;tell(s,'Jellies asleep for 5 seconds')}
  if(!s.ray&&!s.follow&&distance(s,s.calf)<6){s.follow=true;tell(s,'Calf following • stay within 12 m')}
  pipes.forEach((p,i)=>{
    if(distance(s,p)>5||s.lit.includes(i))return
    if(i>=3&&i!==score.find(j=>!s.lit.includes(j))){
      s.lit=s.lit.filter(j=>j<3);tell(s,'Try high, low, middle','low')
    }else{
      s.lit.push(i);tell(s,open(s,i<3?1:5)?'The bell is free':'Pipe singing','note'+i)
    }
    s.rev++
  })
  shells.forEach((p,i)=>{
    if(distance(s,p)<5&&!s.pearls.includes(i)){
      s.pearls.push(i);s.rev++
      tell(s,['','Pearl 1 • six hide in the reefs','Two pearls • one more for twin screws','Twin screws • faster tows','Pearl 4 • a small voice answers','One lost voice remains','Six pearls • a second whale stirs'][s.pearls.length],'ring')
    }
  })
  if(s.region===6&&!s.awake&&s.done.length===6&&distance(s,stars[s.beat])<4.6){
    s.beat++;s.flash=1
    if(s.beat===3){
      s.awake=true;s.flash=4;s.rev++;tell(s,'Leviathan sings again','win')
    }else tell(s,'Heartbeat '+s.beat+' / 3','ring')
  }
  if(s.awake&&!s.run&&distance(s,course[0])<5){
    s.run=1;s.clock=0;tell(s,'Beat 13.60 s • pulse just after a gate')
  }else if(s.run&&s.grace){
    s.dash=.72;s.grace=0;tell(s,'Jet stream!','hook');s.ttl=.55
  }
  for(const i of s.done)if(distance(s,s.bells[i])<5){
    s.ring=2;s.last=i;tell(s,zones[i][0]+' • '+['D','E','G','A','B','D′'][i],'note'+i)
  }
}

function arrow(s,p,label,r=5){
  const d=distance(s,p)
  if(d<=r)return label
  let dest=p
  for(const [top,bottom,step] of [[-10,-23,64],[-48,-62,0]]){
    if((s.y>bottom-1&&p.y<=bottom-1)||(s.y<top+1&&p.y>=top+1)){
      const x=step?Math.max(-64,Math.min(64,Math.round(s.x/64)*64)):0
      if(Math.abs(s.x-x)>5){dest=pt(x,s.y);break}
      dest=pt(s.x,p.y<bottom?bottom-3:top+3);break
    }
  }
  const icon='→↗↑↖←↙↓↘'[(Math.round(Math.atan2(dest.y-s.y,dest.x-s.x)*4/Math.PI)+8)%8]
  return icon+' '+label+' · '+Math.round(d)+' m'
}

export function cue(s){
  const i=s.region
  if(s.hook>=0){
    if(s.hook===3&&s.x<10&&s.x>-10&&!s.quiet)return 'Pulse to calm the vent'
    if(s.hook===4&&s.x<-47&&!s.stun)return 'Pulse near red jellies'
    return arrow(s,s.bells[s.hook].dock,'Tow to ring',0)
  }
  if(i===3&&Math.abs(s.x)<8&&s.y<-29&&s.y>-49&&!s.quiet)return 'Pulse • calm the vent'
  if(i===6){
    if(!s.awake)return s.done.length<6?arrow(s,pt(0,-37),'Find six bells'):arrow(s,stars[s.beat],'Pulse star',4.6)
    return s.run?(s.grace?'Pulse! ':s.clock.toFixed(1)+' s  ')+arrow(s,course[s.run],'Gate '+s.run+'/7',0):arrow(s,course[0],'Pulse to race')
  }
  if(!open(s,i)){
    if(i===2)return s.follow?arrow(s,home,'Lead calf home',0):arrow(s,s.calf,'Pulse near calf',6)
    let left=(i===1?[0,1,2]:score).filter(j=>!s.lit.includes(j))
    return arrow(s,pipes[left[0]],i===1?'Pulse pipe':('Pulse '+['low','mid','high'][left[0]-3]),5)
  }
  if(!s.done.includes(i))return arrow(s,s.bells[i],'Hook bell',6.5)
  if(s.done.length===6)return arrow(s,pt(0,-76),s.awake?'Whale race':'Wake whale')
  const j=s.bells.findIndex((b,k)=>!s.done.includes(k))
  return arrow(s,s.bells[j],zones[j][0])
}

function travel(p,h,r){
  p.x+=p.vx*h;p.y+=p.vy*h
  p.x=Math.min(95,Math.max(-95,p.x));p.y=Math.min(11,Math.max(-87,p.y))
  for(const [l,u,d,t] of shelves){
    if(p.x<l-r||p.x>u+r||p.y<d-r||p.y>t+r)continue
    const edges=[p.x-l+r,u+r-p.x,p.y-d+r,t+r-p.y],min=Math.min(...edges)
    if(min===edges[0]||min===edges[1]){p.x+=min===edges[0]?-min:min;p.vx=0}
    else{p.y+=min===edges[2]?-min:min;p.vy=0}
  }
}

export function drive(s,x,y,h){
  s.t+=h;s.ttl-=h;s.pulse=Math.max(0,s.pulse-h)
  for(const k of ['stun','quiet','flash','ring','grace','dash'])s[k]=Math.max(0,s[k]-h)
  const speed=(s.hook<0?s.dash?23:15:s.pearls.length>=3?12.5:10)/Math.max(1,Math.hypot(x,y))
  s.vx+=(speed*x-s.vx)*6*h;s.vy+=(speed*y-s.vy)*6*h
  if(Math.abs(s.vx)>1)s.face=Math.sign(s.vx)
  const vent=p=>Math.abs(p.x)<5&&p.y>-48&&p.y<-26&&!s.quiet
  if(vent(s))s.vy+=h*63
  travel(s,h,1)
  let region=s.y<-55?6:(s.y<-16?3:0)+(s.x<-32?1:s.x>32?2:0)
  if(s.region!==region){
    s.region=region;s.rev++
    if(!s.visited.includes(region)){s.visited.push(region);tell(s,zones[region][0])}
    if(region!==6){s.run=s.dash=s.grace=0;s.beat=0}
  }
  if(s.follow){
    const d=distance(s,s.calf)
    if(d>12){s.follow=false;s.calf=pt(49,3);tell(s,'Calf returned • swim in bursts','low')}
    else{
      const k=Math.min(3,11/Math.max(d,.01))*h
      s.calf.x+=(s.x-s.calf.x)*k;s.calf.y+=(s.y-s.calf.y)*k
      if(distance(s.calf,home)<5){
        s.follow=false;s.ray=true;s.rev++;tell(s,'Family reunited • bell free','ring')
      }
    }
  }
  if(s.run){
    s.clock+=h
    if(distance(s,course[s.run])<3.8){
      s.events.push('note'+s.run);s.grace=.86
      if(++s.run===course.length){
        s.best=Math.min(s.best||Infinity,s.clock);s.run=0;s.grace=s.dash=0;s.rev++
        tell(s,(s.clock<=rivalTime?'Gold wake • ':'Whale wins • ')+s.clock.toFixed(2)+' s','win');s.ttl=4
      }
    }
  }
  s.bells.forEach((b,i)=>{
    if(s.done.includes(i))return
    // A bell dropped in a different reef drifts home, so its quest stays local.
    if(i!==s.hook&&(Math.abs(b.x-zones[i][1])>31||Math.abs(b.y-zones[i][2])>17)){
      s.bells[i]=bell(i);tell(s,'Loose bell returned to '+zones[i][0]);return
    }
    // Stronger magnetic pull in the mouth of the cradle, weaker at the rim.
    if(i===s.hook&&distance(b,b.dock)<5.4){
      const attract=16*(5.4-distance(b,b.dock))
      b.vx+=(b.dock.x-b.x)*attract*h
      b.vy+=(b.dock.y-b.y)*attract*h
    }
    if(i===s.hook){
      const d=distance(s,b),k=Math.max(0,45*(1-2.95/Math.max(d,.1)))
      b.vx+=((s.x-b.x)*k-b.vx*5)*h
      b.vy+=((s.y-b.y)*k-b.vy*5-19)*h
      if(vent(b))b.vy+=160*h
      if(d>8){s.hook=-1;tell(s,'Cable slipped • hook again','low')}
      if(!s.stun&&[0,1,2].some(j=>distance(b,jelly(s,j))<3)){
        s.hook=-1;tell(s,'Cable cut • pulse the jelly','low')
      }
    }else{b.vx*=1-4*h;b.vy*=1-4*h}
    travel(b,h,.96)
    if(distance(b,b.dock)<2.85){
      Object.assign(b,body(b.dock.x,b.dock.y));s.done.push(i);s.rev++;s.ring=2;s.last=i
      if(s.hook===i)s.hook=-1
      tell(s,s.done.length===6?'Six voices • dive under Cinder Works':zones[i][0]+' sings','ring')
    }
  })
}
