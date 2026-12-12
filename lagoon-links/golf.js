// XZ ground plane. Positive angles run clockwise from +X. All lengths in metres.
export const holes = [
  {
    name:'Beacon Bay', par:3, tee:[-4.8,1.85], cup:[4.6,-1.7],
    hint:'Pick a side of Crab Rock',
    outline:[[-7,-.4],[-5.5,-2.4],[-2,-2.4],[1,-4],[5.6,-4],[7,-2],[6.4,1.7],[4.7,2.7],[2.1,2.7],[-1.3,4],[-5.6,4],[-7,2.6]],
    stars:[[-2,1.92],[1.72,2],[3.32,.02]], rock:[0,0,1.13]
  },
  {
    name:'Hook Point', par:3, tee:[-5,2], cup:[4.8,-2.2],
    hint:'Spring off striped buoys',
    outline:[[-7,-.45],[.8,-.45],[1,-4.2],[6,-4.2],[7,-3],[7,2],[5,4],[-7,4]],
    stars:[[-2.3,1.55],[3.5,.68],[4.25,-.68]], posts:[[-.4,2.45,.71],[5.68,1.45,.72]], springs:true,
    sand:[[2.4,3,1.65,.78]]
  },
  {
    name:'Trade Winds', par:3, tee:[-5,1.65], cup:[5,-1.65],
    hint:'Time the spinning boom',
    outline:[[-7,-2.8],[-3,-2.8],[-1,-1.9],[3,-4],[7,-4],[7,2.8],[3,2.8],[1,1.9],[-3,4],[-7,4]],
    stars:[[-3,.8],[-.3,-.85],[2.75,-1.4]], posts:[[-4.8,-1,.62],[4.8,1,.62]],
    rotors:[[0,.5,1.75,1.28]]
  },
  {
    name:'Pelican Pass', par:5, tee:[-12,2], cup:[12,-1.9],
    hint:'Arrows point downhill',
    outline:[[-14,-2],[-10,-4],[-4,-4],[2,-2.7],[6,-5],[14,-5],[14,1],[11,2.6],[5,4.5],[-2,4.5],[-7,5],[-14,5]],
    stars:[[-7,1.6],[0,1.95],[7,-1.5]], hills:[[-6,-.82,4,3,1.48],[4,1.05,4,3,1.46]],
    sand:[[.2,-1.66,1.85,.76],[9,1.06,1.4,.94]],
    tour:[[-12,2],[-6,0],[0,1.3],[6,-.4],[12,-1.9]]
  },
  {
    name:'Reef Rider', par:3, tee:[-5.5,0], cup:[5.35,-1.5],
    hint:'Jump the reef or go wide',
    outline:[[-7,-3.8],[-3,-3.8],[0,-3.2],[3,-4.3],[7,-4.3],[7,3.4],[-1,4.2],[-7,3.4]],
    stars:[[-3,0],[.76,0],[4,-.85]], ramps:[[-2.8,0,2.3,2.65,.84]],
    reefs:[[.8,-2.3,2.3]], sand:[[1,3.16,1.68,.58]]
  },
  {
    name:'Claw Crossing', par:4, tee:[-5.2,2.35], cup:[5.2,-2.4],
    hint:'Slip past the sand crabs',
    outline:[[-7,-3],[-4,-4],[-1,-2.1],[2,-2.1],[3,-4.25],[7,-4.25],[7,2.2],[4,4],[1.6,2.15],[-1,2.15],[-2,4.25],[-7,4.25]],
    stars:[[-3,0],[.25,-.25],[3.7,.5]], crabs:[[-1.6,0,1.51,1.78],[2.2,0,1.49,-2.18]],
    sand:[[-4,-1.9,1.45,1],[4.7,2.18,1.26,.9]]
  },
  {
    name:'Skipjack Run', par:6, tee:[-14.1,1.7], cup:[14,-1.6],
    hint:'Jump both tidal pools',
    outline:[[-16,-2],[-10,-2.5],[-5,-3.1],[1,-4.5],[16,-4.5],[16,2],[10,2.6],[4,3.2],[-3,4.5],[-16,4.5]],
    stars:[[-7,1.7],[.55,-1.55],[10.2,-1.6]],
    ramps:[[-10.7,1.7,2.55,3.7,.91],[3.65,-1.6,2.65,3.45,.98]],
    pools:[[-7.95,-5.78],[6.48,9.05]], posts:[[.8,1.7,.8]],
    tour:[[-14,1.7],[-7,1.7],[0,-.15],[7,-1.6],[14,-1.6]]
  },
  {
    name:'Pearl Circuit', par:5, tee:[-5.26,2.4], cup:[5.26,-2.4],
    hint:'Paired shells warp the ball',
    outline:[[-7,-4.25],[1.62,-4.25],[1.62,.65],[3.46,.65],[3.46,-4.25],[7,-4.25],[7,4.25],[-1.62,4.25],[-1.62,-.65],[-3.46,-.65],[-3.46,4.25],[-7,4.25]],
    stars:[[-5.26,-1.36],[.65,.78],[5.26,2.3]], portals:[[-5.26,-2.8],[.6,-1.94]],
    rotors:[[-.59,0,.91,2.18]], sand:[[2.59,3.27,1.15,.67]]
  },
  {
    name:'Caldera Club', par:7, tee:[-11.7,4.6], cup:[11.7,4.5],
    hint:'Bank around the volcano',
    outline:[[-14,7],[-14,-3],[-10,-7],[10,-7],[14,-3],[14,7],[8,7],[8,-.55],[6,-1.4],[-6,-1.4],[-8,-.55],[-8,7]],
    stars:[[-10.75,-3.75],[.5,-4.4],[10.76,-2.55]],
    hills:[[-11.9,1.1,2,3.2,1.23],[12,1,1.94,3,1.06]],
    rotors:[[-6.3,-3.75,1.87,1.52],[10,-2.25,1.49,-1.83]],
    ramps:[[-3.3,-4.4,2.5,3.3,.93]], reefs:[[.48,-6.15,-2.6]],
    sand:[[5,-2.6,1.56,.9]], volcano:true,
    tour:[[-11.7,4.6],[-11,-3.7],[-5,-4.3],[0,-4.4],[6,-4.5],[11,-3.7],[11.7,4.5]]
  }
]
export const radius=.205, step=1/120
export const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
const friction=3.8, range=19, gravity=17
const length=Math.hypot
const empty=[]

