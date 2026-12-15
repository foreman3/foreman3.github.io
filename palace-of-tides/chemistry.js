// One permanent location per entry. Subscripts belong to the formula and
// the level supplies the net charge. See ART.md for the reference tables.
export const floors = [
  [4,'Solar Observatory','cloud','Four gilded rings turn above the clouds.'],
  [3,'Temple of Bells','lake','Three bells hang over the mountain pass.'],
  [2,'Waterwheel Falls','jungle','Twin wheels turn in the mist.'],
  [1,'Canopy Gardens','jungle','One golden balloon floats over the palms.'],
  [0,'Salt Tree Court','lake','Learn the symbols of neutral atoms at lake level.'],
  [-1,'Coral Passage','reef','Follow the shark to the ice floes and the underwater circus.'],
  [-2,'Whale Sanctuary','deep','Two humpbacks swim above the path to Surf Break.'],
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
 ['H','Hydrogen','rocket','High, higher, hydrogen!','On the launch pad, trace up one rocket, across the golden bar and down the other. One giant H, still at lake level.'],
 ['O','Oxygen','ring','Overboard! Throw an O!','A ship rocks past the lighthouse. Toss the sailor an O-shaped life ring. One O is an oxygen atom. Oxygen gas is O₂.'],
 ['C','Carbon','pencil','Carbon copies a C','The pencil’s graphite is carbon. Draw along with it on the scroll. Stop short of a circle to leave a C.'],
 ['N','Nitrogen','knight','Knight on night duty','The knight has the night shift in the moonlit tower. Hear “night,” then take the N for nitrogen.'],
 ['S','Sulfur','snake','Sssss between the cacti','A yellow snake slithers through the spikes. Hiss as you trace the S in sulfur.'],
 ['P','Phosphorus','pea','A pea sails the seven seas','Who stole the phosphorus? A pirate pea in a striped ship. Say “pea” to hear P.'],
 ['He','Helium','balloons','Hee-hee! My gifts are flying!','The presents spring up after the helium balloons. Laugh “hee-hee” and write He, the start of helium.'],
 ['Ne','Neon','neon','Knee on, knee off!','A knee bumps a neon sign on above the piano. Lift your own knee as you say “knee on.” Neon starts Ne.'],
 ['Si','Silicon','snake','I spy a silly eye','Look through the magnifier on the silicon chip. The silly snake is an S, the eye sounds like i. Write Si.'],
 ['Au','Gold','owl','Ow! My gold!','An owl lands on a sharp crown in a treasure chest. “Ow!” sounds like Au, from aurum. The crown is underneath. No charge yet.']
]);
add(1,[
 ['Na','Sodium','soda','The soda solo','A soda can bounces on the keys singing “Na, na, na!” Soda gives sodium. One high note gives Na⁺. Na comes from natrium.'],
 ['K','Potassium','banana','Kick the K','Potassium’s banana team kicks a disco ball skyward. Trace the K in the bananas. One kick up for K⁺, from kalium.'],
 ['Li','Lithium','lion','Li the lightning lion','A lion shakes sparks out of a battery in the jungle. Lion and lithium start with Li. One plus on his battery.'],
 ['H','Hydrogen ion','rocket','H blasts off','The launch pad’s H takes off one floor above the lake. A hydrogen atom that loses its only electron becomes H⁺.'],
 ['Ag','Silver','goose','A Goose in the silver vault','A Goose sits on a treasure chest. Silver coins rain down but she lays just one silver egg. A and g give Ag. One egg, one plus.'],
 ['Cu','Copper(I)','pot','Eye can see you!','One eye pops out of a copper pot. Hold up a magnifier and say “see you.” That spells Cu. One pot on floor +1.'],
 ['NH₄','Ammonium','moon','A moaning moon','“A-moan-ium!” The moon blows its horns in protest. N for night, four white H hats. The whole group rides up one floor.']
]);
add(2,[
 ['Ca','Calcium','cat','Cal’s bone heist','Cal the cat grabs a bone and flees through the pines. Cat and calcium start Ca. Tap the two ends of the bone for 2+.'],
 ['Mg','Magnesium','magician','A vanishing act','A magician drops the a in magic into his cauldron. The first two letters left are Mg. Two sparks flash for 2+.'],
 ['Sr','Strontium','berry','Strong and red','A strawberry hoists a barbell in the spotlight. “Strong” sounds like the start of strontium. Strong and red give Sr. Two weights, two plus.'],
 ['Ba','Barium','sheep','Baa, baa, barium!','A sheep plays two drumsticks between the trumpets. Beat twice and sing “baa, baa.” Write Ba once, then 2+.'],
 ['Zn','Zinc','sleeper','Zinc sinks into a nap','That alarm can’t wake Zinc! The Z’s of a snore and the n of nap give Zn. Two pillows, two plus.'],
 ['Fe','Iron(II)','anvil','Fee-fi-fo, two feet below','A giant stomps on two iron anvils at the forge. Fe starts feet. Two stomps give one iron ion a 2+ charge.'],
 ['Cu','Copper(II)','pot','See you, too!','Two eyes peek from two copper pots. One says “see you.” The other says “see you, too!” Hear Cu, then two plus.'],
 ['Sn','Tin(II)','snail','Tin snail in a tailwind','Two fans send a snail racing over the pass. Sn starts snail. The two tin cans on its back give tin(II) a 2+ charge.'],
 ['Pb','Lead(II)','jar','Peanut butter weighs a ton','Two Peanut butter jars make the lift sink as the weights go up. P and b give Pb, from plumbum. Two lead-heavy jars, 2+.']
]);
add(3,[
 ['Al','Aluminum','gator','Al brushes three teeth','Al the alligator brushes three shiny aluminum teeth. Write Al with a little L and count three for the charge.'],
 ['Fe','Iron(III)','anvil','Fee-fi-fo, three feet go!','The giant upstairs has grown a third foot. Stomp three iron anvils. Take Fe from feet and give one iron ion 3+.']
]);
add(4,[
 ['Sn','Tin(IV)','snail','The four-tin snail','A turbo snail has raced to the roof. Sn starts snail. Count four tin cans on its back for tin(IV), 4+.'],
 ['Pb','Lead(IV)','jar','Peanut butter to the penthouse','The lead lift makes it to the roof with four jars of Peanut butter. Pb from P and b. Four heavy jars, four plus.']
]);
add(-1,[
 ['Cl','Chloride','clown','Clown ride, chloride','A clown swerves under the circus tent. Say “clown ride” for chloride. Cl starts clown. No red O’s, one floor down.'],
 ['F','Fluoride','flamingo','Flo flies on one foot','Two fans blow Flo the flamingo off balance. Fluoride, Flo, foot. Keep one F for its one foot on floor −1.'],
 ['Br','Bromide','bear','Brrr! A bear!','The bear shivers between icebergs. Take Br from “brrr.” Bromide has no red O’s. His whole icy family lives on −1.'],
 ['I','Iodide','eye','Eye spy iodide','Search the lighthouse with a magnifier. One enormous eye stares back. Say “eye” to hear I, one floor down.'],
 ['H','Hydride','rocket','Hydrogen takes a dive','The rocket H dives off an upside-down launch pad. A hydrogen atom gains an electron to become hydride on −1.'],
 ['OH','Hydroxide','hHat','Oh! My hat!','A fan blows a white H hat onto a floating O ring. Shout “OH!” in that order. The pair dives one floor together.'],
 ['NO₂','Nitrite','knight','Knight light, two in sight','The knight turns on two lamps. Hear “knight light” for nitrite. One N and two red O lights, one floor down.'],
 ['NO₃','Nitrate','knight','The knight ate three','The castle knight ate three O doughnuts. Say “knight ate” fast for nitrate. Same −1 floor as nitrite, one extra O.'],
 ['ClO','Hypochlorite','clown','Hippo starts the show','A hippo surfs into the circus with one O for the Cl clown. Hear “hypo” in hippo. Hypochlorite starts the ladder on −1.'],
 ['ClO₂','Chlorite','clown','Clown lights, left and right','The Cl clown switches on two streetlights. Hear “light” at the end of chlorite. Two O lights on −1.'],
 ['ClO₃','Chlorate','clown','The clown ate three','Cl starts clown. The Cl clown visits the striped bakery and ate three O doughnuts. Say “ate” for chlorate.'],
 ['ClO₄','Perchlorate','clown','Purr-fect four','A cat purrs along with the Cl clown. That purr adds “per” to chlorate. Four O’s instead of three, still −1.'],
 ['HCO₃','Hydrogen carbonate','car','Bicarb’s hat rack','The bouncing carbonate car wears an H hat on its roof. Three O wheels stay on. One H⁺ lifts carbonate to −1. Also called bicarbonate.'],
 ['HSO₄','Hydrogen sulfate','surfer','One hat, four waves','A surfer saves an H hat from a wave. His fork still points to sulfate’s four O’s. One H⁺ lifts sulfate to −1. Also called bisulfate.'],
 ['H₂PO₄','Dihydrogen phosphate','pea','Two hats lift a ship','Two H hats hoist the pirate pea two floors from −3. Di means two. Count P and four O rings on the same ship.'],
 ['C₂H₃O₂','Acetate','ace','The ace ate a sandwich','Two ace cards order a sandwich at the bakery. Count two C’s, three H hats and two O’s. Acetate can also be written CH₃COO⁻.'],
 ['MnO₄','Permanganate','mango','Purr, purple mango','A cat purrs “per” at a purple mango in the cauldron. Take M and n from mango. Permanganate keeps four O’s on −1.']
]);
add(-2,[
 ['O','Oxide','ox','The ox hides','An ox hides in the kelp behind one red O. Say “ox hides” fast for oxide. Two horns for 2−.'],
 ['O₂','Peroxide','cat','A purring pair','A cat purrs a duet in the kelp. Purr-oxide has a pair of O’s. The same 2− as oxide belongs to the pair.'],
 ['S','Sulfide','snake','An S on the slopes','Sulfur’s S snake slides down a snowy slope to sulfide. Two floors down, with no oxygen rings.'],
 ['SO₃','Sulfite','surfer','Surf light, three in sight','Between the lamps, a surfer balances three O lights. “Surf light” cues sulfite. His S stays on −2.'],
 ['SO₄','Sulfate','surfer','The surfer ate four','The S surfer brings a big fork. He ate four O doughnuts. Sulfate keeps the same 2− as sulfite with one extra O.'],
 ['CO₃','Carbonate','car','A car on three O’s','The car bounces past cacti on three red O wheels. Hear “car” in carbonate. Write C and three O’s, two floors down.'],
 ['C₂O₄','Oxalate','ox','The ox ate four','At the bakery, an ox packs two C-shaped horns and eats four O doughnuts. Hear “ox” and “ate” in oxalate.'],
 ['CrO₄','Chromate','crow','A chrome crow ate four','A shiny crow comes out of the pines with a fork. Cr starts crow. The crow ate four O’s for chromate on −2.'],
 ['Cr₂O₇','Dichromate','crow','Two crows share seven','Di means two chrome crows. They split seven O’s over a bowl. Three each and one to fight over. Both stay on −2.']
]);
add(-3,[
 ['N','Nitride','knight','The night ride','The knight rides a moon past a planet, three floors down. Say “night ride” for nitride. N alone, no red rings.'],
 ['P','Phosphide','pea','The pea hides','Tentacles grab for a pirate pea hiding in a pot. Phosphide has P alone. Find the same pea with four rings at phosphate.'],
 ['PO₄','Phosphate','pea','Pirate Pete ate four','The pirate pea ate four O doughnuts aboard his ship on −3. The pea gives P. No H hats have lifted him yet.']
]);
add(-4,[
 ['[Fe(CN)₆]','Ferrocyanide','wheel','The ferrous wheel','Look in the vault for the blue iron Fe hub and six cyan cabins marked CN. The 6 repeats everything in parentheses. Ferrocyanide rides on −4.']
]);

