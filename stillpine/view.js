import {lodgeView} from './lodge-view.js';
import {tubeView} from './tube-view.js';
import {frameBudget} from '../outdoors.js';
import * as T from './vendor/three.module.min.js';
import {clamp,ground,turn,direction,smooth} from './mountain.js';
import {weather} from './weather.js';
import {snow,woods} from './snow.js';
import {scenery} from './scenery.js';
import {rider,wildlife} from './life.js';

function tracks(scene){
  const limit=840,strip=new T.BufferGeometry(),pos=new Float32Array(limit*18);
  strip.setAttribute('position',new T.BufferAttribute(pos,3));
  const colors=new T.BufferAttribute(new Float32Array(limit*6*4),4);
  strip.setAttribute('color',colors);
  const marks=new T.Mesh(strip,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide}));
  marks.frustumCulled=false;scene.add(marks);
  const n=420,g=new T.BufferGeometry(),xyz=new Float32Array(n*3),v=new Float32Array(n*3),age=new Float32Array(n);
  g.setAttribute('position',new T.BufferAttribute(xyz,3));
  const dust=new T.Points(g,new T.PointsMaterial({color:0xe2f7ff,transparent:true,opacity:.67,size:.071,depthWrite:false}));
  dust.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      diffuseColor.a*=1.-smoothstep(.055,.50,length(gl_PointCoord-.5));
      #include <opaque_fragment>`);
  };
  dust.frustumCulled=false;scene.add(dust);
  let head=0,last=null,dot=0;
  return (s,dt)=>{
    const dx=Math.cos(s.yaw),dz=Math.sin(s.yaw);
    for(let k=0;k<n;k++){
      if(age[k]<=0)continue;
      age[k]-=dt;v[k*3+1]-=dt*9;
      for(let i=3*k;i<3*k+3;i++)xyz[i]+=v[i]*dt;
      if(age[k]<=0)xyz[k*3+1]=-800;
    }
    dust.visible=s.mode==='ski'&&s.speed>4;
    if(dust.visible&&!s.air){
      const {powder,ice}=s.snow;
      const spray=(4+Math.abs(s.steer)*32)*(1+powder-.8*ice);
      dust.material.size=.071+powder*.07-ice*.032;
      for(let i=0;i<Math.min(34,dt*s.speed*spray);i++){
        const k=dot++%n,side=(Math.random()-.5)*4-s.skid*s.speed*.31;
        xyz[k*3]=s.x-dz*.9;xyz[k*3+1]=s.y+.22;xyz[k*3+2]=s.z+dx*.9;
        age[k]=.28+Math.random()*.44;
        v[k*3]=dx*side;v[k*3+1]=Math.random()*(2.55+powder*1.6-ice);v[k*3+2]=dz*side;
      }
    }
    g.attributes.position.needsUpdate=true;
    if(s.mode!=='ski'||s.air){last=null;return;}
    if(last&&Math.hypot(s.x-last.x,s.z-last.z)<.4)return;
    // A sideways skid scuffs a wider, lighter strip than a clean edge.
    const slip=Math.abs(Math.sin(s.skid));
    const width=(s.board ? .37:.132)+slip*(s.board ? .86:.55);
    const fade=.39+.1*s.snow.powder-.21*s.snow.ice-.1*slip;
    const now={x:s.x,z:s.z,dx,dz,width,fade};
    if(last&&Math.hypot(now.x-last.x,now.z-last.z)<9){
      for(const offset of s.board?[0]:[-.19,.19]){
        let j=head++%limit*18;
        for(const id of [0,1,2,1,3,2]){
          const p=id>1?now:last,d=offset+(id%2-.5)*p.width;
          colors.setXYZW(j/3,.085,.23,.37,p.fade);
          const point={x:p.x+d*p.dx,z:p.z+d*p.dz};
          pos[j++]=point.x;pos[j++]=ground(point)+.044;pos[j++]=point.z;
        }
      }
      colors.needsUpdate=strip.attributes.position.needsUpdate=true;
    }
    last=now;
  };
}

export function world(canvas){
  const mobile=matchMedia('(max-width:900px),(pointer:coarse)').matches;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const renderer=new T.WebGLRenderer({canvas,antialias:!mobile,powerPreference:'high-performance'});
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.07,4600);
  const render=()=>renderer.render(scene,camera);
  const light=weather(scene,render);
  const groundMesh=snow(scene,light.uniforms,mobile),forest=woods(scene,light.uniforms,mobile,render);
  const details=scenery(scene),person=rider(scene,camera),animals=wildlife(scene),powder=tracks(scene);
  let level,look,heading,lodge,tube;
  const budget=frameBudget(mobile,resize);
  function draw(s,dt=0){
    budget.sample(dt);
    if(s.mode==='lodge')return (lodge??=lodgeView())(s,renderer,camera.aspect,reduced);
    if(s.mode==='tube')return (tube??=tubeView())(s,renderer,camera.aspect,reduced);
    const ski=s.mode==='ski'||s.mode==='hit',lift=s.mode==='lift',third=ski&&!s.first;
    const {r,side,tr}=s.loc;
    const pipe=tr.kind==='Halfpipe'&&Math.abs(side)<19&&r>156&&r<1320;
    // Frame the pipe from inside the transition. Keep the horizon steady
    // when the board reverses direction or spins above the lip.
    const follow=pipe&&third?direction(tr,r)+clamp(side*.033,-.39,.39):s.yaw;
    if(!dt||heading===undefined||!ski)heading=follow;
    heading+=turn(follow-heading)*Math.min(dt*7,1);
    const h=heading+s.angle;
    const back=third?(pipe?6.6:5.3)+s.speed*.039:0;
    let target=third ? .315:lift?-.105:ski ? .226:.102;
    const above=s.y+(lift ? .92:third?4.01:1.66);
    const x=s.x-Math.sin(h)*back,z=s.z+Math.cos(h)*back;
    const y=Math.max(above,ground({x,z})+1.62);
    if(level===undefined||!dt||Math.abs(y-level)>12)level=y;
    level+=(y-level)*Math.min(1,dt*(s.air?13:8));
    if(tr.face===4&&!lift){
      const ahead=ground({x:s.x+Math.sin(h)*20,z:s.z-Math.cos(h)*20});
      const pitch=Math.atan2(ground(s)-ahead,20);
      const weight=smooth(.37,.75,pitch);
      target+=weight*(third ? .31:.39);
    }
    if(third)target=Math.max(target,Math.atan2(level-s.y-.95,back)-.18);
    if(pipe&&third)target+=.105;
    const tilt=target-s.tilt;
    if(look===undefined||!dt)look=tilt;
    look+=(tilt-look)*Math.min(1,dt*16);
    camera.position.set(x,level,z);
    camera.rotation.set(-look,-h,(!reduced&&ski)?s.roll*.095:0,'YXZ');
    camera.fov=(s.zoom?31:60)+(ski&&!reduced?s.speed*.22:0)+Math.max(0,1.47-camera.aspect)*11;
    camera.updateProjectionMatrix();
    light.set(s,camera);groundMesh(x,z,s.hour);forest(x,z,back);
    details(s);person(s);animals(s);powder(s,dt);render();
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const ratio=budget.scale*Math.min(Math.sqrt(1900000/(w*h)),mobile?1.45:1.22,devicePixelRatio);
    renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false);
    camera.aspect=w/h;
  }
  resize();return {draw,resize};
}
