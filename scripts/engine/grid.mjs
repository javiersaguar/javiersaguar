// A pixel canvas that turns into SVG paths.
//
// Scenes paint colour roles ('acc', 'g3', 'skin'...) on a grid. Equal
// neighbours are merged into rectangles and each colour becomes one path, so
// a whole skyline weighs a few KB, scales to any screen and needs no bitmap.

import { litPixels, textWidth } from './font.mjs';

export class Grid {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.d = new Array(w * h).fill(null);
  }

  set(x, y, k) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = k;
    return this;
  }

  get(x, y) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : null;
  }

  rect(x, y, w, h, k) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, k);
    return this;
  }

  frame(x, y, w, h, k) {
    return this.rect(x, y, w, 1, k).rect(x, y + h - 1, w, 1, k).rect(x, y, 1, h, k).rect(x + w - 1, y, 1, h, k);
  }

  line(x0, y0, x1, y1, k) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      this.set(x0, y0, k);
      if (x0 === x1 && y0 === y1) return this;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }

  ellipse(cx, cy, rx, ry, k) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.set(x, y, k);
    return this;
  }

  disc(cx, cy, r, k) {
    return this.ellipse(cx, cy, r, r, k);
  }

  /** Filled polygon, sampled at pixel centres. */
  poly(pts, k) {
    const ys = pts.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
        const yc = y + 0.5;
        if ((y0 <= yc && y1 > yc) || (y1 <= yc && y0 > yc)) xs.push(x0 + ((yc - y0) / (y1 - y0)) * (x1 - x0));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i] - 0.5); x < xs[i + 1] - 0.5; x++) this.set(x, y, k);
    }
    return this;
  }

  /** ASCII sprite. `map` gives the colour role of each character; '.' and ' ' are empty. */
  sprite(rows, x, y, map, { flip = false } = {}) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const ch = row[flip ? row.length - 1 - i : i];
        if (ch === '.' || ch === ' ') continue;
        const k = map[ch];
        if (k === undefined) throw new Error(`no colour for ${JSON.stringify(ch)}`);
        if (k) this.set(x + i, y + j, k);
      }
    });
    return this;
  }

  text(str, x, y, k, size = 1) {
    for (const [px, py] of litPixels(str)) this.rect(x + px * size, y + py * size, size, size, k);
    return this;
  }

  textRight(str, right, y, k, size = 1) {
    return this.text(str, right - textWidth(str) * size, y, k, size);
  }

  textCenter(str, cx, y, k, size = 1) {
    return this.text(str, Math.round(cx - (textWidth(str) * size) / 2), y, k, size);
  }

  blit(src, x, y, { flip = false, recolor = null } = {}) {
    for (let j = 0; j < src.h; j++)
      for (let i = 0; i < src.w; i++) {
        const k = src.d[j * src.w + (flip ? src.w - 1 - i : i)];
        if (k) this.set(x + i, y + j, recolor ? (typeof recolor === 'function' ? recolor(k) : recolor) : k);
      }
    return this;
  }

  /** Paints k on every empty pixel that touches a painted one. */
  outline(k, diagonals = false) {
    const add = [];
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        if (this.get(x, y)) continue;
        let touch = this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1);
        if (!touch && diagonals)
          touch = this.get(x - 1, y - 1) || this.get(x + 1, y - 1) || this.get(x - 1, y + 1) || this.get(x + 1, y + 1);
        if (touch) add.push([x, y]);
      }
    for (const [x, y] of add) this.set(x, y, k);
    return this;
  }

  /** Map of colour role to path data, in pixel coordinates offset by (ox, oy). */
  paths(ox = 0, oy = 0) {
    const used = new Uint8Array(this.w * this.h);
    const rects = new Map();
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const i = y * this.w + x, k = this.d[i];
        if (!k || used[i]) continue;
        let w = 1;
        while (x + w < this.w && this.d[i + w] === k && !used[i + w]) w++;
        let h = 1;
        grow: while (y + h < this.h) {
          for (let c = 0; c < w; c++) {
            const j = (y + h) * this.w + x + c;
            if (this.d[j] !== k || used[j]) break grow;
          }
          h++;
        }
        for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) used[(y + r) * this.w + x + c] = 1;
        if (!rects.has(k)) rects.set(k, []);
        rects.get(k).push([x + ox, y + oy, w, h]);
      }
    const out = new Map();
    for (const [k, list] of rects) out.set(k, rectPath(list));
    return out;
  }

  /** SVG markup, one path per colour. Wrap it in a scaled group. */
  svg(T, ox = 0, oy = 0) {
    let s = '';
    for (const [k, d] of this.paths(ox, oy)) s += `<path fill="${T[k] ?? k}" d="${d}"/>`;
    return s;
  }
}

/** Rectangles [x, y, w, h] as one compact path of relative moves. */
export function rectPath(list) {
  let px = 0, py = 0, d = '';
  list.forEach(([x, y, w, h], i) => {
    d += i === 0 ? `M${n(x)} ${n(y)}` : `m${n(x - px)}${sep(y - py)}`;
    d += `h${n(w)}v${n(h)}h${n(-w)}z`;
    px = x;
    py = y;
  });
  return d;
}

const n = (v) => String(Math.round(v * 100) / 100);
const sep = (v) => (v < 0 ? n(v) : ` ${n(v)}`);
