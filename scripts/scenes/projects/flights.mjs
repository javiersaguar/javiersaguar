// Flight Delays: a plane above the clouds and the departures board. The model
// calls the delay first; the storm that causes it shows up later.

import { Grid } from '../../engine/grid.mjs';
import { at, later, rand } from '../../engine/motion.mjs';
import { stars, stripedDisc } from '../../art/sky.mjs';

const PLANE = [
  '..ooo...............................................',
  '..otto..............................................',
  '..ottto.............................................',
  '..otttto............................................',
  '...otttto...........................................',
  '...ottttto..........................................',
  '...oTttttttooooooooooooooooooooooooooooooo..........',
  '....oTtttwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwoooo......',
  '.oooooTwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwkkoo....',
  'oTTTTTowwwkwkwkwkwkwkwkwkwkwkwkwkwkwkwkwwwwkkkkwoo..',
  '.oooooowwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwo.',
  '......oyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyywwo',
  '.......osssssssssooooooooooossssssssssssssssssssso..',
  '........oossssssoTTTTTTTTTTossssssssssssssssssoo....',
  '..........ooooooTTTTTTTTTTooooooooooooooooooo.......',
  '..............oTTTTTTTTTTo..........................',
  '.............oTTTTTTTTTToooooo......................',
  '............oTTTTTTTTTTonnnnnno.....................',
  '...........oTTTTTTTTTTo.onnnno......................',
  '..........oooooooooooo...oooo.......................',
];

const ROWS = [['ATL', null], ['JFK', 4.7], ['SFO', 0.9], ['ORD', 8.4]];
const FLIP = 0.055, LATE = 5.2;

/** A bank of clouds that repeats every w pixels. */
function bank(w, h, n, r0, r1, seed, fill, top) {
  const g = new Grid(w, h);
  for (let i = 0; i < n; i++) {
    const cx = ((i + rand(seed, i, 1) * 0.8) * w) / n, r = r0 + rand(seed, i, 2) * (r1 - r0);
    const cy = h - 2 - rand(seed, i, 3) * (h - r1 - 4) * 0.5;
    for (const dx of [-w, 0, w]) g.ellipse(cx + dx, cy, r * 1.35, r, fill);
  }
  g.rect(0, h - 3, w, 3, fill);
  for (let x = 0; x < w; x++) {
    let y = 0;
    while (y < h && !g.get(x, y)) y++;
    g.set(x, y, top);
    if (g.get(x, y + 1) && rand(seed, x >> 2) > 0.45) g.set(x, y + 1, top);
  }
  return g;
}

function flap(ch, hot) {
  const g = new Grid(5, 7).rect(0, 0, 5, 7, hot ? 'n7' : 'n2');
  if (ch === '-') return g.rect(0, 0, 5, 7, 'n1').rect(0, 2, 5, 2, 'n4');
  // Hinge first, so that it never bites a letter.
  g.set(0, 3, hot ? 'n5' : 'bg').set(4, 3, hot ? 'n5' : 'bg');
  return g.textCenter(ch, 2.4, 1, hot ? 'bg' : 'g6');
}

