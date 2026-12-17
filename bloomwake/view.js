import * as T from './vendor/three.module.min.js'
import models from './garden-data.js'
import {plant} from './scenery.js'
import {land,points,goal,dist,bur,gardens,gates,pearls,gusts,firefly,lights} from './sim.js'
const {sin,cos,PI}=Math,tau=PI*2
function add(p,m,x=0,y=0,z=0){p.add(m);m.position.set(x,y,z);return m}
const group=(p,...v)=>add(p,new T.Group(),...v)
const templates={}
function model(p,name,...v){
 if(!templates[name]){
 let base=templates[name]=new T.Group()
 for(let [part,finish,pivot,q,n,str] of models[name]){
 let buf=Uint8Array.from(atob(str),c=>c.charCodeAt(0)).buffer
 let geo=new T.BufferGeometry(),pos=[],norm=[],col=[],color=new T.Color()
 let u=new Uint8Array(buf),i=new Int8Array(buf),r=new Int16Array(buf)
 for(let j=0;j<n*12;j+=12){
 for(let k=0;k<3;k++){pos.push(r[j/2+k]/q);norm.push(i[j+6+k]/127)}
 col.push(...color.setRGB(u[j+9]/255,u[j+10]/255,u[j+11]/255,T.SRGBColorSpace).toArray())
 }
 for(let [key,a] of Object.entries({position:pos,normal:norm,color:col}))geo.setAttribute(key,new T.Float32BufferAttribute(a,3))
 geo.setIndex(new T.BufferAttribute(new Uint16Array(buf,n*12),1))
 let glass=finish==='glass'
 add(base,new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,transparent:glass,opacity:glass?.71:1,depthWrite:!glass,shininess:glass?90:8})),...pivot).name=part
 }
 }
 return add(p,templates[name].clone(),...v)
}
const sphere=new T.SphereGeometry(1,12,8),mats=new Map()
function ball(p,c,x,y,z,w,h=w,d=w){
 if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}))
 let m=add(p,new T.Mesh(sphere,mats.get(c)),x,y,z);m.scale.set(w,h,d);return m
}
export function world(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(57,1,.1,240)
 scene.background=new T.Color(0x9ae1ff)
 let sky=new T.TextureLoader().load('meadow.webp',tex=>{tex.colorSpace=T.SRGBColorSpace;scene.background=tex;renderer.render(scene,cam)},undefined,()=>{})
 const moon=new T.TextureLoader().load('moon.webp',tex=>tex.colorSpace=T.SRGBColorSpace,undefined,()=>{})
 const lantern=add(scene,new T.PointLight(0xffdf87,0,15))
 const door=add(scene,new T.PointLight(0xffb633,0,14),-6,land(-6,10)+3,14)
 scene.fog=new T.FogExp2(0xb9e9df,.014)
 const sun=add(scene,new T.DirectionalLight(0xffe6b3,2.12),-14,20,9)
 const fill=add(scene,new T.HemisphereLight(0xfffdfa,0xe4b4d6,1.86))
 const actor=new T.Scene(),key=sun.clone(),ambient=fill.clone()
 actor.add(key,ambient)
 const bee=model(actor,'bumble'),fans=[-1,1].map(i=>bee.getObjectByName('fan'+i))
 const hive=model(scene,'skep',-6,land(-6,10),10)
 let ground=new T.PlaneGeometry(440,440,220,220).rotateX(-PI/2),pos=ground.attributes.position,colors=[]
 for(let i=0;i<pos.count;i++){
 let x=pos.getX(i),z=pos.getZ(i)
 pos.setY(i,land(x,z))
 colors.push(...new T.Color(0x388957).lerp(new T.Color(0xabcf51),.47+.21*sin(x*.27+z*.3)+.24*cos(z*.14)).toArray())
 }
 ground.setAttribute('color',new T.Float32BufferAttribute(colors,3));ground.computeVertexNormals()
 const soil=new T.MeshLambertMaterial({vertexColors:true});add(scene,new T.Mesh(ground,soil))
 const shadow=new T.MeshBasicMaterial({color:0x163036,transparent:true,opacity:.24,depthWrite:false})
 const shade=add(scene,new T.Mesh(new T.CircleGeometry(1,24).rotateX(-PI/2),shadow))
 const scenery=plant(scene,soil)
 const palette=[0xff3443,0x3283ff,0xac50ee],glow=new T.MeshBasicMaterial({color:0xffea67})
 function ring(p,c,x,y,z,r,t=.1){
 return add(p,new T.Mesh(new T.TorusGeometry(r,t,7,40),new T.MeshPhongMaterial({color:c})),x,y,z)
 }
 function gem(p,c,x,y,z,r){
 return add(p,new T.Mesh(new T.OctahedronGeometry(r),new T.MeshPhongMaterial({color:c,emissive:c,emissiveIntensity:.38,shininess:65})),x,y,z)
 }
 const lake=add(scene,new T.Mesh(new T.CircleGeometry(27,64).rotateX(-PI/2),new T.MeshPhongMaterial({color:0x21b8d4,shininess:86})), -87,-.65,3)
 const winds=gusts.map(p=>{
 let m=group(scene,p.x,land(p.x,p.z)+2,p.z)
 m.rotation.y=p.angle
 for(let sign of [-1,1])for(let j=0;j<2;j++){
 let leaf=ball(m,0xffdc58,sign*.58,0,j*1.02,.23,.14,1)
 leaf.rotation.y=-sign*.73
 }
 return m
 })
 const rings=Array.from({length:24},(_,i)=>{
 let a=i*2.41,r=2+((i*13)%23)
 let m=ring(scene,0x9df6ed,-87+r*cos(a),-.615,3+r*sin(a),1,.038)
 m.rotation.x=-PI/2;return m
 })
 const fountain=Array.from({length:28},()=>gem(scene,0xa2ffff,0,0,0,.16))
 const fireworks=Array.from({length:84},(_,i)=>ball(scene,i%2?0xff8641:0xffdf64,0,0,0,.12,.045,.29))
 const snails=pearls.map(({x,z})=>{let m=model(scene,'snail',x-2,land(x-2,z),z);m.rotation.y=-2.36;return m})
 const burrs=bur.map(()=>{
 let m=group(scene)
 ball(m,0x5b1539,0,0,0,1.15)
 for(let j=0;j<15;j++){
 let r=group(m);r.rotation.set(j*2.4,j*1.3,j)
 ball(r,0xf05336,0,1.24,0,.23,.72,.23)
 }
 return m
 })
 const babies=points.filter(p=>p.type==='web').map(p=>{
 let m=model(scene,'bumble');m.scale.setScalar(.56);return {m,p}
 })
 const motes=Array.from({length:92},()=>add(scene,new T.Mesh(new T.OctahedronGeometry(.09),glow)))
 const orbs=Array.from({length:3},()=>gem(scene,0xffbc15,0,0,0,.17))
 const flowers=points.map(p=>{
 let {x,z,type,color,i}=p
 let base=group(scene,x,land(x,z),z),m=group(base,0,3.38,0)
 const simple=fn=>{fn();return {base,m,p}}
 if(type==='firefly')return simple(()=>{
 add(m,new T.Mesh(sphere,glow)).scale.setScalar(.51)
 for(let sign of [-1,1])ball(m,0xfaffde,sign*.45,.36,0,.51,.17,.29).rotation.z=sign*.67
 ring(m,0xffde79,0,0,0,1.42,.037)
 })
 if(type==='bell')return simple(()=>{
 model(m,'bell').scale.setScalar(1.26)
 for(let j=0;j<=i;j++)ball(m,0xfff8cf,(j-i*.5)*.54,2,0,.21)
 })
 if(type==='gate')return simple(()=>{
 ring(m,0xe16c1d,0,0,0,3.25,.19)
 for(let j=0;j<12;j++)ball(m,0xffed96,sin(j*tau/12)*3.24,cos(j*tau/12)*3.24,0,.21)
 let prev=gates[i-1]||gardens[0];m.rotation.y=Math.atan2(x-prev.x,z-prev.z)
 })
 if(type==='web')return simple(()=>{
 for(let j=1;j<=4;j++){ring(m,0xffffff,0,0,0,j*.71,.04);ball(m,0xffffff,0,0,0,.04,3,.04).rotation.z=j*PI/4}
 })
 if(['dew','pearl','spark'].includes(type))return simple(()=>{
 gem(m,type==='dew'?0x49faff:type==='pearl'?0xffb9ff:0xffd72a,0,0,0,.89).scale.y=1.35
 ring(m,0xfff2bc,0,0,0,1.35,.05)
 })
 return flower(base,m,p)
 })
 function flower(base,m,point){
 let {type,color}=point
 let p=base
 ball(p,0x337638,0,.93,0,.18,1.17,.18)
 for(let i of [-1,1])ball(p,0x58ad3c,i*.73,1,0,.98,.19,.42).rotation.z=.46*i
 let head=group(p,0,2,0)
 for(let i=0;i<11;i++){
 let r=group(head);r.rotation.y=i*tau/11
 let petal=type==='daisy'?0xfff7e2:type==='crown'?0xffb218:type==='lotus'?0xff9acd:palette[color]||0xff5079
 ball(r,petal,1.48,0,0,1.12,.24,.53).rotation.z=.19
 if(type==='paint')ball(r,0xffecd4,1.6,.23,0,.64,.05,.08)

 }
 ball(p,0xffab16,0,2,0,.85,.47,.85)
 if(color!==undefined)for(let j=0;j<=color;j++)ball(m,0x352245,(j-color*.5)*.49,0,0,.195)
 if(type==='crown'){
 base.scale.setScalar(5)
 base.rotation.x=.76
 for(let j=0;j<80;j++){
 let r=.91*Math.sqrt(j/80)
 ball(p,0x783524,r*cos(j*2.4),2.02+.46*Math.sqrt(1-r*r),r*sin(j*2.4),.108)
 }
 }
 return {base,m,p:point,head}
 }
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
 const groundY=(x,z)=>dist({x,z},gardens[1])<27?Math.max(land(x,z),-.62):land(x,z)
 let prevT=0,face=0,look=0
 const hudPos=new T.Vector3()
 return (s,aim)=>{
 let w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 if(cam.aspect!==w/h||canvas.width!==w||canvas.height!==h){
 renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()
 }
 let {x,z,t,vx,vz}=s,y=groundY(x,z)+3.45
 bee.position.set(x,y+.1*sin(t*6),z)
 const dt=Math.min(.06,t-prevT);prevT=t
 const turn=Math.atan2(-vx,-vz)-face
 if(Math.hypot(vx,vz)>.2)face+=Math.atan2(sin(turn),cos(turn))*(1-Math.exp(-18*dt))
 bee.rotation.y=face;bee.rotation.z=-vx*.014
 bee.rotation.x=-Math.hypot(vx,vz)*.013
 fans.forEach((a,i)=>a.rotation.z=(i?1:-1)*(.32+.58*sin(78*t)))
 shade.position.set(x,groundY(x,z)+.13,z)
 shade.rotation.z=Math.atan(groundY(x+.5,z)-groundY(x-.5,z));shade.rotation.x=-Math.atan(groundY(x,z+.5)-groundY(x,z-.5))
 scenery(s)
 winds.forEach((m,i)=>{
 m.visible=dist(s,gusts[i])<52
 m.position.y=land(gusts[i].x,gusts[i].z)+2+.22*sin(4*t+i)
 })
 const nearWater=dist(s,gardens[1])<65
 rings.forEach((m,i)=>{
 m.visible=nearWater
 m.scale.setScalar(.3+((i+t*.58)%2.1))
 })
 fountain.forEach((m,i)=>{
 m.visible=nearWater&&s.clear.includes(1)
 if(m.visible){
 let f=(t*.68+i/28)%1,a=i*2.4
 m.position.set(-87+5*f*cos(a),1+18*f*(1-f)-1.5*f,3+5*f*sin(a))
 }
 })
 fireworks.forEach((m,i)=>{
 m.visible=s.clear.includes(6)&&dist(s,gardens[6])<48
 if(m.visible){
 let a=i*2.43+t*.44,r=3+(i%19)*.67
 m.position.set(sin(a)*r,land(0,-116)+15-((t*3+i)%16),-116+cos(a)*r)
 m.rotation.set(a,i+t,a)
 }
 })
 const target=goal(s)
 flowers.forEach(({base,m,p,head})=>{
 const d=dist(s,p),done=s.done.includes(p.id)
 if(p.type==='firefly'){
 let pos=done?{x:-6+cos(t+p.i)*3,z:10+sin(t+p.i)*3}:firefly(p,t)
 base.visible=(s.night||done)&&dist(s,pos)<68
 if(base.visible){
 base.position.set(pos.x,land(pos.x,pos.z)+.65*sin(t*3+p.i),pos.z)
 m.scale.setScalar(done?.42:1)
 m.rotation.z=sin(5*t+p.i)*.22
 }
 return
 }
 base.visible=d<(p.type==='crown'?160:85)
 if(!base.visible)return
 if(head){
 let open=p.type==='daisy'||p.type==='dye'||done||s.clear.includes(p.area)
 let f=head.scale.x
 f+=((open?1:.54)-f)*(1-Math.exp(-6*dt))
 head.scale.setScalar(f);head.position.y=1.7;head.children.forEach(r=>{r.position.x=.75*(1-f)*sin(r.rotation.y+PI/2);r.position.z=-.75*(1-f)*sin(r.rotation.y)})
 head.children.forEach(r=>{r.rotation.z=(1-f)*1.95+.06*sin(t*2+p.id)})
 if(p.type==='crown'){base.position.z=p.z-12;base.visible=z>p.z-14||Math.abs(x)>11}
 if(p.type==='lotus'&&open)base.scale.setScalar(1.65)
 }else{
 if(p.type==='bell')m.rotation.z=sin(t*4+p.i)*(d<3?.6:.1)
 else if(p.type==='gate'){m.scale.setScalar(target.id===p.id?1.15:.86);base.visible=!s.gate||p.i>=s.gate}
 else if(p.type==='web')base.visible=!done
 else{
 base.visible=!done&&(p.type!=='pearl'||!s.shells.includes(p.i))&&(p.type!=='dew'||p.i!==s.wet)&&(p.type!=='spark'||target.id===p.id)
 m.rotation.y=t*1.8;m.position.y=3.4+.32*sin(t*3+p.id)
 }
 }
 })
 babies.forEach(({m,p},i)=>{
 let free=s.done.includes(p.id),a=t+i*tau/3
 m.position.set(free?x+2.1*cos(a):p.x,free?y+.35*sin(a*3):land(p.x,p.z)+3.2,free?z+2.1*sin(a):p.z)
 m.rotation.y=free?face:sin(t*4)
 for(const part of m.children)if(part.name.startsWith('fan'))part.rotation.z=(part.name==='fan1'?1:-1)*(.32+sin(t*81)*.59)
 m.visible=free||dist(p,s)<46
 })
 burrs.forEach((m,i)=>{
 let b=bur[i];m.visible=!s.clear.includes(4)&&dist(b,s)<50
 m.position.set(b.x,land(b.x,b.z)+2,b.z);m.rotation.z=t*3
 })
 orbs.forEach((m,i)=>{
 m.visible=s.wet>=0?i===0:i<s.pollen
 m.material.color.set(s.wet>=0?0x23deff:0xffbd18)
 m.position.set(x+cos(t*3+i*2.1),y-.32,z+sin(t*3+i*2.1))
 })
 motes.forEach((m,i)=>{
 let a=i*2.4
 if(i<40){
 m.visible=s.flash>0&&!reduced
 let r=(1-s.flash)*5
 m.position.set(x+cos(a)*r,y+sin(i*7)*r,z+sin(a)*r)
 }else if(i<60){
 let l=(t*1.8+i*.05)%1
 m.visible=(s.rush||s.shells.length===6)&&!reduced
 m.scale.setScalar(s.wind>0?1.9:1);m.position.set(x-vx*l*.28+cos(a)*.55,y+sin(a)*.36,z-vz*l*.28)
 }else{
 m.visible=true
 m.position.set(x+sin(a+t*.03)*17,y+sin(i+t*.7)*3,z-8+cos(i*4+t*.07)*17)
 }
 })
 let dark=s.night
 lantern.position.set(x,y+1,z+1);lantern.intensity=dark?31:0
 door.intensity=lights.filter(p=>s.done.includes(p.id)).length*4
 sun.intensity=dark?.71:2.12;fill.intensity=dark?1.3:1.86
 fill.color.set(dark?0x91acff:0xfffdfa)
 scene.fog.color.set(dark?0x383c77:0xb9e9df)
 renderer.setClearColor(0x314a72)
 if(dark&&moon.image)scene.background=moon
 else if(sky.image)scene.background=sky
 scene.backgroundIntensity=dark?.87:1
 look+=((reduced?0:Math.max(0,Math.min(1,vz/14)))-look)*(1-Math.exp(-4*dt))
 cam.position.set(x,y+(dark?6.1:8.1)+7*look,z+14-4*look)
 cam.lookAt(x,y+1.42,z)
 sky.repeat.set(.63,.88);sky.offset.set(.2+x*.0008,-.50)
 moon.repeat.set(.85,1.6);moon.offset.set(.07+x*.00045,-.9)
 renderer.render(scene,cam)
 // Keep the pilot legible when a tall instrument crosses the sight line.
 renderer.autoClear=false;renderer.clearDepth()
 key.intensity=dark?1.15:2.12
 renderer.render(actor,cam)
 renderer.autoClear=true
 const p=target,screen=hudPos.set(p.x,land(p.x,p.z)+4.8,p.z).project(cam)
 aim.hidden=screen.z>1;aim.style.left=50*(1+screen.x)+'%';aim.style.top=50*(1-screen.y)+'%'
 }
}
