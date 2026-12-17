import {atmosphere,weatherField} from '../outdoors.js';
import {sunAngle} from './conditions.js';
import * as T from './vendor/three.module.min.js';
import {ground,smooth,PI} from './mountain.js';

export function weather(scene,redraw,valleyMist=false){
  const tex=new T.TextureLoader().load('range.jpg',redraw);
  const peaks=new T.TextureLoader().load("peaks.jpg",redraw);
  const uniforms={field:weatherField(T,redraw),skier:{value:new T.Vector4()},peaks:{value:peaks},sky:{value:tex},sun:{value:new T.Vector3()},light:{value:1},gold:{value:0},clock:{value:0},
    haze:{value:new T.Color()},mistLine:{value:0},snow:{value:new T.Color()},eye:{value:new T.Vector3()}};
  const dome=new T.Mesh(new T.SphereGeometry(3900,48,24),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms,
    vertexShader:`varying vec3 d;
      void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:atmosphere+`varying vec3 d;
      uniform sampler2D sky,peaks;
      uniform float light,gold,clock,mistLine;
      uniform vec3 sun,haze;
      float rand(vec2 p){return fract(sin(dot(p,vec2(33.77,96.59)))*43758.54);}
      void main(){
        vec3 n=normalize(d);
        float a=atan(n.x,-n.z);
        float elev=asin(n.y);
        float u=fract(.37+a*.31831);
        float phase=mod(.37+a*.31831,2.);
        float v=.385+elev*.87;
        vec2 uv=vec2(u,v);
        vec3 photo;
        float w=.042;
        if(phase<1.){
          photo=textureLod(sky,vec2(mix(w,1.-w,u),v),0.).rgb;
          if(u<w)photo=mix(textureLod(peaks,vec2(1.-w+u,v),0.).rgb,photo,smoothstep(0.,w,u));
        }else{
          photo=textureLod(peaks,vec2(mix(w,1.-w,u),v),0.).rgb;
          if(u<w)photo=mix(textureLod(sky,vec2(1.-w+u,v),0.).rgb,photo,smoothstep(0.,w,u));
        }
        photo=mix(vec3(.54,.68,.8),photo,smoothstep(-.12,.085,v));
        float mask=smoothstep(.603,.79,uv.y);
        float spot=distance(n,sun);
        float toward=pow(max(0.,dot(n,sun)),4.);
        vec3 amber=mix(vec3(.83,.56,.56),vec3(1.1,.68,.32),toward);
        vec3 day=mix(photo,photo*vec3(1.,.62,.51)+amber*(.21+toward*.47),gold);
        // A drifting cloud deck and thin valley mist move independently
        // of the fixed peaks. Let the ridgelines pick up the low sun.
        vec3 tint=mix(vec3(1.,.98,.96),vec3(1.,.66,.48),gold);
        float slope=smoothstep(.42,.92,photo.r)*smoothstep(.06,.28,photo.r-photo.b+.19);
        day+=tint*gold*slope*.15;
        day=clouds(day,n,sun,clock,tint,0.);
        vec2 mistUV=n.xz*.66+vec2(.03,.42)*n.y+drift(clock);
        float mist=texture2D(field,mistUV).r;
        float layer=exp(-abs(n.y+.171+.061*mist)*15.);
        day=mix(day,tint,.47*layer*smoothstep(.19,.79,mist));
        vec3 night=photo*vec3(.13,.21,.36)+vec3(.017,.026,.079);
        vec2 cell=vec2(a,elev)*125.;
        float star=rand(floor(cell));
        float shimmer=.8+.2*sin(clock*1.7+star*650.);
        night+=mask*step(.968,star)*shimmer*(1.-smoothstep(.01,.148,length(fract(cell)-.5)));
        float glow=sin(4.*a+.04*clock)+.25*sin(17.*a-.04*clock);
        float band=elev-.38-.09*glow;
        night+=mask*vec3(.035,.32,.23)*exp(-12.*abs(band))*(.65+.35*cos(a*2.))*(.8+.2*sin(180.*a+glow*5.));
        float moon=distance(n,normalize(vec3(-.54,.32,.62)));
        night+=smoothstep(.51,.63,uv.y)*vec3(.79,.92,1.)*(1.-smoothstep(.023,.024,moon)+.16*exp(-moon*9.));
        vec3 col=mix(night,day,light);
        float halo=.19*exp(-spot*6.)+.48*exp(-spot*19.)+1.-smoothstep(.022,.025,spot);
        col+=vec3(1.,.91,.65)*halo*smoothstep(-.045,.02,sun.y)*smoothstep(-.045,.055,n.y);
        ${valleyMist?'col=mix(haze,col,smoothstep(mistLine,mistLine+.16,v));':''}
        gl_FragColor=vec4(col,1.);
      }`
  }));
  dome.frustumCulled=false;dome.renderOrder=-5;scene.add(dome);
  scene.fog=new T.FogExp2(0xbad6ef,.00185);
  const ambient=new T.HemisphereLight(0xfffff8,0xa2b9d6,1.9);
  const sunlight=new T.DirectionalLight(0xffedd0,2.1);
  const lamp=new T.PointLight(0xffeecc,40,24,1.6);
  const bounce=new T.DirectionalLight(0xc7e6ff,.6);
  scene.add(ambient,sunlight,lamp,bounce);
  function set(s,camera){
    const t=(s.hour-6)/12*PI;
    const elev=Math.sin(t)*.83;
    const day=smooth(-.22,.15,elev),gold=1-smooth(.07,.56,elev);
    const az=sunAngle(s.hour);
    const sun=uniforms.sun.value;
    sun.set(Math.sin(az)*Math.cos(elev),Math.sin(elev),-Math.cos(az)*Math.cos(elev));
    uniforms.light.value=day;uniforms.gold.value=gold;uniforms.clock.value=s.time;
    uniforms.mistLine.value=valleyMist&&s.tube.r.luge ? .32:0;
    uniforms.skier.value.set(s.x,s.z,s.y-ground(s),!s.first&&(s.mode==='ski'||s.mode==='hit')?1:0);
    uniforms.eye.value.copy(camera.position);dome.position.copy(camera.position);
    uniforms.snow.value.setRGB(.45+.47*day,.59+.37*day,.87+.13*day);
    uniforms.haze.value.setRGB(.06+day*(.63+gold*.28),.12+day*(.72-gold*.12),.245+day*(.71-gold*.33));
    scene.fog.color.copy(uniforms.haze.value).convertSRGBToLinear();
    ambient.intensity=.58+day*1.35;ambient.color.setRGB(.48+day*.5,.65+day*.34,1);
    bounce.position.set(-sun.x,.24,-sun.z);bounce.intensity=.19+day*.64;
    sunlight.position.copy(sun);sunlight.intensity=day*2.67;
    sunlight.color.setRGB(1,.96-gold*.39,.88-gold*.62);
    lamp.position.copy(camera.position);lamp.intensity=55*(1-day);
  }
  return {uniforms,set};
}
