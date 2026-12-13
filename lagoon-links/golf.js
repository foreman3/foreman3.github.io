// XZ ground plane. Positive angles run clockwise from +X. All lengths in metres.
export const holes = [
  {
    name:'Beacon Bay', par:3, tee:[-4.8,1.85], cup:[4.6,-1.7],
    hint:'Time the loop target',
    ride:{type:'loop',start:[-3.3,-1.1],end:[2.12,-2.33],exit:.25,target:.27,rate:2.25},
    outline:[[-7,.2],[-5.5,-2.5],[-2,-2.8],[-1.96,.45],[-.8,1.18],[.9,.67],
      [1.25,-3.4],[3.6,-4.32],[6.8,-3.25],[7.1,-.6],[5,1.3],[2.1,2.95],[-1,3.78],[-5.6,4.2],[-7,2.6]],
    stars:[[-2,1.92],[1.72,2],[3.32,.02]]
  },
  {
    name:'Hook Point', par:3, tee:[-5,2], cup:[4.8,-2.2],
    hint:'Bank off the flippers',
    flippers:[[-2.74,-.12,1.63,.61,3.4],[2.52,2.82,1.72,-.75,-3.9]],
    outline:[[-7,.3],[-4.2,-.72],[-2.74,-.38],[.42,-.7],[1,-3.3],[4.8,-4.5],[7,-3],[7.25,1.5],[5.5,3.85],[2.52,3.12],[.1,4.15],[-5.7,4.05],[-7,3]],
    stars:[[-2.3,1.55],[3.5,.68],[4.25,-.68]], posts:[[-.4,2.45,.71],[5.68,1.45,.72]], springs:true,
    sand:[[2.4,3,1.65,.78]]
  },
  {
    name:'Shark Bend', par:3, tee:[-4.08,4.25], cup:[3.04,4.22],
    hint:'Ride the high bank',
    kraken:true, bank:{z:1,inner:2.45,outer:5.95,height:2.75},
    stars:[[-3.98,.35],[0,-3.45],[4,.3]],
    rotors:[[0,-.28,1.65,1.28]]
  },
  {
    name:'Pelican Pass', par:5, tee:[-12,2], cup:[12,-1.9],
    hint:'Time the sky rail target',
    ride:{type:'spiral',start:[-10.69,-1.87],end:[6.07,-2.73],exit:.14,target:.23,rate:2.85},
    outline:[[-14,-1.7],[-11,-4.35],[-7,-4.45],[-3,-3.35],[-1.84,.65],[.35,.64],[3,-2.45],
      [4.7,-4.45],[10,-5.3],[14,-4.1],[14,.55],[10,2.15],[6,4.75],[2.6,4.44],
      [.3,3.1],[-2.38,3.42],[-7,5.44],[-12,4.8],[-14,3.5]],
    stars:[[-7,1.6],[0,1.95],[7,-1.5]], hills:[[-6,-.82,4,3,1.48],[4,1.05,4,3,1.46]],
    sand:[[9,1.06,1.4,.94]],
    tour:[[-12,2],[-6,0],[0,1.3],[6,-.4],[12,-1.9]]
  },
  {
    name:'Reef Rider', par:3, tee:[-5.5,0], cup:[5.35,-1.5],
    hint:'Thread the fire ring!',
    hoops:[[.8,1.25,0,.94]],
    outline:[[-7,-1.7],[-4.66,-3.52],[-1.8,-2.87],[-.5,-1.51],[-.5,1.57],
      [1.47,1.63],[1.47,-1.87],[3.8,-4.3],[6.9,-3.37],[7.1,.3],[4.6,2.08],[2.74,4.25],[-1,4.2],[-6.8,2.53]],
    stars:[[-3,0],[.76,0],[4,-.85]], ramps:[[-2.8,0,2.3,2.65,.84]],
    gaps:[[-.5,1.47,-1.5,1.45]], sand:[[1,3.16,1.48,.53]]
  },
  {
    name:'Claw Crossing', par:4, tee:[-5.2,2.35], cup:[5.2,-2.4],
    hint:'Ride a water spout',
    jets:[[-3.8,1.66,0],[.27,1.18,1.32],[3.7,-1.16,2.3]],
    outline:[[-7,-3],[-4,-4],[-1,-2.1],[2,-2.1],[3,-4.25],[7,-4.25],[7,2.2],[4,4],[1.6,2.15],[-1,2.15],[-2,4.25],[-7,4.25]],
    stars:[[-3,0],[.25,-.25],[3.7,.5]], crabs:[[-1.6,0,1.51,1.78],[2.2,0,1.49,-2.18]],
    sand:[[-4,-1.9,1.45,1],[4.7,2.18,1.26,.9]]
  },
  {
    name:'Skipjack Run', par:6, tee:[-14.1,1.7], cup:[14,-1.6],
    hint:'Clear both shark rings',
    hoops:[[-6.83,1.42,1.7,1.05],[7.8,1.49,-1.6,1.01]],
    islands:[
      [[-16,.6],[-14,-1.78],[-11.6,-1.2],[-8.15,-.34],[-8.15,3.74],[-11.6,4.74],[-15,4.2]],
      [[-5.78,-.4],[-2.2,-1.35],[.24,-4.45],[3.53,-4.3],[6.3,-3.55],[6.3,.36],[2.8,1.18],[1.2,3.54],[-3.87,4.45],[-5.78,3.46]],
      [[9.05,-3.65],[13.65,-4.72],[16,-3.45],[16,-.24],[13.7,1.52],[11.64,.6],[9.05,.58]]
    ],
    stars:[[-7,1.7],[.55,-1.55],[10.2,-1.6]],
    ramps:[[-10.7,1.7,2.55,3.7,.91],[3.65,-1.6,2.65,3.45,.98]],
    gaps:[[-8.15,-5.78,-.24,3.64],[6.3,9.05,-3.45,.26]], sharks:true, posts:[[.8,1.7,.8]],
    tour:[[-14,1.7],[-7,1.7],[0,-.15],[7,-1.6],[14,-1.6]]
  },
  {
    name:'Pearl Circuit', par:5, tee:[-5.26,2.4], cup:[5.26,-2.4],
    hint:'Chain both shell pairs',
    outline:[[-7,-3.1],[-5.3,-4.44],[-2.6,-3.35],[.2,-3.8],[1.94,-2.92],[1.52,.92],[3.6,.92],
      [3.42,-3.57],[5.5,-4.28],[7,-3.03],[6.84,3.76],[5.13,4.58],[2.72,4.11],[.24,4.69],
      [-1.78,3.51],[-1.5,-.85],[-3.6,-.85],[-3.6,3.57],[-5.58,4.4],[-7,3.1]],
    stars:[[-5.26,-1.36],[.65,.78],[5.26,2.3]], portals:[[-5.26,-2.8],[.6,-1.94],[.57,3.27],[5.26,3.25]],
    rotors:[[-.59,0,.91,2.18]], sand:[[2.59,3.27,1.15,.67]]
  },
  {
    name:'Caldera Club', par:7, tee:[-11.7,4.6], cup:[11.7,4.5],
    hint:'Time the lava target',
    ride:{type:'eruption',start:[-9.33,5.04],end:[9.53,3.81],exit:.31,target:.20,rate:3.45},
    hoops:[[.48,1.38,-4.4,.96]],
    outline:[[-14,7],[-14,-3],[-10,-7],[-4.25,-7],[-1.4,-8.26],[3,-8.3],[10,-7],[14,-3],[14,7],[8,7],[8,-.55],
      [6,-1.4],[2.1,-1.5],[1.94,-6.1],[-.8,-6.1],[-.8,-2.48],[-4.8,-1.4],[-8,-.55],[-8,7]],
    stars:[[-10.75,-3.75],[.5,-4.4],[10.76,-2.55]],
    hills:[[-11.9,1.1,2,3.2,1.23],[12,1,1.94,3,1.06]],
    rotors:[[-6.3,-3.75,1.87,1.52],[10,-2.25,1.49,-1.83]],
    ramps:[[-3.3,-4.4,2.5,3.3,.93]], gaps:[[-.8,1.94,-6,-2.7]],
    sand:[[5,-2.6,1.56,.9]], volcano:true,
    tour:[[-11.7,4.6],[-11,-3.7],[-5,-4.3],[0,-4.4],[6,-4.5],[11,-3.7],[11.7,4.5]]
  }
]
export const radius=.205, step=1/120
export const pitRadius=1.04, maxPower=2
export const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
const friction=3.8, range=19, gravity=17
const length=Math.hypot
const empty=[]

