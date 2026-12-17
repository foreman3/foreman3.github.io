import * as T from './vendor/three.module.min.js';
import {pieces,dark,white,red} from './scenery.js';
import {weather} from './weather.js';
import {unpack} from '../outdoors.js';
import alpine from './alpine-data.js';
import {random,clamp,smooth} from './mountain.js';
import {line,slope,depth,descent} from './valley.js';
import {lugePark} from './luge-view.js';

const bank=x=>Math.max(0,Math.abs(x)-7)**2*.16;
function trackHeight(x,d){
  if(Math.abs(x)<11)return bank(x);
  // Shape the surrounding ridges, which are visible far below each crest.
  const ridge=12+12*Math.sin(x*.047+d*.033)+8*Math.cos(x*.072-d*.019);
  return 2.56+Math.sin(x*.34)*1.4+smooth(28,115,Math.abs(x))*ridge;
}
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
function shelters(group,posts,r,starts){
  const wood=0x753f27,lights=pieces();
  for(const start of starts)for(let j=0;j<=54;j+=6){
    const d=start+j,x=line(r,d),y=slope(r,d),z=depth(r,d);
    for(const k of [-1,1]){
      posts.box(wood,x+k*10,y+4,z,.57,10,.63);
      posts.box(wood,x+k*8.6,y+7.7,z,.48,4,.46,0,0,k*.83);
      lights.box(0xffcd63,x+k*8.36,y+8.58,z,1.43,.12,.37);
    }
    posts.box(wood,x,y+9,z,22,.68,.64);
    const pitch=-Math.atan2(slope(r,d-3)-slope(r,d+3),depth(r,d-3)-depth(r,d+3));
    posts.box(0x45261c,x,y+9.5,z,23,.44,6.88,pitch);
    posts.box(white,x,y+9.92,z,23.1,.44,6.92,pitch);
    for(let i=-3;i<=3;i++)lights.ball(0xffedbe,x+i*1.91,y+8.5+.018*i*i,z,.115,.16,.115);
  }
  group.add(lights.mesh(true));
}
function park(r,sky,fir){
  const group=new T.Group(),posts=pieces(),trees=pieces(),rand=random(584+r.id);
  const roofs=[347,879,1161,1490,1820];
  if(r.id===3)shelters(group,posts,r,roofs);
  const row=[-430,-190,-135,-112,-90,-71,-56,-44,-27,-17,-12,-10,-9,-8,-7,-5,0,5,7,8,9,10,12,17,27,44,56,71,90,112,135,190,430];
  const terrain=new T.PlaneGeometry(1,1,row.length-1,Math.ceil((r.length+330)/2));
  const v=terrain.attributes.position,across=terrain.attributes.uv;
  for(let i=0;i<v.count;i++){
    const d=Math.floor(i/row.length)*2-24,x=row[i%row.length];
    v.setXYZ(i,line(r,d)+x,slope(r,d)+trackHeight(x,d),depth(r,d));
    across.setXY(i,x,d);
  }
  const indices=terrain.index.array;
  for(let i=0;i<indices.length;i+=3){
    const first=indices[i];indices[i]=indices[i+2];indices[i+2]=first;
  }
  terrain.computeVertexNormals();
  const snow=new T.Mesh(terrain,new T.ShaderMaterial({
    transparent:true,
    uniforms:{...sky.uniforms,stripe:{value:new T.Color(r.color).convertLinearToSRGB()},roofs:{value:roofs}},
    defines:r.id===3?{TIMBER:1}:{},
    vertexShader:`varying vec2 lane; varying vec3 p,n;
      void main(){lane=uv;p=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec2 lane;varying vec3 p,n;
      uniform sampler2D field;uniform float light,gold,roofs[5];uniform vec3 haze,sun,stripe;
      void main(){
        float d=length(cameraPosition-p),x=abs(lane.x);
        float a=texture2D(field,p.xz*.006).r,b=texture2D(field,lane*vec2(.064,.006)).r;
        float sunlit=clamp(dot(normalize(n),sun)*.69+.4,0.,1.);
        vec3 ice=mix(vec3(.47,.676,.85),vec3(1.,1.,.98)-gold*vec3(.01,.13,.22),sunlit);
        ice+=.15*(a-.5)+.17*(b-.5)+.025*sin(lane.x*31.)*(1.-smoothstep(4.,16.,d));
        float grove=texture2D(field,p.xz*.034).r;
        ice*=1.-(.15+.28*grove)*smoothstep(6.,23.,x);
        float paint=1.-smoothstep(.07,.2+fwidth(x),abs(x-7.7));
        ice=mix(ice,stripe,paint*.85);
        #ifdef TIMBER
          for(int i=0;i<5;i++){
            float shade=1.-smoothstep(27.,34.,abs(lane.y-roofs[i]-27.));
            ice*=mix(vec3(1.),vec3(.52,.64,.8),shade*(1.-smoothstep(9.,13.,x)));
          }
        #endif
        ice*=mix(vec3(.24,.37,.59)+.53*exp(-d*.064),vec3(1.),light);
        gl_FragColor=vec4(mix(ice,haze,smoothstep(110.,285.,d)),1.-smoothstep(216.,289.,d));
      }`
  }));
  snow.renderOrder=-1;group.add(snow);
  const tree=new T.PlaneGeometry();
  for(let d=-14;d<r.length+165;d+=3){
    const mid=line(r,d),y=slope(r,d),z=depth(r,d);
    for(const side of [-1,1]){
      for(let k=0;k<5;k++){
        const x=side*(12+rand()*13+k*14+(k>2?rand()*34:0)),h=6+rand()*14;
        trees.add(tree,0xffffff,mid+x,y+trackHeight(x,d)+h*.38,z,h*.59,h,1,0,-side*.43);
      }
      if(d%12===1){
        posts.pole(white,mid+side*9,y+1.45,z,.095,2.6);
        posts.box(r.color,mid+side*9,y+2.52,z,.17,.65,.18);
      }
    }
  }
  const forest=trees.mesh();
  forest.geometry.setAttribute('uv',new T.Float32BufferAttribute(Array(forest.geometry.attributes.position.count/4).fill([0,1,1,1,0,0,1,0]).flat(),2));
  forest.material=new T.MeshLambertMaterial({map:fir,alphaTest:.4,side:T.DoubleSide});
  group.add(forest);
  // Paired chevrons mark each rollover before the snow falls out of view.
  for(const [start] of r.drops){
    const d=start-(r.id===2?33:15),y=slope(r,d),z=depth(r,d);
    for(const side of [-1,1]){
      const x=line(r,d)+side*8.55;
      posts.pole(white,x,y+1.7,z,.09,3.6);
      posts.box(dark,x,y+2.72,z,1.5,1.88,.14);
      for(const h of [2.45,3.12])for(const k of [-1,1]){
        posts.box(0xffbe2e,x+k*.28,y+h,z+.085,.81,.21,.04,0,0,k*.62);
      }
    }
  }
  for(const o of r.items){
    const x=line(r,o.d)+o.x,y=slope(r,o.d),z=depth(r,o.d);
    if(!o.ramp){
      posts.pole(red,x,y+.72,z,.88,1.58);
      posts.pole(white,x,y+1.21,z,.905,.29);
      posts.pole(dark,x,y-.63,z,.91,1.7);
      posts.pole(0xffb32e,x,y+1.56,z,.81,.11);
      continue;
    }
    for(let j=0;j<11;j++){
      const d=o.d-10.5+j,X=line(r,d)+o.x,Z=depth(r,d);
      const h=o.ramp*((j+.5)/11)**2;
      const tilt=Math.atan2(2*o.ramp*(j+.5)/121-descent(r,d),depth(r,d-.5)-depth(r,d+.5));
      posts.box(j%3===2?0xffce3c:0x139fb0,X,slope(r,d)+h-.17,Z,o.w*2,.33,1.18,tilt);
      for(const side of [-1,1])posts.box(white,X+side*(o.w-.23),slope(r,d)+h,Z,.27,.16,1.2,tilt);
    }
  }
  const X=line(r,r.length),y=slope(r,r.length),z=depth(r,r.length);
  for(const k of [-1,1])posts.pole(r.color,X+k*8.5,y+3,z,.34,7);
  for(let j=0;j<26;j++)for(let k=0;k<2;k++)posts.box((j+k)%2?white:dark,X+(j-12.5)*.68,y+6+k*.68,z,.68,.68,.34);
  group.add(posts.mesh());
  return group;
}
export function tubeView(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.09,4600);
  const sky=weather(scene,()=>{},true),rider=sled();
  scene.fog.density=.005;
  const fir=new T.TextureLoader().load('fir.webp');fir.colorSpace=T.SRGBColorSpace;
  const shade=new T.Mesh(new T.CircleGeometry(1.18,24),new T.MeshBasicMaterial({color:0x112b57,transparent:true,opacity:.34}));
  scene.add(rider,shade);
  let layout,id=-1;
  return (s,renderer,aspect,reduced)=>{
    const {r,x,d,v,speed,height,air,vy}=s.tube;
    if(id!==r.id){
      if(layout){
        scene.remove(layout);
        layout.traverse(m=>{if(m.isMesh){m.geometry.dispose();if(!m.material.vertexColors)m.material.dispose();}});
      }
      id=r.id;layout=r.luge?lugePark(r,sky,fir):park(r,sky,fir);scene.add(layout);
      rider.visible=shade.visible=!r.luge;
      camera.up.set(0,1,0);
    }
    if(r.luge){
      layout.userData.draw(s.tube,camera,aspect,reduced);
      camera.updateProjectionMatrix();sky.set(s,camera);
      renderer.render(scene,camera);
      return;
    }
    const X=line(r,d)+x,Y=slope(r,d)+bank(x),Z=depth(r,d);
    const heading=Math.atan2(line(r,d+9)-line(r,d-9),depth(r,d-9)-depth(r,d+9));
    const pitch=Math.atan2(slope(r,d-2)-slope(r,d+2),depth(r,d-2)-depth(r,d+2));
    rider.position.set(X,Y+height+.065,Z);
    rider.rotation.set(-pitch+(air?vy*.036:height*.16),-heading-v*.028,-v*.019,'XYZ');
    shade.rotation.x=-Math.PI/2-pitch;shade.position.set(X,Y+.094,Z);
    shade.material.opacity=.34/(1+height*.36);
    camera.aspect=aspect;camera.fov=61+(reduced?0:speed*.26)+Math.max(0,1.39-aspect)*13;
    // Swing the chase camera over the crest with the tube. The normal
    // offset holds the framing steady when looking down a steep pitch.
    const back=6.1+speed*.04;
    camera.position.set(line(r,d-back)+x*.62,slope(r,d-back)+4.72*Math.cos(pitch)+height*.68,
      depth(r,d-back)-4.72*Math.sin(pitch));
    camera.lookAt(line(r,d+15)+x*.72,slope(r,d+15)+1.25+height*.45,depth(r,d+15));
    if(!reduced)camera.rotateZ(clamp(v*.006,-.069,.069));
    camera.updateProjectionMatrix();sky.set(s,camera);
    renderer.render(scene,camera);
  };
}
