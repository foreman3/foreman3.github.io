import * as T from './vendor/three.module.min.js';
import {pieces,white,dark,silver} from './scenery.js';
import {random} from './mountain.js';
import {surface,frame,rim} from './luge.js';

// Local +Z is the head end. The athlete lies on a low shell between the
// two steel runners, looking downhill past the tips of the boots.
function racer(color){
  const b=pieces(),face=pieces(),visor=0x123149,trim=0xffb428;
  b.ball(dark,0,.145,.06,.258,.085,.65);
  b.ball(color,0,.164,.085,.27,.074,.597);
  b.ball(color,0,.285,.198,.223,.141,.41);
  b.ball(white,0,.34,.432,.234,.135,.21);
  b.ball(color,0,.363,.465,.219,.13,.178);
  b.ball(dark,0,.358,.572,.129,.104,.125);
  for(const k of [-1,1]){
    const x=k*.174;
    b.rod(silver,[x,.031,.65],[x,.031,-.629],.021);
    b.rod(dark,[x,.068,.581],[x,.068,-.579],.036);
    b.rod(dark,[x,.055,-.6],[x,.194,-.748],.032);
    b.rod(trim,[x,.194,-.748],[x,.261,-.728],.031);
    for(const z of [-.31,.285])b.rod(silver,[x,.058,z],[x*.89,.163,z],.029);
    b.rod(color,[k*.105,.236,-.039],[k*.083,.271,-.486],.099);
    b.rod(white,[k*.083,.269,-.487],[k*.078,.241,-.59],.086);
    b.rod(dark,[k*.078,.241,-.59],[k*.07,.222,-.893],.073);
    b.ball(color,k*.071,.271,-.93,.076,.102,.16);
    b.ball(white,k*.071,.32,-1.027,.069,.059,.127);
    b.rod(color,[k*.189,.359,.438],[k*.235,.246,.148],.069);
    b.rod(white,[k*.235,.246,.148],[k*.235,.231,.06],.065);
    b.rod(dark,[k*.235,.231,.06],[k*.218,.21,-.109],.056);
    b.ball(trim,k*.22,.205,-.146,.055,.062,.094);
    b.rod(white,[k*.065,.475,.436],[k*.059,.406,.107],.012);
    face.ball(color,k*.137,.479,.69,.024,.068,.059);
    face.rod(trim,[k*.05,.635,.675],[k*.05,.593,.8],.012);
  }
  face.ball(white,0,.493,.671,.151,.154,.171);
  face.ball(dark,0,.48,.677,.155,.067,.175);
  face.ball(visor,0,.53,.563,.145,.097,.105);
  face.ball(color,0,.527,.777,.113,.087,.079);
  const sled=b.mesh(),helmet=face.mesh();
  sled.add(helmet);
  return {sled,helmet};
}

// Sweep rows of cross-section points along the surveyed centreline.
function strip(rows,width,material,point){
  const geometry=new T.PlaneGeometry(1,1,width-1,rows-1);
  const {position,uv}=geometry.attributes;
  for(let i=0;i<rows;i++)for(let j=0;j<width;j++){
    const p=point(i,j);
    position.setXYZ(i*width+j,p.x,p.y,p.z);
    uv.setXY(i*width+j,j/(width-1),i);
  }
  geometry.computeVertexNormals();
  return new T.Mesh(geometry,material);
}
function iceSheet(sky,r){
  const material=new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{...sky.uniforms,team:{value:new T.Color(r.color).convertLinearToSRGB()}},
    vertexShader:`varying vec2 lane; varying vec3 p,n;
      void main(){lane=uv;p=position;n=-normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec2 lane;varying vec3 p,n;
      uniform sampler2D field,sky;
      uniform float light,gold;uniform vec3 haze,sun,team;
      void main(){
        vec3 N=normalize(n),V=normalize(cameraPosition-p);
        float d=length(cameraPosition-p);
        float grain=texture2D(field,lane*vec2(.95,.004)).r;
        float scuff=texture2D(field,lane*vec2(3.,.002)).r;
        float edge=abs(lane.x-.5)*2.;
        float wall=smoothstep(.53,1.,edge);
        vec3 col=mix(vec3(.76,.91,.98),vec3(.24,.56,.77),wall);
        col+=.23*(grain-.5)+.15*(scuff-.5);
        float fresnel=pow(1.-max(0.,dot(N,V)),3.);
        vec3 R=reflect(-V,N);
        vec3 peaks=texture2D(sky,vec2(.5+.28*R.x,.435+.26*R.y)).rgb;
        col=mix(col,peaks,.15+.24*fresnel);
        col+=.13*max(0.,dot(sun,N));
        col+=vec3(.49,.42,.34)*pow(max(0.,dot(R,sun)),64.);
        float trim=1.-smoothstep(.005,.012+fwidth(edge),abs(edge-.84));
        col=mix(col,team,trim*.85);
        col=mix(col,vec3(1.),step(.956,edge));
        float band=abs(fract(lane.y/25.)-.5)*25.;
        col*=1.-.14*(1.-smoothstep(.02,.055+fwidth(lane.y),band));
        col*=mix(vec3(.35,.55,.8)+.32*exp(-d*.1),vec3(1.,1.-.05*gold,1.-.14*gold),light);
        gl_FragColor=vec4(mix(col,haze,smoothstep(70.,240.,d)),1.);
      }`
  });
  // Continue the ice uphill behind the sled during the countdown.
  return strip(r.path.length+8,33,material,(i,j)=>surface(i<8?frame(r,i-8):r.path[i-8],(j/16-1)*rim));
}

