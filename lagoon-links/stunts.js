import * as T from './vendor/three.module.min.js'
import {group,mesh,cyl,box,batch,model,reef} from './island.js'
import {ridePoint,flipperAngle,jetPhase,rotorAngle,pitRadius,targetShift} from './golf.js'

const gold=0xffbe12, aqua=0x04dbdb, navy=0x10345a, red=0xff3927, white=0xfffee4
const tau=2*Math.PI
function bead(parent,color,x,y,z,r) {
  return mesh(parent,new T.IcosahedronGeometry(r),color,x,y,z)
}
function beam(parent,color,from,to,r) {
  const d=to.clone().sub(from)
  const obj=cyl(parent,color,0,0,0,r,d.length(),r,7)
  obj.position.lerpVectors(from,to,.5)
  obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
}
function animated(obj) {
  const baked=batch(obj)
  baked.castShadow=false
  return obj
}
function pad(fixed,root,r) {
  const [x,z]=r.start, hot=r.type==='eruption'
  const pit=group(fixed,x,0,z)
  cyl(pit,hot?0x451f37:0x006069,0,.02,0,pitRadius+.055,.04,undefined,40)
  for(let j=0;j<4;j++)
    cyl(pit,(hot?[0xffc121,0xff7714,0xe93915,0xb02310]:[0xa3f5d2,0x00d6cf,0x0094b4,0x00578c])[j],
      0,.045+j*.004,0,pitRadius-.118*j,.014,undefined,40)
  for(let j=0;j<32;j++) {
    const a=tau*j/32
    const rim=new T.RingGeometry(pitRadius-.13,pitRadius,2,1,a,tau/32)
    mesh(pit,rim,j%2?red:white,0,.061,0).rotation.x=-Math.PI/2
  }
  for(let j=0;j<20;j++) {
    const a=tau*j/20
    const stone=cyl(pit,hot?0x592a37:0xe7aa62,1.11*Math.sin(a),.024,1.11*Math.cos(a),.14,.07,.107,5)
    stone.scale.x=1.24+.4*Math.cos(7*a)
  }
  const lane=group(pit)
  lane.rotation.y=-Math.atan2(r.cross[1],r.cross[0])
  for(let i=-4;i<=4;i++) box(lane,white,i*.16,.071,0,.082,.012,.04)
  const bull=group(root)
  const radius=r.target
  for(const [i,color] of [navy,white,red,gold].entries())
    cyl(bull,color,0,.014*i,0,radius*[1.16,1,.74,.42][i],.019,undefined,28)
  animated(bull)
  return time=>{
    const shift=targetShift(r,time)
    bull.position.set(x+r.cross[0]*shift,.14,z+r.cross[1]*shift)
  }
}

// The two running rails bank around the ball on the same path used by the physics.
function rail(parent,r) {
  if(r.type==='eruption') return
  const loop=r.type==='loop', n=loop?80:144
  const tracks=[[],[],[]]
  for(let i=0;i<=n;i++) {
    const t=i/n
    const center=new T.Vector3(...ridePoint(r,t))
    if(Math.hypot(center.x-r.start[0],center.z-r.start[1])<pitRadius-.08) continue
    center.y+=.205
    const turn=loop?tau*T.MathUtils.clamp((t-.2)/.6,0,1):tau*2*t
    const down=loop?new T.Vector3(Math.sin(turn),-Math.cos(turn),0):
      new T.Vector3(0,-Math.cos(turn),-Math.sin(turn))
    const side=loop?new T.Vector3(0,0,1):new T.Vector3(0,-Math.sin(turn),Math.cos(turn))
    const bed=center.clone().addScaledVector(down,.159)
    const l=bed.clone().addScaledVector(side,-.24), p=bed.clone().addScaledVector(side,.24)
    tracks[0].push(l)
    tracks[1].push(p)
    tracks[2].push(center.clone().addScaledVector(down,.22))
    if(i%2===0) {
      beam(parent,i%4?0xc57835:0x94502e,l,p,.061)
      if(i%6===0) for(const pt of [l,p]) bead(parent,gold,...pt,.067)
    }
    if(loop?[14,65].includes(i):[44,68,89,107].includes(i)) {
      const {x,z}=center,y=center.y-.3
      reef(parent,x,z,loop?.47:.76,-.39)
      for(const s of [-1,1]) {
        const foot=new T.Vector3(x+s*.34,-.59,z)
        beam(parent,0x7e4830,foot,new T.Vector3(x+s*.19,y,z),.075)
        if(y>.55) beam(parent,0xbe743e,foot,new T.Vector3(x-s*.19,y-.14,z),.055)
      }
      box(parent,0x8c482c,x,y,z,.72,.105,.29)
    }
  }
  tracks.forEach((pts,i)=>{
    const tube=new T.TubeGeometry(new T.CatmullRomCurve3(pts),n*2,i===2?.092:.069,7,false)
    mesh(parent,tube,i===2?0x8a4524:i===0?gold:0x007e81)
  })
}
function hoop(parent,x,y,z,r,sea) {
  const obj=group(parent,x,y,z)
  obj.rotation.y=-1.23
  mesh(obj,new T.TorusGeometry(r,.088,7,48),sea?0x037788:0xe72c15)
  mesh(obj,new T.TorusGeometry(r-.07,.036,6,48),gold)
  for(let j=0;j<28;j++) {
    const a=tau*j/28
    const item=group(obj)
    item.rotation.z=a
    const h=.19+.18*(.5+.5*Math.cos(j*2.3))
    if(!sea) cyl(item,j%2?0xff6a0a:gold,0,r+h*.36,0,.106,h,0,6).rotation.z=.22
    bead(item,j%2?white:gold,0,r,.061,.059)
  }
}
function tentacles(obj,r) {
  for(const side of [-1,1]) {
    for(let j=0;j<13;j++) {
      const d=.22+(r-.22)*j/12
      const y=.247+.055*Math.sin(j*.64)
      bead(obj,0xa233ce,side*d,y,0,.236-.008*j)
      if(j%2) bead(obj,0xff96cf,side*d,y+.194-j*.007,0,.085)
    }
  }
}

