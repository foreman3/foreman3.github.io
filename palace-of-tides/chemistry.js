import {layOut} from './route.js';
// One permanent location per entry. Subscripts belong to the formula and
// the level supplies the net charge. See ART.md for the reference tables.
export const floors = [
  [4,'Solar Observatory','cloud','Four gilded rings turn above the clouds.'],
  [3,'Temple of Bells','lake','Three bells hang over the mountain pass.'],
  [2,'Waterwheel Falls','jungle','Twin wheels turn in the mist.'],
  [1,'Canopy Gardens','jungle','One golden balloon floats over the palms.'],
  [0,'Salt Tree Court','lake','Learn the symbols of neutral atoms at lake level.'],
  [-1,'Coral Passage','reef','Follow the shark to Midnight Keep and the Twin Ladders.'],
  [-2,'Whale Sanctuary','deep','Two humpbacks swim above the path to Surf Break.'],
  [-3,'Amethyst Grotto','cave','Three violet crystal spires light the cavern.'],
  [-4,'The Sunken Vault','deep','Four golden locks guard two treasures.']
].map(([q,name,sky,cue])=>({q,name,sky,cue,stops:[]}));
export const level=q=>floors[4-q];
export const sign=q=>q>0?'+'+q:q<0?'−'+(-q):'0';
export const charge=q=>q?(Math.abs(q)===1?'':'⁰¹²³⁴'[Math.abs(q)])+(q>0?'⁺':'⁻'):'';

