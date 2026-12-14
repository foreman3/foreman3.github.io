import * as T from './vendor/three.module.min.js';
import models from './fleet-data.js';

// Blender packs each vertex into 12 bytes followed by unsigned triangle indices.
// Decode each part once. Meshes in one scene share geometry and materials.
const cache=new Map();
function geometry(encoded,count,quant){
  if(cache.has(encoded))return cache.get(encoded);
  const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
  const coords=new Int16Array(bytes.buffer),normals=new Int8Array(bytes.buffer);
  const pos=new Float32Array(count*3),normal=new Float32Array(count*3),color=new Float32Array(count*3);
  for(let i=0;i<count;i++)for(let j=0;j<3;j++){
    const k=i*3+j;
    pos[k]=coords[i*6+j]/quant;
    normal[k]=normals[i*12+6+j]/127;
    color[k]=(bytes[i*12+9+j]/255)**2.2;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.BufferAttribute(normal,3));
  geo.setAttribute('color',new T.BufferAttribute(color,3));
  geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes.buffer,count*12),1));
  cache.set(encoded,geo);
  return geo;
}

function surface(finish,sky,noise){
  const params={vertexColors:true,side:T.DoubleSide};
  if(finish==='glow')return new T.MeshBasicMaterial(params);
  const gloss={paint:.16,glass:.64,alloy:.43}[finish]||0;
  const mat=new T.MeshPhongMaterial({...params,shininess:gloss?55:12,specular:gloss?0x777979:0x141619});
  if(finish==='glass'){
    mat.transparent=true;mat.opacity=.74;mat.depthWrite=false;mat.forceSinglePass=true;
  }
  if(finish==='stone'||finish==='moss'){
    mat.customProgramCacheKey=()=>finish;
    mat.onBeforeCompile=shader=>{
      shader.uniforms.rockNoise={value:noise};
      shader.vertexShader='varying vec3 rockPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nrockPos=(modelMatrix*vec4(position,1.)).xyz;');
      shader.fragmentShader='varying vec3 rockPos;uniform sampler2D rockNoise;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 uvRock=rockPos.xz+rockPos.y*vec2(.46,.85);
        float grain=texture2D(rockNoise,uvRock*.19).r;
        float coarse=texture2D(rockNoise,uvRock*.007).r;
        float fine=texture2D(rockNoise,uvRock*.037).r;
        float bed=.74+.36*coarse+.28*fine+.22*grain;
        ${finish==='stone'?`
          float joint=fract(rockPos.y*.51+dot(rockPos.xz,vec2(.024,.12))+.26*fine+.17*grain);
          bed-=.45*(1.-smoothstep(.018,.123,joint));
          float moss=smoothstep(.56,.82,.72*coarse+.28*fine)*smoothstep(.12,.74,normalize(vNormal).y+.13);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.149,.218,.044),moss);`:
          'bed+=.47*(grain-.5);'}
        diffuseColor.rgb*=bed*bed;
      `);
    };
  }
  if(gloss){
    // Sample the same mountain panorama as the sky dome in reflection space.
    mat.onBeforeCompile=shader=>{
      shader.uniforms.alpineSky={value:sky};
      shader.fragmentShader='uniform sampler2D alpineSky;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 eyeDir=normalize(vViewPosition);
        vec3 ray=inverseTransformDirection(reflect(-eyeDir,normal),viewMatrix);
        float u=abs(.5+atan(ray.x,-ray.z)/3.14159);
        vec3 env=texture2D(alpineSky,vec2(1.-abs(1.-u),.21+asin(clamp(ray.y,-1.,1.))*.955)).rgb;
        env=mix(vec3(.18,.27,.28),env,smoothstep(-.25,.06,ray.y));
        float facing=1.-clamp(dot(eyeDir,normal),0.,1.);
        outgoingLight=mix(outgoingLight,pow(env,vec3(2.2)),${gloss}*(.48+.9*facing*facing));
        #include <opaque_fragment>`);
    };
    mat.customProgramCacheKey=()=>finish;
  }
  return mat;
}

export function fleet(sky,noise){
  const materials=new Map();
  return (parent,name,tint)=>{
    const root=new T.Group();
    root.name=name;parent.add(root);
    for(const [part,finish,origin,quant,count,data] of models[name]){
      if(!materials.has(finish))materials.set(finish,surface(finish,sky,noise));
      let mat=materials.get(finish);
      if(tint&&finish==='fabric'){
        mat=mat.clone();mat.color.set(tint);
      }
      const obj=new T.Mesh(geometry(data,count,quant),mat);
      obj.position.fromArray(origin);obj.name=part;
      root.add(obj);
    }
    return root;
  };
}