function roundCorners(points) {
  const result=[]
  points.forEach(([x,z],i)=>{
    function towards([u,v]) {
      const f=Math.min(.4,(points[i][2]??1.4)/length(u-x,v-z))
      return [(u-x)*f,(v-z)*f]
    }
    const [a,b]=towards(points.at(i-1)), [c,d]=towards(points[(i+1)%points.length])
    if(points[i][2]===0) { result.push([x,z]);return }
    for(let j=0;j<=6;j++) {
      const t=j/6, s=1-t
      result.push([x+a*s*s+c*t*t,z+b*s*s+d*t*t])
    }
  })
  return result
}

for(const hole of holes) {
  for(const k of ['posts','rotors','crabs','sand','hills','ramps','gaps','portals','jets','flippers','hoops'])
    hole[k]??=empty
  // The jump lips and opposing banks are open. Use these same shorelines
  // for the island meshes, the rails, the map and the landing test.
  if(hole.bank) {
    const {inner,outer,z}=hole.bank
    hole.islands=[-1,1].map(side=>{
      const pad=[[inner,z,0],[outer,z,0],[6.54,4.55],[5.15,5.94],[2.1,5.58],[1.72,3.37]]
      return side===1?pad:pad.reverse().map(([x,v,r])=>[-x,v,r])
    })
  }
  hole.greens=(hole.islands||[hole.outline]).map(outline=>roundCorners(outline.map(([x,z,r])=>
    [x,z,r??(hole.gaps.some(([a,b])=>x===a||x===b)?.16:1.4)])))
  hole.path=hole.greens.flat()
  if(hole.bank) {
    const {outer,z}=hole.bank
    hole.bounds=hole.path.concat(Array.from({length:41},(_,i)=>{
      const x=outer*Math.cos(i*Math.PI/40),v=z-outer*Math.sin(i*Math.PI/40)
      return [x,v,bankHeight(hole.bank,x,v)]
    }))
  }
  hole.rails=hole.greens.flatMap(path=>path.map(([x,z],i)=>{
    const [u,v]=path[(i+1)%path.length]
    return [x,z,u-x,v-z]
  })).filter(([x,z,dx,dz])=>!(hole.bank&&z===hole.bank.z&&dz===0)&&!hole.gaps.some(([a,b,low,high])=>
    (Math.abs(x+dx/2-a)<.13||Math.abs(x+dx/2-b)<.13)&&z+dz/2>=low&&z+dz/2<=high))
}

