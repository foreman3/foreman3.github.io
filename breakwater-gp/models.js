import * as T from './vendor/three.module.min.js';
import {fleet} from './race.js';

export const ink=0x10192b, white=0xf5fcff, orange=0xff491d, yellow=0xffcb19;
const cube=new T.BoxGeometry(), orb=new T.SphereGeometry(1,16,10);
const pole=new T.CylinderGeometry(1,1,1,12), low=new T.IcosahedronGeometry(1,0);
export const metal=new T.MeshPhongMaterial({vertexColors:true,shininess:38,specular:0x393943});
export const matte=new T.MeshLambertMaterial({vertexColors:true});
const v=new T.Vector3(),n=new T.Vector3(),m=new T.Matrix4(),normal=new T.Matrix3(),rgb=new T.Color();
const yAxis=new T.Vector3(0,1,0);

// Bake all rigid pieces into one indexed mesh. Local forward is -Z.
export function batch(){
  const pos=[],norm=[],colors=[],idx=[];
  function part(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const k=pos.length/3;
    const rot=rx.isQuaternion?rx:new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
    m.compose(v.set(x,y,z),rot,n.set(w,h,d));
    normal.getNormalMatrix(m);rgb.set(c);
    const a=g.attributes;
    for(let i=0;i<a.position.count;i++){
      v.fromBufferAttribute(a.position,i).applyMatrix4(m);
      n.fromBufferAttribute(a.normal,i).applyNormalMatrix(normal);
      pos.push(v.x,v.y,v.z);norm.push(n.x,n.y,n.z);colors.push(rgb.r,rgb.g,rgb.b);
    }
    if(g.index)for(const i of g.index.array)idx.push(k+i);
    else for(let i=0;i<a.position.count;i++)idx.push(k+i);
  }
  function rod(c,a,b,r){
    const dir=new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a));
    const len=dir.length(),rot=new T.Quaternion().setFromUnitVectors(yAxis,dir.normalize());
    part(pole,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,len,r,rot);
  }
  function mesh(material=metal){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(idx);
    return new T.Mesh(geo,material);
  }
  return {part,rod,mesh,box:(...a)=>part(cube,...a),ball:(...a)=>part(orb,...a),
    rock:(...a)=>part(low,...a),cyl:(c,x,y,z,r,h,...angles)=>part(pole,c,x,y,z,r,h,r,...angles)};
}

export function decal(draw,w,h,x,y,z,rot=0,aspect=2){
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=512/aspect;
  draw(canvas.getContext('2d'),canvas.width,canvas.height);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false}));
  plane.position.set(x,y,z);plane.rotation.y=rot;
  return plane;
}

// Interpolate hard chines, deck and cowling between shaped cross sections.
function shell(b,color,rows){
  const verts=[];
  const rings=rows.map(([z,w,bottom,top])=>[
    [-w*.64,bottom,z],[w*.64,bottom,z],[w,bottom+(top-bottom)*.65,z],
    [w*.87,top,z],[-w*.87,top,z],[-w,bottom+(top-bottom)*.65,z]]);
  for(let i=1;i<rings.length;i++){
    const a=rings[i-1],d=rings[i];
    for(let j=0;j<6;j++){
      const k=(j+1)%6;
      verts.push(...a[j],...a[k],...d[j],...a[k],...d[k],...d[j]);
    }
  }
  for(let i=1;i<5;i++)verts.push(...rings[0][0],...rings[0][i+1],...rings[0][i],
    ...rings.at(-1)[0],...rings.at(-1)[i],...rings.at(-1)[i+1]);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();
  b.part(g,color,0,0,0,1,1,1);
}

