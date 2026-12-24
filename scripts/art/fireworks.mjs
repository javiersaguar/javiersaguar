// Pixel fireworks. shots: [[x, y, seconds]]; each one repeats every `total` seconds.

import { Grid } from '../engine/grid.mjs';
import { later } from '../engine/motion.mjs';
import { Strip } from '../engine/actor.mjs';

export function fireworks(T, m, total, shots) {
  const burst = new Strip(25, 25);
  [0, 3, 6, 9, 11].forEach((r, i) => {
    const g = new Grid(25, 25), n = i > 2 ? 12 : 8;
    if (r === 0) g.rect(12, 12, 1, 1, 'g7');
    else for (let k = 0; k < n; k++) {
      const a = (k / n) * 2 * Math.PI;
      g.set(12 + Math.cos(a) * r, 12 + Math.sin(a) * r, i > 3 ? 'g4' : k % 2 ? 'g6' : 'g7');
      if (i < 4 && i > 1) g.set(12 + Math.cos(a) * (r - 2), 12 + Math.sin(a) * (r - 2), 'g5');
    }
    burst.add(`f${i}`, g);
  });
  const grow = m.keys(total, [0, 1, 2, 3, 4].map((i) => [i * 0.11, `transform:translateX(${burst.x(`f${i}`)}px)`]));
  const on = m.keys(total, [[0, 'opacity:1'], [0.58, 'opacity:0']]);
  const art = burst.sheet().svg(T);
  return shots
    .map(([x, y, t]) => `<g transform="translate(${x} ${y})"><g class="${on}" opacity="0" style="${later(t)}"><svg width="25" height="25" viewBox="0 0 25 25"><g class="${grow}" style="${later(t)}">${art}</g></svg></g></g>`)
    .join('');
}
