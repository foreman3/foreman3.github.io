export const GOAL = 16, SPEED = 244, SKY = 142, LOW = 338;
export const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const roofs = [506,464,530,490,437,500,476,526,455,495,440,519,487,450,526,493,456,511,441,474];
const ice = new Map([[3,236],[7,161],[10,298],[14,224],[18,298]]);
export const TOTAL = roofs.length;

export function flight(losses = 0) {
  let x = 700;
  const houses = roofs.map((y, i) => {
    if (i) x += [525, 483, 551, 468, 512][i % 5] - Math.floor(i / 5) * 12;
    if (ice.has(i)) x += 98; // Room to dodge after the previous present lands.
    return { x, y, ice: ice.get(i), status: 'next', index: i };
  });
  return {
    houses, time: 0, distance: 0, y: 236, velocity: 0, frost: 0, score: 0, index: 0,
    assist: Math.min(3, losses), gift: null, feedback: null, done: false
  };
}

export function aim(s) {
  const h = s.houses[s.index];
  if (!h || s.gift) return null;
  const duration = Math.sqrt((h.y - s.y - 40) / 685);
  const offset = h.x - s.distance - SPEED * duration;
  const tolerance = 44 + 8 * s.assist + (s.index < 3 ? 10 : 0);
  return { h, duration, offset, ready: Math.abs(offset) <= tolerance && s.frost <= 0 };
}

export function drop(s) {
  const a = aim(s);
  if (!a || s.frost > 0 || a.offset > 220) return;
  const { h, duration, offset, ready } = a;
  s.gift = {
    y: s.y + 40, age: 0, duration, hit: ready,
    // A forgiving pull toward the opening keeps successful landings legible.
    drift: ready ? offset : -Math.sign(offset) * Math.max(0, 61 - Math.abs(offset)),
    reason: offset > 0 ? 'Too early' : 'Too late'
  };
  h.status = 'falling';
  return 'drop';
}

function finish(s, hit, reason) {
  const h = s.houses[s.index++];
  h.status = hit ? 'hit' : 'miss';
  if (hit) s.score++;
  s.feedback = { h, at: s.time, label: hit ? '+1' : reason };
  s.gift = null;
  return h.status;
}

// The caller subdivides long animation frames so contact checks never skip a roof.
export function step(s, dt, direction = 0) {
  if (s.done) return;
  s.time += dt;
  s.distance = s.time * SPEED;
  s.frost = Math.max(0, s.frost - dt);
  s.velocity += (direction * 290 - s.velocity) * (1 - Math.exp(-dt * 18));
  s.y = clamp(s.y + dt * s.velocity, SKY, LOW);
  const h = s.houses[s.index];
  if (!h) {
    s.done = s.time - s.feedback.at >= .96;
    if (s.done) return s.score >= GOAL ? 'win' : 'loss';
    return;
  }
  const dx = h.x - s.distance;
  if (h.ice && !h.broken && Math.abs(dx - 315) < 80 && Math.abs(s.y - h.ice) < 57) {
    h.broken = true;
    s.frost = 1.02 - s.assist * .08;
    return 'freeze';
  }
  if (s.gift) {
    const g = s.gift;
    g.age += dt;
    if (g.age >= g.duration) return finish(s, g.hit, g.reason);
  } else if (dx < 0) return finish(s, false, h.broken ? 'Frozen!' : 'Missed');
}
