// Run with node tests/outdoors.cjs. No DOM, GPU or Blender installation required.
const assert=require('node:assert/strict');
const {frameBudget,unpack,reflection}=require('../outdoors.js');
const T=require('../stillpine/vendor/three.module.min.js');
const alpine=require('../stillpine/alpine-data.js').default;
const race=require('../breakwater-gp/racecraft-data.js').default;
const {fleet}=require('../breakwater-gp/race.js');

for(const name of ['Alpinist','Carver','Freeride','Pioneer'])assert(alpine[name]);
for(const name of [...fleet.map(c=>c.name),'Pilot'])assert(race[name]);
for(const [name,parts] of Object.entries({...alpine,...race})){
  const names=new Set();
  for(const record of parts){
    assert(!names.has(record[0]),name);
    names.add(record[0]);
    const g=unpack(T,record,'#e33b04','#48aba3');
    assert(g.index.count>0&&g.index.count%3===0);
    assert(g.index.array.every(k=>k<g.attributes.position.count),name);
    assert(g.attributes.color.array.every(x=>Number.isFinite(x)&&x>=0&&x<=1));
    g.computeBoundingSphere();
    assert(g.boundingSphere.radius>0&&g.boundingSphere.radius<6,name);
  }
  if(name==='Alpinist'){
    for(const part of ['coat','lid','leg','sleeve','pole']){
      for(const suffix of ['coat','lid'].includes(part)?['']:['L','R'])assert(names.has(part+suffix));
    }
  }
}
assert.deepEqual(race.Pilot.map(p=>p[0]),['suit','helmet']);
const recolor=color=>unpack(T,race.Mako[0],color,'#ffffff').attributes.color.array;
assert.notDeepEqual(recolor('#0000ff'),recolor('#ff0000'));

global.document={hidden:false};
const sizes=[];
const budget=frameBudget(true,()=>sizes.push(budget.scale));
const series=(dt,n)=>{for(let i=0;i<n;i++)budget.sample(dt)};
series(.05,47);
assert.equal(budget.scale,1);
series(.05,1);
assert.equal(budget.scale,.84);
series(.05,96);
assert.equal(budget.scale,.68);
document.hidden=true;
series(.016,480);
document.hidden=false;
series(.016,239);
assert.equal(budget.scale,.68);
series(.016,721);
assert.equal(budget.scale,1);
assert.equal(sizes.length,6);
assert.equal(reflection(T,true,0).uniforms,undefined);
console.log('Nine Blender assemblies, recoloring, mobile resolution and reflection fallback passed');