export function flights(T, m) {
  const total = 12;
  const bg = new Grid(157, 62).rect(0, 0, 157, 62, 'bg');
  let s = bg.svg(T);
  if (T.night) s += stars(T, m, 90, 40, 34, 5);
  s += `<g opacity="${T.night ? 0.9 : 1}">${stripedDisc(9, T.night ? 'g3' : 'g3', T.night ? 'g3' : 'g2').svg(T, 58, 4)}</g>`;

  const layer = (g, y, speed) => {
    const cls = m.slide(0, -g.w, g.w / speed);
    return `<g transform="translate(0 ${y})"><g class="${cls}">${g.svg(T)}${g.svg(T, g.w)}</g></g>`;
  };
  s += layer(bank(160, 26, 9, 5, 10, 3, 'g1', 'g2'), 36, 10);

  // Trails behind the wing and the tail.
  const dash = new Grid(48, 9);
  for (let x = 0; x < 48; x += 12) dash.rect(x, 0, 6, 1, 'n4').rect(x + 5, 8, 7, 1, 'n3');
  const wind = m.slide(0, -12, 0.6);

  // The plane: it cruises, and shakes inside the storm.
  const plane = new Grid(52, 20).sprite(PLANE, 0, 0, { o: 'out', w: 'paper', s: 'paper2', t: 'shirt', T: 'shirt2', y: 'shirt', k: T.night ? 'lens' : 'shirt2', n: 'pants' });
  const storm = [7.1, 8.8];
  const fly = m.sample(total, 12, (t, i) => {
    if (t >= storm[0] && t < storm[1]) return at([0, 1, -1, 0][i % 4], Math.round(3 * Math.sin((t - storm[0]) * 3.7)) + (i % 2 ? 1 : -1));
    return at(0, Math.round(1.4 * Math.sin((t / 3) * 2 * Math.PI)));
  });
  s += `<g transform="translate(14 14)"><g class="${fly}"><svg x="-14" y="8" width="24" height="9" viewBox="0 0 24 9"><g class="${wind}">${dash.svg(T)}</g></svg>${plane.svg(T)}`;
  s += `<path class="${m.keys(1.2, [[0, 'opacity:1'], [0.12, 'opacity:0'], [0.24, 'opacity:1'], [0.36, 'opacity:0']])}" fill="${T.g7}" d="M3 -1h2v2h-2zM12 19h2v2h-2z"/>`;
  s += '</g></g>';

  // Storm: it comes out from behind the board after the board has called it.
  const sc = new Grid(58, 26);
  for (const [x, y, rx, ry] of [[14, 13, 13, 7], [27, 9, 14, 9], [42, 12, 14, 8], [30, 16, 24, 6]]) sc.ellipse(x, y, rx, ry, 'n3');
  for (const [x, y, rx, ry] of [[14, 11, 9, 4], [27, 6, 10, 5], [43, 10, 9, 4]]) sc.ellipse(x, y, rx, ry, 'n4');
  for (const [x, l] of [[10, 4], [18, 5], [40, 4], [48, 3]]) sc.line(x, 23, x - 2, 23 + l - 1, 'n4');
  const roll = m.sample(total, 14, (t) => at(t < 5.6 ? 110 : Math.max(-60, Math.round(110 - (t - 5.6) * 42)), 0));
  const bolts = [[7.2, 7.3], [7.4, 7.55], [8.2, 8.32]];
  const bolt = new Grid(10, 22).poly([[5, 0], [9, 0], [6, 8], [9, 8], [2, 21], [4, 12], [1, 12]], 'n7');
  s += `<g class="${roll}" style="transform:translateX(110px)"><g class="${m.windows(total, bolts)}" opacity="0">${bolt.svg(T, 24, 20)}</g>${sc.svg(T)}</g>`;
  s += `<path class="${m.windows(total, bolts)}" opacity="0" fill="${T.g7}" fill-opacity=".16" d="M0 0h157v62h-157z"/>`;

  s += layer(bank(160, 22, 8, 5, 9, 9, 'g2', 'g3'), 42, 20);
  s += layer(bank(160, 15, 7, 4, 8, 15, 'g3', 'g4'), 50, 40);

  // Request to the model: waves from the cockpit to the board.
  const waves = [[0, 'M67 22h1v1h1v3h-1v1h-1v-1h1v-3h-1z'], [1, 'M71 20h1v1h1v7h-1v1h-1v-1h1v-7h-1z'], [2, 'M75 18h1v1h1v11h-1v1h-1v-1h1v-11h-1z']];
  s += waves.map(([i, d]) => `<path class="${m.windows(total, [[3.7 + i * 0.12, 3.95 + i * 0.12], [4.2 + i * 0.12, 4.5 + i * 0.12]])}" opacity="0" fill="${T.g6}" d="${d}"/>`).join('');

  // Departures.
  const bx = 82, bw = 71;
  const b = new Grid(157, 62);
  b.rect(bx + 10, 0, 1, 5, 'n4').rect(bx + bw - 11, 0, 1, 5, 'n4');
  b.rect(bx, 4, bw, 46, 'n4').rect(bx + 1, 5, bw - 2, 44, 'bg').rect(bx + 1, 5, bw - 2, 9, 'n3');
  b.sprite(['..#....', '..##...', '#.###..', '#######', '#.###..', '..##...', '..#....'], bx + 5, 6, { '#': 'n7' });
  b.text('DEPARTURES', bx + 16, 7, 'n7');
  ROWS.forEach(([code], r) => [...code].forEach((ch, i) => b.blit(flap(ch), bx + 4 + i * 6, 16 + r * 8, { recolor: (k) => (k === 'g6' ? 'n6' : k) })));
  s += b.svg(T);
  // Flaps: folding frames between letters, then DELAYED, and back.
  const seq = m.keys(total, [
    ...[1, 2, 3, 4, 5, 6].map((f, i) => [i * FLIP, `transform:translateX(${-f * 6}px)`]),
    ...[7, 8, 9, 10, 11].map((f, i) => [LATE + i * FLIP, `transform:translateX(${-f * 6}px)`]),
    [LATE + 5 * FLIP, 'transform:none'],
  ]);
  const A = 'ON TIME', B = 'DELAYED', LET = 'AERSTUNOLKP';
  ROWS.forEach(([, start], r) => {
    [...A].forEach((ch, i) => {
      const x = bx + 26 + i * 6, y = 16 + r * 8;
      if (start === null) return void (s += flap(ch).svg(T, x, y));
      const strip = new Grid(12 * 6, 7);
      const rnd = (k) => LET[Math.floor(rand(r, i, k) * LET.length)];
      [[ch], ['-'], [rnd(1)], ['-'], [rnd(2)], ['-'], [B[i], true], ['-'], [rnd(3)], ['-'], [rnd(4)], ['-']].forEach(([c, hot], k) => strip.blit(flap(c, hot), k * 6, 0));
      const t0 = start + i * 0.075;
      s += `<svg x="${x}" y="${y}" width="5" height="7" viewBox="0 0 5 7"><g class="${seq}" style="${r === 1 ? 'transform:translateX(-36px);' : ''}${later(t0 - total)}">${strip.svg(T)}</g></svg>`;
    });
  });
  // The row of the plane on screen.
  s += `<path class="${m.windows(total, [[4.6, 5.4]])}" opacity="0" fill="${T.g6}" d="M${bx} 23h1v9h-1zM${bx + bw - 1} 23h1v9h-1z"/>`;
  return s;
}