export function ballAt([x,z]) {
  return {x,z,y:0,vx:0,vz:0,vy:0,sunk:false,wet:false,flying:false,portal:-1,
    ride:null,missed:false,plunge:'',hoops:0,warps:0,trick:''}
}
// Keep the old roll distances through 100%. Extra power scales launch speed.
export const spread=power=>Math.max(0,power-1)**1.3*Math.PI/18
export function strike(b,angle,power,random=Math.random) {
  power=clamp(power,0,maxPower)
  if(power>1) angle+=(random()*2-1)*spread(power)
  const v=Math.sqrt(2*friction*range)*(power>1?power:Math.sqrt(power))
  b.vx=Math.cos(angle)*v
  b.vz=Math.sin(angle)*v
}
export const speed=b=>length(b.vx,b.vz)
export const moving=b=>speed(b)>0||b.flying||!!b.ride||!!b.plunge&&!b.wet
export const direction=(b,[x,z])=>Math.atan2(z-b.z,x-b.x)
export const distance=(b,[x,z])=>length(x-b.x,z-b.z)
export const inSand=(h,x,z)=>h.sand.some(([u,v,w,d])=>((x-u)/w)**2+((z-v)/d)**2<=1)
export function inWater(h,x,z) {
  if(h.bank&&z<=h.bank.z) {
    const r=length(x,h.bank.z-z)
    return r<h.bank.inner||r>h.bank.outer
  }
  if(!h.gaps.length&&!h.bank) return false
  for(const path of h.greens) {
    let inside=false
    for(let i=0,j=path.length-1;i<path.length;j=i++) {
      const [u,v]=path[i], [s,t]=path[j]
      if((v>z)!==(t>z)&&x<u+(z-v)*(s-u)/(t-v)) inside=!inside
    }
    if(inside) return false
  }
  return true
}
export const crabZ=([,z,r,w],time)=>z+r*Math.sin(w*time)
export const flipperAngle=([,,,base,w],time)=>base+.43*Math.sin(w*time)
export const jetPhase=(time,offset)=>((time+offset)%3.25)/3.25
export const rotorAngle=(h,w,t)=>w*t+(h.kraken?.31*Math.sin(2.9*t):0)

