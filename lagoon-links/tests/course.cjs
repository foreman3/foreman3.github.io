const assert=require('node:assert/strict')
const {holes,advance,ballAt,speed,moving,direction,step,distance,strike,spread}=require('../golf.js')

// Ground target, equivalent flat roll in metres and optional wait in seconds.
const routes=[
  [[1.72,2,6.53],[4.6,-1.7,5.5]],
  [[3.5,0.68,8.6,.7],[4.8,-2.2,4]],
  [[-3.98,.35,14.82],[3.04,4.22,3.5]],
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
      hole.stars.forEach((s,i)=>{ if(!b.ride&&!b.plunge&&distance(b,s)<.57) stars.add(i) })
    } while(moving(b) && frames++<1800)
    assert(frames<1800,hole.name+' failed to settle')
    if(b.sunk||b.wet) break
  }
  return {b,events,clear:b.sunk&&stars.size===3}
}
module.exports=routes
// Launch while the target is off centre so it crosses the line on arrival.
const rides={
  1:[-3.3,-1.1,8,.916],
  4:[-10.69,-1.87,15,.689],
  9:[-9.33,5.04,8,.574]
}
module.exports.rides=rides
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
    [rides[1]],[[0,-3,13]],routes[2],[rides[4]],
    routes[4],[[0,-3,13]],routes[6],routes[7],[rides[9]]
  ]
  for(const [i,shots] of stunts.entries()) {
    const {b}=run(holes[i],shots)
    assert(b.trick,holes[i].name+' did not award the trick')
    if(holes[i].ride) {
      assert(b.sunk)
      const miss=run(holes[i],[shots[0].slice(0,3)]).b
      assert(miss.wet&&miss.missed&&!miss.trick,'poorly timed shot must lose the ball')
      const offLine=run(holes[i],shots,.16).b
      assert(offLine.missed,'off-centre shot should fall in')
    }
    console.log(holes[i].name,b.trick)
  }
  assert(!run(holes[0],[[-3.3,-1.1,4]]).b.sunk)
  assert(!run(holes[8],[[-9.33,5.04,19]]).b.sunk)
  const drive=ballAt([0,0])
  strike(drive,0,1,()=>1)
  assert.equal(drive.vz,0)
  const standard=speed(drive)
  assert(spread(2)>spread(1.5)&&spread(1.5)>spread(1))
  for(const side of [-1,1]) {
    strike(drive,0,2,()=>side>0?1:0)
    assert(Math.abs(speed(drive)-2*standard)<1e-9)
    assert(Math.abs(Math.atan2(drive.vz,drive.vx)-side*spread(2))<1e-9)
  }
  // Regression for the downhill rail at the right edge of Caldera Club.
  const pinned=ballAt(holes[8].tee)
  strike(pinned,Math.PI*2*136/500,2,()=>.5)
  for(let i=1;i<1200&&moving(pinned);i++) advance(pinned,holes[8],i*step)
  assert(!moving(pinned))
  const resting=ballAt(holes[5].jets[0])
  advance(resting,holes[5],2.4)
  assert(resting.flying && resting.vy>0)
  const bank=run(holes[3],[[-6,1.54,5.95]]).b
  assert(bank.z>2.2,'the hill should curve the putt downhill')
  const bend=holes[2]
  const soft=run(bend,[[...bend.stars[0],10]]).b
  assert(soft.wet&&soft.plunge==='short')
  for(const power of [.82,.9,1]) {
    const clean=run(bend,[[...bend.stars[0],power*19]]).b
    assert(clean.trick==='Shark carve'&&clean.x>0&&!clean.wet)
  }
  assert(run(bend,[[...bend.cup,15]]).b.x<0,'a direct putt cannot cross the pool')
  const hard=ballAt(bend.tee)
  strike(hard,direction(hard,bend.stars[0]),1.5,()=>.5)
  for(let i=1;i<900&&moving(hard);i++) advance(hard,bend,i*step)
  assert(hard.wet&&hard.plunge==='over')
  assert(run(holes[4],[[0,0,9]]).b.wet)
  for(const [i,pos] of [[7,[-.59,.9]],[5,[-1.6,1.32]]]) {
    const b=ballAt(pos)
    for(let k=1;k<=240&&!speed(b);k++) advance(b,holes[i],k*step)
    assert(speed(b)>.1,'obstacle should kick a stationary ball')
  }
}
