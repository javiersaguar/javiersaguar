// Side quests: an arcade hall. Four machines share one wall and one floor, so
// that the images join when they sit next to each other.
import { QUESTS } from '../content.mjs';
import { Grid } from '../engine/grid.mjs';
import { Motion, at, rand } from '../engine/motion.mjs';
import { Strip } from '../engine/actor.mjs';
import { textWidth } from '../engine/font.mjs';
import { doc, measure, mono, pxCenter, sans, wrap } from '../engine/svg.mjs';

const U = 3, W = 80, H = 148; // scene pixels
const SW = 58, SH = 44; // the tube

const show = (m, total, spans, body, off = true) => `<g class="${m.windows(total, spans)}"${off ? ' opacity="0"' : ''}>${body}</g>`;

/** Poker: chips fly to the pot and the counter follows them. */
function poker(T, m) {
  const total = 9;
  const bg = new Grid(SW, SH).rect(0, 0, SW, SH, 'scr').ellipse(29, 25, 30, 17, 'g4').ellipse(29, 25, 28, 15, 'g2');
  let s = bg.svg(T);
  const suits = [['.#.', '###', '.#.'], ['#.#', '###', '.#.'], ['.#.', '###', '#.#'], ['.#.', '###', '.#.'], ['#.#', '###', '.#.'], ['.#.', '###', '#.#'], ['#.#', '###', '.#.']];
  const cardOf = (i) => new Grid(8, 10).rect(0, 0, 8, 10, 'out').rect(1, 1, 6, 8, 'paper').sprite(suits[i], 3, 4, { '#': i % 2 ? 'shirt2' : 'pen' }).set(2, 2, i % 2 ? 'shirt2' : 'pen');
  const back = new Grid(8, 10).rect(0, 0, 8, 10, 'out').rect(1, 1, 6, 8, 'g6').rect(2, 2, 4, 6, 'g4').rect(3, 4, 2, 2, 'g6');
  const S = new Strip(8, 10).add('back', back).add('side', new Grid(8, 10).rect(3, 0, 2, 10, 'paper2'));
  for (let i = 0; i < 7; i++) S.add(`c${i}`, cardOf(i));
  const turn = [2.2, 2.35, 2.5, 3.9, 5];
  turn.forEach((t0, i) => {
    const pos = m.sample(total, 20, (t) => {
      const p = Math.max(0, Math.min(1, (t - 0.9 - i * 0.12) / 0.22));
      return at(0, Math.round(-26 * (1 - p))) + `;opacity:${t < 8.7 ? 1 : 0}`;
    });
    const face = m.keys(total, [[0, `transform:translateX(${S.x('back')}px)`], [t0, `transform:translateX(${S.x('side')}px)`], [t0 + 0.08, `transform:translateX(${S.x(`c${i}`)}px)`]]);
    s += `<g transform="translate(${7 + i * 9} 14)"><g class="${pos}">${S.svg(T, face, `c${i}`)}</g></g>`;
  });
  [0, 1].forEach((i) => {
    const pos = m.sample(total, 20, (t) => {
      const p = Math.max(0, Math.min(1, (t - 0.4 - i * 0.15) / 0.25));
      return at(0, Math.round(16 * (1 - p)));
    });
    s += `<g transform="translate(${21 + i * 8} ${35 - i})"><g class="${pos}">${cardOf(5 + i).svg(T)}</g></g>`;
  });
  // Stacks and flying chips.
  const chip = (k) => new Grid(7, 4).rect(1, 0, 5, 4, 'out').rect(0, 1, 7, 2, 'out').rect(1, 1, 5, 2, k).set(1, 1, 'n7').set(3, 2, 'n7').set(5, 1, 'n7');
  const pile = new Grid(SW, SH);
  for (let i = 0; i < 5; i++) pile.blit(chip(i % 2 ? 'g5' : 'g6'), 3, 38 - i * 2);
  for (let i = 0; i < 4; i++) pile.blit(chip(i % 2 ? 'n4' : 'n5'), 47, 38 - i * 2);
  s += pile.svg(T);
  const bets = [[1.5, 0], [1.7, 1], [3, 0], [3.2, 1], [3.35, 0], [5.6, 0], [5.7, 1], [5.8, 0], [5.9, 1]];
  bets.forEach(([t0, side], i) => {
    const x0 = side ? 47 : 3, x1 = 25 + ((i * 5) % 9) - 4, y1 = 27 - (i % 3);
    const cls = m.sample(total, 20, (t) => {
      const p = (t - t0) / 0.32;
      if (p < 0 || t > 8.2) return `${at(x0, 32)};opacity:0`;
      if (t > 7.4) return `${at(Math.round(x1 + (3 - x1) * Math.min(1, (t - 7.4) / 0.4)), Math.round(y1 + (30 - y1) * Math.min(1, (t - 7.4) / 0.4)))};opacity:1`;
      const q = Math.min(1, p);
      return `${at(Math.round(x0 + (x1 - x0) * q), Math.round(32 + (y1 - 32) * q - 20 * q * (1 - q)))};opacity:1`;
    });
    s += `<g class="${cls}" style="${at(x1, y1)}">${chip(side ? 'n5' : i % 2 ? 'g5' : 'g6').svg(T)}</g>`;
  });
  // The counter everybody looks at.
  s += new Grid(SW, SH).rect(12, 1, 34, 9, 'out').rect(13, 2, 32, 7, 'scr').svg(T);
  [['0', 0], ['50', 1.8], ['100', 2], ['250', 3.3], ['400', 3.6], ['900', 5.9], ['1800', 6.1], ['3600', 6.25]].forEach(([v, t0], i, all) => {
    const end = i + 1 < all.length ? all[i + 1][1] : total;
    s += show(m, total, [[t0, end]], new Grid(SW, SH).textCenter(v, 29, 3, 'g6').svg(T), i !== all.length - 1);
  });
  const blink = [6.5, 6.8, 7.1].map((a) => [a, a + 0.18]);
  s += show(m, total, blink, new Grid(SW, SH).rect(12, 1, 34, 9, 'g6').textCenter('ALL IN!', 29, 3, 'scr').svg(T));
  return s;
}

