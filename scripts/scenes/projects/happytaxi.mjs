// HappyTaxi: a cab in New York that obeys hand gestures. Open hand, it goes;
// fist, it stops; and its chatbot answers with aggregated data only.

import { Grid } from '../../engine/grid.mjs';
import { rand } from '../../engine/motion.mjs';
import { Strip } from '../../engine/actor.mjs';
import * as M from '../../art/madrid.mjs';

const TAXI = [
  '...............ssssss...................',
  '..............ssSSSSss..................',
  '...........ooooooooooooooo..............',
  '..........oyyyyyyyyyyyyyyyo.............',
  '.........oygggggyoyggggggyyo............',
  '........oyygggggyoygggggggyyo...........',
  '.......oyyygggggyoyggggggggyyo..........',
  '.oooooooyyyyyyyyyoyyyyyyyyyyyyoooooo....',
  'oyyyyyyyyyyyyyyyyoyyyyyyyyyyyyyyyyyyoo..',
  'oyyyyyyyyyyyyykkyoyyykkyyyyyyyyyyyyyyhho',
  'okykykykykykykykykykykykykykykykykykyhho',
  'oykykykykykykykykykykykykykykykykykyyyyo',
  'oyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyo',
  'ooyyyooooooyyyyyyyyyyyyyyoooooyyyyyyyyoo',
  '.ooooo....oooooooooooooooo...oooooooooo.',
];
const WHEEL = [
  ['..kkkk..', '.kkkkkk.', 'kkkmmkkk', 'kkmnnmkk', 'kkmnnmkk', 'kkkmmkkk', '.kkkkkk.', '..kkkk..'],
  ['..kkkk..', '.kmkkkk.', 'kkkmmkmk', 'kkmnnmkk', 'kkmnnmkk', 'kmkmmkkk', '.kkkkmk.', '..kkkk..'],
];
const HANDS = {
  open: ['.....ww......', '..ww.ww.ww...', '..ww.ww.ww.ww', '..ww.ww.ww.ww', '..ww.ww.ww.ww', '..ww.ww.ww.ww', 'w.wwwwwwwwwww', 'wwwwwwwwwwwww', 'wwwwwwwwwwwww', '.wwwwwwwwwww.', '..wwwwwwwwww.', '...wwwwwwww..', '....wwwwww...', '....wwwwww...'],
  fist: ['.............', '.............', '.............', '..www.ww.ww..', '.wwwwswwswww.', '.wwswswwswwww', '.wwswswwswwww', 'wwwwwwwwwwwww', 'wwwwwwwwwwwww', '.wwwwwwwwwww.', '..wwwwwwwwww.', '...wwwwwwww..', '....wwwwww...', '....wwwwww...'],
  two: ['...ww....ww..', '...ww....ww..', '...www..www..', '....ww..ww...', '....ww..ww...', '....wwwwww...', '.wwwwwwwwwww.', 'wwwswwswwwww.', 'wwwwwwwwwwww.', '.wwwwwwwwwww.', '..wwwwwwwww..', '...wwwwwwww..', '....wwwwww...', '....wwwwww...'],
};
const MARKS = {
  open: [[5, 0], [2, 1], [8, 1], [11, 2], [0, 6], [6, 6], [3, 6], [9, 6], [6, 12]],
  fist: [[3, 3], [6, 3], [9, 3], [1, 7], [6, 8], [10, 8], [6, 12]],
  two: [[3, 0], [9, 0], [5, 5], [8, 5], [1, 7], [10, 7], [6, 12]],
};

