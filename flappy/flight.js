export const HEIGHT = 440;
export const GATE_WIDTH = 42;
export const HIT_RADIUS = 10;
const GRAVITY = 835;
const FLAP_SPEED = -268;
const CONTACT_WIDTH = GATE_WIDTH / 2 + HIT_RADIUS;

export function newFlight(random = Math.random) {
  const f = {
    phase: 'ready', y: HEIGHT / 2, vy: 0, flapAge: 1, time: 0, distance: 0,
    passed: 0, stamps: 0, chain: 0, score: 0, reason: '', gates: [], random
  };
  for (let i = 0; i < 8; i++) addGate(f);
  return f;
}

function addGate(f) {
  const previous = f.gates.at(-1);
  const i = previous ? previous.i + 1 : 0;
  const difficulty = i / (i + 32);
  const gap = 158 - 46 * difficulty;
  const step = (f.random() * 2 - 1) * (48 + 15 * difficulty);
  const base = previous ? Math.max(145, Math.min(295, previous.base + step)) : HEIGHT / 2;
  f.gates.push({
    i, at: previous ? previous.at + 232 - 22 * difficulty : 285,
    base, gap, drift: 22 * difficulty, phase: f.random() * Math.PI * 2,
    offset: i === 0 ? 0 : (f.random() < .5 ? -1 : 1) * (gap / 2 - 36),
    stamp: false, passed: false
  });
}

export function gateY(f, g) {
  return g.base + g.drift * Math.sin(f.time * 1.6 + g.phase);
}

export function flap(f) {
  if (f.phase === 'ready') f.phase = 'flying';
  if (f.phase !== 'flying') return;
  f.vy = FLAP_SPEED;
  f.flapAge = 0;
}

export function advance(f, dt, notify = () => {}) {
  if (f.phase !== 'flying') return;
  const speed = 145 + 40 * f.distance / (f.distance + 7200);
  f.time += dt;
  f.distance += speed * dt;
  f.flapAge += dt;
  f.vy += GRAVITY * dt;
  f.y += f.vy * dt;

  if (f.y < HIT_RADIUS || f.y > HEIGHT - HIT_RADIUS) {
    f.reason = 'Flight boundary';
  } else {
    for (const g of f.gates) {
      if (g.passed) continue;
      const dx = g.at - f.distance;
      if (dx > CONTACT_WIDTH) break;
      const cy = gateY(f, g);
      if (Math.abs(dx) <= CONTACT_WIDTH && Math.abs(f.y - cy) > g.gap / 2 - HIT_RADIUS) {
        f.reason = 'Beacon strike';
        break;
      }
      if (!g.stamp && Math.hypot(dx, f.y - cy - g.offset) < 24) {
        g.stamp = true;
        f.stamps++;
        f.score += 25;
        f.chain++;
        notify('stamp');
        if (f.chain === 3) {
          f.chain = 0;
          f.score += 25;
          notify('bonus');
        }
      }
      if (dx < -CONTACT_WIDTH) {
        g.passed = true;
        f.passed++;
        f.score += 5;
        if (!g.stamp) f.chain = 0;
        notify('gate');
      }
    }
  }
  if (f.reason) {
    f.phase = 'lost';
    notify('lost');
    return;
  }
  if (f.gates[0].at < f.distance - 450) {
    f.gates.shift();
    addGate(f);
  }
}
