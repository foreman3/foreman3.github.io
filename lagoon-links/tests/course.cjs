const assert=require('node:assert/strict')
const {holes,advance,ballAt,speed,moving,direction,step,distance,strike}=require('../golf.js')

// Ground target, equivalent flat roll in metres and optional wait in seconds.
const routes=[
  [[1.72,2,6.53],[4.6,-1.7,5.5]],
  [[3.5,0.68,8.6,.7],[4.8,-2.2,4]],
  [[-1.4,-0.78,4.35,0.4],[5,-1.65,7]],
  [[-6,1.54,5.95],[0,1.95,6.4],[7,0.1,10],[12,-1.9,6]],
  [[0,0,12],[5.35,-1.5,3]],
  [[-3,0,3.22],[0.25,-0.25,3.25,0.6],[3.7,0.5,3.53],[5.2,-2.4,4]],
  [[0,1.7,15],[0.55,-1.55,4.18],[14,-1.6,16]],
  [[-5.26,-2.8,5.6],[.57,3.27,5.3],[5.26,-2.4,6]],
  [[-10,2,3],[-10.75,-3.75,6],[-4,-4.4,6.8,0.5],[8,-4.4,14.2],[10.76,-2.55,4,1.5],[12.25,5,10],[11.7,4.5,3.7]]
]
function run(hole,shots,spread=0) {
  const b=ballAt(hole.tee), stars=new Set(), events=[]
  let t=0
  for(const [x,z,d,w=0] of shots) {
    for(let i=0;i<Math.round(w/step);i++) advance(b,hole,t+=step)
    assert(!moving(b))
    strike(b,direction(b,[x,z])+spread,d/19)
    let frames=0
    do {
      advance(b,hole,t+=step)
      if(b.event) events.push(b.event)
      hole.stars.forEach((s,i)=>{ if(!b.ride&&distance(b,s)<.57) stars.add(i) })
    } while(moving(b) && frames++<1800)
    assert(frames<1800,hole.name+' failed to settle')
    if(b.sunk||b.wet) break
  }
  return {b,events,clear:b.sunk&&stars.size===3}
}
module.exports=routes
if(require.main===module) {
  assert.equal(holes.length,9)
  assert.equal(holes.filter(h=>h.tour).length,3)
  for(const [i,hole] of holes.entries()) {
    const result=run(hole,routes[i])
    console.log(hole.name,'par',hole.par,'clear',result.clear,result.events.join(' '))
    assert(result.clear)
    assert(routes[i].length<=hole.par)
  }
  assert(!run(holes[0],[[...holes[0].cup,11]]).b.sunk)
  assert.deepEqual(run(holes[6],routes[6]).events,['jump','ring','land','jump','ring','land'])
  assert(run(holes[6],[[0,1.7,12]]).b.wet)
  assert(run(holes[7],routes[7]).events.includes('warp'))
  // The stunts are optional. Exercise each bonus and the long rail exits too.
  const stunts=[
    [[-3.3,-1.1,8]],[[0,-3,13]],[[0,-2,13]],[[-9.85,-1.87,15]],
    routes[4],[[0,-3,13]],routes[6],routes[7],[[-9.33,5.04,8]]
  ]
  for(const [i,shots] of stunts.entries()) {
    const {b}=run(holes[i],shots)
    assert(b.trick,holes[i].name+' did not award the trick')
    if(holes[i].ride) assert(b.sunk)
    console.log(holes[i].name,b.trick)
  }
  assert(!run(holes[0],[[-3.3,-1.1,4]]).b.sunk)
  assert(!run(holes[8],[[-9.33,5.04,19]]).b.sunk)
  const resting=ballAt(holes[5].jets[0])
  advance(resting,holes[5],2.4)
  assert(resting.flying && resting.vy>0)
  const bank=run(holes[3],[[-6,1.54,5.95]]).b
  assert(bank.z>2.2,'the hill should curve the putt downhill')
  for(const [i,pos] of [[2,[0,1.72]],[5,[-1.6,1.32]]]) {
    const b=ballAt(pos)
    for(let k=1;k<=240&&!speed(b);k++) advance(b,holes[i],k*step)
    assert(speed(b)>.1,'obstacle should kick a stationary ball')
  }
}
