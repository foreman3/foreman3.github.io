import * as T from './vendor/three.module.min.js'
import {group,mesh,box,cyl,sea,boat,island} from './island.js'
import {radius,advance,step,speed,strike,distance} from './golf.js'

const red=0xff3435, white=0xffffff, ink=0x14344a
const tau=Math.PI*2
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function star(root) {
  const shape=new T.Shape()
  for(let i=0;i<10;i++) {
    const a=i*tau/10, r=i%2?.161:.303
    shape[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)
  }
  const coin=group(root)
  const gem=mesh(coin,new T.ExtrudeGeometry(shape,{depth:.08,bevelSize:.04,bevelThickness:.05,bevelSegments:2}),
    new T.MeshStandardMaterial({color:0xffbf00,emissive:0xd36600,emissiveIntensity:.53,roughness:.32}),0,0,-.04)
  gem.castShadow=false
  mesh(coin,new T.ShapeGeometry(shape),new T.MeshBasicMaterial({color:0xfff16a}),0,0,.094).scale.setScalar(.82)
  return coin
}
function disc(parent,r,color,opacity=1) {
  const item=mesh(parent,new T.CircleGeometry(r,40),
    new T.MeshBasicMaterial({color,opacity,transparent:opacity<1}))
  item.rotation.x=-Math.PI/2
  item.castShadow=false
  return item
}
function ring(parent,r,size,color) {
  const item=mesh(parent,new T.RingGeometry(r,r+size,48),new T.MeshBasicMaterial({color,side:T.DoubleSide}))
  item.rotation.x=-Math.PI/2
  item.castShadow=false
  return item
}