export function happytaxi(T, m) {
  const total = 12;
  // Open hand: drive. Fist: brake. Two fingers: drive again, with a chart.
  const speed = (t) => (t < 4 ? 1 : t < 4.8 ? 1 - (t - 4) / 0.8 : t < 7 ? 0 : t < 8 ? t - 7 : 1);
  const steps = 240, dist = [0];
  for (let i = 0; i < steps; i++) dist.push(dist[i] + speed((i / steps) * total));
  const travel = (t, len) => (dist[Math.min(steps, Math.round((t / total) * steps))] / dist[steps]) * len;
  const scroll = (len, fps) => m.sample(total, fps, (t) => `transform:translateX(${-Math.round(travel(t, len))}px)`);

  const road = 47;
  let s = '';
  const bg = new Grid(157, 62).rect(0, 0, 157, 62, 'bg');
  if (T.night) for (let i = 0; i < 26; i++) bg.set(Math.floor(rand(i, 31) * 157), Math.floor(rand(i, 32) * 20), rand(i, 33) > 0.6 ? 'n4' : 'g4');
  bg.disc(134, 11, 6, T.night ? 'g4' : 'g3');
  s += bg.svg(T);

  // Skyline, one tile that repeats.
  const loop = (g, w, y, len, fps) => `<g transform="translate(0 ${y})"><g class="${scroll(len, fps)}">${g.svg(T)}<g transform="translate(${w} 0)">${g.svg(T)}</g>${w < 157 ? `<g transform="translate(${2 * w} 0)">${g.svg(T)}</g>` : ''}</g></g>`;
  const far = new Grid(170, 48);
  const c = { wall: 'g1', shade: 'g0', edge: 'g2', lit: 'lit1' };
  [[0, 12, 18], [13, 10, 27], [24, 13, 15], [60, 12, 24], [73, 14, 17], [112, 12, 21], [125, 9, 29], [135, 15, 16], [151, 18, 23]].forEach(([x, w, h], i) => M.block(far, x, 48, w, h, i + 60, c));
  // Empire State.
  far.rect(39, 22, 18, 26, 'g1').rect(42, 14, 12, 8, 'g1').rect(45, 9, 6, 5, 'g1').rect(47, 1, 2, 8, 'g2').rect(39, 22, 18, 1, 'g2').rect(42, 14, 12, 1, 'g2');
  for (let y = 16; y < 46; y += 3) for (let x = 43; x < 54; x += 3) far.rect(x, y, 1, 1, rand(x, y) > 0.6 ? 'lit1' : 'g0');
  // Chrysler.
  far.rect(93, 20, 14, 28, 'g1').rect(95, 14, 10, 6, 'g1').rect(97, 10, 6, 4, 'g2').rect(98, 7, 4, 3, 'g2').rect(99, 0, 2, 7, 'g2').rect(97, 12, 6, 1, 'g0').rect(96, 15, 8, 1, 'g0');
  for (let y = 22; y < 46; y += 3) for (let x = 95; x < 106; x += 3) far.rect(x, y, 1, 1, rand(x, y, 3) > 0.6 ? 'lit1' : 'g0');
  s += loop(far, 170, 0, 170, 10);
  // Street front: brownstones, water towers, awnings.
  const near = new Grid(160, 34);
  const n = { wall: 'g2', shade: 'g1', edge: 'g3', lit: 'lit2' };
  [[0, 26, 18], [28, 22, 24], [52, 30, 15], [84, 24, 22], [110, 20, 17], [132, 26, 25]].forEach(([x, w, h], i) => {
    M.block(near, x, 34, w, h, i + 80, n);
    if (i % 2) { near.rect(x + 5, 34 - h - 5, 7, 5, 'g3').rect(x + 6, 34 - h - 6, 5, 1, 'g3').rect(x + 8, 34 - h - 7, 1, 1, 'g3'); }
    near.rect(x + 2, 28, w - 5, 1, 'g4').rect(x + 4, 29, 4, 5, 'g1').rect(x + w - 9, 29, 4, 4, 'lit2');
  });
  s += loop(near, 160, road - 34, 320, 16);

  // Street.
  const st = new Grid(157, 15);
  st.rect(0, 0, 157, 1, 'n5').rect(0, 1, 157, 2, 'n3').rect(0, 3, 157, 12, 'n1').rect(0, 3, 157, 1, 'n2');
  s += `<g transform="translate(0 ${road})">${st.svg(T)}</g>`;
  const dash = new Grid(200, 1);
  for (let x = 0; x < 200; x += 20) dash.rect(x, 0, 11, 1, 'n5');
  s += `<g transform="translate(0 ${road + 9})"><g class="${m.sample(total, 20, (t) => `transform:translateX(${-(Math.round(travel(t, 560)) % 20)}px)`)}">${dash.svg(T)}</g></g>`;

  // The cab.
  const cab = new Grid(40, 15).sprite(TAXI, 0, 0, { o: 'out', y: 'shirt', g: T.night ? 'g2' : 'lens', k: 'out', s: 'n7', S: 'shirt2', h: 'lens' });
  const wheels = new Strip(8, 8);
  WHEEL.forEach((w, i) => wheels.add(`w${i}`, new Grid(8, 8).sprite(w, 0, 0, { k: 'out', m: 'n4', n: 'n6' })));
  const turn = m.sample(total, 20, (t) => `transform:translateX(${wheels.x(`w${Math.floor(travel(t, 560) / 5) % 2}`)}px)`);
  const bounce = m.sample(total, 12, (t, i) => `transform:translate(${t > 4.2 && t < 5 ? 1 : 0}px,${speed(t) > 0.4 && i % 5 === 0 ? -1 : 0}px)`);
  const tx = 56, ty = road - 9;
  s += T.night ? `<path fill="${T.g7}" opacity=".12" d="M${tx + 39} ${ty + 9}l62 -8v24l-62 -13z"/>` : '';
  s += `<g transform="translate(${tx} ${ty})"><g class="${bounce}">${cab.svg(T)}</g>${[4, 25].map((x) => `<g transform="translate(${x} 10)">${wheels.svg(T, turn, 'w0')}</g>`).join('')}</g>`;
  // Brake lights.
  s += `<path class="${m.windows(total, [[4, 7.2]])}" opacity="0" fill="${T.g7}" d="M${tx - 1} ${ty + 9}h2v3h-2z"/>`;
  // Lamp posts in front of everything.
  const post = new Grid(9, 46).rect(1, 2, 2, 44, 'n3').rect(1, 1, 7, 1, 'n4').rect(6, 2, 3, 2, 'g7');
  s += `<g class="${m.sample(total, 24, (t) => `transform:translateX(${170 - ((Math.round(travel(t, 561)) + 139) % 187)}px)`)}">${post.svg(T, 0, 14)}</g>`;

  // Camera window with the hand and its landmarks.
  const cam = new Grid(27, 27).rect(0, 0, 27, 27, 'n5').rect(1, 1, 25, 25, 'scr').rect(2, 2, 4, 1, 'g5').rect(2, 2, 1, 4, 'g5').rect(21, 2, 4, 1, 'g5').rect(24, 2, 1, 4, 'g5').rect(2, 24, 4, 1, 'g5').rect(2, 21, 1, 4, 'g5').rect(21, 24, 4, 1, 'g5').rect(24, 21, 1, 4, 'g5');
  s += `<g transform="translate(5 4)">${cam.svg(T)}`;
  const spans = { open: [[0, 3.6]], fist: [[3.6, 7]], two: [[7, total]] };
  for (const [k, rows] of Object.entries(HANDS)) {
    const g = new Grid(27, 27).sprite(rows, 7, 7, { w: 'n6', s: 'n4' });
    MARKS[k].forEach(([x, y]) => g.line(7 + x, 7 + y, 13, 19, 'g5'));
    MARKS[k].forEach(([x, y]) => g.rect(7 + x, 7 + y, 2, 2, 'g7'));
    s += `<g class="${m.windows(total, spans[k])}"${k === 'open' ? '' : ' opacity="0"'}>${g.svg(T)}</g>`;
  }
  s += '</g>';
  s += `<path class="${m.keys(1, [[0, 'opacity:1'], [0.5, 'opacity:.2']])}" fill="${T.g6}" d="M27 7h2v2h-2z"/>`;
  // Signal from the camera to the cab, on every change of gesture.
  const sig = [0, 1, 2, 3, 4, 5].map((i) => {
    const w = [3.6, 7, 0].map((t0) => [t0 + 0.1 + i * 0.07, t0 + 0.24 + i * 0.07]).sort((a, b) => a[0] - b[0]);
    return `<path class="${m.windows(total, w)}" opacity="0" fill="${T.g7}" d="M${35 + i * 6} ${18 + i * 3}h2v2h-2z"/>`;
  });
  s += sig.join('');

  // The chatbot answers over the roof.
  const bubble = (w, draw) => {
    const g = new Grid(w + 2, 24);
    g.rect(1, 0, w, 19, 'n7').rect(0, 1, w + 2, 17, 'n7').rect(5, 19, 4, 1, 'n7').rect(5, 20, 3, 1, 'n7').rect(5, 21, 1, 1, 'n7');
    draw(g);
    return g;
  };
  const paper = T.night ? 'out' : 'skin';
  const route = bubble(34, (g) => {
    g.rect(4, 13, 6, 1, 'g5').rect(10, 8, 1, 6, 'g5').rect(10, 8, 12, 1, 'g5').rect(22, 5, 1, 4, 'g5').rect(22, 5, 6, 1, 'g5').rect(3, 12, 3, 3, paper).rect(27, 3, 4, 4, paper).rect(28, 7, 2, 2, paper).rect(28, 4, 2, 2, 'n7');
  });
  const lock = bubble(30, (g) => {
    g.frame(5, 3, 7, 7, paper).rect(3, 8, 11, 8, paper).rect(8, 10, 1, 3, 'n7');
    [[18, 11], [21, 11], [24, 11], [18, 7], [21, 7], [24, 7]].forEach(([x, y]) => g.rect(x, y, 2, 2, 'g5'));
  });
  const chart = bubble(34, (g) => {
    [5, 8, 6, 11, 9, 12].forEach((h, i) => g.rect(4 + i * 5, 16 - h, 3, h, i === 5 ? paper : 'g5'));
  });
  [[route, [[1.2, 3.4]]], [lock, [[4.9, 6.8]]], [chart, [[8.6, 11.4]]]].forEach(([g, w], i) => {
    s += `<g transform="translate(${tx + 24} ${ty - 23})" ><g class="${m.windows(total, w)}"${i ? ' opacity="0"' : ''}>${g.svg(T)}</g></g>`;
  });
  return s;
}
