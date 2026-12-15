const assert=require('node:assert/strict');
const {stops,floors,atomColors,related,countAlong}=require('../chemistry.js');
const models=require('../models.js').default;
const {sculpture}=require('../sculpture.js');
const {guidePath,viewpoint}=require('../route.js');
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
  assert.equal(f.sections[0].first,0);
  if(f.stops.length>15)assert.ok(f.islands.length>=3);
  assert.deepEqual(f.sections.flatMap(a=>a.ids),f.stops.map(s=>s.id));
  let previous={x:0,z:1};
  function verifyClearance(x,z){
    for(const c of f.islands)assert.ok(Math.hypot(x-c.x,z-c.z)>=c.r,'Island on floor '+f.q+' at '+z);
    if(f.q===3)for(const side of [-2.5,2.5])assert.ok(Math.hypot(x-side,z+11.5)>=.77);
    for(const stop of f.stops)assert.ok(Math.hypot(x-stop.x,z-stop.z)>1.718,stop.name);
  }
  for(const [i,s] of f.stops.entries()){
    assert.equal(s.q,f.q);
    assert.ok(s.section.ids.includes(s.id));
    for(const point of guidePath(f,previous,s)){
      for(let step=1;step<=12;step++){
        verifyClearance(previous.x+(point.x-previous.x)*step/12,previous.z+(point.z-previous.z)*step/12);
      }
      previous=point;
    }
    assert.deepEqual(previous,viewpoint(s));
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
    for(const t of [0,.78,1.3,2.4]){
      actor.pose(t);
      const box=new Box3().setFromObject(actor.group);
      assert.ok(!box.isEmpty() && [...box.min,...box.max].every(Number.isFinite),s.name);
    }
  }
}
for(const [left,right] of [[38,78],[39,79],[40,80],[41,81],[50,51],[24,25],[28,29],[68,69],[74,75],[22,67],[27,73]]){
  assert.equal(stops[left].z,stops[right].z);
  assert.ok(stops[left].x<0&&stops[right].x>0);
}
assert.notEqual(byName('Sulfide').section,byName('Sulfate').section);
assert.ok(Math.abs(byName('Sulfide').z-byName('Sulfate').z)>30);
console.log('100 unique stops, nine floors, '+floors.flatMap(f=>f.sections).length+' districts and '+Object.keys(models).length+' Blender models verified.');
