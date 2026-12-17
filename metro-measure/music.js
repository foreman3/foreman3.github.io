/* Sixteen original, era-inspired arrangements; no sampled recordings. */
(function(root){
  'use strict';
  const presets={soul:['triangle',.8,.35],soft:['triangle',.65,.4],acoustic:['triangle',.35,.5],beat:['square',.22,.25],sunshine:['sine',1,.4],disco:['sawtooth',.55,.16],pop:['triangle',.35,.4],rnb:['sine',.8,.5],motown:['square',.3,.22],funk:['sawtooth',.18,.24],piano:['triangle',.6,.4],synth:['sawtooth',.4,.18],house:['square',.22,.22],bright:['square',.3,.22],arena:['sawtooth',.7,.2],grunge:['sawtooth',.35,.2]};
  function score(c){
    const notes=[],beat=60/c.bpm,p=presets[c.voice],minor=['disco','pop','rnb','funk','synth','house','grunge'].includes(c.voice),four=['disco','piano','house','bright'].includes(c.voice),swing=c.voice==='rnb'?.085:c.voice==='soul'?.035:0;
    function add(b,midi,duration,volume,type='triangle'){notes.push({at:b*beat,hz:440*2**((midi-69)/12),duration:duration*beat,volume,type});}
    for(let b=0;b<c.beats+4;b++){
      const chord=c.chords[Math.floor(b/8)%c.chords.length],bar=b%4,section=Math.floor(b/16),quiet=c.voice==='grunge'&&section%4<2;
      if(four||bar===0||bar===2||c.voice==='funk'&&bar===3)add(b,36,.22,.55,'kick');
      if(bar===1||bar===3){add(b,62,.15,quiet?.18:.3,'snare');if(['soul','beat','motown'].includes(c.voice))add(b+.035,70,.09,.15,'snare');}
      add(b,90,.07,.12,'hat');add(b+.5+swing,90,.06,.075,'hat');
      if(c.tier>=2&&b%8===7){add(b+.75,90,.06,.08,'hat');}
      const bass=c.root-24+chord+(b%4===2?7:0);
      add(b,bass,.65,.34,'triangle');
      if(['funk','disco','pop','house','rnb'].includes(c.voice))add(b+.5+swing,bass+(b%2?12:0),.25,.25,'triangle');
      const intervals=c.voice==='grunge'?[0,7,12]:[0,minor?3:4,7];
      if(b%2===0||['acoustic','funk','house'].includes(c.voice)){
        const off=['disco','funk','acoustic','house'].includes(c.voice)?.5:0;
        intervals.forEach((n,i)=>add(b+off+i*.025,c.root-12+chord+n,c.voice==='funk'?.18:1.2,quiet?.07:.11,c.voice==='grunge'?'sawtooth':'triangle'));
      }
      if(b<2||b>=c.beats+2)continue;
      // Four sections vary register and phrasing while keeping an original hook.
      const phrase=(b-2)%16,index=(phrase+(section%2?4:0))%16;
      if(phrase%8!==7){
        const pitch=c.root+c.motif[index]+(section%4===3?12:0);
        add(b,pitch,p[1],quiet?p[2]*.55:p[2],p[0]);
        if(['sunshine','soul'].includes(c.voice)&&phrase%4===0)add(b,pitch-12,1,.10,'sine');
        if(['funk','synth','house','bright','grunge'].includes(c.voice)&&phrase%4!==2)add(b+.5+swing,c.root+c.motif[(index+5)%16],p[1]*.65,p[2]*.7,p[0]);
        if(c.voice==='arena'&&bar===0)add(b+.75,pitch+7,.3,.11,'sawtooth');
      }
    }
    return notes.sort((a,b)=>a.at-b.at);
  }
  const api={score};if(typeof module==='object')module.exports=api;else root.MetroMusic=api;
})(typeof window==='object'?window:globalThis);
