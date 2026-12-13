import {Raycaster,Vector3} from './vendor/three.module.min.js';
import {clamp} from './flight.js';

// Grade the camera's real projection, before adding any viewfinder graphics.
const ray=new Raycaster(), vector=new Vector3();
export function judge(world,checkVisibility=true){
  const {camera,targets,scene}=world;
  const candidates=[];
  for(const {obj,size,name,action,value} of targets){
    const v=vector.copy(obj.position).applyMatrix4(camera.matrixWorldInverse);
    if(v.z>=0 || (-v.z>470&&!obj.userData.sky))continue;
    const fill=size*camera.projectionMatrix.elements[5]/(-2*v.z);
    const {x,y}=v.applyMatrix4(camera.projectionMatrix);
    if(Math.abs(x)>1||Math.abs(y)>1||fill<.035||fill>1.42)continue;
    if(checkVisibility){
      ray.set(camera.position,v.subVectors(obj.position,camera.position).normalize());
      ray.far=camera.position.distanceTo(obj.position)-size*.05;
      const blocked=ray.intersectObjects(scene.children.filter(o=>o!==obj&&o.visible),true)
        .some(hit=>hit.object.isMesh&&!hit.object.material.transparent);
      if(blocked)continue;
    }
    const center=Math.hypot(x,y);
    const third=Math.hypot(Math.abs(x)-1/3,Math.abs(y)-1/3);
    const clip=Math.max(0,Math.abs(y)+fill-1,Math.abs(x)+fill/camera.aspect-1);
    const composition=Math.round(30*clamp(1-Math.min(center,third+.07)*1.25-clip,0,1));
    const ideal=obj.userData.sky ? .11 : name==='Golden eagle' ? .24 : .4;
    const scale=Math.round(25*clamp(Math.min(fill/ideal,1.45-fill/ideal*.45),0,1));
    const moment=Math.round(15*((name==='Waterfall'||obj.userData.sky) ? .74 : action));
    const interest=Math.round(value*clamp(fill/(ideal*.4),.25,1));
    candidates.push({name,x,y,composition,scale,moment,interest,total:composition+scale+moment+interest});
  }
  const best=candidates.sort((a,b)=>b.total-a.total)[0];
  if(!best)return {name:'No subject',total:0,composition:0,scale:0,moment:0,interest:0};
  if(candidates.some(o=>o.name!==best.name&&o.total>=48)){
    const bonus=Math.min(30-best.interest,6);
    best.interest+=bonus;best.total+=bonus;
  }
  return best;
}
export function portfolio(photos){
  const counts=new Map();
  const ranked=[...photos].sort((a,b)=>b.total-a.total).map(photo=>{
    const count=counts.get(photo.name)||0;
    counts.set(photo.name,count+1);
    return {photo,award:Math.round(photo.total*[1,.83,.55,.25][Math.min(count,3)])};
  });
  return {ranked,points:Math.round(ranked.reduce((a,b)=>a+b.award,0)*10/6)};
}
export function shortlist(photos){
  const picks=[];
  while(picks.length<Math.min(6,photos.length)){
    let best=-1,choice;
    for(const p of photos){
      if(picks.includes(p))continue;
      const {points}=portfolio([...picks,p]);
      if(points>best){best=points;choice=p}
    }
    picks.push(choice);
  }
  return picks;
}
