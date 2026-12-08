const E=require('../engine.js'),{choose}=require('./pilot.cjs');
for(let l=1;l<=7;l++){const s=E.create(l);let n=0;while(s.phase==='play'&&n++<900){const a=choose(s,E);E.advance(s,.18,a);s.events=[];}console.log(JSON.stringify({level:l,phase:s.phase,coins:s.collected,hits:s.damage,left:s.left,time:s.time,p:s.p}));}
