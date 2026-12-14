import {atmosphere,weatherField,reflection} from '../outdoors.js';
import * as T from './vendor/three.module.min.js';
import {imprint,tarmac} from './airfield.js';
import {V,add,group,mesh,ball,craft} from './models.js';
import {cascade} from './falls.js';
import {fleet} from './fleet.js';
import {addSafari} from './safari.js';
import {clamp,range} from './flight.js';
const {PI,sin,cos,abs}=Math;
const plain=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:opacity<1,opacity,side:T.DoubleSide,depthWrite:opacity===1});
const field=weatherField(T,()=>window.dispatchEvent(new Event('skyloaded')));
const skies=range(3).map(i=>{
  const map=new T.TextureLoader().load('sky'+i+'.jpg',()=>window.dispatchEvent(new Event('skyloaded')));
  map.wrapS=T.MirroredRepeatWrapping;return map;
});
const firs=new T.TextureLoader().load('firs.webp',()=>window.dispatchEvent(new Event('skyloaded')));
firs.colorSpace=T.SRGBColorSpace;
// Fold mirrored longitude before sampling so a rear view across ±π
// doesn't trigger a discontinuous mip level at the panorama seam.
const skyU=`float skyU(vec3 v){
  float u=.5+atan(v.x,-v.z)/3.14159;
  return 1.-abs(1.-abs(u));
}`;
// Blend the treeline and the terrain into the same distant range.
const horizon=`
  vec3 horizon(vec3 color,vec3 point){
    vec3 ray=point-cameraPosition;
    float fade=smoothstep(590.,1000.,length(ray))*smoothstep(12.,105.,point.y);
    vec2 view=vec2(skyU(ray),.21-.11*gold+asin(normalize(ray).y)/1.0472);
    return mix(color,texture2D(sky,view).rgb,fade);
  }`;