// Extension circuit
add(1,[
 ['Rb','Rubidium','rabbit','Ruby the bunny','Ruby bounces between the mushrooms. Spot her ruby nose. R for Ruby and b for bunny give Rb. One hop up.'],
 ['Cs','Cesium','seal','The seal sees seas','The seal sees the sea from a surfboard. Hear “seas” at the start of cesium. Say C and add the s in seal. Cs surfs on +1.'],
 ['H₃O','Hydronium','hydrant','The hydrant’s hat trick','A fountain shoots three H hats above the hydrant’s O ring. Three hydrogens, one oxygen, one plus for hydronium.'],
 ['Au','Gold(I)','owl','One golden “Ow!”','The owl flies from the treasure chest up one floor. Now the crown is on his head. Hear “ow” for Au. One crown, 1+.']
]);
add(2,[
 ['Be','Beryllium','bee','A bee with berries','A bee buzzes out of a honeycomb with two stolen berries. Bee and berry begin Be. Two berries lift beryllium to 2+.'],
 ['Cd','Cadmium','cat','Cat DJ','The cat DJ spins two CDs under the disco ball. Take C from cat and d from disc. Two discs, one Cd ion with charge 2+.'],
 ['Ni','Nickel(II)','ninja','The nickel ninja','A ninja grabs two nickels above a piggy bank. Ninja and nickel start Ni. Two coins give the charge on one nickel(II) ion.'],
 ['Co','Cobalt(II)','cow','Moo times two','A cobalt-blue cow kicks up its hooves in the mountains. Cow and cobalt begin Co. Two cowbells ring out for 2+.'],
 ['Cr','Chromium(II)','crow','Two chrome crows','Two crows call “Cr, Cr!” in the pines. Cr starts crow, and their chrome beaks cue chromium. Two birds for the charge on one ion.'],
 ['Mn','Manganese(II)','mango','Two mangoes tango','Two mangoes tango on the piano. Mango and manganese share the first two consonants M and n. Two dancers give Mn a 2+ charge.'],
 ['Hg₂','Mercury(I)','mercury','Mercury’s twin hugs','Magnets pull two drops into a hug. Take the u out of hug for Hg. Each mercury is +1. Together they make Hg₂²⁺ on +2.'],
 ['Hg','Mercury(II)','mercury','One big hug','One giant drop hugs itself between the magnets. Hug loses u to give Hg. One mercury carries both plus charges by itself.']
]);
add(3,[
 ['Bi','Bismuth(III)','bike','Bi takes the high road','A bicycle grows a third wheel and rolls across a snowy pass. Bi starts bicycle and bismuth. Three wheels for 3+.'],
 ['Co','Cobalt(III)','cow','A cowbell trio','The cobalt-blue cow kicks to a three-beat rhythm. Co starts cow. Three bells give one cobalt ion a 3+ charge.'],
 ['Cr','Chromium(III)','crow','Three chrome crows','Three crows spring out of the pines with chrome beaks. Cr begins crow. Count three for the charge, then write Cr just once.'],
 ['Mn','Manganese(III)','mango','Mango trio','A third mango joins the tango. Take M and n from mango, then count the dancers for the charge on one manganese ion.'],
 ['Au','Gold(III)','owl','The owl’s crown collection','The owl cries “Ow!” as three gold crowns land at the castle. Ow reminds you of Au. Three crowns give one ion 3+.']
]);
add(4,[
 ['Mn','Manganese(IV)','mango','Four on the dance floor','Four mangoes dance a square dance on the roof. Take M and n from mango. Four dancers, one Mn ion with charge 4+.']
]);
add(-1,[
 ['BrO','Hypobromite','bear','Hippo meets Brrr','A hippo brings the shivering Br bear one O on a wave. Hear “hypo” in hippo. Hypobromite starts the ladder at one oxygen.'],
 ['BrO₂','Bromite','bear','Brrr, turn on the lights!','The Br bear warms up between two lamps. The end of bromite rhymes with light. Two red O lights on −1.'],
 ['BrO₃','Bromate','bear','The bear ate three','The chilly Br bear ate three O doughnuts under the bakery awning. Bromate has one more oxygen than bromite and the same charge.'],
 ['BrO₄','Perbromate','bear','Purring at the bear','A cat purrs “per” as the Br bear catches four O’s in the snow. Perbromate and the rest of the bear’s ladder stay on −1.'],
 ['IO₃','Iodate','eye','Eye ate three','A giant eye orders at the bakery. Say “eye ate” for iodate. I for eye, three red O’s and one minus for the group.'],
 ['IO₄','Periodate','eye','Purr in my eye','A cat purrs “per” beside the lighthouse eye. This periodate ion has four red O rings, one more than iodate.'],
 ['CN','Cyanide','cyan','Cyan nap','A cyan cat naps through the alarm. C for cyan, N for nap. No red ring, just CN asleep one floor down.'],
 ['OCN','Cyanate','cyan','Oh, cyan nap!','An O rolls into the cyan cat’s nap. Say “O, cyan, nap” for OCN. Cyanate has an oxygen that cyanide lacks.'],
 ['SCN','Thiocyanate','cyan','Tie on a scarf','The fan starts. “Tie-oh!” Tie a Scarf on the Cyan cat’s Nap. In thiocyanate, S replaces the O in OCN to give SCN.'],
 ['N₃','Azide','knight','A side of knights','Order “a side” of three night knights at Supper Reef. Azide sounds like a side. Each knight gives one N. The trio shares one minus.'],
 ['HSO₃','Hydrogen sulfite','surfer','Hat in the surf light','The S surfer catches one H hat between the lamps. Three O’s for sulfite. One H⁺ lifts sulfite to −1. Also called bisulfite.'],
 ['HS','Hydrogen sulfide','snake','Hat on a snake','A hat lands on the sliding snake. Hat, snake. H, S. One H⁺ lifts sulfide from −2 to −1. Also called hydrosulfide.']
]);
add(-2,[
 ['HPO₄','Hydrogen phosphate','pea','One hat lifts a ship','One H hat lifts the phosphate pirate from −3 to −2. The pea and four red O’s stay together on the striped ship.'],
 ['S₂O₃','Thiosulfate','surfer','Tie two surfers together','Hear “tie” in thio. Replace one of sulfate’s O’s with another S surfer. Tie the surfers together. Two S’s, three O’s, still 2−.'],
 ['Se','Selenide','seal','The seal slides','A seal slides down a snowy mountain into selenide. Both begin Se. Two flippers push down for 2−.'],
 ['SiO₃','Metasilicate','snake','The silly eye met three','The S snake and an eye met three O’s on the chip. “S, eye” gives Si. This metasilicate formula has three oxygens.'],
 ['MnO₄','Manganate','mango','The green mango ate four','A green mango bounces out of a cauldron. M and n for mango. Four red O’s, floor −2. Find the purple purring version upstairs.']
]);
add(-3,[
 ['AsO₃','Arsenite','astronaut','Astronaut by night','An astronaut drifts among stars past three red O’s. As starts astronaut. Hear “night” at the end of arsenite. Three floors down.'],
 ['AsO₄','Arsenate','astronaut','The astronaut ate four','An astronaut takes a fork into orbit and ate four O doughnuts. As starts astronaut. Arsenate stays on −3 with one more O than arsenite.'],
 ['C₆H₅O₇','Citrate','citrus','Citrus salad','Six Citrus slices spin over a salad bowl. Count five H hats underneath and seven O rings above. Chant “C six, H five, O seven.”'],
 ['[Fe(CN)₆]','Ferricyanide','wheel','The ferric Ferris wheel','Fireworks light up the orange iron hub. Six cyan CN cabins ride on −3 for ferricyanide. The blue ferro wheel is one floor lower.']
]);
add(-4,[
 ['P₂O₇','Pyrophosphate','pea','Pirate fireworks','Pyro means fire. Two pirate peas launch seven red O fireworks from the ship. Two P’s, seven O’s, four floors down.']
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

// Beat groups distinguish a subscript from a charge. The six CN cabins
// each represent a whole group in brackets, never six iron atoms.
export function countAlong(s){
  const groups=[];
  if(s.base==='[Fe(CN)₆]')groups.push(['Fe',1],['CN',6]);
  else for(const symbol of s.atoms){
    if(groups.at(-1)?.[0]===symbol)groups.at(-1)[1]++;
    else groups.push([symbol,1]);
  }
  const beats=[{label:s.cue,duration:1.25}];
  for(const [symbol,total] of groups){
    for(let i=1;i<=total;i++)beats.push({
      symbol,index:i,total,
      label:symbol+'   ·   '+i+' of '+total,
      duration:(total>4?.39:.56)+(i===total?.39:0)
    });
  }
  if(!s.q)beats.push({label:'Neutral atom   ·   0',duration:.93});
  for(let i=1;i<=Math.abs(s.q);i++)beats.push({
    label:'Charge   ·   '+(s.q<0?'−':'+').repeat(i),
    pitch:392*2**(Math.sign(s.q)*i/6),duration:.54
  });
  beats.push({label:s.name+'   ·   '+s.formula,duration:2});
  return beats;
}
