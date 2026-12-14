import * as T from './vendor/three.module.min.js';
import {batch,decal,matte,ink,orange,white,yellow} from './models.js';
import {surface,angle} from './race.js';

// Bent coconut palms with curved, tapered fronds. Bake the whole beach into
// one draw, including the dune, rock outcrops and overhead canopy.
function island(rand,type,field){
  const b=batch(),cliff=type!=='beach';
  const sand=cliff?0x514e4c:0xffde97;
  const dune=new T.PlaneGeometry(1,1,22,7),p=dune.attributes.position;
  for(let i=0;i<p.count;i++){
    const a=i%23*Math.PI/11,r=Math.floor(i/23)/7;
    const radius=r*(21+1.4*Math.sin(3*a)+1.83*Math.cos(5*a));
    const h=3.2-4.2*r*r+.31*Math.cos(5*a)*r+.28*Math.sin(a*8+r*6)*r;
    p.setXYZ(i,Math.cos(a)*radius,h,.91*radius*Math.sin(a));
  }
  dune.computeVertexNormals();
  b.part(dune,sand,0,0,0,1,1,1);
  const crag=new T.IcosahedronGeometry(1,cliff?2:1);
  const q=crag.attributes.position;
  for(let i=0;i<q.count;i++){
    const x=q.getX(i),y=q.getY(i),z=q.getZ(i);
    const jitter=.14*Math.sin(x*16+z*12+y*8);
    const ledge=cliff?Math.min(.83,y*.95+jitter*.48):y+jitter;
    q.setXYZ(i,x*(1+jitter)+y*.18,ledge,z*(1-jitter));
  }
  crag.computeVertexNormals();
  for(let i=0;i<14;i++){
    const x=rand()*25-12,z=rand()*19-10,h=cliff?rand()*26+5:rand()*2.7+1;
    b.part(crag,cliff?(i%2?0x414552:0x65605a):0x9e7c59,x,1,z,3+rand()*3,h,4,rand()*.25,i);
    if(type!=='lava')b.part(crag,i%2?0x276331:0x487a2b,x,h*.73+1.91,z,4.2,1.84,3.8,0,i);
  }
  const leaf=new T.PlaneGeometry(1,1,2,6),v=leaf.attributes.position;
  for(let i=0;i<v.count;i++){
    const f=Math.floor(i/3)/6,k=i%3-1;
    v.setXYZ(i,k*(.026+.47*Math.sin(f*Math.PI)**.72),4.9*f-6.52*f*f-.31*Math.abs(k),4.9*f);
  }
  leaf.computeVertexNormals();
  if(type!=='rock')for(let j=0;j<(cliff?3:9);j++){
    const x=rand()*24-12,z=rand()*24-12,h=rand()*8+7,dx=rand()*6-3;
    b.rod(0x775039,[x,1,z],[x+dx*.25,h*.52,z],.26);
    b.rod(0x996739,[x+dx*.25,h*.52,z],[x+dx,h,z],.185);
    for(let i=0;i<11;i++){
      const a=i*2.4,d=.74+rand()*.39,tilt=rand()*.86-.54;
      const c=[0x54972e,0x196439,0x93c138,0x328143][i%4];
      b.part(leaf,c,x+dx,h,z,d,d,d,tilt,a);
    }
  }
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.field=field;
    shader.vertexShader='varying vec3 local;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nlocal=position;');
    shader.fragmentShader='uniform sampler2D field;varying vec3 local;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float wet=smoothstep(.14,1.4,local.y);
      vec2 st=local.xz+vec2(.36,.59)*local.y;
      float grain=texture2D(field,st*.119).r;
      float tone=texture2D(field,st*.021).r;
      float stripes=fract(local.y*.39+local.x*.075+.79*tone+.18*grain);
      float fault=1.-smoothstep(.04,.145,stripes);
      float rock=step(abs(diffuseColor.r-diffuseColor.g),.064);
      diffuseColor.rgb*=(.57+.43*wet)*(.39+.91*tone+.43*grain-.32*fault*rock);
      diffuseColor.rgb+=rock*vec3(.021,.033,.005)*smoothstep(.45,.72,tone);
    `);
  };
  return b.mesh(mat);
}
function structure(kind){
  const b=batch();
  if(kind==='tower'){
    b.cyl(0x585768,0,0,0,8,6);
    b.cyl(white,0,13,0,3,21);
    b.cyl(orange,0,14,0,3.04,6);
    b.cyl(ink,0,23,0,4.2,.9);b.cyl(0xffcf41,0,25,0,2.6,3.4);
    b.cyl(orange,0,27,0,3.4,1);b.cyl(ink,0,29,0,.103,4);
  }else if(kind==='city'){
    b.box(0x3a3d59,0,-1,0,32,6,28);
    for(let i=-1;i<=1;i++){
      const x=i*10,h=33+17*i;
      b.box(0x393b62,x,h*.5,0,9,h,13);
      for(let y=3;y<h;y+=2.25){
        b.box(0x826781,x,y,0,9.3,.38,13.35);
        for(let j=-3;j<=3;j+=2)if((j+y)%3>0)
          b.box(0xffc676,x+j,y+.9,0,1.2,.83,13.13);
      }
      b.box(0xfcb783,x,h,0,9.22,.35,13.15);
    }
  }else{
    // Spectator catamaran with stepped decks and canopy.
    for(const x of [-1,1]){
      b.box(white,x*2,0,0,1.5,2,14);
      b.box(0x1362ae,x*2,.7,0,1.6,.4,14.15);
      b.box(white,x*2,.4,-7,1.49,1.25,2.7,.43);
      for(let z=-5;z<7;z+=3)b.cyl(ink,x*2,2.5,z,.08,3.6);
    }
    b.box(white,0,1.2,0,5.7,.6,14);
    b.box(ink,0,2.65,-4,4,2.4,3);
    b.box(orange,0,4.25,0,5.3,.32,12);
    b.cyl(white,0,5.3,0,.1,3);
    b.box(yellow,.9,6.5,0,1.8,.8,.07);
    for(let i=0;i<13;i++){
      const x=i%2?2.1:-2.1,z=-2+Math.floor(i/2)*1.24;
      b.cyl([0xf73b51,0x0e597c,white,yellow][i%4],x*.9,2.28,z,.28,.95);
      b.rock(i%2?0xef975d:0xbe7048,x*.9,3,z,.25,.3,.26);
      b.rod(0xec9f6c,[x*.9,2.55,z],[x*1.21,3.26,z+.22],.09);
    }
  }
  return b.mesh();
}
function arch(w){
  const b=batch();
  for(const side of [-1,1]){
    const x=side*(w+1);
    b.cyl(ink,x,5,0,1.3,15);b.cyl(orange,x,5,0,1.34,8);
    for(let i=0;i<3;i++)b.cyl(white,x,3+i*.72,0,1.36,.28);
  }
  b.box(ink,0,12,0,w*2+4,3.5,2.25);
  b.box(orange,0,13.65,0,w*2+4.1,.21,2.31);
  b.box(yellow,0,10.33,0,w*2+4.1,.13,2.31);
  for(let j=0;j<3;j++)for(let i=0;i<9;i++)if((i+j)%2===0)
    for(const s of [-1,1])b.box(white,s*(w-i),11+j,0,1,1,2.32);
  const root=b.mesh();
  root.add(decal((ctx,w,h)=>{
    ctx.font='italic 1000 54px Arial';ctx.textAlign='center';ctx.fillStyle='white';
    ctx.fillText('BREAKWATER',w/2,h*.79);
  },18,2.65,0,12,1.19,0,8));
  return root;
}
function feature(o){
  const b=batch(),w=o.w;
  if(o.kind==='ring'){
    b.part(new T.TorusGeometry(w,.23,8,48),yellow,0,0,0,1,1,1);
    b.part(new T.TorusGeometry(w+.42,.06,6,48),white,0,0,0,1,1,1);
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8;
      b.box(i%2?white:orange,Math.cos(a)*w,Math.sin(a)*w,0,.48,.31,.48,0,0,a);
    }
    return b.mesh(new T.MeshBasicMaterial({vertexColors:true}));
  }
  if(o.kind==='boom'){
    b.cyl(ink,0,.5,0,.72,2*w,0,0,Math.PI/2);
    for(let i=-w+.5;i<w;i+=1.65)b.cyl(yellow,i,.5,0,.74,.83,0,0,Math.PI/2);
    for(const x of [-w,w])b.cyl(orange,x,1.12,0,.33,2.9);
  }else if(o.kind==='cell'){
    b.part(new T.TorusGeometry(1.4,.13,8,30),0x10f9ff,0,1.98,0,1,1,1);
    const bolt=new T.Shape();
    bolt.moveTo(.61,1.24);for(const [x,y] of [[-.82,-.14],[-.12,-.14],[-.54,-1.22],[.78,.18],[.11,.18],[.61,1.24]])bolt.lineTo(x,y);
    b.part(new T.ExtrudeGeometry(bolt,{depth:.2,bevelThickness:.05,bevelSize:.04}),yellow,0,2,0,1,1,1);
    return b.mesh(new T.MeshBasicMaterial({vertexColors:true}));
  }else{
    b.box(0xf04410,0,.92,7,w*2,.56,14.5,.17);
    b.box(ink,0,1.205,7,w*1.69,.056,14.5,.17);
    for(const x of [-1,1]){
      b.box(white,x*w*.9,1.25,7,.21,.064,14.5,.17);
      for(let i=0;i<4;i++)b.box(i===0?yellow:0x00ffe5,x*1.87,2.12-i*.509,2.06+i*3,4.41,.071,1,.17,-x*.46,.078*-x);
      b.cyl(orange,w*x,2.2,0,.19,3.1);
    }
  }
  return b.mesh();
}

function bridge(w){
  const b=batch(),arch=w+7;
  for(const s of [-1,1]){
    const x=s*arch;
    b.box(0x272c41,x,4,0,6,12,9);
    for(const j of [-1,1]){
      b.box(0xe55c3e,x,26,j*3,2.3,41,2.2);
      b.box(0xffcf61,x,46.7,j*3,2.5,.42,2.3);
      for(let k=1;k<=8;k++){
        const from=[x,44-k*2,j*3],y=17;
        b.rod(0xffc48b,from,[x-s*k*3,y,j*3],.087);
        b.rod(0xffc48b,from,[x+s*k*4,y,j*3],.087);
      }
    }
    b.box(0xe55c3e,x,42,0,2.4,2.2,7);
  }
  b.box(ink,0,16,0,143,2.25,8);
  for(const z of [-4,4])b.box(0xff9c45,0,16,z,142,.26,.12);
  for(let x=-66;x<=66;x+=6)b.cyl(0xffdb85,x,17.9,3.6,.16,1.5);
  return b.mesh();
}

function stack(w){
  const b=batch();
  for(const s of [-1,1]){
    b.rock(0x5a524b,(w+15)*s,3,0,14,33,13,0,.4);
    b.rock(0x675950,(w+9)*s,12,0,10,15,8,.15,0,.37*s);
    b.rock(0x41403c,(w+7)*s,19,0,14,9,10,.25,.12);
    b.rock(0x618735,(w+10)*s,27,0,13,5,13,.1,.05);
  }
  b.rock(0x554b43,0,21,0,w+11,6,9);
  b.rock(0x769736,0,26,0,w+7,3,8);
  return b.mesh(matte);
}
function turbine(){
  const b=batch(),tips=batch();
  b.cyl(0xff5319,0,3,0,3,11);b.cyl(white,0,20,0,1.13,33);
  b.box(white,0,37,0,3,3,6);b.ball(white,0,37,3,1.79,1.79,2.1);
  for(let i=0;i<3;i++){
    const a=i*Math.PI*2/3;
    tips.rock(white,Math.sin(a)*10,Math.cos(a)*10,0,1.27,12,.54,0,0,-a);
    tips.rock(orange,Math.sin(a)*19,Math.cos(a)*19,0,.33,1.5,.24,0,0,-a);
  }
  const mast=b.mesh(),rotor=tips.mesh();
  rotor.position.set(0,37,3.5);mast.add(rotor);
  return mast;
}

export function coast(t,field){
  const root=new T.Group(),floats=[];
  let seed=743+t.index;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function place(obj,s,lane,rotation=0){
    const p=t.at(s,lane);
    obj.position.set(p.x,0,p.z);obj.rotation.y=-p.h+rotation;
    root.add(obj);return obj;
  }
  const markers=batch(),buoys=[],spacing=t.length/Math.round(t.length/14);
  for(let j=0;j<t.length-1;j+=spacing)for(const side of [-1,1]){
    const {x,z,h}=t.at(j,side*t.width),col=side<0?orange:yellow;
    buoys.push({x,z,side});
    const big=Math.round(j/spacing)%4===0;
    const top=big?3.65:1.72;
    markers.cyl(col,x,top/2-.65,z,big ? .89:.65,top+1.3);
    markers.cyl(white,x,top-.56,z,big ? .91:.67,.35);
    markers.cyl(ink,x,.22,z,big ? .95:.7,.23);
    if(big){
      markers.cyl(white,x,top+1,z,.053,3);
      markers.box(col,x+Math.cos(h)*side,top+1.82,z+Math.sin(h)*side,2.09,1.16,.071,0,-h);
    }
    const turn=angle(t.at(j+21).h-h);
    if(Math.abs(turn)>.24 && side*turn<0){
      const q=t.at(j,side*(t.width+3));
      markers.box(ink,q.x,3.41,q.z,5,3.3,.3,0,-h);
      for(const a of [-1,1])for(const l of [-1,1]){
        const dx=l*Math.cos(h),dz=l*Math.sin(h);
        markers.box(yellow,q.x+dx,3.41+a*.56,q.z+dz,1.72,.49,.38,0,-h,a*side*.78);
      }
    }
  }
  root.add(markers.mesh());
  place(arch(t.width),0,0);
  const type=t.sky==='metro'?'city':t.sky==='squall'?'rock':t.index===5?'lava':'beach';
  const spots=[],wind=[];
  if(t.index===4)for(const s of [204,885])place(bridge(t.width),s,0);
  if(t.index===2||t.index===5)for(const s of (t.index===2?[214]:[177,597,1063]))place(stack(t.width),s,0);
  if(t.sky==='squall')for(let i=0;i<8;i++){
    const unit=place(turbine(),i*161+73,-71,.7);
    wind.push(unit.children[0]);
  }
  for(let side of [-1,1])for(let s=4;s<t.length;s+=side===1?45:56){
    const kind=s<55?'boat':s<105&&side<0?'tower':rand()<.21?'boat':type;
    const radius=kind==='boat'?10:kind==='tower'?9:22;
    const lane=side*(t.width+radius+5+rand()*16),p=t.at(s,lane);
    const near=q=>Math.hypot(q.x-p.x,q.z-p.z);
    if(t.pts.some(q=>near(q)<t.width+radius+1)||spots.some(q=>near(q)<radius+q.radius))continue;
    spots.push({...p,radius});
    const obj=['boat','city','tower'].includes(kind)?structure(kind):island(rand,kind,field);
    place(obj,s,lane,kind==='city'?0:rand()*2);
    if(kind==='boat')floats.push({obj,kind});
    if(kind==='city')obj.scale.y=.5+rand()*1.3;
  }
  for(const o of t.items)floats.push({obj:place(feature(o),o.s,o.lane),kind:o.kind});
  return {root,spots,buoys,update(time){
    for(const rotor of wind)rotor.rotation.z=time*(t.index===6?1.48:.95);
    for(const {obj,kind} of floats){
      const p=obj.position;
      if(kind==='ring'){p.y=8.4;obj.rotation.z=time*.4;continue;}
      p.y=surface(p.x,p.z,time,t.chop)*(kind==='boat' ? .48:1);
      if(kind==='cell')p.y+=Math.sin(time*3)*.23;
    }
  }};
}
