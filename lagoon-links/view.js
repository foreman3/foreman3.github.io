import * as T from './vendor/three.module.min.js'
import {group,mesh,box,cyl,sea,boat,island,model,batch} from './island.js'
import {radius,ground,crabZ,clamp,spread,speed} from './golf.js'
import {attractions} from './stunts.js'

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
  const camera=new T.PerspectiveCamera(31,1,.2,200)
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
  // Keep the ball readable on the far side of a loop or inside the crater.
  ball.renderOrder=10
  const beacon=ring(scene,.264,.047,0xffef69)
  Object.assign(beacon.material,{transparent:true,depthTest:false,depthWrite:false})
  beacon.renderOrder=12
  const shadow=disc(scene,.21,0x00382f,.42)
  const trail=Array.from({length:13},(_,i)=>{
    const particle=mesh(scene,new T.IcosahedronGeometry(.14),
      new T.MeshBasicMaterial({transparent:true,opacity:.73*(1-i/13),depthWrite:false,depthTest:false}))
    particle.renderOrder=4
    particle.scale.setScalar(1-i/14)
    particle.castShadow=particle.visible=false
    return particle
  })
  const guide=group(scene)
  const aim=ring(guide,.31,.044,white)
  const dots=Array.from({length:8},()=>disc(guide,.082,white,.99))
  const edges=[-1,1].map(()=>dots.map(()=>disc(guide,.061,0xffb928,.99)))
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
    const item=box(scene,new T.MeshBasicMaterial(),0,0,0,.105,.048,.065)
    item.castShadow=item.visible=false
    return item
  })
  function celebrate(x,z,time,large=false,height=0,splash=false) {
    for(const [i,item] of bursts.entries()) {
      if(!large && i>=(splash?26:11)) break
      const a=i*2.4, v=(1+i%5*.39)*(large?1.45:.8)
      item.material.color.set(splash?[0x15dcff,0xeaffff,0x69ffed][i%3]:[0xffc716,red,white,0x00b7b8][i%4])
      item.userData={x,z,time,height,dx:Math.sin(a)*v,dz:Math.cos(a)*v,dy:large||splash?4+i%6*.8:2+i%3}
      item.visible=!reduced
    }
  }
  let hole, scenery, props, coins, arms, crabs, yaw, lastAngle, lastZoom, lastLift, width, height
  let tour, bounds, embers, rings, updateRides, previousTime=0
  function load(h,index) {
    bursts.forEach(item=>item.visible=false)
    trail.forEach(item=>item.visible=false)
    previousTime=0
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
    updateRides=attractions(scenery,h)
    const dusk=[0,.08,.19,.09,.31,.14,.45,.64,.99][index]
    ocean.dusk.value=dusk
    sun.color.set(0xfff2da).lerp(new T.Color(0xff9849),dusk)
    sun.position.set(-7+index,13-dusk*5,4-index*1.45).multiplyScalar(h.tour?2:1)
    const extent=h.tour?23:13
    Object.assign(sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,far:65})
    sun.shadow.camera.updateProjectionMatrix()
    sky.color.set(0xfffaff).lerp(new T.Color(0xe7cfff),dusk)
    cup.position.set(h.cup[0],0,h.cup[1])
    coins=h.stars.map(([x,z])=>{
      const item=star(scenery)
      item.position.set(x,.45,z)
      const shade=disc(scenery,.176,0x294900,.38)
      shade.position.set(x,.024+ground(h,x,z),z)
      if(h.gaps.some(([u,v])=>x>=u&&x<=v))
        shade.position.y=1.02
      return {item,shade}
    })
    arms=h.kraken?[]:h.rotors.map(([x,z,r])=>{
      const arm=group(scenery,x,0,z)
      const n=11
      for(let i=0;i<n;i++) box(arm,i%2?white:red,2*r*((i+.5)/n-.5),.24,0,2*r/n,.33,.3)
      cyl(arm,ink,0,.27,0,.25,.54)
      cyl(arm,0xffbb12,0,.55,0,.19,.08)
      arm.children.forEach(o=>o.castShadow=false)
      return arm
    })
    crabs=h.crabs.map(([x])=>{
      const obj=group(scenery)
      model(obj,'crab',0,0,0,.84,-.2)
      batch(obj).castShadow=false
      obj.position.x=x
      disc(obj,.57,ink,.23).position.y=.02
      return obj
    })
    rings=h.portals.map(([x,z])=>{
      const r=ring(scenery,.39,.05,white)
      r.position.set(x,.1,z)
      return r
    })
    embers=hole.volcano?Array.from({length:16},(_,i)=>{
      const obj=mesh(scenery,new T.OctahedronGeometry(.067),
        new T.MeshBasicMaterial({color:i%2?0xffbb15:0xff6425}))
      obj.castShadow=false
      return obj
    }):[]
    tour=h.tour&&new T.CatmullRomCurve3(h.tour.map(([x,z])=>new T.Vector3(x,0,z)))
    renderer.shadowMap.needsUpdate=true
    lastAngle=null
  }
  function frame(state,zoom) {
    const {angleCam:angle,b,pan,fly}=state
    width=canvas.clientWidth
    height=canvas.clientHeight
    const resize=canvas.width!==Math.floor(width*renderer.getPixelRatio()) ||
      canvas.height!==Math.floor(height*renderer.getPixelRatio())
    if(resize || lastAngle===null) {
      renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<=900?1.4:1.6))
      renderer.setSize(width,height,false)
    }
    const jump=b.flying?Math.max(0,b.y-1.5):0
    if(!tour&&angle===lastAngle&&zoom===lastZoom&&jump===lastLift&&!resize) return
    lastLift=jump
    lastAngle=angle
    lastZoom=zoom
    camera.aspect=width/height
    const portrait=width<height
    yaw=angle+(portrait?-1.28:-.23)
    const pitch=portrait?.99:.894
    const sin=Math.sin(yaw), cos=Math.cos(yaw)
    const frontTower=sin*props.tx+cos*props.tz
    props.tall.material.opacity=T.MathUtils.lerp(1,.23,T.MathUtils.smoothstep(frontTower,3,5.5))
    if(hole.volcano) props.tall.material.opacity=1
    const tan=Math.tan(camera.fov*Math.PI/360)
    if(!bounds || bounds.hole!==hole || bounds.yaw!==yaw || resize) {
      let dist=0
      const roomX=portrait?.86:.8, roomY=height<500?.63:.70
      for(const [x,z,y=0] of hole.bounds||hole.path) {
        const front=sin*x+cos*z
        const lateral=cos*x-sin*z
        const extent=Math.max(Math.abs(lateral)/(camera.aspect*roomX),Math.abs(front*Math.sin(pitch)-y*Math.cos(pitch))/roomY)
        dist=Math.max(dist,extent/tan+front*Math.cos(pitch)+y*Math.sin(pitch))
      }
      dist=Math.max(dist,portrait?31:21)
      bounds={dist,hole,yaw}
    }
    let {dist}=bounds, x=0,z=0
    if(tour) {
      const close=portrait?38:24
      if(fly>0) {
        const progress=1-fly/4.6
        const blend=T.MathUtils.smoothstep(progress,.09,.34)
        const point=tour.getPointAt(1-T.MathUtils.smoothstep(progress,.29,1))
        x=point.x*blend
        z=point.z*blend
        dist=T.MathUtils.lerp(dist,close,blend)
      } else if(!pan || !pan.overview) {
        dist=close
        x=pan?pan.x:b.x
        z=pan?pan.z:b.z
      }
    }
    x+=(hole.cup[0]-x)*zoom
    z+=(hole.cup[1]-z)*zoom
    dist*=1-zoom*.58
    // Pull back for a single wide view of an airborne shortcut, so that
    // the volcano and the destination stay visible throughout the eruption.
    let lift=jump*.51
    dist+=jump*1.65
    if(tour&&b.ride) {
      const wide=T.MathUtils.smoothstep(b.ride.t,0,.31)*(1-T.MathUtils.smoothstep(b.ride.t,.69,1))
      x*=1-wide*.75
      z+=((hole.volcano?3:-3.4)-z)*wide*.8
      lift=wide*(hole.volcano?2.2:1.2)
      dist+=wide*(portrait?17:12)
    }
    camera.position.set(x+dist*Math.cos(pitch)*sin,lift+dist*Math.sin(pitch),z+dist*Math.cos(pitch)*cos)
    camera.lookAt(x,lift,z)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  const ray=new T.Raycaster(), plane=new T.Plane(new T.Vector3(0,1,0),0)
  function groundAt(x,y,terrain=true) {
    ray.setFromCamera({x:x/width*2-1,y:1-y/height*2},camera)
    const point=ray.ray.intersectPlane(plane,new T.Vector3())
    if(terrain) {
      for(let i=0;i<5;i++) {
        plane.constant=-ground(hole,point.x,point.z)
        ray.ray.intersectPlane(plane,point)
      }
      plane.constant=0
    }
    return point
  }
  function preview(state) {
    const {b,angle,power}=state
    aim.position.set(b.x,b.y+.035,b.z)
    // A short directional cue only. No trajectory, bounce or stop prediction.
    const count=2.1+Math.min(power,1)*6.2
    const error=spread(power)
    dots.forEach((dot,i)=>{
      const fade=clamp(1-i/count,0,1)
      const d=.46+i*.285
      dot.visible=fade>.035 && d<14*power
      for(let side=0;side<2;side++) {
        const edge=edges[side][i]
        edge.visible=dot.visible&&d*error>.08
        if(!edge.visible) continue
        const a=angle+(side?error:-error)
        const x=b.x+d*Math.cos(a),z=b.z+d*Math.sin(a)
        edge.position.set(x,ground(hole,x,z)+.051,z)
        edge.material.opacity=.92*fade
      }
      if(!dot.visible) return
      const x=b.x+d*Math.cos(angle), z=b.z+d*Math.sin(angle)
      dot.position.set(x,ground(hole,x,z)+.05,z)
      dot.material.opacity=fade
      dot.scale.setScalar(.65+.35*fade)
    })
  }
  function draw(state) {
    const {time,b,collected,sink}=state
    const zoom=reduced?0:T.MathUtils.smoothstep(sink,0,.55)*(1-T.MathUtils.smoothstep(sink,.87,1.32))
    frame(state,zoom)
    const t=reduced?0:time
    updateRides(state,t,yaw)
    ocean.time.value=t
    boats.forEach((boat,i)=>{
      boat.position.set(i?-3.25:8.65,-.97+.05*Math.sin(t*1.7+i),tour?(i?9.2:-9.45):(i?6.65:-5.08))
      boat.rotation.set(.06*Math.cos(t+i),i?-.65:.35,.07*Math.sin(t*1.3+i))
    })
    flag.rotation.y=yaw+.17*Math.sin(t*2.5)
    pin.position.y=zoom*1.5
    if(!reduced&&time!==previousTime) {
      previousTime=time
      for(let i=trail.length-1;i>0;i--) {
        trail[i].visible=trail[i-1].visible
        trail[i].position.copy(trail[i-1].position)
        trail[i].material.color.copy(trail[i-1].material.color)
      }
      const fast=speed(b)>12.1
      trail[0].visible=!!(b.flying||b.ride||fast||hole.bank&&b.z<hole.bank.z&&state.mode==='roll')&&!b.wet
      trail[0].position.copy(ball.position)
      trail[0].material.color.set(hole.volcano||fast?0xff8c28:b.ride?0xffec57:0xfffede)
    }
    ball.position.set(b.x,b.y+radius-Math.min(.24,sink)*1.44,b.z)
    ball.material.depthTest=!(b.ride||b.flying||b.plunge)
    beacon.visible=!!b.ride
    beacon.position.copy(ball.position)
    beacon.quaternion.copy(camera.quaternion)
    ball.visible=!b.wet
    ball.scale.setScalar(Math.max(0,1-sink*3.8))
    shadow.position.set(b.x+.053,ground(hole,b.x,b.z)+.03,b.z-.036)
    shadow.visible=!sink&&!b.wet&&!b.ride&&!b.plunge
    coins.forEach(({item,shade},i)=>{
      item.visible=shade.visible=!collected[i]
      item.rotation.set(-.62,yaw,.12*Math.cos(t*2+i),'YXZ')
      item.position.y=shade.position.y+.44+Math.sin(t*2.9+i)*.07
      if(hole.gaps.length&&shade.position.y>1) shade.visible=false
    })
    arms.forEach((a,i)=>a.rotation.y=-hole.rotors[i][3]*time)
    crabs.forEach((obj,i)=>obj.position.z=crabZ(hole.crabs[i],time))
    rings.forEach((obj,i)=>obj.scale.setScalar(1+.16*Math.sin(t*5+i)))
    embers.forEach((obj,i)=>{
      const p=(i*.37+t*.61)%1
      const flare=b.ride&&!reduced?Math.max(0,1-Math.abs(b.ride.t-.56)*6):0
      obj.scale.setScalar(1+flare*2)
      obj.position.set(Math.sin(i*2.4)*p*1.54,3.42+Math.sin(p*3.7)*(1.6+flare*2.5),3+Math.cos(i*2.4)*p*1.54)
    })
    guide.visible=state.mode==='aim'&&!state.pan&&!state.fly
    if(guide.visible) preview(state)
    for(const o of bursts) if(o.visible) {
      const k=o.userData, dt=time-k.time
      o.position.set(k.x+k.dx*dt,k.height+.36+k.dy*dt-7.4*dt*dt,k.z+k.dz*dt)
      o.rotation.set(dt*8,dt*5,k.dx*dt)
      o.visible=o.position.y>k.height-.02
    }
    renderer.render(scene,camera)
  }
  return {load,draw,groundAt,celebrate}
}
