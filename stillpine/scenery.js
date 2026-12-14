import * as T from './vendor/three.module.min.js';
import {unpack} from '../outdoors.js';
import alpine from './alpine-data.js';
import {sector,PI,shore,ground,route,lifts,trails,cable,sights,direction,polar,random,wrap} from './mountain.js';

const box=new T.BoxGeometry(),pebble=new T.IcosahedronGeometry(1,0),tube=new T.CylinderGeometry(1,1,1,10);
const round=new T.SphereGeometry(1,14,10),cone=new T.ConeGeometry(1,1,9);
const up=new T.Vector3(0,1,0),mat=new T.MeshLambertMaterial({vertexColors:true});
const warm=new T.MeshBasicMaterial({vertexColors:true});
export const dark=0x1d3041,silver=0x8ba1ae,white=0xf6fbff,wood=0x814733,honey=0xffbc57,red=0xd54227;

export function pieces(){
  const points=[],faces=[],colors=[],normals=[];
  const vec=new T.Vector3(),mx=new T.Matrix4(),n=new T.Matrix3(),color=new T.Color();
  function add(g,c,x,y,z,a,b,d,p=0,h=0,bk=0){
    const rot=p.isQuaternion?p:new T.Quaternion().setFromEuler(new T.Euler(p,h,bk,'YXZ'));
    mx.compose(new T.Vector3(x,y,z),rot,vec.set(a,b,d));
    n.getNormalMatrix(mx);color.set(c);
    const k=points.length/3;
    for(let i=0;i<g.attributes.position.count;i++){
      vec.fromBufferAttribute(g.attributes.position,i).applyMatrix4(mx);
      points.push(vec.x,vec.y,vec.z);
      vec.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(n);
      normals.push(vec.x,vec.y,vec.z);colors.push(color.r,color.g,color.b);
    }
    if(g.index)for(const i of g.index.array)faces.push(i+k);
    else for(let i=0;i<g.attributes.position.count;i++)faces.push(k+i);
  }
  function rod(c,a,b,r){
    const v=new T.Vector3(...a),target=new T.Vector3(...b),center=v.clone().lerp(target,.5);
    const d=target.sub(v),len=d.length();
    add(tube,c,center.x,center.y,center.z,r,len,r,new T.Quaternion().setFromUnitVectors(up,d.normalize()));
  }
  function mesh(glow=false){
    const g=new T.BufferGeometry();
    for(const [key,data] of [['position',points],['normal',normals],['color',colors]])g.setAttribute(key,new T.Float32BufferAttribute(data,3));
    g.setIndex(faces);
    return new T.Mesh(g,glow?warm:mat);
  }
  return {add,rod,mesh,box:(...p)=>add(box,...p),ball:(...p)=>add(round,...p),rock:(...p)=>add(pebble,...p),
    pole:(c,x,y,z,r,h,...angles)=>add(tube,c,x,y,z,r,h,r,...angles),cone:(...p)=>add(cone,...p)};
}
export function position(object,p,h=0,y=ground(p)){
  object.position.set(p.x,y,p.z);object.rotation.y=-h;
  return object;
}

