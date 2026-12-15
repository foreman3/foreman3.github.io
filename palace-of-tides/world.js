import * as T from './vendor/three.module.min.js';
import {frameBudget} from '../outdoors.js';
import {crossings} from './crossings.js';
import {theatre} from './theatre.js';
import {model,sculpture} from './sculpture.js';
import {level,sign} from './chemistry.js';

export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const tau=2*Math.PI;
const sides=[-1,1];
const mobile=matchMedia('(max-width:900px),(pointer:coarse)').matches;
const loader=new T.TextureLoader(),textures=new Map();
function image(path){
  if(!textures.has(path)){
    const t=loader.load(path,()=>{for(const map of t.pending)map.needsUpdate=true;t.pending.clear()});
    t.pending=new Set();
    t.colorSpace=T.SRGBColorSpace;
    textures.set(path,t);
  }
  return textures.get(path);
}
function painted(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  return t;
}
const halo=painted(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,'white');g.addColorStop(.22,'#ffffff80');g.addColorStop(1,'#ffffff00');
  c.fillStyle=g;c.fillRect(0,0,128,128);
});

const marble=image('marble.jpg'),plants=image('plants.png');
marble.wrapT=marble.wrapS=T.RepeatWrapping;marble.anisotropy=8;
const stone=0xf2dfc6,brass=0xe7ac57,blue=0x123b47;
export function spot(s){
  const row=Math.floor(s.index/2);
  return {x:s.index%2?3.55:-3.55,z:row?-17.5-8*(row-1):-5.5};
}
export function world(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:!mobile,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const camera=new T.PerspectiveCamera(63,1,.055,185);
  const budget=frameBudget(mobile,resize);
  // Reuse the 3D objects for picture quizzes. The tiny offscreen stage
  // leaves out all of the answer signs and never moves the walk camera.
  const studio=new T.Scene(),lens=new T.OrthographicCamera(-1.05,1.05,1.05,-1.05,.1,12);
  const size=320;
  const target=new T.WebGLRenderTarget(size,size,{colorSpace:T.SRGBColorSpace,samples:mobile?0:4});
  const pixels=new Uint8Array(size*size*4);
  const key=new T.DirectionalLight(0xffeed7,2.26),rim=new T.DirectionalLight(0x81deff,2.62);
  key.position.set(-3,5,6);rim.position.set(3,3,-3);lens.position.z=5;
  studio.add(key,rim,new T.HemisphereLight(0xfff9f1,0xb4d7fe,1.87));
  const portraits=new Map(),obstacles=[];
  function portrait(s,wide=false){
    const key=(wide?'scene-':'actor-')+s.id;
    const card=document.createElement('canvas');
    card.width=card.height=size;card.className='portrait-art';
    card.setAttribute('role','img');card.setAttribute('aria-label',s.cue);
    if(portraits.has(key)){
      card.getContext('2d').drawImage(portraits.get(key),0,0);
      return card;
    }
    const {group}=wide?theatre(s):sculpture(s);
    if(wide){group.scale.setScalar(.476);group.position.y=-.019}
    studio.add(group);
    const old=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();
    renderer.setRenderTarget(target);renderer.setClearAlpha(0);
    renderer.render(studio,lens);
    renderer.readRenderTargetPixels(target,0,0,size,size,pixels);
    renderer.setRenderTarget(old);renderer.setClearAlpha(alpha);
    studio.remove(group);
    const ctx=card.getContext('2d'),image=ctx.createImageData(size,size);
    const stride=size*4;
    for(let j=0;j<size;j++)image.data.set(pixels.subarray(j*stride,(j+1)*stride),(size-1-j)*stride);
    ctx.putImageData(image,0,0);
    // Bound the thumbnail cache even if every stop is visited.
    if(portraits.size>=12)portraits.delete(portraits.keys().next().value);
    portraits.set(key,card);
    return card;
  }
  let scene,animations,signs,resources,end,q,sky,focus,beat;
  const clock={value:0};
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    camera.aspect=w/h;camera.fov=62+Math.max(0,1.51-camera.aspect)*28;
    camera.updateProjectionMatrix();
    const scale=budget.scale*Math.min(devicePixelRatio,mobile?1.45:1.25,Math.sqrt(1950000/(w*h)));
    renderer.setSize(Math.round(scale*w),Math.round(scale*h),false);
  }
  function build(floor){
    if(scene&&floor===q)return;
    q=floor;
    if(resources)for(const r of resources)r.dispose();
    scene=new T.Scene();resources=new Set();animations=[];signs=[];
    function own(o){resources.add(o);return o}
    const f=level(q),wet=q<0,grove=q===1||q===2,abyss=q<=-2;
    let seed=392+q;
    const random=()=>((seed=seed*16807%2147483647)/2147483647);
    end=Math.min(-19,spot(f.stops.at(-1)).z-6);
    const tex=image(f.sky+'.jpg');
    tex.mapping=T.EquirectangularReflectionMapping;
    scene.environment=tex;scene.environmentIntensity=wet?1.1:.63;
    const fog=q===-3?0x714499:abyss?0x083364:wet?0x38a8b9:grove?0xcde5d7:0xf0e4db;
    scene.fog=new T.FogExp2(fog,wet?.033:.018);
    const hemi=new T.HemisphereLight(wet?0x9fefff:0xfff5ed,wet?0x6986d1:0xffdbb8,wet?1.65:1.22);
    scene.add(hemi);
    if(abyss){
      const fill=new T.PointLight(q===-3?0xdd8cff:q===-4?0xffbb57:0x48eaff,144,14);
      scene.add(fill);fill.position.set(0,4,-7);
    }
    const sun=new T.DirectionalLight(wet?0xb4edff:q===4?0xffbc71:0xffefd2,wet?2.25:2.55);
    sun.target.position.set(0,0,end*.46);sun.position.set(-34,46,end*.46+22);
    sun.castShadow=true;scene.add(sun,sun.target);
    const r=Math.abs(end)*.52+5;
    Object.assign(sun.shadow.camera,{left:-r,right:r,bottom:-r,top:r,near:.2,far:135});
    sun.shadow.mapSize.setScalar(mobile?1024:2048);sun.shadow.bias=-.00025;sun.shadow.normalBias=.028;
    own(sun.shadow);renderer.shadowMap.needsUpdate=true;
    // Static geometry shares meshes, materials and a single sun shadow map.
    const materials=new Map(),geos=new Map();
    function geo(k,make){if(!geos.has(k))geos.set(k,own(make()));return geos.get(k)}
    function mat(c){
      if(c.isMaterial)return c;
      if(!materials.has(c))materials.set(c,own(new T.MeshStandardMaterial({color:c,roughness:c===brass?.25:.58,metalness:c===brass?.72:.06})));
      return materials.get(c);
    }
    function place(o,x,y,z,p=scene,scale=1){o.position.set(x,y,z);o.scale.setScalar(scale);p.add(o);return o}
    function object(name,x,y,z,size=1,p=scene){return place(model(name),x,y,z,p,size)}
    function mesh(g,c,x,y,z,p){
      const o=new T.Mesh(g,mat(c));o.castShadow=o.receiveShadow=true;return place(o,x,y,z,p);
    }
    function box(x,y,z,w,h,d,c,p){
      const o=mesh(geo('box',()=>new T.BoxGeometry()),c,x,y,z,p);o.scale.set(w,h,d);return o;
    }
    function disk(x,y,z,r,h,c,p){
      const o=mesh(geo('disk',()=>new T.CylinderGeometry(1,1,1,48)),c,x,y,z,p);o.scale.set(r,h,r);return o;
    }
    function ball(x,y,z,r,c,p){
      const o=mesh(geo('ball',()=>new T.SphereGeometry(1,18,12)),c,x,y,z,p);o.scale.setScalar(r);return o;
    }
    function hoop(x,y,z,r,d,c,p,arc=tau){
      return mesh(geo([r,d,arc].join(),()=>new T.TorusGeometry(r,d,10,64,arc)),c,x,y,z,p);
    }
    function glow(x,y,z,size,color,p=scene){
      const m=own(new T.SpriteMaterial({map:halo,color,blending:T.AdditiveBlending,depthWrite:false,opacity:.7}));
      return place(new T.Sprite(m),x,y,z,p,size);
    }
    sky=mesh(geo('sky',()=>new T.SphereGeometry(115,64,40)),own(new T.MeshBasicMaterial({side:T.BackSide,map:tex,fog:false,depthWrite:false})),0,0,0);
    sky.castShadow=sky.receiveShadow=false;sky.renderOrder=-5;
    sky.rotation.y=({0:1.41,1:2.88,2:1.7,3:2.8,4:2.69,'-1':1.35,'-2':1.28,'-3':1.7,'-4':.22})[q];
    // The equirectangular image is also used on a sphere. Keep its UVs
    // independent from the lighting environment's reflection mapping.
    function copyMap(t){
      const map=own(t.clone());
      if(!t.image)t.pending.add(map);
      return map;
    }
    sky.material.map=copyMap(tex);sky.material.map.mapping=T.UVMapping;
    // Blend the two edges of each photographic panorama behind the visitor.
    sky.material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
        vec2 uv=vMapUv;
        uv.y+=${wet?'.025':'.052'}*sin((uv.y-.5)*6.283);
        vec4 col=texture2D(map,uv);
        float edge=min(uv.x,1.-uv.x);
        col=mix((col+texture2D(map,vec2(1.-uv.x,uv.y)))*.5,col,smoothstep(0.,.065,edge));
        diffuseColor*=col;
      `);
    };
    sky.material.customProgramCacheKey=()=>wet?'depth':'day';
    function billboard(x,y,z,width,height,draw,p=scene){
      const map=own(painted(640,300,draw));
      const o=mesh(geo('plane',()=>new T.PlaneGeometry()),own(new T.MeshBasicMaterial({map,transparent:true,alphaTest:.1})),x,y,z,p);
      o.castShadow=false;o.scale.set(width,height,1);return o;
    }
    function plaque(parent,title,line,visited){
      return billboard(0,.715,1.025,1.92,.9,(ctx,w,h)=>{
        ctx.fillStyle='#102d39';ctx.strokeStyle=visited?'#78ffcb':'#fbd798';ctx.lineWidth=9;
        ctx.beginPath();ctx.roundRect(6,6,w-12,h-12,34);ctx.fill();ctx.stroke();
        ctx.textAlign='center';ctx.fillStyle='#fff7dc';ctx.font='bold 140px Georgia';
        ctx.fillText(title,320,155,583);
        ctx.font='600 57px Segoe UI';ctx.fillStyle=visited?'#89ffd8':'#ffd794';
        ctx.fillText((visited?'✓  ':'')+line,320,245,580);
      },parent);
    }
    const leaves=[];
    function plant(i,x,y,z,h){
      const uv=[[.07,0,.249,1],[.28,0,.716,1],[.621,0,.994,.56]][i];
      const m=geoPlant(i,uv);
      const o=mesh(geo('plane',()=>new T.PlaneGeometry()),m,x,y+h*.5,z);
      o.scale.set(h*1.5*(uv[2]-uv[0])/uv[3],h,1);
      leaves.push(o);
    }
    const plantMaterials=[];
    function geoPlant(i,uv){
      if(plantMaterials[i])return plantMaterials[i];
      const map=copyMap(plants);map.offset.set(uv[0],0);map.repeat.set(uv[2]-uv[0],uv[3]);
      const m=own(new T.MeshBasicMaterial({map,alphaTest:.47,side:T.DoubleSide}));
      if(i>0)m.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',
          '#include <map_fragment>\nif(vMapUv.x>.617 && vMapUv.y<.51 && '+(i===1?'vMapUv.x>.618':'vMapUv.x<.717 && vMapUv.y>.475')+')discard;');
      };
      m.customProgramCacheKey=()=>'plant'+i;
      return plantMaterials[i]=m;
    }
    animations.push(()=>{for(const o of leaves)o.rotation.y=Math.atan2(camera.position.x-o.position.x,camera.position.z-o.position.z)});
    const length=3-end;
    const tile=copyMap(marble);tile.repeat.set(2.5,length/4.8);
    const paving=own(new T.MeshStandardMaterial({map:tile,roughness:.45,bumpMap:tile,bumpScale:.05,color:wet?0x7fabc7:0xfffbf6}));
    if(wet)paving.onBeforeCompile=shader=>{
      shader.uniforms.t=clock;
      shader.fragmentShader='uniform float t;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 p=vMapUv*vec2(19.,37.);
        float rays=sin(p.x+.9*sin(p.y*1.6+t)+t*.64)+cos(p.y+1.3*sin(p.x*1.6+t*.74));
        diffuseColor.rgb*=.83+.65*pow(1.-abs(rays)*.49,6.);
      `);
    };
    const path=mesh(geo('path',()=>new T.PlaneGeometry(12,length)),paving,0,0,3-length/2);
    path.rotation.x=-Math.PI/2;
    box(0,-.6,3-length/2,12,1.16,length,wet?blue:stone);
    const edge=wet?0x174459:stone;
    // Enamel charge medallions let walkers reorient after turning around.
    const crest=own(painted(256,256,c=>{
      c.fillStyle=wet?'#103c54':grove?'#145541':'#813527';
      c.strokeStyle='#ffe4a4';c.lineWidth=8;
      c.beginPath();c.arc(128,128,121,0,tau);c.fill();c.stroke();
      c.lineWidth=2;c.beginPath();c.arc(128,128,109,0,tau);c.stroke();
      c.font='bold 105px Georgia';c.fillStyle='#fff4cf';c.textAlign='center';
      c.fillText(sign(q),128,164);
    }));
    const enamel=own(new T.MeshBasicMaterial({map:crest,alphaTest:.5}));
    const medallions=[];
    animations.push(()=>{for(const o of medallions)o.rotation.y=Math.atan2(camera.position.x-o.position.x,camera.position.z-o.position.z)});
    // Soft contact shading below the monuments and the museum plinths.
    const shade=own(new T.MeshBasicMaterial({map:halo,transparent:true,depthWrite:false,color:0x140f26,opacity:.66}));
    function shadow(x,z,size){
      const o=mesh(geo('plane',()=>new T.PlaneGeometry()),shade,x,.019,z);
      o.scale.set(size,size,1);o.rotation.x=-Math.PI/2;o.castShadow=false;
    }
    if(![-1,-2].includes(q))shadow(0,-11.5,7.6);
    for(const s of sides){
      for(const d of [1.66,1.84,5.53])box(s*d,.006,3-length/2,.054,.01,length,brass);
      box(s*5.82,.15,3-length/2,.4,.3,length,edge);
      box(s*5.82,.86,3-length/2,.085,.086,length,brass);
      for(let z=2;z>end-4;z-=2){
        box(s*5.82,.54,z,.115,.78,.115,brass);
        if(!wet){
          plant(2,s*5.45,.04,z,.66+random()*.53);
          if(z%6===0)plant(grove?1:0,s*(6+random()*1.7),-1,z,grove?7+random()*5:3+random()*4);
        }else if(!abyss||q===-2){
          object('coral',s*(6.3+random()*1.1),-1.3,z,.88+random()*1.4).rotation.y=random()*6;
        }
      }
    }
    for(let z=-2;z>=end-3;z-=z>-14?6:8){
      if(z<-9&&z>end+1&&(z+14)%16===0){
        for(const s of sides){
          const x=s*(wet?3.975:4.71);
          const o=mesh(geo('plane',()=>new T.PlaneGeometry()),enamel,x,wet?3.94:3.04,z);
          o.scale.setScalar(.88);o.castShadow=false;medallions.push(o);
          if(!wet){
            if(grove)disk(s*5.73,1.87,z,.073,3.74,0x7a4523);
            box(s*5.14,3.69,z,1.36,.062,.062,brass);
          }
          disk(x,wet?4.55:3.51,z,.023,wet?.6:.37,brass);
        }
      }
      if(wet){
        hoop(0,0,z,5.77,.134,blue,scene,Math.PI);
        hoop(0,0,z,5.62,.026,own(new T.MeshBasicMaterial({color:q===-3?0xf4afff:q===-4?0xffcd78:0x80faff})),scene,Math.PI);
        for(const s of sides){
          glow(s*5.32,1.63,z,1.23,q===-3?0xe577ff:0x59dbff);
          if(abyss)disk(s*5.77,.41,z,.31,.83,brass);
        }
      }else if(!grove){
        for(const s of sides){
          object('pillar',s*5.65,0,z);
          const span=z>-14?3:4;
          if(z-2*span>=end-3){
            hoop(s*5.65,4,z-span,span,.23,stone,scene,Math.PI).rotation.y=Math.PI/2;
            hoop(s*5.65,4,z-span,span-.24,.047,brass,scene,Math.PI).rotation.y=Math.PI/2;
          }
        }
      }
    }
    // Reflection ripples sampled from the same environment as the metalwork.
    function water(g,x,y,z){
      const m=own(new T.ShaderMaterial({
        uniforms:{t:clock,pan:{value:sky.material.map},tint:{value:new T.Color(q===-3?0x4c2782:0x098e95)}},
        vertexShader:`varying vec3 v;void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
        fragmentShader:`uniform float t;uniform sampler2D pan;uniform vec3 tint;varying vec3 v;
        void main(){
          vec2 p=v.xz;
          float fade=1./(1.+length(v-cameraPosition)*.08);
          float h=sin(p.x*12.+t+sin(p.y*8.+t))+sin(p.y*17.+t*1.6+sin(p.x*4.));
          vec3 n=normalize(vec3(.055*h*fade,1.,.052*fade*cos(p.x*19.+p.y*9.+t)));
          vec3 d=normalize(v-cameraPosition),r=reflect(d,n);
          vec2 uv=vec2(atan(r.z,r.x)*.159155+.5,asin(r.y)*.31831+.5);
          vec3 sky=texture2D(pan,uv).rgb;
          vec3 c=mix(tint,sky,.16+.64*pow(1.-abs(d.y),3.));
          c+=pow(max(0.,dot(r,normalize(vec3(-.6,.45,-.7)))),130.)*.8;
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`
      }));
      const o=mesh(own(g),m,x,y,z);o.rotation.x=-Math.PI/2;o.castShadow=false;
    }
    if(q===0||q===-3||q===2)water(new T.PlaneGeometry(135,135),0,-.91,-15);
    const center=-11.5;
    if(q!==-1&&q!==-2){
      disk(0,.23,center,2.17,.46,edge);disk(0,.46,center,2.18,.07,brass);
      water(new T.CircleGeometry(2.06,64),0,.505,center);
      disk(0,.53,center,1.06,.3,edge);
    }
    if(q===0){
      object('tree',0,.65,center,1.04);
      for(let i=0;i<12;i++)plant(2,Math.cos(i*.524)*.91,.6,center+Math.sin(i*.524)*.91,.51);
      for(let j=0;j<12;j++){
        const light=glow(2.8*Math.cos(j*2.4),4.5+Math.sin(j*2.4),center+.52+Math.sin(j)*2,1.45,0xffdfad);
        animations.push(t=>light.material.opacity=.28+.26*Math.sin(t*2+j));
      }
    }else if(q===1){
      const air=object('aerostat',0,5.45,center,1.86);
      animations.push(t=>air.position.y=5.45+.21*Math.sin(.8*t));
      for(let j=0;j<7;j++)plant(1,(j%2?1:-1)*(8+random()*3),-1,center-j*2,7+random()*6);
    }else if(q===2){
      for(const s of sides){
        const wheel=object('wheel',s*1.13,2.15,center,.68);
        wheel.rotation.y=s*.65;
        animations.push(t=>wheel.rotation.z=s*t*.44);
        box(s*1.13,1.3,center-.5,.32,2.65,.38,0x915538);
        // Moving sheets of water feed the two paddles.
        const sheet=own(new T.ShaderMaterial({
          uniforms:{t:clock},transparent:true,depthWrite:false,side:T.DoubleSide,
          vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
          fragmentShader:`uniform float t;varying vec2 u;void main(){
            float a=u.y*14.+t*6.;float x=u.x*64.+.25*sin(a);
            float v=.7+.2*sin(x*2.+sin(x+a))+.1*sin(6.*x-a*2.);
            gl_FragColor=vec4(.54,.91,1.,v*smoothstep(0.,.12,min(u.x,1.-u.x)));
          }`
        }));
        const falls=mesh(geo('plane',()=>new T.PlaneGeometry()),sheet,s*1.21,2.31,center-.69);
        falls.scale.set(1.5,3.5,1);falls.castShadow=false;
        box(s*1.21,4.09,center-1.59,1.5,.24,2.1,0x875330);
        box(s*1.76,2.01,center-1.6,.26,4,.26,0x744529);
        glow(s*1.21,.81,center-.19,1.9,0xb4faff);
      }
    }else if(q===3){
      for(let i=-1;i<=1;i++){
        object('bell',i*1.37,3.09-.62*Math.abs(i),center,1.24);
        disk(i*1.37,3.82-.32*Math.abs(i),center,.032,1.27+.6*Math.abs(i),brass);
      }
      for(const s of sides)object('pillar',s*2.5,0,center,1.12);
      box(0,4.48,center,6.47,.28,1,stone);
      box(0,4.66,center,6.57,.09,1.2,brass);
      for(const s of sides){
        box(s*1.51,5.18,center,3.36,.18,1.27,brass).rotation.z=-s*.31;
        for(let j=0;j<4;j++)box(s*(.27+j*.38),4.91,center,.17,.7-j*.17,.42,stone);
      }
    }else if(q===4){
      ball(0,2.84,center,.72,own(new T.MeshBasicMaterial({color:0xffdd87})));
      glow(0,2.84,center,4.5,0xff8833);
      for(let j=0;j<4;j++){
        const band=hoop(0,2.84,center,1.41+.23*j,.061,brass);
        animations.push(t=>band.rotation.set(t*.16+j,t*.31+j*2,j));
      }
    }else if(q===-3){
      for(let i=-1;i<=1;i++){
        const shard=mesh(geo('shard',()=>new T.OctahedronGeometry()),own(new T.MeshStandardMaterial({color:0x9e6aff,emissive:0x6732b4,metalness:.35,roughness:.08})),i,1.83,center);
        shard.scale.set(.69,i?2.36:3.68,.7);shard.rotation.z=-i*.38;
        glow(i,3.25,center+.5,2,0x9646ff);
      }
    }else if(q===-4){
      disk(0,1.23,center,1.33,1.24,blue);
      const door=disk(0,2.63,center,2,.66,brass);door.rotation.x=Math.PI/2;
      hoop(0,2.63,center+.35,1.69,.104,blue);
      hoop(0,2.63,center+.35,1.94,.048,brass);
      for(let j=0;j<24;j++)ball(Math.cos(j*tau/24)*1.83,2.63+Math.sin(j*tau/24)*1.83,center+.37,.067,blue);
      for(let i=0;i<3;i++){
        const bar=box(0,2.63,center+.64,.78,.078,.08,brass);bar.rotation.z=i*Math.PI/3;
      }
      hoop(0,2.63,center+.63,.38,.067,blue);
      for(const s of sides)for(const j of sides){
        box(s*.74,2.5+.7*j,center+.49,.6,.55,.28,brass);
        hoop(s*.74,2.82+.7*j,center+.5,.189,.054,blue);
        ball(s*.74,2.5+.7*j,center+.63,.073,blue);
      }
    }
    if(wet&&q!==-3){
      // Thin air bubbles run in streams outside the glass ribs.
      const bubbleGeo=geo('bubbles',()=>new T.SphereGeometry(1,8,6));
      const bubbles=own(new T.InstancedMesh(bubbleGeo,own(new T.MeshStandardMaterial({
        transparent:true,opacity:.33,roughness:.03,metalness:.29,color:0xbcfaff,depthWrite:false
      })),mobile?55:130));
      bubbles.frustumCulled=false;scene.add(bubbles);
      const matrix=new T.Matrix4();
      animations.push(t=>{
        for(let i=0;i<bubbles.count;i++){
          const a=t*(.39+.3*(i%5))+i*8.7,r=.022+.016*(i%6);
          matrix.makeScale(r,r,r).setPosition((i%2?1:-1)*(5.94+.24*Math.sin(a)),a%8-1,1-(i%12)*3.1+.29*Math.sin(i*41+t));
          bubbles.setMatrixAt(i,matrix);
        }
        bubbles.instanceMatrix.needsUpdate=true;
      });
      const school=[];
      for(let j=0;j<(mobile?18:36);j++)school.push(object('fish',0,0,0,.14+.23*random()));
      const shark=q===-1&&object('shark',0,0,0,1.82);
      animations.push(t=>{
        for(let i=0;i<school.length;i++){
          const o=school[i],a=t*.124+i*.131;
          o.position.set(9.4*Math.sin(a),3.65+Math.sin(i*57+t*.9),center+Math.cos(a)*7+Math.cos(i*14)*1.6);
          o.rotation.y=a+.094*Math.sin(t*6+i);
        }
        if(shark){
          const a=t*.19-.32;
          shark.position.set(10*Math.sin(a),3.64+.53*Math.sin(t*.66),center+Math.cos(a)*3);
          shark.rotation.y=Math.atan2(.3*Math.sin(a),Math.cos(a))+.066*Math.sin(t*3);
        }
      });
    }
    obstacles.length=0;
    crossings({q,f,scene,animations,camera,place,box,object,glow,billboard,spot,brass,obstacles});
    // Only pose the miniatures near the walker in longer galleries.
    for(const s of f.stops){
      const {x,z}=spot(s);
      shadow(x,z,5.4);
      const base=place(new T.Group(),x,0,z);
      base.rotation.y=-Math.sign(x)*.78;
      object('plinth',0,0,0,1.195,base);
      object('deck',0,1.179,-.181,1.096,base);
      const stage=place(new T.Group(),0,2.475,0,base);
      const {group,pose}=theatre(s);
      stage.add(group);
      animations.push(t=>{
        const dz=camera.position.z-z;
        base.visible=Math.abs(dz)<(mobile?27:43);
        if(!base.visible)return;
        base.rotation.y=Math.atan2(camera.position.x-x,dz);
        if(Math.abs(dz)<19){
          pose(t+s.id,s===focus?beat:null);
          stage.rotation.y=.061*Math.sin(t*.8+s.id);
        }
      });
      const panel=plaque(base,s.formula,s.name,false);
      panel.position.set(0,.737,1.217);
      signs.push({s,base,panel,visited:false,paint:plaque});
    }
    for(const dir of sides){
      const next=q+dir;
      if(Math.abs(next)>4)continue;
      const x=-dir*2.64;
      for(let i=0;i<11;i++){
        const y=dir*(i+.5)*.15;
        box(x,y-.11,end-i*.36,3.78,.21,.36,edge);
        box(x,y,end-i*.36+.16,3.78,.024,.04,brass);
      }
      const landing=dir*1.56,exit=end-3.72;
      const arch=new T.Shape();
      arch.moveTo(-1.83,0);arch.lineTo(1.83,0);
      arch.absarc(0,1.87,1.83,0,Math.PI,false);
      arch.closePath();
      const preview=copyMap(image(level(next).sky+'.jpg'));
      preview.repeat.set(.118,.21);preview.offset.set(.52,.105);
      const gate=mesh(own(new T.ShapeGeometry(arch)),own(new T.MeshBasicMaterial({map:preview})),x,landing,exit);
      gate.castShadow=false;
      const rim=own(new T.MeshBasicMaterial({color:dir>0?0xffe398:0x83faff}));
      hoop(x,landing+1.87,exit,1.83,.1,brass,scene,Math.PI);
      hoop(x,landing+1.87,exit+.03,1.74,.044,rim,scene,Math.PI);
      for(const s of sides){
        const side=x+s*1.83;
        disk(side,landing+.94,exit,.11,1.88,brass);
        disk(x+s*1.74,landing+.94,exit+.03,.045,1.88,rim);
        glow(side,landing+1.75,exit+.15,1.58,dir>0?0xffdf94:0x7eeaff);
        const rail=box(side,.87+landing*.5,end-1.86,.096,.11,4.04,brass);
        rail.rotation.x=dir*Math.atan(.15/.36);
        disk(side,.44+landing*.5,end-1.86,.046,.9,brass);
      }
      for(const s of sides)disk(x+s*1.83,1.54,end,.115,3.08,brass);
      hoop(x,3.05,end,1.83,.115,brass,scene,Math.PI);
      const p=place(new T.Group(),x,2.44,end,scene,1.49);
      plaque(p,(dir>0?'↑  ':'↓  ')+sign(next),level(next).name,false);
    }
    // Fine airborne pollen, bubbles and reflected glints.
    const points=new Float32Array((mobile?180:410)*3);
    for(let j=0;j<points.length;j+=3){points[j]=random()*18-9;points[j+1]=random()*9;points[j+2]=random()*length+end-4}
    const dust=own(new T.BufferGeometry());dust.setAttribute('position',new T.BufferAttribute(points,3));
    const motes=new T.Points(dust,own(new T.PointsMaterial({color:wet?0x8cecff:0xffe69c,map:halo,size:wet?.095:.064,transparent:true,opacity:.89,depthWrite:false,blending:T.AdditiveBlending})));
    scene.add(motes);
    animations.push(t=>{motes.position.y=Math.sin(t*.4)*.7;motes.position.x=Math.sin(t*.3)*.54});
    resize();
  }
  function mark(learned){
    for(const entry of signs){
      if(!learned.has(entry.s.id)||entry.visited)continue;
      entry.visited=true;
      entry.panel.removeFromParent();
      entry.panel=entry.paint(entry.base,entry.s.formula,entry.s.name,true);
      entry.panel.position.set(0,.737,1.217);
    }
  }
  function hideSigns(hidden){
    for(const entry of signs)entry.panel.visible=!hidden;
  }
  function draw(p,dt,time){
    budget.sample(dt);clock.value=time;
    camera.position.set(p.x,1.68+p.height,p.z);
    camera.rotation.set(p.pitch,-p.yaw,0,'YXZ');camera.updateMatrixWorld();
    sky.position.copy(camera.position);
    for(const a of animations)a(time);
    renderer.render(scene,camera);
  }
  function pick(x,y){
    const b=canvas.getBoundingClientRect(),ray=new T.Raycaster();
    ray.setFromCamera(new T.Vector2(2*(x-b.left)/b.width-1,1-2*(y-b.top)/b.height),camera);
    const item=ray.intersectObjects(signs.map(o=>o.base),true)[0];
    if(item&&item.distance<14){
      let parent=item.object;
      while(parent&&parent.parent!==scene)parent=parent.parent;
      return signs.find(o=>o.base===parent)?.s;
    }
  }
  resize();new ResizeObserver(resize).observe(canvas);
  function count(s,b){focus=s;beat=b}
  return {build,draw,pick,resize,mark,portrait,hideSigns,count,obstacles,get end(){return end}};
}
