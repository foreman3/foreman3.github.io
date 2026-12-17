import * as T from './vendor/three.module.min.js';
import {pieces,dark,white,red} from './scenery.js';
import {weather} from './weather.js';
import {unpack} from '../outdoors.js';
import alpine from './alpine-data.js';
import {random,clamp} from './mountain.js';
import {line,slope} from './valley.js';

const bank=x=>Math.max(0,Math.abs(x)-7)**2*.16;
const trackHeight=x=>Math.abs(x)<11?bank(x):2.56+Math.sin(x*.34)*1.4;
function sled(){
  const root=new T.Group(),rubber=pieces(),suit=pieces();
  const tube=new T.TorusGeometry(.83,.31,12,48);
  rubber.add(tube,0xe4332c,0,.4,0,1,1,1,Math.PI/2);
  rubber.add(tube,0x182a3a,0,.29,0,1,.99,.87,Math.PI/2);
  rubber.pole(dark,0,.31,0,.73,.18);
  for(let k=0;k<8;k++){
    const a=Math.PI*k/4;
    rubber.add(new T.TorusGeometry(.83,.315,10,5,.24),k%2?white:0xffbb18,0,.405,0,1,1,1,Math.PI/2,a);
  }
  const fabric=new T.MeshPhongMaterial({vertexColors:true,shininess:20});
  for(const part of alpine.Alpinist.filter(([key])=>key==='coat'||key==='lid')){
    const m=new T.Mesh(unpack(T,part),fabric);m.position.y=.61;m.rotation.x=.16;root.add(m);
  }
  for(const k of [-1,1]){
    suit.rod(0xff4919,[k*.24,1.22,.02],[k*.51,.87,.12],.114);
    suit.rod(0xff821e,[k*.51,.87,.12],[k*.76,.756,-.26],.098);
    suit.ball(dark,k*.77,.75,-.26,.105,.1,.138);
    suit.rod(dark,[k*.12,.59,-.08],[k*.29,.88,-.72],.14);
    suit.rod(dark,[k*.29,.88,-.72],[k*.41,.79,-1.18],.126);
    suit.ball(0x16202a,k*.41,.87,-1.19,.14,.208,.145);
  }
  const hoop=rubber.mesh();root.add(hoop,suit.mesh());
  return root;
}
function park(r,sky,fir){
  const group=new T.Group(),posts=pieces(),trees=pieces(),rand=random(584+r.id);
  const row=[-145,-71,-44,-27,-17,-12,-10,-9,-8,-7,-5,0,5,7,8,9,10,12,17,27,44,71,145];
  const terrain=new T.PlaneGeometry(1,1,row.length-1,Math.ceil((r.length+330)/2));
  const v=terrain.attributes.position,across=terrain.attributes.uv;
  for(let i=0;i<v.count;i++){
    const d=Math.floor(i/row.length)*2-24,x=row[i%row.length];
    v.setXYZ(i,line(r,d)+x,slope(d)+trackHeight(x),-d);
    across.setXY(i,x,d);
  }
  const indices=terrain.index.array;
  for(let i=0;i<indices.length;i+=3){
    const first=indices[i];indices[i]=indices[i+2];indices[i+2]=first;
  }
  terrain.computeVertexNormals();
  const snow=new T.Mesh(terrain,new T.ShaderMaterial({
    uniforms:{...sky.uniforms,stripe:{value:new T.Color(r.color).convertLinearToSRGB()}},
    vertexShader:`varying vec2 lane; varying vec3 p,n;
      void main(){lane=uv;p=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec2 lane;varying vec3 p,n;
      uniform sampler2D field;uniform float light,gold;uniform vec3 haze,sun,stripe;
      void main(){
        float d=length(cameraPosition-p),x=abs(lane.x);
        float a=texture2D(field,p.xz*.006).r,b=texture2D(field,lane*vec2(.064,.006)).r;
        float sunlit=clamp(dot(normalize(n),sun)*.69+.4,0.,1.);
        vec3 ice=mix(vec3(.47,.676,.85),vec3(1.,1.,.98)-gold*vec3(.01,.13,.22),sunlit);
        ice+=.15*(a-.5)+.17*(b-.5)+.025*sin(lane.x*31.)*(1.-smoothstep(4.,16.,d));
        ice*=1.-.22*smoothstep(6.,16.,x);
        float paint=1.-smoothstep(.07,.2+fwidth(x),abs(x-7.7));
        ice=mix(ice,stripe,paint*.85);
        ice*=mix(vec3(.24,.37,.59)+.53*exp(-d*.064),vec3(1.),light);
        gl_FragColor=vec4(mix(ice,haze,smoothstep(90.,380.,d)),1.);
      }`
  }));
  group.add(snow);
  const tree=new T.PlaneGeometry();
  for(let d=-14;d<r.length+165;d+=3){
    const mid=line(r,d);
    for(const side of [-1,1]){
      for(let k=0;k<3;k++){
        const x=side*(12+rand()*13+k*14),h=6+rand()*14;
        trees.add(tree,0xffffff,mid+x,slope(d)+trackHeight(x)+h*.44,-d,h*.59,h,1,0,-side*.43);
      }
      if(d%12===1){
        posts.pole(white,mid+side*9,slope(d)+1.45,-d,.095,2.6);
        posts.box(r.color,mid+side*9,slope(d)+2.52,-d,.17,.65,.18);
      }
    }
  }
  const forest=trees.mesh();
  forest.geometry.setAttribute('uv',new T.Float32BufferAttribute(Array(forest.geometry.attributes.position.count/4).fill([0,1,1,1,0,0,1,0]).flat(),2));
  forest.material=new T.MeshLambertMaterial({map:fir,alphaTest:.4,side:T.DoubleSide});
  group.add(forest);
  for(const o of r.items){
    const x=line(r,o.d)+o.x,y=slope(o.d);
    if(!o.ramp){
      posts.pole(red,x,y+.72,-o.d,.88,1.58);
      posts.pole(white,x,y+1.21,-o.d,.905,.29);
      posts.pole(dark,x,y+.11,-o.d,.91,.22);
      posts.pole(0xffb32e,x,y+1.56,-o.d,.81,.11);
      continue;
    }
    for(let j=0;j<11;j++){
      const d=o.d-10.5+j,X=line(r,d)+o.x;
      const h=o.ramp*((j+.5)/11)**2;
      const yaw=Math.atan((line(r,d-1)-line(r,d+1))*.5);
      posts.box(j%3===2?0xffce3c:0x139fb0,X,slope(d)+h-.17,-d,o.w*2,.33,1.38,.02,yaw);
      for(const side of [-1,1])posts.box(white,X+side*(o.w-.23),slope(d)+h,-d,.27,.16,1.4,.02,yaw);
    }
  }
  const X=line(r,r.length),y=slope(r.length);
  for(const k of [-1,1])posts.pole(r.color,X+k*8.5,y+3,-r.length,.34,7);
  for(let j=0;j<26;j++)for(let k=0;k<2;k++)posts.box((j+k)%2?white:dark,X+(j-12.5)*.68,y+6+k*.68,-r.length,.68,.68,.34);
  group.add(posts.mesh());
  return group;
}
export function tubeView(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.09,4600);
  const sky=weather(scene,()=>{}),rider=sled();
  const fir=new T.TextureLoader().load('fir.webp');fir.colorSpace=T.SRGBColorSpace;
  const shade=new T.Mesh(new T.CircleGeometry(1.18,24),new T.MeshBasicMaterial({color:0x112b57,transparent:true,opacity:.34}));
  scene.add(rider,shade);
  let layout,id=-1;
  return (s,renderer,aspect,reduced)=>{
    const {r,x,d,v,speed,height,air,vy}=s.tube;
    if(id!==r.id){
      if(layout){
        scene.remove(layout);
        layout.traverse(m=>{if(m.isMesh){m.geometry.dispose();if(m.material.map||m.material.isShaderMaterial)m.material.dispose();}});
      }
      id=r.id;layout=park(r,sky,fir);scene.add(layout);
    }
    const X=line(r,d)+x,Y=slope(d)+bank(x);
    const heading=Math.atan((line(r,d+9)-line(r,d-9))/18);
    rider.position.set(X,Y+height+.055,-d);
    rider.rotation.set(air?vy*.036:-.19,-heading-v*.028,-v*.019,'YXZ');
    shade.rotation.set(-Math.PI/2-.19,0,0);shade.position.set(X,Y+.094,-d);
    camera.aspect=aspect;camera.fov=61+(reduced?0:speed*.26)+Math.max(0,1.39-aspect)*13;
    const back=6.1+speed*.04;
    camera.position.set(line(r,d-back)+x*.62,Y+4.72+height*.68,-d+back);
    camera.lookAt(line(r,d+15)+x*.72,slope(d+15)+1.25+height*.45,-d-15);
    if(!reduced)camera.rotateZ(clamp(v*.006,-.069,.069));
    camera.updateProjectionMatrix();sky.set(s,camera);
    renderer.render(scene,camera);
  };
}