function panorama(scene,index,{time,solar,storm}){
  const mat=new T.ShaderMaterial({
    uniforms:{sky:{value:skies[index]},field,time,solar,storm},side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 dir;
    void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:atmosphere+`uniform sampler2D sky; varying vec3 dir;
    uniform float time,storm;
    uniform vec3 solar;
    ${skyU}
    void main(){
      vec3 n=normalize(dir);
      vec2 uv=vec2(skyU(n),${index===1?".10":".21"}+asin(n.y)/1.0472);
      vec3 rgb=texture2D(sky,uv).rgb;
      vec3 tint=${index===1?'vec3(1.,.647,.31)':'vec3(1.,.957,.88)'};
      rgb=clouds(rgb,n,solar,time,tint,storm);
      float sunGlow=length(n-solar);
      rgb+=tint*(1.-storm)*(.13*exp(-sunGlow*5.)+.34*exp(-sunGlow*22.)+1.-smoothstep(.019,.023,sunGlow));
      gl_FragColor=vec4(mix(rgb,vec3(.54,.71,.79),1.-smoothstep(-.16,.025,uv.y)),1.);
    }`
  });
  const shell=mesh(scene,new T.SphereGeometry(3200,48,24),mat);shell.renderOrder=-1;
  return shell;
}
function landscape(scene,c,sky,rand,small){
  const {r}=c, time={value:0};
  // Sample from the channel outwards, retaining detail at the lip of each cliff.
  const start=c.plane?-425:-225, length=c.end+825-start;
  const samples=small?60:86, rows=Math.ceil(length/(small?8:5));
  const land=new T.PlaneGeometry(1,1,2*samples,rows);
  const pos=land.attributes.position;
  for(let i=0;i<pos.count;i++){
    const f=(i%(2*samples+1)-samples)/samples, d=Math.floor(i/(2*samples+1))*length/rows+start;
    const x=c.center(d)+f*(c.glide?440+425*f**4:185+680*f**4);
    const y=c.floor(x,d);
    // Break up the bank and the cliff faces without touching the runway.
    const erosion=(sin(x*.46+d*.31)+.38*cos(x*.87-d*.66))*
      (y>18?Math.min(1.2,y*.014):y<0?Math.min(.52,-y*.31):0);
    pos.setXYZ(i,x,y+erosion,-d);
  }
  const faces=land.index.array;
  for(let i=0;i<faces.length;i+=3){
    const a=faces[i];faces[i]=faces[i+2];faces[i+2]=a;
  }
  land.computeVertexNormals();
  const noise=new T.DataTexture(Uint8Array.from({length:256*256},()=>rand()*255),256,256,T.RedFormat);
  noise.magFilter=T.LinearFilter;noise.minFilter=T.LinearMipmapLinearFilter;noise.generateMipmaps=true;
  noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.needsUpdate=true;
  // Bake soft canopy shadows once per location into terrain coordinates.
  const shade=document.createElement('canvas');shade.width=768;shade.height=2048;
  const ctx=shade.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,768,2048);
  const stamp=document.createElement('canvas');stamp.width=stamp.height=48;
  const brush=stamp.getContext('2d'),fade=brush.createRadialGradient(24,24,2,24,24,24);
  fade.addColorStop(0,'#000a');fade.addColorStop(.63,'#0006');fade.addColorStop(1,'#0000');
  brush.fillStyle=fade;brush.fillRect(0,0,48,48);
  function cast(x,d,length){
    ctx.save();ctx.translate(384+x,d+100);ctx.rotate(-.49);
    ctx.drawImage(stamp,-length*.34,-length*.36,length*1.42,length*.72);ctx.restore();
  }
  const shadows=new T.CanvasTexture(shade);shadows.flipY=false;
  const vertexShader=`varying vec3 wp; varying vec3 norm;
    void main(){norm=normal;wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`;
  const fragment=atmosphere+`
    varying vec3 wp; varying vec3 norm;
    uniform sampler2D tex,sky,shadows; uniform float time,level,gold;
    uniform vec3 haze,solar;uniform float storm;
    ${skyU}
    ${horizon}
    float n(vec2 uv){return texture2D(tex,uv).r;}
    vec3 fog(vec3 color){
      float d=distance(wp,cameraPosition);
      vec3 distant=mix(color,haze,smoothstep(0.,1120.,d)*.96);
      return horizon(distant,wp);
    }`;
  // Bake a shoreline/depth field from the same height function used by the
  // terrain and collision tests. Only the river needs high frequency detail.
  const bank=new Uint8Array(256*768);
  for(let j=0;j<768;j++)for(let i=0;i<256;i++){
    const d=start+(j+.5)*length/768;
    bank[j*256+i]=255*clamp((c.floor((i+.5)*2-256,d)+5)/6,0,1);
  }
  const depth=new T.DataTexture(bank,256,768,T.RedFormat);
  depth.magFilter=depth.minFilter=T.LinearFilter;depth.needsUpdate=true;
  const solar=sky===1?V(.421,.167,-.905).normalize():V(-.52,.48,-.89).normalize();
  const uniforms={field,depth:{value:depth},bounds:{value:new T.Vector2(start,length)},
    solar:{value:solar},storm:{value:sky===2 ? .84:0},shadows:{value:shadows},tex:{value:noise},sky:{value:skies[sky]},time,level:{value:r},gold:{value:+(sky===1)},haze:{value:new T.Vector3(...[ [.62,.79,.88],[.89,.63,.54],[.66,.64,.64] ][sky])}};
  const ground=mesh(scene,land,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:fragment+`
    void main(){
      vec3 N=normalize(norm);
      vec2 uv=wp.xz+wp.y*vec2(.42,.76);
      float hills=n(uv*.00043), grain=n(uv*.043), fine=n(uv*.0037);
      float detail=(hills*.45+grain*.24+fine*.31);
      vec3 grass=mix(vec3(.15,.32,.17),vec3(.66,.77,.35),smoothstep(.12,.91,detail));
      vec3 rock=mix(vec3(.25,.29,.31),vec3(.57,.53,.47),detail);
      if(level>1.5){
        grass=mix(vec3(.29,.23,.16),vec3(.9,.66,.38),detail);
        rock=mix(vec3(.48,.22,.17),vec3(.95,.53,.29),.35*detail+.65*n(vec2(wp.y*.00078+fine*.002,.5)));
      }
      float cliff=smoothstep(.12,.62,1.-N.y+grain*.16+wp.y*.001);
      vec3 color=mix(grass,rock,cliff);
      color=mix(vec3(.52,.485,.367)*(.72+fine*.59),color,smoothstep(-1.,2.,wp.y+fine*.9));
      color*=.61+.39*smoothstep(-1.,.77,wp.y+grain*.48);
      vec4 ridge=texture2D(field,uv*vec2(.004,.0016));
      float seam=texture2D(field,wp.xy*.008+ridge.r*.033).r;
      float steep=smoothstep(.26,.72,1.-N.y+.32*ridge.r);
      color*=1.+steep*(.72*(seam-.5)+.55*(ridge.r-.5));
      float frost=smoothstep(97.,159.,wp.y+31.*ridge.r-31.*seam);
      float cap=frost*smoothstep(.49,.86,N.y+.24*(ridge.r-.5)+.17*(fine-.5));
      if(level<1.5)color=mix(color,vec3(.81,.9,.99),cap);
      vec3 relief=normalize(N+vec3(ridge.g-.5,0.,ridge.b-.5)*(.11+.43*steep));
      float light=max(0.,dot(relief,solar));
      color*=vec3(.53,.6,.7)+light*vec3(.82,.73,.54);
      color*=.84+.27*detail+.115*n(uv*.31);
      color*=1.-.21*cloudCover(wp.xz,time);
      float bank=smoothstep(-1.3,.23,wp.y+.35*(grain-.5));
      float stoneBand=1.-smoothstep(-.34,2.08,wp.y+.66*(ridge.r-.5));
      color=mix(color,mix(vec3(.21,.19,.16),vec3(.52,.48,.39),bank)*(.54+seam*.9),stoneBand);
      vec2 suv=vec2((wp.x+384.)/768.,(100.-wp.z)/2048.);
      if(suv.x>0.&&suv.x<1.)color*=.43+.57*texture2D(shadows,suv).r;
      if(level>1.5)color*=.92+.15*n(wp.xy*.004)+.06*sin(wp.y*.63+fine*3.);
      color*=mix(vec3(1.),vec3(1.13,.78,.69),gold);
      gl_FragColor=vec4(fog(color),1.);
    }`}));
  const mirror=reflection(T,small,-1);
  const water=mesh(scene,c.plane?new T.PlaneGeometry(6800,6800):new T.PlaneGeometry(1850,c.end+1100),new T.ShaderMaterial({
    uniforms:{...uniforms,...mirror.uniforms},vertexShader,fragmentShader:fragment+mirror.glsl+`
    uniform sampler2D depth;
    uniform vec2 bounds;
    void main(){
      vec3 eye=normalize(wp-cameraPosition);
      vec2 a=texture2D(field,wp.xz*vec2(.023,.073)+time*vec2(.007,.083)).gb-.5;
      vec2 b=texture2D(field,wp.zx*vec2(.032,.019)+time*vec2(.037,-.012)).gb-.5;
      vec2 slope=(a+b.yx)*(.31+.18*storm);
      vec3 N=normalize(vec3(slope.x,1.,slope.y));
      vec3 ray=reflect(eye,N);
      float f=pow(1.-clamp(dot(-eye,N),0.,1.),3.);
      vec2 uv=vec2(skyU(ray),(.21-.11*gold)+asin(clamp(abs(ray.y),0.,1.))*.955);
      vec3 reflection=reflectedScene(texture2D(sky,uv).rgb,wp,slope*vec2(.053,.14));
      vec2 coord=vec2(wp.x/512.+.5,(-wp.z-bounds.x)/bounds.y);
      float shallows=texture2D(depth,coord).r*step(abs(wp.x),255.);
      float foam=smoothstep(.5,.72,shallows+.25*a.y+.087*sin(time*2.+wp.z));
      float shaft=cloudCover(wp.xz,time);
      vec3 water=mix(vec3(.02,.274,.338),vec3(.08,.77,.692),.16+shallows+.36*a.x+.21*b.y);
      water=mix(water,vec3(.174,.19,.24),gold*.56);
      water=mix(water,reflection,.173+.67*f)*(1.-shaft*.18);
      float spec=max(0.,dot(ray,solar));
      vec3 glint=mix(vec3(1.,.98,.85),vec3(1.,.528,.131),gold);
      water+=glint*(1.-storm*.72)*(pow(spec,390.)*2.+.43*pow(spec,39.)+.103*pow(spec,7.));
      water*=1.-.31*shallows;
      water+=foam*(.061+.29*smoothstep(.12,.29,abs(a.x-b.y)));
      gl_FragColor=vec4(fog(water),1.);
    }`}),0,-1,-c.end/2-200);
  water.rotation.x=-PI/2;
  return {ground,water,time,cast,shadows,mirror};
}
function populate(scene,c,rand,small,cast,model,uniforms){
  const noise=uniforms.tex.value;
  // Static scenery is batched by geometry, including ropeside spectators and runway markings.
  const batches=new Map(),dummy=new T.Object3D(), obstacles=[];
  const shapes={cube:new T.BoxGeometry(),fir0:new T.PlaneGeometry(),fir1:new T.PlaneGeometry(),rock:new T.DodecahedronGeometry(.55),disc:new T.CylinderGeometry(.5,.5,1,8)};
  function put(type,color,x,y,d,w,h,l,angle=0){
    dummy.position.set(x,y,-d);dummy.scale.set(w,h,l);dummy.rotation.set(0,angle,0);dummy.updateMatrix();
    if(!batches.has(type))batches.set(type,[]);
    batches.get(type).push([dummy.matrix.clone(),new T.Color(color)]);
  }
  const {r}=c;
  for(let v=0;v<2;v++){
    const uv=shapes['fir'+v].attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setX(i,(uv.getX(i)+v)*.5);
  }
  for(let i=0;i<(small?3400:6300);i++){
    const d=rand()*(c.end+620)-80, u=(rand()-.5)*(c.glide?945:r===2?430:825),x=c.center(d)+u;
    const y=c.floor(x,d);
    if(c.glide&&(y>76||Math.hypot(x-c.finish,d-c.end)<c.width+65))continue;
    if(abs(u)<(c.drone?36:Math.min(57,c.wall*.76))||y<1||c.glide&&d<12)continue;
    if(r===2&&rand()<.77||rand()<.13){
      const a=rand()*8+2;
      cast(x,d,a);
      if(c.glide||abs(u)<76)obstacles.push({x,d,y:y+a*.64,w:a*.54,rock:true});
      put('rock',r===2?0xae593a:0x777567,x,y,d,a,a*1.26,a*.95,rand()*5);
      continue;
    }
    if(y>12&&(abs(c.floor(x+2,d)-y)>5||abs(c.floor(x,d+2)-y)>5))continue;
    const h=7+rand()*19,fall=r===1&&rand()<.48;
    const col=new T.Color(fall?0xffa84d:0xb4e5e8).multiplyScalar(.86+rand()*.66);
    const a=rand()*PI;
    for(let j=0;j<2;j++)put('fir'+j,col,x,y+h*.445,d,h*.59,h,1,a+PI/2*j);
    cast(x,d,h);
    if(c.glide||abs(u)<77)obstacles.push({x,d,y:y+h,w:h*.18});
  }
  // Eroded gravel bars. Use a separate repeatable sequence so decorative
  // stones never move a gameplay obstacle or a safari encounter.
  let state=1423;
  const pebble=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
  for(let d=c.drone?0:192;d<c.end-(c.drone?0:126);d+=4+pebble()*11){
    const side=pebble()>.5?1:-1;
    const bank=c.center(d)+(c.drone?31*side:sin(.012*d)*15+16*side);
    for(let k=0;k<(small?3:6);k++){
      const x=bank+pebble()*3-1.5,z=d+pebble()*6;
      const y=c.floor(x,z);
      if(y>1.69||y<-2.8)continue;
      const size=.37+pebble()*1.78;
      put('rock',r===2?0x955036:k%2?0x807367:0x505054,x,y,z,size*1.74,size,size,pebble()*6);
    }
  }
  if(!c.drone){
    function runway(x,d,w){
      tarmac(scene,x,d,w,noise);
      for(let i=-8;i<=8;i++){
        put('cube',0xfff6dd,x,.15,d+i*10,.72,.03,5);
        for(let s of [-1,1]){
          if(abs(i)>6)for(let j=1;j<=4;j++)put('cube',0xffffff,x+s*w*j*.18,.157,d+i*10,w*.09,.04,9);
          put('disc',0x303d49,x+s*w,.19,d+i*10,.55,.36,.55);
          put('disc',0xffb521,x+s*w,.41,d+i*10,.36,.32,.36);
          put('disc',0xfff6be,x+s*w,.63,d+i*10,.29,.18,.29);
        }
      }
      for(let s of [-1,1])put('cube',0xffffff,x+s*(w-1),.16,d,.4,.05,174);
    }
    if(c.plane){runway(0,63,17);runway(c.finish,c.end,c.width)}
    else for(let j=0;j<5;j++){
      const m=mesh(scene,new T.CircleGeometry(c.width*(1-j*.19),64),plain(j%2?0xfffce7:0xff4827),c.finish,.15+j*.035,-c.end);
      m.rotation.x=-PI/2;
    }
    if(c.glide){
      for(let j=0;j<32;j++)put('cube',[0x956346,0xb3825b,0xa57455,0xad7a4f][j%4],0,c.height-.07,j*.55-7,15,.22,.53);
      for(const side of [-1,1]){
        put('cube',0xffe5a3,7*side,c.height+.06,1.5,.24,.04,17.6);
        put('disc',0xeeeeee,8*side,c.height+1.7,6,.1,3.4,.1);
        put('cube',0xff4a20,8.8*side,c.height+3.15,6,1.6,.64,.06);
      }
    }
    for(let s of [-1,1]){
      const x=c.finish+s*(c.width+5);
      for(let i=0;i<22+24*r;i++){
        let a=x+s*rand()*4,d=c.end+rand()*44-22;
        put('cube',0x193358,a,.57,d,.56,1.15,.4);
        put('cube',[0xe84629,0x25c4d1,0xffca35,0xeeeeee][i%4],a,1.64,d,.85,1,.56);
        put('rock',0xffbc87,a,2.41,d,.6,.63,.61);
      }
      for(let i=-2;i<=2;i++){
        put('disc',0xfdf6dc,x,5,c.end+i*14,.23,10,.23);
        put('cube',0xff5414,x+s*2,9,c.end+i*14,4,2,.22);
      }
      if(c.plane){
        for(const d of [11,46,81,116]){
          if(s>0&&d===81)continue;
          const hangar=model(scene,'hangar');
          hangar.position.set(s*46,0,-d);
          hangar.rotation.y=-s*PI/2;
          put('cube',0x767a77,s*33,.009,d,29,.022,26);
          put('cube',0xffcc64,s*27,.029,d,19,.018,.22);
          obstacles.push({x:s*46,d,y:11.6,w:11});
          imprint(scene,hangar,52);
        }
        const tower=model(scene,'tower');
        const d=s>0?81:c.end+26;
        tower.position.set(s>0?41:c.finish-44,0,-d);
        obstacles.push({x:tower.position.x,d,y:25,w:5});
        imprint(scene,tower,56);
      }
    }
  }
  for(const [type,data] of batches){
    const instances=new T.InstancedMesh(shapes[type],type.startsWith('fir')
      ?new T.MeshBasicMaterial({map:firs,alphaTest:.34,side:T.DoubleSide})
      :new T.MeshLambertMaterial(),data.length);
    if(type.startsWith('fir')||type==='rock'){
      instances.material.onBeforeCompile=shader=>{
        shader.uniforms.sky=uniforms.sky;
        shader.uniforms.gold=uniforms.gold;
        shader.vertexShader='varying vec3 ridgePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nridgePoint=(instanceMatrix*vec4(position,1.)).xyz;');
        shader.fragmentShader=`varying vec3 ridgePoint;uniform sampler2D sky;uniform float gold;
          ${skyU}
          ${horizon}
        `+shader.fragmentShader.replace('#include <fog_fragment>',
          '#include <fog_fragment>\ngl_FragColor.rgb=horizon(gl_FragColor.rgb,ridgePoint);');
      };
    }
    data.forEach(([matrix,color],i)=>{instances.setMatrixAt(i,matrix);instances.setColorAt(i,color)});
    scene.add(instances);
  }
  return obstacles;
}
function ring(scene,c,{x,y,d}){
    const root=group(scene,x,y,-d);
    if(c.dive)root.rotation.x=-PI/2;
    root.scale.setScalar(c.radius);
    for(const [size,color,alpha] of [[.102,0xff7900,.16],[.061,0xff7100,1],[.029,0xffed58,1]]){
      mesh(root,new T.TorusGeometry(1,size,8,80),plain(color,alpha),0,0,size===.029?.047:0);
    }
    for(let j=0;j<8;j++){
      const a=j*PI/4;
      mesh(root,new T.TorusGeometry(1,.067,8,5,.125),plain(0xfffef2)).rotation.z=a-.062;
    }
    return root;
}