/** Wavelength: the needle guesses, the cover opens, four points. */
function wavelength(T, m) {
  const total = 8, cx = 28.5, cy = 38, R = 26;
  const target = -52; // degrees from vertical
  const dial = new Grid(SW, SH);
  const each = (fn) => {
    for (let y = 0; y <= cy; y++) for (let x = 0; x < SW; x++) {
      const dx = x - cx, dy = cy - y, r = Math.hypot(dx, dy);
      if (r <= R + 0.4 && dy >= 0) fn(x, y, r, (Math.atan2(dx, dy) * 180) / Math.PI);
    }
  };
  const rounds = [[target, -49, '4'], [34, 21, '2']];
  const half = total / 2;
  let s = new Grid(SW, SH).rect(0, 0, SW, SH, 'scr').svg(T);
  const rim = new Grid(SW, SH);
  each((x, y, r) => rim.set(x, y, r > R - 1.6 ? 'n5' : 'paper'));
  s += rim.svg(T);
  rounds.forEach(([aim], k) => {
    const g = new Grid(SW, SH);
    each((x, y, r, a) => {
      const d = Math.abs(a - aim);
      if (r < R - 2 && r > 5) { if (d < 5) g.set(x, y, 'g7'); else if (d < 15) g.set(x, y, 'g6'); else if (d < 25) g.set(x, y, 'g4'); }
    });
    s += show(m, total, [[k * half, (k + 1) * half]], g.svg(T), k > 0);
  });
  // The cover, in ten steps.
  const n = 10;
  for (let i = 0; i < n; i++) {
    const g = new Grid(SW, SH), a0 = -92 + (i * 184) / n, a1 = a0 + 184 / n + 0.01;
    each((x, y, r, a) => { if (r < R - 1.6 && a >= a0 && a < a1) g.set(x, y, (x + y) % 4 ? 'g3' : 'g4'); });
    const spans = [];
    rounds.forEach((_, k) => {
      const open = k * half + 2 + i * 0.04, shut = k * half + 3.55 + (n - i) * 0.03;
      spans.push([k * half, open], [shut, (k + 1) * half]);
    });
    s += show(m, total, [[0, spans[0][1]], [spans[1][0], spans[2][1]], [spans[3][0], total]], g.svg(T));
  }
  // The needle hesitates before it commits.
  const steps = [];
  const angle = (t) => {
    const k = Math.floor(t / half) % 2, u = t % half, [, guess] = rounds[k], from = rounds[1 - k][1];
    if (u < 0.3) return from;
    if (u < 1.7) { const p = (u - 0.3) / 1.4; return from + (guess - from) * (1 - (1 - p) ** 2) + 26 * Math.sin(p * 9) * (1 - p); }
    return guess;
  };
  const seen = new Map();
  for (let i = 0; i < total * 12; i++) {
    const a = Math.round(angle(i / 12) / 6) * 6, t = i / 12;
    if (!seen.has(a)) seen.set(a, []);
    const list = seen.get(a), last = list[list.length - 1];
    if (last && Math.abs(last[1] - t) < 1e-6) last[1] = t + 1 / 12; else list.push([t, t + 1 / 12]);
  }
  for (const [a, spans] of seen) {
    const g = new Grid(SW, SH), rad = (a * Math.PI) / 180;
    g.line(cx, cy, cx + 21 * Math.sin(rad), cy - 21 * Math.cos(rad), 'out').line(cx + 1, cy, cx + 1 + 21 * Math.sin(rad), cy - 21 * Math.cos(rad), 'out');
    steps.push(show(m, total, spans, g.svg(T), a !== -48));
  }
  s += steps.join('');
  s += new Grid(SW, SH).disc(28.5, 38, 5, 'out').disc(28.5, 38, 3.4, 'g6').rect(0, 39, SW, 5, 'n3').rect(0, 39, SW, 1, 'n5').svg(T);
  rounds.forEach(([, , pts], k) => {
    const g = new Grid(SW, SH).rect(21, 13, 17, 15, 'out').rect(22, 14, 15, 13, 'paper').text(pts, 25.5, 15.5, 'out', 2);
    s += show(m, total, [[k * half + 2.5, k * half + 3.5]], g.svg(T));
  });
  return s;
}

