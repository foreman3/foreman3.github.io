import {frameBudget} from '../outdoors.js';
import * as T from './vendor/three.module.min.js';
import {machine,metal,matte} from './models.js';
import {coast} from './coast.js';
import {sea,spray} from './ocean.js';
import {angle,clamp} from './race.js';

function release(parent){
  parent.traverse(m=>{
    if(!m.isMesh)return;
    m.geometry.dispose();
    if(m.material!==metal&&m.material!==matte){
      m.material.map?.dispose();m.material.dispose();
    }
  });
  parent.removeFromParent();
}

export function view(canvas){
  const mobile=matchMedia('(pointer: coarse), (max-width: 900px)').matches;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer=new T.WebGLRenderer({canvas,antialias:!mobile,alpha:false,powerPreference:'high-performance'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.11,1100);
  const sky=new T.HemisphereLight(0xf1faff,0x8bb5c2,1.86);
  const sun=new T.DirectionalLight(0xffeed1,2.45);
  sun.position.set(45,65,-35);
  const rim=new T.DirectionalLight(0xe8f7ff,1.15);rim.position.set(-40,20,60);
  scene.add(sun,sky,rim);
  const rain=new T.BufferGeometry(),lines=[];
  for(let i=0;i<(mobile?430:1150);i++){
    const x=Math.random()*48-24,y=Math.random()*26,z=Math.random()*48-24;
    lines.push(x,y,z,x+.13,y-.83,z);
  }
  rain.setAttribute('position',new T.Float32BufferAttribute(lines,3));
  const shower=new T.LineSegments(rain,new T.LineBasicMaterial({color:0xc7f5ff,transparent:true,opacity:.29,depthWrite:false}));
  shower.visible=false;scene.add(shower);
  const render=()=>{
    ocean.reflect(renderer,camera);
    renderer.render(scene,camera);
  };
  const ocean=sea(scene,mobile,render),wake=spray(scene,mobile);
  let track,land,player,machines=[],anchor=0;
  function place(r,model){
    if(track!==r.track){
      if(land)release(land.root);
      track=r.track;land=coast(track,ocean.uniforms.field);scene.add(land.root);ocean.set(track,land);
      sun.position.copy(ocean.uniforms.sun.value);
      sun.intensity=track.sky==='squall'?1.37:2.89;
      rim.intensity=track.sky==='metro' ? .83:1.12;
      sun.color.set(track.sky==='metro'?0xffad6b:track.sky==='squall'?0xcde6fc:0xffefd2);
      sky.intensity=track.sky==='squall'?1.35:1.86;
    }
    if(model!==player){
      if(machines.length)release(machines[0].body);
      player=model;
      machines=r.riders.map(b=>{
        if(b.i&&machines[b.i])return machines[b.i];
        const m=machine(b.i,b.i?b.i%4:model,ocean.uniforms);scene.add(m.body);return m;
      });
    }
  }
  const budget=frameBudget(mobile,resize);
  function draw(r,garage,dt=0){
    budget.sample(dt);
    const p=r.p,t=r.track;
    for(const b of r.riders){
      const {body,rider,glow}=machines[b.i];
      body.visible=(!garage||!b.i)&&!b.finish;
      if(!body.visible)continue;
      body.position.set(b.x,b.y+.075,b.z);
      body.rotation.set(b.pitch,-b.h,-b.steer*.29,'YXZ');
      rider.rotation.z=-b.steer*.18;rider.rotation.x=b.air?-.095:b.boost>0?-.16:0;
      glow.visible=b.boost>0;glow.scale.z=.84+Math.sin(r.time*51)*.16;
    }
    const wide=camera.aspect>1.9;
    if(garage){
      const dist=7.6;
      camera.position.set(p.x+dist*.83,p.y+2.38,p.z-dist*.558);
      camera.fov=2*Math.atan((player===2?5.25:4.76)/(dist*camera.aspect))*180/Math.PI;
      camera.lookAt(p.x+.11,.98,p.z-.17);
      machines[0].body.position.y=p.y-.055;
      // Keep the showroom clear of the starting gantry.
      land.root.visible=false;
    }else{
      land.root.visible=true;
      if(!r.time)anchor=0;
      anchor+=(clamp(p.y,-1.1,1.1)-anchor)*Math.min(dt*4,1);
      const route=t.at(p.s),ahead=t.at(p.s+16);
      const h=route.h+angle(ahead.h-route.h)*.32+p.turn*.43;
      const dx=Math.sin(h),dz=-Math.cos(h);
      const height=anchor+Math.max(0,p.y-anchor)*.83;
      const pull=8.4+(reduced?0:p.speed*.029);
      camera.position.set(p.x-dx*pull,height+4.15,p.z-dz*pull);
      camera.fov=56+Math.max(0,1.56-camera.aspect)*18+(reduced?0:p.speed*.17+(p.boost>0?3:0));
      camera.lookAt(p.x+dx*14,height*.46+.43,p.z+dz*14);
      if(!reduced)camera.rotateZ(-p.steer*.036);
    }
    shower.visible=t.index===6&&!garage&&!reduced;
    if(shower.visible){
      shower.position.set(p.x,-4,p.z);
      const points=rain.attributes.position;
      for(let i=0;i<points.count;i+=2){
        const y=(points.getY(i)-dt*31+26)%26;
        points.setY(i,y);points.setY(i+1,y-.83);
      }
      points.needsUpdate=true;
    }
    camera.updateProjectionMatrix();
    if(garage)camera.projectionMatrix.elements[8]=mobile||wide?-.525:-.477;
    ocean.update(camera,r,garage);land.update(r.time);wake(r,dt,canvas.height);
    render();
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const ratio=budget.scale*Math.min(mobile?1.55:1.25,devicePixelRatio,Math.sqrt(2000000/(w*h)));
    renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false);
    camera.aspect=w/h;
  }
  resize();
  return {place,draw,resize};
}
