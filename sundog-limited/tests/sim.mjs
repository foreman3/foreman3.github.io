import assert from 'node:assert/strict'
import {fresh,record,drive,whistle,curve,rate,reset,cue,index,full,ready} from '../sim.js'
import stock from '../stock.js'
for(let row of Object.values(stock).flat()){
 const [, , , , count,base64]=row
 const a=Buffer.from(base64,'base64')
 assert.equal((a.length-count*12)%6,0)
 for(let j=count*12;j<a.length;j+=2)assert(a.readUInt16LE(j)<count)
}
for(let u=0;u<2400;u++){
 for(let l of [-1,0,1]){
 assert(rate(u,l)>.7&&rate(u,l)<1.8)
 if(u%600<60||u%600>540)assert.deepEqual(curve(u,l),curve(u,1))
 }
}
assert.deepEqual(fresh({lights:'bad',visits:[null,77,'7'],sent:{}}).visits,[])
for(let hz of [30,60,120]){
 let s=fresh()
 for(let i of [0,2,5,7,0,1,3,4,6,1,8]){
 reset(s,i===8?0:Math.floor(i/2),i===8?0:i%2?1:-1)
 assert.equal(index(s),i)
 let brake=false
 while(!s.stopped&&s.run<45){
 let gas=1
 if(cue(s).includes('Whistle now'))whistle(s)
 if([2,5].includes(i)&&s.u>108&&s.u<248)gas=0
 if([3,6].includes(i)&&s.u>83&&s.u<248)gas=s.v>21?-1:s.v<16?1:0
 if(cue(s).startsWith('Brake'))brake=true
 drive(s,brake?-1:gas,0,1/hz)
 }
 assert(s.stopped,'stop '+i)
 assert(s.stamps.includes(i),'stamp '+i)
 if(i===6)whistle(s)
 if(s.night){
 while(s.u<460)drive(s,1,0,1/hz)
 whistle(s)
 }
 s=fresh(JSON.parse(JSON.stringify(record(s))))
 }
 assert(full(s)&&ready(s)&&s.starKey&&s.lights.length===3)
 for(let j=0;j<80;j++)reset(s,0,0)
 assert(full(s)&&s.visits.length===9)
 console.log(hz,'Hz • all 8 loads, 9 stamps, 3 stars and resets')
}
