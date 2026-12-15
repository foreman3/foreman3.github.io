// One permanent location per entry. Subscripts belong to the formula and
// the level supplies the net charge. See ART.md for the reference tables.
export const floors = [
  [4,'Solar Observatory','cloud','Four gilded rings turn above the clouds.'],
  [3,'Temple of Bells','lake','Three bells hang over the mountain pass.'],
  [2,'Waterwheel Falls','jungle','Twin wheels turn in the mist.'],
  [1,'Canopy Gardens','jungle','One golden balloon floats over the palms.'],
  [0,'Salt Tree Court','lake','Learn the symbols of neutral atoms at lake level.'],
  [-1,'Coral Passage','reef','A single reef shark patrols the sunlit shallows.'],
  [-2,'Whale Sanctuary','deep','Two whales drift through the blue.'],
  [-3,'Amethyst Grotto','cave','Three violet crystal spires light the cavern.'],
  [-4,'The Sunken Vault','deep','Four golden locks guard a complex ion.']
].map(([q,name,sky,cue])=>({q,name,sky,cue,stops:[]}));
export const level=q=>floors[4-q];
export const sign=q=>q>0?'+'+q:q<0?'−'+(-q):'0';
export const charge=q=>q?(Math.abs(q)===1?'':'⁰¹²³⁴'[Math.abs(q)])+(q>0?'⁺':'⁻'):'';
const stops=[];
function add(q,rows){
  for(const [base,name,model,hint] of rows){
    const f=level(q),id=stops.length;
    const entry={q,id,name,base,model,hint,formula:base+charge(q),index:f.stops.length};
    f.stops.push(entry);stops.push(entry);
  }
}
add(0,[
 ['H','Hydrogen','rocket','The rocket’s fins frame an H. Hydrogen is the lightest element.'],
 ['O','Oxygen','ring','See the big O in the life ring. O is one atom. Oxygen gas is O₂.'],
 ['C','Carbon','pencil','A pencil draws a C with graphite, a form of carbon.'],
 ['N','Nitrogen','flask','Imagine an N in the mist over a flask of liquid nitrogen.'],
 ['S','Sulfur','sulfur','Follow the S-shaped trail of yellow sulfur crystals.'],
 ['P','Phosphorus','match','P for phosphorus on the striking strip of a safety matchbox.'],
 ['He','Helium','balloons','He lifts the balloons. Keep the H tall and the e small.'],
 ['Ne','Neon','neon','The glowing sign spells Ne, the start of neon.'],
 ['Si','Silicon','chip','A silicon chip has a tiny i after a capital S.'],
 ['Au','Gold','crown','The golden crown says “Au!” Gold takes its symbol from aurum.']
]);
add(1,[
 ['Na','Sodium','salt','Shake salt to the beat of “Na, Na, Na.” Sodium takes Na from natrium.'],
 ['K','Potassium','banana','A banana bends around a K. Potassium takes its symbol from kalium.'],
 ['Li','Lithium','cell','Li lights the battery. One plus marks the lithium ion.'],
 ['H','Hydrogen ion','rocket','One floor above the H rocket, H⁺ has lost its only electron.'],
 ['Ag','Silver','coin','A gleaming silver coin. Ag comes from argentum.'],
 ['Cu','Copper(I)','pot','One copper pot for copper(I). Cu comes from cuprum.'],
 ['NH₄','Ammonium',null,'One nitrogen travels with four hydrogens. The whole group carries just one plus.']
]);
add(2,[
 ['Ca','Calcium','bone','Two rounded ends on a bone cue calcium, Ca, two plus.'],
 ['Mg','Magnesium','spark','Magnesium glows with a brilliant white light. Think M for metal, g for glow.'],
 ['Sr','Strontium','flare','Strontium salts give fireworks a scarlet red. Remember S and r.'],
 ['Ba','Barium','drum','Two drumbeats go “Ba, Ba.” Barium is on the double-plus floor.'],
 ['Zn','Zinc','bolt','A zinc coating protects steel. Pick out the first two consonants of zinc, Z and n.'],
 ['Fe','Iron(II)','anvil','Two iron anvils for iron(II). Fe comes from ferrum. Find three anvils upstairs.'],
 ['Cu','Copper(II)','pot','Two copper pots on floor two. The Roman numeral II names this charge.'],
 ['Sn','Tin(II)','can','Two tin cans clank together. Tin takes Sn from stannum.'],
 ['Pb','Lead(II)','weight','Two heavy weights. Pb comes from plumbum, the old Latin name for lead.']
]);
add(3,[
 ['Al','Aluminum','foil','Aluminum foil folds into three wings. The second letter in Al is a lowercase L.'],
 ['Fe','Iron(III)','anvil','Three iron anvils ring out. Same Fe as downstairs, now with three plus charges.']
]);
add(4,[
 ['Sn','Tin(IV)','can','Four tin cans on the summit. IV means four in the name tin(IV).'],
 ['Pb','Lead(IV)','weight','Four weights pull together. This is lead(IV), two floors above lead(II).']
]);
add(-1,[
 ['Cl','Chloride','salt','The salt shaker returns underwater. Chlorine, Cl, becomes chloride, Cl⁻, when it gains one electron.'],
 ['F','Fluoride','brush','F for the fluoride in toothpaste. Remember the toothbrush one floor down.'],
 ['Br','Bromide','bell','A brass bell goes “Brrr” under the reef. Bromine forms bromide.'],
 ['I','Iodide','candle','A single tall candle stands like a capital I. Iodine forms iodide.'],
 ['H','Hydride','rocket','A rocket dives below the lake. H⁻ has one extra electron, the opposite of H⁺.'],
 ['OH','Hydroxide',null,'“Oh!” One oxygen and one hydrogen ride down together.'],
 ['NO₂','Nitrite',null,'Two oxygen beads for nitrite. Compare the three in nitrate next door.'],
 ['NO₃','Nitrate',null,'Nitrate has one more oxygen than nitrite. Both live one floor down.'],
 ['ClO','Hypochlorite',null,'Start the chlorine staircase with one oxygen. Hypochlorite has the fewest of the four.'],
 ['ClO₂','Chlorite',null,'Two oxygen beads next to chlorine. The charge stays one minus.'],
 ['ClO₃','Chlorate',null,'Chlorate has three oxygens, one more than chlorite.'],
 ['ClO₄','Perchlorate',null,'Perchlorate ends the row with four oxygens. The entire group still has one minus.'],
 ['HCO₃','Hydrogen carbonate',null,'Also called bicarbonate. Add H⁺ to carbonate and rise from −2 to −1.'],
 ['HSO₄','Hydrogen sulfate',null,'One H⁺ lifts sulfate one floor. Hydrogen sulfate is also called bisulfate.'],
 ['H₂PO₄','Dihydrogen phosphate',null,'Two hydrogens lift phosphate two levels from −3. The four oxygens stay.'],
 ['C₂H₃O₂','Acetate',null,'Count 2, 3, 2 in acetate. You may also see it written CH₃COO⁻.'],
 ['MnO₄','Permanganate',null,'Manganese and four oxygens. Picture the deep purple of permanganate.']
]);
add(-2,[
 ['O','Oxide','ring','The O ring sits two floors below oxygen. One oxygen atom with two extra electrons.'],
 ['O₂','Peroxide',null,'Two oxygens share one overall 2− charge. Compare oxide at the next stand.'],
 ['S','Sulfide','sulfur','The yellow S descends two floors. Sulfide has no oxygen.'],
 ['SO₃','Sulfite',null,'Three oxygens dance with sulfur. Sulfite has one fewer than sulfate.'],
 ['SO₄','Sulfate',null,'Four oxygen beads around sulfur. The little 4 counts atoms. The high 2− is the net charge.'],
 ['CO₃','Carbonate',null,'One carbon and three oxygens. Add H⁺ to climb to bicarbonate.'],
 ['C₂O₄','Oxalate',null,'Two carbon beads and two pairs of oxygens on the second level down.'],
 ['CrO₄','Chromate',null,'One chromium, four oxygens. Picture a yellow chromate crystal.'],
 ['Cr₂O₇','Dichromate',null,'Di means two chromium atoms. Seven oxygens complete dichromate.']
]);
add(-3,[
 ['N','Nitride','flask','Three floors below the nitrogen flask. Nitride has no oxygen, unlike nitrite or nitrate.'],
 ['P','Phosphide','match','One phosphorus atom, three extra electrons. Phosphide has no oxygen.'],
 ['PO₄','Phosphate',null,'Four oxygens and one phosphorus. Adding one H⁺ takes you to hydrogen phosphate.']
]);
add(-4,[
 ['[Fe(CN)₆]','Ferrocyanide',null,'Bonus stop. Six cyanide groups surround one iron center. The 4− applies to everything inside the brackets.']
]);
export {stops};
export const atomColors={H:0xfffaf0,O:0xf24948,N:0x337dff,C:0x40445c,S:0xffc524,P:0xff842d,Cl:0x6ee76f,Cr:0x7ec4da,Mn:0xc788f6,Fe:0xcc7347};
export function beads(s){
  if(s.q===-4)return ['Fe',...Array(6).fill(['C','N']).flat()];
  const a=[];
  for(const [,symbol,n] of s.base.matchAll(/([A-Z][a-z]?)([₂₃₄₇]?)/g))
    for(let i=0;i<(n?'₀₁₂₃₄₅₆₇'.indexOf(n):1);i++)a.push(symbol);
  return a;
}