function roundCorners(points) {
  const result=[]
  points.forEach(([x,z],i)=>{
    function towards([u,v]) {
      const f=Math.min(.4,1.4/length(u-x,v-z))
      return [(u-x)*f,(v-z)*f]
    }
    const [a,b]=towards(points.at(i-1)), [c,d]=towards(points[(i+1)%points.length])
    for(let j=0;j<=6;j++) {
      const t=j/6, s=1-t
      result.push([x+a*s*s+c*t*t,z+b*s*s+d*t*t])
    }
  })
  return result
}

for(const hole of holes) {
  for(const k of ['posts','rotors','crabs','sand','hills','ramps','reefs','pools','portals'])
    hole[k]??=empty
  hole.path=roundCorners(hole.outline)
  hole.rails=hole.path.map(([x,z],i)=>{
    const [u,v]=hole.path[(i+1)%hole.path.length]
    return [x,z,u-x,v-z]
  })
}

export function ballAt([x,z]) {
  return {x,z,y:0,vx:0,vz:0,vy:0,sunk:false,wet:false,flying:false,portal:-1}
}
export function strike(b,angle,power) {
  const v=Math.sqrt(2*friction*range*power)
  b.vx=Math.cos(angle)*v
  b.vz=Math.sin(angle)*v
}
export const speed=b=>length(b.vx,b.vz)
export const moving=b=>speed(b)>0||b.flying
export const direction=(b,[x,z])=>Math.atan2(z-b.z,x-b.x)
export const distance=(b,[x,z])=>length(x-b.x,z-b.z)
export const inSand=(h,x,z)=>h.sand.some(([u,v,w,d])=>((x-u)/w)**2+((z-v)/d)**2<=1)
export const inWater=(h,x)=>h.pools.some(([a,b])=>x>=a&&x<=b)
export const crabZ=([,z,r,w],time)=>z+r*Math.sin(w*time)
export function rampAt(h,x,z) {
  return h.ramps.find(([u,v,w,d])=>x>=u&&x<u+w&&Math.abs(z-v)<d/2)
}
export function hillHeight(h,x,z) {
  for(const [u,v,w,d,rise] of h.hills) {
    const q=((x-u)/w)**2+((z-v)/d)**2
    if(q<1) return rise*(1-q)**2
  }
  return 0
}
export function ground(h,x,z) {
  const ramp=rampAt(h,x,z)
  return ramp ? (x-ramp[0])*ramp[4]/ramp[2] : hillHeight(h,x,z)
}

// Solve for contact with a capsule, reflecting velocity in its moving frame.
function collide(b,x,z,dx,dz,width,omega=0,slide=0,restitution=.79) {
  const t=clamp(((b.x-x)*dx+(b.z-z)*dz)/(dx*dx+dz*dz||1),0,1)
  let nx=b.x-x-t*dx, nz=b.z-z-t*dz
  const d2=nx*nx+nz*nz, r=radius+width
  if(d2>=r*r) return 0
  if(!d2) { nx=-dz||1; nz=dx }
  const d=length(nx,nz)
  nx/=d
  nz/=d
  b.x=x+t*dx+r*nx
  b.z=z+t*dz+r*nz
  const impact=-((b.vx+omega*dz*(t-.5))*nx+(b.vz-slide-omega*dx*(t-.5))*nz)
  if(impact<=0) return 0
  b.vx+=nx*impact*(1+restitution)
  b.vz+=nz*impact*(1+restitution)
  return impact
}