// The renderer and the ball use the same rail centreline. Y is the bottom of
// the ball. The short tangents before and after the loop run along the grass.
const tau=2*Math.PI
export function ridePoint(ride,t) {
  const {type,start:[a,b],end:[c,d]}=ride
  const x=a+(c-a)*t,z=b+(d-b)*t
  if(type==='loop') {
    const arch=.56*Math.sin(Math.PI*Math.min(1,t/.16,(1-t)/.09)/2)**2
    const bay=z-1.08*Math.sin(Math.PI*t)**2+4.7*(t-1)*Math.max(0,(t-.8)*5)**2
    if(t<.2) return [a+(-.63-a)*t*5,arch,bay]
    if(t>.8) return [-.63+(c+.63)*(t-.8)*5,arch,bay]
    const theta=(t-.2)*tau/.6
    return [-.63+1.23*Math.sin(theta),arch+1.23*(1-Math.cos(theta)),bay]
  }
  if(type==='spiral') {
    const s=Math.sin(Math.PI*t)**2
    return [x,(3.11-1.52*Math.cos(t*tau*2))*s,z-(4.5+1.58*Math.sin(t*tau*2))*s]
  }
  const u=t<.5?t*2:t*2-1
  const arc=4*u*(1-u)
  return t<.5?[a*(1-u),3.53*u+arc*2.38,b+(3-b)*u]:
    [c*u,3.53*(1-u)+arc*4.35,3+(d-3)*u]
}

// Sample equal distances along the rail so the ball can slow on climbs.
for(const h of holes) if(h.ride) {
  const r=h.ride
  const approach=Math.atan2(r.start[1]-h.tee[1],r.start[0]-h.tee[0])
  r.cross=[-Math.sin(approach),Math.cos(approach)]
  r.lengths=[0]
  let previous=ridePoint(r,0)
  for(let i=1;i<=200;i++) {
    const p=ridePoint(r,i/200)
    r.lengths.push(r.lengths[i-1]+length(...p.map((v,j)=>v-previous[j])))
    previous=p
  }
}

export const targetShift=(r,time)=>.57*Math.sin(time*r.rate)

function shortcut(b,r,time,dt,oldX,oldZ) {
  const [x,z]=r.start
  const inside=distance(b,r.start)<=pitRadius
  if(!inside&&length(oldX-x,oldZ-z)>pitRadius) return
  // Sweep the ball relative to the moving target to catch fast edge hits.
  const start=targetShift(r,time-dt), end=targetShift(r,time)
  const sx=oldX-x-start*r.cross[0], sz=oldZ-z-start*r.cross[1]
  const dx=b.x-oldX-(end-start)*r.cross[0], dz=b.z-oldZ-(end-start)*r.cross[1]
  const t=clamp(-(sx*dx+sz*dz)/(dx*dx+dz*dz||1),0,1)
  const v=speed(b)
  if(v&&length(sx+t*dx,sz+t*dz)<=r.target) {
    const offset=(sz*dx-sx*dz)/(length(dx,dz)||1)
    b.ride={travel:0,i:1,t:0,energy:185+v*v*.4,exit:.38+(r.type==='eruption'?.94:.79)*v,
      angle:r.exit+offset*(r.type==='eruption'?1.15:.54),x:b.x-x,z:b.z-z}
    b.vx=b.vz=0
    b.event='lift'
  } else if(!inside||!v) {
    b.wet=b.missed=true
    b.vx=b.vz=0
  }
}

