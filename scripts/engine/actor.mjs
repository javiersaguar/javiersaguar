// Actors: a sprite sheet plus a script of moves, baked into keyframes.

import { Grid } from './grid.mjs';
import { at } from './motion.mjs';

/** Frames side by side, seen through a window one frame wide. */
export class Strip {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.pitch = w + 2; // the gap keeps a neighbour from bleeding in when scaled
    this.frames = [];
    this.names = new Map();
  }

  add(name, grid) {
    this.names.set(name, this.frames.length);
    this.frames.push(grid);
    return this;
  }

  x(name) {
    if (!this.names.has(name)) throw new Error(`no frame called ${name}`);
    return -this.names.get(name) * this.pitch;
  }

  sheet() {
    const g = new Grid(this.pitch * this.frames.length, this.h);
    this.frames.forEach((f, i) => g.blit(f, i * this.pitch + Math.floor((this.w - f.w) / 2), this.h - f.h));
    return g;
  }

  /** The window. `cls` animates which frame shows; `rest` is the frame without animation. */
  svg(T, cls, rest, attrs = '') {
    return (
      `<svg width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}"${attrs}>` +
      `<g class="${cls}" style="transform:translateX(${this.x(rest)}px)">${this.sheet().svg(T)}</g></svg>`
    );
  }
}

export function rotate(grid, quarter) {
  let g = grid;
  for (let q = 0; q < quarter % 4; q++) {
    const r = new Grid(g.h, g.w);
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) r.set(g.h - 1 - y, x, g.get(x, y));
    g = r;
  }
  return g;
}

export class Actor {
  constructor(x, y, pose = 'idle') {
    Object.assign(this, { t: 0, x, y, pose, segs: [] });
  }

  /** fn(progress, seconds) returns any of {x, y, pose, on}. */
  seg(dt, fn) {
    const from = { x: this.x, y: this.y, pose: this.pose };
    this.segs.push({ a: this.t, b: this.t + dt, fn, from });
    const end = { ...from, ...fn(1, dt) };
    Object.assign(this, { t: this.t + dt, x: end.x, y: end.y, pose: end.pose });
    return this;
  }

  hold(dt, pose = this.pose) {
    return this.seg(dt, typeof pose === 'function' ? (p, s) => ({ pose: pose(s) }) : () => ({ pose }));
  }

  hide(dt) {
    return this.seg(dt, () => ({ on: false }));
  }

  hop(x1, y1, { h = 12, dt = 0.42, spin = false, up = 'jump', down = 'fall' } = {}) {
    const { x: x0, y: y0 } = this;
    return this.seg(dt, (p) => ({
      x: x0 + (x1 - x0) * p,
      y: y0 + (y1 - y0) * p - 4 * h * p * (1 - p),
      pose: spin && p > 0.18 && p < 0.86 ? `spin${Math.floor(((p - 0.18) / 0.68) * 4) % 4}` : p < 0.55 ? up : down,
    }));
  }

  walk(x1, { speed = 40, poses = ['run1', 'run2', 'run3', 'run4'], fps = 10 } = {}) {
    const x0 = this.x;
    return this.seg(Math.abs(x1 - x0) / speed, (p, s) => ({ x: x0 + (x1 - x0) * p, pose: poses[Math.floor(s * fps) % poses.length] }));
  }

  at(t) {
    const s = this.segs.find((q) => t >= q.a && t < q.b) ?? this.segs[this.segs.length - 1];
    const sec = Math.min(t, s.b) - s.a;
    return { on: true, ...s.from, ...s.fn(sec / (s.b - s.a), sec) };
  }

  /** Bakes position, pose and visibility. (ax, ay) is the sprite's anchor, at its feet. */
  bake(m, strip, T, { total = this.t, fps = 24, ax = strip.w / 2, ay = strip.h, rest, delay = 0, attrs = '' } = {}) {
    const opt = { delay, hold: delay > 0 };
    // A property has to be in every keyframe, or CSS interpolates across the gap.
    const hides = total > this.t || this.segs.some((s) => s.fn(1, 0).on === false);
    const pos = m.sample(total, fps, (t) => {
      const s = this.at(t);
      return at(Math.round(s.x - ax), Math.round(s.y - ay)) + (hides ? `;opacity:${s.on ? 1 : 0}` : '');
    }, opt);
    const pose = m.sample(total, fps, (t) => `transform:translateX(${strip.x(this.at(t).pose)}px)`, opt);
    const r = rest ?? { x: this.segs[0].from.x, y: this.segs[0].from.y, pose: this.segs[0].from.pose };
    return (
      `<g class="${pos}" style="${at(Math.round(r.x - ax), Math.round(r.y - ay))}"${attrs}>` +
      strip.svg(T, pose, r.pose) +
      '</g>'
    );
  }
}
