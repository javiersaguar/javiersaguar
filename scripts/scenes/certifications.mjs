// Certifications: the trophy room. A medal turns under the lights, with the
// issuer's logo on the front and a check on the back.

import { readFileSync } from 'node:fs';
import { CERTS } from '../content.mjs';
import { Grid } from '../engine/grid.mjs';
import { Motion, at, later } from '../engine/motion.mjs';
import { Strip } from '../engine/actor.mjs';
import { border, doc, measure, panel, px, pxWidth, sans, view } from '../engine/svg.mjs';

const ICONS = JSON.parse(readFileSync(new URL('../icons.json', import.meta.url), 'utf8')).icons;
const U = 3, SW = 60, SH = 74;

export function certificate(T, id) {
  const i = CERTS.findIndex((c) => c.id === id), c = CERTS[i], m = new Motion();
  const W = 480, sh = 6, pw = W - sh, ph = SH * U + 4, cx = 30, cy = 30;

  // Alcove, rays and spotlight.
  let s = new Grid(SW, SH).rect(0, 0, SW, SH, 'g0').svg(T);
  const rays = [];
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4, b = a + Math.PI / 9;
    rays.push(`M0 0L${(70 * Math.cos(a)).toFixed(1)} ${(70 * Math.sin(a)).toFixed(1)}L${(70 * Math.cos(b)).toFixed(1)} ${(70 * Math.sin(b)).toFixed(1)}z`);
  }
  s += `<g transform="translate(${cx} ${cy})"><g class="${m.keys(16, [[0, 'transform:rotate(0deg)'], [16, 'transform:rotate(360deg)']], { linear: true, every: 2 })}"><path fill="${T.g2}" d="${rays.join('')}"/></g></g>`;
  s += `<path fill="${T.g7}" opacity=".06" d="M22 0h16l18 ${SH}h-52z"/>`;

  // Pedestal.
  const ped = new Grid(SW, SH);
  ped.rect(15, 57, 30, 3, 'n5').rect(15, 57, 30, 1, 'n6').rect(17, 60, 26, 9, 'n3').rect(17, 60, 4, 9, 'n4').rect(38, 60, 5, 9, 'n2').rect(24, 62, 12, 5, 'g6').rect(25, 63, 10, 3, 'g3');
  ped.rect(12, 69, 36, 3, 'n4').rect(12, 69, 36, 1, 'n5').rect(8, 72, 44, 2, 'n2').rect(8, 72, 44, 1, 'n3');
  s += ped.svg(T);
  const shade = [9, 8, 6, 3, 2, 3, 6, 8];

  // Sixteen steps of a turn. The disc has thickness, so the edge shows.
  const N = 16, R = 16, S = new Strip(40, 40);
  for (let f = 0; f < N; f++) {
    const a = (f / N) * 2 * Math.PI, w = Math.abs(Math.cos(a)), rx = Math.max(0.6, R * w), d = Math.round(3 * Math.sin(a)) || 0;
    const g = new Grid(40, 40);
    const dir = Math.sign(d) || 1;
    for (let k = Math.abs(d); k >= 1; k--) g.ellipse(20 - dir * k * 0.5 - 0.5, 19.5, rx + 1, R + 1, 'out').ellipse(20 - dir * k * 0.5 - 0.5, 19.5, rx, R, k % 2 ? 'g4' : 'g5');
    const x = 19.5 + d * 0.5;
    g.ellipse(x, 19.5, rx + 1, R + 1, 'out').ellipse(x, 19.5, rx, R, 'g6');
    if (rx > 3) {
      g.ellipse(x, 19.5, rx * 0.84, R - 2.4, 'g4').ellipse(x, 19.5, rx * 0.76, R - 3.6, Math.cos(a) > 0 ? 'scr' : 'g3');
      // Notches on the rim turn with it.
      for (let k = 0; k < 16; k++) { const b = (k * Math.PI) / 8; g.set(x + rx * 0.93 * Math.cos(b), 19.5 + (R - 1) * Math.sin(b), 'g7'); }
      if (Math.cos(a) < 0) {
        const q = (px0, py0) => [x + (px0 - 0.4) * w * 1.9, 19.5 + (py0 + 0.4) * 1.9];
        g.poly([q(-4, -0.5), q(-2.4, -2), q(-0.6, -0.4), q(3.2, -4), q(4.8, -2.4), q(-0.6, 3)], 'g7');
      }
    } else g.rect(x - 0.5, 19.5 - R + 1, 2, 2 * R - 2, 'g7');
    S.add(`f${f}`, g);
  }
  const turn = 6.4, spin = [];
  // It lingers on the front, then goes round quickly.
  const pace = [2.2, 0.16, 0.13, 0.11, 0.1, 0.11, 0.13, 0.16, 1.1, 0.16, 0.13, 0.11, 0.1, 0.11, 0.13, 0.16];
  const sum = pace.reduce((p, q) => p + q, 0);
  let t = 0;
  pace.forEach((p, f) => { spin.push([t * (turn / sum), f]); t += p; });
  const o = { delay: -i * 1.7 };
  const bob = m.keys(3.2, [[0, at(0, 0)], [0.8, at(0, -1)], [1.6, at(0, 0)], [2.4, at(0, 1)]], o);
  s += `<g class="${m.keys(3.2, [[0, 'opacity:.5'], [0.8, 'opacity:.35'], [1.6, 'opacity:.5'], [2.4, 'opacity:.65']], o)}"><path fill="${T.out}" d="M20 56h20v1h-20z"/></g>`;
  // Neck ribbon.
  const rib = new Grid(SW, SH);
  for (let y = 0; y < 17; y++) {
    const q = y / 16, a = 14 + 11 * q, b = 46 - 11 * q;
    rib.rect(Math.round(a) - 3, y, 7, 1, 'g5').rect(Math.round(a) - 1, y, 3, 1, 'n7').rect(Math.round(b) - 3, y, 7, 1, 'g4').rect(Math.round(b) - 1, y, 3, 1, 'n6');
  }
  rib.rect(26, 12, 8, 3, 'n5').rect(27, 13, 6, 1, 'n7');
  let medal = rib.svg(T);
  medal += `<g transform="translate(${cx - 20} ${cy - 18})">${S.svg(T, m.keys(turn, spin.map(([q, f]) => [q, `transform:translateX(${S.x(`f${f}`)}px)`]), o), 'f0')}</g>`;
  // The logo narrows with the disc and hides while the back shows.
  const logo = m.keys(turn, spin.map(([q, f]) => { const k = Math.cos((f / N) * 2 * Math.PI); return [q, k > 0.3 ? `transform:translateX(${Math.round(3 * Math.sin((f / N) * 2 * Math.PI)) * 0.5}px) scaleX(${k.toFixed(3)});opacity:1` : 'transform:none;opacity:0']; }), o);
  const ls = 15;
  medal += `<g transform="translate(${cx} ${cy + 2})" shape-rendering="auto"><g class="${logo}"><path transform="translate(${-ls / 2} ${-ls / 2}) scale(${ls / 24})" fill="${T.ink}" d="${ICONS[c.icon].path}"/></g></g>`;
  // Glint across the front.
  const gl = m.sample(turn, 20, (q) => { const p = (q - 0.9) / 0.5; return `transform:translateX(${p < 0 || p > 1 ? -30 : Math.round(-22 + 44 * p)}px)`; }, o);
  medal += `<svg x="${cx - 12}" y="${cy - 11}" width="24" height="26" viewBox="0 0 24 26"><g class="${gl}" style="transform:translateX(-30px)"><path fill="${T.n7}" opacity=".45" d="M10 0h5l-8 26h-5zM17 0h2l-8 26h-2z"/></g></svg>`;
  s += `<g class="${bob}">${medal}</g>`;

  // Sparkles in turn.
  const star = new Grid(7, 7).rect(3, 0, 1, 7, 'g7').rect(0, 3, 7, 1, 'g7').rect(2, 2, 3, 3, 'n7');
  const twinkle = m.keys(3.6, [[0, 'opacity:0;transform:scale(.4)'], [0.1, 'opacity:1;transform:scale(.7)'], [0.2, 'opacity:1;transform:none'], [0.45, 'opacity:1;transform:scale(.7)'], [0.55, 'opacity:0;transform:scale(.4)']]);
  [[8, 18, 0], [53, 26, 0.9], [11, 47, 1.8], [50, 50, 2.7]].forEach(([x, y, d], k) => (s += `<g transform="translate(${x} ${y})"><g class="${twinkle}" style="${later(-d - i)}"${k % 2 ? ' opacity="0"' : ''}>${star.svg(T, -3, -3)}</g></g>`));

  // Card.
  let body = panel(T, 0, 0, pw, ph, { sh, fill: T.bg }) + view(2, 2, SW, SH, U, s);
  body += `<rect x="${2 + SW * U}" y="0" width="2" height="${ph}" fill="${T.line}"/>`;
  const x = SW * U + 28, room = pw - x - 12;
  let u = 4;
  while (pxWidth(c.issuer, u) > room) u -= 0.25;
  body += px(c.issuer, x, 58, u, T.acc);
  let y = 58 + 5 * u + 38;
  for (const l of c.lines) {
    let fs = 24;
    while (measure(l, fs, true) > room) fs -= 0.5;
    body += sans(l, x, y, fs, T.ink, { bold: true });
    y += 32;
  }
  // Three stars that light up one after another.
  for (let k = 0; k < 3; k++) {
    const st = (key) => new Grid(9, 9).poly([[4.5, 0], [6, 3], [9, 3.4], [6.8, 5.6], [7.4, 9], [4.5, 7.2], [1.6, 9], [2.2, 5.6], [0, 3.4], [3, 3]], key);
    body += view(x + k * 34, y - 8, 9, 9, 3, st('n2').svg(T) + `<g class="${m.windows(turn, [[0.5 + k * 0.25, turn - 0.3]], o)}">${st('g6').svg(T)}</g>`);
  }
  return doc({ w: W, h: ph + sh + 9, title: c.alt, css: String(m), body: body + border(T, 0, 0, pw, ph) });
}
