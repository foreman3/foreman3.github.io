const assert=require('node:assert/strict');
const T=require('../vendor/three.module.min.js');
const {fleet}=require('../fleet.js');
const data=require('../fleet-data.js').default;
const scene=new T.Scene(),load=fleet(new T.Texture(),new T.Texture());
const animated={
  kestrel:['prop','roll-1','roll1'],eagle:['head','wing-1','wing1'],
  elk:['neck','leg-1-1','leg-11','leg1-1','leg11'],
  trout:['caudal'],kayak:['paddler'],mill:['wheel']
};
for(const name of Object.keys(data)){
  const model=load(scene,name);
  for(const part of animated[name]||[])assert(model.getObjectByName(part),name+' missing '+part);
  for(const child of model.children){
    const g=child.geometry,n=g.attributes.position.count;
    assert(n>0&&g.index.count%3===0&&g.index.array.every(i=>i<n),name);
    assert.equal(n,g.attributes.color.count);
    assert.equal(n,g.attributes.normal.count);
    g.computeBoundingSphere();
    assert(Number.isFinite(g.boundingSphere.radius)&&g.boundingSphere.radius>0);
  }
}
assert.equal(load(scene,'balloon',0xff0000).children[0].geometry,
             load(scene,'balloon',0x00ff00).children[0].geometry);
console.log('Verified',Object.keys(data).length,'Blender assemblies, mesh indices and animation pivots');
