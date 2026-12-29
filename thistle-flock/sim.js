// North is +y in simulation, -Z in Three. All lengths are metres.
export const zones=[
 ['Honey Croft',0,0,'Bark from behind',4],
 ['Barley Mill',-52,0,'Bark by the mill to lift the bar',5],
 ['Apple Brae',52,0,'Wake each sleepy group with a bark',6],
 ['Rushwater',-52,52,'Lead them through the rushes',6],
 ['Singing Stones',0,52,'Call by the tall, short, then middle stone',5],
 ['Fox Hollow',52,52,'Bark at the fox before it scatters them',7],
 ['Wick Light',-52,104,'Call at the lantern, then catch all four sparks',0],
 ['Hare Downs',52,104,'Bark by the hare and chase the hoops',0],
 ['Star Keep',0,104,'Light both beacons and bring six flocks home',8]
]
export const height=(x,y)=>.38*Math.sin(x*.17)+.29*Math.sin(y*.24)+.35*Math.cos(x*.11+y*.08)
 +3.8*Math.exp(-((y-52)**2+x*x)/470)+6*Math.exp(-((104-y)**2+x*x)/780)+1.3*Math.sin(x*.041+y*.05)
export const cairns=[[-17,-12],[-17,13],[17,-10],[16,16],[16,-16],[-18,13]]
export const stones=[[-10,1,3.6],[0,-6,1.5],[10,1,2.5]]
export const paths=[
 [[0,0],[-13,9],[4,16],[15,1],[2,-12]],
 [[0,0],[14,8],[0,17],[-14,8],[-14,-9],[3,-16],[16,-7],[0,0]]
]
const limit=(x,a,b)=>Math.min(b,Math.max(a,x))
const actor=(x,y)=>({x,y,vx:0,vy:0,angle:0})
export const distance=(a,x,y)=>Math.hypot(x-a.x,y-a.y)
export function region(x,y){
  const r=limit(Math.round(y/52),0,2)
  return [[1,0,2],[3,4,5],[6,8,7]][r][limit(Math.round(x/52)+1,0,2)]
}
export const ready=s=>s.done.length>=8
const need=s=>s.region===8&&!ready(s)
export const locked=s=>need(s)||(!s.done.includes(s.region)&&((s.region===1&&!s.mill)||(s.region===4&&s.song<3)))
export const count=s=>s.banked[s.region]
export function record(s){
  const {day,times,banked,visited,found,best,region,beacons}=s
  return {day,times,banked,visited,found,best,region,beacons}
}
export function fresh(data={}){
  const valid=(a,n)=>Array.isArray(a)?[...new Set(a.filter(v=>Number.isInteger(v)&&v>=0&&v<n))]:[]
  const visited=valid(data?.visited,9)
  if(!visited.includes(0))visited.push(0)
  const banked=zones.map((z,i)=>limit(Number.isInteger(data?.banked?.[i])?data.banked[i]:0,0,z[4]))
  const beacons=valid(data?.beacons,2)
  const done=zones.flatMap((z,i)=>(z[4]?banked[i]===z[4]:beacons.includes(i-6))?[i]:[])
  if(done.length<9&&done.includes(8)){banked[8]=0;done.splice(done.indexOf(8),1)}
  const s={day:!!data?.day,t:0,rev:0,banked,visited,done,beacons,found:valid(data?.found,6),events:[],
    times:zones.map((z,i)=>Number.isFinite(data?.times?.[i])&&data.times[i]>0?data.times[i]:0),
    best:[0,1].map(i=>Number.isFinite(data?.best?.[i])&&data.best[i]>0?data.best[i]:0)}
  reset(s,visited.includes(data?.region)?data.region:0)
  return s
}
export function reset(s,i=s.region){
  const [,x,y]=zones[i]
  Object.assign(s,actor(x,y))
  enter(s,i)
}
function enter(s,i){
  const [,x,y,,n]=zones[i],safe=s.banked[i]
  if(!s.visited.includes(i))s.visited.push(i)
  Object.assign(s,{region:i,wave:0,call:0,dash:0,ttl:0,home:safe,mill:safe>0,song:safe?3:0,fox:0,
    chase:0,elapsed:0,boost:0,burst:0,replay:false,flock:[]})
  s.rev++
  for(let j=0;j<n;j++){
    let a=(j-(n-1)/2)*1.4,b=4+j%2*1.4
    if(i===1){a=j<3?-10+j*1.6:8+(j-3)*1.7;b=-6+j%2*2}
    if(i===2){a=(j<3?-11:11)+j%3*1.55-1.5;b=3+j%2*2}
    if(i===3){a=3*(j-2.5);b=-13+j%2*3}
    if(i===4){a=(j-2)*2.4;b=5}
    if(i===5){a=(j-3)*1.9;b=-7+j%2*1.7}
    if(i===8){a=Math.cos(j*Math.PI/4)*13;b=Math.sin(j*Math.PI/4)*10}
    const pen=[x+((j%4)-1.5)*1.93,y+16+(j>>2)*2]
    s.flock.push({...actor(...(j<safe?pen:[x+a,y+b])),pen,safe:j<safe,sleep:i===2&&j>=safe,rush:0,follow:0})
  }
}
export function replay(s){
  reset(s)
  s.replay=true;s.home=0
  s.flock.forEach((a,j)=>Object.assign(a,actor(zones[s.region][1]+(j%4-1.5)*2.5,zones[s.region][2]-8+4*(j>>2)),{safe:false}))
}
function message(s,note,sound='ding',ttl=2.2){
  s.ttl=ttl;s.note=note;s.events.push(sound)
}
export function foxPos(s){return [52+7*Math.sin(1.2*s.t),52+(s.fox>0?21:3)]}
function race(s,k){
  s.chase=1;s.elapsed=0;message(s,k?'Follow the hoops!':'Catch the sparks!','ring',1)
}
export function bark(s){
  const [,x,y]=zones[s.region]
  s.wave=.5;s.events.push('bark')
  if(s.region===7&&distance(s,x,y)<4&&!s.chase)return race(s,1)
  if(s.chase&&s.boost>0){s.boost=0;s.dash=.65;return}
  if(s.region===1&&distance(s,x-13,y+7)<6&&!s.mill){
    s.mill=true;message(s,'Sails turning • gate open','ring')
  }
  if(s.region===5&&distance(s,...foxPos(s))<11){
    s.fox=14;message(s,'Fox in retreat • 14 s','ring')
  }
  if(need(s))return
  s.call=0
  for(const a of s.flock){
    let d=distance(a,s.x,s.y)
    if(a.safe||d>10)continue
    if(a.sleep){a.sleep=false;message(s,'Wide awake • call them over');continue}
    const dx=a.x-s.x,dy=a.y-s.y
    // Bias the flight cone toward the pen when pushing in its general direction.
    const dot=(dx*(x-a.x)+dy*(y+15-a.y))/(d*distance(a,x,y+15)||1)
    const blend=limit(dot*1.23,0,1)*.76
    const tx=dx*(1-blend)+(x-a.x)*blend,ty=dy*(1-blend)+(y+15-a.y)*blend
    const f=10/(Math.hypot(tx,ty)||1)
    a.vx=f*tx;a.vy=f*ty;a.rush=1.11;a.follow=0
  }
}
export function call(s){
  const i=s.region,[,x,y]=zones[i]
  if(s.home>0&&s.home===s.flock.length&&distance(s,x,y+16)<9){
    s.burst=1.3;message(s,zones[i][0]+' • flock chorus','chorus');return
  }
  s.call=5.5;s.events.push('call')
  if(i===6&&distance(s,x,y)<4&&!s.chase)return race(s,0)
  if(i<6&&!s.found.includes(i)){
    const [u,v]=cairns[i]
    if(distance(s,x+u,y+v)<4.4){
      s.found.push(i);s.rev++;s.burst=1
      message(s,['A voice in the cairn','Two lost voices','Long whistle • reach 24 m','Four lost voices','One voice left','Midnight joins the flock!'][s.found.length-1],'win')
    }
  }
  if(i===4&&locked(s)){
    const k=stones.findIndex(([a,b])=>distance(s,x+a,y+b)<4.4)
    if(k!==-1){
      s.song=k===s.song?s.song+1:0
      message(s,['Try tall first','Now the shortest','Now the middle','Song complete • gate open'][s.song],s.song?'note'+k:'miss')
    }
  }
  for(const a of s.flock)if(!need(s)&&!a.sleep&&!a.safe&&distance(a,s.x,s.y)<(s.found.length>=3?24:17)){
    a.follow=s.call;a.rush=0
  }
}
function move(a,x,y,dt){
  a.vx+=(x-a.vx)*dt*11;a.vy+=(y-a.vy)*dt*11
  a.x=limit(a.x+a.vx*dt,-76,76);a.y=limit(a.y+a.vy*dt,-24,128)
  if(Math.hypot(a.vx,a.vy)>.25){
    const d=Math.atan2(-a.vx,a.vy)-a.angle
    a.angle+=Math.atan2(Math.sin(d),Math.cos(d))*dt*14
  }
}
function separate(a,x,y,r){
  const d=distance(a,x,y)
  if(d>0&&d<r){
    a.x=x+(a.x-x)*r/d;a.y=y+(a.y-y)*r/d
  }
}
function fence(a,x,y){
  const dx=a.x-x,dy=a.y-y
  if(Math.abs(dx)<5.48&&dy>13.95&&dy<20.48){
    if(Math.abs(dx)>4.52)a.x=x+Math.sign(dx)*(Math.abs(dx)>5?5.5:4.5)
    else if(dy>19.52)a.y=y+(dy>20?20.5:19.5)
  }
}
function score(s){
  if(!s.done.includes(s.region))s.done.push(s.region)
  s.rev++;s.burst=1.6
  message(s,s.region===8?'Home at last • the stars return':ready(s)?'Star Keep opens!':zones[s.region][0]+' • lantern lit','win',3)
}
function runRace(s,x,y,dt){
  if(!s.chase)return
  const k=s.region-6,[u,v]=paths[k][s.chase]
  s.elapsed+=dt
  if(s.elapsed>(k?18:13)){
    s.chase=0;message(s,'Time up • return to the start','miss');return
  }
  if(distance(s,x+u,y+v)<3.25){
    s.boost=1.7;s.events.push('ring')
    if(++s.chase===paths[k].length){
      s.chase=0
      if(!s.beacons.includes(k))s.beacons.push(k)
      if(!s.best[k]||s.best[k]>s.elapsed)s.best[k]=s.elapsed
      score(s);s.note+=' • '+s.elapsed.toFixed(2)+' s'
    }
  }
}
export function drive(s,x,y,dt){
  s.t+=dt
  for(const key of ['ttl','wave','call','fox','boost','dash','burst'])s[key]=Math.max(0,(s[key]||0)-dt)
  const i=s.region,[,u,v,,n]=zones[i]
  const speed=s.dash?16:s.call&&n?8.3:10.6
  const f=speed/Math.max(1,Math.hypot(x,y));move(s,x*f,y*f,dt)
  if(region(s.x,s.y)!==i){enter(s,region(s.x,s.y));return}
  if(i===6)separate(s,-61,115,2.72)
  if(!n){runRace(s,u,v,dt);return}
  fence(s,u,v)
  if(i===4)for(const [a,b] of stones)separate(s,u+a,v+b,1.36)
  if(i===1)separate(s,-65,10,2.78)
  if(i===8&&s.y>125&&Math.abs(s.x)<10)s.y=125
  if(i<6)separate(s,u+cairns[i][0],v+cairns[i][1],1.16)
  if(s.replay)s.elapsed+=dt
  if(need(s))return
  const fox=i===5&&!s.fox?foxPos(s):null
  for(const a of s.flock){
    const dx=s.x-a.x,dy=s.y-a.y,d=Math.hypot(dx,dy)||.01
    a.rush-=dt;a.follow-=dt
    if(a.safe){
      const avoid=Math.max(0,1.65-d)
      move(a,(a.pen[0]-a.x)*2-avoid*dx/d*6,(a.pen[1]-a.y)*2-avoid*dy/d*6,dt);continue
    }
    if(a.sleep)continue
    let px=0,py=0
    if(fox&&distance(a,...fox)<6){
      px=(a.x-fox[0])*2;py=(a.y-fox[1])*2;a.rush=0
    }else if(a.rush>0){px=a.vx;py=a.vy}
    else{
      const k=a.follow>0?limit((d-1.55)*3,-3,10):d<2.6?-4:0
      px=k*dx/d;py=k*dy/d
      for(const b of s.flock)if(a!==b&&!b.safe){
        const r=distance(a,b.x,b.y)||.01
        if(r<1.58){px+=(a.x-b.x)*(1.58-r)*7/r;py+=(a.y-b.y)*(1.58-r)*7/r}
      }
      if(i===3&&Math.abs(a.y-v)<5){px=px*.55+2.1;py*=.54}
    }
    move(a,px,py,dt)
    if(i===4)for(const [x,y] of stones)separate(a,u+x,v+y,1.22)
    a.x=limit(a.x,u-22,u+22);a.y=limit(a.y,v-22,v+19)
    if(a.y>v+13.3){
      if(!locked(s)&&Math.abs(a.x-u)<5.2){
        a.safe=true;s.home++;s.events.push('ring')
        if(!s.replay){s.banked[i]++;s.rev++}
        if(s.home===n){
          if(s.replay){s.replay=false
            if(!s.times[i]||s.times[i]>s.elapsed){s.times[i]=s.elapsed;s.rev++}
            message(s,'Roundup • '+s.elapsed.toFixed(2)+' s','win');s.burst=1}
          else score(s)
        }
      }else {a.y=v+13.3;a.vy=0}
    }
  }
}
export function target(s){
  const i=s.region,[,x,y,,n]=zones[i]
  if(n&&s.home===n&&Math.abs(s.x-x)<5&&s.y-y>13.3&&s.y-y<20)
    return [x,y+10,'Exit between flags']
  if(!n&&!s.chase&&s.done.includes(i)&&distance(s,x,y)<4)return [x,y,i===6?'Call to retry':'Bark to retry']
  if(!n&&(!s.done.includes(i)||s.chase)){
    const [a,b]=paths[i-6][s.chase]
    return [x+a,y+b,s.chase?(i===6?'Spark':'Hoop'):i===6?'Call at the light':'Bark by the hare']
  }
  if(i<6&&!s.found.includes(i)&&distance(s,x+cairns[i][0],y+cairns[i][1])<7)
    return [x+cairns[i][0],y+cairns[i][1],'Call by the cairn']
  if(!need(s)&&s.home<n){
    if(locked(s)){
      if(i===1)return [x-13,y+7,'Bark at mill']
      const [a,b]=stones[s.song];return [x+a,y+b,'Call • '+['tall','short','middle'][s.song]]
    }
    if(i===5&&!s.fox)return [...foxPos(s),'Bark at fox']
    const a=s.flock.filter(a=>!a.safe).sort((a,b)=>Number(b.sleep)-Number(a.sleep)||distance(a,s.x,s.y)-distance(b,s.x,s.y))[0]
    if(a.sleep||a.follow<=0&&(distance(s,a.x,a.y)>7||s.y>a.y))return [a.x,a.y,a.sleep?'Wake • bark':'Call the flock']
    return [x,y+15,a.follow>0?'Lead through flags':'Bark from behind']
  }
  let next=zones.map(([name,x,y],k)=>[x,y,name,k]).filter(t=>!s.done.includes(t[3])&&(t[3]!==8||ready(s)))
  if(next.length)return next.sort((a,b)=>distance(s,...a)-distance(s,...b))[0]
  if(s.found.length<6){
    let k=cairns.findIndex((c,j)=>!s.found.includes(j))
    return [zones[k][1]+cairns[k][0],zones[k][2]+cairns[k][1],'Lost voice • call']
  }
  return n?[x,y+14,'Call for a chorus']:[x,y,i===6?'Call to retry':'Bark to retry']
}
export function cue(s){
  const [x,y,label]=target(s)
  const d=distance(s,x,y),a=Math.round(Math.atan2(x-s.x,y-s.y)*4/Math.PI)
  return (d<3?'':Array.from('↑↗→↘↓↙←↖')[(a+8)%8]+' '+Math.round(d)+' m   ')+label
}