function scenery(group,r,fir){
  const metal=pieces(),lamps=pieces(),trees=pieces(),rand=random(7845+r.id);
  const board=new T.PlaneGeometry(),timber=0x683828,concrete=0x718897;
  const wallMat=new T.MeshLambertMaterial({color:0xd1e3eb,side:T.DoubleSide});
  const frost=new T.MeshLambertMaterial({color:0xe9f5ff,side:T.DoubleSide});
  const point=(f,side,h)=>({x:f.x+side*Math.cos(f.yaw),y:f.y+h,z:f.z+side*Math.sin(f.yaw)});
  const rail=(a,b,h,c,size)=>metal.rod(c,[a.x,a.y+h,a.z],[b.x,b.y+h,b.z],size);
  for(const sign of [-1,1]){
    const edge=r.path.map(f=>surface(f,rim*sign));
    const start=surface(frame(r,-8),rim*sign);
    rail(start,edge[0],.57,r.color,.097);
    rail(start,edge[0],.08,silver,.053);
    const pad=surface(frame(r,-4),rim*sign);
    metal.box(concrete,pad.x,pad.y+.28,pad.z,.16,.65,8.15,-Math.asin(r.path[0].grade));
    for(const d of [0,5,10]){
      const a=edge[d];
      metal.box(r.color,a.x,a.y+.98,a.z,.22,2.08,.3);
      lamps.box(white,a.x,a.y+1.9,a.z,.23,.09,.31);
    }
    // Steel push-off handles just outside the athlete's shoulders.
    const x=sign*.46;
    metal.rod(silver,[x,.02,.12],[x,.48,.12],.032);
    metal.rod(dark,[x,.48,.12],[sign*.32,.48,.12],.037);
    group.add(strip(edge.length,2,wallMat,(d,j)=>{
      const p=edge[d];return {x:p.x,y:p.y+(j ? .57:-2.95),z:p.z};
    }));
    group.add(strip(edge.length,5,frost,(d,j)=>{
      const f=r.path[d],a=edge[d];
      if(!j)return {x:a.x,y:a.y-.23,z:a.z};
      return point(f,sign*[0,4,7,13,21][j],-1.61-.42*j+.83*Math.sin(d*.06+sign*j));
    }));
    for(let d=0;d<edge.length-4;d+=4){
      const a=edge[d],b=edge[d+4],f=r.path[d];
      rail(a,b,.57,d%16<12?r.color:white,.097);
      rail(a,b,.08,silver,.053);
      if(d%12===0){
        const post=point({...a,yaw:f.yaw},sign*.15,0);
        metal.pole(concrete,post.x,a.y-.24,post.z,.131,2.76);
        lamps.box(0xc5ffff,post.x,a.y+1.13,post.z,.197,.34,.189,0,-f.yaw);
      }
      for(let k=0;k<2;k++){
        const p=point(f,sign*(9.5+rand()*4+k*6),-3.85),h=5+rand()*14;
        trees.add(board,white,p.x,p.y+h*.44,p.z,h*.66,h,1,0,-f.yaw-sign*.48);
      }
    }
  }
  const forest=trees.mesh();
  forest.geometry.setAttribute('uv',new T.Float32BufferAttribute(Array(forest.geometry.attributes.position.count/4).fill([0,1,1,1,0,0,1,0]).flat(),2));
  forest.material=new T.MeshLambertMaterial({map:fir,alphaTest:.38,side:T.DoubleSide});
  group.add(forest);
  // Timber sun shades and illuminated ribs follow the banked ice.
  for(const [i,bend] of r.bends.entries()){
    const length=i%4===2?60:0;
    for(let j=0;j<=length;j+=6){
      const f=r.path[bend.start+j],h=4.83;
      for(const k of [-1,1]){
        const p=point(f,k*4.5,0);
        metal.pole(timber,p.x,p.y+1,p.z,.158,7.9);
      }
      metal.box(timber,f.x,f.y+h,f.z,9.75,.29,.34,0,-f.yaw);
      lamps.box(0xedfeff,f.x,f.y+h-.16,f.z,6.7,.052,.14,0,-f.yaw);
      if(length){
        metal.box(0x274052,f.x,f.y+h+.28,f.z,10.1,.23,7.82,0,-f.yaw);
        metal.box(white,f.x,f.y+h+.456,f.z,10.12,.14,7.84,0,-f.yaw);
      }
    }
    // Direction boards on the outside of each bend.
    const k=-Math.sign(bend.rate);
    for(let j=8;j<bend.end-bend.start-8;j+=16){
      const d=bend.start+j,f=r.path[d],p=surface(f,k*rim);
      metal.box(r.color,p.x,p.y+1.32,p.z,1.44,1.23,.078,0,-f.yaw);
      for(const l of [-1,1]){
        lamps.box(white,p.x-.081*Math.sin(f.yaw),p.y+1.32+l*.21,p.z+.081*Math.cos(f.yaw),.82,.165,.052,0,-f.yaw,k*l*.6);
      }
    }
  }
  const f=r.path[r.length];
  for(const k of [-1,1]){
    const p=point(f,3.35*k,1.89);metal.pole(r.color,p.x,p.y,p.z,.16,5.1);
  }
  for(let i=0;i<16;i++)for(let j=0;j<2;j++){
    const p=point(f,(i-7.5)*.43,3.93+j*.43);
    metal.box((i+j)%2?dark:white,p.x,p.y,p.z,.43,.43,.32,0,-f.yaw);
  }
  group.add(metal.mesh(),lamps.mesh(true));
}

