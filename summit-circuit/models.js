import * as T from './vendor/three.module.min.js';
export const V=(...args)=>new T.Vector3(...args);
export function add(parent,obj,x=0,y=0,z=0){
  parent.add(obj);obj.position.set(x,y,z);return obj;
}
export const group=(parent,...pos)=>add(parent,new T.Group(),...pos);
export function mesh(p,geo,color,...pos){
  const mat=color.isMaterial?color:new T.MeshPhongMaterial({color,shininess:32,specular:0x25252d,side:T.DoubleSide});
  return add(p,new T.Mesh(geo,mat),...pos);
}
export function ball(p,c,x,y,z,w,h=w,d=w){
  let obj=mesh(p,new T.SphereGeometry(1,20,14),c,x,y,z);
  obj.scale.set(w,h,d);return obj;
}
function flame(p,x){
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying vec2 v;
      void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;
      void main(){
        vec3 color=mix(vec3(.95,.29,.064),vec3(.28,.82,1.),smoothstep(.45,.94,v.y));
        color+=.56*smoothstep(.67,.96,v.y);
        gl_FragColor=vec4(color,pow(v.y,1.33));
      }`
  });
  const plume=group(p,x,-.456,.355);
  mesh(plume,new T.CylinderGeometry(.176,.036,1.57,16,1,true),mat,0,-.785,0);
  return plume;
}
const sides=[-1,1];
export function craft(scene,c,model){
  const p=group(scene);
  if(c.plane){
    const plane=model(p,'kestrel');
    p.userData.rotor=plane.getObjectByName('prop');
    p.userData.ailerons=sides.map(side=>plane.getObjectByName('roll'+side));
  }
  if(c.glide){
    model(p,'jumper').rotation.x=-Math.PI/2;
    model(p,'delta');
  }
  if(c.jet){
    model(p,'rocketeer');
    p.userData.jets=sides.map(side=>flame(p,side*.31));
  }
  if(c.dive){
    p.userData.body=model(p,'jumper');
    p.userData.chute=model(p,'canopy');
  }
  if(c.drone)model(p,'survey');
  return p;
}
