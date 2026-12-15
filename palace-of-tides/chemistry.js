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
  [-4,'The Sunken Vault','deep','Four golden locks guard two treasures.']
].map(([q,name,sky,cue])=>({q,name,sky,cue,stops:[]}));
export const level=q=>floors[4-q];
export const sign=q=>q>0?'+'+q:q<0?'−'+(-q):'0';
export const charge=q=>q?(Math.abs(q)===1?'':'⁰¹²³⁴'[Math.abs(q)])+(q>0?'⁺':'⁻'):'';

// IDs 0–59 are saved in existing notebooks. Append new rows after the
// original circuit so neither those IDs nor the walking positions shift.
export const stops=[];
function add(q,rows){
  const f=level(q);
  for(const [base,name,model,cue,hint] of rows){
    const entry={q,id:stops.length,name,base,model,cue,hint,formula:base+charge(q),index:f.stops.length};
    f.stops.push(entry);stops.push(entry);
  }
}
add(0,[
 ['H','Hydrogen','rocket','High, higher, hydrogen!','Two rockets and a crossbar draw one big H. They hover at the lake, so this atom is neutral.'],
 ['O','Oxygen','ring','Overboard! Throw an O!','The life ring draws O. One O means one oxygen atom. Oxygen gas is O₂.'],
 ['C','Carbon','pencil','Carbon curls a C','The pencil races round a curve, then stops before it closes. Its graphite leaves a C.'],
 ['N','Nitrogen','knight','Night begins with N','A sleepy knight guards the lake at night. Say “night” for nitrogen and write the N in night.'],
 ['S','Sulfur','snake','Sulfur goes sssss','A lemon-yellow snake twists into an S. Hiss its first sound as you trace it.'],
 ['P','Phosphorus','pea','The pirate pea','Who stole the phosphorus? A pea in a pirate hat. Say the pea’s name aloud and you have P.'],
 ['He','Helium','balloons','Hee-hee!','The balloons giggle as they lift off. Write the start of helium just as they laugh, He.'],
 ['Ne','Neon','neon','Knee on, knee off!','A knee bumps a neon sign on. Say “knee on” as you lift your knee. Write the first two letters of neon, Ne.'],
 ['Si','Silicon','snake','Silly eye','A silly S-shaped snake borrows an eye. Say “S, eye” to hear Si, with a lowercase i.'],
 ['Au','Gold','owl','Ow! My gold!','The owl sits on a sharp gold crown. “Ow!” sounds like Au, from the Latin aurum.']
]);
add(1,[
 ['Na','Sodium','soda','Soda sings na-na-na','The soda can sings one high note, “Na!” Soda cues sodium. Its symbol Na comes from natrium.'],
 ['K','Potassium','banana','K is for kick','Pick a potassium-packed banana and kick it into a K. One kick up for K⁺. K comes from kalium.'],
 ['Li','Lithium','lion','Li the lithium lion','A lion hugs a battery. Lion and lithium start with Li. Find the single plus on his battery.'],
 ['H','Hydrogen ion','rocket','H blasts off','The rocket H flies up one floor. A hydrogen atom that loses its one electron becomes H⁺.'],
 ['Ag','Silver','goose','A goose lays silver','A Goose lays a silver egg. Take A and the g of goose for Ag, from argentum. One egg, one plus.'],
 ['Cu','Copper(I)','pot','Copper says “See you!”','An eye peeks over one copper pot. “See you” spells C, u. One pot means copper(I).'],
 ['NH₄','Ammonium','moon','A moaning moon','“A-moan-ium!” groans the sleepy moon. N for night, plus four H hats. One plus belongs to the whole bunch.']
]);
add(2,[
 ['Ca','Calcium','cat','Cal the calcium cat','Cal the cat stole a bone. Both calcium and cat begin Ca. The two ends of the bone remind you of 2+.'],
 ['Mg','Magnesium','magician','Magic without the a','A magician makes the a in magic disappear. The first letters left are M and g. Two bright flashes, two plus.'],
 ['Sr','Strontium','berry','The strong strawberry','A strong strawberry hoists a barbell. S for strong, r for red. The two weights lift Sr to 2+.'],
 ['Ba','Barium','sheep','Baa, baa, barium','A sheep beats its drum twice. “Baa! Baa!” Write Ba just once, then give it two plus charges.'],
 ['Zn','Zinc','sleeper','Zinc sinks into a nap','Hear the Z of a snore and the n of nap. Zinc sinks onto two cushions on the 2+ floor.'],
 ['Fe','Iron(II)','anvil','Fee-fi-fo, two feet below','A giant stamps two iron anvils with two feet. “Feet” starts with Fe, the symbol from ferrum. II means 2+.'],
 ['Cu','Copper(II)','pot','See you, too!','“See you” gives Cu. “Too” sounds like two. Two copper pots peek back at you on the 2+ floor.'],
 ['Sn','Tin(II)','snail','Two tins for a snail','A snail swaps its shell for two tins. Snail begins Sn, the symbol for tin. II means 2+.'],
 ['Pb','Lead(II)','jar','Peanut butter weighs a ton','A giant drops two jars of lead-heavy Peanut butter. Take P and b for Pb, from plumbum. Two jars, two plus.']
]);
add(3,[
 ['Al','Aluminum','gator','Al the alligator','Al the alligator flashes three shiny aluminum teeth. Al ends in a little L. Each tooth adds one plus.'],
 ['Fe','Iron(III)','anvil','Fee-fi-fo, three feet go!','The giant sprouts a third foot to stomp three iron anvils. Fe starts feet. Three stomps make iron(III).']
]);
add(4,[
 ['Sn','Tin(IV)','snail','The four-tin snail','The Sn snail now carries four tin cans. Count the cans to remember IV, four plus.'],
 ['Pb','Lead(IV)','jar','Four jars to the top','The Peanut butter lift hauls four lead-heavy jars to the roof. P and b give Pb. IV means 4+.']
]);
add(-1,[
 ['Cl','Chloride','clown','The clown takes a ride','A clown rides down to chloride. Clown starts with Cl, a capital C and a little L. No red O rings yet.'],
 ['F','Fluoride','flamingo','Flo on one foot','Flo the flamingo balances on one foot. Flamingo, foot, fluoride. Keep one F, one floor down.'],
 ['Br','Bromide','bear','Brrr! A bear!','The shivering bear says “Brrr!” Take Br from that sound. Bromide has no red O rings.'],
 ['I','Iodide','eye','Eye spy iodide','One giant eye dives one floor. Say “eye” to hear the capital I in iodide.'],
 ['H','Hydride','rocket','H takes a dive','The rocket H turns upside down. Hydride has gained an electron and dived to −1.'],
 ['OH','Hydroxide','hHat','Oh! My hat!','A red O grabs a white H hat. Shout “OH!” in that order. The pair dives one floor together.'],
 ['NO₂','Nitrite','knight','Knight light, two in sight','Nitrite rhymes with knight light. The night knight lights two red O rings. One N and two O’s, one floor down.'],
 ['NO₃','Nitrate','knight','The knight ate three','The knight ate three O doughnuts. Say “knight ate” fast for nitrate. Same −1 floor as nitrite, one extra O.'],
 ['ClO','Hypochlorite','clown','The hippo starts the show','A hippo helps the Cl clown balance just one O. Hear “hypo” in hippo. This is the bottom of the chlorine oxygen ladder.'],
 ['ClO₂','Chlorite','clown','Clown lights, left and right','Chlorite rhymes with light. The Cl clown lights two O’s, one on the left and one on the right.'],
 ['ClO₃','Chlorate','clown','The clown ate three','Cl starts clown. Hear “ate” in chlorate and picture the clown eating three O doughnuts.'],
 ['ClO₄','Perchlorate','clown','The purr-fect four','A cat purrs “per” at the Cl clown. Perchlorate has four O rings, one more than chlorate.'],
 ['HCO₃','Hydrogen carbonate','car','Bicarb’s hat rack','The carbonate car puts on one H hat. Three O wheels stay on. Adding H⁺ lifts carbonate to −1, also called bicarbonate.'],
 ['HSO₄','Hydrogen sulfate','surfer','One hat, four waves','The sulfur surfer wears one H hat over four O waves. H⁺ lifts sulfate from −2 to −1. Also called bisulfate.'],
 ['H₂PO₄','Dihydrogen phosphate','pea','Two hats for the pirate','Di means two. Two H hats lift the phosphate pirate two floors from −3. Keep the P and all four O rings.'],
 ['C₂H₃O₂','Acetate','ace','The ace ate a sandwich','The ace stacks two C cards, three H hats and two O’s. Chant “two, three, two.” Acetate can also be written CH₃COO⁻.'],
 ['MnO₄','Permanganate','mango','Purr, purple mango','A cat purrs “per” on a purple mango. M and n from mango give Mn. Four O’s stay with it on −1.']
]);
add(-2,[
 ['O','Oxide','ox','The ox hides','Say “ox hides” fast. Oxide! An ox hides behind one red O. Two horns, two minus.'],
 ['O₂','Peroxide','cat','A purring pair','Purr-oxide has a pair of O’s. Two O rings sit on the same −2 floor as oxide. The 2− belongs to the pair.'],
 ['S','Sulfide','snake','The snake slides','Sulfur’s S snake slides down two levels to sulfide. No O rings come along for the ride.'],
 ['SO₃','Sulfite','surfer','Surf light, three in sight','The sulfur surfer rides light on three O waves. The end of sulfite rhymes with light. Both surf stops are two floors down.'],
 ['SO₄','Sulfate','surfer','The surfer ate four','The S surfer ate four O doughnuts. Sulfate keeps the same 2− charge as sulfite, with one extra oxygen.'],
 ['CO₃','Carbonate','car','A car on three O’s','A car rolls by on three red O wheels. C starts car. Three O’s finish carbonate. It parks two floors down.'],
 ['C₂O₄','Oxalate','ox','The ox ate four','The ox packs two C-shaped horns and eats four O doughnuts. Hear ox and ate in oxalate.'],
 ['CrO₄','Chromate','crow','A crow ate four','A shiny chrome crow eats four red O’s. Crow starts Cr. Chromate lives two floors down.'],
 ['Cr₂O₇','Dichromate','crow','Two crows share seven','Di means two chrome crows. They share seven O rings, three each and one to fight over. The pair stays at −2.']
]);
add(-3,[
 ['N','Nitride','knight','The night ride','The knight rides a moon down three floors. Say “night ride” for nitride. N alone, with no O rings.'],
 ['P','Phosphide','pea','The pea hides','The pirate pea hides in a pot three floors down. Phosphide has just P. Compare phosphate with its four O’s.'],
 ['PO₄','Phosphate','pea','Pirate Pete ate four','The pirate pea eats four O doughnuts on floor −3. The pea gives P. No white H hats have lifted him yet.']
]);
add(-4,[
 ['[Fe(CN)₆]','Ferrocyanide','wheel','The ferrous wheel','One blue iron Fe hub, six cyan cabins marked CN. Ferrocyanide takes the long ride down to −4. The 6 repeats everything in parentheses.']
]);