// Small, soft white motes drift upwards in loose strands. At a distance
// they fade into the haze, leaving the pilot to spot them on approach.
function thermalView(scene,lift){
  const count=126;
  const geo=new T.BufferGeometry();
  const pos=new T.BufferAttribute(new Float32Array(count*3),3);
  geo.setAttribute('position',pos);
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying float fade;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        float dist=length(v.xyz);
        fade=(1.-smoothstep(125.,325.,dist))*smoothstep(4.,28.,dist)
          *smoothstep(0.,30.,position.y)*(1.-smoothstep(285.,326.,position.y));
        gl_PointSize=clamp(420./max(1.,dist),2.2,6.);
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`varying float fade;
      void main(){
        float alpha=1.-smoothstep(.11,.50,length(gl_PointCoord-.5));
        gl_FragColor=vec4(1.,1.,1.,alpha*fade*.65);
      }`
  });
  const wisps=add(scene,new T.Points(geo,mat),lift.x,0,-lift.d);
  wisps.frustumCulled=false;
  return (s,preview)=>{
    wisps.visible=!preview&&Math.hypot(s.x-lift.x,s.d-lift.d)<385;
    if(!wisps.visible)return;
    for(let i=0;i<count;i++){
      const t=(i*23.9+s.t*(7+i%5))%lift.top;
      const angle=2.094*(i%3)+t*.035+s.t*.18;
      const r=lift.radius*(.34+.18*sin(t*.068+i%3));
      pos.setXYZ(i,r*cos(angle)+5*sin(7*i),t,r*sin(angle)+6*cos(5*i));
    }
    pos.needsUpdate=true;
  };
}

