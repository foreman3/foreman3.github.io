const {sin,cos,hypot,exp,PI}=Math
export const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
export const gardens=[
 ['Honey Hollow',0,0,'Feed four buds. White daisies fill three pollen baskets.','A rush of gold travels up the hill.'],
 ['Mirror Pond',-87,3,'Skim blue dew and carry each drop to the thirsty lotus. Rush spills water.','The lotus draws a spring from the ground.'],
 ['Kite Ridge',87,6,'Fly the copper hoops in order before the breeze dies. Hold Rush on the straights.','The ridge wind now carries you farther.'],
 ['Bellwood',-81,-81,'Ring the hanging bells in the snail’s order. One is west, two north, three east.','A little choir joins the garden song.'],
 ['Briar Maze',82,-84,'Rush through three spider webs to free the captive bees. Avoid the rolling burrs.','The rescued bees follow your flight.'],
 ['Paintbox',0,86,'Brush a pigment flower, then touch the matching striped buds. Ruby, blue and violet use one, two and three dots.','The field goes wild with color.'],
 ['Sunspire',0,-116,'Wake all six gardens, then spiral up the crown through seven sparks.','The sun returns. The night garden is yours.']
].map(([name,x,z,guide,reward],id)=>({name,x,z,guide,reward,id}))
const hill=(x,z,a,b,w)=>exp(-((x-a)**2+(z-b)**2)/w**2)
export function land(x,z){
 let slope=sin(x*.065)*cos(z*.055)*1.6+sin(z*.105)*.72
 return (1-hill(x,z,-87,3,34))*(slope+17*hill(x,z,96,6,45)+24*hill(x,z,0,-123,47)+8*hill(x,z,-75,-87,29))-2*hill(x,z,-87,3,23)
}
export const nearest=(s,list)=>list.reduce((a,b)=>!a||dist(s,b)<dist(s,a)?b:a,null)
export const points=[]
function plot(area,type,coords){
 return coords.map(([x,z,color],i)=>{
 const p={x,z,color,i,area,type,id:points.length};points.push(p);return p
 })
}
const daisies=plot(0,'daisy',[[0,0],[-22,-17],[26,-13]])
const buds=plot(0,'bud',[[0,-13],[17,-25],[-13,-31],[-26,1]])
const dew=plot(1,'dew',[[-66,8],[-94,23],[-108,-9]])
const [lotus]=plot(1,'lotus',[[-87,3]])
export const gates=plot(2,'gate',[[54,-2],[70,-13],[94,-15],[116,1],[100,22],[82,28],[65,14],[80,1]])
const bells=plot(3,'bell',[[-99,-80],[-81,-99],[-63,-80]])
const webs=plot(4,'web',[[64,-65],[102,-76],[80,-106]])
const dyes=plot(5,'dye',[[-25,69,0],[25,69,1],[0,105,2]])
const paints=plot(5,'paint',[[12,88,0],[32,98,0],[-19,95,1],[-36,82,1],[0,67,2],[20,110,2]])
const sparks=plot(6,'spark',Array.from({length:7},(_,i)=>[sin(i*1.22)*(35-i*4),-116+cos(i*1.22)*(35-i*4)]))
const [crown]=plot(6,'crown',[[0,-116]])
export const pearls=plot(7,'pearl',[[29,24],[-125,15],[123,35],[-114,-111],[113,-121],[-38,119]])
// Moonlight reveals a living constellation. Each firefly follows its own orbit.
export const lights=plot(8,'firefly',[[-49,43],[-117,-41],[-39,-119],[40,-57],[103,64],[1,125]])
export function firefly(p,t){
 return {...p,x:p.x+6*cos(t*.74+p.i),z:p.z+5*sin(t*1.06+p.i)}
}
export const bur=Array.from({length:5},()=>({x:0,z:0}))
export const order=[2,1,3,2,3]
export const names=['Ruby','Blue','Violet']
export const unlocked=s=>s.clear.includes(6)||s.shells.length>=3
export const gusts=[]
for(const [a,b] of [[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[3,4],[1,3],[2,4],[5,1],[5,2]]){
 const start=gardens[a],end=gardens[b]
 for(let i=.34;i<.79;i+=.18)gusts.push({x:start.x+(end.x-start.x)*i,z:start.z+(end.z-start.z)*i,angle:Math.atan2(end.x-start.x,end.z-start.z)})
}
export const targetTime=16
export function start(save={}){
 const s={x:0,z:12,vx:0,vz:0,t:0,done:[],clear:[],shells:[],pollen:0,wet:-1,dye:-1,bell:0,gate:0,time:0,best:0,race:false,track:0,night:false,msg:'',ttl:0,flash:0,stun:0,wind:0,inside:[],revision:0}
 if(save?.version===1){
 for(let [key,max] of [['done',points.length],['clear',7],['shells',6]]){
 if(Array.isArray(save[key]))s[key]=[...new Set(save[key].filter(i=>Number.isInteger(i)&&i>=0&&i<max))]
 }
 s.best=Number.isFinite(save.best)&&save.best>0?save.best:0
 s.night=!!save.night&&unlocked(s)
 s.clear=s.clear.filter(id=>id===0?!left(s,buds).length:id===1?!left(s,dew).length:id===4?!left(s,webs).length:id===5?!left(s,paints).length:true)
 for(let [a,list] of [[0,buds],[1,dew],[4,webs],[5,paints]])if(!s.clear.includes(a)&&!left(s,list).length)s.clear.push(a)
 s.track=gardens.find(g=>!s.clear.includes(g.id))?.id??7
 }
 return s
}
export function record({done,clear,shells,best,night}){return JSON.stringify({version:1,done,clear,shells,best,night})}
export function tell(s,msg,sound=0){
 s.msg=msg;s.ttl=2.65;s.note=sound;s.event=(s.event||0)+1
}
export function travel(s,id){
 const g=gardens[id]
 if(s.race||s.track===2&&s.clear.includes(2))s.track=gardens.find(o=>!s.clear.includes(o.id))?.id??7
 Object.assign(s,{x:g.x,z:g.z+12,vx:0,vz:0,gate:0,wind:0,race:false,wet:-1,dye:-1,bell:0,inside:[],stun:0,pollen:0})
 tell(s,id?'Landed at '+g.name:'Home • progress kept')
}
const left=(s,list)=>list.filter(p=>!s.done.includes(p.id))
const lit=s=>s.clear.filter(i=>i<6).length
export function goal(s){
 const at=(p,label)=>({...p,label})
 switch(s.track){
 case 0:return s.pollen?at(nearest(s,left(s,buds)),'Wake a bud'):at(nearest(s,daisies),'Gather pollen')
 case 1:return s.wet>=0?at(lotus,'Glide to lotus • no Rush'):at(nearest(s,left(s,dew)),'Skim dew')
 case 2:return at(gates[s.gate],s.gate?(targetTime-s.time).toFixed(1)+'s • Hoop '+(s.gate+1)+'/8':'Start wind race')
 case 3:return at(bells[order[s.bell]-1],'Bells '+order.map((n,i)=>i===s.bell?'['+n+']':n).join(' '))
 case 4:return at(nearest(s,left(s,webs)),'Rush through web')
 case 5:{
 const todo=left(s,paints),p=nearest(s,todo.filter(p=>p.color===s.dye))
 if(p)return at(p,names[p.color]+' bud • '+(p.color+1)+(p.color?' dots':' dot'))
 const dye=nearest(s,dyes.filter(d=>todo.some(p=>p.color===d.color)))
 return at(dye,'Collect '+names[dye.color]+' • '+(dye.color+1)+(dye.color?' dots':' dot'))
 }
 case 8:{
 const flies=left(s,lights).map(p=>firefly(p,s.t))
 return flies.length?at(nearest(s,flies),'Catch a firefly • '+(6-flies.length)+'/6'):at(gardens[0],'Lantern hive • visit home')
 }
 case 6:return lit(s)<6?at(crown,'Wake six gardens first'):at(left(s,sparks)[0]||crown,left(s,sparks).length?'Chase sun sparks':'Touch the crown')
 default:return at(nearest(s,pearls.filter(p=>!s.shells.includes(p.i)))||gardens[0],s.shells.length<6?'Find a snail’s pearl':'All treasures • Race on map')
 }
}
function finish(s,area){
 if(!s.clear.includes(area)){
 s.clear.push(area);s.revision++
 s.track=gardens.find(g=>!s.clear.includes(g.id))?.id??7
 s.flash=1
 tell(s,area===6&&s.night?'Sunspire blooms under the moon':gardens[area].reward,8);s.ttl=4
 }
}
function touch(s,p,rush){
 const {i,type,area,id,color}=p
 if(s.done.includes(id))return
 function collect(list,msg){
 s.done.push(id);s.revision++;s.flash=.65;tell(s,msg+' • '+(list.length-left(s,list).length)+'/'+list.length,4)
 if(!left(s,list).length&&area!==6)finish(s,area)
 }
 switch(type){
 case 'firefly':
 s.done.push(id);s.revision++;s.flash=.8
 tell(s,left(s,lights).length?'Firefly sent to hive • '+(6-left(s,lights).length)+'/6':'The hive glows forever',6)
 break
 case 'pearl':
 if(!s.shells.includes(i)){
 s.shells.push(i);s.revision++;s.flash=1
 tell(s,['','A pearl! Three unlock moonlight.','One more for moonlight','Moonlight unlocked on map','Fourth pearl • keep searching','Just one shell left','Royal wings • golden flight'][s.shells.length],7)
 }break
 case 'daisy':s.pollen=3;tell(s,'Three baskets full',2);break
 case 'bud':if(s.pollen){s.pollen--;collect(buds,'Bloom')}else tell(s,'Need white daisy pollen');break
 case 'dew':if(!rush&&s.wet<0){s.wet=i;tell(s,'Dew held • fly gently',3)}else if(rush)tell(s,'Slow down to gather dew');break
 case 'lotus':
 if(s.wet>=0){s.done.push(dew[s.wet].id);s.wet=-1;s.revision++;tell(s,'Lotus drinks • '+(3-left(s,dew).length)+'/3',5);if(!left(s,dew).length)finish(s,1)}
 break
 case 'gate':
 if(!i&&s.track!==2)return
 if(i!==s.gate||s.clear.includes(2)&&!s.race)return
 if(!i){s.track=2;s.time=0}
 s.gate++;tell(s,'Wind hoop '+s.gate,1+i)
 if(s.gate===gates.length){
 s.best=Math.min(s.best||Infinity,s.time);s.revision++;s.gate=0;s.race=false
 if(!s.clear.includes(2)){finish(s,2);s.msg=s.best.toFixed(2)+'s • Faster Rush unlocked'}
 else {tell(s,'Finish '+s.time.toFixed(2)+'s • Best '+s.best.toFixed(2)+'s',8);s.track=gardens.find(g=>!s.clear.includes(g.id))?.id??7}
 }break
 case 'bell':
 if(s.clear.includes(3)){tell(s,'Bell '+(i+1),i*2+1);break}
 s.bell=order[s.bell]===i+1?s.bell+1:+(i===1)
 tell(s,s.bell?'Chime '+s.bell+'/5':'Listen again • 2 1 3 2 3',i*2+1)
 if(s.bell===5)finish(s,3)
 break
 case 'web':if(rush)collect(webs,'Bee freed');else tell(s,'Hold Rush to cut silk');break
 case 'dye':s.dye=color;tell(s,names[color]+' pollen • '+(color+1)+(color?' dots':' dot'),3);break
 case 'paint':if(color===s.dye)collect(paints,'Painted');else tell(s,'Needs '+names[color]);break
 case 'spark':if(lit(s)===6&&left(s,sparks)[0]===p)collect(sparks,'Spark');break
 case 'crown':if(lit(s)===6&&!left(s,sparks).length)finish(s,6);else if(lit(s)<6)tell(s,'Six gardens feed this flower');break
 }
}
export function fly(s,x,z,rush,dt){
 s.t+=dt;s.ttl-=dt;s.flash=Math.max(0,s.flash-dt);s.stun-=dt
 if(s.gate&&(s.time+=dt)>targetTime){s.gate=0;tell(s,'Wind faded • return to hoop 1')}
 if(rush&&s.wet>=0){s.wet=-1;tell(s,'Dew spilled • skim again')}
 s.wind-=dt
 if(rush&&!s.gate&&gusts.some(p=>dist(p,s)<2.8)){
 if(s.wind<.25)tell(s,'Tailwind • keep rushing',6)
 s.wind=1.2
 }
 let k=(rush&&s.wind>0&&!s.gate?38:rush?(s.clear.includes(2)?29:24):12)/Math.max(1,hypot(x,z)),a=1-exp(-10*dt)
 if(s.stun>0)k*=.22
 s.vx+=(x*k-s.vx)*a;s.vz+=(z*k-s.vz)*a
 s.x+=s.vx*dt;s.z+=s.vz*dt;s.rush=rush
 for(let axis of ['x','z'])if(Math.abs(s[axis])>136){
 s[axis]=Math.sign(s[axis])*136;s['v'+axis]=0
 if(s.ttl<=0)tell(s,'Hedge • turn back')
 }
 bur.forEach((b,i)=>{
 b.x=82+sin(i*3.7+s.t*.94)*24;b.z=-57-i*12
 if(dist(s,b)<2.3&&s.stun<=-.5&&!s.clear.includes(4)){s.stun=.72;tell(s,'Burr! Wings tangled')}
 })
 let inside=[]
 for(let p of points)if((p.type!=='firefly'||s.night)&&dist(s,p.type==='firefly'?firefly(p,s.t):p)<(p.type==='gate'?4:3)){
 inside.push(p.id)
 if(!s.inside.includes(p.id)||p.type==='web'&&rush||p.type==='dew'&&!rush&&s.wet<0)touch(s,p,rush)
 }
 s.inside=inside
}