const rivals=[null,['#1341ff','#79eaff',15],['#ff327f','#fff295',32],['#a2ea13','#05518a',71],['#ffd621','#fb3826',34],['#9325ff','#49fad1',99]];
export function machine(id,model){
  const {color,trim,number}=fleet[model];
  const [paint,edge,num]=rivals[id]||[color,trim,number];
  const b=batch(),suit=batch(),rubber=0x222836,silver=0x8eacbd;
  const width=[1,.89,1.08,1][model],bow=[2.16,1.95,2.44,2.24][model];
  const rows=[[-bow,.08,.37,.54],[-1.54,.65,.01,.47],[-.85,.88,-.29,.38],[.45,.85,-.36,.32],[1.55,.76,-.13,.29],[1.83,.61,-.04,.26]];
  shell(b,ink,rows);
  shell(b,edge,rows.map(([z,w,,y])=>[z,w*1.008,y-.145,y-.064]));
  shell(b,paint,rows.map(([z,w,,y])=>[z,w*1.02,y-.067,y+.062]));
  shell(b,white,[[-bow,.07,.53,.59],[-1.42,.64,.43,.73],[-.89,.75,.38,.81],[-.32,.55,.34,.66],[.31,.33,.27,.56],[1.56,.52,.28,.44]]);
  shell(b,paint,[[-bow+.07,.095,.56,.64],[-1.35,.42,.69,.85],[-.8,.5,.72,1.06],[-.41,.29,.64,.89]]);
  shell(b,rubber,[[-.52,.21,.52,.73],[.28,.335,.34,.82],[.93,.36,.36,.91],[1.36,.41,.34,.83],[1.51,.39,.32,.56]]);
  b.box(ink,0,.338,1.59,1.24,.1,.38);
  b.rod(silver,[-.51,.61,1.5],[.51,.61,1.5],.047);
  for(const side of [-1,1]){
    const x=side;
    b.rod(ink,[.54*x,.38,1.33],[.5*x,.61,1.5],.054);
    b.box(paint,.47*x,.64,1.06,.18,.35,.9,.19,.05*x);
    b.box(edge,.51*x,.72,.93,.16,.08,.59,.15);
    b.box(rubber,.62*x,.37,.25,.31,.05,1.44);
    b.box(ink,.65*x,.61,-.94,.09,.13,.56,.06,-.12*x);
    for(let i=0;i<4;i++)b.box(silver,.703*x,.607,-1.13+i*.114,.03,.121,.025,-.22,-.12*x);
    b.box(ink,.514*x,.665,1.063,.12,.091,.76,.18);
    b.box(ink,.664*x,.327,1.482,.162,.086,.44,.08);
    b.rod(silver,[.5*x,.41,1.28],[.59*x,.52,.78],.034);
    b.box(edge,.612*x,.729,-1,.092,.024,.61,.061,-.096*x);
    b.box(white,.72*x,.53,1.23,.095,.072,.68,.13);
    b.box(0xfc2824,.47*x,.445,1.76,.29,.069,.039);
    if(model===2||model===3){
      b.rod(ink,[x*.49,.39,1.64],[x*.49,.81,1.74],.046);
      b.box(paint,x*.5,.85,1.71,.34,.09,.41,-.14);
    }
    b.rod(ink,[0,.83,-.71],[x*.46,1.14,-.52],.041);
    b.rod(rubber,[x*.32,1.14,-.52],[x*.59,1.14,-.52],.052);
    b.rod(ink,[x*.19,.94,.35],[x*.4,.91,-.17],.151);
    b.ball(paint,x*.4,.93,-.17,.136,.15,.158);
    b.rod(rubber,[x*.4,.89,-.17],[x*.48,.51,.28],.116);
    b.ball(ink,x*.49,.47,.17,.138,.121,.245);
    b.box(edge,x*.49,.413,.17,.24,.042,.39);
  }
  b.cyl(ink,0,.085,1.81,.232,.3,Math.PI/2);
  b.cyl(silver,0,.085,1.966,.171,.025,Math.PI/2);
  b.cyl(0x030815,0,.085,1.984,.132,.02,Math.PI/2);
  b.ball(0x17374e,0,1.013,-.91,.39,.18,.244,-.36);
  // Rider, articulated at hips for counterbalance.
  suit.ball(rubber,0,.04,0,.307,.213,.25);
  suit.ball(paint,0,.45,-.165,.366,.491,.24,-.36);
  suit.ball(ink,0,.49,-.127,.316,.394,.243,-.36);
  suit.ball(edge,0,.24,-.08,.322,.071,.226,-.36);
  suit.ball(ink,0,.865,-.325,.143,.181,.143);
  for(const x of [-1,1]){
    suit.rod(paint,[x*.29,.676,-.254],[x*.51,.395,-.448],.113);
    suit.ball(white,x*.301,.68,-.255,.132,.117,.148);
    suit.rod(rubber,[x*.51,.397,-.448],[x*.443,.22,-.859],.087);
    suit.ball(edge,x*.5,.38,-.475,.106,.116,.107);
    suit.ball(ink,x*.44,.22,-.857,.098,.097,.104);
    suit.rod(edge,[x*.21,.701,-.107],[x*.19,.28,.041],.024);
  }
  suit.ball(white,0,1.066,-.377,.243,.253,.262);
  suit.ball(paint,0,1.12,-.379,.249,.208,.267);
  suit.ball(edge,0,1.124,-.379,.099,.216,.278);
  suit.ball(0x06162d,0,1.063,-.485,.251,.14,.247);
  suit.ball(0x1e6687,0,1.101,-.588,.212,.083,.151);
  suit.ball(paint,0,.963,-.527,.219,.084,.209);
  for(const side of [-1,1]){
    suit.cyl(ink,side*.239,1.085,-.381,.064,.036,0,0,Math.PI/2);
    suit.cyl(edge,side*.258,1.085,-.381,.038,.013,0,0,Math.PI/2);
    suit.rod(white,[side*.224,.24,-.02],[side*.096,.23,.081],.033);
  }
  suit.box(ink,0,.931,-.338,.32,.071,.32);
  const body=b.mesh(),rider=suit.mesh();
  rider.position.set(0,.929,.353);body.add(rider);
  const bib=decal((ctx,w,h)=>{
    ctx.textAlign='center';ctx.fillStyle='white';ctx.font='italic 900 360px Arial';
    ctx.fillText(String(num).padStart(2,'0'),w/2,h*.76);
  },.35,.35,0,.568,.12,0,1);
  bib.rotation.x=-.36;rider.add(bib);
  for(const side of [-1,1]){
    const panel=decal((ctx,w,h)=>{
      ctx.fillStyle='#0a1528';ctx.fillRect(0,0,w,h);
      ctx.fillStyle=edge;ctx.fillRect(0,h-13,w,13);
      ctx.font='italic 900 88px Arial';ctx.fillStyle='white';
      ctx.textAlign='center';ctx.fillText((id?'GP':fleet[model].name.toUpperCase())+' '+String(num).padStart(2,'0'),256,92);
    },.825,.2,side*.586,.626,1.044,side*Math.PI*.5,4);
    panel.rotation.order='YXZ';panel.rotation.z=side*.17;
    body.add(panel);
  }
  body.scale.set(width,1,1);
  const glow=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshBasicMaterial({color:0x7dfaff,transparent:true,opacity:.88}));
  glow.position.set(0,.1,2.37);glow.scale.set(.154,.154,.79);body.add(glow);
  return {body,rider,glow};
}
