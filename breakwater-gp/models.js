import * as T from './vendor/three.module.min.js';
import {unpack} from '../outdoors.js';
import models from './racecraft-data.js';
import {fleet} from './race.js';

export const ink=0x10192b, white=0xf5fcff, orange=0xff491d, yellow=0xffcb19;
const cube=new T.BoxGeometry(), orb=new T.SphereGeometry(1,16,10);
const pole=new T.CylinderGeometry(1,1,1,12), low=new T.IcosahedronGeometry(1,0);
export const metal=new T.MeshPhongMaterial({vertexColors:true,shininess:38,specular:0x393943});
export const matte=new T.MeshLambertMaterial({vertexColors:true});
const v=new T.Vector3(),n=new T.Vector3(),m=new T.Matrix4(),normal=new T.Matrix3(),rgb=new T.Color();
const yAxis=new T.Vector3(0,1,0);

// Bake all rigid pieces into one indexed mesh. Local forward is -Z.
export function batch(){
  const pos=[],norm=[],colors=[],idx=[];
  function part(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const k=pos.length/3;
    const rot=rx.isQuaternion?rx:new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
    m.compose(v.set(x,y,z),rot,n.set(w,h,d));
    normal.getNormalMatrix(m);rgb.set(c);
    const a=g.attributes;
    for(let i=0;i<a.position.count;i++){
      v.fromBufferAttribute(a.position,i).applyMatrix4(m);
      n.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal);
      pos.push(v.x,v.y,v.z);norm.push(n.x,n.y,n.z);colors.push(rgb.r,rgb.g,rgb.b);
    }
    if(g.index)for(const i of g.index.array)idx.push(k+i);
    else for(let i=0;i<a.position.count;i++)idx.push(k+i);
  }
  function rod(c,a,b,r){
    const dir=new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a));
    const len=dir.length(),rot=new T.Quaternion().setFromUnitVectors(yAxis,dir.normalize());
    part(pole,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,len,r,rot);
  }
  function mesh(material=metal){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(idx);
    return new T.Mesh(geo,material);
  }
  return {part,rod,mesh,box:(...a)=>part(cube,...a),ball:(...a)=>part(orb,...a),
    rock:(...a)=>part(low,...a),cyl:(c,x,y,z,r,h,...angles)=>part(pole,c,x,y,z,r,h,r,...angles)};
}

export function decal(draw,w,h,x,y,z,rot=0,aspect=2,resolution=512){
  const canvas=document.createElement('canvas');
  canvas.width=resolution;canvas.height=resolution/aspect;
  const ctx=canvas.getContext('2d');
  ctx.scale(resolution/512,resolution/512);draw(ctx,512,512/aspect);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false}));
  plane.position.set(x,y,z);plane.rotation.y=rot;
  return plane;
}

// The clear coat reflects the current race panorama, even in the garage.
function enamel(uniforms){
  const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:64,specular:0x696971});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.coastSky=uniforms.sky;
    shader.uniforms.horizonLine=uniforms.base;
    shader.fragmentShader='uniform sampler2D coastSky;uniform float horizonLine;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 look=normalize(vViewPosition);
      vec3 ray=inverseTransformDirection(reflect(-look,normal),viewMatrix);
      vec3 env=texture2D(coastSky,vec2(.5+atan(ray.x,-ray.z)*.31831,horizonLine+abs(ray.y)*.82),2.).rgb;
      env*=mix(vec3(.12,.41,.48),vec3(1.),smoothstep(-.2,.1,ray.y));
      outgoingLight=mix(outgoingLight,env,.068+.38*pow(1.-clamp(dot(normal,look),0.,1.),3.));
      #include <opaque_fragment>`);
  };
  return mat;
}

const rivals=[null,['#1341ff','#79eaff',15],['#ff327f','#fff295',32],['#a2ea13','#05518a',71],['#ffd621','#fb3826',34],['#9325ff','#49fad1',99]];
export function machine(id,model,uniforms){
  const {color,trim,number}=fleet[model];
  const [paint,edge,num]=rivals[id]||[color,trim,number];
  const gloss=enamel(uniforms);
  const create=record=>new T.Mesh(unpack(T,record,paint,edge),record[1]==='paint'?gloss:matte);
  const body=create(models[fleet[model].name][0]);
  const [rider,helmet]=models.Pilot.map(create);
  rider.add(helmet);
  rider.position.set(0,.929,.353);body.add(rider);
  const bib=decal((ctx,w,h)=>{
    ctx.textAlign='center';ctx.fillStyle='white';ctx.font='italic 900 360px Arial';
    ctx.fillText(String(num).padStart(2,'0'),w/2,h*.76);
  },.35,.35,0,.534,.112,0,1,128);
  bib.rotation.x=-.36;rider.add(bib);
  for(const side of [-1,1]){
    const panel=decal((ctx,w,h)=>{
      ctx.fillStyle='#0a1528';ctx.fillRect(0,0,w,h);
      ctx.fillStyle=edge;ctx.fillRect(0,h-13,w,13);
      ctx.font='italic 900 88px Arial';ctx.fillStyle='white';
      ctx.textAlign='center';ctx.fillText((id?'GP':fleet[model].name.toUpperCase())+' '+String(num).padStart(2,'0'),256,92);
    },.825,.2,side*.711,.669,1.113,side*Math.PI*.5,4,id?128:256);
    panel.rotation.order='YXZ';panel.rotation.z=side*.05;
    body.add(panel);
  }
  const glow=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshBasicMaterial({color:0x7dfaff,transparent:true,opacity:.88}));
  glow.position.set(0,.1,2.37);glow.scale.set(.154,.154,.79);body.add(glow);
  return {body,rider,glow};
}
