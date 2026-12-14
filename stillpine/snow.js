import {atmosphere} from '../outdoors.js';
import {cycle,sample} from './conditions.js';
import * as T from './vendor/three.module.min.js';
import {height,locate,treesNear,clamp,random} from './mountain.js';

const common=`
uniform float light,gold;
uniform vec3 haze,sun,eye;
float mist(float d){return 1.-exp(-d*d*.0000033);}
`;

function noise(){
  const rng=random(21858),data=Uint8Array.from({length:256*256},()=>rng()*256);
  const tex=new T.DataTexture(data,256,256,T.RedFormat);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
  tex.generateMipmaps=tex.needsUpdate=true;return tex;
}

export function snow(scene,uniforms,mobile){
  const n=mobile?68:88;
  const geo=new T.PlaneGeometry(2,2,2*n,2*n);
  const coords=[],p=geo.attributes.position;
  const carving=new T.BufferAttribute(new Float32Array(p.count*3),3);
  geo.setAttribute('carving',carving);
  const surface=new T.BufferAttribute(new Float32Array(p.count*3),3);
  geo.setAttribute('surface',surface);
  for(let i=-n;i<=n;i++)coords.push(i*(mobile ? .82:.63)+Math.sign(i)*980*Math.pow(Math.abs(i)/n,9));
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({
    transparent:true,depthWrite:true,
    uniforms:{...uniforms,grain:{value:noise()}},
    vertexShader:`attribute vec3 carving,surface;varying vec3 world,N,line,cover;
      void main(){
        line=carving;cover=surface;world=position;N=normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader:common+atmosphere+`
    uniform sampler2D grain,sky;
    uniform float clock;
    uniform vec4 skier;
    varying vec3 world,N;
    varying vec3 line,cover;
    void main(){
      float dist=distance(eye,world);
      vec3 n=normalize(N);
      vec4 driftSnow=texture2D(field,world.xz*vec2(.037,.016));
      vec3 facets=normalize(n+vec3(driftSnow.g-.5,0.,driftSnow.b-.5)*(.15+.27*cover.x));
      float key=dot(facets,sun);
      float cloud=cloudCover(world.xz,clock);
      float rut=texture2D(grain,world.xz*.013).r;
      float g=texture2D(grain,world.xz*.12).r;
      float rough=texture2D(grain,world.xz*.0017).r;
      float piste=smoothstep(-1.,2.,line.y);
      float fresh=cover.x,soft=cover.y;
      float glaze=smoothstep(.26,1.05,cover.z+(rut-.5)*.31+(rough-.5)*.16);
      float cord=sin(line.x*56.)*.019*piste*(1.-fresh)*(1.-glaze)*(1.-smoothstep(3.,13.,dist));
      vec3 shade=vec3(.54,.697,.895);
      vec3 white=vec3(1.,.997,.993)-gold*vec3(.0,.164,.294);
      float direct=smoothstep(-.63,1.16,key+.13*n.y);
      vec3 col=mix(shade,white,direct*.86);
      float detail=(rut-.5)*.092+(g-.5)*.075+(rough-.5)*.061+cord;
      // Rounded, bright drifts give way to damp, coarser grains in the sun.
      detail+=fresh*(.054+.085*(rut-.5))+soft*(.062*(g-.5)-.032);
      col+=detail+(.051*piste-.015)-.155*(1.-n.y);
      col+=soft*vec3(.028,.008,-.045);
      col-=.058*exp(-abs(line.y)*.88);
      float sparkle=smoothstep(.87,1.,g)*pow(max(0.,dot(normalize(eye-world),reflect(-sun,n))),4.);
      col+=.44*sparkle;
      col*=1.-cloud*vec3(.145,.117,.081);
      col+=.073*(driftSnow.r-.5);
      col-=vec3(.055,.04,.017)*fresh;
      col+=vec3(.063,.019,-.022)*gold*smoothstep(.34,.91,key);
      float grainGlint=pow(max(0.,dot(normalize(eye-world),reflect(-sun,facets))),12.);
      col+=vec3(.21,.17,.13)*grainGlint*(.22+.78*g)*(1.-cloud);
      vec3 moon=vec3(.164,.264,.437)+detail*.7+.1*n.y;
      moon+=vec3(.44,.47,.45)*exp(-dist*.064);
      col=mix(moon,col,light);
      // Polished ice catches a streak of low sun and reflects the blue sky.
      vec3 view=normalize(eye-world);
      float sheen=pow(1.-clamp(dot(view,n),0.,1.),3.);
      float glint=pow(max(0.,dot(view,reflect(-sun,n))),18.)*light;
      vec3 blue=col*vec3(.68,.83,.94)+vec3(.06,.13,.19)*sheen;
      col=mix(col,blue+vec3(.72,.67,.52)*glint,glaze*.87);
      float edge=abs(abs(line.x)-12.28);
      float dye=(1.-smoothstep(.10,.25+fwidth(line.x),edge))*line.z;
      col*=mix(vec3(1.),vec3(.22,.65,.89),dye*(1.-smoothstep(40.,110.,dist)));
      // Low-angle fill makes the shaded sides of the bumps legible even at noon.
      vec3 downhill=normalize(vec3(world.x,-.33*length(world.xz),world.z));
      float relief=clamp(dot(n,downhill),-.52,.52);
      col-=vec3(.21,.17,.13)*max(0.,-relief);
      float rim=length((world.xz-vec2(123.,1719.))/vec2(154.,90.));
      if(rim<1.08){
        vec3 ice=mix(vec3(.048,.16,.29),vec3(.34,.67,.82),light);
        vec3 refl=reflect(-view,facets);
        vec2 uv=vec2(fract(.37+atan(refl.x,-refl.z)*.31831),.385+abs(refl.y)*.78);
        ice=mix(ice,texture2D(sky,uv,1.).rgb,light*(.21+.46*sheen));
        float crack=1.-smoothstep(.001,.008,abs(driftSnow.r-.474));
        ice+=.117*crack;
        ice+=detail+rough*.056+vec3(.18)*pow(1.-max(0.,dot(normalize(eye-world),n)),5.);
        col=mix(ice,col,smoothstep(.84,1.,rim+detail*1.5));
      }
      // Project the moving rider onto the real piste, including pipe walls.
      if(skier.w>.5&&dist<32.){
        vec2 axis=-sun.xz/max(length(sun.xz),.001);
        vec2 delta=world.xz-skier.xy;
        float stretch=clamp(1./max(.1,sun.y),1.,3.);
        float along=dot(delta,axis)/stretch-skier.z;
        float side=dot(delta,vec2(axis.y,-axis.x));
        float blur=.083+max(0.,skier.z)*.094;
        float legs=length(vec2(abs(side)-.14,along-clamp(along,.04,.62)))-.087;
        float body=length(vec2(side,along-clamp(along,.66,1.06)))-.23;
        float arms=length(vec2(abs(side)-.36+.3*(along-.8),along-clamp(along,.76,1.)))-.093;
        float head=length(vec2(side,along-1.41))-.171;
        float shade=1.-smoothstep(-blur,blur,min(min(legs,arms),min(body,head)));
        float contact=exp(-dot(delta,delta)*2.9-skier.z*1.4);
        col*=1.-vec3(.44,.34,.23)*max(contact,shade*light*.76*exp(-.38*skier.z));
      }
      gl_FragColor=vec4(mix(col,haze,mist(dist)),1.-smoothstep(535.,956.,dist));
    }`
  }));
  mesh.frustumCulled=false;mesh.renderOrder=-3;scene.add(mesh);
  let x0=Infinity,z0=Infinity,lastHour=-1;
  const cover={};
  return (x,z,hour)=>{
    // Refresh the snow even while standing still when time passes or is set.
    if(Math.abs(x-x0)<5&&Math.abs(z-z0)<5&&Math.abs(hour-lastHour)<.04)return;
    lastHour=hour;
    const day=cycle(hour);
    x0=Math.round(x/5)*5;z0=Math.round(z/5)*5;
    let k=0;
    for(const a of coords)for(const b of coords){
      const X=x0+b,Z=z0+a,l=locate(X,Z);
      p.setXYZ(k,X,height(X,Z,l),Z);
      const pipe=l.tr.kind==='Halfpipe'&&l.r>218&&l.r<1220;
      sample(day,l,cover);
      surface.setXYZ(k,cover.powder,cover.soft,cover.ice);
      carving.setXYZ(k++,l.side,l.w-Math.abs(l.side),pipe?1:0);
    }
    p.needsUpdate=carving.needsUpdate=surface.needsUpdate=true;
    geo.computeVertexNormals();
  };
}

export function woods(scene,uniforms,mobile,redraw){
  const tex=new T.TextureLoader().load('fir.webp',redraw);
  tex.anisotropy=4;
  const max=mobile?6400:11500;
  const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1));
  const roots=new T.InstancedBufferAttribute(new Float32Array(max*4),4);
  const tones=new T.InstancedBufferAttribute(new Float32Array(max),1);
  geo.setAttribute('root',roots);geo.setAttribute('tone',tones);
  const nearClip={value:0};
  const forest=new T.Mesh(geo,new T.ShaderMaterial({
    uniforms:{...uniforms,fir:{value:tex},nearClip},
    vertexShader:common+`
      attribute vec4 root;attribute float tone;
      varying vec2 v;varying float d,k;
      void main(){
        v=uv;if(tone>.54)v.x=1.-v.x;
        vec2 delta=root.xz-eye.xz;
        d=length(delta);k=tone;
        float width=root.w*(.42+tone*.21);
        vec3 p=root.xyz;
        p.xz+=normalize(vec2(-delta.y,delta.x))*position.x*width;
        p.y+=uv.y*root.w-.41;
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:common+`
      varying vec2 v;varying float d,k;
      uniform sampler2D fir;uniform float nearClip;
      void main(){
        // A passing branch between the chase camera and the skier must not blind the player.
        if(d<nearClip)discard;
        vec4 firColor=texture2D(fir,v);
        if(firColor.a<.37)discard;
        vec3 albedo=firColor.rgb*(.81+.18*k);
        vec3 col=albedo*mix(vec3(.67,.786,1.),vec3(1.1,1.05,.98)-gold*vec3(0.,.21,.31),v.y*.7+.25);
        col=mix(albedo*(vec3(.18,.27,.46)+.53*exp(-d*.07)),col,light);
        gl_FragColor=vec4(mix(col,haze,mist(d)+.05),1.);
      }`
  }));
  forest.frustumCulled=false;scene.add(forest);
  // Drape shadows over the same sampled snow, including undulating glades.
  const shade=new T.BufferGeometry(),length=mobile?260:490,vertices=[],uv=[],indices=[];
  for(let i=0;i<length;i++){
    for(let k=0;k<=5;k++){
      const j=vertices.length/3;
      vertices.push(0,0,0,0,0,0);uv.push(0,k*.2,1,k*.2);
      if(k<5)indices.push(j,j+1,j+2,j+1,j+3,j+2);
    }
  }
  const pos=new T.Float32BufferAttribute(vertices,3);
  shade.setAttribute('position',pos);shade.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shade.setIndex(indices);
  const shadows=new T.Mesh(shade,new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{...uniforms,fir:{value:tex}},
    vertexShader:`varying vec2 v;
      void main(){v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D fir;uniform float light;varying vec2 v;
      void main(){float a=texture2D(fir,v,1.5).a;
        gl_FragColor=vec4(.08,.23,.49,(.1+.24*light)*a*(1.-.43*v.y));}`
  }));
  shadows.frustumCulled=false;scene.add(shadows);
  let cx=Infinity,cz=Infinity,angle=99,sx=Infinity,sz=Infinity;
  const nearby=[];
  return (x,z,back)=>{
    nearClip.value=back*.79;
    if(Math.hypot(x-cx,z-cz)>26){
      let i=0;cx=x;cz=z;nearby.length=0;
      treesNear(x,z,mobile?475:610,t=>{
        const d=Math.hypot(x-t.x,z-t.z);
        if(d<135)nearby.push(t);
        if(i>=max||d>220&&t.tint>(mobile ? .22:.36))return;
        roots.setXYZW(i,t.x,t.y,t.z,t.tall);tones.setX(i++,t.tint);
      });
      geo.instanceCount=i;roots.needsUpdate=tones.needsUpdate=true;sx=Infinity;
    }
    const sun=uniforms.sun.value,az=Math.atan2(sun.x,sun.z);
    if(Math.hypot(x-sx,z-sz)<10&&Math.abs(angle-az)<.05)return;
    sx=x;sz=z;angle=az;
    let count=0;
    const dx=-Math.sin(az),dz=-Math.cos(az);
    for(const t of nearby){
      if(Math.hypot(x-t.x,z-t.z)>83||count>=length)continue;
      for(let k=0;k<=5;k++){
        const len=t.tall*k*.2*clamp(1.88-sun.y,.8,1.9);
        for(let a=0;a<2;a++){
          const side=(a-.5)*t.tall*.55,X=t.x+dx*len+dz*side,Z=t.z+dz*len-dx*side;
          pos.setXYZ(count*12+k*2+a,X,height(X,Z)+.065,Z);
        }
      }
      count++;
    }
    pos.needsUpdate=true;shade.setDrawRange(0,count*30);
  };
}