// Keep IDs stable for saved visits. Set the walking order in route.js.
export const stops=[];
function add(q,rows){
  const f=level(q);
  for(const [base,name,model,cue,hint] of rows){
    const entry={q,id:stops.length,name,base,model,cue,hint,formula:base+charge(q),index:f.stops.length};
    f.stops.push(entry);stops.push(entry);
  }
}
add(0,[
 ['H','Hydrogen','rocket','H on the ground','Trace up one rocket, across the bar and down the other. Together they draw an H. At the lake, hydrogen is neutral.'],
 ['O','Oxygen','ring','Overboard! Throw an O!','The life ring draws O for oxygen. This is one neutral atom. Oxygen gas would be O₂.'],
 ['C','Carbon','pencil','Carbon copies a C','Graphite is carbon. Follow the pencil around its curve and stop before it closes. That leaves C.'],
 ['N','Nitrogen','knight','Knight on night duty','The knight works at night. Hear “night” and take the N for nitrogen. At lake level he has no charge.'],
 ['S','Sulfur','snake','Sssssulfur','Hiss as you trace the yellow snake from head to tail. Sulfur starts with that sound and takes the same shape, S.'],
 ['P','Phosphorus','pea','A pirate pea','The pirate stole the phosphorus. Say “pea” to hear his one-letter name, P.'],
 ['He','Helium','balloons','Hee-hee, helium!','The helium balloons giggle as they float. Start writing their laugh, He. A capital H and a little e.'],
 ['Ne','Neon','neon','Knee on, knee off!','Lift your knee to switch the light on. Say “knee on” quickly to hear neon. Its first two letters give Ne.'],
 ['Si','Silicon','snake','S, eye','An S-shaped snake borrows an eye. Say “S, eye” for silicon. Write Si with a little i.'],
 ['Au','Gold','owl','Ow! My gold!','The owl sits on a sharp gold crown. “Ow!” reminds you of Au, from aurum. The crown is underneath him at lake level.']
]);
add(1,[
 ['Na','Sodium','soda','Soda sings “Na!”','A soda can sings a solo. Soda cues sodium, and the note it sings is “Na!” One step up gives Na⁺.'],
 ['K','Potassium','banana','Kick the K','A potassium-rich banana kicks out the bottom leg of a K. Remember the kick for K and the single step up for +1.'],
 ['Li','Lithium','lion','Li the lithium lion','Lion and lithium both start Li. Find the single plus on the battery the lion is carrying.'],
 ['H','Hydrogen ion','rocket','H blasts off','The same H you saw at the lake has fired its rockets. Lose one electron and hydrogen goes up one floor to H⁺.'],
 ['Ag','Silver','goose','A Goose lays silver','Take A and the g in goose to spell Ag. The goose lays one silver egg in the treasure section, one floor up.'],
 ['Cu','Copper(I)','pot','Peekaboo, I see you!','An eye peeks out of one copper pot. Say “see you” to spell C, u. One pot for copper(I).'],
 ['NH₄','Ammonium','moon','A moon in a four-poster bed','“A-moan-ium!” moans the moon at night. Take N from night. Hang an H hat on every corner of the square bed. NH₄ travels up one floor together.']
]);
add(2,[
 ['Ca','Calcium','cat','Cal the bone thief','Cal the cat grips a bone by its two ends. Cat and calcium both start Ca. The two ends remind you of 2+.'],
 ['Mg','Magnesium','magician','Magic without the a','The magician makes the a in magic vanish. The first two letters left are Mg. A pair of sparks marks 2+.'],
 ['Sr','Strontium','berry','Strong and red','A strawberry lifts a barbell. “Strong” sounds like the start of strontium. Strong and red give Sr. A weight at either end gives 2+.'],
 ['Ba','Barium','sheep','Baa, baa, barium!','Drum two beats as you say “baa, baa.” Write the sound Ba once. Let the two beats give the charge.'],
 ['Zn','Zinc','sleeper','Zinc sinks into a nap','Zinc sinks into a nap on a double pillow. Take Z from the snore and n from nap. The pillows are a pair on +2.'],
 ['Fe','Iron(II)','anvil','Fee-fi-fo, two feet below','A giant stomps on iron anvils. Feet starts Fe. A normal pair of feet on the +2 floor means iron(II).'],
 ['Cu','Copper(II)','pot','See you, too!','One copper pot says “see you.” Its partner answers “see you, too!” Hear Cu, then two plus.'],
 ['Sn','Tin(II)','snail','Tin snail with saddlebags','Sn starts snail. The snail carries a tin can on either side like saddlebags. One pair for tin(II).'],
 ['Pb','Lead(II)','jar','A lead-heavy lunch','Imagine lifting a Peanut butter jar in each hand. P and b give Pb. A pair of jars heavy as lead puts you on +2.']
]);
add(3,[
 ['Al','Aluminum','gator','Al’s triangle teeth','Al the alligator has shiny aluminum teeth. Start Al with a capital A and a little L. Triangle teeth, three corners, 3+.'],
 ['Fe','Iron(III)','anvil','Fee-fi-fo, a tripod below!','The iron giant upstairs needs a tripod of feet. Fe starts feet. A triangle of footprints gives iron(III) its 3+.']
]);
add(4,[
 ['Sn','Tin(IV)','snail','Snail with a square shell','Sn starts snail. Tin cans have replaced his shell. Picture the square pack on his back. Its corners cue tin(IV).'],
 ['Pb','Lead(IV)','jar','Peanut butter by the crate','The rooftop lift delivers a square crate of Peanut butter. P and b give Pb for lead. One jar in each corner gives 4+.']
]);
add(-1,[
 ['Cl','Chloride','clown','Clown ride, chloride','Say “clown ride” quickly. Clown starts Cl. This chloride clown rides alone, before any red O’s join him.'],
 ['F','Fluoride','flamingo','Flo on one foot','Flamingo, foot, fluoride. Keep a single F for the one foot Flo balances on, one floor down.'],
 ['Br','Bromide','bear','Brrr! A bear!','The bear shivers “brrr!” Take Br from that sound. This is bromide, before the bear picks up any red O’s.'],
 ['I','Iodide','eye','Eye spy iodide','Say “eye” for I. Iodide is a single eye on −1. Look for the same eye with oxygen rings at the lighthouse.'],
 ['H','Hydride','rocket','H takes a dive','The rocket H turns upside down. Hydrogen has gained an electron and dived to −1. This is hydride.'],
 ['OH','Hydroxide','hHat','Oh! My hat!','The O ring catches a white H hat. Shout “OH!” in that order. The pair dives one floor together.'],
 ['NO₂','Nitrite','knight','Knight lights','The knight at the castle turns on a pair of night lights. Hear “knight light” for nitrite. N and a pair of O’s, one floor down.'],
 ['NO₃','Nitrate','knight','The knight ate a pizza slice','Picture the knight eating a triangular slice. “Knight ate” sounds like nitrate. N in the middle, an O at every tip. Same −1 as nitrite.'],
 ['ClO','Hypochlorite','clown','Hippo with a hoop','Hear “hypo” in hippo. On the first rung of the clown’s ladder, the hippo gives Cl a single O hoop. Hypochlorite stays on −1.'],
 ['ClO₂','Chlorite','clown','Clown headlights','The Cl clown’s car needs a pair of headlights. Hear “light” at the end of chlorite. The two red lamps are O’s.'],
 ['ClO₃','Chlorate','clown','The clown ate a slice','The Cl clown ate a triangular slice, one O at each tip. “Ate” gives chlorate. The bear opposite has the very same shape.'],
 ['ClO₄','Perchlorate','clown','A cat in the clown’s window','A cat purrs “per” at the Cl clown through a square window. Perchlorate has an O at each corner, one more than chlorate.'],
 ['HCO₃','Hydrogen carbonate','car','The car’s triangular road sign','A carbonate car drives into a triangular sign, an O at every corner. Put an H hat on the roof to lift carbonate to −1. Also called bicarbonate.'],
 ['HSO₄','Hydrogen sulfate','surfer','H hat on the square sail','The S surfer has the square sail of sulfate. One O per corner. The H hat lifts the whole group to −1. Also called bisulfate.'],
 ['H₂PO₄','Dihydrogen phosphate','pea','Two hats steer the pirate','The pirate pea’s square flag has an O at each corner. A pair of H hats lifts phosphate twice, from −3 to −1. Di means two.'],
 ['C₂H₃O₂','Acetate','ace','A sandwich of aces','The two C cards and two O rings make matching pairs. The filling is a trio of H hats, like the three points on a crown. Remember pair, trio, pair.'],
 ['MnO₄','Permanganate','mango','Purr, purple mango','A cat purrs “per” at a purple mango in a square window. Take M and n from mango and one O per corner. Permanganate lives on −1.']
]);
add(-2,[
 ['O','Oxide','ox','The ox hides','Say “ox hides” quickly for oxide. One red O hides the ox. Two horns remind you of 2−.'],
 ['O₂','Peroxide','cat','A purring pair','Purr-oxide! Give the cat a pair of red O ears. The 2− charge belongs to the pair, the same charge as oxide.'],
 ['S','Sulfide','snake','S on a slide','The S snake slides down to sulfide beside the seal. Just S on −2. Its board carries no red oxygen rings.'],
 ['SO₃','Sulfite','surfer','Surf light, triangular sail','The S surfer travels light with a triangular sail. “Surf light” cues sulfite. Put an O on each tip. Stay on −2.'],
 ['SO₄','Sulfate','surfer','The surfer ate a square meal','Say “surf ate” for sulfate. A square meal earns the S surfer a square sail. One O per corner, still on −2.'],
 ['CO₃','Carbonate','car','A car at a yield sign','Hear “car” in carbonate. C for the car, an O at every tip of the triangular traffic sign. It parks two floors down.'],
 ['C₂O₄','Oxalate','ox','The ox in a square pen','Hear “ox” in oxalate. The ox has a pair of C-shaped horns and an O on each corner of the square pen. The whole pen is on −2.'],
 ['CrO₄','Chromate','crow','A crow in a square cage','Crow starts Cr. The chrome crow lives in a square cage with an O on each corner. Chromate is two floors down.'],
 ['Cr₂O₇','Dichromate','crow','Two crows share a week','Di means two chrome crows. They take turns guarding a week’s worth of O’s, one per day. That gives Cr₂O₇ on −2.']
]);
add(-3,[
 ['N','Nitride','knight','The night ride','The knight rides a moon down three floors. Say “night ride” for nitride. Write one N with no oxygen rings.'],
 ['P','Phosphide','pea','The pea hides','The pirate pea hides in a pot. Say “pea hides” for phosphide. P alone on −3. His square flag is farther down the path.'],
 ['PO₄','Phosphate','pea','The pirate’s square flag','A pirate pea hoists a square flag. Say “pea” for P. An O at each corner gives phosphate. No H hats yet, so he stays on −3.']
]);
add(-4,[
 ['[Fe(CN)₆]','Ferrocyanide','wheel','The ferrous wheel','The blue iron hub gives Fe. Think of a hexagon on a Ferris wheel, one cyan CN cabin per corner. The 6 repeats the whole CN group on floor −4.']
]);

