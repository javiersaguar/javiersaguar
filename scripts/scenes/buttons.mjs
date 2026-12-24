// Contact and live demo buttons: arcade keys that press themselves in turn.
import { BUTTONS, DEMOS } from '../content.mjs';
import { Grid } from '../engine/grid.mjs';
import { Motion, at } from '../engine/motion.mjs';
import { Strip } from '../engine/actor.mjs';
import { doc, mono, px, pxCenter, view } from '../engine/svg.mjs';

const IN = [
  '.gggggggggggg.', 'gggggggggggggg', 'gg..gggggggggg', 'gg..gggggggggg', 'gggggggggggggg', 'gg..gg.....ggg', 'gg..gg......gg',
  'gg..gg..gg..gg', 'gg..gg..gg..gg', 'gg..gg..gg..gg', 'gg..gg..gg..gg', 'gg..gg..gg..gg', 'gggggggggggggg', '.gggggggggggg.',
];
const POINTER = ['o......', 'oo.....', 'owo....', 'owwo...', 'owwwo..', 'owwwwo.', 'owwooo.', 'owo....', 'oo.....'];

/** Same sprite seen while it turns: squeezed to w columns. */
function squeeze(rows, w) {
  return rows.map((r) => [...Array(w).keys()].map((i) => r[Math.floor(((i + 0.5) / w) * r.length)]).join(''));
}

const ICON = {
  // The logo spins like a coin and a notification pops up.
  linkedin(T, m) {
    const S = new Strip(20, 18);
    const face = (w) => {
      const g = new Grid(20, 18), x = 2 + Math.floor((14 - w) / 2);
      return w > 5 ? g.sprite(squeeze(IN, w), x, 3, { g: 'g6' }) : g.rect(x, 3, w, 14, w > 2 ? 'g5' : 'g6');
    };
    [14, 10, 5, 2].forEach((w, i) => S.add(`f${i}`, face(w)));
    const seq = [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0];
    const spin = m.keys(7, [[0, `transform:translateX(${S.x('f0')}px)`], ...seq.map((f, i) => [2.4 + i * 0.07, `transform:translateX(${S.x(`f${f}`)}px)`])]);
    const badge = new Grid(7, 7).sprite(['.ooooo.', 'onnnnno', 'onnonno', 'onoonno', 'onnonno', 'onnnnno', '.ooooo.'], 0, 0, { o: 'bg2', n: 'n7' });
    const pop = m.keys(7, [[0, 'transform:none;opacity:1'], [2.3, 'transform:none;opacity:0'], [3.5, `${at(0, -3)};opacity:1`], [3.58, `${at(0, 1)};opacity:1`], [3.66, 'transform:none;opacity:1']]);
    return S.svg(T, spin, 'f0') + `<g class="${pop}">${badge.svg(T, 13, 0)}</g>`;
  },
  // A letter goes out and the next one is ready.
  email(T, m) {
    const env = (open) => {
      const g = new Grid(18, 18);
      if (open) g.poly([[1, 8], [9, 1], [17, 8]], 'g4').line(1, 7, 8, 1, 'g6').line(16, 7, 9, 1, 'g6').rect(1, 7, 16, 10, 'bg2');
      return g;
    };
    const front = new Grid(18, 18).frame(1, 6, 16, 11, 'g6');
    const flap = new Grid(18, 18).rect(2, 7, 14, 1, 'bg2').line(2, 7, 8, 12, 'g6').line(15, 7, 9, 12, 'g6');
    const pocket = new Grid(18, 18).rect(2, 10, 14, 6, 'bg2').line(2, 15, 7, 11, 'g6').line(15, 15, 10, 11, 'g6').rect(2, 9, 3, 2, 'bg2').rect(13, 9, 3, 2, 'bg2');
    const sheet = new Grid(12, 11).rect(0, 0, 12, 11, 'n7').rect(2, 2, 8, 1, 'g5').rect(2, 4, 6, 1, 'n5').rect(2, 6, 7, 1, 'n5');
    const o = [2.7, 4.7];
    const rise = m.sample(7, 20, (t) => {
      const u = t - o[0];
      if (u < 0.15 || u > 1.6) return `${at(0, 0)};opacity:0`;
      if (u < 0.55) return `${at(0, Math.round(-8 * ((u - 0.15) / 0.4)))};opacity:1`;
      if (u < 0.9) return `${at(0, -8)};opacity:1`;
      return `${at(Math.round(90 * (u - 0.9) ** 2), Math.round(-8 - 34 * (u - 0.9)))};opacity:1`;
    });
    let s = `<g class="${m.windows(7, [o])}" opacity="0">${env(true).svg(T)}</g>`;
    s += `<g class="${rise}" opacity="0">${sheet.svg(T, 3, 7)}</g>`;
    s += front.svg(T) + `<g class="${m.windows(7, [o])}" opacity="0">${pocket.svg(T)}${front.svg(T)}</g>`;
    s += `<g class="${m.windows(7, [[0, o[0]], [o[1], 7]])}">${new Grid(18, 18).rect(2, 7, 14, 9, 'bg2').svg(T)}${flap.svg(T)}</g>`;
    return s;
  },
  // Somebody opens the first project of the page.
  portfolio(T, m) {
    const win = new Grid(18, 18).rect(1, 2, 16, 14, 'g6').rect(2, 6, 14, 9, 'bg2').set(3, 4, 'bg2').set(5, 4, 'bg2').set(7, 4, 'bg2').rect(10, 3, 6, 2, 'g4');
    const home = new Grid(18, 18).rect(4, 8, 6, 1, 'g6').rect(4, 10, 10, 1, 'g4').rect(4, 12, 8, 1, 'g4');
    const grid = new Grid(18, 18);
    for (const [x, y] of [[4, 8], [8, 8], [12, 8], [4, 12], [8, 12], [12, 12]]) grid.rect(x, y, 3, 2, 'g4');
    const hot = new Grid(18, 18).rect(3, 7, 5, 4, 'g6');
    const click = 4.1;
    let s = win.svg(T);
    s += `<g class="${m.windows(7, [[0, 3], [6.4, 7]])}">${home.svg(T)}</g><g class="${m.windows(7, [[3, 6.4]])}" opacity="0">${grid.svg(T)}</g><g class="${m.windows(7, [[click, 6.4]])}" opacity="0">${hot.svg(T)}</g>`;
    const move = m.sample(7, 20, (t) => {
      const p = Math.max(0, Math.min(1, (t - 3.1) / 0.7)), q = Math.max(0, Math.min(1, (t - 5.4) / 0.7));
      const tap = t >= click && t < click + 0.12 ? 1 : 0;
      return at(Math.round(13 - 7 * p + 7 * q) + tap, Math.round(12 - 3 * p + 3 * q) + tap);
    });
    return s + `<g class="${move}" style="${at(13, 12)}">${new Grid(7, 9).sprite(POINTER, 0, 0, { o: 'bg2', w: 'n7' }).svg(T)}</g>`;
  },
};

