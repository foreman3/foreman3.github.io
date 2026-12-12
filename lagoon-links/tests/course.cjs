const assert=require('node:assert/strict')
const {holes,advance,ballAt,speed,direction,step,distance,strike}=require('../golf.js')

// Each entry is a ground target, roll distance and optional wait before launch.
const routes=[
  [[4.5,-1.7,10.7]],
  [[3.5,2,8.5],[4.8,-2.2,5]],
  [[-1.4,-.78,4.35,.4],[5,-1.65,7]],
  [[-3.7,1.25,2.07],[3.3,1.1,7,1.6],[5.35,-2.5,4.5,.2]],
  [[-5.26,-2.5,4.9],[.55,-2.5,5.81],[.55,2.3,4.8],[5.26,2.3,4.71],[5.26,-2.4,5]]
]
function run(hole,shots,spread=0) {
  const b=ballAt(hole.tee), stars=new Set()
  let t=0
  for(const [x,z,d,w=0] of shots) {
    t+=w
    strike(b,direction(b,[x,z])+spread,d/19)
    let frames=0
    while(speed(b)>0 && frames++<1200) {
      advance(b,hole,t+=step)
      hole.stars.forEach((s,i)=>{ if(distance(b,s)<.57) stars.add(i) })
    }
    if(b.sunk) break
  }
  return b.sunk&&stars.size===3
}
module.exports=routes
if(require.main===module) {
  for(const [i,hole] of holes.entries()) {
    let wins=0
    for(let d=-40;d<=40;d++) if(run(hole,routes[i],d*.001)) wins++
    console.log(hole.name,'par',hole.par,'clear',run(hole,routes[i]),'±0.04 rad',wins,'of 81')
    assert(run(hole,routes[i]))
    assert(routes[i].length<=hole.par)
  }
}
