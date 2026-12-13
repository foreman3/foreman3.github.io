import * as T from './vendor/three.module.min.js';
import {group,mesh,ball,box,rod} from './models.js';
import {clamp} from './flight.js';

function antleredElk(elk){
  const legs=[];
  const tan=0xb37139, dark=0x452419, cream=0xffdb90;
  ball(elk,tan,0,0,0,2.35,1.04,.83);
  ball(elk,cream,1.76,.04,0,.67,.89,.77);
  for(const side of [-1,1]){
    for(const end of [-1,1]){
      const leg=group(elk,end*1.48,0,side*.43);
      legs.push({leg,phase:end*side});
      rod(leg,tan,.42,[0,.1,0],[end*.32,-1.2,0],.23);
      rod(leg,dark,.21,[end*.32,-1.2,0],[0,-2.65,0],.11);
      ball(leg,0x221d16,0,-2.63,0,.23,.17,.18);
    }
  }
  const head=group(elk,-1.4,.15,0);
  rod(head,dark,.89,[0,0,0],[-.92,1.82,0],.52);
  ball(head,dark,-1.29,1.85,0,.91,.56,.58);
  ball(head,0x20191a,-2.07,1.64,0,.38,.33,.4);
  for(const side of [-1,1]){
    ball(head,0x110d0a,-1.55,1.99,.53*side,.093);
    ball(head,tan,-.84,2.22,side*.64,.19,.17,.56).rotation.x=-side*.46;
    let prev=[-1.13,2.21,side*.28];
    for(let j=0;j<5;j++){
      const node=[-1.22+j*.48,2.66+j*.29,side*(.46+j*.26)];
      rod(head,cream,.095-j*.012,prev,node,.08-j*.012);
      rod(head,cream,.07,node,[node[0]-.34,node[1]+.6+(j%2)*.32,node[2]],.015);
      prev=node;
    }
  }
  return phase=>{
    for(const limb of legs)limb.leg.rotation.z=limb.phase*.35*Math.sin(phase*Math.PI*6);
    head.rotation.z=.2*Math.cos(phase*6.28);
    head.rotation.y=.4*Math.sin(phase*3.14);
  };
}

function trout(fish){
  ball(fish,0x94e0cd,0,0,0,2.45,.7,.5);
  ball(fish,0x136c66,0,.27,0,2.19,.5,.45);
  for(let sign of [-1,1]){
    ball(fish,0xff694b,0,-.05,sign*.46,1.32,.14,.06);
    ball(fish,0x112826,1.75,.11,.335*sign,.115);
    ball(fish,0xff963f,-2.25,sign*.38,0,.82,.29,.14).rotation.z=-sign*.65;
    ball(fish,0xf67f43,.41,-.47,sign*.46,.48,.11,.19).rotation.z=.54;
  }
  ball(fish,0x176052,-.64,.76,0,.62,.34,.12);
}

function mill(target,c){
  const d=554,x=c.center(d)+36;
  const mill=target('Watermill',x,8,d,22,23,(_,t)=>.55+.38*Math.cos(t*5.4));
  mill.rotation.y=-.65;
  box(mill,0xffdfa2,0,-2,0,16,16,12);
  for(const side of [-1,1]){
    box(mill,0x873e27,side*4.5,8,0,11,1,15).rotation.z=-side*.42;
    box(mill,0x653520,side*7.6,-1,6,.85,14,.85);
    box(mill,0x2f4953,side*4,3.1,6.1,3,3,.36);
    box(mill,0x70371c,side*4,3.1,6.32,.2,3,.2);
    box(mill,0x70371c,side*4,3.1,6.32,3,.2,.2);
    box(mill,0x70371c,side*4,1.48,6.32,3.5,.31,.55);
  }
  box(mill,0x643220,0,5.5,6.1,16,1,.43);
  const wheel=group(mill,-2,-2,7.8);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    const arm=group(wheel);
    arm.rotation.z=a;
    box(arm,0x4f2919,0,3.4,0,.46,7,.81);
    box(arm,0xb4602e,0,6.8,0,3.7,.79,2.36);
  }
  ball(wheel,0xffbe5c,0,0,0,1);
  return t=>{wheel.rotation.z=t*.45};
}

export function addSafari(scene,c,target,animations){
  animations.push(mill(target,c));
  // Trigger each short encounter once on approach, even if the drone slows down.
  function encounter(name,x,y,d,size,show){
    const obj=target(name,x,y,d,size,30);
    obj.userData.rare=true;
    obj.visible=false;
    let entered;
    animations.push((time,travel)=>{
      if(travel<d-99||time<entered)entered=undefined;
      if(travel>=d-99&&entered===undefined)entered=time;
      const phase=(time-entered)/3.2;
      obj.visible=phase>=0&&phase<1&&travel<d;
      if(obj.visible)show(obj,phase);
    });
    return obj;
  }
  const ridge=235, x=c.center(ridge)+35;
  for(let j=-2;j<=2;j++){
    const rock=mesh(scene,new T.DodecahedronGeometry(1),c.r===2?0x984831:0x605343,x+4*j,5,-ridge-3);
    rock.scale.set(9,14-Math.abs(j),10);
  }
  ball(scene,0x6d8738,x,17,-ridge,11,1,7);
  const elk=encounter('Ridge elk',x,21,ridge,9,(obj,u)=>{
    obj.position.x=x+5-10*u;
    obj.position.y=21.25+Math.sin(u*Math.PI*6)*.13;
    obj.rotation.y=.41;
    pose(u);
  });
  elk.scale.setScalar(1.25);
  const pose=antleredElk(elk);

  const leap=845, river=c.center(leap);
  const ripples=group(scene,river-10,-.88,-leap);
  for(let i=0;i<3;i++){
    const ring=mesh(ripples,new T.RingGeometry(.97,1,48),new T.MeshBasicMaterial({
      color:0xe4ffff,transparent:true,opacity:.7,depthWrite:false
    }));
    ring.rotation.x=-Math.PI/2;
  }
  const fish=encounter('Leaping trout',river,3,leap,7,(obj,u)=>{
    obj.position.x=river+(u-.5)*22;
    ripples.children.forEach((ring,i)=>{
      const f=clamp((u-i*.08)*1.15,0,1);
      ring.scale.setScalar(f*9);
      ring.material.opacity=(1-f)*.84;
    });
    obj.position.y=-1+32*u*(1-u);
    obj.rotation.z=Math.atan(1.6-3.2*u);
    obj.scale.setScalar(1.25*clamp(Math.min(u,1-u)*16,0,1));
  });
  trout(fish);
  animations.push(()=>{ripples.visible=fish.visible});
}