/** Tabu: say it without the crossed out words, before the bar runs out. */
function tabu(T, m) {
  const total = 9, each = 3;
  let s = new Grid(SW, SH).rect(0, 0, SW, SH, 'scr').svg(T);
  const bgLines = new Grid(SW, SH);
  for (let i = -SH; i < SW; i += 8) bgLines.line(i, SH, i + SH, 0, 'g1');
  s += bgLines.svg(T);
  const deck = new Grid(SW, SH);
  for (let i = 2; i >= 0; i--) deck.rect(16 + i, 5 + i, 28, 32, 'out').rect(17 + i, 6 + i, 26, 30, i ? 'n5' : 'paper');
  s += deck.svg(T);
  const words = [[17, [15, 11, 18, 13]], [12, [10, 17, 14, 16]], [20, [13, 16, 9, 18]]];
  const card = (i) => {
    const g = new Grid(30, 34).rect(0, 0, 30, 34, 'out').rect(1, 1, 28, 32, 'paper').rect(1, 1, 28, 9, 'shirt2');
    g.rect(15 - Math.floor(words[i][0] / 2), 4, words[i][0], 3, 'paper');
    words[i][1].forEach((w, k) => g.rect(15 - Math.floor(w / 2), 13 + k * 5, w, 2, 'pen'));
    return g;
  };
  const good = [true, false, true];
  for (let i = 2; i >= 0; i--) {
    const t0 = i * each;
    const cls = m.sample(total, 24, (t) => {
      const u = t - t0 - 2.5;
      if (t < t0 && i) return 'transform:none;opacity:0';
      if (u < 0) return 'transform:none;opacity:1';
      const p = u / 0.4;
      return p > 1 ? 'transform:none;opacity:0' : `${at(Math.round((good[i] ? 60 : -60) * p * p), Math.round(4 * p))};opacity:1`;
    });
    let c = card(i).svg(T);
    words[i][1].forEach((w, k) => {
      const x = 15 - Math.floor(w / 2) - 2;
      c += show(m, total, [[t0 + 0.5 + k * 0.3, t0 + each]], `<path fill="${T.shirt2}" d="M${x} ${13 + k * 5}h${w + 4}v1h-${w + 4}z"/>`, i > 0);
    });
    s += `<g transform="translate(15 4)"><g class="${cls}"${i ? ' opacity="0"' : ''}>${c}</g></g>`;
    const mark = new Grid(19, 17);
    if (good[i]) mark.poly([[1, 8], [5, 4], [8, 8], [15, 1], [19, 5], [8, 16]], 'g6');
    else mark.poly([[1, 4], [4, 1], [9, 6], [14, 1], [17, 4], [12, 9], [17, 14], [14, 17], [9, 12], [4, 17], [1, 14], [6, 9]], 'n7');
    mark.outline('out', true);
    s += show(m, total, [[t0 + 2.05, t0 + 2.55]], mark.svg(T, 20, 12));
  }
  // Clock and score.
  const bar = m.keys(each, [[0, 'transform:none'], [2.4, 'transform:translateX(-48px)'], [2.5, 'transform:none'], [each, 'transform:none']], { linear: true });
  s += `<path fill="${T.n2}" d="M3 40h52v3h-52z"/><svg x="3" y="40" width="52" height="3" viewBox="0 0 52 3"><g class="${bar}" style="transform:translateX(-14px)"><path fill="${T.g6}" d="M0 0h52v3h-52z"/></g></svg>`;
  [['0', 0, 2.1], ['1', 2.1, 8.1], ['2', 8.1, total]].forEach(([v, a, b], i) => (s += show(m, total, [[a, b]], new Grid(SW, SH).text(v, 4, 4, 'g6', 2).svg(T), i !== 1)));
  return s;
}