/** The face goes down into its shadow, comes back and a glint runs over it. */
function key(T, m, { w, h, i, cycle, body, title, gap = 0 }) {
  const sh = 6, pw = w - sh, ph = h - sh, t0 = 0.5 + i * 0.24;
  const press = m.keys(cycle, [[0, 'transform:none'], [t0, at(3, 3)], [t0 + 0.05, at(5, 5)], [t0 + 0.17, at(2, 2)], [t0 + 0.22, 'transform:none']]);
  const glow = m.windows(cycle, [[t0 + 0.05, t0 + 0.4]]);
  const glint = m.keys(cycle, [[0, 'transform:translateX(-60px)'], [t0 + 0.2, 'transform:translateX(-60px)'], [t0 + 0.95, `transform:translateX(${pw + 60}px)`], [cycle, `transform:translateX(${pw + 60}px)`]], { linear: true });
  const face =
    `<rect x="1.5" y="1.5" width="${pw - 3}" height="${ph - 3}" fill="${T.bg2}" stroke="${T.acc}" stroke-width="3"/>` +
    body +
    `<svg width="${pw}" height="${ph}" viewBox="0 0 ${pw} ${ph}"><g class="${glint}" style="transform:translateX(-60px)"><path fill="${T.hi}" opacity=".22" d="M14 0h20L16 ${ph}h-20zM42 0h7L31 ${ph}h-7z"/></g></svg>` +
    `<rect class="${glow}" opacity="0" x="1.5" y="1.5" width="${pw - 3}" height="${ph - 3}" fill="none" stroke="${T.hi}" stroke-width="3"/>`;
  const all = `<rect x="${sh}" y="${sh}" width="${pw}" height="${ph}" fill="${T.dim}"/><g class="${press}">${face}</g>`;
  return doc({ w, h: h + gap, title, css: String(m), body: all });
}

export function button(T, id, { mobile = false } = {}) {
  const i = BUTTONS.findIndex((b) => b.id === id), b = BUTTONS[i], m = new Motion();
  const w = mobile ? 480 : 288, h = 66, u = 4;
  const body = view(mobile ? 22 : 14, 3, 20, 18, 3, ICON[id](T, m)) + pxCenter(b.label, mobile ? 262 : 179, 20, u, T.ink);
  return key(T, m, { w, h, i, cycle: 7, body, title: b.alt, gap: mobile ? 8 : 0 });
}

export function demo(T, id, { mobile = false } = {}) {
  const i = DEMOS.findIndex((b) => b.id === id), b = DEMOS[i], m = new Motion();
  const w = mobile ? 480 : 288, h = 66;
  // Play symbol on a small screen that receives the signal.
  const tv = new Grid(18, 16).rect(0, 0, 18, 14, 'g6').rect(1, 1, 16, 12, 'scr').rect(5, 14, 8, 1, 'g6').rect(3, 15, 12, 1, 'g6');
  const tri = (k) => new Grid(18, 16).sprite(['aa.....', 'aaaa...', 'aaaaaa.', 'aaaaaaa', 'aaaaaa.', 'aaaa...', 'aa.....'], 6, 3, { a: k });
  const scan = m.slide(-3, 12, 1.4, { axis: 'Y' });
  let icon = tv.svg(T) + `<g class="${m.keys(1.4, [[0, 'opacity:1'], [0.95, 'opacity:.35']])}">${tri('g6').svg(T)}</g>`;
  icon += `<svg x="1" y="1" width="16" height="12" viewBox="0 0 16 12"><g class="${scan}" style="transform:translateY(-3px)"><path fill="${T.g7}" opacity=".3" d="M0 0h16v2h-16z"/></g></svg>`;
  const x = mobile ? 100 : 80;
  let body = view(mobile ? 24 : 14, 6, 18, 16, 3, icon);
  body += `<circle class="${m.keys(1.4, [[0, 'opacity:1'], [0.95, 'opacity:.2']])}" cx="${x + 5}" cy="16.5" r="4" fill="${T.acc}"/>`;
  body += mono('LIVE DEMO', x + 15, 21, 12.5, T.muted, { extra: ' letter-spacing="1"' }) + px(b.label, x, 33, 3.25, T.ink);
  return key(T, m, { w, h, i, cycle: 6, body, title: b.alt, gap: mobile ? 8 : 0 });
}
