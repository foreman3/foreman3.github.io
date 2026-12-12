// Positions are on the XZ plane. Positive angles go clockwise from +X.
export const holes = [
  {
    name: 'Beacon Bay', par: 2, tee: [-4.7, 1.85], cup: [4.5, -1.7],
    outline: [[-7,-.4],[-5.5,-2],[-2,-2], [1,-4],[5.6,-4],[7,-2],[6.4,1],[4.7,2],[2.1,2],[-1.3,4],[-5.6,4],[-7,2.6]],
    stars: [[-2.5,1],[-.1,.08],[2.45,-.91]], posts: [], rotors: []
  },
  {
    name: 'Hook Point', par: 3, tee: [-5,2], cup: [4.8,-2.2],
    outline: [[-7,.3],[.8,.3],[1,-4.2],[6,-4.2],[7,-3],[7,2],[5,4],[-7,4]],
    stars: [[-1.9,2],[3.5,2],[4.25,-.45]], posts: [[5.9,1.25,.51]], rotors: []
  },
  {
    name: 'Trade Winds', par: 3, tee: [-5,1.65], cup: [5,-1.65],
    outline: [[-7,-2.8],[-3,-2.8],[-1,-1.9],[3,-4],[7,-4],[7,2.8],[3,2.8],[1,1.9],[-3,4],[-7,4]],
    stars: [[-3,.8],[-.3,-.85],[2.75,-1.4]], posts: [[-4.8,-1,.62],[4.8,1,.62]],
    rotors: [[0,.7,1.62,1.12]]
  },
  {
    name: 'Twin Tides', par: 4, tee: [-5.35,2.5], cup: [5.35,-2.5],
    outline: [[-7,-4.25],[-2,-4.25],[-2,-.45],[1.9,-.45],[1.9,-4.25],[7,-4.25],[7,4.25],[2,4.25],[2,2.75],[-2,2.75],[-2,4.25],[-7,4.25]],
    stars: [[-3.7,1.25],[.1,1.1],[4.8,.3]], posts: [[-5,-1,.62],[5.65,2.8,.55]],
    rotors: [[-2.8,1.97,1.2,1.39],[3.74,-.1,1.4,-1.59]]
  },
  {
    name: 'Coral Switch', par: 5, tee: [-5.26,2.4], cup: [5.26,-2.4],
    outline: [[-7,-4.25],[1.62,-4.25],[1.62,.65],[3.46,.65],[3.46,-4.25],[7,-4.25],[7,4.25],[-1.62,4.25],[-1.62,-.65],[-3.46,-.65],[-3.46,4.25],[-7,4.25]],
    stars: [[-5.26,-2.5],[.55,.25],[5.26,2.3]], posts: [], rotors: [[-.55,0,.92,2.18]]
  }
]
export const radius = .205
export const step = 1/120
export const clamp = (x,min,max) => Math.max(min, Math.min(max,x))
const friction = 3.8, range = 19
const length = Math.hypot

function roundCorners(points) {
  const result = []
  points.forEach(([x,z],i) => {
    function towards([u,v]) {
      const f = Math.min(.4, 1.4/length(u-x,v-z))
      return [(u-x)*f,(v-z)*f]
    }
    const [a,b] = towards(points.at(i-1))
    const [c,d] = towards(points[(i+1)%points.length])
    for (let j=0;j<=6;j++) {
      const t = j/6, s = 1-t
      result.push([x+a*s*s+c*t*t,z+b*s*s+d*t*t])
    }
  })
  return result
}

for (const hole of holes) {
  hole.path = roundCorners(hole.outline)
  hole.rails = hole.path.map(([x,z],i) => {
    const [u,v] = hole.path[(i+1)%hole.path.length]
    return [x,z,u-x,v-z]
  })
}

export function ballAt([x,z]) { return {x,z,vx:0,vz:0,sunk:false} }
export function strike(b,angle,power) {
  const speed = Math.sqrt(2*friction*range*power)
  b.vx = Math.cos(angle)*speed
  b.vz = Math.sin(angle)*speed
}
export const speed = b => length(b.vx,b.vz)
export const direction = (b,[x,z]) => Math.atan2(z-b.z,x-b.x)
export const distance = (b,[x,z]) => length(x-b.x,z-b.z)

function collide(b,x,z,dx,dz,width,omega=0) {
  const t = clamp(((b.x-x)*dx+(b.z-z)*dz)/(dx*dx+dz*dz || 1),0,1)
  const nx = b.x-x-t*dx, nz = b.z-z-t*dz
  const d2 = nx*nx+nz*nz, r = radius+width
  if (d2 >= r*r || !d2) return 0
  const d = Math.sqrt(d2)
  b.x += nx*(r/d-1)
  b.z += nz*(r/d-1)
  // Reflect relative to the moving contact point on a spinning arm.
  const impact = -((b.vx+omega*dz*(t-.5))*nx+(b.vz-omega*dx*(t-.5))*nz)/d
  if (impact<=0) return 0
  b.vx += nx*impact*1.79/d
  b.vz += nz*impact*1.79/d
  return impact
}

// Shared by normal play, the dotted shot preview and deterministic tests.
export function advance(b,hole,time) {
  const v = speed(b)
  if (!v) return 0
  const f = Math.max(0,1-friction*step/v)
  b.x += b.vx*step*(1+f)*.5
  b.z += b.vz*step*(1+f)*.5
  b.vx *= f
  b.vz *= f
  let impact = 0
  for (const [x,z,dx,dz] of hole.rails)
    impact = Math.max(impact,collide(b,x,z,dx,dz,0))
  for (const [x,z,r] of hole.posts)
    impact = Math.max(impact,collide(b,x,z,0,0,r))
  for (const [x,z,r,w] of hole.rotors) {
    const dx = r*Math.cos(w*time), dz = r*Math.sin(w*time)
    impact = Math.max(impact,collide(b,x-dx,z-dz,dx*2,dz*2,.15,w))
  }
  const d = distance(b,hole.cup)
  if (d<.36 && (v<5.9 || (v<7.3 && d<.18))) {
    b.sunk = true
    b.vx = b.vz = 0
  }
  return impact
}
