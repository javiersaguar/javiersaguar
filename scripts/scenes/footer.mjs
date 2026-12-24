// Footer: a blueprint of Madrid that gets built block by block while the
// player types, until night falls and the windows light up. Then a scan wipes
// it out and the next version begins.

import { FOOTER } from '../content.mjs';
import { textWidth } from '../engine/font.mjs';
import { Grid } from '../engine/grid.mjs';
import { FPS, Motion, at, later, rand, snap } from '../engine/motion.mjs';
import { Actor, Strip } from '../engine/actor.mjs';
import { border, doc, panel, view } from '../engine/svg.mjs';
import { fireworks } from '../art/fireworks.mjs';
import { hero } from '../art/hero.mjs';
import * as M from '../art/madrid.mjs';
import { stars, stripedDisc } from '../art/sky.mjs';
import { bricks } from './titles.mjs';

const U = 3;
const TOTAL = 27, FIRST = 1; // seconds

/** Cuts a building into bricks, from the ground up and with staggered joints. */
function cut(g, base, bw, bh) {
  const out = [];
  for (let row = 0; ; row++) {
    const y1 = base - row * bh, y0 = y1 - bh;
    let a = g.w, b = -1;
    for (let y = Math.max(0, y0); y < y1; y++) for (let x = 0; x < g.w; x++) if (g.get(x, y)) { a = Math.min(a, x); b = Math.max(b, x); }
    if (b < 0) return out;
    const n = Math.max(1, Math.round((b - a + 1) / bw)), w = (b - a + 1) / n, joints = [a];
    for (let k = 1; k < n; k++) joints.push(Math.round(a + k * w + (row % 2 ? -w / 4 : w / 4)));
    joints.push(b + 1);
    for (let k = 0; k < n; k++) {
      const s = new Grid(joints[k + 1] - joints[k], bh);
      let any = false;
      for (let y = 0; y < bh; y++) for (let x = 0; x < s.w; x++) { const c = g.get(joints[k] + x, y0 + y); if (c) { s.set(x, y, c); any = true; } }
      if (any) out.push({ x: joints[k], y: y0, row, col: k, g: s });
    }
  }
}

