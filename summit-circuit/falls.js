import * as T from './vendor/three.module.min.js';

// The ledge sits behind the lip. Accelerate texture detail and thin the
// individual ribbons as they drop into the pool.
export function cascade(root,model,noise,time,round){
  model(root,'gorge');
  const uniforms={flowTime:time,grain:{value:noise}};
  const water=new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,transparent:true,
    vertexShader:`varying vec2 sheet;
      void main(){
        sheet=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`uniform float flowTime;
      uniform sampler2D grain;
      varying vec2 sheet;
      float sampleN(vec2 p){return texture2D(grain,p).r;}
      void main(){
        float x=sheet.x,y=sheet.y;
        float t=y-flowTime*.54;
        float waves=sampleN(vec2(x*.17,t*.049));
        float band=sampleN(vec2(x*.086,.43));
        float foam=sampleN(vec2(x*.53+.004*waves,t*.067));
        float spray=sampleN(vec2(x*1.6,t*.31));
        float density=.43*band+.31*waves+.26*foam;
        float edge=smoothstep(.0,.105,min(x,1.-x)+.04*(waves-.52));
        float breakUp=smoothstep(.13,.43,density-.07*y);
        float streak=smoothstep(.16,.82,density+.35*(spray-.5)+.18*y*y);
        vec3 col=mix(vec3(.095,.425,.5),vec3(.95,1.,1.),streak);
        col+=vec3(.11,.08,.07)*pow(1.-y,8.);
        col+=.37*smoothstep(.81,1.,y);
        gl_FragColor=vec4(col,edge*breakUp*.97);
        if(gl_FragColor.a<.075)discard;
      }`
  });
  const geo=new T.PlaneGeometry(1,1,88,35);
  const {position,uv}=geo.attributes;
  for(let k=0;k<position.count;k++){
    const x=uv.getX(k),t=uv.getY(k),z=(x-.5)*26;
    const ruffle=Math.sin(z*2.17)*.41+Math.sin(z*4.742)*.22+Math.cos(z*.47)*.81;
    const drop=49.2*t*t;
    position.setXYZ(k,9-19*t+ruffle*(.53+t*.64),23.45-drop+ruffle*.26,z*(1+t*.065));
  }
  const sheet=new T.Mesh(geo,water);
  root.add(sheet);

  // Soft mist billboards, with each plume recycling at its own phase.
  const fog=new T.PlaneGeometry(1,1);
  const clouds=new T.InstancedMesh(fog,new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    vertexShader:`uniform float flowTime;
      varying vec2 disc;
      varying float opacity;
      void main(){
        vec4 p=instanceMatrix[3];
        float phase=fract(p.w+flowTime*.47);
        vec3 center=p.xyz+vec3(-3.*phase,phase*6.,1.6*sin(phase*3.+p.z));
        vec4 mv=modelViewMatrix*vec4(center,1.);
        mv.xy+=position.xy*(5.+phase*8.);
        gl_Position=projectionMatrix*mv;
        disc=uv-.5;
        opacity=.37*sin(phase*3.14159);
      }`,
    fragmentShader:`varying vec2 disc;
      varying float opacity;
      void main(){
        float a=max(0.,1.-4.*dot(disc,disc));
        gl_FragColor=vec4(.84,.97,1.,a*a*opacity);
      }`
  }),80);
  const matrix=new T.Matrix4();
  for(let k=0;k<clouds.count;k++){
    matrix.makeTranslation(-9+3*Math.cos(k*13),-25+Math.sin(k*5),Math.sin(k*31)*12.3);
    matrix.elements[15]=(k*.618)%1;
    clouds.setMatrixAt(k,matrix);
  }
  clouds.frustumCulled=false;clouds.renderOrder=2;
  root.add(clouds);
  if(round===2)root.getObjectByName('basalt').material.color.setHex(0xffab88);
}
