import {atmosphere,weatherField,reflection} from '../outdoors.js';
import * as T from './vendor/three.module.min.js';
import {waves, surface} from './race.js';

const palettes={
  atoll:[.182,0x007c88,0x27e8d1,0xbeeafb],
  metro:[.17,0x152651,0x597dab,0xffb68d],
  squall:[.128,0x082a3d,0x418888,0x98afbe]
};
const skyUV=`
uniform sampler2D sky;
uniform float base;
vec3 horizon(vec3 d){
  vec2 uv=vec2(.5+atan(d.x,-d.z)*.31831,base+asin(clamp(d.y,-1.,1.))*.955);
  return texture2D(sky,uv).rgb;
}`;
const output=`
#include <colorspace_fragment>
}`;

function rippleMap(){
  const n=256,pixels=new Uint8Array(n*n*4);
  const h=new Float32Array(n*n);
  for(let size=4;size<=128;size*=2){
    const seed=Float32Array.from({length:size*size},()=>Math.random()-.5);
    const val=(i,j)=>seed[(i%size)+size*(j%size)];
    for(let i=0;i<h.length;i++){
      const x=(i%n)*size/n,z=Math.floor(i/n)*size/n,a=Math.floor(x),b=Math.floor(z);
      const u=x-a,v=z-b;
      h[i]+=((1-u)*((1-v)*val(a,b)+v*val(a,b+1))+u*((1-v)*val(a+1,b)+v*val(a+1,b+1)))/Math.sqrt(size);
    }
  }
  for(let i=0;i<h.length;i++){
    pixels[i*4]=128+650*(h[i] - h[i%n===255?i-255:i+1]);
    pixels[i*4+1]=128+650*(h[i]-h[(i+n)%h.length]);
    pixels[i*4+2]=128+240*h[i];
    pixels[i*4+3]=255;
  }
  const t=new T.DataTexture(pixels,n,n);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;
  return t;
}

// A top-down map of the actual islands, marina and buoys supplies local
// depth, contact foam and tinted reflections without a second scene pass.
function coastline(){
  const map=document.createElement('canvas');
  map.width=map.height=768;
  const ctx=map.getContext('2d');
  const tex=new T.CanvasTexture(map);tex.flipY=false;
  return {tex,paint(spots,markers){
    ctx.fillStyle='black';ctx.fillRect(0,0,768,768);
    const stamp=(x,z,r,c)=>{
      const u=x+176,v=z+496;
      const ink=ctx.createRadialGradient(u,v,0,u,v,r);
      ink.addColorStop(0,c);ink.addColorStop(.5,c);ink.addColorStop(1,'transparent');
      ctx.fillStyle=ink;ctx.fillRect(u-r,v-r,r*2,r*2);
    };
    for(const p of spots)stamp(p.x,p.z,p.radius*1.68,'#f00000');
    for(const p of markers)stamp(p.x,p.z,2.36,p.side>0?'#0000ff':'#00ff00');
    tex.needsUpdate=true;
  }};
}