export function createView(canvas) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  const scene=new T.Scene()
  const camera=new T.PerspectiveCamera(31,1,.2,100)
  const sun=new T.DirectionalLight(0xfff2da,2.22)
  sun.position.set(-7,13,4)
  sun.castShadow=true
  sun.shadow.mapSize.setScalar(innerWidth<900?1024:2048)
  Object.assign(sun.shadow.camera,{left:-13,right:13,top:12,bottom:-12,near:.1,far:40})
  sun.shadow.normalBias=.019
  sun.shadow.bias=-.0002
  const sky=new T.HemisphereLight(0xfffaff,0xb1daff,1.97)
  scene.add(sky,sun)
  const ocean=sea(scene)
  const boats=[boat(scene,0xfd5322),boat(scene,0xffac00)]
  const ball=mesh(scene,new T.SphereGeometry(radius,32,20),
    new T.MeshStandardMaterial({color:white,roughness:.28}))
  ball.castShadow=false
  const shadow=disc(scene,.21,0x00382f,.42)
  const guide=group(scene)
  const aim=ring(guide,.31,.044,white)
  const dots=Array.from({length:32},()=>disc(guide,.065,white))
  const end=ring(guide,.155,.046,0xffed64)
  const cup=group(scene)
  ring(cup,.33,.055,white).position.y=.012
  disc(cup,.34,0x082337).position.y=.009
  const pin=group(cup)
  for(let i=0;i<8;i++) cyl(pin,i%2?white:red,0,.154+i*.3,0,.034,.31)
  cyl(pin,ink,0,2.45,0,.057,.09)
  const flag=group(pin,0,2.4,0)
  const cloth=new T.Shape()
  cloth.moveTo(0,0)
  cloth.lineTo(1.07,-.33)
  cloth.lineTo(0,-.64)
  mesh(flag,new T.ExtrudeGeometry(cloth,{depth:.037,bevelEnabled:false}),
    new T.MeshStandardMaterial({color:red,emissive:0x7d0000}))
  const bursts=Array.from({length:48},(_,i)=>{
    const item=box(scene,[0xffc716,red,white,0x00b7b8][i%4],0,0,0,.105,.048,.065)
    item.castShadow=item.visible=false
    return item
  })
  function celebrate(x,z,time,large=false) {
    for(const [i,item] of bursts.entries()) {
      if(!large && i>=11) break
      const a=i*2.4, v=(1+i%5*.39)*(large?1.45:.8)
      item.userData={x,z,time,dx:Math.sin(a)*v,dz:Math.cos(a)*v,dy:large?4+i%6*.8:2+i%3}
      item.visible=!reduced
    }
  }
  let hole, scenery, props, coins, arms, yaw, lastAngle, lastZoom, width, height
  function load(h,index) {
    bursts.forEach(item=>item.visible=false)
    if(hole===h) return
    if(scenery) {
      scene.remove(scenery)
      scenery.traverse(o=>{
        if(!o.isMesh) return
        o.geometry.dispose()
        o.material.map?.dispose()
        o.material.dispose()
      })
    }
    hole=h
    scenery=group(scene)
    props=island(scenery,h,index)
    const dusk=[0,.08,.28,.63,1][index]
    ocean.dusk.value=dusk
    sun.color.set(0xfff2da).lerp(new T.Color(0xff9849),dusk)
    sun.position.set(-7+index*2,13-dusk*5,4-index*2.9)
    sky.color.set(0xfffaff).lerp(new T.Color(0xe7cfff),dusk)
    cup.position.set(h.cup[0],0,h.cup[1])
    coins=h.stars.map(([x,z])=>{
      const item=star(scenery)
      item.position.set(x,.45,z)
      const shade=disc(scenery,.176,0x294900,.38)
      shade.position.set(x,.014,z)
      return {item,shade}
    })
    arms=h.rotors.map(([x,z,r])=>{
      const arm=group(scenery,x,0,z)
      const n=11
      for(let i=0;i<n;i++) box(arm,i%2?white:red,2*r*((i+.5)/n-.5),.24,0,2*r/n,.33,.3)
      cyl(arm,ink,0,.27,0,.25,.54)
      cyl(arm,0xffbb12,0,.55,0,.19,.08)
      arm.children.forEach(o=>o.castShadow=false)
      return arm
    })
    renderer.shadowMap.needsUpdate=true
    lastAngle=null
  }
  function frame(angle,zoom) {
    width=canvas.clientWidth
    height=canvas.clientHeight
    const resize=canvas.width!==Math.floor(width*renderer.getPixelRatio()) ||
      canvas.height!==Math.floor(height*renderer.getPixelRatio())
    if(resize || lastAngle===null) {
      renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<=900?1.4:1.6))
      renderer.setSize(width,height,false)
    }
    if(angle===lastAngle&&zoom===lastZoom&&!resize) return
    lastAngle=angle
    lastZoom=zoom
    camera.aspect=width/height
    const portrait=width<height
    yaw=angle+(portrait?-1.28:-.23)
    const pitch=portrait?.99:.894
    const sin=Math.sin(yaw), cos=Math.cos(yaw)
    const frontTower=sin*props.tx+cos*props.tz
    props.tall.material.opacity=T.MathUtils.lerp(1,.23,T.MathUtils.smoothstep(frontTower,3,5.5))
    const tan=Math.tan(camera.fov*Math.PI/360)
    let dist=0
    const roomX=portrait?.86:.8, roomY=height<500?.63:.70
    for(const [x,z] of hole.path) {
      const front=sin*x+cos*z
      const lateral=cos*x-sin*z
      const extent=Math.max(Math.abs(lateral)/(camera.aspect*roomX),Math.abs(front)*Math.sin(pitch)/roomY)
      dist=Math.max(dist,extent/tan+front*Math.cos(pitch))
    }
    dist=Math.max(dist,portrait?31:21)
    const x=hole.cup[0]*zoom, z=hole.cup[1]*zoom
    dist*=1-zoom*.58
    camera.position.set(x+dist*Math.cos(pitch)*sin,dist*Math.sin(pitch),z+dist*Math.cos(pitch)*cos)
    camera.lookAt(x,0,z)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  const ray=new T.Raycaster(), ground=new T.Plane(new T.Vector3(0,1,0),0)
  function groundAt(x,y) {
    ray.setFromCamera({x:x/width*2-1,y:1-y/height*2},camera)
    return ray.ray.intersectPlane(ground,new T.Vector3())
  }
  let previousBall, previousAngle, previousPower
  function preview(state) {
    const {b,angle,power,time}=state
    if(!hole.rotors.length && previousBall===b && previousAngle===angle && previousPower===power) return
    previousBall=b
    previousAngle=angle
    previousPower=power
    const p={...b}
    aim.position.set(b.x,.03,b.z)
    strike(p,angle,power)
    let n=0, next=.46
    for(let i=1;i<=475 && speed(p) && n<dots.length;i++) {
      next-=speed(p)*step
      advance(p,hole,time+i*step)
      if(next<=0) {
        dots[n].position.set(p.x,.04,p.z)
        dots[n].visible=true
        n++
        next+=.31
      }
    }
    for(;n<dots.length;n++) dots[n].visible=false
    end.visible=!p.sunk && speed(p)===0 && distance(p,[b.x,b.z])>.36
    end.position.set(p.x,.05,p.z)
  }
  function draw(state) {
    const {time,b,collected,angleCam,sink}=state
    const zoom=reduced?0:T.MathUtils.smoothstep(sink,0,.55)*(1-T.MathUtils.smoothstep(sink,.87,1.32))
    frame(angleCam,zoom)
    const t=reduced?0:time
    ocean.time.value=t
    boats.forEach((boat,i)=>{
      boat.position.set(i?-3.25:8.65,-.97+.05*Math.sin(t*1.7+i),i?6.65:-5.08)
      boat.rotation.set(.06*Math.cos(t+i),i?-.65:.35,.07*Math.sin(t*1.3+i))
    })
    flag.rotation.y=yaw+.17*Math.sin(t*2.5)
    pin.position.y=zoom*1.5
    ball.position.set(b.x,radius-Math.min(.24,sink)*1.44,b.z)
    ball.scale.setScalar(Math.max(0,1-sink*3.8))
    shadow.position.set(b.x+.053,.02,b.z-.036)
    shadow.visible=!sink
    coins.forEach(({item,shade},i)=>{
      item.visible=shade.visible=!collected[i]
      item.rotation.set(-.62,yaw,.12*Math.cos(t*2+i),'YXZ')
      item.position.y=.47+Math.sin(t*2.9+i)*.07
    })
    arms.forEach((a,i)=>a.rotation.y=-hole.rotors[i][3]*time)
    guide.visible=state.mode==='aim'
    if(guide.visible) preview(state)
    else previousBall=null
    for(const o of bursts) if(o.visible) {
      const k=o.userData, dt=time-k.time
      o.position.set(k.x+k.dx*dt,.36+k.dy*dt-7.4*dt*dt,k.z+k.dz*dt)
      o.rotation.set(dt*8,dt*5,k.dx*dt)
      o.visible=o.position.y>.05
    }
    renderer.render(scene,camera)
  }
  return {load,draw,groundAt,celebrate}
}
