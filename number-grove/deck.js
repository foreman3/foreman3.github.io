export function shuffled(values) {
  const a = [...values];
  for (let i=a.length-1; i>0; i--) {
    const j = Math.floor(Math.random()*(i+1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const pick = values => values[Math.floor(Math.random()*values.length)];
export const range = size => Array.from({length:size}, (_, i) => i+1);

// Each lap visits every target. Rotate each target's task between laps.
export function laps(size, types, easyStart = false) {
  const cycle = shuffled(range(size));
  const tasks = [];
  types.forEach((_, lap) => {
    const order = shuffled(range(size));
    if (easyStart && !lap) {
      const start = order.findIndex(n => n>=2 && n<=5);
      [order[0],order[start]] = [order[start],order[0]];
      const pos = cycle.indexOf(order[0]);
      [cycle[0],cycle[pos]] = [cycle[pos],cycle[0]];
    }
    if (tasks.at(-1)?.value === order[0]) order.reverse();
    for (const value of order) {
      tasks.push({value, type:types[(cycle.indexOf(value)+lap)%types.length]});
    }
  });
  return tasks;
}

export function choices(value, size, count) {
  if (size === count) return range(size);
  return shuffled([value, ...shuffled(range(size).filter(n=>n!==value)).slice(0,count-1)]);
}