// Extension circuit
add(1,[
 ['Rb','Rubidium','rabbit','Ruby the bunny','Ruby the rabbit has a ruby nose. R for Ruby, b for bunny. One rabbit springs up one floor.'],
 ['Cs','Cesium','seal','The seal sees seas','“Seas” sounds like the start of cesium. Hear C, then add the s of seal. Cs rides one wave up.'],
 ['H₃O','Hydronium','hydrant','The hydrant’s hat trick','A hydrant balances three H hats on one O ring. Three hydrogens, one oxygen, one plus for the whole ion.'],
 ['Au','Gold(I)','owl','One golden “Ow!”','The gold owl earns one crown on floor +1. His “Ow!” cues Au. The I in parentheses means one plus.']
]);
add(2,[
 ['Be','Beryllium','bee','A bee with berries','A bee flies off with two berries. Bee and berry start with Be. Two berries lift beryllium to 2+.'],
 ['Cd','Cadmium','cat','Cat DJ','The cat DJ spins two CDs. Cat and disc give C and d. Cadmium plays on floor +2.'],
 ['Ni','Nickel(II)','ninja','The nickel ninja','A ninja catches two nickels. Ninja and nickel begin Ni. Two coins tell you nickel(II).'],
 ['Co','Cobalt(II)','cow','A cobalt cow','A blue cow moos twice. Cow and cobalt share Co. Two cowbells ring out for 2+.'],
 ['Cr','Chromium(II)','crow','Two chrome crows','Two shiny crows call “Cr, Cr!” Crow starts with Cr, the symbol for chromium. Two crows, one ion with charge 2+.'],
 ['Mn','Manganese(II)','mango','Two mangoes tango','Mango and manganese share the first two consonants M and n. A tango takes two, so this Mn carries 2+.'],
 ['Hg₂','Mercury(I)','mercury','Mercury’s twin hugs','Two silver drops hug. Hug without the u gives Hg. Each mercury is +1. Together they make Hg₂²⁺ on floor +2.'],
 ['Hg','Mercury(II)','mercury','One big hug','A silver drop gives one big hug. Hug loses u to leave Hg. This one mercury carries both plus charges by itself.']
]);
add(3,[
 ['Bi','Bismuth(III)','bike','The bismuth bicycle','Bi starts bicycle and bismuth. A third wheel sprouts on the bicycle. It pedals up to +3.'],
 ['Co','Cobalt(III)','cow','Three bells for the cow','The cobalt-blue cow now rings three cowbells. One Co, three plus.'],
 ['Cr','Chromium(III)','crow','Three chrome crows','Three crows polish their chrome beaks. Cr begins crow. Count three for the charge, then write Cr just once.'],
 ['Mn','Manganese(III)','mango','Mango trio','Three mangoes join the tango. M and n from mango, three dancers for the charge on Mn.'],
 ['Au','Gold(III)','owl','The owl’s crown collection','The owl calls “Ow!” from under three gold crowns. Au is gold. Three crowns give the charge on this one ion.']
]);
add(4,[
 ['Mn','Manganese(IV)','mango','Mangoes on the top floor','Four mangoes dance a square dance on the roof. Take M and n from mango. IV tells you the charge is 4+.']
]);
add(-1,[
 ['BrO','Hypobromite','bear','Hippo meets Brrr','The hippo brings the chilly Br bear one red O. Hypo starts this ladder at one oxygen.'],
 ['BrO₂','Bromite','bear','Bear lights, left and right','“Brrr!” The bear warms up with two O lights. Bromite rhymes with light. Br and two O’s, one minus.'],
 ['BrO₃','Bromate','bear','The bear ate three','The Br bear ate three O doughnuts. Bromate has one more oxygen than bromite, with the same charge.'],
 ['BrO₄','Perbromate','bear','Purring at the bear','A cat purrs “per” as the Br bear catches four O’s. The bear’s whole ladder stays on −1.'],
 ['IO₃','Iodate','eye','Eye ate three','Say “eye” for I. The eye ate three red O’s for iodate. One floor down for the whole group.'],
 ['IO₄','Periodate','eye','Purr in my eye','The cat purrs “per” at the giant eye. This periodate ion has four O rings, one more than iodate.'],
 ['CN','Cyanide','cyan','Cyan nap','The cyan cat naps. C for cyan, N for nap. No O’s, just CN, curled up one floor down.'],
 ['OCN','Cyanate','cyan','Oh, cyan nap!','An O rolls into the cyan cat’s nap. Say “O, cyan, nap” for OCN. Cyanate has an oxygen that cyanide lacks.'],
 ['SCN','Thiocyanate','cyan','Tie on a scarf','“Thio” sounds like “tie-oh.” Tie a Scarf on the Cyan cat’s Nap. S replaces the O in OCN to give SCN.'],
 ['N₃','Azide','knight','A side of knights','Order “a side” of three night knights. Azide sounds like a side. Each night gives one N. The trio carries one minus.'],
 ['HSO₃','Hydrogen sulfite','surfer','The light surfer’s hat','Three O’s for sulfite, one H hat on the S surfer. H⁺ lifts sulfite to −1. Also called bisulfite.'],
 ['HS','Hydrogen sulfide','snake','Hat on a snake','Hat, snake. H, S. One H⁺ lifts sulfide from −2 to −1. This ion is also called hydrosulfide.']
]);
add(-2,[
 ['HPO₄','Hydrogen phosphate','pea','One hat for the pirate','One H hat lifts the phosphate pirate from −3 to −2. The pea and four red O’s stay together.'],
 ['S₂O₃','Thiosulfate','surfer','Tie two surfers together','Hear “tie” in thio. Trade one of sulfate’s four O’s for another S surfer. Two S’s and three O’s still ride on −2.'],
 ['Se','Selenide','seal','The seal slides','The seal slides into selenide. Both begin Se. Two flippers push down for 2−.'],
 ['SiO₃','Metasilicate','snake','The silly eye met three','A silly S snake and an eye met three O’s. “S, eye” gives Si. This silicate formula has three oxygens.'],
 ['MnO₄','Manganate','mango','The green mango ate four','M and n for mango. Green manganate has four O’s on −2. The purple purring version upstairs is permanganate.']
]);
add(-3,[
 ['AsO₃','Arsenite','astronaut','Astronaut by night','The astronaut lights three O’s at night. As begins astronaut. Arsenite rhymes with night. Three floors down.'],
 ['AsO₄','Arsenate','astronaut','The astronaut ate four','The As astronaut ate four O doughnuts. Arsenate keeps the same 3− charge as arsenite, with one more oxygen.'],
 ['C₆H₅O₇','Citrate','citrus','The citrus juggler','Six Citrus slices juggle five H hats and seven O rings. Chant “C six, H five, O seven.” Citrate performs on −3.'],
 ['[Fe(CN)₆]','Ferricyanide','wheel','The ferric Ferris wheel','The fiery orange hub cues ferric iron. Six cyan CN cabins ride on −3. The blue ferro wheel is one floor lower.']
]);
add(-4,[
 ['P₂O₇','Pyrophosphate','pea','Pirate fireworks','Pyro means fire. Two pirate peas launch seven red O fireworks. Two P’s, seven O’s, four floors down.']
]);

