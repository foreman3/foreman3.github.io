const {start,fly,goal,gardens,record,travel,points}=require('../sim.js'),assert=require('node:assert/strict')
const step=(s,t=1,r=false)=>{while(t>0){fly(s,0,0,r,1/60);t-=1/60}}
const s=start(),visit=(type,i=0,r=false)=>{
 let p=points.filter(o=>o.type===type)[i]
 s.x=p.x;s.z=p.z;step(s,.1,r)
}
visit('dew');assert.equal(s.wet,0);step(s,.1,true);assert.equal(s.wet,-1)
visit('web');assert.equal(s.done.length,0);step(s,.1,true);assert.equal(s.done.length,1)
visit('gate');assert.equal(s.gate,0);travel(s,0);s.track=2;visit('gate');assert.equal(s.gate,1);step(s,17);assert.equal(s.gate,0)
visit('bell',1);visit('bell',2);assert.equal(s.bell,0)
visit('paint');assert.equal(s.done.length,1)
visit('dye');visit('paint');assert.equal(s.done.length,2)
visit('pearl');travel(s,0);visit('pearl');assert.equal(s.shells.length,1)
const recovered=start(JSON.parse(record(s)))
assert.deepEqual(s.done,recovered.done)
assert.deepEqual(s.shells,recovered.shells)
assert.equal(recovered.wet,-1)
for(let i=0;i<1200;i++)fly(s,1,-1,true,1/60)
assert.equal(s.x,136);assert.equal(s.z,-136)
travel(s,0);assert.equal(s.x,0)
for(let v of [null,'a',{},[],{version:1,done:[{},-1,0,0,42],clear:[1,2,3,4],shells:null}])assert(Number.isFinite(goal(start(v)).x))
console.log('PASS dew spill, webs, timeout, wrong bell, pigment, pearls, recovery, boundary and storage')
const {lights,firefly,gusts}=require('../sim.js')
const night=start()
Object.assign(night,firefly(lights[0],0))
step(night,.05)
assert.equal(night.done.length,0)
night.night=true
for(const p of lights){
 let pos=firefly(p,night.t)
 night.x=pos.x;night.z=pos.z;step(night,.02)
}
night.track=8
assert.equal(night.done.length,6)
assert.match(goal(night).label,/Lantern hive/)
night.clear=[0,1,2,3,4,5,6];night.track=2;night.race=true
travel(night,0);assert.equal(night.track,7)
night.x=gusts[0].x;night.z=gusts[0].z
step(night,.02,true);assert(night.wind>0)
console.log('PASS moving fireflies, daylight exclusion, light return, interrupted rematch and gust activation')
