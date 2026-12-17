import * as T from './vendor/three.module.min.js';
import {pieces} from './scenery.js';
import {random} from './mountain.js';

// Two crossed banks of flame curl along the logs. Three octaves of moving
// density shape the flame tongues. Sparks rise on their own trajectories.
export function fire(scene,field,x,y,z,size,pit=false){
  const rig=new T.Group();scene.add(rig);rig.position.set(x,y,z);rig.scale.setScalar(size);
  const logs=pieces(),coal=pieces(),rand=random(71);
  for(let j=0;j<40;j++){
    const X=(rand()-.5)*2.08,Z=(rand()-.5)*.93;
    coal.rock([0xff5915,0xffb328,0xbc2503,0x6a1001][j%4],X,.04,Z,.18,.097,.14,rand(),rand());
  }
  for(let i=0;i<6;i++){
    const b=(i-3)*.14;
    logs.rod(i%2?0x492015:0x291411,[-1,.14+rand()*.26,b],[1,.13+rand()*.31,-b],.13);
    for(let k=0;k<7;k++)coal.rod(0xf64a0d,[-.93+k*.3,.19,b+.128],[-.82+k*.3,.22,b+.128],.013);
  }
  rig.add(logs.mesh(),coal.mesh(true));
  const clock={value:0};
  const flame=new T.ShaderMaterial({
    uniforms:{field,clock},transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float clock;uniform sampler2D field;
    void main(){
      vec2 p=vec2(v.x,(v.y-clock*.84));
      float swirl=texture2D(field,p*.61+clock*.12).r-.5;
      p.x+=swirl*(.19+v.y*.42);
      float noise=.62*texture2D(field,p*vec2(2.37,.62)).r+
        .26*texture2D(field,p*vec2(5.2,1.22)-clock*.13).r+
        .12*texture2D(field,p*vec2(9.3,3.1)).r;
      float d=abs(v.x-.5+swirl*v.y*.17);
      float f=.98-v.y*1.23-d*d*3.84+1.67*(noise-.53);
      float a=smoothstep(.045,.29,f)*smoothstep(.0,.12,v.y)*(1.-smoothstep(.83,.98,v.y));
      vec3 color=mix(vec3(1.,.17,.01),vec3(1.,.64,.056),smoothstep(.12,.5,f));
      color=mix(color,vec3(1.,1.,.78),smoothstep(.37,.83,f));
      gl_FragColor=vec4(color,a);
    }`
  });
  for(const [width,h,dx,dz,yaw] of [[2.62,2.11,0,0,0],[1.72,1.65,-.23,.21,.34],[1.36,1.4,.34,.34,-.51],[1.35,1.67,0,0,1.57]]){
    const sheet=new T.Mesh(new T.PlaneGeometry(width,h),flame);
    sheet.position.set(dx,h/2+.012,dz);sheet.rotation.y=yaw;rig.add(sheet);
  }
  const embers=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(165),3);
  embers.setAttribute('position',pos);
  const spark=new T.Points(embers,new T.PointsMaterial({color:0xffc451,size:.021,transparent:true,depthWrite:false}));
  spark.frustumCulled=false;rig.add(spark);
  const lamp=new T.PointLight(0xff792b,14,8,1.72);
  lamp.position.set(x,y+size*.89,z+(pit?0:.72));scene.add(lamp);
  return t=>{
    clock.value=t;
    lamp.intensity=14+2*Math.sin(13*t)+2.2*Math.cos(7.24*t)+Math.sin(25*t);
    for(let i=0;i<55;i++){
      const age=(i*.618+t*(.31+i%8*.054))%1;
      pos.setXYZ(i,.7*Math.sin(i*64)+age*.17*Math.sin(t*4+i),age*(pit?2.97:1.95),Math.cos(i*15)*.31+.21);
    }
    pos.needsUpdate=true;
  };
}
