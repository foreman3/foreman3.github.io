import assert from 'node:assert/strict'
import {fresh,record,reset,bark,call,drive,replay,locked,region} from '../sim.js'
import stock from '../glen.js'
for(let parts of Object.values(stock))for(let [name,finish,pivot,scale,n,data] of parts){
  let b=Buffer.from(data,'base64')
  assert(n>0&&b.length>12*n)
  for(let i=n*12;i<b.length;i+=2)assert(b.readUInt16LE(i)<n)
}
const s=fresh({banked:[-2],found:[-2,3,3,'x'],best:[-5],visited:'bad'})
assert.deepEqual(s.found,[3]);assert.equal(s.home,0)
function step(n){for(let j=0;j<n*90;j++)drive(s,0,0,1/90)}
bark(s);step(2);assert.equal(s.home,4)
replay(s);step(2);assert(s.replay);reset(s);assert.equal(s.home,4)
reset(s,4);s.x=10;s.y=53;call(s);assert.equal(s.song,0);assert(locked(s))
reset(s,6);call(s);step(14);assert.equal(s.chase,0);assert.equal(s.best[0],0)
reset(s,2);call(s);step(2);assert(s.flock.every(a=>a.sleep))
reset(s,5);bark(s);assert(s.fox>0);step(15);assert.equal(s.fox,0)
reset(s,8);assert(locked(s))
for(let i=0;i<100;i++){reset(s,i%9);assert.equal(region(s.x,s.y),s.region);step(.4)}
assert.equal(fresh(record(s)).banked[0],4)
console.log('Mesh and movement checks passed')
reset(s,0);s.y=12;call(s);assert(s.events.includes('chorus'))
const p=fresh({visited:[0],banked:[3],times:[-1],beacons:[3,4]})
assert.equal(p.home,3);reset(p);assert.equal(p.home,3);assert.equal(p.times[0],0)
reset(p,7);bark(p);p.x=66;p.y=112;drive(p,0,0,.01)
assert.equal(p.chase,2);bark(p);assert(p.dash>0)
reset(p);assert.equal(p.dash,0);assert.equal(p.chase,0)
const final=fresh({banked:[4,5,6,6,5,7,0,0,8],beacons:[0,1],day:true})
assert.equal(final.done.length,9);assert(fresh(record(final)).day)
console.log('Chorus, partial pen, chase interruption and day preference passed')