export function sea(scene,mobile,refresh){
  const skies={},shore=coastline();
  for(const k of Object.keys(palettes)){
    const tex=new T.TextureLoader().load(k+'.jpg',refresh);
    tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.MirroredRepeatWrapping;
    skies[k]=tex;
  }
  const mirror=reflection(T,mobile,0);
  const uniforms={...mirror.uniforms,racing:{value:0},field:weatherField(T,refresh),shore:{value:shore.tex},sun:{value:new T.Vector3()},
    tint:{value:new T.Color()},storm:{value:0},sky:{value:null},base:{value:0},clock:{value:0},chop:{value:0},
    ripple:{value:rippleMap()},deep:{value:null},shallow:{value:null},mist:{value:null},
    shadows:{value:Array.from({length:6},()=>new T.Vector3())}};
  const dome=new T.Mesh(new T.SphereGeometry(800,48,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms,
    vertexShader:`varying vec3 dir;
    void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:skyUV+atmosphere+`
    uniform vec3 sun,tint; uniform float clock,storm;
    varying vec3 dir;
    void main(){vec3 ray=normalize(dir);
      vec3 c=clouds(horizon(ray),ray,sun,clock,tint,storm);
      float spot=length(ray-sun);
      c+=tint*(1.-storm)*(.16*exp(-spot*5.)+.66*exp(-spot*23.)+1.-smoothstep(.018,.022,spot));
      gl_FragColor=vec4(c,1.);`+output
  }));
  dome.renderOrder=-10;scene.add(dome);
  // Concentrate the mesh close to the rider while keeping an unbroken horizon.
  const g=new T.PlaneGeometry(2,2,mobile?130:216,mobile?130:216);
  const bend=x=>x*(39+615*x**6);
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setXYZ(i,bend(p.getX(i)),0,-bend(p.getY(i)));
  const water=new T.Mesh(g,new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,
    vertexShader:`
    uniform float clock,chop;
    varying vec3 pos;
    varying vec2 slope;
    void wave(vec2 k,float rate,float amp){
      float a=dot(k,pos.xz)-clock*rate;
      pos.y+=amp*sin(a);
      slope+=k*amp*cos(a);
    }
    void main(){
      pos=(modelMatrix*vec4(position,1.)).xyz;
      slope=vec2(0.);
      ${waves.map(([x,z,w,a])=>'wave(vec2('+x+','+z+'),'+w+','+a+');').join('\n')}
      pos.y*=chop;slope*=chop;
      gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
    }`,
    fragmentShader:skyUV+atmosphere+mirror.glsl+`
    varying vec3 pos;
    varying vec2 slope;
    uniform sampler2D ripple,shore;uniform float racing;
    uniform vec3 sun,tint;
    uniform float storm;
    uniform vec3 deep,shallow,mist,shadows[6];
    uniform float clock,chop;
    void main(){
      vec3 v=cameraPosition-pos;
      float dist=length(v);
      v/=dist;
      vec3 a=texture2D(ripple,pos.xz*.038+clock*vec2(.009,-.022)).rgb;
      vec3 b=texture2D(ripple,pos.zx*vec2(.094,.062)+clock*vec2(.016,.013)).rgb;
      vec3 c=texture2D(ripple,pos.xz*.007).rgb;
      vec2 wind=texture2D(field,pos.xz*vec2(.011,.024)+clock*vec2(-.014,.018)).gb-.5;
      vec2 n=slope+(.23+.08*chop)*(a.xy+b.yx-1.)+.15*wind;
      vec2 shoreUV=(pos.xz+vec2(176.,496.))/768.;
      float shallows=texture2D(shore,shoreUV).r*racing;
      vec3 shoreColor=texture2D(shore,shoreUV+(-v.xz*4.2+n*6.)/768.).rgb*racing;
      vec3 normal=normalize(vec3(-n.x,1.,-n.y));
      vec3 r=reflect(-v,normal);
      r.y=abs(r.y);
      float facing=clamp(dot(v,normal),0.,1.);
      float fresnel=.055+.74*pow(1.-facing,3.1);
      float light=clamp(.32+.35*pos.y+.8*(c.b-.5)+.13*(a.b+b.b)-.27*dot(n,vec2(1.,1.)),0.,1.);
      float shoal=smoothstep(.01,.55,shallows);
      vec3 color=mix(deep,shallow,clamp(light*light+.45*shoal+.19*c.b,0.,1.));
      float caustic=1.-smoothstep(.0,.046,abs(a.b-b.b+.09*wind.x));
      color+=shallow*shoal*.27*caustic*(1.-storm);
      float shadow=cloudCover(pos.xz,clock);
      color*=1.-shadow*.16;
      vec3 reflected=horizon(r);
      reflected=mix(reflected,deep*.48,.74*shoreColor.r);
      reflected=mix(reflected,vec3(1.,.08,.012),shoreColor.g);
      reflected=mix(reflected,vec3(1.,.625,.025),shoreColor.b);
      reflected=reflectedScene(reflected,vec3(pos.x,0.,pos.z),n*vec2(.059,.118));
      color=mix(color,reflected,fresnel);
      float spec=max(dot(r,sun),0.);
      color+=tint*(1.-storm*.86)*(pow(spec,690.)*2.72+.29*pow(spec,54.)+.067*pow(spec,9.));
      float crest=pos.y/(.31+chop)+.56*(a.b+b.b-.64);
      float lace=abs(a.b+b.b-.97);
      float white=smoothstep(.88,1.25,crest)*smoothstep(.06,.29,lace+.18*c.b);
      float curl=shallows+.085*sin(clock*1.9+pos.x*.38+pos.z*.15)+.14*(a.b-.5);
      float foam=smoothstep(.26,.52,curl)*(1.-smoothstep(.57,.94,curl));
      white=max(white,foam*(.3+.63*smoothstep(.02,.12,lace)));
      color=mix(color,vec3(.87,.99,1.),white*.91);
      for(int i=0;i<6;i++){
        vec3 d=pos-shadows[i];
        color*=.43+.57*smoothstep(.1,4.,dot(d,d));
      }
      color=mix(color,mist,smoothstep(62.,520.,dist)*.7);
      gl_FragColor=vec4(color,1.);`+output
  }));
  water.frustumCulled=false;scene.add(water);
  return {
    uniforms,
    reflect(renderer,camera){mirror.draw(renderer,scene,camera,water,dome);},
    set(t,land){
      shore.paint(land.spots,land.buoys);
      const urban=t.sky==='metro',storm=t.sky==='squall';
      uniforms.storm.value=storm ? .88:0;
      uniforms.sun.value.set(urban ? .46:.37,urban ? .15:.345,-1).normalize();
      uniforms.tint.value.set(urban?0xffad6e:storm?0xb7d9ef:0xfff4d9);
      const [base,deep,shallow,mist]=palettes[t.sky];
      uniforms.sky.value=skies[t.sky];uniforms.base.value=base;
      uniforms.chop.value=t.chop;
      uniforms.deep.value=new T.Color(deep);uniforms.shallow.value=new T.Color(shallow);
      if(t.index===2)uniforms.deep.value.set(0x00588e);
      if(t.index===5)uniforms.deep.value.set(0x063661);
      uniforms.mist.value=new T.Color(mist);
      scene.fog=new T.FogExp2(mist,.0037);
    },
    update(camera,r,garage){
      uniforms.racing.value=garage?0:1;
      dome.position.copy(camera.position);
      water.position.set(camera.position.x,0,camera.position.z);
      uniforms.clock.value=r.time;
      for(const b of r.riders)uniforms.shadows.value[b.i].set(b.x,b.y,b.z);
    }
  };
}

// Leave a curving ribbon on the actual surface behind each craft.
export function spray(scene,mobile){
  const count=mobile?640:1550,life=new Float32Array(count),vel=new Float32Array(count*3);
  const g=new T.BufferGeometry(),xyz=new Float32Array(count*3);
  g.setAttribute('position',new T.BufferAttribute(xyz,3));
  g.setAttribute('life',new T.BufferAttribute(life,1));
  const dots=new T.Points(g,new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{scale:{value:540}},
    vertexShader:`attribute float life; varying float l; uniform float scale;
    void main(){l=life; vec4 v=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*v;gl_PointSize=clamp((.09+.14*life)*scale/max(1.,-v.z),1.,42.);}`,
    fragmentShader:`varying float l;
    void main(){float a=length(gl_PointCoord-.5);
    gl_FragColor=vec4(.9,.99,1.,smoothstep(.0,.5,l)*(.78-.78*smoothstep(.06,.5,a)));}`
  }));
  dots.frustumCulled=false;scene.add(dots);
  const steps=34,xz=new Float32Array(6*steps*3*3),index=[],uv=[];
  for(let i=0;i<6*steps;i++){
    const k=i*3;
    for(let j=0;j<3;j++)uv.push(j*.5,(i%steps)/(steps-1));
    if(i%steps!==steps-1)for(let j=k;j<k+2;j++)index.push(j,j+1,j+3,j+3,j+1,j+4);
  }
  const ribbon=new T.BufferGeometry();
  ribbon.setAttribute('position',new T.BufferAttribute(xz,3));
  ribbon.setAttribute('uv',new T.Float32BufferAttribute(uv,2));ribbon.setIndex(index);
  const trail=new T.Mesh(ribbon,new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:{time:{value:0},noise:{value:rippleMap()}},
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform float time;uniform sampler2D noise;
    void main(){float f=abs(v.x-.5)*2.;
      float a=texture2D(noise,vec2(v.x,v.y*4.-time*2.)).b;
      gl_FragColor=vec4(.83,.99,1.,(1.-v.y)*smoothstep(.18,.75,a+.13*sin(19.*f))*(1.-smoothstep(.65,1.,f)));}`
  }));
  trail.frustumCulled=false;scene.add(trail);
  let ptr=0,last=0;
  const history=Array.from({length:6},()=>[]);
  return (r,dt,height)=>{
    if(r.time<last||!r.time){life.fill(0);history.forEach(h=>h.length=0);last=0;}
    dots.visible=trail.visible=r.time>0;
    if(!dots.visible)return;
    dots.material.uniforms.scale.value=height;
    trail.material.uniforms.time.value=r.time;
    for(let j=0;j<count;j++){
      if(life[j]<=0)continue;
      const k=j*3;life[j]-=dt;vel[k+1]-=dt*13;
      for(let a=k;a<k+3;a++)xyz[a]+=vel[a]*dt;
    }
    for(const b of r.riders){
      const h=history[b.i],dx=Math.sin(b.h),dz=-Math.cos(b.h),power=b.speed/35;
      const splash=r.time-b.splash<.18;
      if(!b.air&&!b.ramp){
        const n=Math.min(.05,dt)*(b.i?230:1000)*power*(splash?2:1);
        for(let j=0;j<n;j++){
          const k=ptr*3,side=Math.random()<.5?-1:1,fan=(Math.random()**2)*side;
          life[ptr]=.25+.45*Math.random();
          xyz[k]=b.x-dx*1.55-dz*fan*.86;xyz[k+1]=b.y+.13;xyz[k+2]=b.z-dz*1.55+dx*fan*.86;
          vel[k]=-dx*4-dz*fan*9;vel[k+1]=(splash?10:4.7)*Math.random()*power;vel[k+2]=-dz*4+dx*fan*9;
          ptr=(ptr+1)%count;
        }
      }
      if((r.time-last>=.029||!h.length)&&!b.finish){
        h.unshift({x:b.x-dx*1.4,z:b.z-dz*1.4,dx,dz,on:!b.air&&!b.ramp});
        if(h.length>steps)h.pop();
      }
      for(let j=0;j<steps;j++){
        const q=h[Math.min(j,h.length-1)];
        for(let m=-1;m<=1;m++){
          const k=(b.i*steps+j)*9+(m+1)*3,w=q?.on?m*(1+j*.161):0;
          if(!q)continue;
          const x=q.x-q.dz*w,z=q.z+q.dx*w;
          xz[k]=x;xz[k+1]=surface(x,z,r.time,r.track.chop)+.105;xz[k+2]=z;
        }
      }
    }
    if(r.time-last>=.029)last=r.time;
    g.attributes.position.needsUpdate=g.attributes.life.needsUpdate=ribbon.attributes.position.needsUpdate=true;
  };
}