const HORSE = [
  ['............oo...', '...........obbo..', '...tt.....obbbbo.', '..tttt...obbobbbo', 'oo.tt.oooobbo.oo.', 'bboobbbbbbbbo....', 'bobbbbbbbbbbo....', 'o.obbbbbbbbbo....', '..obbo...obbbo...', '.obbo.....oobbo..', '.oo.........ooo..'],
  ['............oo...', '...........obbo..', '...tt.....obbbbo.', '..tttt...obbobbbo', '.o.tt.oooobbo.oo.', 'oboobbbbbbbbo....', 'bobbbbbbbbbbo....', 'bo.obbbbbbbo.....', '...oobbobbo......', '....obbobo.......', '.....oooo........'],
];

/** Bet366: three horses, one finish line and points, never money. */
function bet366(T, m) {
  const total = 8;
  const bg = new Grid(SW, SH).rect(0, 0, SW, SH, 'g1').rect(0, 0, SW, 8, 'scr').rect(0, 8, SW, 1, 'n4');
  for (const y of [19, 30, 41]) bg.rect(0, y, SW, 1, 'g3');
  let s = bg.svg(T);
  const fence = new Grid(66, 4);
  for (let x = 0; x < 66; x += 6) fence.rect(x, 0, 1, 3, 'n5');
  fence.rect(0, 1, 66, 1, 'n6');
  s += `<g transform="translate(0 9)"><g class="${m.slide(0, -6, 0.3)}">${fence.svg(T)}</g></g>`;
  const tufts = new Grid(SW * 2, SH);
  for (let i = 0; i < 26; i++) { const x = Math.floor(rand(i, 301) * SW), y = 13 + Math.floor(rand(i, 302) * 28); tufts.rect(x, y, 2, 1, 'g4').rect(x + SW, y, 2, 1, 'g4'); }
  s += `<g class="${m.slide(0, -SW, 1.2)}">${tufts.svg(T)}</g>`;
  // Finish line.
  const flag = new Grid(4, 33);
  for (let y = 0; y < 33; y++) for (let x = 0; x < 4; x++) flag.set(x, y, (Math.floor(x / 2) + Math.floor(y / 2)) % 2 ? 'n7' : 'out');
  const line = m.sample(total, 24, (t) => `transform:translateX(${t < 5.2 ? 70 : Math.max(-10, Math.round(70 - (t - 5.2) * 48))}px)`);
  s += `<g transform="translate(0 10)"><g class="${line}" style="transform:translateX(70px)">${flag.svg(T)}</g></g>`;
  const run = [
    (t) => 6 + 9 * Math.sin(t * 0.9) + 1.5 * t,
    (t) => 13 + 7 * Math.sin(t * 0.8 + 2) + (t > 4 ? 9.5 * Math.min(1, (t - 4) / 1.6) : 0) + t,
    (t) => 9 + 8 * Math.sin(t * 1.1 + 4) + 0.8 * t,
  ];
  const back = [run[0](0), run[1](0), run[2](0)];
  run.forEach((f, i) => {
    const S = new Strip(17, 11);
    const ink = [{ b: 'pants', t: 'n7' }, { b: 'shirt2', t: 'g7' }, { b: 'n5', t: 'g6' }][i];
    HORSE.forEach((h, k) => S.add(`h${k}`, new Grid(17, 11).sprite(h, 0, 0, { o: 'out', ...ink })));
    const pos = m.sample(total, 12, (t, k) => {
      const p = Math.max(0, (t - 7.2) / 0.8), x = f(Math.min(t, 7.2)) * (1 - p) + back[i] * p;
      return at(Math.round(x), (k + i) % 4 < 2 ? 0 : -1);
    });
    const legs = m.keys(0.3, [[0, `transform:translateX(${S.x('h0')}px)`], [0.15, `transform:translateX(${S.x('h1')}px)`]]);
    s += `<g transform="translate(0 ${11 + i * 11})"><g class="${pos}" style="${at(Math.round(f(3)), 0)}">${S.svg(T, legs, 'h0')}</g></g>`;
  });
  // Points board.
  s += show(m, total, [[0, 6.1]], new Grid(SW, SH).textRight('100 PTS', SW - 3, 2, 'n6').svg(T), false);
  s += `<path class="${m.keys(1, [[0, 'opacity:1'], [0.6, 'opacity:0']])}" fill="${T.g6}" d="M3 2h4v4h-4z"/>`;
  s += show(m, total, [[6.1, total]], new Grid(SW, SH).rect(0, 0, SW, 8, 'g6').textCenter('+366 PTS', 29, 2, 'scr').svg(T));
  const conf = [...Array(12).keys()].map((i) => {
    const x = Math.floor(rand(i, 311) * SW), d = rand(i, 312) * 0.5;
    const cls = m.sample(total, 12, (t) => `${at(Math.round(2 * Math.sin(t * 6 + i)), Math.round((t - 6.1 - d) * 36))};opacity:${t > 6.1 + d ? 1 : 0}`);
    return `<g transform="translate(${x} 8)"><g class="${cls}" opacity="0"><path fill="${[T.g6, T.n7, T.g5][i % 3]}" d="M0 0h2v1h-2z"/></g></g>`;
  });
  return s + conf.join('');
}

