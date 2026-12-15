const assert=require('node:assert/strict');
const {stops,floors,atomColors,beads}=require('../chemistry.js');
const models=require('../models.js').default;
assert.equal(stops.length,60);
assert.equal(new Set(stops.map(s=>s.formula)).size,60);
assert.equal(new Set(stops.map(s=>s.name)).size,60);
assert.deepEqual(floors.map(f=>f.stops.length),[2,2,9,7,10,17,9,3,1]);
const required={
  'Tin(IV)':'Sn⁴⁺','Lead(IV)':'Pb⁴⁺','Iron(II)':'Fe²⁺','Iron(III)':'Fe³⁺',
  'Copper(I)':'Cu⁺','Copper(II)':'Cu²⁺',Chloride:'Cl⁻',Ammonium:'NH₄⁺',
  Sulfite:'SO₃²⁻',Sulfate:'SO₄²⁻',Nitrate:'NO₃⁻',Nitrite:'NO₂⁻',
  Oxide:'O²⁻',Peroxide:'O₂²⁻',Phosphate:'PO₄³⁻',Ferrocyanide:'[Fe(CN)₆]⁴⁻'
};
for(const [name,formula] of Object.entries(required))assert.equal(stops.find(s=>s.name===name).formula,formula);
for(const f of floors){
  for(const [i,s] of f.stops.entries()){
    assert.equal(s.q,f.q);
    assert.equal(s.index,i);
    assert.equal(stops[s.id],s);
    if(s.model) assert.ok(models[s.model]?.length,s.name);
    else {
      const atoms=beads(s);
      assert.ok(atoms.length>=2 && atoms.every(a=>a in atomColors),s.name);
      if(s.q===-4)assert.equal(atoms.length,13);
    }
  }
}
console.log('60 unique stops, nine floors and '+Object.keys(models).length+' Blender models verified.');