function rideStep(b,r,dt) {
  const s=b.ride
  if(r.type==='eruption') {
    const last=s.t
    s.t+=dt/2.24
    if(last<.5&&s.t>=.5) b.event='erupt'
  } else {
    s.travel+=dt*Math.sqrt(s.energy-2*gravity*b.y)
    while(s.i<200&&s.travel>r.lengths[s.i]) s.i++
    const lower=r.lengths[s.i-1]
    s.t=(s.i-1+(s.travel-lower)/(r.lengths[s.i]-lower))/200
  }
  ;[b.x,b.y,b.z]=ridePoint(r,Math.min(1,s.t))
  const merge=Math.max(0,1-s.t/.09)**2
  b.x+=s.x*merge
  b.z+=s.z*merge
  if(s.t>=1) {
    b.ride=null
    b.vx=s.exit*Math.cos(s.angle)
    b.vz=s.exit*Math.sin(s.angle)
    b.event='land'
    b.trick=r.type==='loop'?'Loop the loop':r.type==='spiral'?'Sky spiral':'Volcano vault'
  }
}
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
// The wall rises progressively toward its outer lip, easing into the two flats.
export function bankHeight(bank,x,z) {
  const depth=bank.z-z
  if(depth<=0) return 0
  const across=Math.max(0,(length(x,depth)-bank.inner)/(bank.outer-bank.inner))
  const blend=Math.min(1,Math.atan2(depth,Math.abs(x))/.65)
  return bank.height*across**1.81*blend*blend*(3-2*blend)
}
function rollBank(b,bank,dt) {
  // Project gravity and the surface's curvature onto the local normal.
  // Speed and entry angle determine the line. Neither edge has a guard rail.
  const {x,z,vx,vz}=b, e=.012
  const gx=(bankHeight(bank,x+e,z)-bankHeight(bank,x-e,z))/(2*e)
  const gz=(bankHeight(bank,x,z+e)-bankHeight(bank,x,z-e))/(2*e)
  const dx=vx*dt,dz=vz*dt
  const bend=(bankHeight(bank,x+dx,z+dz)+bankHeight(bank,x-dx,z-dz)-2*bankHeight(bank,x,z))/(dt*dt)
  const normal=(gravity+bend)/(1+gx*gx+gz*gz)
  b.vx-=gx*normal*dt
  b.vz-=gz*normal*dt
}
export function ground(h,x,z) {
  if(h.bank) return bankHeight(h.bank,x,z)
  const ramp=rampAt(h,x,z)
  if(!ramp) return hillHeight(h,x,z)
  const t=(x-ramp[0])/ramp[2]
  return ramp[4]*t*(1-(1-t)**3)
}

// Solve for contact with a capsule, reflecting velocity in its moving frame.
function collide(b,x,z,dx,dz,width,omega=0,slide=0,restitution=.79,pivot=.5) {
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
  const impact=-((b.vx+omega*dz*(t-pivot))*nx+(b.vz-slide-omega*dx*(t-pivot))*nz)
  if(impact<=0) return 0
  b.vx+=nx*impact*(1+restitution)
  b.vz+=nz*impact*(1+restitution)
  return impact
}

function obstacles(b,h,time) {
  let hit=0
  for(const paddle of h.flippers) {
    const [x,z,len,,w]=paddle, a=flipperAngle(paddle,time)
    const dx=len*Math.cos(a),dz=len*Math.sin(a), omega=.43*w*Math.cos(w*time)
    const impulse=collide(b,x,z,dx,dz,.17,omega,0,.79,0)
    if(impulse>1) b.trick='Flipper kick'
    hit=Math.max(hit,impulse)
  }
  for(const [x,z,r,w] of h.rotors) {
    const a=rotorAngle(h,w,time), omega=w+(h.kraken?.899*Math.cos(2.9*time):0)
    const dx=r*Math.cos(a), dz=r*Math.sin(a)
    const kick=collide(b,x-dx,z-dz,dx*2,dz*2,.15,omega)
    hit=Math.max(hit,kick,collide(b,x,z,0,0,h.kraken?.48:.25))
  }
  for(const crab of h.crabs) {
    const [x,,r,w]=crab
    if(b.y<.65) hit=Math.max(hit,collide(b,x,crabZ(crab,time),0,0,.62,0,r*w*Math.cos(w*time)))
  }
  for(const [x,z,r] of h.posts)
    hit=Math.max(hit,collide(b,x,z,0,0,r,0,0,h.springs?1.15:.79))
  // The tall end of a jump is a wall when approached from behind.
  for(const [x,z,w,d,y] of h.ramps) {
    if(b.flying || b.y>=y-.01 || rampAt(h,b.x,b.z)) continue
    if(b.x>=x+w) hit=Math.max(hit,collide(b,x+w,z-d/2,0,d,0))
    for(const s of [-1,1])
      hit=Math.max(hit,collide(b,x+.18,z+s*d/2,w-.18,0,0))
  }
  // Resolve the perimeter last so a moving paddle cannot push through a rail.
  for(const [x,z,dx,dz] of h.rails) {
    const bounce=collide(b,x,z,dx,dz,0)
    hit=Math.max(hit,bounce)
    // A slope can pin a ball against the rail. Let tiny rebounds settle.
    if(bounce&&!b.flying&&speed(b)<friction*step) b.vx=b.vz=0
  }
  return hit
}

