import * as T from './vendor/three.module.min.js'
import {land,dist,gardens,points} from './sim.js'
const {sin,cos,PI}=Math
// Batch rooted vegetation into patches. Keep the small details local to the camera.
export function plant(scene,soil){
 const size=1024,pixels=new Uint8Array(size*size*4).fill(255)
 function shadow(x,z,r){
 const cx=(x+220)*size/440,cy=(220-z)*size/440,w=r*size/440
 for(let u=Math.floor(cx-w);u<=cx+w;u++)for(let v=Math.floor(cy-w);v<=cy+w;v++){
 let f=Math.max(0,1-Math.hypot(u-cx,v-cy)/w),j=4*(v*size+u)
 pixels[j]*=1-.4*f;pixels[j+1]*=1-.32*f;pixels[j+2]*=1-.36*f
 }
 }
 shadow(-5,9.5,4.5)
 for(let p of points)shadow(p.x,p.z,3.2)
 let seed=3689
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const leaf=new T.SphereGeometry(1,7,4),blade=new T.ConeGeometry(1,2,4),stem=new T.CylinderGeometry(.75,1,2,6)
 const batches=new Map(),dummy=new T.Object3D(),material=new T.MeshLambertMaterial()
 function item(g,c,x,y,z,a,b=a,d=a,r=0,u=0){
 let key=[g.id,Math.floor(x/48),Math.floor(z/48)].join('/')
 if(!batches.has(key))batches.set(key,{g,list:[]})
 dummy.position.set(x,y,z);dummy.rotation.set(0,u,r,'YXZ');dummy.scale.set(a,b,d);dummy.updateMatrix()
 batches.get(key).list.push([dummy.matrix.clone(),new T.Color(c)])
 }
 for(let i=0;i<8000;i++){
 let x=rnd()*300-150,z=rnd()*300-150,y=land(x,z),o={x,z}
 let pond=dist(o,gardens[1]),mush=dist(o,gardens[3])<38,briar=dist(o,gardens[4])<39
 if(pond<27){
 if(rnd()<.16)item(leaf,0x459664,x,-.51,z,1+rnd(),.13,1.48)
 continue
 }
 let a=rnd()*6,h=.25+rnd()**3*1.48
 shadow(x+.22,z-.18,h*.6+.55)
 for(let j=-1;j<=1;j++)item(blade,mush?0x476970:briar?0x74604e:[0x4ca557,0x89c83b,0x308849][j+1],x+j*.25,y+h*.42,z,.14,h*.68,.21,j*.52,a)
 if(i%3===0){
 let c=[0xffcd38,0xff6639,0xffe7b0,0xfb698a,0xb784ff][i%5]
 for(let j=0;j<3;j++)item(leaf,c,x+.38*sin(2*j),y+.42+j*.13,z+.4*cos(2*j),.25,.19,.25)
 }
 if(points.some(p=>dist(o,p)<5)||Math.hypot(x,z-7)<9)continue
 if(mush&&rnd()<.42){
 h=1+rnd()*3;shadow(x+.3,z-.3,h*.86)
 item(stem,0xffdfba,x,y+h*.45,z,.32,h*.55,.32)
 item(leaf,i%2?0xd5414d:0x9546ba,x,y+h,z,h*.53,h*.35,h*.53)
 for(let j=0;j<6;j++)item(leaf,0xfff3ba,x+sin(j)*h*.32,y+h*1.26,z+cos(j)*h*.32,.18,.13,.18)
 }else if(briar&&rnd()<.35){
 for(let j=-1;j<=1;j++)item(blade,0x642d50,x+.63*j,y+1.2,z,.52,1.8,.54,-.48*j)
 }else if(i%15===0||pond<32){
 h=1+rnd()*2.6
 item(stem,0x397333,x,y+h*.43,z,.076,h*.61,.076)
 for(let j=-1;j<=1;j+=2)item(leaf,0x58973d,x+j*.32,y+h*.51,z,.72,.17,.26,.71*j)
 if(pond<32)item(leaf,0x99412d,x,y+h,z,.19,.79,.19)
 else for(let j=0;j<5;j++){
 let size=.42-j*.05
 item(leaf,i%2?0xa456db:0xff8144,x,y+h+.25*j,z,size,.28,size)
 }
 }
 }
 for(let side of [-1,1])for(let j=-150;j<=150;j+=4)for(let axis of [0,1]){
 let x=axis?j:145*side,z=axis?145*side:j
 item(leaf,0x41865b,x,land(x,z),z,7,5+6*rnd(),7)
 }
 soil.map=new T.DataTexture(pixels,size,size)
 soil.map.magFilter=T.LinearFilter;soil.map.minFilter=T.LinearMipMapLinearFilter
 soil.map.generateMipmaps=true;soil.map.needsUpdate=true
 soil.map.colorSpace=T.SRGBColorSpace
 const patches=[]
 for(let {g,list} of batches.values()){
 let m=new T.InstancedMesh(g,material,list.length)
 list.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)})
 m.computeBoundingSphere();scene.add(m);patches.push(m)
 }
 return s=>{for(let m of patches){
 let c=m.boundingSphere.center
 m.visible=dist(s,c)<(m.geometry===blade?62:98)+m.boundingSphere.radius
 }}
}