export function lugePark(r,sky,fir){
  const group=new T.Group(),{sled,helmet}=racer(r.color);
  const shadow=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({
    color:0x10325a,transparent:true,opacity:.42
  }));
  shadow.scale.set(.32,1,1);shadow.rotation.x=-Math.PI/2;shadow.position.y=.01;
  sled.add(shadow);
  const ice=iceSheet(sky,r);
  group.add(ice,sled);
  scenery(group,r,fir);
  const normal=new T.Vector3(),target=new T.Vector3();
  group.userData.draw=(t,camera,aspect,reduced)=>{
    const {d,x}=t,f=frame(r,d),p=surface(f,x);
    // Keep the detailed mesh close to the camera. Farther ice is in fog.
    const row=32*6,first=Math.max(0,Math.floor(d)-40);
    ice.geometry.setDrawRange(first*row,375*row);
    const front=surface(frame(r,d+.8),x),rear=surface(frame(r,d-.8),x);
    const pitch=Math.atan2(front.y-rear.y,Math.hypot(front.x-rear.x,front.z-rear.z));
    sled.rotation.set(pitch,-f.yaw,p.angle,'YXZ');
    normal.set(0,1,0).applyQuaternion(sled.quaternion);
    sled.position.set(p.x,p.y,p.z).addScaledVector(normal,.023);
    helmet.visible=!t.helmet;
    helmet.position.x=t.lean*.048;
    const aim=surface(frame(r,d+(t.helmet?10:6)),x*.45);
    target.set(aim.x,aim.y,aim.z).addScaledVector(normal,t.helmet ? .31:.42);
    if(t.helmet){
      sled.localToWorld(camera.position.set(0,.592,.56));
    }else{
      const behind=surface(frame(r,d-3.65),x*.61);
      camera.position.set(behind.x,behind.y+.65,behind.z).addScaledVector(normal,1.18);
    }
    camera.up.set(0,1,0).lerp(normal,reduced ? .15:t.helmet ? .71:.44).normalize();
    camera.aspect=aspect;
    camera.fov=64+(reduced?0:t.speed*.34)+Math.max(0,1.39-aspect)*14;
    camera.lookAt(target);
  };
  return group;
}