function chairModel(){
  return new T.Mesh(unpack(T,alpine.Pioneer[0]),mat);
}
function buildLift(f){
  const b=pieces(),lift=lifts[f],h=lift.h;
  for(const post of lift.posts){
    const {x,z,y,cable:v}=post;
    b.pole(silver,x,(y+v)/2-1,z,.31,v-y+1);
    b.pole(0xf58c15,x,y+.38,z,.6,3.3);
    b.box(dark,x,v-.59,z,5.35,.38,.66,0,-h);
    b.box(white,x,v-.36,z,5.35,.1,.7,0,-h);
    for(const side of [-2.25,2.25]){
      const p=cable(f,post.r,side);
      b.box(silver,p.x,v-.22,p.z,.35,.37,2.9,0,-h);
    }
    if(post.r===80||post.r===1560){
      b.box(red,x,v+.35,z,7,1.92,8,0,-h);
      b.box(white,x,v+1.47,z,7.44,.4,8.55,0,-h);
      b.box(dark,x,v-.43,z,7.05,.36,8.12,0,-h);
      b.box(wood,x,y-.74,z,12,1.7,12,0,-h);
      b.box(white,x,y+.18,z,12,.19,12,0,-h);
    }
  }
  for(const side of [-2.25,2.25]){
    let last=cable(f,80,side);
    for(let i=1;i<=19*6;i++){
      const p=cable(f,80+1480*i/114,side);
      b.rod(dark,[last.x,last.y,last.z],[p.x,p.y,p.z],.048);last=p;
    }
  }
  return b.mesh();
}
function lodge(tall=false){
  const b=pieces(),lights=pieces(),base=tall?9:0;
  if(tall){
    for(const x of [-2,2])for(const z of [-2,2]){
      b.rod(wood,[x,9,z],[x*1.6,-3,z*1.6],.29);
      b.rod(wood,[x,9,z],[-x*1.5,0,z*1.5],.13);
    }
    b.box(wood,0,9,0,9,.54,9);
  }
  b.box(wood,0,base+1,0,6,6,6);
  for(const s of [-1,1]){
    b.box(dark,s*1.8,base+4.83,0,4.26,.38,7.8,0,0,-s*.5);
    b.box(white,s*1.8,base+5.11,0,4.43,.48,7.96,0,0,-s*.5);
    for(const k of [-1,1]){
      lights.box(honey,s*1.56,base+2.44,3.025*k,1.23,1.55,.06);
      lights.box(honey,3.025*k,base+2.44,s*1.55,.06,1.55,1.23);
      b.box(dark,3.07*k,base+2.44,s*1.55,.05,1.56,.097);
      b.box(dark,s*1.56,base+2.44,3.07*k,.097,1.56,.05);
    }
  }
  b.box(0x4e3732,1.87,base+5.11,-1.58,.66,2.55,.74);
  b.box(white,1.87,base+6.45,-1.58,.75,.2,.88);
  const mesh=b.mesh();mesh.add(lights.mesh(true));return mesh;
}
function falls(){
  // A curved, stepped ice face rises out of the same slope as the ski trail.
  const b=pieces(),rand=random(320);
  const ice=new T.TextureLoader().load('ice.webp');
  ice.colorSpace=T.SRGBColorSpace;ice.anisotropy=4;
  const cliff=new T.PlaneGeometry(56,37,96,56),v=cliff.attributes.position;
  for(let i=0;i<v.count;i++){
    const z=-v.getX(i),y=v.getY(i)+16;
    const wave=1.25*Math.sin(z*.35+y*.09)+.41*Math.cos(z*.89-y*.16);
    const depth=2.1+wave+.09*(26-Math.abs(z))-.21*y;
    v.setXYZ(i,depth,y+.31*z*Math.max(0,1-y/35),z);
  }
  cliff.computeVertexNormals();
  const face=new T.Mesh(cliff,new T.MeshLambertMaterial({map:ice,alphaTest:.76,side:T.DoubleSide}));
  for(let i=0;i<64;i++){
    const z=rand()*54-27,h=6+rand()*16;
    b.rock(0x637384,-11-rand()*8,h*.33+z*.27,z,9,h,6,.21,i);
    b.rock(white,-12,h+z*.27,z,7,3,6,.1,i);
  }
  for(let i=0;i<47;i++){
    const z=rand()*47-23;
    b.rock(i%2?white:0xb9e2f2,4+rand()*5,-1+z*.31,z,3,rand()*3,3,0,i);
  }
  face.add(b.mesh());return face;
}