function obstacles(b,h,time) {
  let hit=0
  for(const [x,z,r,w] of h.rotors) {
    const dx=r*Math.cos(w*time), dz=r*Math.sin(w*time)
    hit=Math.max(hit,collide(b,x-dx,z-dz,dx*2,dz*2,.15,w),collide(b,x,z,0,0,.25))
  }
  for(const crab of h.crabs) {
    const [x,,r,w]=crab
    hit=Math.max(hit,collide(b,x,crabZ(crab,time),0,0,.62,0,r*w*Math.cos(w*time)))
  }
  if(h.rock) hit=Math.max(hit,collide(b,h.rock[0],h.rock[1],0,0,h.rock[2]))
  for(const [x,z,r] of h.posts)
    hit=Math.max(hit,collide(b,x,z,0,0,r,0,0,h.springs?1.15:.79))
  for(const [x,a,c] of h.reefs)
    if(b.y<.43) hit=Math.max(hit,collide(b,x,a,0,c-a,.25))
  // The tall end of a jump is a wall when approached from behind.
  for(const [x,z,w,d,y] of h.ramps) {
    if(b.flying || b.y>=y-.01 || rampAt(h,b.x,b.z)) continue
    if(b.x>=x+w) hit=Math.max(hit,collide(b,x+w,z-d/2,0,d,0))
    for(const s of [-1,1])
      hit=Math.max(hit,collide(b,x+.18,z+s*d/2,w-.18,0,0))
  }
  // Resolve the perimeter last so a moving paddle cannot push through a rail.
  for(const [x,z,dx,dz] of h.rails) hit=Math.max(hit,collide(b,x,z,dx,dz,0))
  return hit
}

// Advance even at rest. A spinner or sliding crab can start another roll.
export function advance(b,h,time) {
  if(b.sunk||b.wet) return 0
  b.event=''
  const ramp=rampAt(h,b.x,b.z)
  if(!b.flying) {
    if(ramp) b.vx-=gravity*step*ramp[4]/ramp[2]
    for(const [x,z,w,d,rise] of h.hills) {
      const q=1-((b.x-x)/w)**2-((b.z-z)/d)**2
      if(q<=0) continue
      // Negative gradient of the same smooth height field used for the mesh.
      const gx=4*rise*q*(b.x-x)/(w*w), gz=4*rise*q*(b.z-z)/(d*d)
      const a=gravity*step/(1+gx*gx+gz*gz)
      b.vx+=gx*a
      b.vz+=gz*a
    }
  }
  const v=speed(b)
  if(!v&&!b.flying&&!h.crabs.length&&!h.rotors.length) return 0
  const drag=b.flying?0:inSand(h,b.x,b.z)?11.5:friction
  const f=v?Math.max(0,1-drag*step/v):0
  if(f||b.flying) {
    b.x+=b.vx*step*(1+f)*.5
    b.z+=b.vz*step*(1+f)*.5
  }
  b.vx*=f
  b.vz*=f
  if(b.flying) {
    b.y+=b.vy*step-gravity*step*step/2
    b.vy-=gravity*step
    if(b.y<=ground(h,b.x,b.z)&&b.vy<0) {
      b.flying=false
      b.vy=0
      b.vx*=.83
      b.vz*=.83
      b.event='land'
    }
  } else if(ramp && !rampAt(h,b.x,b.z) && b.x>=ramp[0]+ramp[2]) {
    b.flying=true
    b.y=ramp[4]
    b.vy=b.vx*ramp[4]/ramp[2]
    b.event='jump'
  }
  if(!b.flying) b.y=ground(h,b.x,b.z)
  const impact=obstacles(b,h,time)
  if(b.flying) return impact
  if(inWater(h,b.x)) {
    b.wet=true
    b.vx=b.vz=0
    return impact
  }
  if(h.portals.length) {
    if(b.portal!==-1 && distance(b,h.portals[b.portal])>.69) b.portal=-1
    const i=h.portals.findIndex(p=>distance(b,p)<.49)
    if(i!==-1 && b.portal===-1) {
      b.portal=1-i
      ;[b.x,b.z]=h.portals[b.portal]
      b.vx*=.57
      b.vz*=-.57
      b.event='warp'
    }
  }
  const d=distance(b,h.cup)
  if(d<.36 && (v<5.9 || (v<7.3&&d<.18))) {
    b.sunk=true
    b.vx=b.vz=0
  }
  return impact
}