function wildlife(scene,c,sky,rand,model,noise,time){
  const targets=[], animations=[];
  function target(name,x,y,d,size,value,animate){
    const obj=group(scene,x,y,-d);
    const t={name,obj,size,value,action:0};
    targets.push(t);
    if(animate)animations.push(time=>{t.action=animate(obj,time)});
    return obj;
  }
  if(sky===1){
    const sun=target('Alpine sunset',0,0,0,46,24);
    sun.userData.sky=true;
  }
  for(let i=0;i<4;i++){
    const d=174+i*327,x=c.center(d)+(i%2?1:-1)*(c.drone?26:104),y=c.glide?[118,192,139,240][i]:[79,104,65,96][i];
    const b=target(['Fire balloon','Blue balloon','Sunburst','Rose balloon'][i],x,y,d,34,16,(obj,t)=>{
      obj.position.x=x+sin(t*.17+i)*15;obj.position.y=y+cos(t*.24+i)*7;
      obj.rotation.y=t*.13;return Math.max(0,sin(t*1.8));
    });
    const fabric=[0xf63817,0x0069aa,0xffb30b,0xcd254e][i];
    model(b,'balloon',fabric);
    const fire=ball(b,plain(0xffdc56),0,-13.7,0,.68,1,.68);
    animations.push(t=>fire.scale.y=1+sin(t*1.8));
  }
  if(c.drone){
    for(let i=0;i<5;i++){
      const d=104+243*i, x=c.center(d),wings=[];
      const bird=target('Golden eagle',x,49,d,7,30,(obj,t)=>{
        const phase=t*3.3;
        obj.position.x=x+sin(t*.39+i)*23;
        obj.position.y=49+sin(t*.54)*6;
        obj.position.z=-d+10*cos(t*.39+i);
        obj.rotation.z=.32*sin(t*.39+i);
        obj.rotation.y=Math.atan2(-23*Math.cos(t*.39+i),10*Math.sin(t*.39+i));
        obj.rotation.x=.12*cos(t*.54);
        head.rotation.y=.29*sin(t*.85);
        wings.forEach((w,j)=>w.rotation.z=(j?1:-1)*(.25+.63*sin(phase)));
        return (sin(phase)+1)*.5;
      });
      const eagle=model(bird,'eagle'),head=eagle.getObjectByName('head');
      wings.push(eagle.getObjectByName('wing-1'),eagle.getObjectByName('wing1'));
    }
    for(let i=0;i<4;i++){
      let d=210+296*i;
      const boat=target('River racer',0,1,d,10,25,(obj,t)=>{
        // Follow the river tangent throughout the stroke, including a turn at each bend.
        const phase=t*.24,dist=d+30*sin(phase);
        obj.position.set(c.center(dist)+9*sin(t*.5),.48,-dist);
        const dx=(c.center(dist+1)-c.center(dist-1))*3.6*cos(phase)+4.5*cos(t*.5);
        obj.rotation.y=Math.atan2(-dx,7.2*cos(phase));
        obj.rotation.z=.07*sin(t*3);
        paddle.rotation.z=sin(t*3)*.58;
        paddle.rotation.y=.42*cos(t*3);
        return abs(sin(t*3));
      });
      const paddle=model(boat,'kayak').getObjectByName('paddler');
      const wake=mesh(boat,new T.PlaneGeometry(9,12),new T.ShaderMaterial({
        transparent:true,depthWrite:false,uniforms:{time,grain:{value:noise}},
        vertexShader:`varying vec2 v;
          void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader:`varying vec2 v;uniform sampler2D grain;uniform float time;
          void main(){
            float t=1.-v.y;
            float fleck=texture2D(grain,vec2(v.x*.21,t*.32-time*.16)).r;
            float ripple=abs(abs(v.x-.5)-.062-t*.334+.052*(fleck-.5));
            float line=1.-smoothstep(.002,.036+t*.102,ripple);
            gl_FragColor=vec4(.85,1.,1.,line*fleck*(1.-t)*smoothstep(.0,.18,t));
          }`
      }),0,-1.37,2.89);
      wake.rotation.x=-PI/2;
      animations.push(()=>{wake.rotation.y=boat.rotation.z});
    }
    for(let i=0;i<3;i++){
      const d=338+366*i,sign=i%2?-1:1,x=c.center(d)+sign*31;
      const casc=target('Waterfall',x,24,d,54,22);
      casc.rotation.y=sign*.91;
      casc.scale.x=sign;
      cascade(casc,model,noise,time,c.r);
    }
  }
  if(c.drone)addSafari(scene,c,target,animations,model);
  return {targets,animate:(t,d)=>animations.forEach(fn=>fn(t,d))};
}

export function build(c,small){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.18,3800);
  const sky=c.drone?[1,0,2][c.r]:c.r;
  let seed=87+c.r;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

  scene.fog=new T.Fog([0x9ecaeb,0xe3a18a,0xa7a3a3][sky],30,1040);
  add(scene,new T.HemisphereLight(sky===1?0xffe3e7:0xdeeeff,0xb89b85,1.66));

  const {ground,water,time,cast,shadows,mirror}=landscape(scene,c,sky,rand,small);
  const uniforms=ground.material.uniforms;
  const shell=panorama(scene,sky,uniforms);
  const key=new T.DirectionalLight(sky===1?0xffae65:sky===2?0xd3e7ff:0xfff1ce,sky===2?1.52:2.82);
  key.position.copy(uniforms.solar.value);
  scene.add(key);
  add(scene,new T.DirectionalLight(sky===1?0xffcee0:0xb9dbff,.86),23,18,39);
  const noise=uniforms.tex.value;
  const model=fleet(skies[sky],noise);
  const obstacles=populate(scene,c,rand,small,cast,model,ground.material.uniforms);
  const gates=c.drone?[]:c.gates.map(g=>ring(scene,c,g));
  const thermals=c.thermals.map(lift=>thermalView(scene,lift));
  const pilot=craft(scene,c,model), {targets,animate}=wildlife(scene,c,sky,rand,model,noise,time);
  const shadow=c.plane?imprint(scene,pilot.children[0],17,1.58):mesh(scene,new T.CircleGeometry(1,24),plain(0x071323,.42));
  shadow.rotation.x=-PI/2;
  const rain=group(scene);
  if(c.r===2){
    const points=[];
    for(let i=0;i<(small?210:480);i++){
      let x=rand()*68-34,y=rand()*42-21,z=rand()*68-34;
      points.push(V(x,y,z),V(x+.08,y-.8,z+.29));
    }
    rain.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0xe7f4ff,transparent:true,opacity:.36})));
  }
  function pose(s,preview){
    const data=pilot.userData;
    time.value=s.t;animate(s.t,s.d);
    for(const update of thermals)update(s,preview);
    if(c.plane)water.position.set(s.x,-1,-s.d);
    gates.forEach((g,i)=>{
      if(c.plane)g.visible=!preview&&!s.collected[i];
      else if(c.glide){
        g.visible=!preview&&!s.collected[i];
        const target=c.gates[i];
        const dx=s.x-target.x,dz=target.d-s.d;
        if(Math.hypot(dx,dz)>c.radius)g.rotation.y=Math.atan2(dx,dz);
      }else g.visible=!preview&&i>=s.next&&i<s.next+4;
      g.rotation.z=s.t*.26;
    });
    const fov=56+Math.max(0,1.45-camera.aspect)*21;
    pilot.visible=!c.drone||preview;
    shadow.visible=!preview&&!c.drone;
    if(preview){
      camera.fov=45;
      const scale=[1,.92,1.18,1.74,3.44][c.mode];
      pilot.scale.setScalar(scale);
      pilot.position.set(0,125,-54);
      pilot.rotation.set(.04,c.jet||c.dive?-.36:2.13,.32,'YXZ');
      camera.position.set(0,128,-36-Math.min(0,camera.aspect-1.45)*8);
      camera.rotation.set(-.18,0,0,'YXZ');
      pilot.position.x=4.4*camera.aspect/1.6;
      if(c.dive){pilot.position.y=121.4;pilot.rotation.set(.075,-.52,.12,'YXZ')}
      if(c.drone)pilot.position.x+=.48;
      if(c.jet)pilot.position.y=126;
    }else if(c.drone){
      camera.fov=fov/s.zoom;
      camera.position.set(s.x,s.y,-s.d);
      camera.rotation.set(s.pitch,-s.yaw,0,'YXZ');
    }else{
      const y=s.y+(c.plane?1.58:c.glide?1.05:1.4);
      pilot.scale.setScalar(1);
      pilot.position.set(s.x,y,-s.d);
      const attitude=s.stall?-.62:s.flaring?.31:c.dive?0:c.jet?-.17:clamp(s.vy*.024,-.38,.35);
      pilot.rotation.set(attitude,c.jet?-s.vx*.014:-s.heading,-s.bank*(c.jet?.36:.65),'YXZ');
      const dist=c.plane?21:c.glide?18:c.dive?(s.chute?21:6):6.6;
      const tuck=c.dive&&!s.chute?clamp((s.lean-.55)/.45,0,1):0;
      const pitch=c.dive?(s.chute?-.94:-1.09-.38*tuck):clamp(-.135+s.vy*.011,-.34,.08);
      const yaw=c.jet?s.vx*.012:s.heading;
      camera.fov=fov+12*tuck+(c.glide?8:0);
      camera.rotation.set(pitch,-yaw,-s.bank*.085,'YXZ');
      camera.position.set(0,dist*(c.dive&&!s.chute?-.09:.18),dist).applyQuaternion(camera.quaternion).add(pilot.position);
      camera.position.y=Math.max(camera.position.y,2.5,c.floor(camera.position.x,-camera.position.z)+2);
      const floor=Math.max(0,c.floor(s.x,s.d));
      shadow.position.set(s.x,floor+.29,-s.d);
      if(c.plane){
        shadow.rotation.set(-PI/2,-s.heading,0,'YXZ');
        shadow.position.x+=s.y*.71;
        shadow.position.z-=s.y*.44;
      }else shadow.scale.set(c.glide?5:1,2,1);
      shadow.material.opacity=.48*clamp(1-(s.y-floor)/75,0,1);
    }
    if(data.rotor){
      data.rotor.rotation.z=s.t*49+.5;
      data.ailerons.forEach((panel,i)=>panel.rotation.x=(i?1:-1)*s.bank*.38);
    }
    if(data.chute){
      data.chute.visible=preview||s.chute;
      data.body.rotation.x=data.chute.visible?0:-PI/2-(s.lean>0?s.lean**2*PI/2:s.lean*.52);
      data.chute.scale.y=s.stall?.55:s.flaring?.88:1;
    }
    if(data.jets)data.jets.forEach((o,i)=>o.scale.y=(preview ? .76:s.speed/26+.26)*(1+.1*sin(s.t*58+i)));
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    shell.position.copy(camera.position);
    rain.position.copy(camera.position);rain.position.y-=s.t*23%5;
    if(sky===1){
      targets[0].obj.position.copy(camera.position).add(V(.421,.167,-.905).multiplyScalar(900));
    }
  }
  function dispose(){
    const resources=new Set();
    scene.traverse(o=>{
      if(o.geometry)resources.add(o.geometry);
      if(o.material)resources.add(o.material);
      if(o.material?.map?.isCanvasTexture)resources.add(o.material.map);
      if(o.isInstancedMesh)o.dispose();
    });
    for(const resource of resources)resource.dispose();
    mirror.dispose();uniforms.depth.value.dispose();uniforms.tex.value.dispose();shadows.dispose();
  }
  function reflect(renderer){mirror.draw(renderer,scene,camera,water,shell);}
  return {scene,camera,pose,reflect,dispose,targets,ground,obstacles};
}