const digits='₀₁₂₃₄₅₆₇₈₉';
export const atomColors={H:0xfffaf0,O:0xf24948,N:0x337dff,C:0x40445c,S:0xffc524,P:0xff842d,Cl:0x6ee76f,Cr:0x7ec4da,Mn:0xc788f6,Fe:0xcc7347,Br:0xc07047,I:0xb181ff,Hg:0xb0c6de,Si:0x8cc1ca,As:0xdbadd8};
export function beads(s){
  if(s.base==='[Fe(CN)₆]')return ['Fe',...Array(6).fill(['C','N']).flat()];
  const a=[];
  for(const [,symbol,n] of s.base.matchAll(/([A-Z][a-z]?)([₁-₉]?)/g)){
    for(let i=0;i<(n?digits.indexOf(n):1);i++)a.push(symbol);
  }
  return a;
}
for(const s of stops)s.atoms=beads(s);

// Keep the confusing pairs together even if the walk visits them floors apart.
const families=[
  ['NO₂','NO₃','N','N₃'],['S','HS','SO₃','SO₄','HSO₃','HSO₄','S₂O₃'],
  ['P','PO₄','HPO₄','H₂PO₄','P₂O₇'],['Cl','ClO','ClO₂','ClO₃','ClO₄'],
  ['Br','BrO','BrO₂','BrO₃','BrO₄'],['I','IO₃','IO₄'],['O','O₂'],
  ['CO₃','HCO₃'],['CrO₄','Cr₂O₇'],['CN','OCN','SCN'],['AsO₃','AsO₄'],
  ['Hg','Hg₂'],['H','OH','H₃O'],['Si','SiO₃']
];
export function related(s){
  const group=families.find(g=>g.includes(s.base))||[s.base];
  // Put the easiest-to-confuse pictures next to each other on the card.
  const distance=a=>Math.abs(s.q-a.q)+Math.abs(s.atoms.length-a.atoms.length);
  return stops.filter(a=>a!==s&&group.includes(a.base)).sort((a,b)=>distance(a)-distance(b));
}
