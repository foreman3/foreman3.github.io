const assert=require('node:assert/strict'),E=require('../engine.js');
// The opening route teaches two recharges without a forced tutorial.
const flight=E.create();
E.advance(flight,.88,{x:1,jump:true});
assert.deepEqual([flight.air,flight.boosts,flight.score,flight.p.jumps],[3,1,750,2]);
assert(flight.p.gliding);
E.advance(flight,.06,{x:-1});
E.advance(flight,.86,{x:-1,jump:true});
assert.deepEqual([flight.air,flight.longest,flight.boosts,flight.score,flight.p.jumps],[6,6,2,1725,2]);
E.advance(flight,1,{});
assert(flight.p.ground);
assert.deepEqual([flight.air,flight.longest,flight.boosts],[0,6,2]);
const walker=E.create();
E.advance(walker,1,{x:-1});
assert.deepEqual([walker.collected,walker.air,walker.longest],[2,0,0]);
const interrupted=E.create();
E.advance(interrupted,.6,{x:1,jump:true});
interrupted.shield=0;
assert(E.hit(interrupted));
assert.deepEqual([interrupted.air,interrupted.longest,interrupted.collected],[0,2,2]);
assert.equal(new Set(E.roofs.map(roof=>JSON.stringify(roof))).size,7);
let s=E.create();E.advance(s,.1,{jump:true,x:1});assert.equal(s.p.jumps,1);assert(s.p.x>400&&s.p.vy<0);E.advance(s,.1,{jump:false});E.advance(s,.1,{jump:true});assert.equal(s.p.jumps,0);E.advance(s,1,{jump:true});assert(s.p.vy<=75);E.advance(s,2,{});assert.equal(s.p.jumps,2);assert(s.p.ground);
s=E.create(5);const coin=s.coins[0];s.p.x=coin.x;s.p.y=coin.y;E.advance(s,.01,{});assert.equal(s.collected,1);assert(s.score>=125);s.shield=0;assert(E.hit(s));assert.equal(s.collected,1);assert.equal(s.hearts,3);assert(!E.hit(s));E.advance(s,.1,{pulse:true});assert.equal(s.bursts,2);assert(s.freeze>2.8);const pos=s.enemies.map(e=>[e.x,e.y]);E.advance(s,.2,{pulse:true});assert.deepEqual(s.enemies.map(e=>[e.x,e.y]),pos);assert.equal(s.bursts,2);
s=E.create(5,1234);s.shield=0;E.hit(s);s.shield=0;E.hit(s);s.shield=0;E.hit(s);assert.equal(s.hearts,1);assert.equal(s.phase,'play');s.shield=0;E.hit(s);assert.equal(s.phase,'lost');assert.equal(s.bank,1234);
s=E.create(7);s.shield=0;E.hit(s);assert.equal(s.phase,'lost');s=E.create(1);E.advance(s,101,{});assert.equal(s.phase,'lost');assert.match(s.reason,/sun set/);
for(let l=1;l<=7;l++){s=E.create(l);assert.equal(new Set(s.coins.map(c=>c.x+':'+c.y)).size,s.coins.length);assert.equal(s.enemies.length,l);for(let i=0;i<300;i++)E.advance(s,.02,{x:Math.sin(i),jump:i%3===0,pulse:i%50===0});assert([s.p.x,s.p.y,s.p.vx,s.p.vy,s.left,s.score].every(Number.isFinite));assert(s.p.x>=17&&s.p.x<=783&&s.p.y>=24&&s.p.y<=634);}
console.log('Sunvault rules: vault/glide/landing, collection, shielding, freeze, held burst, recovery, loss, timeout, level geometry and finite-state checks passed.');
