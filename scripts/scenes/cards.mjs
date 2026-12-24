// Project cards: a small animated diorama of what each project does, a score
// plate and the same text as always.
import { PROJECTS } from '../content.mjs';
import { Motion } from '../engine/motion.mjs';
import { doc, measure, mono, px, pxWidth, sans, view } from '../engine/svg.mjs';
import { albertitos } from './projects/albertitos.mjs';
import { happytaxi } from './projects/happytaxi.mjs';
import { flights } from './projects/flights.mjs';
import { atalaya } from './projects/atalaya.mjs';
import { badDrivers } from './projects/bad-drivers.mjs';
import { pokemon } from './projects/pokemon.mjs';

/** Size of every diorama, in scene pixels. */
export const SW = 157, SH = 62;

const SCENES = {
  albertitos, happytaxi, 'flight-delays': flights, atalaya, 'bad-drivers': badDrivers, 'pokemon-spain': pokemon,
};

export function card(T, id) {
  const p = PROJECTS.find((q) => q.id === id);
  const m = new Motion();
  const W = 480, pw = W - 6, U = 3, pad = 24;
  const split = 2 + SH * U;

  let body = '';
  // Score plate, hanging from the diorama.
  const su = 5;
  const plate = Math.max(pxWidth(p.stat, su), p.statLabel.length * 6.7) + 26;
  const px0 = pw - 16 - plate, py = split - 30, ph = 62;
  let score = `<rect x="${px0 + 4}" y="${py + 4}" width="${plate}" height="${ph}" fill="${T.dim}"/><rect x="${px0 + 1}" y="${py + 1}" width="${plate - 2}" height="${ph - 2}" fill="${T.bg}" stroke="${T.acc}" stroke-width="2"/>`;
  score += counter(T, m, p.stat, px0 + plate / 2, py + 11, su);
  score += mono(p.statLabel, px0 + plate / 2, py + 51, 11, T.muted, { anchor: 'middle' });

  let y = split + 27;
  let text = mono(p.context, pad, y, 12, T.muted);
  y += 13;
  text += px(p.name, pad, y, 4, T.ink);
  y += 20 + 30;
  let size = 16;
  while (p.lines.some((l) => measure(l, size) > pw - 2 * pad)) size -= 0.25;
  p.lines.forEach((l, i) => (text += sans(l, pad, y + i * 22, size, T.ink2)));
  y += 22 + 19;
  // Stack as inventory tags.
  let tx = pad;
  for (const tag of p.stack.split(' · ')) {
    const w = tag.length * 7 + 12;
    text += `<rect x="${tx + 0.5}" y="${y + 0.5}" width="${w - 1}" height="21" fill="${T.bg}" stroke="${T.line}"/>` + mono(tag, tx + w / 2, y + 15, 11.5, T.acc, { anchor: 'middle' });
    tx += w + 5;
  }
  if (tx - 5 > pw - 12) throw new Error(`${id}: stack does not fit (${tx})`);
  y += 22 + 22;
  const H = y + 6 + 9; // some air before the next row

  body += `<rect x="6" y="6" width="${pw}" height="${y}" fill="${T.dim}"/><rect width="${pw}" height="${y}" fill="${T.bg2}"/>`;
  body += view(2, 2, SW, SH, U, SCENES[id](T, m));
  body += `<rect y="${split}" width="${pw}" height="2" fill="${T.line}"/>`;
  body += `<rect x="1" y="1" width="${pw - 2}" height="${y - 2}" fill="none" stroke="${T.line}" stroke-width="2"/>`;
  body += text + score;
  return doc({ w: W, h: H, title: p.alt, css: String(m), body });
}

/** The number spins like a slot reel once and stops at the real figure. */
function counter(T, m, stat, cx, y, unit) {
  const w = pxWidth(stat, 1);
  let x = 0, s = '';
  [...stat].forEach((ch, i) => {
    const cw = pxWidth(ch, 1);
    if (/\d/.test(ch)) {
      const spins = 9 + i * 3;
      const reel = [...Array(spins).keys()].map((k) => String((Number(ch) + spins - k) % 10));
      const cls = m.keys(0.5 + spins * 0.05, [...reel.keys()].map((k) => [k * 0.05, `transform:translateY(${(spins - k) * 7}px)`]).concat([[spins * 0.05, 'transform:none']]), { once: true, delay: 0.4 });
      s += `<svg x="${x}" y="0" width="${cw}" height="5" viewBox="0 0 ${cw} 5"><g class="${cls}">${px(ch, 0, 0, 1, T.acc)}${reel.map((d, k) => px(d, 0, -(spins - k) * 7, 1, T.acc)).join('')}</g></svg>`;
    } else s += px(ch, x, 0, 1, T.acc);
    x += cw + 1;
  });
  return `<g transform="translate(${cx - (w * unit) / 2} ${y}) scale(${unit})">${s}</g>`;
}