export function footer(T, { mobile = false } = {}) {
  const m = new Motion();
  const W = mobile ? 480 : 960, pw = W - 8, sw = Math.floor((pw - 4) / U);
  const ground = mobile ? 72 : 74, sh = ground + 11;

  // The city -----------------------------------------------------------------
  const far = { wall: 'g2', shade: 'g1', edge: 'g4', lit: 'lit1', sky: 'g0' };
  const near = { wall: 'g3', shade: 'g2', edge: 'g5', lit: 'lit2', hole: 'g1' };
  const plan = mobile
    ? [[M.cuatroTorres, 63, far], [M.telefonica, 33, near], [M.alcala, 62, { ...near, wall: 'g4', shade: 'g3', edge: 'g6', hole: 'g2' }]]
    : [[M.telefonica, 38, near], [M.metropolis, 68, near], [M.alcala, 97, { ...near, wall: 'g4', shade: 'g3', edge: 'g6', hole: 'g2' }], [M.piruli, 149, near], [M.kio, 168, far], [M.cuatroTorres, 223, far]];
  const works = plan.map(([draw, x, ink]) => {
    const g = new Grid(sw, ground);
    draw(g, x, ground, ink);
    return g;
  });

  const fallTime = 0.42, step = 0.5;
  const bits = works.flatMap((g, i) => cut(g, ground, 13, 8).map((c) => ({ ...c, i, t: FIRST + i * (mobile ? 1.2 : 0.75) + c.row * step + c.col * 0.13 + rand(i, c.row, c.col) * 0.12 })));
  const done = Math.max(...bits.map((b) => b.t)) + fallTime + 0.3;
  const night = done + 0.5, wipe = TOTAL - 2.4, sweep = 1.5;
  const gone = (x) => wipe + (sweep * x) / sw;

  // Sky: graph paper first, a real one at the end.
  const paper = new Grid(sw, ground);
  for (let x = 4; x < sw; x += 8) paper.rect(x, 0, 1, ground, x % 40 === 4 ? 'g2' : 'g1');
  for (let y = 2; y < ground; y += 8) paper.rect(0, y, sw, 1, y % 40 === 2 ? 'g2' : 'g1');
  let s = `<rect width="${sw}" height="${sh}" fill="${T.g0}"/>`;
  s += `<g class="${m.windows(TOTAL, [[0, night], [wipe + sweep * 0.5, TOTAL]])}" opacity="0">${paper.svg(T)}</g>`;
  const disc = stripedDisc(mobile ? 17 : 20, T.night ? 'n6' : 'g4', T.night ? 'n5' : 'g4');
  const mx = mobile ? 84 : 126, my = 6;
  const rise = m.sample(TOTAL, 12, (t) => {
    const p = Math.min(1, Math.max(0, (t - night) / 2.2));
    return `${at(0, Math.round(58 * (1 - p) ** 2))};opacity:${t >= night && t < wipe + sweep * 0.5 ? 1 : 0}`;
  });
  s += `<g class="${m.windows(TOTAL, [[night, wipe + sweep * 0.5]])}">${T.night ? stars(T, m, sw, ground - 20, mobile ? 26 : 60, 7) : ''}</g>`;
  s += `<svg width="${sw}" height="${ground}" viewBox="0 0 ${sw} ${ground}"><g transform="translate(${mx} ${my})"><g class="${rise}">${disc.svg(T)}</g></g></svg>`;

  // Outlines and measures of the plan.
  const lines = new Grid(sw, ground + 1);
  works.forEach((g) => {
    const o = new Grid(sw, ground).blit(g, 0, 0).outline('acc');
    for (let y = 0; y < ground; y++) for (let x = 0; x < sw; x++) if (o.get(x, y) === 'acc' && !g.get(x, y) && (x + y) % 4) lines.set(x, y, 'g5');
  });
  s += `<g class="${m.windows(TOTAL, [[0, night], [wipe, TOTAL]])}" opacity="0">${lines.svg(T)}</g>`;

  // Bricks: one fall for everybody, replayed at different moments.
  const fall = [];
  for (let k = 0; k <= 9; k++) fall.push([(k / 9) * fallTime, `transform:translateY(${-Math.round(66 * (1 - (k / 9) ** 1.7))}px)`]);
  fall.push([fallTime + 0.05, 'transform:translateY(-1px)'], [fallTime + 0.1, 'transform:none']);
  const drop = m.keys(TOTAL, fall);
  const flash = m.keys(TOTAL, [[0, 'opacity:0'], [fallTime, 'opacity:.85'], [fallTime + 0.06, 'opacity:.45'], [fallTime + 0.13, 'opacity:0']]);
  for (const b of bits) {
    const on = m.windows(TOTAL, [[b.t, gone(b.x + b.g.w / 2)]]), shape = new Grid(b.g.w, b.g.h).blit(b.g, 0, 0, { recolor: 'g7' });
    const d = later(b.t - TOTAL);
    s += `<g class="${on}"><g class="${drop}" style="${d}">${b.g.svg(T, b.x, b.y)}<g class="${flash}" opacity="0" style="${d}">${shape.svg(T, b.x, b.y)}</g></g></g>`;
  }

  // Windows light up in waves once everything is in place.
  const lit = [];
  works.forEach((g, i) => { for (let y = 0; y < ground; y++) for (let x = 0; x < sw; x++) if (['lit1', 'lit2'].includes(g.get(x, y)) && !works.slice(i + 1).some((q) => q.get(x, y))) lit.push([x, y]); });
  const waves = 7;
  for (let k = 0; k < waves; k++) {
    const g = new Grid(sw, ground);
    lit.forEach(([x, y], i) => { if (Math.min(waves - 1, Math.floor((x / sw) * (waves - 1) + rand(i, 501) * 1.6)) === k) g.set(x, y, rand(i, 502) > 0.8 ? 'g7' : 'g6'); });
    const t0 = night + 0.2 + k * 0.16;
    s += `<g class="${m.windows(TOTAL, [[t0, t0 + 0.08], [t0 + 0.16, wipe + sweep * 0.1 * k], ...[]])}">${g.svg(T)}</g>`;
  }
  s += fireworks(T, m, TOTAL, (mobile ? [[20, 2], [92, 8], [124, 0], [58, 4]] : [[52, 2], [196, 4], [274, 0], [108, 6], [236, 10], [16, 8]]).map(([x, y], i) => [x, y, night + 1 + i * 0.42]));

  // Street -------------------------------------------------------------------
  const street = new Grid(sw, 12);
  street.rect(0, 0, sw, 1, 'g6').rect(0, 1, sw, 1, 'g5').rect(0, 2, sw, 10, 'n1').rect(0, 2, sw, 1, 'n3');
  for (let x = 0; x < sw; x += 12) street.rect(x, 7, 6, 1, 'n4');
  s += street.svg(T, 0, ground);
  // Orders travel from the laptop to the works.
  const packet = new Grid(40, 1);
  [[2, 3], [9, 2], [16, 4], [28, 2], [34, 3]].forEach(([x, w]) => packet.rect(x, 0, w, 1, 'g7'));
  const flow = m.slide(0, -40, 1.6);
  let packets = '';
  for (let x = 0; x < sw + 40; x += 40) packets += packet.svg(T, x, ground);
  s += `<g class="${m.windows(TOTAL, [[FIRST - 0.4, done]])}" opacity="0"><g class="${flow}">${packets}</g></g>`;

  // The bear, the tree and a pigeon that knows the statue well.
  const emblem = new Grid(29, 33).sprite(M.OSO, 1, 1, M.OSO_INK).outline('out');
  const ox = 2;
  s += emblem.svg(T, ox, ground - 32);
  const wings = [['..o.....', '.owo....', '.owwo.o.', 'owwwwowo', '.owwwwko', '..oooo..'], ['........', '......o.', '.ooooowo', 'owwwwwko', '.owwwo..', '..owo...'], ['........', '.....oo.', '.oooowko', 'owwwwwo.', '.oooooo.', '...o.o..'], ['........', '........', '.ooooooo', 'owwwwwko', '.ooooowo', '...o.o..']];
  const bird = new Strip(8, 6);
  wings.forEach((w, i) => bird.add(`p${i}`, new Grid(8, 6).sprite(w, 0, 0, { o: 'out', w: 'n6', k: 'out' })).add(`q${i}`, new Grid(8, 6).sprite(w, 0, 0, { o: 'out', w: 'n6', k: 'out' }, { flip: true })));
  const perch = { x: ox + 6, y: ground - 26 };
  const p = new Actor(sw + 8, 14, 'q0');
  const fly = (d) => (sec) => `${d}${Math.floor(sec * 9) % 2}`;
  p.hide(night + 2).seg(mobile ? 2.4 : 3.8, (q, sec) => ({ x: sw + 8 + (perch.x - sw - 8) * q, y: 14 + (perch.y - 14) * q ** 3 + 3 * Math.sin(q * 14), pose: fly('q')(sec) }));
  p.hold(4.6, (sec) => (sec % 1.5 > 1.2 ? 'q3' : 'q2')).seg(1.6, (q, sec) => ({ x: perch.x - 40 * q, y: perch.y - 40 * q, pose: fly('q')(sec) })).hide(0.1);
  s += p.bake(m, bird, T, { total: TOTAL, fps: 12, rest: { ...perch, pose: 'q2' } });

  // The builder ----------------------------------------------------------------
  const bx = sw - 20;
  const strip = new Strip(26, 27);
  strip.add('type', hero('idle', { face: 'glint' })).add('type2', hero('idle', { bob: 1 })).add('blink', hero('idle', { face: 'blink' })).add('idle', hero('idle'));
  strip.add('cheer', hero('cheer', { face: 'happy' })).add('cheer2', hero('cheer', { face: 'happy', bob: 0 }));
  const a = new Actor(bx, ground - 6, 'idle');
  const typing = (sec) => (sec % 2.8 > 2.66 ? 'blink' : Math.floor(sec * 5) % 2 ? 'type' : 'type2');
  a.hold(FIRST - 0.5, 'idle').hold(done - FIRST + 0.5, typing);
  a.hold(0.4, 'idle');
  for (let k = 0; k < 5; k++) a.hop(bx, ground - 6, { h: 3, dt: 0.36, up: 'cheer', down: 'cheer' }).hold(0.12, 'cheer');
  a.hold(wipe - a.t - 0.5, (sec) => (sec % 3 > 2.86 ? 'blink' : 'idle')).hold(0.5, typing).hold(TOTAL - wipe, (sec) => (sec % 1.9 > 1.76 ? 'blink' : 'idle'));
  s += a.bake(m, strip, T, { total: TOTAL, rest: { x: bx, y: ground - 6, pose: 'idle' } });
  const desk = new Grid(38, 18);
  desk.rect(6, 1, 26, 11, 'out').rect(7, 2, 24, 9, 'n4').rect(7, 2, 24, 1, 'n5').rect(17, 5, 4, 3, 'g6').rect(18, 4, 2, 5, 'g6');
  desk.rect(2, 11, 34, 7, 'out').rect(3, 12, 32, 1, 'n6').rect(3, 13, 32, 5, 'n3').rect(3, 13, 32, 1, 'n4').rect(9, 14, 1, 4, 'n2').rect(28, 14, 1, 4, 'n2');
  s += desk.svg(T, bx - 19, ground - 18);
  const hand = new Grid(4, 4).rect(0, 1, 4, 3, 'out').rect(1, 1, 2, 2, 'skin').rect(1, 0, 2, 1, 'out');
  [[-15, 0], [11, 1]].forEach(([dx, k]) => {
    const tap = m.sample(TOTAL, 10, (t, i) => (t > FIRST - 0.5 && t < done ? at(0, (i + k) % 2 ? -1 : 0) : 'transform:none'));
    s += `<g transform="translate(${bx + dx} ${ground - 10})"><g class="${tap}">${hand.svg(T)}</g></g>`;
  });

  // The night bus.
  const bus = new Grid(38, 15);
  bus.rect(1, 0, 36, 12, 'out').rect(0, 1, 38, 10, 'out').rect(1, 1, 36, 10, 'g5').rect(1, 1, 36, 1, 'g6').rect(1, 8, 36, 1, 'n7');
  for (let k = 0; k < 5; k++) bus.rect(3 + k * 6, 3, 5, 4, k % 2 ? 'g7' : 'n7');
  bus.rect(33, 3, 4, 5, 'g7').rect(33, 3, 1, 8, 'g4').rect(36, 9, 1, 2, 'n7').rect(1, 9, 1, 2, 'g4');
  for (const x of [6, 26]) bus.rect(x, 9, 6, 6, 'out').rect(x + 1, 10, 4, 4, 'n3').rect(x + 2, 11, 2, 2, 'n6');
  const from = -58 - (sw % 2), t1 = snap(night + 4.2), t2 = t1 + (sw - from) / 2 / FPS; // two pixels per beat
  const ride = m.keys(TOTAL, [[0, `transform:translateX(${from}px)`], [t1, `transform:translateX(${from}px)`], [t2, `transform:translateX(${sw}px)`], [t2 + 0.05, `transform:translateX(${from}px)`], [TOTAL, `transform:translateX(${from}px)`]], { linear: true });
  const bump = m.keys(0.6, [[0, 'transform:none'], [0.3, at(0, -1)]]);
  s += `<g transform="translate(0 ${ground - 5})"><g class="${ride}" style="transform:translateX(${mobile ? 76 : 172}px)"><g class="${bump}">${bus.svg(T)}</g>${T.night ? `<path fill="${T.g7}" opacity=".2" d="M38 8l16 3v3h-16z"/>` : ''}</g></g>`;

  // The scan that clears the board.
  const scan = m.keys(TOTAL, [[0, 'transform:translateX(-24px)'], [wipe, 'transform:translateX(-24px)'], [wipe + sweep * (1 + 24 / sw), `transform:translateX(${sw}px)`], [wipe + sweep * (1 + 24 / sw) + 0.05, 'transform:translateX(-24px)'], [TOTAL, 'transform:translateX(-24px)']], { linear: true });
  s += `<g class="${scan}" style="transform:translateX(-24px)"><path fill="${T.g6}" opacity=".12" d="M0 0h12v${ground}h-12z"/><path fill="${T.g6}" opacity=".25" d="M12 0h8v${ground}h-8z"/><path fill="${T.g7}" d="M20 0h2v${ground}h-2z"/></g>`;

  // Closing line ----------------------------------------------------------------
  const unit = mobile ? 3 : 4, tw = textWidth(FOOTER.text) * unit, y0 = 2 + sh * U, strip2 = mobile ? 45 : 56;
  const x0 = Math.round((pw - tw - 3 * unit) / 2), ty = y0 + Math.round((strip2 - 5 * unit) / 2);
  const H = y0 + strip2 + 2;
  let body = panel(T, 0, 0, pw, H, { fill: T.bg }) + view(2, 2, sw, sh, U, s);
  body += bricks(T, m, FOOTER.text, x0, ty, unit, { off: mobile ? 2 : 3, period: 9 });
  body += `<rect class="${m.keys(1, [[0, 'opacity:1'], [0.5, 'opacity:0']])}" x="${x0 + tw + 2 * unit}" y="${ty}" width="${2 * unit}" height="${5 * unit}" fill="${T.acc}"/>`;
  return doc({ w: W, h: H + 8, title: FOOTER.alt, css: String(m), body: body + border(T, 0, 0, pw, H) });
}
