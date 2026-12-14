import {smooth,clamp,PI} from './mountain.js';

// Use the same sun as the sky. Derive the day's thaw and refreeze directly
// from the clock so jumping to an hour gives the same snow as skiing into it.
export const sunAngle=hour=>(hour-7)*PI/12-.25;
export function cycle(hour){
  const dawn=smooth(3.5,6.5,hour);
  const freeze=smooth(14,17.3,hour);
  return {
    az:sunAngle(hour),
    fresh:dawn*(1-smooth(8.6,11.2,hour)),
    warmth:smooth(9.4,11.7,hour)*(1-smooth(14,16.5,hour)),
    frost:1-dawn+freeze
  };
}

// Shared by the rider, trail report and snow mesh. The radial slope faces
// out from the summit. Trees shelter drifts and limit the midday thaw.
export function sample(day,{r,h,side,w,tr},out={}){
  const woods=Math.max(tr.kind==='Glade' ? .66:0,smooth(w*.72,w+7,Math.abs(side)));
  const shelter=woods*smooth(130,240,r)*(1-smooth(1360,1490,r));
  const pack=tr.kind==='Halfpipe'?1-smooth(150,220,r)*(1-smooth(1220,1320,r))*.82:1;
  const patch=.5+.28*Math.sin(r*.065+h*11)+.22*Math.cos(r*.039-h*24);
  const sun=smooth(-.44,.83,Math.cos(h-day.az))*(1-.68*shelter);
  // Faces that received strong midday sun glaze over most in the evening.
  const thaw=smooth(-.65,.95,Math.cos(h-sunAngle(12.5)));
  const drift=.48*shelter*(1-sun);
  out.powder=pack*(drift+(1-drift)*day.fresh*(.68+.32*patch))*(1-day.frost);
  out.soft=day.warmth*sun*(.77+.23*patch)*(1-out.powder);
  out.ice=day.frost*clamp(.52+.24*thaw+.32*(1-patch)-.44*shelter,0,1);
  return out;
}

export function snowName({powder,soft,ice}){
  return ice>.71?'Icy':ice>.31?'Firm':powder>.4?'Powder':soft>.36?'Soft':'Packed';
}
