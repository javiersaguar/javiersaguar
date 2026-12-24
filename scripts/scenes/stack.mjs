// Tech stack: a game of Tetris in which every piece brings three technologies.
// Each category owns its row. The names can be read from the first second,
// because the empty board already shows them in outline.
import { readFileSync } from 'node:fs';
import { INVENTORY, INVENTORY_ALT } from '../content.mjs';
import { rectPath } from '../engine/grid.mjs';
import { Motion, at } from '../engine/motion.mjs';
import { solve } from '../engine/tetris.mjs';
import { doc, measure, mono, panel, px, pxWidth, r2, sans } from '../engine/svg.mjs';

const ICONS = JSON.parse(readFileSync(new URL('../icons.json', import.meta.url), 'utf8')).icons;

// Names too long for one line of a tile.
const SPLIT = { 'MITRE ATT&CK': ['MITRE', 'ATT&CK'], 'Google Cloud': ['Google', 'Cloud'], 'Hugging Face': ['Hugging', 'Face'], OpenTelemetry: ['Open', 'Telemetry'], 'Burp Suite': ['Burp', 'Suite'] };

const SKINS = {
  dark: [
    { bg: 'g2', hi: 'g4', lo: 'g1', icon: 'acc', text: 'ink' },
    { bg: 'g3', hi: 'g5', lo: 'g1', icon: 'hi', text: 'ink' },
    { bg: 'n2', hi: 'n4', lo: 'n1', icon: 'ink', text: 'ink' },
    { bg: 'g4', hi: 'g6', lo: 'g3', icon: 'ink', text: 'ink' },
  ],
  light: [
    { bg: 'g1', hi: 'paper', lo: 'g4', icon: 'acc', text: 'ink' },
    { bg: 'g3', hi: 'g1', lo: 'g5', icon: 'hi', text: 'ink' },
    { bg: 'n2', hi: 'n1', lo: 'n4', icon: 'ink', text: 'ink' },
    { bg: 'g4', hi: 'g2', lo: 'g5', icon: 'ink', text: 'ink' },
  ],
};

const START = 0.6, STEP = 0.85, HOLD = 34, TOTAL = 36.5;

