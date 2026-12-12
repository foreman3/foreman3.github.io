// Agent Yoda — reproducible SVG/CSS art, SS-20261124T0713Z-YODA.
const fs=require('fs'),path=require('path'),dir=path.resolve(__dirname,'..');
let h=fs.readFileSync(path.join(__dirname,'baseline.html'),'utf8');
const add=(id,art)=>{const start=h.indexOf('<g id="'+id+'"'),end=h.indexOf('</g>',start);if(start<0||end<0)throw Error(id);h=h.slice(0,end)+art+h.slice(end)};
const defs=`
        <!-- Agent Yoda: quiet, reusable diner materials; no filters or animation. -->
        <pattern id="fountain-wall" width="96" height="116" patternUnits="userSpaceOnUse">
          <path d="M0 0H96M0 3H96" stroke="#fff4d4" stroke-opacity=".22"/>
          <path d="M0 0V116M48 0V116" stroke="#8e5a3b" stroke-opacity=".09"/>
          <path d="M11 21l5 -2m21 44l4 1m36 -24l3 -1m-61 61l5 -1m45 -18l5 2" stroke="#84543c" stroke-opacity=".14" stroke-width="1.3"/>
          <path d="M22 30l6 1m34 39l5 -2m-51 40l4 1" stroke="#fff6db" stroke-opacity=".4" stroke-width="2"/>
        </pattern>
        <pattern id="fountain-formica" width="52" height="24" patternUnits="userSpaceOnUse">
          <rect width="52" height="24" fill="#a2c8b4"/>
          <path d="M4 6l6 2m10 9l5 -2m15 -8l5 1" stroke="#346d63" stroke-opacity=".36" stroke-width="1.5"/>
          <path d="M10 16l5 1m15 -12l7 2m9 10l3 -1" stroke="#f8f1d9" stroke-width="2"/>
        </pattern>
        <linearGradient id="fountain-satin" x1="0" y1="0" x2="0" y2="1">
          <stop stop-color="#f9f4dc"/><stop offset=".28" stop-color="#7b9995"/><stop offset=".44" stop-color="#f1f5e7"/><stop offset="1" stop-color="#49625e"/>
        </linearGradient>
        <linearGradient id="fountain-glass"><stop stop-color="#fff" stop-opacity=".8"/><stop offset=".4" stop-color="#c5ede2" stop-opacity="0"/><stop offset="1" stop-color="#eefbf1" stop-opacity=".4"/></linearGradient>
`;
h=h.replace('      </defs>',defs+'      </defs>');
add('server-sprite',`<path d="M-19 5V27Q0 36 19 27V5M-16 12H16M-11 14V22H11V14" fill="none" stroke="#862e28" stroke-width="1.5"/><path d="M-21 -22L-12 -16L-9 -27M21 -22L12 -16L9 -27" fill="none" stroke="#b6bca9" stroke-width="2"/><path d="M-13 39L-10 57M13 39L10 57" stroke="#49616a" stroke-width="2"/><path d="M-16 -62Q-4 -71 11 -64" stroke="#81553b" stroke-width="2" fill="none"/><path d="M-14 -43l3 1m20 -1l3 -1" stroke="#d58c68" stroke-width="2"/>`);
add('patron-regular',`<path d="M-19 12L-17 28M19 12L17 28M-15 23H-5" fill="none" stroke="#22544f" stroke-width="2"/><path d="M-13 -11L0 7L13 -11" fill="none" stroke="#fff4d3" stroke-width="2"/><circle cx="0" cy="23" r="1.6" fill="#e5c36b"/><path d="M-12 -51Q0 -58 11 -51" fill="none" stroke="#8c5032" stroke-width="2"/>`);
add('patron-greaser',`<path d="M-21 5L-15 27M21 5L15 27M-21 15L-13 17M14 18L21 16" fill="none" stroke="#737a7d" stroke-width="1.8"/><path d="M-13 -51Q0 -59 14 -51" fill="none" stroke="#6a6560" stroke-width="2"/><circle cx="-18" cy="8" r="1.6" fill="#e4d9bb"/><circle cx="18" cy="8" r="1.6" fill="#e4d9bb"/>`);
add('patron-tourist',`<path d="M-17 -56Q0 -63 17 -55" fill="none" stroke="#ad8050" stroke-width="2"/><path d="M-15 0L14 20M15 0L-3 21" stroke="#815a3e" stroke-width="2"/><path d="M19 8H28M19 10H23" stroke="#f9eccb" stroke-width="1"/><circle cx="23.5" cy="14" r="2" fill="#243f4a"/><path d="M-20 30H-10" stroke="#b07b2c" stroke-width="1.4"/>`);
add('patron-dancer',`<path d="M-17 21Q0 31 17 21M-18 27Q0 36 18 27" fill="none" stroke="#cc7581" stroke-width="1.5"/><path d="M-12 -54Q-2 -61 10 -54" fill="none" stroke="#744433" stroke-width="2"/><circle cx="-18" cy="-30" r="2.2" fill="#f5d476"/><circle cx="18" cy="-30" r="2.2" fill="#f5d476"/>`);
for(const id of ['full-glass','empty-glass'])add(id,`<path d="M-9 -18H9L7 17Q0 21 -7 17Z" fill="url(#fountain-glass)"/><path d="M-6 -15L-5 12M4 -14L3 12" stroke="#fffbed" stroke-opacity=".8" stroke-width="1.7"/><path d="M-7 19Q0 22 7 19" fill="none" stroke="#f6fff1" stroke-width="2"/>`);
add('full-glass',`<circle cx="-3" cy="3" r="1.3" fill="#f4ce74"/><circle cx="4" cy="10" r="1" fill="#f4ce74"/><circle cx="2" cy="-3" r="1.2" fill="#f4ce74"/><path d="M-5 -28Q0 -32 5 -28" fill="none" stroke="#fffdf1" stroke-width="2"/>`);
h=h.replace('      <g id="lane-bases"',`      <g aria-hidden="true" pointer-events="none">
        <rect x="181" y="151" width="1033" height="479" fill="url(#fountain-wall)"/>
        <path d="M32 133H1248M32 137H1248" stroke="#fff4cf" stroke-opacity=".48" stroke-width="2"/>
        <path d="M1229 153V617M1236 153V617" stroke="#8a5138" stroke-opacity=".35" stroke-width="2"/>
        <path d="M1 645H1279M1 677H1279M1 709H1279" stroke="#fff9df" stroke-opacity=".45" stroke-width="2"/>
      </g>
      <g id="lane-bases"`);
