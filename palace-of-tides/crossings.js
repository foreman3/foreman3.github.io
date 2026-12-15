// Landmarks stand between rows, leaving the centre of the path walkable.
// Each district begins at the given stop index on its own floor.
import * as T from './vendor/three.module.min.js';

export const districts={
  4:[[0,'Solar Pantry'],[2,'Sky Ballroom','disco']],
  3:[[0,'Bell Foundry'],[2,'Alpine Pass','alps'],[6,'Golden Roost','castle']],
  2:[[0,'Magic Falls'],[4,'Clockwork Forge','clock'],[8,'Honey Market','hive'],
     [12,'High Pastures','alps'],[14,'Magnet Club','disco']],
  1:[[0,'Canopy Stage'],[4,'Silver Quay','harbour'],[8,'Crown Bay','castle']],
  0:[[0,'Launch Bay'],[4,'Pirate Cove','ship'],[6,'Festival Pier','carnival']],
  '-1':[[0,'Shark Parade'],[2,'Ice Floe','ice'],[6,'Midnight Keep','castle'],
        [8,'Clown Circus','carnival'],[12,'Hat Harbour','ship'],[16,'Polar Pier','ice'],
        [22,'Catnap Quay','clock'],[26,'Supper Reef','kelp']],
  '-2':[[0,'Whale Arch'],[2,'Surf Break','wave'],[6,'The Crow Café','bakery'],
        [8,'Pirate Straits','ship'],[12,'Green Lagoon','kelp']],
  '-3':[[0,'Moonlit Cove'],[2,'Planet Pier','orbit'],[6,'Sunset Wheel','fair']],
  '-4':[[0,'Treasure Reef']]
};
export function district(s){
  return districts[s.q].findLast(([i])=>i<=s.index)[1];
}

