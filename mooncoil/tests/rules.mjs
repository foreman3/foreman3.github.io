import assert from 'node:assert/strict'
import {fresh,record,open,reset,fire,tick,ready,preview,courts,limit} from '../sim.js'
const advance=(s,n)=>{for(let i=0;i<n;i++)tick(s,0,1/180)}
const s=fresh()
assert.equal(open(s,1),false)
reset(s,3)
assert.equal(s.region,0)
fire(s)
advance(s,140)
assert.equal(s.points,100)
assert(s.drums[1].lit)
assert.equal(fresh(record(s)).points,100)
reset(s)
assert.equal(s.points,0)
assert(!s.drums[1].lit)
for(const data of [null,{},42,[],{hp:[0,0,0],done:[-1,null],region:888,best:[-1],scales:'bad'}]){
  assert.equal(fresh(data).region,0)
  assert(!ready(fresh(data)))
}
const done=courts.map((_,i)=>i)
const path=Array.from({length:45},()=>({}))
for(const i of done){
  const b=fresh({region:i,done,scales:[1,2,3,4]})
  for(let j=0;j<125;j++){
    reset(b,i)
    advance(b,j*2)
    assert.equal(b.flares,2)
    b.aim=limit*(j/62-1)
    let n=preview(b,path)
    assert(n>=0&&n<=45)
    fire(b)
    let k=0
    while(!b.side&&!b.rest&&k++<1600){
      if(j%2&&k===22)fire(b)
      tick(b,Math.sin(j)*.2,1/180)
      assert(Number.isFinite(b.x+b.y+b.vx+b.vy+b.points))
      assert(Math.abs(b.x)<=9.6&&b.y<9&&b.y>-6.5)
    }
    assert(k<1600)
    b.events.length=0
  }
  b.drums.forEach(d=>{d.hp=0;d.lit=true})
  reset(b,i)
  assert.equal(b.done.length,9)
}
console.log('1125 trajectories passed across all nine courts')
