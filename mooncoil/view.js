import * as T from './vendor/three.module.min.js'
import stock from './carvings.js'
import {courts,ready,seal,ordered,nextDrum,preview} from './sim.js'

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
    m.material.side=T.DoubleSide;m.castShadow=m.receiveShadow=true;m.position.set(...pivot);m.name=id;g.add(m)
  }
  return g
}


export function world(canvas){
  const r=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.15,150)
  const sun=new T.DirectionalLight(0xffe0b0,2.25)
  sun.position.set(-9,24,8)
  scene.add(sun,new T.HemisphereLight(0xfff7fc,0xdec0ff,1.73))
  r.shadowMap.enabled=sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:60})
  sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.035
  const loader=new T.TextureLoader()
  function texture(file){
    let t=loader.load(file,()=>canvas.dispatchEvent(new Event('paint')),undefined,()=>canvas.classList.add('missing'))
    t.colorSpace=T.SRGBColorSpace;return t
  }
  const peaks=scene.background=texture('peaks.webp')
  const table=new T.Group()
  scene.add(table)
  function put(mesh,x,y,z,p=table){
    p.add(mesh);mesh.position.set(x,y,z);return mesh
  }
  const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,24,16)
  function mesh(g,c,x,y,z){
    let m=put(new T.Mesh(g,c.isMaterial?c:new T.MeshPhongMaterial({color:c,shininess:42})),x,y,z)
    m.castShadow=m.receiveShadow=true;return m
  }
  function box(c,x,y,z,w,h,d){
    const m=mesh(cube,c,x,y,z);m.scale.set(w,h,d);return m
  }
  const glow=c=>new T.MeshBasicMaterial({color:c})
  const gold=0xffb249,red=0xa22825,navy=0x212139,mint=glow(0x5bffea)
  const floor=new T.MeshPhongMaterial({map:texture('coil.webp'),shininess:11,specular:0x23202a})
  box(navy,0,-1,0,21.2,1.6,19.2)
  box(gold,0,-.56,0,21.3,.14,19.3)
  box(floor,0,-.11,0,20,.22,18)
  const gate=put(model('Gate'),0,.04,-9)
  const barrier=box(red,0,.3,-9,4,.65,.42)
  const temples=[],fins=[]
  for(let a of [-1,1]){
    box(red,a*10.31,.1,0,.62,.97,18.8)
    box(gold,a*10.31,.62,0,.63,.115,18.8)
    box(red,a*6,.12,-9.3,8,.78,.58)
    box(gold,a*6,.56,-9.3,8,.1,.59)
    box(red,0,.13,a*9.23,a===1?20:.1,.4,.44)
    const slope=box(red,a*7.54,.22,5.73,5.55,.52,.8)
    slope.rotation.y=a*.46
    const trim=box(gold,a*7.54,.51,5.73,5.55,.08,.8)
    trim.rotation.y=a*.46
    fins.push(put(model('Fin'),a*5.02,.1,6.96))
    temples.push(put(model('Temple'),a*15,-5,-6,scene))
    for(let k=-3;k<=3;k++){
      box(navy,a*10.28,.46,k*2.9,.85,1.2,.81)
      box(gold,a*10.28,1.08,k*2.9,.86,.14,.82)
    }
  }
  const ball=mesh(sphere,new T.MeshPhongMaterial({color:0xfaffff,emissive:0x96e4ff,specular:0xffffff,shininess:26}),0,.55,0)
  ball.scale.setScalar(.55)
  const aura=put(new T.PointLight(0x47fcff,18,4),0,.87,0)
  const drums=Array.from({length:6},()=>put(model('Drum'),0,0,0))



  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const cyan=glow(0x75faff),warm=glow(0xffde72),fire=glow(0xff5739)
  function ring(radius,thick,color){
    const o=mesh(new T.TorusGeometry(radius,thick,7,44),color,0,.1,0)
    o.rotation.x=Math.PI/2
    return o
  }
  const halo=ring(1.45,.084,warm),spark=mesh(new T.IcosahedronGeometry(.59,1),fire,0,1,0)
  const sparkLight=put(new T.PointLight(0xff482e,30,5),0,1,0)
  const scales=mesh(new T.OctahedronGeometry(.72),new T.MeshPhongMaterial({color:0x37ffff,emissive:0x08709e,flatShading:true}),0,.94,0)
  const scaleRing=ring(.89,.045,cyan)
  const ripples=Array.from({length:6},()=>ring(1,.056,warm))
  const inlays=Array.from({length:9},(_,j)=>{
    let gem=mesh(new T.OctahedronGeometry(.235),cyan,(j-4)*.7,.24,8.2)
    gem.scale.y=.54;return gem
  })
  const sparks=Array.from({length:5},()=>mesh(sphere,warm,0,0,0))
  const beacons=Array.from({length:3},(_,i)=>box(mint,0,.07,-7.85+i*.43,1.7-i*.36,.06,.19))
  const cuffs=drums.map(()=>ring(1.04,.14,gold))
  const ice=Array.from({length:3},()=>mesh(new T.IcosahedronGeometry(1,0),new T.MeshPhongMaterial({color:0x91d7ff,emissive:0x034db1,flatShading:true}),0,1,0))
  const dragon=put(model('Ryu'),0,2,-14,scene)
  const body=Array.from({length:18},(_,i)=>mesh(new T.IcosahedronGeometry(1,1),i%3?0x198479:gold,0,0,0))
  const trail=Array.from({length:12},()=>mesh(sphere,mint,0,0,0))
  const dots=Array.from({length:45},()=>mesh(new T.IcosahedronGeometry(.126,1),mint,0,0,0))
  const path=dots.map(()=>({}))
  for(let d of [...trail,...dots])d.castShadow=false
  const base=new T.Vector3(),tmp=new T.Object3D(),tone=new T.Color()
  const leaves=new T.InstancedMesh(new T.OctahedronGeometry(),new T.MeshBasicMaterial(),110)
  const islands=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshPhongMaterial({flatShading:true}),560)
  scene.add(leaves,islands);leaves.frustumCulled=islands.frustumCulled=false
  function instance(set,i,x,y,z,w,h,d,c,angle=0){
    tmp.position.set(x,y,z);tmp.rotation.set(angle,angle*2,angle)
    tmp.scale.set(w,h,d);tmp.updateMatrix();set.setMatrixAt(i,tmp.matrix)
    if(c)set.setColorAt(i,tone.setHex(c))
  }
  function decorate(index){
    const hue=courts[index][3]
    let n=0
    function rock(...args){instance(islands,n++,...args)}
    temples.forEach((m,i)=>{
      m.visible=index===0||index===5||index===7||i===index%2
      m.position.set((i?1:-1)*(14.3+index%3),-3-index%2,-7+index%3*3)
    })
    for(let a of [-1,1]){
      for(let k=0;k<7;k++){
        let x=a*(17+Math.sin(k*11)*1.65),z=-17+4*k,h=-6+Math.cos(k*3+index)*2
        rock(x,h-5,z,3,5.8,3,0x343650)
        rock(x,h,z,2.8,1.1,2.75,[0x53725c,0x7e404a,0x378ba1,0x77393c,0xb2eeff,0x443366,0x774264,0x5d7858,0x184a6b][index])
        if(index===4||index===3){
          for(let j=0;j<6;j++)rock(x+Math.cos(j)*1.5,h+1,z+Math.sin(j),.72,1.8+Math.sin(j*k),.78,j%2?hue:index===3?0xffab32:0xedffff,.15*Math.cos(j))
        }else if(index===2||index===8){
          for(let j=0;j<9;j++)rock(x-a*2.42,h-4,z+.31*j-1.2,.35,5.2,.35,j%2?0x21c5dc:0xadf4ff)
        }else{
          rock(x,h+1.36,z,.34,2.26,.34,0x582736)
          for(let j=0;j<10;j++)rock(x+1.35*Math.cos(j),h+3.1+Math.sin(j*8),z+1.6*Math.sin(j),1.21,1.02,1.19,
            j%3===0?hue:[0xec5336,0xe03522,0,0,0,0x7654ae,0xff63a7,0xc43224][index])
        }
      }
    }
    // Stairway of lanterns stretching from the launch gate into the clouds.
    for(let a of [-1,1])for(let j=0;j<15;j++){
      let z=-11-j*1.53,y=-1.7+j*.37,x=a*3.25+Math.sin(j*.6)*2
      rock(x,y,z,.16,1.43,.16,0x572430)
      rock(x,y+1.31,z,.42,.65,.42,0xff5033)
      rock(x,y+1.85,z,.43,.09,.43,0xffd184)
      rock(x-a*1.6,y-.42,z,2.68,.26,1.22,j%2?0x964536:0x622b3b)
    }
    islands.count=n;islands.instanceMatrix.needsUpdate=islands.instanceColor.needsUpdate=true
    for(let i=0;i<leaves.count;i++)leaves.setColorAt(i,tone.setHex(i%3?hue:0xfff4be))
    leaves.instanceColor.needsUpdate=true
    sun.color.setHex(hue).lerp(new T.Color(0xfff0dc),.53)
    floor.color.setHex(hue).lerp(new T.Color(0xffffff),.3)
    scene.backgroundIntensity=[1,.87,.84,.51,.94,.35,.54,.85,.22][index]
  }
  let width,height,region=-1,last=-1,warmed=false
  function draw(s){
    if(width!==canvas.clientWidth||height!==canvas.clientHeight){
      width=canvas.clientWidth;height=canvas.clientHeight
      r.setPixelRatio(Math.min(devicePixelRatio,width>900?1.5:1.8))
      r.setSize(width,height,false)
      cam.aspect=width/height;cam.updateProjectionMatrix()
      base.set(0,22.5,17.2).multiplyScalar(Math.max(1.069,1.35/cam.aspect))
    }
    const i=s.region,t=reduced?0:s.t
    if(i!==region){decorate(i);region=i}
    peaks.repeat.set(Math.min(cam.aspect/2.4,1),Math.min(2.4/cam.aspect,1))
    peaks.offset.set((1-peaks.repeat.x)*(.33+i*.04),(1-peaks.repeat.y)*.5)
    const fly=s.rest?1:Math.min(1,s.travel/2.5),f=reduced?0:fly*fly*(3-2*fly)
    cam.position.copy(base);cam.position.z-=13*f;cam.position.y+=2*f
    cam.lookAt(0,f*3,-13*f)
    dragon.visible=i===7||s.done.includes(7)
    dragon.position.set((1-f)*5.48+Math.sin(t*2)*.46,-1.22+f*4.62+.4*Math.sin(t*3),-13+f*1.8)
    dragon.rotation.x=-.65+f*.24
    dragon.scale.setScalar(.95+.77*f)
    dragon.getObjectByName('jaw').rotation.x=.17+.13*Math.sin(t*5)
    body.forEach((o,j)=>{
      o.visible=dragon.visible
      const k=j*.38
      o.position.set(dragon.position.x+1.7*k,dragon.position.y+Math.sin(k+t*2),dragon.position.z-1.45-Math.sin(k)*2+k*.6)
      o.scale.setScalar((1.25+f*.43)*(1-j*.05))
    })
    for(let j=0;j<leaves.count;j++){
      const z=((j*7.3+t*1.4)%34)-24
      let x=(j%2?1:-1)*(11.4+j%11+Math.cos(t+j)),y=7-(j*5.36+t*1.5)%14
      if(fly){x=Math.sin(j*7.5)*fly*12;y+=fly*4}
      instance(leaves,j,x,y,z,.13,.05,.23,0,j+t)
    }
    leaves.instanceMatrix.needsUpdate=true
    gate.position.y=.04-5*f
    barrier.visible=!ready(s)
    inlays.forEach((gem,k)=>{gem.visible=k<s.scales.length;gem.material=s.scales.length===9?warm:cyan})
    sparks.forEach((orb,k)=>{
      orb.visible=!!s.spark&&!fly
      if(!orb.visible)return
      orb.position.set(s.spark.x+.13*Math.cos(k*2+t*22),.82,-s.spark.y-k*.22)
      orb.scale.setScalar(.4-k*.067)
    })
    beacons.forEach((m,j)=>m.visible=!barrier.visible&&Math.sin(t*7+j)>-.62)
    ball.position.set(s.x*(1-f),.56+f*(dragon.visible?5:2.8),-s.y-f*(dragon.visible?1:10))
    ball.material.color.setHex(s.scales.length===9?0xffab29:0xe4ffff)
    ball.material.emissive.setHex(s.power?0xff641b:s.scales.length===9?0xf09407:0x47ccff)
    aura.position.copy(ball.position);aura.position.y+=.55
    aura.color.setHex(s.power?0xff6537:0x47fcff)
    for(let j=trail.length-1;j>=0;j--){
      let o=trail[j]
      o.visible=!s.side&&s.age>j/60&&!reduced
      if(last!==s.t)o.position.copy(j?trail[j-1].position:ball.position)
      o.scale.setScalar(.38-j*.028);o.material=s.power?warm:mint
    }
    last=s.t
    drums.forEach((m,j)=>{
      const d=s.drums[j]
      m.visible=!!d;cuffs[j].visible=d?.hp===2
      const ripple=ripples[j]
      ripple.visible=!!d&&d.flash>.075&&!reduced&&!fly
      if(ripple.visible){
        ripple.position.set(d.x,.26,-d.y)
        ripple.scale.setScalar(2.1-d.flash*2.3)
        ripple.material=d.lit?mint:warm
      }
      if(!d)return
      m.position.set(d.x,d.lit?-1.053+d.flash*2.5:0,-d.y)
      cuffs[j].position.set(d.x,.82,-d.y)
      const top=m.getObjectByName('sun')
      if(!top.userData.tinted){top.material.vertexColors=false;top.userData.tinted=true}
      top.material.color.setHex(d.lit?0x63ffee:d.flash?0xffde82:0xe93e21)
    })
    const next=s.drums[nextDrum(s)]
    halo.visible=!!next&&ordered(i)
    if(halo.visible){halo.position.set(next.x,.22,-next.y);halo.scale.setScalar(1+.07*Math.sin(t*6))}
    ice.forEach((m,j)=>{
      m.visible=!!s.ice[j]
      if(m.visible){m.position.set(s.ice[j][0],.73,-s.ice[j][1]);m.rotation.y=t;m.scale.y=1.31}
    })
    // Keep light count stable so a spark never switches shader variants mid-shot.
    spark.visible=!!s.spark&&!fly
    sparkLight.intensity=spark.visible?30:0
    if(s.spark){spark.position.set(s.spark.x,.68,-s.spark.y);sparkLight.position.copy(spark.position)}
    scales.visible=scaleRing.visible=!s.claimed
    scaleRing.material=s.scales.includes(i)?warm:cyan
    scales.material.color.setHex(s.scales.includes(i)?0xffb42c:0x37ffff)
    scales.material.emissive.setHex(s.scales.includes(i)?0xad4e13:0x08709e)
    const [x,y]=seal(i)
    scales.position.set(x,1+.19*Math.cos(t*3),-y);scales.rotation.y=t*2
    scaleRing.position.set(x,.18,-y)
    const n=s.side?preview(s,path):0
    dots.forEach((o,j)=>{
      o.visible=j<n
      if(o.visible){o.position.set(path[j].x,.59,-path[j].y);o.material=path[j].bank?warm:mint}
    })
    fins.forEach((m,j)=>{
      let a=j?1:-1
      m.rotation.y=j*Math.PI-a*(s.flip===a&&!s.side?.68*Math.exp(-s.age*7):0)
    })
    if(!warmed){
      warmed=true
      r.compile(scene,cam)
    }
    r.render(scene,cam)
  }

  const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),-.55),p=new T.Vector3()
  draw.point=e=>{
    const b=canvas.getBoundingClientRect()
    ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},cam)
    ray.ray.intersectPlane(plane,p)
    return [p.x,-p.z]
  }
  return draw
}