export function stack(T, { mobile = false } = {}) {
  const m = new Motion();
  const cols = mobile ? 6 : 12, band = mobile ? 2 : 1, rows = INVENTORY.length * band;
  const game = solve({ cols, rows, band, items: INVENTORY.map(([, list]) => list.length), seed: mobile ? 5 : 1 });
  const W = mobile ? 480 : 960, sh = mobile ? 6 : 8, pw = W - sh;
  const C = mobile ? 71 : 67, head = mobile ? 52 : 56;
  const bw = cols * C, bh = rows * C, bx = pw - bw - (mobile ? 12 : 16), by = head;
  const H = by + bh + (mobile ? 14 : 18);

  // Who lives in every cell: the items of a band, from left to right.
  const cell = new Map();
  INVENTORY.forEach(([, list], b) => {
    let k = 0;
    for (let y = b * band; y < (b + 1) * band; y++)
      for (let x = 0; x < cols; x++) if (!game.empty.has(`${x},${y}`)) cell.set(`${x},${y}`, list[k++]);
    if (k !== list.length) throw new Error('the board lost an item');
  });

  // Icons go once into defs; the outline and the piece both point at them.
  const slugs = new Map();
  let defs = '';
  for (const [icon] of cell.values()) {
    if (icon.startsWith('text:') || slugs.has(icon)) continue;
    if (!ICONS[icon]) throw new Error(`no icon for ${icon}`);
    slugs.set(icon, `i${slugs.size}`);
    defs += `<path id="i${slugs.size - 1}" d="${ICONS[icon].path}"/>`;
  }
  const face = (x, y, icon, name, ink, text) => {
    const label = SPLIT[name] ?? [name], size = mobile ? 12.5 : 12, ic = mobile ? 27 : 26;
    let fs = size;
    while (label.some((l) => measure(l, fs) > C - 5)) fs -= 0.1;
    const block = ic + (label.length > 1 ? 4 + 25 : 7 + 11), top = (C - block) / 2, cx = x + C / 2;
    let s;
    if (icon.startsWith('text:')) {
      const t = icon.slice(5), u = Math.min(3.5, (C - 12) / pxWidth(t, 1));
      s = px(t, cx - pxWidth(t, u) / 2, y + top + ic / 2 - 2.5 * u, u, ink);
    } else s = `<use href="#${slugs.get(icon)}" transform="translate(${r2(cx - ic / 2)} ${r2(y + top)}) scale(${r2(ic / 24)})" fill="${ink}"/>`;
    label.forEach((l, i) => (s += sans(l, cx, y + top + ic + (label.length > 1 ? 15 + i * 12.5 : 17), r2(fs), text, { anchor: 'middle' })));
    return s;
  };

  // Empty board: a well, its grid and the names in outline.
  let well = `<rect x="0" y="0" width="${bw}" height="${bh}" fill="${T.bg}"/>`;
  const lines = [];
  for (let x = 1; x < cols; x++) lines.push([x * C, 0, 1, bh]);
  for (let y = 1; y < rows; y++) lines.push([0, y * C, bw, 1]);
  well += `<path fill="${T.g1}" d="${rectPath(lines)}"/>`;
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const it = cell.get(`${x},${y}`);
      if (it) well += face(x * C, y * C, it[0], it[1], T.n4, T.muted);
      else well += `<path fill="${T.n2}" d="M${x * C + C / 2 - 4} ${y * C + C / 2 - 1}h8v2h-8zM${x * C + C / 2 - 1} ${y * C + C / 2 - 4}h2v8h-2z"/>`;
    }

  // Neighbouring pieces never share a skin.
  const owner = new Map();
  game.pieces.forEach((p, i) => p.cells.forEach((c) => owner.set(`${c}`, i)));
  const near = game.pieces.map((p, i) => new Set(p.cells.flatMap(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => owner.get(`${x + a},${y + b}`))).filter((j) => j !== undefined && j !== i)));
  const skin = paint(near, SKINS[T.id].length);

  const locks = game.pieces.map((_, i) => START + i * STEP + 0.7);
  const rowDone = Array.from({ length: rows }, (_, y) => Math.max(...game.pieces.map((p, i) => (p.cells.some((c) => c[1] === y) ? locks[i] : 0))));
  const shape = (cells, inset = 0) => rectPath(cells.map(([x, y]) => [x * C + inset, y * C + inset, C - 2 * inset, C - 2 * inset]));

  let pieces = '', under = '', over = '';
  const placed = new Set();
  game.pieces.forEach((p, i) => {
    const K = SKINS[T.id][skin[i]], t0 = START + i * STEP, lock = locks[i];
    const has = (x, y) => p.cells.some((c) => c[0] === x && c[1] === y);
    // The block: fill, bevel that follows the outline, and faint joints.
    const light = [], dark = [], joint = [], B = 4;
    for (const [x, y] of p.cells) {
      const X = x * C, Y = y * C;
      if (!has(x, y - 1)) light.push([X, Y, C, B]);
      if (!has(x - 1, y)) light.push([X, Y, B, C]);
      if (!has(x, y + 1)) dark.push([X + (has(x - 1, y) ? 0 : B), Y + C - B, C - (has(x - 1, y) ? 0 : B), B]);
      if (!has(x + 1, y)) dark.push([X + C - B, Y + (has(x, y - 1) ? 0 : B), B, C - (has(x, y - 1) ? 0 : B)]);
      // Joints stop short of the bevel, but only where there is a bevel.
      const cut = (a, b) => (has(...a) && has(...b) ? 0 : B);
      if (has(x + 1, y)) {
        const t = cut([x, y - 1], [x + 1, y - 1]), b = cut([x, y + 1], [x + 1, y + 1]);
        joint.push([X + C - 0.5, Y + t, 1, C - t - b]);
      }
      if (has(x, y + 1)) {
        const l = cut([x - 1, y], [x - 1, y + 1]), r = cut([x + 1, y], [x + 1, y + 1]);
        joint.push([X + l, Y + C - 0.5, C - l - r, 1]);
      }
    }
    let g = `<path fill="${T[K.bg]}" d="${shape(p.cells)}"/><path fill="${T[K.hi]}" d="${rectPath(light)}"/><path fill="${T[K.lo]}" d="${rectPath(dark)}"/>`;
    if (joint.length) g += `<path fill="${T[K.lo]}" d="${rectPath(joint)}"/>`;
    for (const [x, y] of p.cells) {
      const it = cell.get(`${x},${y}`), X = x * C, Y = y * C;
      if (it) g += face(X, Y, it[0], it[1], T[K.icon], T[K.text]);
      else {
        const q = Math.round(C * 0.27), w = C - 2 * q;
        g += `<path fill="${T[K.hi]}" d="M${X + q} ${Y + q}h${w}v4h-${w - 4}v${w - 4}h-4z"/><path fill="${T[K.lo]}" d="M${X + q + 4} ${Y + q + w - 4}h${w - 8}v-${w - 8}h4v${w - 4}h-${w - 4}z"/>`;
      }
    }

    // How it comes in: aside and turned, as far as the board allows.
    const [vx, vy] = p.cells[1];
    const path = approach(p, [vx, vy], placed, cols, i);
    p.cells.forEach((c) => placed.add(`${c}`));
    const pos = ([dx, dy, q]) => `transform:translate(${r2(dx * C)}px,${r2(dy * C)}px) rotate(${q * 90}deg)`;
    const frames = [[0, `${pos(path[0])};opacity:0`]];
    const pace = Math.min(0.075, 0.5 / path.length);
    path.forEach((s, k) => frames.push([t0 + k * pace, `${pos(s)};opacity:1`]));
    const from = path[path.length - 1], n = Math.min(3, Math.ceil(-from[1]));
    for (let k = 1; k <= n; k++) frames.push([lock - (n - k) * 0.05, `${pos([0, from[1] * (1 - k / n), 0])};opacity:1`]);
    // Game over: the floor opens.
    const out = HOLD + 0.1 + ((i * 5) % 7) * 0.06;
    for (let k = 1; k <= 11; k++) frames.push([out + k / 14, `${pos([0, (k / 11) ** 2 * (rows + 1), 0])};opacity:1`]);
    frames.push([out + 12 / 14, `${pos(path[0])};opacity:0`]);
    pieces += `<g transform="translate(${(vx + 0.5) * C} ${(vy + 0.5) * C})"><g class="${m.keys(TOTAL, frames)}"><g transform="translate(${-(vx + 0.5) * C} ${-(vy + 0.5) * C})">${g}</g></g></g>`;

    // Where it is going to land, the wake of the drop and the flash.
    under += `<path class="${m.windows(TOTAL, [[t0, lock]])}" opacity="0" fill="none" stroke="${T.acc}" stroke-width="2" stroke-dasharray="6 5" d="${shape(p.cells, 3)}"/>`;
    const wake = new Map();
    p.cells.forEach(([x, y]) => wake.set(x, Math.min(wake.get(x) ?? 99, y)));
    const trail = [...wake].filter(([, y]) => y > 0).map(([x, y]) => [x * C + 5, 0, C - 10, y * C]);
    if (trail.length) under += `<path class="${m.keys(TOTAL, [[0, 'opacity:0'], [lock - 0.07, 'opacity:.4'], [lock + 0.04, 'opacity:.2'], [lock + 0.12, 'opacity:0']])}" opacity="0" fill="${T.acc}" d="${rectPath(trail)}"/>`;
    over += `<path class="${m.keys(TOTAL, [[0, 'opacity:0'], [lock, 'opacity:.75'], [lock + 0.06, 'opacity:.35'], [lock + 0.12, 'opacity:0']])}" opacity="0" fill="${T.hi}" d="${shape(p.cells)}"/>`;
  });

  // A full row flashes twice.
  rowDone.forEach((t, y) => {
    over += `<path class="${m.keys(TOTAL, [[0, 'opacity:0'], [t + 0.12, 'opacity:.8'], [t + 0.2, 'opacity:0'], [t + 0.28, 'opacity:.5'], [t + 0.36, 'opacity:0']])}" opacity="0" fill="${T.hi}" d="M0 ${y * C}h${bw}v${C}h-${bw}z"/>`;
  });
  const end = locks[locks.length - 1];
  const wave = [end + 1.2, end + 7.4, end + 13.6].flatMap((t) => [[t, 'transform:translateX(-260px)'], [t + 1.3, `transform:translateX(${bw + 260}px)`], [t + 1.35, 'transform:translateX(-260px)']]);
  over += `<g class="${m.keys(TOTAL, [[0, 'transform:translateX(-260px)'], ...wave, [TOTAL, 'transform:translateX(-260px)']], { linear: true })}" style="transform:translateX(-260px)"><path fill="${T.hi}" opacity=".16" d="M0 0h90L${90 - bh * 0.4} ${bh}h-90zM120 0h24L${144 - bh * 0.4} ${bh}h-24z"/></g>`;
  const thud = locks.flatMap((t) => [[t, 'transform:translateY(3px)'], [t + 0.05, 'transform:translateY(1px)'], [t + 0.1, 'transform:none']]);
  const shake = m.keys(TOTAL, [[0, 'transform:none'], ...thud]);

  // Panel -------------------------------------------------------------------
  let s = panel(T, 0, 0, pw, H, { sh, fill: T.bg });
  s += `<g class="${shake}"><path fill="${T.n3}" d="M${bx - 5} ${by - 4}h5v${bh + 4}h${bw}v-${bh + 4}h5v${bh + 9}h-${bw + 10}z"/>`;
  s += `<svg x="${bx}" y="${by}" width="${bw}" height="${bh}" viewBox="0 0 ${bw} ${bh}">${well}${under}${pieces}${over}</svg></g>`;

  INVENTORY.forEach(([name], b) => {
    const t = Math.max(...rowDone.slice(b * band, (b + 1) * band));
    const dim = m.windows(TOTAL, [[0, t + 0.12], [HOLD + 0.4, TOTAL]]), lit = m.windows(TOTAL, [[t + 0.12, HOLD + 0.4]]);
    const yc = by + (b + 0.5) * band * C;
    if (mobile) {
      const u = 2.5, w = pxWidth(name, u);
      const turn = (k, cls, o) => `<g transform="translate(${bx - 13} ${r2(yc + w / 2)}) rotate(-90)"><g class="${cls}"${o}>${px(name, 0, -u * 5, u, k)}</g></g>`;
      s += turn(T.muted, dim, ' opacity="0"') + turn(T.acc, lit, '');
    } else {
      const u = 2.5;
      s += `<g class="${dim}" opacity="0">${px(name, 20, yc - 2.5 * u, u, T.muted)}</g><g class="${lit}">${px(name, 20, yc - 2.5 * u, u, T.acc)}</g>`;
    }
  });

  // Header: title, next piece and item counter.
  s += px('INVENTORY', mobile ? 16 : 20, mobile ? 18 : 19, mobile ? 3.25 : 4, T.acc);
  const count = [0, ...locks.map((_, i) => game.pieces.slice(0, i + 1).flatMap((p) => p.cells).filter((c) => cell.has(`${c}`)).length)];
  const right = bx + bw;
  count.forEach((v, i) => {
    const a = i ? locks[i - 1] : 0, last = i === count.length - 1, spans = last ? [[a, HOLD + 0.4]] : i === 0 ? [[0, locks[0]], [HOLD + 0.4, TOTAL]] : [[a, locks[i]]];
    s += `<g class="${m.windows(TOTAL, spans)}"${last ? '' : ' opacity="0"'}>${mono(`${v} items`, right, mobile ? 33 : 36, mobile ? 14 : 16, T.muted, { anchor: 'end' })}</g>`;
  });
  const nx = right - (mobile ? 150 : 200), q = mobile ? 7 : 8;
  s += px('NEXT', nx - pxWidth('NEXT', 2) - 12, mobile ? 23 : 25, 2, T.muted);
  game.pieces.forEach((p, i) => {
    const x0 = Math.min(...p.cells.map((c) => c[0])), y0 = Math.min(...p.cells.map((c) => c[1]));
    const w = Math.max(...p.cells.map((c) => c[0])) - x0 + 1, h = Math.max(...p.cells.map((c) => c[1])) - y0 + 1, z = h > 3 ? q * 0.75 : q;
    const span = i ? [[START + (i - 1) * STEP, START + i * STEP]] : [[0, START], [HOLD + 1.6, TOTAL]];
    s += `<path class="${m.windows(TOTAL, span)}" opacity="0" fill="${T.acc}" d="${rectPath(p.cells.map(([x, y]) => [nx + (4 * q - w * z) / 2 + (x - x0) * z, (mobile ? 28 : 30) - (h * z) / 2 + (y - y0) * z, z - 1, z - 1]))}"/>`;
  });
  s += `<path class="${m.windows(TOTAL, [[end, HOLD]])}" fill="${T.acc}" d="${rectPath([[0, 2], [1, 3], [2, 2], [3, 1], [4, 0]].map(([x, y]) => [nx + 4 + x * 5, (mobile ? 18 : 20) + y * 5, 5, 5]))}"/>`;

  return doc({ w: W, h: H + sh, title: INVENTORY_ALT, css: String(m), defs, body: s });
}

