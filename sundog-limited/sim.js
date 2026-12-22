export const towns=['Sage Well','Red Mine','Cotton Mill','Glass Lake','Ironworks','Bell Ranch','Star Dome','Kite Port','Sun Crown']
export const span=600, radius=span*2/Math.PI
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
export const smooth=x=>(x=clamp(x),x*x*(3-2*x))
export function curve(d,lane){
 const a=d/radius,u=((d%span)+span)%span
 const fork=smooth((u-60)/205)*smooth((540-u)/158)
 const r=radius+lane*fork*(72+10*Math.sin(d*.025))
 const y=22+8*Math.sin(a*3)+4*Math.cos(a*6)+fork*(lane===0?88:lane*(9+6*Math.cos(a*4)))
 return [r*Math.cos(a),y,-r*Math.sin(a)]
}
export function rate(d,lane){
 const p=curve(d-.2,lane),q=curve(d+.2,lane)
 return Math.hypot(...p.map((x,i)=>q[i]-x))/.4
}

export const cargo=['Water','Copper','Cloth','Glass','Bearings','Silk','Charts','Mail']
export const to=[2,3,5,4,6,7,1,0]
export const jobs=['Whistle at both bells','Cross at 95+ km/h','Coast through the grove','Keep below 75 km/h','Hit all three bells','Coast past the herd','Hold 50–90 km/h','Beat the 7s airship','Play the sun bells']
export const index=s=>s.lane?2*s.sector+(s.lane>0?1:0):8
export const track=s=>s.sector*span+s.u
export const bells=i=>i===0?[140,238]:i===4?[113,179,245]:i===8?[113,185,255]:[]
export const ready=s=>s.sent.length>=4&&s.stamps.length>=3
export const full=s=>s.sent.length===8&&s.stamps.length===9
export function fresh(data){
 let s={t:0,travel:0,note:'',ttl:0,events:[],rev:0,next:0,sector:0,lane:-1,best:0}
 for(const key of ['visits','sent','loads','stamps']){
 const list=data?.[key]
 s[key]=Array.isArray(list)?[...new Set(list.filter(n=>Number.isInteger(n)&&n>=0&&n<(['sent','loads'].includes(key)?8:9)))]:[]
 }
 s.starKey=s.visits.includes(6)&&data?.starKey===true
 s.night=s.starKey&&data?.night===true
 s.lights=s.starKey&&Array.isArray(data?.lights)?[...new Set(data.lights.filter(n=>Number.isInteger(n)&&n>=0&&n<9))]:[]
 if([0,1,2,3].includes(data?.next))s.sector=data.next
 if(data?.best>0&&Number.isFinite(data.best))s.best=data.best
 s.next=s.sector
 reset(s,s.sector,auto(s,s.sector))
 return s
}
export function record({visits,sent,loads,stamps,next,best,night,starKey,lights}){return {visits,sent,loads,stamps,next,best,night,starKey,lights}}
export function reset(s,sector=s.sector,lane=s.lane){
 Object.assign(s,{sector,lane,u:0,v:0,queued:0,launch:0,stopped:false,failed:false,hit:0,ttl:0,elapsed:0,checked:false,run:0,lap:0,complete:sector===0})
}
export function say(s,str,sound='bell'){
 s.note=str;s.ttl=2.45;s.events.push(sound)
}
function award(s){
 let i=index(s)
 if(!s.stamps.includes(i)){s.stamps.push(i);s.rev++}
 say(s,'★ '+towns[i]+' stamp','win')
}
export function whistle(s){
 s.events.push('whistle')
 const id=index(s)
 if(s.stopped&&id===6&&s.v<1&&s.u<372){
 s.starKey=true;s.night=!s.night;s.rev++
 say(s,s.night?'Night mail • whistle at falling stars':'Daylight returns','final')
 }else if(s.night&&Math.abs(s.u-469)<25&&!s.lights.includes(id)){
 s.lights.push(id);s.rev++
 say(s,s.lights.length===3?'Comet lanterns lit!':'Falling star '+s.lights.length+' of 9','win')
 }
 const b=bells(index(s)),target=b[s.hit]
 if(Math.abs(target-s.u)<=19){
 s.hit++
 if(s.hit===b.length)award(s)
 else say(s,'Bell '+s.hit+' of '+b.length)
 }
}
function challenge(s,gas,dt){
 const i=index(s),u=s.u
 if(u<82||s.failed||s.checked)return
 s.elapsed+=dt
 if(bells(i).length){
 if(u>bells(i)[s.hit]+19)s.failed=true
 if(s.hit===bells(i).length)s.checked=true
 }else{
 if(u>=145&&u<=242){
 const speed=s.v*3.6
 if(i===1&&speed<94.5||[2,5].includes(i)&&Math.abs(gas)>.08||i===3&&speed>75||i===6&&(speed<49.5||speed>90.5))s.failed=true
 }
 if(u>242){
 if(i===7&&s.elapsed>7)s.failed=true
 if(!s.failed)award(s)
 s.checked=true
 }
 }
 if(s.failed)say(s,'Stamp missed · freight still welcome','miss')
}
function arrive(s){
 const i=index(s)
 s.v=0;s.stopped=true;s.launch=Math.abs(s.u-356)<6?2.6:0
 if(!s.visits.includes(i))s.visits.push(i)
 if(i===8){
 say(s,'Sun Crown • the mail fleet is flying!','final')
 }else{
 const source=s.loads.find(n=>to[n]===i)
 if(source!=null){
 s.loads.splice(s.loads.indexOf(source),1)
 if(!s.sent.includes(source))s.sent.push(source)
 }
 if(!s.sent.includes(i)&&!s.loads.includes(i))s.loads.push(i)
 say(s,(source!=null?cargo[source]+' delivered! ':'')+(s.loads.includes(i)?cargo[i]+' → '+towns[to[i]]:'Depot served'),'win')
 }
 s.next=(s.sector+1)%4;s.rev++
}
export function drive(s,gas,side,dt){
 gas=clamp(gas,-1,1)
 s.t+=dt;s.ttl-=dt
 if((s.stopped||s.u>370)&&side)s.queued=Math.sign(side)
 if(s.lane&&s.u<60&&side)s.lane=Math.sign(side)
 let d=track(s),k=rate(d,s.lane),slope=(curve(d+1,s.lane)[1]-curve(d-1,s.lane)[1])/(2*k)
 if(s.v>0&&s.launch>0)s.launch=Math.max(0,s.launch-dt)
 s.v=clamp(s.v+dt*(gas>0?(10+(s.launch>0?6:0)+4*clamp(1-s.v/10))*gas:gas<0?18*gas:-.8)-dt*(s.v||gas>0?20*slope:0),0,s.stamps.length>=2?39:34)
 if(s.v<.2&&gas<=0)s.v=0
 if(s.v>0||s.run>0)s.run+=dt
 s.u+=s.v*dt/k;s.travel+=s.v*dt
 challenge(s,gas,dt)
 if(!s.stopped&&Math.abs(s.u-356)<=15&&s.v<1)arrive(s)
 if(s.u>=span){
 let complete=s.complete,u=s.u-span,speed=s.v,lap=s.lap+s.run,n=(s.sector+1)%4
 if(n===0&&s.lap>0&&s.complete&&(!s.best||lap<s.best)){s.best=lap}
 const l=s.queued||auto(s,n)
 reset(s,n,l);if(!n&&s.best===lap)say(s,'Circuit record '+lap.toFixed(2)+'s','win');s.complete=n?complete:true;s.u=u;s.v=speed;s.lap=n?lap:0;s.next=n;s.rev++
 }
}
const auto=(s,n)=>s.loads.some(i=>to[i]===2*n+1)?1:-1
export function cue(s){
 const i=index(s),u=s.u
 if(u<60)return (s.lane===0?'Sky line':('← '+towns[2*s.sector]+'  /  '+towns[2*s.sector+1]+' →'))+' · '+Math.ceil(60-u)
 if(s.night&&u>397&&u<494&&!s.lights.includes(i))return u>444?'Whistle for the star!':'Falling star in '+Math.ceil(444-u)+' m'
 if(s.stopped){
 if(s.v<1&&i===6&&u<372)return 'The dome answers a whistle…'
 if(s.v<1)return s.visits.includes(8)&&i===8?'Fleet launched • steam down the ridge':ready(s)?'Orders → Sun Crown':(s.launch?'Bullseye! Fast start':'Steam to depart')+' • check Orders'
 const n=(s.sector+1)%4,l=s.queued||auto(s,n)
 return (s.launch?'Boost! ':'')+'Next '+(l<0?'← ':'→ ')+towns[n*2+(l>0?1:0)]+' · '+Math.ceil(660-u)+' m'
 }
 if(u>371)return 'Missed • Retry or roll on'
 if(u<267&&!s.checked&&!s.failed){
 let b=bells(i)[s.hit]
 if(b)return Math.abs(b-u)<=19?'Whistle now!':'Whistle in '+Math.ceil(b-19-u)+' m'
 if(i===7)return 'Beat the airship · '+Math.max(0,7-s.elapsed).toFixed(1)+' s'
 return jobs[i]+(u<145?' in '+Math.ceil(145-u)+' m':' • now')
 }
 let gap=(356-u)*rate(track(s),s.lane)
 if(Math.abs(u-356)<=15)return 'Brake to a stop!'
 return (gap<=(s.v*s.v/36+6)?'Brake!':gap<75?'Ease off':'Stop at platform')+' · '+Math.round(gap)+' m'
}
