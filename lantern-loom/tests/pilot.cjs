/* A geometry-aware route controller. Inputs only; never edits game state. */
function plan(s,C){
 const p=s.player;if(p.to>=0)return{dir:p.dir,pulse:false};
 const distances=Array(s.cfg.cols*s.cfg.rows).fill(1e3),queue=[];
 for(const e of s.edges)if(!e.lit)for(const n of[e.a,e.b])if(distances[n]){distances[n]=0;queue.push(n);}
 for(let i=0;i<queue.length;i++)for(let d=0;d<4;d++){const n=C.neighbor(s,queue[i],d);if(n>=0&&distances[n]>distances[queue[i]]+1){distances[n]=distances[queue[i]]+1;queue.push(n);}}
 const options=[];
 for(let d=0;d<4;d++){const n=C.neighbor(s,p.node,d);if(n<0)continue;const clone=structuredClone(s);clone.events=[];C.advance(clone,32/120,{dir:d,pulse:false});const e=s.edges[s.lookup[C.key(p.node,n)]],gain=clone.filled-s.filled;let risk=0;
  for(const moth of clone.enemies){const mp=C.position(clone,moth),np=C.position(clone);if(clone.freeze<=0&&clone.shield<=.2)risk+=Math.max(0,.7-Math.hypot(np.x-mp.x,np.y-mp.y))*4;}
  options.push({dir:d,pulse:false,cost:(clone.damage-s.damage)*100+(clone.phase==='lost'?1000:0)+(e.lit?distances[n]+1.3:-2)-gain*.5+risk});
 }
 options.sort((a,b)=>a.cost-b.cost);const a=options[0]||{dir:-1,cost:100};
 const near=s.enemies.some(e=>{const x=C.position(s,e),y=C.position(s);return Math.hypot(x.x-y.x,x.y-y.y)<1.05;});
 if(s.bells&&s.cooldown<=0&&s.shield<.3&&(a.cost>4||near))a.pulse=true;return a;
}
module.exports={plan};
