// Each game supplies its own Three.js namespace to keep one renderer per page.
// Sample only active frames. Lower the backing resolution after sustained slow
// frames, then require several seconds of headroom before increasing it again.
export function frameBudget(mobile,resize){
  let samples=0,total=0,good=0,percent=100;
  return {
    get scale(){return percent/100},
    sample(dt){
      if(!mobile||!dt||dt<0||dt>.2||document.hidden)return;
      total+=dt;
      if(++samples<48)return;
      const mean=total/samples;
      total=samples=0;
      good=mean<.021?good+1:0;
      const next=mean>.033?Math.max(68,percent-16):good>=5?Math.min(100,percent+8):percent;
      if(next!==percent){percent=next;good=0;resize();}
    }
  };
}

// Quantized Blender meshes. Pure red/green vertices encode two team colors
// with the baked occlusion retained as the channel intensity.
export function unpack(T,record,paint,trim){
  const [,,,quant,count,encoded]=record;
  const binary=atob(encoded),bytes=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
  const coords=new Int16Array(bytes.buffer),normals=new Int8Array(bytes.buffer);
  const pos=new Float32Array(count*3),normal=new Float32Array(count*3),color=new Float32Array(count*3);
  const shade=new T.Color();
  const a=paint&&new T.Color(paint),b=trim&&new T.Color(trim);
  for(let i=0;i<count;i++){
    const c=i*12+9,k=i*3;
    for(let j=0;j<3;j++){
      pos[k+j]=coords[i*6+j]/quant;
      normal[k+j]=normals[c-3+j]/127;
      color[k+j]=(bytes[c+j]/255)**2.2;
    }
    if(a&&b&&bytes[c+2]===0){
      if(bytes[c+1]===0)shade.copy(a).multiplyScalar(color[k]).toArray(color,k);
      else if(bytes[c]===0)shade.copy(b).multiplyScalar(color[k+1]).toArray(color,k);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.BufferAttribute(normal,3));
  geo.setAttribute('color',new T.BufferAttribute(color,3));
  geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes.buffer,count*12),1));
  return geo;
}

export function weatherField(T,refresh){
  const tex=new T.TextureLoader().load(new URL('./weather-field.png',import.meta.url).href,refresh);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  return {value:tex};
}

// Two advecting layers from a periodic density field. The lower layer
// projects onto the terrain. Alpha contains baked light transmission.
export const atmosphere=`
uniform sampler2D field;
vec2 drift(float t){return vec2(-.0018,.00052)*t;}
float cloudCover(vec2 p,float t){
  return smoothstep(.45,.79,texture2D(field,p*.00068+drift(t)).r);
}
vec3 clouds(vec3 sky,vec3 ray,vec3 sun,float t,vec3 tint,float storm){
  vec2 uv=ray.xz*(.13/max(.14,ray.y+.13))+cameraPosition.xz*.000068;
  vec4 cloud=texture2D(field,uv+drift(t));
  float plume=texture2D(field,uv*2.76+drift(t)*1.45).r;
  float body=cloud.r+.19*(plume-.5);
  float opacity=smoothstep(.525-storm*.16,.7-storm*.15,body);
  float rim=pow(max(0.,dot(ray,sun)),8.);
  vec3 shade=mix(vec3(.57,.69,.84),vec3(.22,.295,.39),storm);
  vec3 lit=mix(shade,tint,clamp(cloud.a*.96+plume*.32-.13,0.,1.));
  lit+=tint*rim*(1.-opacity)*.57;
  float mask=smoothstep(.105,.41,ray.y);
  return mix(sky,lit,mask*opacity*.72)+rim*tint*.064*mask;
}
`;

// Quarter-megapixel planar reflection for desktop. The render target is
// transparent outside nearby geometry so distant water keeps the panorama.
// Camera layer 1 contains the water and sky, excluded from the reflected view.
export function reflection(T,mobile,height){
  if(mobile)return {
    glsl:'vec3 reflectedScene(vec3 base,vec3 p,vec2 offset){return base;}',
    dispose(){},draw(){}
  };
  const target=new T.WebGLRenderTarget(640,360);
  const mirror=new T.PerspectiveCamera(),vp=new T.Matrix4();
  const plane=new T.Plane(),clip=new T.Vector4(),corner=new T.Vector4();
  return {
    uniforms:{mirrorMap:{value:target.texture},mirrorVP:{value:vp}},
    glsl:`
      uniform mat4 mirrorVP;
      uniform sampler2D mirrorMap;
      vec3 reflectedScene(vec3 base,vec3 p,vec2 offset){
        vec4 q=mirrorVP*vec4(p,1.);
        vec2 uv=q.xy/max(.01,q.w)*.5+.5+offset;
        vec4 local=texture2D(mirrorMap,uv);
        vec2 edge=min(uv,1.-uv);
        float fade=smoothstep(.0,.047,min(edge.x,edge.y))*(1.-smoothstep(96.,330.,q.w));
        return mix(base,local.rgb,fade*local.a*.87);
      }`,
    draw(renderer,scene,camera,water,sky){
      camera.layers.enable(1);
      water.layers.set(1);sky.layers.set(1);
      mirror.position.copy(camera.position);
      mirror.position.y=2*height-camera.position.y;
      const {x,y,z,w}=camera.quaternion;
      mirror.quaternion.set(-x,y,-z,w);
      mirror.updateMatrixWorld();
      const proj=mirror.projectionMatrix.copy(camera.projectionMatrix);
      // Set the near clip plane at water level, cutting away submerged
      // geometry that could otherwise hide the bank in the mirrored view.
      plane.normal.set(0,1,0);plane.constant=-height;
      plane.applyMatrix4(mirror.matrixWorldInverse);
      clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
      const inv=mirror.projectionMatrixInverse.copy(proj).invert();
      corner.set(Math.sign(clip.x),Math.sign(clip.y),1,1).applyMatrix4(inv);
      const d=clip.dot(corner);
      if(d>.001){
        clip.multiplyScalar(2/d);
        const a=proj.elements;
        a[2]=clip.x;a[6]=clip.y;a[10]=clip.z+1;a[14]=clip.w;
        inv.copy(proj).invert();
      }
      vp.multiplyMatrices(proj,mirror.matrixWorldInverse);
      const alpha=renderer.getClearAlpha();
      renderer.setRenderTarget(target);renderer.setClearAlpha(0);
      renderer.render(scene,mirror);
      renderer.setClearAlpha(alpha);renderer.setRenderTarget(null);
    },
    dispose(){target.dispose();}
  };
}
