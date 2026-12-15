const assert=require('node:assert/strict');
const {stops,floors,atomColors,related,countAlong}=require('../chemistry.js');
const models=require('../models.js').default;
const {sculpture}=require('../sculpture.js');
const {theatre}=require('../theatre.js');
const {district,districts}=require('../crossings.js');
const {Box3}=require('../vendor/three.module.min.js');

// IDs are the keys in saved notebooks. In particular the first 60 must stay in order.
const formulas=`
H O C N S P He Ne Si Au
Na⁺ K⁺ Li⁺ H⁺ Ag⁺ Cu⁺ NH₄⁺ Ca²⁺ Mg²⁺ Sr²⁺ Ba²⁺ Zn²⁺ Fe²⁺ Cu²⁺ Sn²⁺ Pb²⁺ Al³⁺ Fe³⁺ Sn⁴⁺ Pb⁴⁺
Cl⁻ F⁻ Br⁻ I⁻ H⁻ OH⁻ NO₂⁻ NO₃⁻ ClO⁻ ClO₂⁻ ClO₃⁻ ClO₄⁻ HCO₃⁻ HSO₄⁻ H₂PO₄⁻ C₂H₃O₂⁻ MnO₄⁻
O²⁻ O₂²⁻ S²⁻ SO₃²⁻ SO₄²⁻ CO₃²⁻ C₂O₄²⁻ CrO₄²⁻ Cr₂O₇²⁻ N³⁻ P³⁻ PO₄³⁻ [Fe(CN)₆]⁴⁻
Rb⁺ Cs⁺ H₃O⁺ Au⁺ Be²⁺ Cd²⁺ Ni²⁺ Co²⁺ Cr²⁺ Mn²⁺ Hg₂²⁺ Hg²⁺ Bi³⁺ Co³⁺ Cr³⁺ Mn³⁺ Au³⁺ Mn⁴⁺
BrO⁻ BrO₂⁻ BrO₃⁻ BrO₄⁻ IO₃⁻ IO₄⁻ CN⁻ OCN⁻ SCN⁻ N₃⁻ HSO₃⁻ HS⁻ HPO₄²⁻ S₂O₃²⁻ Se²⁻ SiO₃²⁻ MnO₄²⁻
AsO₃³⁻ AsO₄³⁻ C₆H₅O₇³⁻ [Fe(CN)₆]³⁻ P₂O₇⁴⁻`.trim().split(/\s+/);
assert.deepEqual(stops.map(s=>s.formula),formulas);
assert.equal(stops.length,100);
for(const key of ['name','formula','cue','hint'])assert.equal(new Set(stops.map(s=>s[key])).size,100,key);
assert.deepEqual(floors.map(f=>f.stops.length),[3,7,17,11,10,29,14,7,2]);
const required={
  'Tin(IV)':'Sn⁴⁺','Lead(IV)':'Pb⁴⁺','Iron(II)':'Fe²⁺','Iron(III)':'Fe³⁺',
  'Copper(I)':'Cu⁺','Copper(II)':'Cu²⁺',Chloride:'Cl⁻',Ammonium:'NH₄⁺',
  Sulfite:'SO₃²⁻',Sulfate:'SO₄²⁻',Nitrate:'NO₃⁻',Nitrite:'NO₂⁻',
  Oxide:'O²⁻',Peroxide:'O₂²⁻',Phosphate:'PO₄³⁻',Ferrocyanide:'[Fe(CN)₆]⁴⁻',
  'Mercury(I)':'Hg₂²⁺','Mercury(II)':'Hg²⁺',Citrate:'C₆H₅O₇³⁻',Ferricyanide:'[Fe(CN)₆]³⁻',
  Pyrophosphate:'P₂O₇⁴⁻',Hydronium:'H₃O⁺',Manganate:'MnO₄²⁻',Permanganate:'MnO₄⁻'
};
const byName=name=>stops.find(s=>s.name===name);
for(const [name,formula] of Object.entries(required))assert.equal(byName(name).formula,formula);
assert.deepEqual(byName('Mercury(I)').atoms,['Hg','Hg']);
assert.equal(byName('Citrate').atoms.join(''),'CCCCCCHHHHHOOOOOOO');
assert.equal(byName('Ferricyanide').atoms.join(''),'Fe'+'CN'.repeat(6));
assert.ok(related(byName('Phosphate')).includes(byName('Dihydrogen phosphate')));
for(const f of floors){
  const places=districts[f.q];
  assert.equal(places[0][0],0);
  for(const [index,name] of places){
    assert.equal(index%2,0);
    assert.equal(district(f.stops[index]),name);
  }
  for(const [i,s] of f.stops.entries()){
    assert.equal(s.q,f.q);
    assert.equal(s.index,i);
    assert.equal(stops[s.id],s);
    assert.ok(models[s.model]?.length,s.name);
    assert.ok(s.atoms.length>0 && s.cue && s.hint,s.name);
    if(s.atoms.length>1)assert.ok(s.atoms.every(a=>a in atomColors),s.name);
    for(const other of related(s))assert.ok(other!==s && related(other).includes(s),s.name);
    const beats=countAlong(s),actor=sculpture(s);
    assert.equal(beats.filter(b=>b.pitch).length,Math.abs(f.q));
    assert.equal(beats.filter(b=>b.symbol).map(b=>b.symbol).join(''),s.atoms.join(''));
    assert.ok(beats.at(-1).label.endsWith(s.formula));
    for(const b of beats){
      actor.pose(1,b);
      if(b.symbol in actor.lights && s.atoms.length>1){
        assert.equal(actor.lights[b.symbol].length,b.total,s.name);
        assert.ok(actor.lights[b.symbol][b.index-1],s.name);
      }
    }
    for(const build of [sculpture,theatre]){
      const {group,pose}=build(s);
      let first;
      for(const t of [0,.78,1.3,2.4]){
        pose(t);
        const box=new Box3().setFromObject(group);
        assert.ok(!box.isEmpty() && [...box.min,...box.max].every(Number.isFinite),s.name);
        if(build!==theatre)continue;
        const matrices=[];
        group.traverse(o=>{if(o.isMesh)matrices.push(...o.matrixWorld.elements)});
        if(!t)first=matrices;
        else assert.ok(first.some((v,i)=>Math.abs(matrices[i]-v)>.001),s.name+' needs motion');
      }
    }
  }
}
console.log('100 unique stops, nine floors, '+Object.values(districts).flat().length+' districts and '+Object.keys(models).length+' Blender models verified.');
