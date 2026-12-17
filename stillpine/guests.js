import * as T from './vendor/three.module.min.js';
import {pieces,white} from './scenery.js';
import {clamp} from './mountain.js';
import data from './people-data.js';

// One mixed atlas and solid-colour material per group, one draw per pivot.
// UV (0,0) is reserved for solid colours by the Blender exporter.
const wardrobes=new Map();
export function wardrobe(sheet){
  if(wardrobes.has(sheet))return wardrobes.get(sheet);
  const map=new T.TextureLoader().load(sheet+'.webp');
  map.colorSpace=T.SRGBColorSpace;
  const fabric=new T.MeshPhongMaterial({map,vertexColors:true,shininess:16,specular:0x17161a});
  fabric.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      if(vMapUv.x>0.){
        diffuseColor*=texture2D(map,vMapUv);
      }`);
  };
  const build=(name,parent,x=0,y=0,z=0)=>{
    const [count,raw]=data[name];
    const bytes=Uint8Array.from(atob(raw),c=>c.charCodeAt(0));
    const source=new DataView(bytes.buffer);
    const positions=[],normals=[],colors=[],uv=[],color=new T.Color();
    for(let i=0;i<count*16;i+=16){
      for(let k=0;k<3;k++){
        positions.push(source.getInt16(i+k*2,true)/10000);
        normals.push(source.getInt8(i+6+k)/127);
      }
      color.setRGB(bytes[i+9]/255,bytes[i+10]/255,bytes[i+11]/255,T.SRGBColorSpace);
      colors.push(color.r,color.g,color.b);
      uv.push(source.getUint16(i+12,true)/65535,source.getUint16(i+14,true)/65535);
    }
    const g=new T.BufferGeometry();
    for(const [id,a] of Object.entries({position:positions,normal:normals,color:colors,uv})){
      g.setAttribute(id,new T.Float32BufferAttribute(a,id==='uv'?2:3));
    }
    g.setIndex(new T.BufferAttribute(new Uint16Array(bytes.buffer,count*16),1));
    const rig=data[name][2];
    const obj=rig?new T.SkinnedMesh(g,fabric):new T.Mesh(g,fabric);
    if(rig){
      const weights=Uint8Array.from(atob(data[name][3]),c=>c.charCodeAt(0));
      const buffer=new T.InterleavedBuffer(weights,8);
      g.setAttribute('skinIndex',new T.InterleavedBufferAttribute(buffer,4,0));
      g.setAttribute('skinWeight',new T.InterleavedBufferAttribute(buffer,4,4,true));
      const bones=[];
      for(const [joint,index,pos] of rig){
        const bone=new T.Bone();
        bone.name=joint;
        bone.position.fromArray(pos);
        if(index>=0)bone.position.sub(new T.Vector3().fromArray(rig[index][2]));
        (bones[index]||obj).add(bone);
        bones.push(bone);
      }
      obj.bind(new T.Skeleton(bones));
      obj.frustumCulled=false;
    }
    obj.name=name;obj.position.set(x,y,z);parent.add(obj);
    return obj;
  };
  wardrobes.set(sheet,build);
  return build;
}

function guitar(player){
  const wood=new T.Shape();
  wood.moveTo(.29,0);
  wood.bezierCurveTo(.29,.208,.156,.204,.018,.163);
  wood.bezierCurveTo(-.062,.14,-.099,.236,-.245,.236);
  wood.bezierCurveTo(-.533,.236,-.533,-.236,-.245,-.236);
  wood.bezierCurveTo(-.099,-.236,-.062,-.14,.018,-.163);
  wood.bezierCurveTo(.156,-.204,.29,-.208,.29,0);
  const body=new T.Mesh(new T.ExtrudeGeometry(wood,{depth:.131,bevelSize:.008,bevelThickness:.006,bevelSegments:2}),
    [new T.MeshPhongMaterial({color:0xe4a255}),new T.MeshPhongMaterial({color:0x773620})]);
  // Keep the lower bout resting on the thigh at y=.93.
  body.position.set(-.01,1.18,.318);
  body.scale.set(.84,.84,1);
  body.rotation.z=.145;
  player.add(body);
  const b=pieces();
  b.ball(0x712e18,0,0,.139,.089,.089,.003);
  b.ball(0xf6c985,0,0,.142,.081,.081,.003);
  b.ball(0x1b1012,0,0,.145,.075,.075,.003);
  b.box(0x3a211c,-.225,0,.146,.035,.139,.011);
  b.box(0x381e16,.441,0,.137,.634,.086,.026);
  b.box(0x743514,.844,0,.134,.179,.118,.034);
  for(let j=0;j<14;j++)b.box(0xbd9c63,.146+.61*(Math.exp(j*.054)-1),0,.151,.003,.087,.003);
  for(let j=0;j<6;j++){
    const y=(j-2.5)*.013;
    b.rod(0xe8dabc,[-.229,y,.159],[.885,y,.159],.0015);
    b.ball(white,.79+.047*(j%3),Math.sign(y)*.077,.133,.015,.014,.012);
  }
  body.add(b.mesh());
}
export function company(scene){
  const part=wardrobe('terrace');
  const player=part('player',scene,4.22,0,-13.81),listener=part('listener',scene,-.12,0,-13.77);
  player.rotation.y=-.8;listener.rotation.y=.565;
  guitar(player);
  const hand=part('strum',player,-.315,1.351,.34);
  const singer=part('playerHead',player,0,1.57,.087);
  const friend=part('listenerHead',listener,0,1.559,.087);
  return t=>{
    hand.rotation.z=.054+.241*Math.sin(t*9.86)+.049*Math.sin(t*19.72);
    singer.rotation.set(.074+.042*Math.cos(t*4.93),.21*Math.sin(t*.64),-.08);
    friend.rotation.set(.056*Math.cos(t*1.4),.264+.301*Math.sin(t*.57),.052);
    singer.position.y=1.57+.005*Math.sin(t*2.465);
    friend.position.y=1.559+.004*Math.sin(t*1.9);
  };
}

export function guest(scene){
  const part=wardrobe('cedar');
  const root=part('cedarBody',scene);
  const joint=Object.fromEntries(root.skeleton.bones.map(b=>[b.name,b]));
  const head=part('cedarHead',joint.neck,0,.179,.008);
  head.scale.setScalar(1.04);
  const wrap=part('wrap',root);
  const cloth=wrap.geometry.attributes.position;
  const rest=cloth.array.slice();
  const fold=pieces();
  fold.box(0xffedcf,0,0,0,.488,.089,.421);
  fold.box(0x639991,0,.052,.119,.49,.02,.041);
  const towel=fold.mesh();scene.add(towel);towel.visible=root.visible=false;
  const ease=x=>{const f=clamp(x,0,1);return f*f*(3-2*f);};
  return l=>{
    const t=l.guest,stay=l.stage===1;
    root.visible=l.seat==='sauna'&&t>0;towel.visible=false;
    if(!root.visible)return;
    const f=stay?clamp(t/4.64,0,1):clamp(Math.min(t,7-t)/2.8,0,1);
    const seated=stay?ease((t-4.75)/1.05):0;
    const remove=stay?ease((t-6.21)/1.13):0;
    const phase=(stay?8:6)*Math.PI*f;
    const walk=Math.sin(phase);
    const reach=Math.sin(remove*Math.PI);
    const lean=Math.sin(seated*Math.PI);
    const breath=Math.sin(t*1.67);
    const turn=stay?ease((t-3.97)/.74):ease((t-3.48)/.69);
    // Pivot in front of the seat and shift the pelvis back onto the bench.
    root.position.set(9.22-f*(stay?4.02:2.93),-3.6+.874-.127*seated-.023*walk*walk,
      -23.94-(stay?1.36*clamp((f-.45)/.55,0,1)+.51*seated:.17*f));
    root.rotation.y=stay?-1.57-.71*ease((f-.37)/.26)+2.28*turn:
      -1.58-.76*ease((t-1.74)/.96)-2.37*turn;
    root.rotation.z=.027*walk;
    joint.spine.rotation.set(.045*seated+.29*lean+.012*breath,-.072*walk,-.027*walk-.075*reach);
    joint.neck.rotation.set(.05+.198*reach+.039*Math.sin(t*1.5),
      stay?-.43*Math.sin(seated*1.7)*Math.exp(-Math.max(0,t-6))+.11*Math.sin(t*.59):-.17*Math.sin(t*1.3),
      .028*Math.sin(t));
    head.rotation.x=-.09*lean;
    for(const sign of [-1,1]){
      const side=sign<0?'L':'R';
      const stride=sign*walk;
      const swing=f<1?Math.max(0,-sign*Math.cos(phase))*Math.min(1,8*f,8*(1-f)):0;
      // Remove the splay of the rest pose before flexing the joints.
      joint['hip'+side].rotation.set(.32*stride-1.55*seated-.1*swing,0,-.09*sign,'XZY');
      joint['knee'+side].rotation.x=1.58*seated+.46*swing;
      joint['ankle'+side].rotation.x=-.27*stride-.22*swing+.16*seated;
      joint['shoulder'+side].rotation.set(-.065-.23*stride-.39*seated-.21*reach,0,
        sign*(-.227-.153*seated)+.27*reach,'XZY');
      // Support the hands on the fabric, then settle them on the knees.
      const lap=seated*(1-remove);
      joint['elbow'+side].rotation.set(-.29-.53*seated-.28*reach-.24*lap,0,-sign*(.239+.15*seated));
      joint['wrist'+side].rotation.set(.12+.36*seated-.1*lap,sign*.56*(1-seated),.06*sign);
    }
    wrap.visible=remove<1;
    if(wrap.visible){
      // Keep the top edge at the chest as the hem spreads across the lap.
      for(let i=0;i<cloth.count;i++){
        const x=rest[3*i],y=rest[3*i+1],z=rest[3*i+2];
        const skirt=ease((.22-y)/.54),front=ease((z+.17)/.29);
        const drape=skirt*seated;
        const chest=ease((y-.22)/.125)*(1-.91*ease((y-.39)/.065));
        const depth=z+.048*chest*front+.058*skirt*Math.abs(walk);
        cloth.setXYZ(i,x*(1+.135*drape),y+drape*(.17+.181*front),
          depth+.32*drape*front-.065*drape*(1-front)+Math.max(0,y-.176)*joint.spine.rotation.x);
      }
      cloth.needsUpdate=true;
      wrap.position.set(remove*.57,-remove*.2,0);
      wrap.scale.set(1-.45*remove,1-.86*remove,1-.39*remove);
    }
    towel.visible=remove>.77;
    towel.position.set(5.77,-2.902+(1-remove)*.45,-25.916);
  };
}