// Inset laminate and fluted chrome stay inside each original counter surface.
for(let i=0;i<4;i++){const y=223+i*116;const marker=`<path d="M245 ${252+i*116}H1176"`;h=h.replace(marker,`<path d="M207 ${y+2}H1166L1180 ${y+12}H216Z" fill="url(#fountain-formica)"/>
          <path d="M218 ${y+14}H1184L1195 ${y+22}H221Z" fill="url(#fountain-satin)"/>
          <path d="M227 ${y+18}H1181" stroke="#e7f0dd" stroke-opacity=".65" stroke-width="1"/>
          ${marker}`);}
fs.writeFileSync(path.join(dir,'index.html'),h);
let css=fs.readFileSync(path.join(__dirname,'baseline.css'),'utf8');
css+=`
/* Agent Yoda — SS-20261124T0713Z-YODA. Fountain finishes and clear control margins. */
body { min-height: 100vh; min-height: 100dvh; }
.hud { top: auto; bottom: 2.3%; }
.hud-card { background: linear-gradient(#fff5da, #ebd5ac); border-color: #97664b; box-shadow: inset 0 1px #fff9e8, 0 3px 7px #44251c38; }
.hud-center { color: #fff4da; background: linear-gradient(#713c30, #462b25); }
.hud-card span { font-size: clamp(8px, .76vw, 11px); color: #68392c; }
.hud-center span { color: #f4d77f; }
.chalk-title { font-size: 13px; letter-spacing: .08em; }
.counter-copy { font-size: 15px; letter-spacing: .06em; }
.lane-number { font-size: 17px; }
@media (orientation: landscape) {
  body.touch-device #game-shell { width: min(calc(100vw - 220px), calc((100dvh - 12px) * 16 / 9)); }
  body.touch-device #touch-controls { inset: 0; align-items: center; }
  body.touch-device .lane-controls { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); }
  body.touch-device .serve-button { position: absolute; right: 6px; top: 50%; transform: translateY(-50%); }
  body.touch-device .serve-button.pressed { transform: translateY(-50%) scale(.94); }
  body.touch-device .hud-card { padding: 3px 4px; }
  body.touch-device .hud-card span { font-size: 8px; letter-spacing: .02em; }
  body.touch-device .hud-card strong { font-size: 10px; }
}
`;
fs.writeFileSync(path.join(dir,'style.css'),css);