// Extension circuit
add(1,[
 ['Rb','Rubidium','rabbit','Ruby the bunny','Follow the bouncing ruby nose. R from Ruby and b from bunny give Rb for rubidium. One hop up.'],
 ['Cs','Cesium','seal','The seal sees seas','A seal sees the sea on a surfboard. Hear “seas” at the start of cesium. Say C and add the s of seal. One wave up.'],
 ['H₃O','Hydronium','hydrant','A hydrant’s hat trick','A hat trick means three. Hang the H hats on the hydrant above a single O nozzle. Hydronium has one plus for the whole group.'],
 ['Au','Gold(I)','owl','Ow! The crown is on!','The gold owl has moved the crown from underneath to his head. Hear “ow” for Au. One crown up gives gold(I).']
]);
add(2,[
 ['Be','Beryllium','bee','A bee with berries','Bee and berry both start Be. A berry under each wing gives beryllium a matched pair for 2+.'],
 ['Cd','Cadmium','cat','Cat DJ','A cat DJ spins a CD under each paw. Take C from cat and d from disc for cadmium. Twin turntables, 2+.'],
 ['Ni','Nickel(II)','ninja','The nickel ninja','A ninja catches a nickel in each hand. Ninja and nickel start Ni. A pair of coins gives nickel(II) its charge.'],
 ['Co','Cobalt(II)','cow','Moo times two','A cobalt-blue cow rings a bell for each horn. Co starts cow and cobalt. A pair of bells cues 2+.'],
 ['Cr','Chromium(II)','crow','Two chrome crows','A pair of chrome crows call “Cr, Cr!” Cr starts crow. The pair gives the charge on one chromium ion.'],
 ['Mn','Manganese(II)','mango','It takes two to tango','Two mangoes tango. Mango and manganese share the first two consonants M and n. A dancing pair for 2+.'],
 ['Hg₂','Mercury(I)','mercury','Mercury’s twin hugs','The silver twins hug. Remove u from hug for Hg. Each mercury is +1. Together they make Hg₂²⁺ on floor +2.'],
 ['Hg','Mercury(II)','mercury','A hug for one','One silver drop hugs itself. Take u out of hug to get Hg. This mercury carries both plus charges by itself.']
]);
add(3,[
 ['Bi','Bismuth(III)','bike','The bismuth bicycle','Bi starts bicycle and bismuth. A spare wheel lands above the usual pair, forming a triangle. Three wheels give 3+.'],
 ['Co','Cobalt(III)','cow','A cowbell chord','The cobalt cow plays a triad, a chord of three notes. Co from cow. Each bell plays one note of the 3+ chord.'],
 ['Cr','Chromium(III)','crow','A triangular flock','The chrome crows fly in a triangle. Take Cr from crow and the charge from the corners. Write Cr just once.'],
 ['Mn','Manganese(III)','mango','Mango trio','The mango tango adds a partner upstairs. Take M and n from mango. The dancers form a triangle for manganese(III).'],
 ['Au','Gold(III)','owl','A gold medal podium','The gold owl wins a crown for each place on a medal podium. First, second, third. Hear “ow” for Au and give this owl 3+.']
]);
add(4,[
 ['Mn','Manganese(IV)','mango','Mango square dance','The rooftop mangoes square dance. Take M and n from mango. Picture a dancer at each corner to remember manganese(IV).']
]);
add(-1,[
 ['BrO','Hypobromite','bear','Hippo lends a hoop','The hippo gives the chilly Br bear one hoop. Hear “hypo” in hippo. Hypobromite starts the bear’s ladder opposite the clown.'],
 ['BrO₂','Bromite','bear','Brrr, turn on the lights!','A pair of red lamps warms the Br bear. Hear “light” at the end of bromite. Twin O lights, one floor down.'],
 ['BrO₃','Bromate','bear','The bear ate a slice','The Br bear ate a triangular slice just like the clown across the path. An O at each tip gives bromate on −1.'],
 ['BrO₄','Perbromate','bear','A cat at the bear’s window','The cat purrs “per” through the bear’s square window. Br in the middle and O at each corner give perbromate.'],
 ['IO₃','Iodate','eye','Eye ate a slice','“Eye ate” sounds like iodate. Picture the eye in a triangular slice. I in the middle and an O at each tip, on −1.'],
 ['IO₄','Periodate','eye','Eye spy a purring cat','The cat purrs “per” as the eye looks through a square window. I for eye and one O per corner give this periodate ion.'],
 ['CN','Cyanide','cyan','Cyan nap','A cyan cat naps. Take C for cyan and N for nap. Cyanide is CN curled up one floor down.'],
 ['OCN','Cyanate','cyan','Oh, cyan nap!','An O rolls into the cyan cat’s nap. Say “O, cyan, nap” for OCN. Cyanate has an oxygen that cyanide lacks.'],
 ['SCN','Thiocyanate','cyan','Tie on a scarf','“Tie-oh!” Tie a Scarf on the Cyan cat’s Nap. In thiocyanate, S replaces the O in OCN to give SCN.'],
 ['N₃','Azide','knight','A side of knights','Order “a side” of knights. Azide sounds like a side. Picture a triangular formation with a night knight at each tip. Three N’s share one minus.'],
 ['HSO₃','Hydrogen sulfite','surfer','H hat on the triangle','The S surfer keeps the triangular sail of sulfite, an O at every tip. One H hat lifts him to −1. Also called bisulfite.'],
 ['HS','Hydrogen sulfide','snake','Hat on a snake','A white H hat lands on the S snake. Hat, snake. H, S. One H⁺ lifts sulfide from −2 to −1. Also called hydrosulfide.']
]);
add(-2,[
 ['HPO₄','Hydrogen phosphate','pea','One hat steers the pirate','One H hat lifts phosphate a floor from −3 to −2. The pirate pea keeps the same square flag with an O at each corner.'],
 ['S₂O₃','Thiosulfate','surfer','Tie two surfers together','Hear “tie” in thio. Swap one O of sulfate for another S surfer. Tie the two surfers together under a triangular sail with an O at each tip.'],
 ['Se','Selenide','seal','The seal slides','The seal slides into selenide. Both begin Se. A pair of flippers pushes down for 2−.'],
 ['SiO₃','Metasilicate','snake','The silly eye met a triangle','Say “S, eye” for the snake and eye in Si. They met a triangle with an O at each tip. That gives metasilicate on −2.'],
 ['MnO₄','Manganate','mango','The green mango’s window','A green mango fills a square window. Take M and n from mango, then an O per corner. Manganate stays on −2. The purring version lives upstairs.']
]);
add(-3,[
 ['AsO₃','Arsenite','astronaut','Astronaut by night','The astronaut lights a triangular constellation at night. As starts astronaut. Hear “night” in arsenite and put one O at each tip.'],
 ['AsO₄','Arsenate','astronaut','The astronaut ate a square meal','An astronaut ate a square meal. As starts astronaut. Picture the O’s on the corners. Arsenate has one more O than arsenite, still on −3.'],
 ['C₆H₅O₇','Citrate','citrus','A citrus calendar','A half-dozen citrus slices for C, an H hat for each weekday and an O for every day of the week. Citrate gives C six, H five, O seven.'],
 ['[Fe(CN)₆]','Ferricyanide','wheel','The ferric Ferris wheel','The fiery orange hub cues ferric iron, Fe. A hexagon gives six cyan CN cabins. Ferricyanide rides on −3, one floor above the blue wheel.']
]);
add(-4,[
 ['P₂O₇','Pyrophosphate','pea','A week of pirate fireworks','Pyro means fire. A pair of pirate peas lights one O firework every night for a week. P for each pea and O for every night on −4.']
]);

layOut(floors,stops);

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