const GAMES = { poker, wavelength, tabu, bet366 };

export function cabinet(T, id) {
  const i = QUESTS.findIndex((q) => q.id === id), q = QUESTS[i], m = new Motion();
  const floor = 133;

  // The hall: wall, neon tube and a floor in perspective.
  const room = new Grid(W, H).rect(0, 0, W, H, 'g0');
  for (let y = 14; y < floor; y += 9) { room.rect(0, y, W, 1, 'g1'); for (let x = (y % 2) * 10; x < W; x += 20) room.rect(x, y, 1, 9, 'g1'); }
  room.rect(0, 0, W, 2, 'n1').rect(0, 4, W, 2, 'g4').rect(0, floor - 2, W, 2, 'n2').rect(0, floor, W, H - floor, 'n1');
  const rows = [[0, 2], [2, 3], [5, 4], [9, 6]];
  rows.forEach(([y, h], r) => { for (let x = 0; x < W; x += 20) room.rect(x + (r % 2) * 10, floor + y, 10, h, 'g2'); });
  let s = room.svg(T);
  s += `<path fill="${T.g6}" opacity=".12" d="M0 2h${W}v7h-${W}z"/>`;
  const spark = m.slide(-24, W, 2.4);
  s += `<g class="${spark}" style="transform:translateX(28px)"><path fill="${T.g7}" d="M0 4h20v2h-20z"/><path fill="${T.n7}" d="M8 4h10v2h-10z"/></g>`;

  // The machine.
  const c = new Grid(W, H);
  c.rect(9, 15, 69, 126, 'g2'); // hard shadow on the wall
  c.rect(5, 26, 70, 115, 'out').rect(6, 26, 68, 114, 'n2').rect(5, 26, 1, 115, 'g5').rect(74, 26, 1, 115, 'g5');
  c.rect(3, 11, 74, 16, 'out').rect(4, 12, 72, 14, 'n4').rect(6, 14, 68, 10, 'g3');
  c.rect(8, 28, 64, 51, 'out').rect(9, 29, 62, 49, 'n1').rect(10, 30, 60, 46, 'n3');
  // Control deck.
  c.rect(3, 79, 74, 12, 'out').rect(4, 80, 72, 7, 'n4').rect(4, 80, 72, 1, 'n5').rect(4, 87, 72, 3, 'n3').rect(4, 87, 72, 1, 'g5');
  c.rect(17, 81, 9, 5, 'n2').rect(18, 82, 7, 3, 'out');
  // Front panel and plinth.
  c.rect(8, 92, 64, 45, 'out').rect(9, 93, 62, 43, 'bg2').rect(7, 138, 66, 3, 'n1').rect(5, 141, 70, 1, 'out');
  s += c.svg(T);
  if (T.night) s += `<path fill="${T.g7}" opacity=".05" d="M10 78h60l18 67h-96z"/>`;

  // Marquee: the name and two sets of bulbs that chase each other.
  if (textWidth(q.name) > 66) throw new Error(`${q.name} does not fit its marquee`);
  s += new Grid(W, H).textCenter(q.name, 40, 17, 'n7').svg(T);
  for (let k = 0; k < 2; k++) {
    const b = new Grid(W, H);
    for (let x = 5, j = 0; x < 76; x += 3, j++) if (j % 2 === k) b.rect(x, 12, 1, 1, 'g7').rect(x + 1, 25, 1, 1, 'g7');
    s += `<g class="${m.keys(0.8, [[0, `opacity:${k ? 1 : 0.15}`], [0.4, `opacity:${k ? 0.15 : 1}`]])}">${b.svg(T)}</g>`;
  }

  // The tube, with scan lines and a slow roll.
  let lines = '';
  for (let y = 0; y < SH; y += 2) lines += `M0 ${y}h${SW}v1h-${SW}z`;
  const roll = m.slide(-14, SH, 5, { axis: 'Y' });
  s += `<svg x="11" y="31" width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}">${GAMES[id](T, m)}<path fill="${T.out}" opacity="${T.night ? 0.16 : 0.06}" d="${lines}"/><g class="${roll}" style="transform:translateY(-14px)"><path fill="${T.g7}" opacity=".07" d="M0 0h${SW}v12h-${SW}z"/></g><path fill="${T.n3}" d="M0 0h1v1h-1zM${SW - 1} 0h1v1h-1zM0 ${SH - 1}h1v1h-1zM${SW - 1} ${SH - 1}h1v1h-1z"/></svg>`;

  // Somebody invisible is playing.
  const stick = new Strip(15, 13);
  [-3, 0, 3].forEach((d, k) => stick.add(`j${k}`, new Grid(15, 13).line(7, 11, 7 + d, 5, 'n6').line(8, 11, 8 + d, 5, 'n5').disc(7 + d, 3, 2.6, 'out').disc(7 + d, 3, 1.7, 'g6').set(6 + d, 2, 'n7')));
  const seq = [1, 0, 0, 1, 2, 1, 0, 1, 2, 2, 1, 1].map((k, j) => [j * 0.4, `transform:translateX(${stick.x(`j${k}`)}px)`]);
  s += `<g transform="translate(14 72)">${stick.svg(T, m.keys(seq.length * 0.4, seq, { delay: -i * 1.1 }), 'j1')}</g>`;
  [[44, 'g6'], [53, 'n7'], [62, 'g5']].forEach(([x, k], j) => {
    const up = new Grid(9, 6).ellipse(3.5, 3, 3.6, 2.4, 'out').ellipse(3.5, 2, 3, 1.8, k);
    const press = m.keys(1.6 + j * 0.5, [[0, 'transform:none'], [0.6 + j * 0.2, at(0, 1)], [0.75 + j * 0.2, 'transform:none']]);
    s += `<g transform="translate(${x} 80)"><g class="${press}">${up.svg(T)}</g></g>`;
  });

  // Instructions card.
  const text = [];
  let y = 93 * U + 19;
  text.push(mono('Side quest', 34, y, 11.5, T.muted));
  let size = 14;
  let body = wrap(q.lines.join(' '), size, 178);
  if (body.length === 1) body = q.lines;
  while (body.some((l) => measure(l, size) > 178)) size -= 0.25;
  y += 21;
  body.forEach((l, k) => text.push(sans(l, 34, y + k * 18.5, size, T.ink2)));
  const py = 123 * U, blink = m.keys(1.2, [[0, 'opacity:1'], [0.8, 'opacity:0']]);
  text.push(`<rect x="33" y="${py}" width="174" height="30" fill="${T.dim}"/><rect x="30" y="${py - 3}" width="174" height="30" fill="${T.bg}" stroke="${T.acc}" stroke-width="2"/>`);
  text.push(`<g class="${blink}"><rect x="31" y="${py - 2}" width="172" height="28" fill="${T.acc}"/>${pxCenter('PLAY ▶', 117, py + 4.5, 3, T.bg)}</g>`);
  text.push(`<g class="${m.keys(1.2, [[0, 'opacity:0'], [0.8, 'opacity:1']])}" opacity="0">${pxCenter('PLAY ▶', 117, py + 4.5, 3, T.acc)}</g>`);

  const scene = `<svg width="${W * U}" height="${H * U}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges">${s}</svg>`;
  return doc({ w: W * U, h: H * U, title: q.alt, css: String(m), body: scene + text.join('') });
}