export function crossings({q,f,scene,animations,camera,place,box,object,glow,billboard,spot,brass,obstacles}){
  const sides=[-1,1];
  for(const [i,name,type] of districts[q]){
    if(!type)continue;
    const z=i===2&&q>=0?-14.7:(spot(f.stops[i]).z+spot(f.stops[i-2]).z)/2;
    const entry=place(new T.Group(),0,0,z);
    // Keep the visitor inside the arch, away from its legs and scenery.
    const clearance=type==='fair'||type==='kelp'?1.85:1.43;
    for(const side of sides)obstacles.push({x:side*5.17,z,r:clearance});
    const motions=[];
    const prop=(n,x,y,size,depth=0,rot=0)=>{
      const o=object(n,x,y,depth,size,entry);o.rotation.z=rot;return o;
    };
    function towers(n,size,x=5.13){
      for(const k of sides)prop(n,k*x,0,size);
    }
    // A strip of light and an inlaid brass threshold mark the crossing.
    const accent=({ship:0x1fbdcb,ice:0xb1efff,orbit:0xbe9aff,castle:0x647cdc,carnival:0xe63a6e,
      hive:0xffc440,kelp:0x29b587,clock:0xbb89f7,alps:0x8acdd4,disco:0xf6548e})[type]||0x459aba;
    box(0,.012,0,11.43,.015,.49,accent,entry);
    for(const k of sides)box(0,.016,k*.277,11.43,.016,.064,brass,entry);
    const h=4.94;
    const y=h+.54;
    if(type==='castle'){
      towers('turret',2.125);
      box(0,h+.049,0,10.53,.641,.95,0x6285a4,entry);
      for(let j=-5;j<=5;j++)box(j*.836,y,.034,.393,.417,.912,0xaedbf2,entry);
    }else if(type==='ice'||type==='alps'){
      towers(type==='ice'?'ice':'pine',2.31);
      for(const k of sides){
        prop('mountain',k*7.65,-.51,3.971,-2.441);
        const flake=prop('snow',k*3.263,h+.51,.986);
        motions.push(t=>flake.rotation.z=k*t*.457);
      }
    }else if(type==='carnival'||type==='bakery'){
      if(type==='carnival'){
        for(const k of sides)prop('speaker',k*5.11,1.57,1.741);
        for(const k of sides)prop('marquee',k*4.263,h+.13,1.48);
        for(let a=-4;a<=4;a++){
          const lamp=glow(a*.956,h+.037*a*a,.113,1.196,a%2?0xff268c:0xfbc638,entry);
          motions.push(t=>lamp.material.opacity=.53+.35*Math.sin(t*2.86+a));
        }
      }else{
        for(const k of sides)prop('fork',k*4.895,2.63,3.13);
        prop('donutStand',0,h+.64,1.889);
      }
    }else if(type==='harbour'||type==='ship'||type==='wave'){
      towers(type==='ship'?'tentacle':type==='wave'?'trident':'beacon',type==='ship'?1.668:2.02);
      if(type!=='wave'){
        const ship=prop('ship',0,y+.5,1.754);
        motions.push(t=>{ship.rotation.z=Math.sin(t*1.45)*.105;ship.position.x=.445*Math.sin(t*.82)});
      }
      for(const k of sides){
        const wave=prop('swell',2.663*k,y-.066,1.55,.115);
        motions.push(t=>wave.position.y=y+.136*Math.sin(t*1.423+k));
      }
    }else if(type==='clock'){
      towers('lamp',1.827);
      const clock=prop('clock',0,y+1.152,2.559);
      const hand=prop('pencil',0,y+1.152,1.662,.234);
      motions.push(t=>{clock.rotation.z=.068*Math.sin(5*t);hand.rotation.z=-t*1.351});
    }else if(type==='hive'){
      towers('poppy',2.467);
      for(const k of sides){
        prop('honeycomb',k*3.367,y,1.574);
        const bee=prop('bee',k*2.92,h,.891,1);
        motions.push(t=>{
          bee.position.x=k*(2.842+.99*Math.sin(t));bee.position.y=h+.53*Math.sin(t*2+k);
        });
      }
    }else if(type==='disco'){
      for(const k of sides){
        prop('speaker',k*5.131,1.783,1.966);
        const n=prop('note',k*3.12,h+.036,1.43);
        motions.push(t=>n.position.y=h+.678*Math.abs(Math.sin(2.09*t+k)));
      }
      const globe=prop('mirrorball',0,y+.917,2.106);
      motions.push(t=>globe.rotation.y=1.73*t);
      prop('keyboard',0,h+.138,2.493).rotation.x=.78;
    }else if(type==='orbit'){
      towers('gantry',1.789);
      const saturn=prop('planet',0,y+1.642,2.387);
      const rocket=prop('rocket',0,y,1.176);
      motions.push(t=>{
        saturn.rotation.z=.177*Math.cos(t*.315);
        rocket.position.set(3.62*Math.cos(t),y+1.562+.914*Math.sin(t),2.321*Math.sin(t));
        rocket.rotation.z=t;
      });
    }else if(type==='kelp'){
      for(const k of sides){
        prop('frond',k*5.37,0,2.104);
        const arm=prop('tentacle',k*5.03,0,1.692);
        motions.push(t=>arm.rotation.z=k*(.24+.131*Math.sin(t)));
      }
    }else if(type==='fair'){
      for(const k of sides){
        const o=prop('wheel',k*5.93,3.57,1.792);
        motions.push(t=>o.rotation.z=t*.283*k);
      }
    }
    const plaque=billboard(0,h-.097,1.247,4.373,1.953,(c,w,height)=>{
      c.fillStyle='#0b2a3a';c.lineWidth=6;c.strokeStyle='#edc686';
      c.beginPath();c.roundRect(4,89,w-8,122,57);c.fill();c.stroke();
      c.fillStyle='#fff5d9';c.textAlign='center';c.font='bold 68px Georgia';
      c.fillText(name,w*.5,height*.5+21,w-67);
    },entry);
    box(0,h-.1,0,10.471,.115,.133,brass,entry);
    for(const k of sides){
      box(k*5.198,h/2,0,.114,h,.114,brass,entry);
      glow(k*2.206,h-.09,1.201,.87,accent,entry);
    }
    animations.push(t=>{
      const d=camera.position.z-z;
      entry.visible=Math.abs(d)<55;
      if(!entry.visible)return;
      plaque.rotation.y=d<0?Math.PI:0;
      for(const run of motions)run(t);
    });
  }
  if(q===-2){
    // The two whales swim in different planes above the tunnel.
    for(const k of sides){
      const whale=object('humpback',0,0,0,k===1?2.343:1.767);
      const tail=object('flukes',-2.441,0,0,1,whale);
      animations.push(t=>{
        const a=t*.137+k*1.17;
        whale.position.set(10.3*Math.sin(a),6.832+.571*Math.cos(3*a),-12.459+k*4.98+3.453*Math.cos(a));
        whale.rotation.y=Math.atan2(3.453*Math.sin(a),10.3*Math.cos(a));
        whale.rotation.z=.092*Math.cos(t*1.647);
        tail.rotation.z=.51*Math.sin(1.647*t);
      });
    }
  }
}