function boards(f){
  const b=pieces();
  for(const tr of trails.slice(f*4,f*4+4)){
    for(let r=126;r<1470;r+=62){
      const edge=Math.min(tr.width,9+r*.046);
      for(const side of [-1,1]){
        const p=route(tr,r,edge*.87*side),y=ground(p);
        const color=[0x078851,0x007fd6,0x122135,0x481c70,0xaa3512][tr.grade];
        b.pole(color,p.x,y+.6,p.z,.082,2.72);
        b.pole(white,p.x,y+1.51,p.z,.092,.17);
        if(r===126||r%3===0)b.box(color,p.x,y+1.89,p.z,1.12,.42,.16,0,-direction(tr,r));
      }
    }
    for(const j of tr.jumps)for(const side of [-1,1]){
      const p=route(tr,j.r-1,j.offset+5.34*side),y=ground(p);
      b.pole(red,p.x,y+1,p.z,.083,3.7);
      b.box(0xff7529,p.x,y+2.1,p.z,.82,.89,.08,0,-direction(tr,j.r));
    }
  }
  return b.mesh();
}
function sign(tr){
  const c=document.createElement('canvas');c.width=512;c.height=128;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,512,128);
  ctx.fillStyle=['#0a6949','#0b568b','#122135','#481c70','#8f3212'][tr.grade];ctx.fillRect(6,6,500,116);
  ctx.fillStyle='white';ctx.font='bold 52px Arial';ctx.textAlign='center';ctx.fillText(tr.name,249,82,462);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const plane=new T.Mesh(new T.PlaneGeometry(4.6,1.15),new T.MeshBasicMaterial({map,side:T.DoubleSide}));
  const b=pieces();
  b.box(wood,0,.91,0,.16,4,.19);
  const g=b.mesh();plane.position.set(0,2.5,.14);g.add(plane);
  return position(g,route(tr,119,-8),direction(tr,118));
}

export function scenery(scene){
  const groups=[],rand=random(81658);
  const chair=chairModel(),seats=new T.InstancedMesh(chair.geometry,chair.material,6*44);
  seats.frustumCulled=false;scene.add(seats);
  const tmp=new T.Object3D();
  for(let f=0;f<6;f++){
    const g=new T.Group();scene.add(g);groups.push(g);
    g.add(buildLift(f),boards(f));
    for(const tr of trails.slice(f*4,f*4+4))g.add(sign(tr));
    const spot=sights[f];
    if(f===1)g.add(position(falls(),spot,direction(trails[4],spot.r)));
    else if(f===4)g.add(position(lodge(true),spot,direction(trails[16],spot.r)));
    else if(f===0||f===2){
      const group=new T.Group();
      const stone=new T.IcosahedronGeometry(1,3),p=stone.attributes.position;
      const tones=[],c=new T.Color();
      for(let j=0;j<p.count;j++){
        const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
        const crack=.096*Math.sin(15*x+4*z)+.048*Math.cos(26*z+9*y);
        const cap=y+.23*x+.25*crack>.51;
        const h=cap ? .68+y*.31:y;
        p.setXYZ(j,x*(1+crack)+.24*y,h+.41*crack,z*(1+crack));
        c.set(cap?white:0x695e59).multiplyScalar(1+crack*2.7);
        tones.push(c.r,c.g,c.b);
      }
      stone.setAttribute('color',new T.Float32BufferAttribute(tones,3));stone.computeVertexNormals();
      for(let i=0;i<12;i++){
        const x=rand()*11-6,z=rand()*10-5,h=rand()*7+2;
        const crag=new T.Mesh(stone,mat);
        crag.scale.set(4,h,3);crag.position.set(x,0,z);crag.rotation.y=i;
        group.add(crag);
      }
      g.add(position(group,spot));
    }
    g.add(position(lodge(),polar(f*sector,1554,-15),f*sector));
    if(f===3){
      const cabin=lodge();
      for(let i=0;i<86;i++){
        const p=polar(PI+rand()*.68-.34,1600+rand()*280);
        if(shore(p.x,p.z)<1.08)continue;
        const home=cabin.clone();home.scale.setScalar(.8+rand()*1.6);
        g.add(position(home,p,PI+rand()*.52));
      }
    }
  }
  return s=>{
    let count=0;
    for(let i=0;i<6;i++){
      const h=i*sector;
      const active=s.loc.r<525||Math.cos(s.loc.h-h)>.53;
      groups[i].visible=active;
      if(!active)continue;
      for(let j=0;j<44;j++){
        const offset=s.mode==='lift'&&s.face===i?s.ride*1480:s.time*1480/116;
        const u=wrap(offset+j*2960/44,2960),out=u>1480;
        if(s.mode==='lift'&&s.face===i&&j===0)continue;
        const p=cable(i,80+Math.abs(1480-u),out?-2.25:2.25);
        if(Math.hypot(p.x-s.x,p.z-s.z)>610)continue;
        tmp.position.set(p.x,p.y,p.z);tmp.rotation.y=-h+(out?0:PI);tmp.updateMatrix();
        seats.setMatrixAt(count++,tmp.matrix);
      }
    }
    seats.count=count;seats.instanceMatrix.needsUpdate=true;
  };
}
