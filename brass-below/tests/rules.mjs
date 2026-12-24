import {fresh,record,reset,hook,pulse,drive,jelly,open,pipes,stars,shells,course} from '../sim.js'
import assert from 'node:assert/strict'
import data from '../fleet.js'
for(const model of Object.values(data))for(const [, , , ,n,b64] of model){
  const bytes=Buffer.from(b64,'base64')
  assert(bytes.length>12*n)
  for(let i=12*n;i<bytes.length;i+=2)assert(bytes.readUInt16LE(i)<n)
}
const s=fresh({done:[null,7,-1,'3',0,0],lit:'gone',awake:true})
assert.deepEqual(s.done,[0]);assert(!s.awake)

function hold(x,y,t){for(let i=0;i<Math.round(t*120);i++)drive(s,x,y,1/120)}
const ping=p=>{Object.assign(s,p,{pulse:0});pulse(s)}
reset(s,5);ping(pipes[5]);ping(pipes[4]);assert(!s.lit.length)
for(let j of [5,3,4])ping(pipes[j])
assert(open(s,5));assert(open(fresh(record(s)),5))
reset(s,4);Object.assign(s.bells[4],jelly(s,0));Object.assign(s,jelly(s,0))
hook(s);assert.equal(s.hook,4);hold(0,0,.03);assert.equal(s.hook,-1)
pulse(s);hook(s);hold(1,0,1);assert.equal(s.hook,4)
reset(s,4);assert.equal(s.bells[4].x,-85)
reset(s,2);ping(s.calf);hold(-1,0,4);assert(!s.follow&&!s.ray)
for(const p of shells){ping(p);ping(p)}
assert.equal(s.pearls.length,6)
reset(s,6);ping(stars[0]);assert.equal(s.beat,0)
s.done=[0,1,2,3,4,5]
for(const p of stars)ping(p)
assert(s.awake);ping(course[0]);assert.equal(s.run,1)
reset(s,6);assert.equal(s.run,0);assert(s.awake)
for(let i=0;i<100;i++){
  reset(s,i%7);hold(Math.sin(i),Math.cos(i),2.5)
  assert(s.x>=-95&&s.x<=95&&s.y>=-87&&s.y<=11)
}
console.log('PASS • mesh indices, saves, locks, cut, stun, lost ray, pearls, song, race, bounds and 100 resets')

reset(s,6);ping(course[0])
Object.assign(s,course[1]);hold(0,0,.05);assert(s.grace>0);ping(course[1]);assert(s.dash>0)
hold(1,0,.5);assert(s.vx>18)
reset(s,6);assert(!s.dash)
const start=fresh()
pulse(start);assert.match(start.note,/Faint echo/)
start.bells[0].y=-48
drive(start,0,0,.01);assert.equal(start.bells[0].y,-2)
Object.assign(start,start.bells[0].dock);start.done.push(0);start.bells[0].x=23
pulse(Object.assign(start,{pulse:0}));assert.equal(start.last,0)
console.log('PASS • gate boost, echo, bell recovery and restored note')
