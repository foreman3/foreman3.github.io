import * as T from './vendor/three.module.min.js';
import {group,mesh} from './models.js';
import {clamp} from './flight.js';

function antleredElk(elk,model){
  const stag=model(elk,'elk'),head=stag.getObjectByName('neck');
  const legs=[];
  for(const side of [-1,1])for(const end of [-1,1]){
    legs.push({leg:stag.getObjectByName('leg'+side+end),phase:end*side});
  }
  return phase=>{
    for(const limb of legs)limb.leg.rotation.z=limb.phase*.35*Math.sin(phase*Math.PI*6);
    head.rotation.z=.2*Math.cos(phase*6.28);
    head.rotation.y=.4*Math.sin(phase*3.14);
  };
}

function mill(target,c,model){
  const d=554,x=c.center(d)+36;
  const mill=target('Watermill',x,8,d,22,23,(_,t)=>.55+.38*Math.cos(t*5.4));
  mill.rotation.y=-.65;
  const wheel=model(mill,'mill').getObjectByName('wheel');
  return t=>{wheel.rotation.z=t*.45};
}

export function addSafari(scene,c,target,animations,model){
  animations.push(mill(target,c,model));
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
  model(scene,'ledge').position.set(x,21,-ridge);
  const shade=mesh(scene,new T.PlaneGeometry(10,5),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 v;
      void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;
      void main(){gl_FragColor=vec4(.065,.04,.072,.65*(1.-smoothstep(.09,.49,length(v-.5))));}`
  }));
  shade.rotation.set(-Math.PI/2,.41,0,'YXZ');
  const elk=encounter('Ridge elk',x,21,ridge,9,(obj,u)=>{
    obj.position.x=x+5-10*u;
    obj.position.y=21.08+Math.sin(u*Math.PI*6)*.096;
    shade.position.set(obj.position.x+.42,17.84,-ridge-.21);
    obj.rotation.y=.41;
    pose(u);
  });
  elk.scale.setScalar(1.25);
  animations.push(()=>{shade.visible=elk.visible});
  const pose=antleredElk(elk,model);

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
  const tail=model(fish,'trout').getObjectByName('caudal');
  animations.push(t=>{ripples.visible=fish.visible;tail.rotation.y=.52*Math.sin(t*16)});
}
