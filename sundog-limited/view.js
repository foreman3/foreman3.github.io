import * as T from './vendor/three.module.min.js'
import stock from './stock.js'
import {curve,track,span,radius,towns,bells,index,ready} from './sim.js'
const v=(...a)=>new T.Vector3(...a),up=v(0,1,0)
function model(name){
 const g=new T.Group()
 for(let [id,,pivot,scale,n,b64] of stock[name]){
 const a=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),d=new DataView(a.buffer)
 let p=[],normal=[],color=[]
 for(let i=0;i<n;i++){
 for(let j=0;j<3;j++){
 p.push(d.getInt16(i*12+j*2,true)/scale)
 normal.push(d.getInt8(i*12+6+j)/127)
 color.push(new T.Color(a[i*12+9+j]*65536).r)
 }
 }
 const geo=new T.BufferGeometry()
 for(let [key,data] of Object.entries({position:p,normal,color}))geo.setAttribute(key,new T.Float32BufferAttribute(data,3))
 geo.setIndex(new T.BufferAttribute(new Uint16Array(a.buffer,n*12),1))
 let m=new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,shininess:24,specular:0x333133}))
 m.castShadow=m.receiveShadow=true;m.position.set(...pivot);m.name=id;g.add(m)
 }
 return g
}
export function world(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false}),scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.14,1300)
 renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFShadowMap
 scene.background=new T.Color(0xffc79a);scene.fog=new T.FogExp2(0xfbc199,.00275)
 const sun=new T.DirectionalLight(0xffe0ac,2.32)
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:210})
 sun.shadow.normalBias=.035;sun.shadow.bias=-.0003
 const fill=new T.HemisphereLight(0xfff7f1,0xffbba4,1.66)
 scene.add(fill,sun,sun.target)
 const stars=new T.TextureLoader().load('./stars.webp',undefined,undefined,()=>{})
 stars.colorSpace=T.SRGBColorSpace;stars.wrapS=T.MirroredRepeatWrapping;stars.repeat.x=2
 const tex=new T.TextureLoader().load('./sky.webp',()=>renderer.render(scene,cam),undefined,()=>{})
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.MirroredRepeatWrapping;tex.repeat.x=2
 const sky=new T.Mesh(new T.CylinderGeometry(800,800,820,96,1,true),new T.MeshBasicMaterial({map:tex,side:T.BackSide,fog:false}))
 scene.add(sky)
 const pump=model('Windpump'),ship=model('Clipper'),herd=model('Bison'),moving=[],fleet=[],flags=[],skyWay=[],vanes=[]
 const train=model('Sundog'),depot=model('Depot'),cactus=model('Cactus')
 scene.add(train)
 let seed=87
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const batches=new Map(),cube=new T.BoxGeometry(),rock=new T.CylinderGeometry(.75,1,1,8),dot=new T.Object3D()
 let high=false
 function shape(geo,c,pos,w,h,b,q,shadow=true){
 let key=geo.id+'-'+shadow+'-'+high
 if(!batches.has(key))batches.set(key,{geo,shadow,high,items:[]})
 dot.position.copy(pos);dot.scale.set(w,h,b);dot.quaternion.copy(q||new T.Quaternion())
 dot.updateMatrix();batches.get(key).items.push([dot.matrix.clone(),new T.Color(c)])
 }
 function point(d,l){return v(...curve(d,l))}
 function frame(d,l){
 const p=point(d,l),z=point(d-.2,l).sub(point(d+.2,l)).normalize(),x=up.clone().cross(z).normalize()
 const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,z.clone().cross(x),z))
 return {p,q,at:(a,b=0,c=0)=>v(a,b,c).applyQuaternion(q).add(p)}
 }
 const globe=new T.IcosahedronGeometry(1,0),stem=new T.CylinderGeometry(1,1,1,12),spire=new T.CylinderGeometry(0,1,1,8)
 function place(obj,at,x,y,z=0,size=1){
 let item=obj.clone();item.position.copy(at(x,y,z));item.scale.setScalar(size);scene.add(item)
 if(high)skyWay.push(item)
 return item
 }
 function label(name,pos,q){
 let c=document.createElement('canvas');c.width=512;c.height=104
 let a=c.getContext('2d')
 a.fillStyle='#132534';a.fillRect(0,0,512,104)
 a.strokeStyle='#f7b451';a.lineWidth=7;a.strokeRect(6,6,500,92)
 a.fillStyle='#ffedbc';a.font='bold 63px Georgia';a.textAlign='center';a.fillText(name,256,74,470)
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 let sign=new T.Mesh(new T.PlaneGeometry(7,1.42),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}))
 sign.position.copy(pos);sign.quaternion.copy(q);scene.add(sign)
 if(high)skyWay.push(sign)
 }
 function town(id,at,q){
 const post=(g,c,x,y,z,w,h,d=w)=>shape(g,c,at(x,y,z),w,h,d,q)
 label(towns[id],at(6.2,6.75,5.52),q)
 for(let x of [4,8])post(cube,0x654131,x,4.2,5.26,.19,5.15)
 const lamp=new T.Mesh(globe,new T.MeshBasicMaterial({color:0xffca37}))
 lamp.position.copy(at(6.2,8,5.5));scene.add(lamp);flags[id]=lamp
 if(high)skyWay.push(lamp)
 for(let j=0;j<7;j++){
 let x=4+rand()*3,z=rand()*14-7
 post(cube,0xa45531,x,.86,z,.96,1)
 post(cube,0x6c331e,x,.87,z,1,.09)
 }
 if([0,2,5].includes(id)){
 let mill=place(pump,at,-12,-1,-11,1.36);mill.quaternion.copy(q);vanes.push(mill.getObjectByName('vane'))
 }
 if([0,5].includes(id)){
 post(stem,0x854435,14,5,-5,3,12)
 post(stem,0x13777a,14,11,-5,5,6)
 for(let y of [8,10,13.7])post(stem,0xf6bf4b,14,y,-5,5.1,.35)
 post(spire,0xbe482d,14,15,-5,5.4,3)
 }
 if([1,2,4].includes(id)){
 for(let j=0;j<4;j++){
 let x=14+4*j,h=10+rand()*15
 post(cube,id===2?0xffdc95:0x954437,x,3,-4,5,11,15)
 post(stem,0x753132,x,h*.5,-7,1.7,h)
 for(let y of [h-4,h-1])post(stem,0xffae6b,x,y,-7,1.75,1.3)
 for(let y of [2,5])post(cube,0xffcc42,x,y,3.6,2.5,1.5,.3)
 }
 }
 if([3,6,8].includes(id)){
 post(stem,0xefe7cb,16,5,0,8,12)
 post(globe,id===8?0xffb74b:0x288c95,16,11,0,8.2,8.5)
 for(let j=0;j<12;j++){
 let a=j*Math.PI/6
 post(stem,0xfef0cc,16+9*Math.cos(a),4,9*Math.sin(a),.61,12)
 }
 post(stem,0xffc757,16,10,0,10,.6)
 post(stem,0x503148,16,19,0,.4,10)
 post(globe,0xffc428,16,24,0,1,1)
 }
 if(id===7||id===8){
 if(id===7)post(cube,0xc8773e,-24,-2.45,0,20,3,19)
 for(let j=0;j<3;j++){
 let x=id===8?-15-j*10:-11-j*10
 post(cube,0x694130,x,6,0,.86,15)
 post(cube,0xc34b2e,x,13,0,5,.68)
 const clip=place(ship,at,x,21,-4,1.44);clip.quaternion.copy(q)
 fleet.push({clip,id,base:clip.position.clone(),q,j})
 }
 }
 }
 function build(i,l){
 const id=l?i*2+(l>0?1:0):8
 high=id===8
 const color=[0xce6539,0xa74e38,0x929346,0xf6b56f,0x883b38,0xb3a64c,0xae624d,0xdf9243,0xb26a41][id]
 const gates=bells(id)
 for(let u of gates.length?gates:[145,242]){
 let {at,q}=frame(i*span+u,l)
 for(let x of [-3.55,3.55]){
 shape(cube,0x55283a,at(x,2),.42,10,.48,q)
 for(let y of [2,4,6])shape(cube,0xffcc69,at(x,y),.48,.7,.52,q)
 }
 shape(cube,0x803a27,at(0,7.25),8,.42,.56,q)
 if(gates.length){
 shape(rock,0xffad26,at(0,6.45),1,1.35,1,q)
 shape(globe,0xffcf5a,at(0,5.71),.37,.4,.37,q)
 }else label(u===145?['','95+','COAST','MAX 75','','COAST','50 – 90','RACE'][id]:'CLEAR',at(0,6.87),q)
 }

 for(let u=0;u<span;u+=2){
 if(l>=0&&(u<60||u>=540))continue
 let d=i*span+u,{at,q,p}=frame(d,l),len=point(d-1,l).distanceTo(point(d+1,l))+.06
 const box=(c,x,y,w,h,z,sh=false)=>shape(cube,c,at(x,y),w,h,z,q,sh)
 box(0x563432,0,-.63,3.46,.47,len+.06)
 for(let x of [-.94,.94])box(0x8d8780,x,-.112,.19,.225,len)
 for(let z of [-.5,.5])shape(cube,rand()<.6?0x81472c:0x633324,at(0,-.32,z*len/2),3.29,.21,.34,q)
 if(u%10===0&&(l<0||u>104&&u<494)){
 if(u>125&&u<240||high){
 for(let x of [-1.2,1.2]){
 let end=frame(d+10,l).at(x,-9),start=at(x,-1.3),axis=end.clone().sub(start)
 shape(cube,0x8b3c29,start.lerp(end,.5),.46,.47,axis.length(),new T.Quaternion().setFromUnitVectors(v(0,0,1),axis.normalize()))
 }
 }
 for(let x of [-1.24,1.24])shape(cube,0x60342a,at(x,-p.y*.5-2),.53,p.y+5,.61)
 box(0x412531,0,-1,4,.48,1)
 }
 if(u>=340&&u<=372)box(0xffbe32,-1.57,-.13,.36,.12,len)
 if(!high&&!(u>132&&u<232)){
 // Terraces follow the rail bed, leaving an open trestle across each river arm.
 const wide=12+3*Math.sin(d*.03)+19*Math.exp(-(((u-356)/39)**2))
 if(l<0||u>109&&u<501)box(color,0,-2.46,2*wide,3.12,len+.24)
 if(u%6===0&&(l<0||u>119&&u<490)){
 let h=p.y+1
 shape(rock,0x9e4938,at(0,-h*.5-3),wide*1.32,h,wide*.79,null,false)
 }
 if(u%4===0&&u>119&&u<485&&Math.abs(u-356)>29){
 for(let j=0;j<3;j++){
 let x=(rand()<.5?-1:1)*(6+rand()*(wide-6)),size=.27+rand()*.76
 shape(globe,rand()<.52?0xed9550:0x91432f,at(x,-.88),size*1.5,size*.64,size,q)
 if(j===0&&[2,5].includes(id)){
 shape(stem,0x64311f,at(x,.2),.21,2.65,.21,q)
 shape(globe,rand()<.5?0x4c8436:0x89ac37,at(x,2.67),1.51,1.9,1.55,q)
 }else if(j===0&&u%16===0)place(cactus,at,x,-1,0,.44+rand()).rotation.y=rand()*3
 else shape(spire,0xefbc51,at(x+.67,-.4),.39,1.15,.41,q)
 }
 }
 }
 if(id===5&&u>=145&&u<=230&&u%8===0){
 const bison=place(herd,at,7+rand()*6,-1.1,0,1.53)
 bison.rotation.y=rand()*2
 moving.push(bison)
 shape(rock,0xb3a64c,at(10,-p.y*.5-1),12,p.y+1,10,null,false)
 }
 if(!high&&(u>550||u<50)&&u%10===0){
 for(let x of [-4.5,4.5]){
 box(0x5c3229,x,.05,.22,2.4,.24,true)
 box(0xffc347,x,1.14,.3,.22,.35,true)
 box(0xbc5b31,x,.67,.14,.22,len*5,true)
 }
 }
 if(u%24===0&&u>=252&&u<=323){
 box(0x572b22,3,1.44,.19,5,.19,true)
 box(0xffbb38,3,3,.9,1.4,.2,true)
 }
 }
 const {at,q}=frame(i*span+356,l)
 if(high)shape(rock,0xc56c49,v(at(0).x,at(0).y/2-2.5,at(0).z),38,at(0).y,39)
 if(high)shape(cube,0xdf854a,at(-7,-2.7),61,3.5,42,q)
 town(id,at,q)
 let home=depot.clone();home.position.copy(at(5.45,-.6));home.quaternion.copy(q);scene.add(home)
 }
 for(let i=0;i<4;i++)for(let l of [-1,1])build(i,l)
 build(0,0);high=false
 const racer=ship.clone();scene.add(racer)
 for(let j=0;j<150;j++){
 let a=rand()*6.28,r=rand()<.5?120+rand()*110:565+rand()*190,h=22+rand()*125,w=15+rand()*34
 for(let k=0;k<4;k++)shape(rock,[0xbf6239,0xa84a35,0xd66f3c,0xf28c4e][k],v(r*Math.cos(a),h*(k+.5)/4-7,r*Math.sin(a)),w*(1-.13*k),h*.26,w*(1-.13*k),null,false)
 }
 for(let j=0;j<2200;j++){
 shape(cube,j%3?0x6dc5ae:0xefe5c7,v(rand()*1100-550,-.48,rand()*1100-550),1+rand()*8,.06,.34,null,false)
 }
 shape(cube,0x279599,v(0,-2,0),2500,3,2500,null,false)
 for(let {geo,shadow,items,high} of batches.values()){
 let m=new T.InstancedMesh(geo,new T.MeshLambertMaterial({flatShading:true}),items.length)
 items.forEach(([mat,col],j)=>{m.setMatrixAt(j,mat);m.setColorAt(j,col)})
 m.receiveShadow=true;m.castShadow=shadow;scene.add(m);if(high)skyWay.push(m)
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let vista=0
 const steam=Array.from({length:12},()=>{
 let puff=new T.Mesh(globe,new T.MeshBasicMaterial({color:0xffeed9,transparent:true,depthWrite:false}))
 scene.add(puff);return puff
 })
 const spark=new T.Mesh(new T.OctahedronGeometry(1.6),new T.MeshBasicMaterial({color:0xffed83}))
 scene.add(spark)
 const comets=Array.from({length:54},()=>{
 const light=new T.Mesh(globe,new T.MeshBasicMaterial({color:rand()<.5?0xffbf42:0xfff5ad}))
 scene.add(light);return light
 })
 const glow=new T.PointLight(0xffb044,23,8);scene.add(glow)
 let w,h
 return function render(s){
 if(w!==canvas.clientWidth||h!==canvas.clientHeight){
 w=canvas.clientWidth;h=canvas.clientHeight;if(!w||!h)return
 renderer.setPixelRatio(Math.min(devicePixelRatio,w<900?1.6:1));renderer.setSize(w,h,false)
 cam.aspect=w/h;cam.fov=w/h<1.15?67:56;cam.updateProjectionMatrix()
 }
 let d=track(s),{at,q,p}=frame(d,s.lane)
 train.position.copy(p);train.quaternion.copy(q)
 let a=-s.travel/.72
 for(let i=0;i<3;i++)train.getObjectByName('wheel'+i).rotation.x=a
 train.getObjectByName('link').position.set(0,.72+.38*Math.cos(a),.38*Math.sin(a))
 const dark=s.night
 fill.intensity=dark?1.1:1.66
 fill.color.setHex(dark?0xb5dbff:0xfff7f1)
 fill.groundColor.setHex(dark?0x7979c6:0xffbba4)
 sun.color.setHex(dark?0xb7d9ff:0xffe0ac);sun.intensity=dark?1.23:2.32
 glow.intensity=dark?105:23
 sky.material.map=dark?stars:tex
 scene.fog.color.setHex(dark?0x45578a:0xfbc199)
 spark.visible=dark&&s.u>350&&s.u<480&&!s.lights.includes(index(s))
 if(spark.visible){
 spark.position.copy(frame(s.sector*span+469,s.lane).at(0,6.7+Math.sin(s.t*3)))
 spark.rotation.y=s.t*2
 }
 comets.forEach((star,j)=>{
 star.visible=dark&&s.lights.length>=3
 if(star.visible){
 const t=reduced?0:s.t
 star.position.copy(at(Math.sin(j*17)*32,6+Math.sin(j*3.4+t)*5+Math.cos(j)*8,-(j*5+t*6)%110))
 star.scale.setScalar(.14+.055*Math.cos(t+j))
 }
 })
 skyWay.forEach(o=>o.visible=ready(s))
 flags.forEach((lamp,i)=>{lamp.material.color.setHex(s.visits.includes(i)?0x71ffe4:0xffbb31);lamp.scale.setScalar(.85+.13*Math.cos(s.t*3))})
 vanes.forEach(o=>o.rotation.z=s.t*.9)
 moving.forEach((b,i)=>b.rotation.z=.1*Math.sin(s.t*2+i))
 fleet.forEach(({clip,id,base,q,j})=>{
 let flying=s.visits.includes(8)
 clip.position.copy(base).add(v(flying?j*22+2:0,Math.sin(s.t+j)+(flying?j*4-10:0),flying?-38-16*j+12*Math.sin(s.t*.25+j):-3).applyQuaternion(q))
 if(flying)clip.quaternion.copy(q).multiply(new T.Quaternion().setFromAxisAngle(up,.86+Math.sin(s.t*.21+j)*.32))
 })
 racer.visible=s.sector===3&&s.lane===1&&s.u<310
 if(racer.visible){
 let race=frame(1800+82+Math.min(218,s.elapsed*160/7),1)
 racer.position.copy(race.at(-11,9));racer.quaternion.copy(race.q)
 }
 steam.forEach((o,i)=>{
 let f=(s.t*.87+i/steam.length)%1
 o.position.copy(at(f*3,4+f*4,-2.55+s.v*.48*f))
 o.scale.setScalar(.25+f*1.2);o.material.opacity= (reduced?.15:.47)*(1-f)
 })
 glow.position.copy(at(0,2.1,-4.3))
 const gates=bells(index(s))
 const opening=Math.min(1,Math.min(...(gates.length?gates:[145,242]).map(u=>Math.abs(s.u-u-12)))/34)
 cam.position.copy(at(-2.22-2.3*opening,4.85+1.06*opening,12.6))
 const goal=s.stopped&&index(s)===8&&s.v<.5?1:0
 vista+=(goal-vista)*(reduced?1:.042)
 cam.position.lerp(at(-9,6.6,13),vista)
 cam.lookAt(at(-4*vista,2.42+4*vista,-6.3))

 sun.position.copy(p).add(v(-53,70,52));sun.target.position.copy(p)
 sky.position.copy(cam.position);sky.position.y+=dark?221:232
 renderer.render(scene,cam)
 }
}