/** Colours a graph with n skins, spreading them as evenly as possible. */
function paint(near, n) {
  const skin = new Array(near.length).fill(-1), used = new Array(n).fill(0);
  const go = (i) => {
    if (i === near.length) return true;
    const free = [...Array(n).keys()].filter((k) => ![...near[i]].some((j) => skin[j] === k)).sort((a, b) => used[a] - used[b] || ((a + i) % n) - ((b + i) % n));
    for (const k of free) {
      skin[i] = k; used[k]++;
      if (go(i + 1)) return true;
      used[k]--; skin[i] = -1;
    }
    return false;
  };
  if (!go(0)) throw new Error('the board needs more skins');
  return skin;
}

/** States [dx, dy, quarter turns] of a piece from the top of the board to its column. */
function approach(p, [vx, vy], placed, cols, i) {
  const cells = ([dx, dy, q]) => p.cells.map(([x, y]) => {
    let a = x - vx, b = y - vy;
    for (let k = 0; k < q; k++) [a, b] = [-b, a];
    return [vx + a + dx, vy + b + dy];
  });
  const fits = (s) => cells(s).every(([x, y]) => x >= 0 && x < cols && (y < 0 || !placed.has(`${x},${y}`)));
  const turns = p.type === 'O' ? [0] : 'ISZ'.includes(p.type) ? [1, 0] : [[1, 2, 3], [3, 1, 2], [2, 3, 1]][i % 3].concat(0);
  const side = i % 2 ? 1 : -1;
  for (const shift of [4, 3, 2, 1, 0]) for (const dir of [side, -side]) for (const turn of turns) {
    const path = [];
    let s = [shift * dir, 0, turn];
    s[1] = -1 - Math.max(...cells(s).map((c) => c[1])); // just over the edge
    let ok = fits(s);
    path.push([...s]);
    for (let k = 1; ok && (s[0] || s[2]) && k < 14; k++) {
      // Down one row, then sideways or a turn, like a player in a hurry.
      if (k <= 2 || k % 3 === 0) s = [s[0], s[1] + 1, s[2]];
      else if (s[2] && (k % 2 || !s[0])) s = [s[0], s[1], (s[2] + (s[2] === 1 ? 3 : 1)) % 4];
      else s = [s[0] - Math.sign(s[0]), s[1], s[2]];
      ok = s[1] <= 0 && fits(s);
      path.push([...s]);
    }
    if (ok && !s[0] && !s[2]) return path;
  }
  return [[0, -1 - Math.max(...p.cells.map((c) => c[1])), 0]];
}
