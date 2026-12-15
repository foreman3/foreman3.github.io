// Notebook IDs are permanent. Only this itinerary controls physical order.
// A new section starts a fresh row. The larger gaps are occupied by islands.
const routes={
  4:[
    ['Solar Observatory','sun',[28,29,77],'Tin and lead share the front row. The mangoes dance beyond the four solar rings.']
  ],
  3:[
    ['Bell Temple','bells',[26,72,74,75,27,73,76],'Beyond the bells, crows face mangoes and feet face cowbells, just like the Ironworks. Gold waits at the end.']
  ],
  2:[
    ['Waterwheel Falls','falls',[64,18,17,19,20],'Find the five alkaline earth metals around the twin waterwheels.'],
    ['Ironworks','forge',[68,69,22,67,66,23],'Crows face mangoes, feet face cowbells, and nickels face copper pots.'],
    ['Quicksilver Pool','silver',[21,65,70,71],'Past the silver drops, zinc and cadmium lead to the two forms of mercury.'],
    ['Freight Lift','lift',[24,25],'Tin cans ride on the left and lead-heavy jars on the right, just like the rooftop pair.']
  ],
  1:[
    ['Canopy Gardens','balloon',[10,11,12,60,61],'Follow five alkali metals from the singing soda to the surfing seal.'],
    ['Silver Quay','treasure',[14,15,63],'Look for silver, copper and gold around the treasure chest.'],
    ['Fountain Court','fountain',[13,62,16],'Find the lone H, then the hydrant and the moon carrying hydrogen hats.']
  ],
  0:[
    ['Salt Tree Court','tree',[0,1,2,3,4,5],'Trace single letters from the rocket H and life ring O to the snake S and pirate P.'],
    ['Light Garden','light',[6,7,8,9],'The balloons and neon sign begin the two-letter symbols. Finish with the chip and the gold owl.']
  ],
  '-1':[
    ['Halide Reef','shark',[30,31,32,33],'Meet the clown, flamingo, bear and eye before any oxygen rings appear.'],
    ['Hat Stand','hat',[34,35,89],'Follow hydrogen from an upside-down H to the hats on oxygen and sulfur.'],
    ['Midnight Keep','castle',[36,37,87],'A pair of lights faces a triangle of rings. Find the knights with no rings behind them.'],
    ['Twin Ladders','ladders',[38,78,39,79,40,80,41,81],'Keep the clown on your left and the bear on your right. Both sides go from one ring to a pair, a triangle and a square.'],
    ['Lookout Point','beacon',[82,83,46],'The two eyes watch the lighthouse. A purring cat follows the square from the eye to the mango.'],
    ['Hat Harbour','ship',[42,43,88,44],'Triangle sails to the left, square sails to the right. The pirate alone has two H hats.'],
    ['Catnap Cove','moon',[45,84,85,86],'Pass the acetate cards and the sleeping cyan cat. Look for the ring and the scarf beyond them.']
  ],
  '-2':[
    ['Whale Sanctuary','whales',[47,48,49,92],'The ox and the cat guard the entrance. The S snake and Se seal slide together beyond them.'],
    ['Carbon Crossing','carbon',[52,53,54,55],'Car and ox first. Watch for the change from one chrome crow to two across the next row.'],
    ['Surf Break','wave',[50,51,91],'A triangular sail faces a square sail. Beyond them, a rope ties two surfers together.'],
    ['Signal Flags','flags',[93,90,94],'The snake and eye fly a triangle. The pirate and the mango each take a square.']
  ],
  '-3':[
    ['Amethyst Grotto','shards',[56,57,95,96],'The lone knight and pea lead to two astronauts. Find the triangular and square constellations.'],
    ['Festival Wheel','wheel',[58,97,98],'A pea in a square, a citrus calendar and a wheel with six cabins.']
  ],
  '-4':[
    ['Sunken Vault','vault',[59,99],'The wheel has a cabin at each corner of a hexagon. The pirates light up a whole week.']
  ]
};

export function layOut(floors,stops){
  for(const floor of floors){
    let z=-5.5;
    const ordered=[];
    floor.sections=routes[floor.q].map(([name,type,ids,clue],j)=>{
      const section={name,type,clue,first:ordered.length,ids};
      if(j){
        // A full turning space between groups keeps the landmark out of
        // both displays and out of the visitor's close-up camera.
        section.z=z-8;
        section.x=j%2?.89:-.89;
        z-=16;
      }
      for(const [k,id] of ids.entries()){
        if(k>0&&k%2===0)z-=!j&&k===2?13:8;
        const s=stops[id];
        if(!s||s.q!==floor.q||ordered.includes(s))throw Error('Invalid stop at '+name);
        const side=k%2?1:-1;
        Object.assign(s,{index:ordered.length,section,x:side*3.55,z});
        ordered.push(s);
      }
      return section;
    });
    if(ordered.length!==floor.stops.length)throw Error('Incomplete floor '+floor.name);
    floor.stops=ordered;
    floor.end=Math.min(-19,z-6);
    floor.islands=[];
    if(![-1,-2].includes(floor.q)){
      floor.islands.push({x:0,z:-11.5,r:2.46,bend:3.65});
    }
    for(const a of floor.sections.slice(1)){
      floor.islands.push({x:a.x,z:a.z,r:2.08,bend:-Math.sign(a.x)*2.28});
    }
  }
}

// Both the brass inlay and the guided walk follow this centre line.
// The flat part of the cosine keeps the route clear of each circular basin.
export function pathX(floor,z){
  for(const c of floor.islands){
    const d=Math.abs(z-c.z);
    if(d<4.25)return c.bend*(.5+.5*Math.cos(Math.PI*Math.max(0,d-1.04)/3.21));
  }
  return 0;
}

export function viewpoint(s){
  const x=s.x*.25,z=s.z+3.94;
  return {x,z,yaw:Math.atan2(s.x-x,z-s.z),pitch:.104};
}

export function guidePath(floor,from,s){
  const route=[],to=viewpoint(s);
  if(from.z-to.z>5){
    // Walk down the open aisle, crossing from one side only after the last
    // display has passed. Either end of the path may be a half-empty row.
    for(let z=from.z-.72;z>to.z+.12;z-=.49){
      route.push({x:pathX(floor,z),z});
    }
  }
  route.push(to);
  return route;
}
