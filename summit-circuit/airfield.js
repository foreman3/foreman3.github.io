import * as T from './vendor/three.module.min.js';
import {mesh} from './models.js';

// Paving detail is world-scaled so it keeps the same pitch on all three strips.
export function tarmac(scene,x,d,w,noise){
  const mat=new T.MeshLambertMaterial({color:0x58606b});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.grain={value:noise};
    shader.vertexShader='varying vec2 strip;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nstrip=position.xy;');
    shader.fragmentShader='uniform sampler2D grain;varying vec2 strip;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float grit=texture2D(grain,strip*.35).r;
      float stain=texture2D(grain,strip*.0038).r;
      float streak=texture2D(grain,strip*vec2(.109,.0016)).r;
      vec2 seam=abs(fract(strip/vec2(5.,7.)+.5)-.5);
      float wear=1.-smoothstep(.25,2.7,abs(abs(strip.x)-1.68));
      float joint=1.-smoothstep(.002,.012,min(seam.x,seam.y));
      diffuseColor.rgb*=.49+.58*grit+.36*stain+.21*streak-.2*joint-.69*wear*streak;
    `);
  };
  const road=mesh(scene,new T.PlaneGeometry(w*2,175),mat,x,.12,-d);
  road.rotation.x=-Math.PI/2;
}

// Rasterize the actual Blender silhouette once per asset. The result costs
// a single transparent quad and works on phones without shadow maps.
const masks=new Map();
export function imprint(scene,source,size,base=0){
  const key=source.name+':'+source.rotation.y;
  if(!masks.has(key)){
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=256;
    const ctx=canvas.getContext('2d');
    ctx.translate(128,128);ctx.scale(256/size,256/size);
    source.updateMatrixWorld(true);
    const origin=source.getWorldPosition(new T.Vector3()),v=new T.Vector3();
    source.traverse(part=>{
      if(!part.isMesh)return;
      const {attributes,index}=part.geometry;
      const pts=[];
      for(let i=0;i<attributes.position.count;i++){
        v.fromBufferAttribute(attributes.position,i).applyMatrix4(part.matrixWorld).sub(origin);
        pts.push([v.x+.71*(v.y+base),v.z-.44*(v.y+base)]);
      }
      ctx.beginPath();
      for(let j=0;j<index.count;j+=3){
        const a=pts[index.array[j]],b=pts[index.array[j+1]],c=pts[index.array[j+2]];
        if((b[0]-a[0])*(c[1]-a[1])<(b[1]-a[1])*(c[0]-a[0]))continue;
        ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...c);ctx.closePath();
      }
      ctx.fill();
    });
    masks.set(key,canvas);
  }
  const map=new T.CanvasTexture(masks.get(key));
  const mat=new T.MeshBasicMaterial({map,transparent:true,opacity:.32,depthWrite:false});
  const mark=mesh(scene,new T.PlaneGeometry(size,size),mat,source.position.x,.062,source.position.z);
  mark.rotation.x=-Math.PI/2;
  return mark;
}