// Advance even at rest. A spinner or sliding crab can start another roll.
export function advance(b,h,time) {
  // Boosters can kick a full-power shot farther than a ball radius per tick.
  if(speed(b)*step>radius) {
    const first=integrate(b,h,time-step/2,step/2)
    return Math.max(first,integrate(b,h,time,step/2))
  }
  return integrate(b,h,time,step)
}

function integrate(b,h,time,dt) {
  if(b.sunk||b.wet) return 0
  b.event=''
  if(b.plunge) {
    b.vy-=gravity*dt
    b.y+=b.vy*dt
    b.x+=b.vx*dt
    b.z+=b.vz*dt
    if(b.y< -1) {
      b.vx=b.vz=b.vy=0
      b.wet=true
    }
    return 0
  }
  if(b.ride) {
    rideStep(b,h.ride,dt)
    return 0
  }
  for(const jet of h.jets) {
    const p=jetPhase(time,jet[2])
    if(!b.flying&&p>.69&&p<.87&&distance(b,jet)<.56) {
      b.flying=true
      b.vy=8.4
      b.vx=clamp(3.5+b.vx*.32,2.5,6)
      b.vz=clamp(b.vz*.34-1.5,-3,1.5)
      b.event='spout'
      b.trick='Geyser hop'
    }
  }
  const ramp=rampAt(h,b.x,b.z)
  if(!b.flying) {
    if(h.bank&&b.z<h.bank.z) rollBank(b,h.bank,dt)
    if(ramp) {
      const t=(b.x-ramp[0])/ramp[2]
      b.vx-=gravity*dt*ramp[4]/ramp[2]*(1+(1-t)**2*(4*t-1))
    }
    for(const [x,z,w,d,rise] of h.hills) {
      const q=1-((b.x-x)/w)**2-((b.z-z)/d)**2
      if(q<=0) continue
      // Negative gradient of the same smooth height field used for the mesh.
      const gx=4*rise*q*(b.x-x)/(w*w), gz=4*rise*q*(b.z-z)/(d*d)
      const a=gravity*dt/(1+gx*gx+gz*gz)
      b.vx+=gx*a
      b.vz+=gz*a
    }
  }
  const v=speed(b)
  if(!v&&!b.flying&&!h.crabs.length&&!h.rotors.length&&!h.flippers.length) return 0
  const oldX=b.x,oldZ=b.z
  const drag=b.flying?0:h.bank&&b.z<h.bank.z?1.35:inSand(h,b.x,b.z)?11.5:friction
  const f=v?Math.max(0,1-drag*dt/v):0
  if(f||b.flying) {
    b.x+=b.vx*dt*(1+f)*.5
    b.z+=b.vz*dt*(1+f)*.5
  }
  b.vx*=f
  b.vz*=f
  if(b.flying) {
    b.y+=b.vy*dt-gravity*dt*dt/2
    b.vy-=gravity*dt
    for(let i=0;i<h.hoops.length;i++) {
      const [x,y,z,r]=h.hoops[i]
      if(oldX<x&&b.x>=x&&length(b.y+radius-y,b.z-z)<r-radius*.6) {
        b.hoops|=1<<i
        b.event='ring'
        if(b.hoops===(1<<h.hoops.length)-1) b.trick=i?'Double ring':'Fire jumper'
      }
    }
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
  if(h.bank&&(inWater(h,b.x,b.z)||(b.z<h.bank.z&&!speed(b)))) {
    const r=length(b.x,h.bank.z-b.z)
    const over=r>h.bank.outer&&b.z<h.bank.z
    b.plunge=over?'over':'short'
    b.event='fall'
    b.vx*=.28
    b.vz*=.28
    b.vy=over?1.9:0
    return impact
  }
  if(h.gaps.length&&inWater(h,b.x,b.z)) {
    b.wet=true
    b.vx=b.vz=0
    return impact
  }
  if(h.bank&&oldZ<h.bank.z&&b.z>=h.bank.z&&b.x>0) b.trick='Shark carve'
  if(h.ride) {
    shortcut(b,h.ride,time,dt,oldX,oldZ)
    if(b.ride||b.wet) return impact
  }
  if(h.portals.length) {
    if(b.portal!==-1 && distance(b,h.portals[b.portal])>.69) b.portal=-1
    const i=h.portals.findIndex(p=>distance(b,p)<.49)
    if(i!==-1 && b.portal===-1) {
      b.portal=i^1
      b.warps|=1<<(i>>1)
      if(b.warps===3) b.trick='Shell combo'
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
