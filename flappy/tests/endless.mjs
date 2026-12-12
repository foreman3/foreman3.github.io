import assert from 'node:assert/strict';
import {newFlight, flap, advance, gateY} from '../flight.js';

const dt = 1 / 120;
let seed = 2026;
const flight = newFlight(() => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2 ** 32;
});
advance(flight, dt);
assert.equal(flight.distance, 0);
const bufferSize = flight.gates.length;
let bonuses = 0;
let losses = 0;
function listen(kind) {
  if (kind === 'bonus') bonuses++;
  if (kind === 'lost') losses++;
}

flap(flight);
while (flight.phase === 'flying' && flight.passed < 1000) {
  const next = flight.gates.find(g => !g.passed);
  const target = gateY(flight, next);
  if (flight.y > target + 17 && flight.vy > 0) flap(flight);
  advance(flight, dt, listen);
  assert.equal(flight.gates.length, bufferSize);
}
assert.equal(flight.passed, 1000);
assert.equal(flight.phase, 'flying');
assert(flight.stamps > 0 && flight.stamps < flight.passed);
assert(bonuses > 0);
assert.equal(flight.score, 5 * flight.passed + 25 * (flight.stamps + bonuses));

// Even after a bonus, coasting into the ground or a beacon ends this flight.
while (flight.phase === 'flying') advance(flight, dt, listen);
const endDistance = flight.distance;
flap(flight);
advance(flight, dt, listen);
assert.equal(flight.phase, 'lost');
assert.equal(flight.distance, endDistance);
assert.equal(losses, 1);

const strike = newFlight();
flap(strike);
strike.distance = strike.gates[0].at;
strike.y = 65;
advance(strike, dt);
assert.equal(strike.reason, 'Beacon strike');
assert.equal(strike.phase, 'lost');
const retry = newFlight();
assert.equal(retry.phase, 'ready');
assert.equal(retry.score, 0);
assert.equal(retry.passed, 0);
console.log('Passed 1,000 continuous beacons, optional stamps, streak bonuses, collision and fresh retry.');
