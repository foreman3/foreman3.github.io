import * as T from './vendor/three.module.min.js'
import stock from './fleet.js'
import {shelves,zones,pipes,stars,course,jelly,shells,open,rivalTime} from './sim.js'

function model(name){
  const g=new T.Group()
  for(let [id,finish,pivot,scale,n,b64] of stock[name]){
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
    let m=new T.Mesh(geo,finish==="glow"?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshPhongMaterial({vertexColors:true,shininess:24,specular:0x333133}))
    m.castShadow=m.receiveShadow=true;m.position.set(...pivot);m.name=id;g.add(m)
  }
  return g
}

export function world(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(53,1,.1,180)
  const sun=new T.DirectionalLight(0xfff1cc,2.4)
  sun.position.set(-6,10,5)
  scene.add(sun,new T.HemisphereLight(0xfff4fa,0x70dfff,1.65))
  scene.background=new T.Color(0x117da2)
  scene.fog=new T.Fog(0x268eaf,24,54)

  const aqua=new T.Color(0x168eb1),violet=new T.Color(0x232269)
  const plane=new T.PlaneGeometry(2,2)
  const deep=new T.Mesh(plane,new T.MeshBasicMaterial({color:0x152552,transparent:true,depthWrite:false,fog:false}))
  deep.renderOrder=-8;scene.add(deep)
  function load(url,fn){
    const t=new T.TextureLoader().load(url,()=>{fn(t);renderer.render(scene,cam)},undefined,()=>{})
    t.colorSpace=T.SRGBColorSpace;return t
  }
  const tex=load('./city.webp',t=>scene.background=t),abyss=load('./deep.webp',t=>{deep.material.map=t;deep.material.color.set(0xffffff);deep.material.needsUpdate=true})
  const sub=model('Minnow'),prop=sub.getObjectByName('prop'),bell=model('Bell'),dock=model('Cradle')
  const sphere=new T.SphereGeometry(1,12,8),cylinder=new T.CylinderGeometry(1,1,1,12),torus=new T.TorusGeometry(1,.045,6,48)
  const obj=(parent,geo,c,x,y,z,w=1,h=w,d=w,bright=false)=>{
    const m=new T.Mesh(geo,c.isMaterial?c:bright?new T.MeshBasicMaterial({color:c}):new T.MeshPhongMaterial({color:c}))
    m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
  }
  const group=(x,y,z=0)=>{let m=new T.Group();m.position.set(x,y,z);scene.add(m);return m}
  const ring=(x,y,r,c=0x7efff2)=>obj(scene,torus,c,x,y,-.55,r,r,r,true)
  const canvas2=document.createElement('canvas');canvas2.width=canvas2.height=96
  const ctx=canvas2.getContext('2d'),gradient=ctx.createRadialGradient(48,48,0,48,48,48)
  gradient.addColorStop(0,'#ffffffed');gradient.addColorStop(.22,'#ffffff65');gradient.addColorStop(1,'#fff0')
  ctx.fillStyle=gradient;ctx.fillRect(0,0,96,96)
  const halo=new T.CanvasTexture(canvas2)
  function glow(g,x,y,z,size,c){
    const sp=new T.Sprite(new T.SpriteMaterial({map:halo,color:c,depthWrite:false,blending:T.AdditiveBlending}))
    sp.position.set(x,y,z);sp.scale.set(size,size,1);g.add(sp);return sp
  }
  glow(sub,1.68,0,0,2.6,0xffe392)
  const twins=[-1,1].map(side=>{
    const spinner=prop.clone();spinner.position.set(-1.67,.12,.54*side);spinner.scale.setScalar(.83)
    sub.add(spinner);return spinner
  })
  const lamp=new T.PointLight(0xffe4a0,26,10)
  lamp.position.x=2.2;sub.add(lamp)
  const sites=zones.slice(0,6).map(([,x,y,,b])=>{
    let unit=bell.clone(),port=dock.clone()
    port.position.set(x+b,y-2,0);scene.add(unit,port)
    obj(port,cylinder,0x286070,0,-5,-.6,.85,7,.85)
    for(let j=0;j<3;j++)obj(port,cylinder,0xcf793a,0,-2-j*2,-.6,1.02,.24,1.02)
    glow(port,0,.12,-.7,5,0x52ffe7)
    const lock=group(0,0)
    for(let k=-1;k<=1;k++)obj(lock,cylinder,0xb62351,k*.78,0,.73,.086,2.68,.086)
    for(let k of [-1,1])obj(lock,cylinder,0xdd3651,0,k*1.19,.74,.101,2.45,.101).rotation.z=Math.PI/2
    const flowers=[]
    for(let side of [-1,1]){
      const flank=group(x+b+2.8*side,y-9.75,-.45)
      for(let j=0;j<6;j++){
        const h=1+j*.65
        const stem=obj(flank,cylinder,0x119e94,side*(j*.29),h/2,0,.07,h,.07)
        stem.rotation.z=side*.22
        const head=obj(flank,sphere,j%2?0xffb346:0xff819e,side*(j*.29-h*.108),h*.97,0,.34,.46,.34,true)
        glow(flank,head.position.x,head.position.y,0,1.6,0xff8f61)
      }
      flowers.push(flank)
    }
    const light=glow(unit,0,0,-1,5.8,0xffae42)
    return {unit,port,lock,light,flowers}
  })
  const cable=obj(scene,cylinder,0xfff69e,0,0,0,.067,1,.067,true)
  scene.add(sub)
  let seed=118
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const geo=new T.DodecahedronGeometry(1),mat=new T.MeshPhongMaterial({flatShading:true,shininess:10})
  const o=new T.Object3D(),chunks=new Map()
  function rock(x,y,z,w,h,d,c,angle=(rand()-.5)*.42){
    const key=Math.floor(x/30)+':'+Math.floor(y/32)
    if(!chunks.has(key)){
      const batch=new T.InstancedMesh(geo,mat,1500);batch.count=0;scene.add(batch);chunks.set(key,batch)
    }
    const rocks=chunks.get(key)
    o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,rand()*.48,angle);o.updateMatrix()
    rocks.setMatrixAt(rocks.count,o.matrix);rocks.setColorAt(rocks.count++,new T.Color(c))
  }
  const coral=model('Coral')
  for(let [l,r,d,t] of shelves){
    const wall=d<-90&&t>0
    if(wall){for(let y=-95;y<12;y+=4)rock((r+l)/2,y,0,7,6,4,0x14506a);continue}
    for(let i=l+1;i<r;i+=2){
      const cool=t<-30,west=i<-30,east=i>30
      rock(i,(t+d)/2,-1,2.7,(t-d)*.57,3.9,cool?0x272052:0x103558,0)
      rock(i,t-1.65,-.65,2.3,2.04,3.2,cool?0x3f3c80:0x177889)
      rock(i,t-1,-1,2,1.25,2.6,cool?(east?0xad65dc:west?0x6164c0:0xbd5f47):west?0x87c850:0x46c9ae)
      rock(i,d+.7,-.2,2.3,1.36,2.6,0x123257)
      for(let j=0;j<6;j++){
        const z=-2-rand()*4
        rock(i+rand(),t-.04,z,.13,(west?6:2)*rand()+.55,.3,cool?j%2?0x7750bd:0xba73cd:j%2?0x20967f:0x80cf71)
        rock(i+rand(),t-.45,1.4+rand(),.51,.43,.45,j%2?0x346c80:0x21516a)
      }
      if(rand()<.48){
        const c=coral.clone();c.position.set(i,t-.53,rand()*4-3);c.scale.setScalar(.56+rand()*.89);c.rotation.y=rand()*6;scene.add(c)
      }
    }
  }
  // Receding towers and a broken colonnade behind the swimming plane.
  for(let i=-115;i<=115;i+=7){
    for(let y of [-16,-55,-93]){
      const high=rand()*(y<-80?11:17)+4,z=-13-rand()*19
      rock(i,y,z,5+rand()*6,high,5,y<-30?0x352766:0x126285)
      if(rand()<.6)for(let j=0;j<7;j++)rock(i+j*.7,y+high*.8,z,.58,rand()*6,1,y<-30?0x5d4194:0x23a7a4)
    }
  }
  for(const x of [-81,-71,-61,-51,-41,42,52,62,72,82]){
    const y=x<0?-10:-48
    obj(scene,cylinder,0x80909a,x,y+5,-9,1,18,1)
    obj(scene,cylinder,0x516680,x+5,y-3,-9,1.46,12,1.46).rotation.z=Math.PI/2
    obj(scene,cylinder,0xb3b29b,x,y+14,-9,1.6,.7,1.6)
    if(x!==-41&&x!==82)obj(scene,new T.TorusGeometry(5,1,8,20,Math.PI),0x9092aa,x+5,y+14,-9)
  }
  const organs=pipes.map(p=>{
    const g=group(p.x,p.y),h=p.y+(p.y<-20?48:10)
    obj(g,cylinder,0xaa633b,0,-h/2-2,-.61,.82,h+4,.82)
    obj(g,cylinder,0x80452e,0,-h-3,-.65,1.25,24,1.25).rotation.z=Math.PI/2
    for(let j of [0,-1.08,-h+.5])obj(g,cylinder,0xe6a143,0,j,-.61,1.04,.36,1.04)
    const top=obj(g,sphere,0xffca73,0,.65,-.48,.74,.74,.74,true)
    glow(g,0,.65,-.58,5,0xffc636)
    return top
  })
  const pearls=shells.map(p=>{
    const c=group(p.x,p.y)
    for(let k=-3;k<=3;k++)obj(c,sphere,k%2?0xea507b:0xff99ad,k*.31,0,0,.34,1.01,.36).rotation.z=-.26*k
    obj(c,sphere,0xfff6e5,0,-.38,.48,.42,.42,.42,true)
    glow(c,0,-.32,.53,3.1,0xffb7ec);return c
  })
  const rays=[model('Ray'),model('Ray')];scene.add(...rays);rays[1].scale.setScalar(1.85)
  const jellies=[0,1,2].map(()=>{
    const g=group(0,0)
    obj(g,sphere,0xff4576,0,0,0,1.73,1.24,1.53)
    obj(g,sphere,0xffbcc4,0,-.49,0,1.8,.22,1.61,true)
    for(let j=-2;j<=2;j++)obj(g,sphere,0xfc5289,j*.59,-1.51,0,.113,1.1,.104)
    glow(g,0,0,.8,6,0xff3047)
    return g
  })
  for(const x of [-64,0,64]){
    for(let a of [-1,1]){
      for(let y of (x?[ -13,-19 ]:[-13,-19,-51,-58])){
        const hx=x+7.8*a
        obj(scene,cylinder,0x79514c,hx,y,0,.53,1.5,.53)
        obj(scene,cylinder,0x8efff1,hx,y,0,.59,.77,.59,true)
        glow(scene,hx,y,.6,3,0x79ffee)
      }
    }
  }
  const hot=group(0,-47,-3.2)
  for(let j=-2;j<=2;j++){
    obj(hot,cylinder,0x451e35,j*1.63,-1.25,0,.88,5.5,.88)
    obj(hot,cylinder,0xff7631,j*1.63,1.48,0,.96,.25,.96,true)
  }
  obj(hot,cylinder,0x6d3f46,0,-4,0,1.33,25,1.33).rotation.z=Math.PI/2
  for(let a of [-1,1])obj(hot,cylinder,0xe8803b,a*6,-4,0,1.53,1,1.53).rotation.z=Math.PI/2
  const vent=Array.from({length:50},()=>obj(hot,geo,0xffaa54,rand()*8-4,0,rand()*2-1,.1,.33,.1,true))
  const whale=model('Leviathan'),calf=whale.clone()
  scene.add(whale,calf);calf.scale.setScalar(.4)
  const hearts=stars.map(p=>ring(p.x,p.y,2,0xffce5c))
  const gates=course.map(p=>ring(p.x,p.y,3.5))
  const wave=ring(0,0,1),song=ring(0,0,1,0xffdd80)
  for(let m of [wave,song]){m.material.transparent=true;m.material.depthWrite=false}
  const shoal=new T.InstancedMesh(geo,mat,96);scene.add(shoal);shoal.frustumCulled=false
  const specks=new T.BufferGeometry(),dust=new Float32Array(450*3)
  for(let i=0;i<450;i++){dust[i*3]=rand()*80-40;dust[i*3+1]=rand()*56-28;dust[i*3+2]=rand()*24-18}
  specks.setAttribute('position',new T.BufferAttribute(dust,3))
  const snow=new T.Points(specks,new T.PointsMaterial({color:0xc9fbff,size:.091,transparent:true,opacity:.54,map:halo,depthWrite:false}));scene.add(snow)
  const spray=new T.MeshBasicMaterial({color:0xd9ffff,transparent:true,opacity:.58})
  const bubbles=Array.from({length:28},()=>obj(scene,sphere,spray,0,0,0,.06))
  const shade=new T.MeshBasicMaterial({map:halo,transparent:true,color:0x000519,opacity:.7,depthWrite:false})
  const shadows=[0,1].map(()=>{const m=obj(scene,plane,shade,0,0,0,2.65,1.65,1);m.rotation.x=-Math.PI/2;return m})
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const seaLight=new T.PointLight(0x44ffff,0,32);seaLight.position.set(-3,-75,-1);scene.add(seaLight)
  const sparks=new T.InstancedMesh(geo,new T.MeshBasicMaterial({color:0xffeca0}),84);scene.add(sparks);sparks.frustumCulled=false
  const star=new T.OctahedronGeometry(1)
  const marks=stars.map(p=>obj(scene,star,0xffee93,p.x,p.y,-.2,.45,1,.45,true))
  const up=new T.Vector3(0,1,0),dir=new T.Vector3()
  let prevColors=false,yaw=0,prev=0
  return s=>{
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    if(w!==canvas.width||h!==canvas.height){
      renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()
    }
    cam.position.set(s.x+(motion.matches?0:s.vx*.23),s.y+2.5,Math.max(21,24/cam.aspect)+(5*T.MathUtils.smoothstep(-s.y,51,70)))
    cam.lookAt(cam.position.x,s.y-.7,0)
    deep.position.set(0,0,-118).applyQuaternion(cam.quaternion).add(cam.position);deep.quaternion.copy(cam.quaternion)
    deep.scale.set(59*cam.aspect,59,1)
    const depth=T.MathUtils.smoothstep(-s.y,7,35)
    deep.material.opacity=depth
    scene.fog.near=cam.position.z+3
    scene.fog.far=cam.position.z+33
    scene.fog.color.lerpColors(aqua,violet,depth)
    for(const map of [tex,abyss]){
      map.repeat.set(Math.min(1,cam.aspect/1.85),Math.min(1,1.65/cam.aspect));map.offset.set((1-map.repeat.x)*(.5+s.x/200),(1-map.repeat.y)*.5)
    }
    const dt=Math.max(0,Math.min(.2,s.t-prev));prev=s.t
    yaw+=((s.face===1?-.22:-2.92)-yaw)*Math.min(1,dt*11)
    sub.position.set(s.x,s.y+(motion.matches?0:.09)*Math.sin(s.t*3),0);sub.rotation.set(0,yaw,s.vy*.024,'YXZ')
    prop.visible=s.pearls.length<3
    for(let rotor of twins){rotor.visible=!prop.visible;rotor.rotation.x=prop.rotation.x}
    prop.rotation.x+=dt*(6+Math.hypot(s.vx,s.vy)*3)
    cable.visible=s.hook>=0
    sites.forEach(({unit:m,lock,port,light,flowers},i)=>{
      const b=s.bells[i]
      m.position.set(b.x,b.y,0);m.rotation.z=b.vx*.034
      lock.visible=!open(s,i);lock.position.copy(m.position)
      light.visible=!s.done.includes(i)
      for(const f of flowers){
        f.visible=!light.visible
        f.scale.y=s.ring&&s.last===i?.3+.7*Math.min(1,(2-s.ring)*1.8):1
        f.rotation.z=.075*Math.sin(s.t*1.6+i)
      }
      port.getObjectByName('halo').visible=!s.done.includes(i)||s.last===i&&s.ring>0
      if(i===s.hook){
        dir.subVectors(m.position,sub.position);cable.scale.y=dir.length()
        cable.quaternion.setFromUnitVectors(up,dir.normalize());cable.position.lerpVectors(sub.position,m.position,.5)
      }
    })

    shadows.forEach((m,i)=>{
      const p=i?s.bells[s.hook]:s
      m.visible=false
      if(p)for(const [l,r,,top] of shelves)if(p.x>=l&&p.x<=r&&p.y>=top&&p.y-top<9){
        m.visible=true;m.position.set(p.x,top+.44,0)
        m.scale.x=(i?1.5:2.6)*(1+(p.y-top)*.038);break
      }
    })
    const t=s.t
    organs.forEach((m,i)=>{m.material.color.set(s.lit.includes(i)?0x4affc2:0xffbb44);m.position.y=.7+Math.sin(t*3+i)*.21})
    pearls.forEach((m,i)=>{m.visible=!s.pearls.includes(i);m.position.y=shells[i].y+.35*Math.sin(t*2)})
    for(let i=0;i<2;i++){
      const ray=rays[i]
      ray.position.set(i||s.ray?74+i*2+Math.sin(t)*2:s.calf.x,i||s.ray?3+i*1.9+Math.cos(t*2):s.calf.y,i?-3:0)
      ray.rotation.y=i?-2.57:-.68
      for(let a of [-1,1])ray.getObjectByName('wing'+a).rotation.x=a*Math.sin(t*4+i)*.53
    }
    jellies.forEach((g,i)=>{
      const q=jelly(s,i);g.position.set(q.x,q.y,0)
      g.scale.setScalar(s.stun?.39:1+.09*Math.sin(t*4));g.rotation.z=.18*Math.sin(t*3)
    })
    vent.forEach((m,i)=>{m.visible=!s.quiet;m.position.y=1.6+(i*13+t*13)%18})
    for(let i=0;i<2;i++){
      const w=i?calf:whale
      w.visible=!i||s.pearls.length===6
      w.position.set((s.run?-77+163*s.clock/rivalTime:Math.sin(t*.41)*1.4)-i*9,-76+Math.cos(t*1.5+i)*(s.awake?1.3:.28)+i*4,-4-i*3)
      w.rotation.y=-.27;w.rotation.z=s.awake?.13*Math.cos(t):-.06
      w.getObjectByName('tail').rotation.z=Math.sin(t*2)*.3
      w.getObjectByName('eyes').visible=s.awake||s.flash>0
      for(let a of [-1,1])w.getObjectByName('fin'+a).rotation.x=a*.39*Math.sin(t*2.1)
    }
    seaLight.intensity=s.awake?148+50*Math.sin(t*2):s.beat*40
    sparks.visible=s.awake&&!motion.matches&&s.region===6
    if(sparks.visible){
      for(let i=0;i<84;i++){
        const age=(t*.45+i/84)%1,a=i*9.81,r=(s.flash?15:7)*age
        o.position.set(whale.position.x+r*Math.cos(a),-75+age*7+r*Math.sin(a),-3+Math.sin(i))
        o.rotation.set(a,t*3,0);o.scale.setScalar(.13*(1-age));o.updateMatrix()
        sparks.setMatrixAt(i,o.matrix)
      }
      sparks.instanceMatrix.needsUpdate=true
    }
    hearts.forEach((m,i)=>{m.visible=s.done.length===6&&!s.awake&&s.beat===i;marks[i].visible=m.visible;marks[i].rotation.y=t*2;m.scale.setScalar(2+.3*Math.sin(t*5))})
    gates.forEach((m,i)=>{m.visible=s.awake&&(s.run===i||s.run>0&&i>s.run);m.material.color.set(i===s.run?0xffdf69:0x67dbe9)})
    wave.visible=s.pulse>0
    if(wave.visible){wave.position.set(s.origin.x,s.origin.y,.36);wave.scale.setScalar(10*(.69-s.pulse)/.69);wave.material.opacity=s.pulse*1.4}
    song.visible=s.ring>0
    if(song.visible){song.position.copy(sites[s.last].port.position);song.scale.setScalar(2+(2-s.ring)*11);song.material.opacity=s.ring/2}
    for(let i=0;i<96;i++){
      const a=i%12,k=i-a,u=(k*24.71+t*(k%5+1.4))%221-110
      o.position.set(u+a*.81,6-(k*3.9)%91+Math.sin(a*8)*2+Math.sin(t+a*.23),-6-i%5)
      o.rotation.set(0,Math.sin(t*9+i)*.37,.14*Math.cos(t+a*.23));o.scale.set(.53,.18,.11);o.updateMatrix()
      shoal.setMatrixAt(i,o.matrix);if(!prevColors)shoal.setColorAt(i,new T.Color(i%2?0xffbe6f:0x82edfc))
    }
    prevColors=true;shoal.instanceMatrix.needsUpdate=true
    snow.position.set(Math.round(s.x/30)*30,Math.round(s.y/18)*18+Math.sin(t*.38)*1.74,0)
    spray.color.set(s.dash?0x3affff:s.best&&s.best<=rivalTime?0xffd03f:0xd9ffff)
    spray.opacity=s.dash||s.best&&s.best<=rivalTime?.94:.58
    bubbles.forEach((b,i)=>{
      const age=(t*1.35+i/28)%1
      if(age<dt*1.35||!b.userData.used){b.position.copy(sub.position);b.position.x-=1.8*Math.cos(yaw);b.userData.used=true}
      b.position.y+=dt*(1.9+i%4);b.position.x+=dt*Math.cos(i*8+t);b.scale.setScalar((s.dash?.26:.13)*(1-age))
    })
    renderer.render(scene,cam)
  }
}