export function attractions(root,h) {
  const fixed=group(root)
  const moveTarget=h.ride&&pad(fixed,root,h.ride)
  if(h.ride) rail(fixed,h.ride)
  const halos=h.hoops.map(([x,y,z,r])=>{
    hoop(fixed,x,y,z,r,h.sharks)
    const obj=group(root)
    for(let i=0;i<14;i++) {
      const a=tau*i/14
      bead(obj,h.sharks?aqua:gold,(r+.16)*Math.sin(a),(r+.16)*Math.cos(a),0,.06)
    }
    animated(obj)
    obj.position.set(x,y,z)
    obj.rotation.y=-1.23
    return obj
  })
  const paddles=h.flippers.map(([x,z,len])=>{
    const obj=group(root)
    box(obj,navy,len/2,.196,0,len,.37,.37)
    box(obj,0x00b9ad,len/2,.38,0,len,.06,.29)
    for(let i=0;i<4;i++)
      box(obj,gold,.39+i*.31,.419,0,.124,.022,.31).rotation.y=.36
    for(const u of [0,len]) {
      cyl(obj,red,u,.228,0,.215,.45)
      cyl(obj,white,u,.47,0,.14,.045)
    }
    animated(obj)
    obj.position.set(x,0,z)
    return obj
  })
  let head,arms
  if(h.kraken) {
    const [x,z,r]=h.rotors[0]
    reef(fixed,x,z,.67,-.06)
    head=group(root)
    model(head,'kraken',0,0,0,.91,-.19)
    animated(head)
    head.position.set(x,0,z)
    arms=group(root)
    tentacles(arms,r)
    animated(arms)
    arms.position.set(x,0,z)
  }
  const jets=h.jets.map(([x,z])=>{
    for(let i=0;i<11;i++) {
      const a=tau*i/11
      cyl(fixed,i%2?0xd29157:0xfcc876,x+.59*Math.cos(a),.035,z+.59*Math.sin(a),.16,.115+.062*Math.cos(5*a),.135,6)
    }
    cyl(fixed,aqua,x,.061,z,.545,.035)
    cyl(fixed,0x1685c8,x,.084,z,.39,.015)
    const stream=group(root)
    for(let i=0;i<7;i++) {
      const a=tau*i/7
      const pipe=group(stream)
      pipe.rotation.y=a
      const y=.97+.33*Math.sin(i*7)
      cyl(pipe,i%2?0x45e7ff:0x20bff1,.22,y/2,0,.108,y,.053,7).rotation.z=-.29
      bead(pipe,white,.38,y,0,.112)
      bead(pipe,aqua,.54,y+.24,0,.067)
    }
    animated(stream)
    stream.position.set(x,.09,z)
    const warning=mesh(root,new T.TorusGeometry(.52,.06,7,28),
      new T.MeshBasicMaterial({color:white}),x,.117,z)
    warning.rotation.x=-Math.PI/2
    return {stream,warning}
  })
  const channels=h.bank?[[-.82,1.77],[.77,3.31]]:h.sharks?h.gaps.map(([a,b,low,high])=>[(a+b)/2,(low+high)/2]):[]
  const sharks=channels.map(([x,z])=>{
    const fish=group(root)
    model(fish,'shark',0,0,0,h.bank?.82:.76)
    animated(fish)
    fish.position.set(x,-1,z)
    return fish
  })
  if(fixed.children.length) batch(fixed)
  return (state,t,yaw)=>{
    const {time,b}=state
    if(moveTarget) moveTarget(time)
    if(head) {
      head.position.y=.075+.068*Math.sin(2.8*t)
      head.rotation.y=.24*Math.sin(t*2.1)
      const dx=b.x-head.position.x,dz=b.z-head.position.z
      const behind=dx*Math.sin(yaw)+dz*Math.cos(yaw)
      const blocked=behind<0&&behind>-2.4&&Math.abs(dx*Math.cos(yaw)-dz*Math.sin(yaw))<1.15
      const mat=head.children[0].material
      mat.transparent=true
      mat.opacity=blocked?.26:1
      arms.rotation.y=-rotorAngle(h,h.rotors[0][3],time)
    }
    paddles.forEach((obj,i)=>obj.rotation.y=-flipperAngle(h.flippers[i],time))
    jets.forEach(({stream,warning},i)=>{
      const p=jetPhase(time,h.jets[i][2])
      const height=T.MathUtils.smoothstep(p,.66,.72)*(1-T.MathUtils.smoothstep(p,.864,.94))
      stream.scale.y=.04+height*1.45
      stream.rotation.y=t*1.63
      warning.material.color.set(p>.5&&p<.71?gold:white)
      warning.scale.setScalar(.58+.4*Math.min(1,p/.69))
    })
    halos.forEach((obj,i)=>{
      obj.rotation.z=t*1.55
      obj.scale.setScalar((b.hoops&(1<<i))?1.12:1)
    })
    sharks.forEach((obj,i)=>{
      const a=t*1.58+i*2.37
      obj.position.z=channels[i][1]+Math.sin(a)*(i?-1:1)*(h.bank?.93:2.12)
      obj.position.y=-1.13+.12*Math.sin(2*a)
      obj.rotation.y=Math.atan2(-Math.sin(a)*.31,(i?1:-1)*Math.cos(a))
      obj.rotation.x=.09*Math.sin(3*a)
    })
  }
}
