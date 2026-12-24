// Animation as data: a scene describes where things are at time t, and this
// bakes it into CSS keyframes. SVG images on GitHub cannot run scripts.

const num = (v, p = 3) => String(+v.toFixed(p));

/**
 * One clock for everything. A browser repaints a whole SVG as soon as anything
 * in it changes, so hundreds of animations are cheap when they all change on
 * the same 20 beats of a second, and three times as expensive when they do not.
 */
export const FPS = 20;
const ticks = (sec) => Math.round(sec * FPS);

/** The closest beat. */
export const snap = (sec) => ticks(sec) / FPS;

/** A delay on the beat, 8 ms early so that it never falls on the edge of a screen frame. */
export const beat = (sec) => (ticks(sec) ? `${num(snap(sec) - 0.008)}s` : '-8ms');

/** How to cover n steps in about that time: [jumps, beats per jump]. */
export function pace(n, seconds) {
  const per = n / (seconds * FPS);
  if (per < 1) return [n, Math.round(1 / per)];
  let size = 1;
  for (let k = 2; k <= Math.ceil(per); k++) if (n % k === 0 && Math.abs(k - per) < Math.abs(size - per)) size = k;
  return [n / size, 1];
}

export class Motion {
  constructor() {
    this.css = [];
    this.seen = new Map();
  }

  /**
   * Adds an animation and returns its class name.
   * frames: [[seconds, 'transform:...;opacity:...'], ...] in ascending order.
   * Every frame holds until the next one, because that is how sprites move;
   * with `linear` things travel from frame to frame, one step every `every`
   * beats. `once` plays it a single time and keeps the last frame; `hold` shows
   * the first frame while the delay runs.
   */
  keys(total, frames, { linear = false, every = 1, delay = 0, once = false, hold = false } = {}) {
    const end = Math.max(1, ticks(total)), steps = [];
    for (const [t, css] of frames) {
      const k = Math.min(end, ticks(t)), last = steps[steps.length - 1];
      if (last && last[0] === k) last[1] = css;
      else if (last && last[1] === css && !linear) continue;
      else steps.push([k, css]);
    }
    const body = steps
      .map(([k, css], i) => {
        const next = steps[i + 1];
        const go = linear && next && next[1] !== css ? `;animation-timing-function:steps(${Math.max(1, Math.round((next[0] - k) / every))})` : '';
        return `${num((100 * k) / end)}%{${css}${go}}`;
      })
      .join('');
    const count = once ? 'both' : hold ? 'infinite backwards' : 'infinite';
    const key = `${body}|${end}|${ticks(delay)}|${count}`;
    if (this.seen.has(key)) return this.seen.get(key);
    const id = `a${this.seen.size.toString(36)}`;
    this.seen.set(key, id);
    this.css.push(`@keyframes ${id}{${body}}.${id}{animation:${id} ${num(end / FPS)}s step-end ${beat(delay)} ${count}}`);
    return id;
  }

  /**
   * Moves from a to b at about that speed, always in whole multiples of `px`, and
   * waits `rest` seconds at the end. For belts, clouds and moving lights.
   */
  slide(a, b, seconds, { axis = 'X', px = 1, rest = 0, ...opts } = {}) {
    const [jumps, every] = pace(Math.abs(b - a) / px, seconds), t = (jumps * every) / FPS;
    const to = (v) => `transform:translate${axis}(${v}px)`;
    return this.keys(t + rest, [[0, to(a)], [t, to(b)], [t + rest, to(b)]], { ...opts, linear: true, every });
  }

  /** Samples fn(t) and keeps only the changes. fn returns CSS declarations. */
  sample(total, fps, fn, opts = {}) {
    const frames = [], every = Math.max(1, Math.round(FPS / fps));
    let prev = null;
    for (let k = 0, i = 0; k < ticks(total); k += every, i++) {
      const css = fn(k / FPS, i);
      // Where a hidden element is does not matter until it shows up again.
      if (prev !== null && css.endsWith('opacity:0') && prev.endsWith('opacity:0')) continue;
      if (css !== prev) frames.push([k / FPS, css]);
      prev = css;
    }
    if (opts.once) frames.push([total, fn(total)]);
    return this.keys(total, frames, opts);
  }

  /** Shows an element only inside the [from, to) windows. */
  windows(total, spans, opts = {}) {
    const frames = [[0, 'opacity:0']];
    for (const [a, b] of spans) {
      const from = snap(Math.max(0, a)), to = Math.max(b, from + 1 / FPS);
      frames.push([from, 'opacity:1']);
      if (to < total) frames.push([to, 'opacity:0']);
    }
    return this.keys(total, frames, opts);
  }

  raw(css) {
    this.css.push(css);
  }

  toString() {
    return this.css.join('');
  }
}

/** Inline delay, to replay one set of keyframes at different moments. */
export const later = (sec) => `animation-delay:${beat(sec)}`;

export const at = (x, y) => `transform:translate(${num(x, 2)}px,${num(y, 2)}px)`;

/** Deterministic 0..1 noise, so rebuilding gives byte-identical files. */
export function rand(...keys) {
  let h = 2166136261;
  for (const k of keys) {
    h ^= k & 0xffffffff;
    h = Math.imul(h, 16777619);
    h ^= h >>> 13;
  }
  return ((h >>> 0) % 100000) / 100000;
}

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = {
  out: (t) => 1 - (1 - t) ** 3,
  in: (t) => t ** 3,
  inOut: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
};
