// Atalaya: a watchtower. Its light finds what is wrong with a site, one module
// after another, and the honeypot takes care of whoever tries SSH.

import { Grid } from '../../engine/grid.mjs';
import { at, rand } from '../../engine/motion.mjs';
import { Actor, Strip } from '../../engine/actor.mjs';
import { stars } from '../../art/sky.mjs';

const BUG = [
  ['...ssss....', '.ssssssk.k.', 'ssSsssssk.k', 'sssSssssekk', '.kk.kk.kk..', 'k..k..k..k.'],
  ['...ssss....', '.ssssssk.k.', 'ssSsssssk.k', 'sssSssssekk', '..kk.kk.kk.', '.k..k..k..k'],
];
const ICONS = [
  ['.........', '..#...#..', '.#..#..#.', '#...#...#', '.#..#..#.', '..#...#..', '.........'],
  ['...###...', '..#...#..', '..#...#..', '.#######.', '.###.###.', '.###.###.', '.#######.'],
  ['.........', '.###.....', '#...#....', '#...#####', '#...#.#.#', '.###..#..', '.........'],
  ['..#####..', '...###...', '.#######.', '#########', '#########', '#########', '.#######.'],
];

export function atalaya(T, m) {
  const total = 12, sweep = 6, G = 50, lx = 78, ly = 8;
  const gx = (t) => lx + 86 * Math.cos((2 * Math.PI * t) / sweep);

  const bg = new Grid(157, 62).rect(0, 0, 157, 62, 'bg');
  let s = bg.svg(T);
  if (T.night) s += stars(T, m, 157, 34, 40, 12);
  // Sierra behind, hill in front.
  const land = new Grid(157, 62);
  const ridge = (k, base, amp, seed) => {
    for (let x = 0; x < 157; x++) {
      const h = base + amp * (Math.sin(x / 17 + seed) + 0.6 * Math.sin(x / 7.3 + seed * 2.1) + 0.3 * Math.sin(x / 3.1 + seed));
      land.rect(x, Math.round(G - h), 1, Math.round(h) + 1, k);
    }
  };
  ridge('g0', 17, 5, 1.2);
  ridge('g1', 9, 3, 4.4);
  land.ellipse(lx, G + 6, 40, 11, 'g2').rect(0, G, 157, 12, 'g2').rect(0, G, 157, 1, 'g4').rect(0, G + 4, 157, 8, 'g1');
  for (let x = 38; x < 118; x++) if (land.get(x, G - 6) === 'g2' || land.get(x, G - 3) === 'g2') { let y = G - 8; while (land.get(x, y) !== 'g2') y++; land.set(x, y, 'g4'); }
  for (let i = 0; i < 30; i++) land.rect(Math.floor(rand(i, 71) * 150), G + 2 + Math.floor(rand(i, 72) * 8), 3, 1, i % 2 ? 'g3' : 'g0');
  s += land.svg(T);

  // Light: a skewed triangle stays tied to the lamp while its foot sweeps.
  const reach = G - ly + 1;
  const skew = m.sample(total / 2, 24, (t) => `transform:skewX(${((Math.atan((gx(t) - lx) / reach) * 180) / Math.PI).toFixed(1)}deg)`);
  const spot = m.sample(total / 2, 24, (t) => `transform:translateX(${Math.round(gx(t))}px)`);
  s += `<g transform="translate(${lx} ${ly})"><g class="${skew}" style="transform:skewX(-52deg)"><path fill="${T.g7}" opacity="${T.night ? 0.16 : 0.2}" d="M-2 0h4L15 ${reach}H-15z"/><path fill="${T.g7}" opacity="${T.night ? 0.2 : 0.2}" d="M-1 0h2L9 ${reach}H-9z"/></g></g>`;
  s += `<g class="${spot}" style="transform:translateX(24px)"><path fill="${T.g7}" opacity=".5" d="M-13 ${G}h26v1h-26zM-9 ${G + 1}h18v1h-18z"/></g>`;

  // The site under audit.
  const page = new Grid(30, 24);
  page.rect(0, 0, 30, 24, 'n5').rect(1, 1, 28, 22, 'scr').rect(1, 1, 28, 4, 'n3').set(3, 2, 'n6').set(5, 2, 'n6').set(7, 2, 'n6').rect(10, 2, 17, 2, 'n1');
  page.rect(4, 8, 12, 2, 'g5').rect(4, 12, 9, 1, 'n4').rect(4, 14, 11, 1, 'n4').rect(4, 16, 7, 1, 'n4').rect(4, 19, 8, 2, 'g4');
  s += page.svg(T, 8, G - 24);
  const lock = (open) => new Grid(9, 11).rect(1, open ? 0 : 2, 7, 1, 'n6').rect(1, open ? 0 : 2, 1, 5, 'n6').rect(7, open ? 0 : 2, 1, open ? 3 : 5, 'n6').rect(0, 5, 9, 6, open ? 'n5' : 'g6').rect(4, 7, 1, 2, 'scr');
  s += `<g class="${m.windows(total, [[0, 4]])}">${lock(true).svg(T, 25, G - 16)}</g><g class="${m.windows(total, [[4, total]])}" opacity="0">${lock(false).svg(T, 25, G - 16)}</g>`;

  // The key somebody left behind.
  const key = (k) => new Grid(13, 6).frame(0, 0, 6, 6, k).set(0, 0, null).set(5, 0, null).set(0, 5, null).set(5, 5, null).rect(6, 2, 7, 1, k).rect(9, 3, 1, 2, k).rect(12, 3, 1, 2, k);
  const found = 7.9;
  s += `<g class="${m.windows(total, [[0, found]])}">${key('g4').svg(T, 44, G - 9)}</g>`;
  const pick = m.sample(total, 16, (t) => {
    const p = Math.max(0, Math.min(1, (t - found - 0.5) / 0.4));
    return at(Math.round(-6 * p), Math.round(-26 * p * p)) + `;opacity:${t >= found && p < 1 ? 1 : 0}`;
  });
  s += `<g class="${pick}" opacity="0">${key('g7').svg(T, 44, G - 9)}<path fill="${T.g7}" d="M42 ${G - 12}h1v1h-1zM58 ${G - 12}h1v1h-1zM50 ${G - 14}h1v2h-1z"/></g>`;

  // The tower.
  const tw = new Grid(157, 62), X = lx - 12;
  for (let y = 18; y < G - 3; y++) {
    const o = Math.round(((G - 3 - y) / 30) * 2);
    tw.rect(X + o, y, 25 - 2 * o, 1, 'n4').rect(X + o, y, 2, 1, 'n5').rect(X + 17 - o, y, 8 - o, 1, 'n3');
  }
  for (let y = 21, r = 0; y < G - 4; y += 4, r++) for (let x = X + 5 + (r % 2) * 5; x < X + 21; x += 10) tw.rect(x, y, 5, 1, x > X + 14 ? 'n2' : 'n3');
  tw.rect(X - 2, 14, 29, 4, 'n4').rect(X - 2, 14, 29, 1, 'n5').rect(X + 18, 15, 9, 3, 'n3').rect(X, 18, 25, 1, 'n2');
  for (let i = 0; i < 5; i++) tw.rect(X - 2 + i * 6, 11, 5, 3, i > 2 ? 'n3' : 'n4').rect(X - 2 + i * 6, 11, 5, 1, 'n5');
  tw.rect(X + 6, 5, 2, 7, 'n4').rect(X + 17, 5, 2, 7, 'n3').rect(X + 4, 3, 17, 2, 'n4').rect(X + 4, 3, 17, 1, 'n5').rect(X + 7, 1, 11, 2, 'n3').rect(X + 12, 0, 1, 1, 'n5');
  tw.rect(X + 9, G - 13, 7, 10, 'out').rect(X + 10, G - 14, 5, 1, 'out');
  tw.rect(X + 11, 23, 3, 6, 'out').rect(X + 10, 29, 5, 1, 'n5');
  s += tw.svg(T);
  s += `<path fill="${T.g6}" d="M${X + 11} 24h3v5h-3z" opacity=".9"/>`;
  s += `<path fill="${T.g7}" d="M${lx - 2} 6h5v5h-5z"/><path fill="${T.n7}" d="M${lx} 7h2v3h-2z"/>`;
  // Flare when the light looks at us.
  const flare = m.sample(total / 2, 24, (t) => `opacity:${Math.abs(gx(t) - lx) < 15 ? 1 : 0}`);
  s += `<path class="${flare}" opacity="0" fill="${T.g7}" d="M${lx - 12} 8h25v1h-25zM${lx} -2h1v22h-1zM${lx - 5} 5h11v7h-11z"/>`;

  // Bugs. Dim until the light touches them.
  const strip = new Strip(11, 6);
  for (const [k, map] of [['d', { s: 'g3', S: 'g4', k: 'g4', e: 'g5' }], ['l', { s: 'n7', S: 'n5', k: 'n6', e: 'g6' }]])
    BUG.forEach((b, i) => strip.add(`${k}${i}`, new Grid(11, 6).sprite(b, 0, 0, map)));
  const back = new Strip(11, 6);
  for (const [k, map] of [['d', { s: 'g3', S: 'g4', k: 'g4', e: 'g5' }], ['l', { s: 'n7', S: 'n5', k: 'n6', e: 'g6' }]])
    BUG.forEach((b, i) => back.add(`${k}${i}`, new Grid(11, 6).sprite(b, 0, 0, map, { flip: true })));
  const lit = (x) => (t) => Math.abs(gx(t) - x) < 13;

  const a = new Actor(-8, G, 'd0');
  a.seg(2.3, (p, t) => ({ x: -8 + 26 * p, pose: `${lit(-8 + 26 * p)(t) ? 'l' : 'd'}${Math.floor(t * 8) % 2}` }));
  a.hold(0.5, 'l0').seg(0.24, (p) => ({ y: G - 6 * p, pose: 'l1', on: p < 0.34 || p > 0.67 })).hide(total - a.t);
  s += a.bake(m, strip, T, { total, fps: 16, rest: { x: 20, y: G, pose: 'd0' } });

  const pot = 131;
  const b = new Actor(166, G, 'd0');
  b.hide(5.6);
  b.seg(2.6, (p, t) => ({ x: 166 - 20 * p, pose: `${lit(166 - 20 * p)(t + 5.6) ? 'l' : 'd'}${Math.floor(t * 8) % 2}` }));
  b.hold(0.4, 'd0');
  b.seg(0.5, (p) => ({ x: 146 - 15 * p, y: G - 4 * 24 * p * (1 - p) - 14 * p, pose: 'd1' })).hide(total - b.t);
  s += b.bake(m, back, T, { total, fps: 16, rest: { x: 149, y: G, pose: 'd0' } });

  // Honeypot.
  const p = new Grid(26, 24);
  p.ellipse(13, 15, 11.4, 8.4, 'n5').rect(3, 21, 20, 3, null).ellipse(16, 16, 7.5, 6.6, 'n4').ellipse(12, 14, 9.5, 6.4, 'n5');
  p.rect(5, 5, 16, 3, 'n6').rect(5, 7, 16, 1, 'n4').rect(6, 4, 14, 1, 'g6').rect(6, 8, 3, 3, 'g6').rect(7, 11, 1, 2, 'g6').rect(15, 8, 4, 2, 'g6').rect(16, 10, 2, 2, 'g6');
  p.rect(4, 12, 18, 8, 'scr').textCenter('SSH', 13, 14, 'g6').rect(6, 21, 14, 1, 'n3');
  const lid = new Grid(18, 4).rect(7, 0, 4, 1, 'n6').rect(1, 1, 16, 2, 'n6').rect(0, 3, 18, 1, 'n4');
  const caught = b.segs[3].b;
  const shake = m.sample(total, 10, (t, i) => at(t > caught + 0.2 && t < caught + 1.7 && i % 4 < 3 ? [-1, 0, 1][i % 3] : 0, 0));
  const drop = m.sample(total, 16, (t) => at(0, t < caught ? -40 : Math.min(0, Math.round(-40 + 40 * Math.min(1, (t - caught) / 0.16)))) + `;opacity:${t < caught ? 0 : 1}`);
  s += `<g class="${shake}">${p.svg(T, pot - 13, G - 22)}<g class="${drop}">${lid.svg(T, pot - 9, G - 21)}</g></g>`;

  // One light per module, and the grade once the four have reported.
  const done = [2.45, 4.05, 8.8, caught + 0.15];
  ICONS.forEach((rows, i) => {
    const tile = (on) => {
      const g = new Grid(14, 13).rect(0, 0, 14, 13, on ? 'g6' : 'n3').rect(1, 1, 12, 11, on ? 'g3' : 'bg2');
      return g.sprite(rows, 2, 3, { '#': on ? 'g7' : 'n5' });
    };
    const x = 3 + i * 15;
    s += `<g transform="translate(${x} 3)">${tile(false).svg(T)}<g class="${m.windows(total, [[done[i], total]])}"${i > 1 ? ' opacity="0"' : ''}>${tile(true).svg(T)}</g></g>`;
  });
  const alert = new Grid(7, 9).rect(0, 0, 7, 9, 'n7').rect(3, 1, 1, 4, 'bg').rect(3, 6, 1, 2, 'bg');
  s += `<g class="${m.windows(total, [[2.3, 2.95]])}" opacity="0">${alert.svg(T, 15, G - 17)}</g><g class="${m.windows(total, [[found, found + 0.5]])}" opacity="0">${alert.svg(T, 46, G - 22)}</g>`;
  const sheet = new Grid(24, 27).rect(0, 0, 24, 27, 'out').rect(1, 1, 22, 25, 'paper').rect(4, 4, 11, 1, 'pen').rect(4, 7, 8, 1, 'pen').text('A', 8, 10, 'g5', 2);
  for (let i = 0; i < 4; i++) sheet.rect(3 + i * 5, 22, 3, 2, 'g5');
  const grade = m.sample(total, 16, (t) => at(0, Math.round(-36 + 36 * Math.min(1, Math.max(0, (t - caught - 0.6) / 0.2)))));
  s += `<g class="${grade}">${sheet.svg(T, 94, 2)}</g>`;
  return s;
}
