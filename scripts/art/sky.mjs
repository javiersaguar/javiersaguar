// Skies: stars and a striped moon at night, clouds and a striped sun by day.

import { Grid } from '../engine/grid.mjs';
import { FPS, later, pace, rand } from '../engine/motion.mjs';

/** Half transparent stripes that thin out upwards, as in an old arcade sunset. */
export function stripedDisc(r, top, bottom) {
  const g = new Grid(2 * r + 1, 2 * r + 1);
  g.disc(r, r, r, top);
  for (let y = r; y <= 2 * r; y++) for (let x = 0; x < g.w; x++) if (g.get(x, y)) g.set(x, y, bottom);
  let y = r + 1, gap = 1;
  while (y < 2 * r + 1) {
    g.rect(0, y, g.w, gap, null);
    y += gap + Math.max(2, Math.round(r / 5) - gap + 1);
    gap++;
  }
  return g;
}

/** Twinkling stars in three rhythms. Only at night. */
export function stars(T, m, w, h, count, seed = 1) {
  const groups = [new Grid(w, h), new Grid(w, h), new Grid(w, h)];
  for (let i = 0; i < count; i++) {
    const x = Math.floor(rand(seed, i, 1) * w), y = Math.floor(rand(seed, i, 2) ** 1.4 * h);
    const g = groups[i % 3], big = rand(seed, i, 3) > 0.9;
    g.set(x, y, big ? 'n6' : rand(seed, i, 4) > 0.5 ? 'n4' : 'g4');
    if (big) g.set(x - 1, y, 'n3').set(x + 1, y, 'n3').set(x, y - 1, 'n3').set(x, y + 1, 'n3');
  }
  const blink = m.keys(4.2, [[0, 'opacity:1'], [1.6, 'opacity:.35'], [1.9, 'opacity:1'], [3.1, 'opacity:.6'], [3.5, 'opacity:1']]);
  return groups.map((g, i) => `<g class="${blink}" style="${later(-i * 1.37)}">${g.svg(T)}</g>`).join('');
}

const CLOUDS = [
  ['.....bbbb........', '...bbbbbbbb.bbb..', '.bbbbbbbbbbbbbbb.', 'bbbbbbbbbbbbbbbbb', '.sssssssssssssss.'],
  ['...bbb.......', '.bbbbbbbbb...', 'bbbbbbbbbbbbb', '.sssssssssss.'],
  ['......bbbbb.........', '...bbbbbbbbbbb......', '..bbbbbbbbbbbbbbbbb.', 'bbbbbbbbbbbbbbbbbbbb', '..ssssssssssssssss..'],
];

/** Clouds drifting across a w pixel wide sky. rows: [[y, speed in px/s, shape, startX]]. */
export function clouds(T, m, w, rows, map) {
  return rows
    .map(([y, speed, shape, start], i) => {
      const art = CLOUDS[shape], cw = art[0].length, span = w + cw;
      const g = new Grid(cw, art.length).sprite(art, 0, 0, map);
      const [jumps, every] = pace(span, span / speed), total = (jumps * every) / FPS;
      const cls = m.slide(w, -cw, span / speed);
      const phase = ((w - start) / span) * total;
      return `<g transform="translate(0 ${y})"><g class="${cls}" style="transform:translateX(${start}px);${later(-phase)}">${g.svg(T)}</g></g>`;
    })
    .join('');
}
