// Rotations are in turns around the rider's centre of mass, never the camera.
const moves={
  LL:['Frontside 360',1,0,0],RR:['Backside 360',-1,0,0],
  UU:['Front flip',0,-1,0],DD:['Backflip',0,1,0],
  LJ:['Left rodeo',1,0,1],RJ:['Right rodeo',-1,0,-1],
  JL:['Left cork',1,0,-.32],JR:['Right cork',-1,0,.32],
  UJ:['Wildcat',0,0,-1],DJ:['Barrel roll',0,0,1],
  JJ:['Shifty',0,0,0],LR:['Method',0,0,-.28],RL:['Stalefish',0,0,.28]
};
export function endAir(s){
  s.air=0;s.flight=null;s.trick=null;s.tap=null;s.chain=[];
}

export function tap(s,button){
  if(s.mode!=='ski'||!button||s.trick)return;
  const last=s.tap;
  s.tap={button,time:s.time};
  if(!s.air||!last||s.time-last.time>.44)return;
  const move=moves[last.button+button];
  if(!move)return;
  const remaining=s.flight?s.flight.duration-s.air:Infinity;
  if(remaining<.38)return;
  const [name,spin,flip,roll]=move;
  s.trick={name,spin,flip,roll,age:0,duration:Math.min(remaining-.04,spin&&roll ? .74:.59)};
  s.tap=null;
}

export function animate(s,dt,clearance){
  const m=s.trick;
  if(!m)return;
  // Close out a tuck as the landing approaches on natural terrain.
  const rate=!s.flight&&s.vy<0&&clearance<1.6?1.65:1;
  m.age+=dt*rate;
  if(m.age>=m.duration){
    s.chain.push(m.name);
    s.trick=null;
  }
}
