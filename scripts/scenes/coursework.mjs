// Coursework: three working vitrines, one per subject.
import { COURSEWORK } from '../content.mjs';
import { Grid } from '../engine/grid.mjs';
import { Motion, at, lerp, rand } from '../engine/motion.mjs';
import { Strip } from '../engine/actor.mjs';
import { doc, measure, panel, px, sans, view } from '../engine/svg.mjs';

const VW = 95, VH = 40;

/** KITTI: the camera image, the LiDAR points projected on it and the boxes. */
function lidar(T, m) {
  const total = 5.2, H = 13;
  const g = new Grid(VW, VH).rect(0, 0, VW, VH, 'g0');
  for (const [x, h, w] of [[0, 9, 13], [14, 6, 9], [24, 11, 8], [33, 5, 12], [58, 7, 10], [69, 12, 12], [82, 8, 13]]) g.rect(x, H + 3 - h, w, h, 'g1').rect(x, H + 3 - h, w, 1, 'g2');
  g.rect(0, H + 3, VW, VH, 'g1').poly([[42, H + 3], [52, H + 3], [92, VH], [2, VH]], 'n1').line(42, H + 3, 2, VH, 'n3').line(52, H + 3, 92, VH, 'n3');
  let s = g.svg(T);
  // The road comes towards us.
  const marks = new Strip(9, VH);
  for (let f = 0; f < 4; f++) {
    const d = new Grid(9, VH);
    for (let k = 0; k < 4; k++) {
      const z = (k + f / 4) / 4, y = H + 3 + 24 * z ** 1.9, h = 1 + 5 * z ** 1.6, w = Math.max(1, Math.round(3 * z));
      d.rect(4 - Math.floor(w / 2), Math.round(y), w, Math.round(h), 'n5');
    }
    marks.add(`f${f}`, d);
  }
  s += `<g transform="translate(43 0)">${marks.svg(T, m.keys(0.5, [0, 1, 2, 3].map((f) => [f * 0.125, `transform:translateX(${marks.x(`f${f}`)}px)`])), 'f0')}</g>`;

  const car = (w, h, body, dark) => {
    const c = new Grid(w, h);
    c.rect(2, 0, w - 4, 1, 'out').rect(1, 1, w - 2, Math.floor(h * 0.45), 'out').rect(3, 1, w - 6, Math.floor(h * 0.45) - 1, 'lens');
    c.rect(0, Math.floor(h * 0.4), w, Math.ceil(h * 0.45), 'out').rect(1, Math.floor(h * 0.4) + 1, w - 2, Math.ceil(h * 0.45) - 2, body);
    c.rect(1, Math.floor(h * 0.4) + 2, 3, 2, 'n7').rect(w - 4, Math.floor(h * 0.4) + 2, 3, 2, 'n7').rect(Math.floor(w / 2) - 2, h - 5, 4, 1, dark);
    return c.rect(1, h - 3, 4, 3, 'out').rect(w - 5, h - 3, 4, 3, 'out');
  };
  const walker = (f) => new Grid(7, 14).sprite(['..ooo..', '..oso..', '..ooo..', '.ottto.', 'ottttto', 'ototoTo', 'ototoTo', '.ottto.', '.oppPo.', '.opoPo.', ...(f ? ['opo.oPo', 'opo.oPo', 'obo.obo', 'ooo.ooo'] : ['.opPo..', '.opPo..', '.obbo..', '.oooo..'])], 0, 0, { o: 'out', s: 'skin', t: 'n6', T: 'n5', p: 'n5', P: 'n4', b: 'n7' });
  s += car(19, 14, 'n5', 'n3').svg(T, 11, 15);
  s += `<g class="${m.keys(0.4, [[0, 'transform:none'], [0.2, at(0, 1)]])}">${car(23, 17, 'shirt2', 'out').svg(T, 40, 16)}</g>`;
  const legs = new Strip(7, 14).add('a', walker(0)).add('b', walker(1));
  s += `<g transform="translate(79 15)">${legs.svg(T, m.keys(0.6, [[0, `transform:translateX(${legs.x('a')}px)`], [0.3, `transform:translateX(${legs.x('b')}px)`]]), 'b')}</g>`;

  // One turn of the laser: rings of points, higher and brighter on objects.
  const solid = [[11, 15, 19, 14, 2], [40, 16, 23, 17, 3], [79, 15, 7, 14, 2]];
  const cols = 16, step = VW / cols;
  for (let c = 0; c < cols; c++) {
    const p = new Grid(VW, VH);
    for (let r = 0; r < 9; r++) {
      const y0 = H + 5 + r ** 1.22 * 1.95;
      for (let x = Math.ceil(c * step); x < (c + 1) * step; x += 1) {
        if ((x + r) % 3) continue;
        const o = solid.find(([ox, oy, ow, oh]) => x >= ox && x < ox + ow && y0 >= oy + 1 && y0 < oy + oh);
        p.set(x, Math.round(y0 - (o ? o[4] * 0.5 : 0) + Math.abs(x - 47) * 0.02 * r * 0.4), o ? 'n7' : r > 5 ? 'g6' : r > 2 ? 'g5' : 'g4');
      }
    }
    s += `<g class="${m.windows(total, [[0.4 + c * 0.05, total - 0.35]])}">${p.svg(T)}</g>`;
  }
  const beam = m.sample(total, 24, (t) => `transform:translateX(${t < 0.4 || t > 1.25 ? -4 : Math.round(((t - 0.4) / 0.8) * VW)}px)`);
  s += `<g class="${beam}" style="transform:translateX(-4px)"><path fill="${T.g7}" opacity=".55" d="M0 0h1v${VH}h-1z"/><path fill="${T.g7}" opacity=".15" d="M-5 0h5v${VH}h-5z"/></g>`;

  // YOLO closes a box on everything it knows.
  const box = (x, y, w, h, label, t0) => {
    const b = new Grid(VW, VH).frame(x, y, w, h, 'g6').rect(x, y - 7, label.length * 5 + 2, 7, 'g6').text(label, x + 2, y - 6, 'bg');
    const wide = new Grid(VW, VH).frame(x - 3, y - 3, w + 6, h + 6, 'g7');
    return `<g class="${m.windows(total, [[t0, t0 + 0.1]])}" opacity="0">${wide.svg(T)}</g><g class="${m.windows(total, [[t0 + 0.1, total - 0.35]])}">${b.svg(T)}</g>`;
  };
  s += box(9, 13, 23, 18, 'CAR', 1.35) + box(38, 14, 27, 21, 'CAR', 1.6) + box(76, 13, 13, 18, 'PED', 1.85);
  return s;
}

/** BraTS: a slice under the scanner, and the space where tumours drift apart. */
function brain(T, m) {
  const total = 6;
  const g = new Grid(VW, VH).rect(0, 0, VW, VH, 'scr');
  // Axial slice.
  const cx = 20, cy = 20, b = new Grid(VW, VH);
  b.ellipse(cx, cy, 15.5, 18.4, 'n4').ellipse(cx, cy, 14, 17, 'scr').ellipse(cx, cy, 13, 16, 'n3');
  for (let y = 3; y < 38; y++)
    for (let x = 6; x < 35; x++) {
      if (b.get(x, y) !== 'n3') continue;
      const dx = Math.abs(x - cx), a = Math.atan2(y - cy, dx + 0.001), r = Math.hypot(dx / 13, (y - cy) / 16);
      const fold = Math.sin(a * 11 + r * 13) + 0.7 * Math.sin(a * 5 - r * 17);
      b.set(x, y, r > 0.62 ? (fold > 0.25 ? 'n5' : fold > -0.7 ? 'n4' : 'n3') : fold > 0.9 ? 'n4' : 'n3');
    }
  b.rect(cx, 4, 1, 32, 'scr').poly([[cx - 1, 14], [cx - 5, 17], [cx - 4, 24], [cx - 1, 21]], 'scr').poly([[cx + 2, 14], [cx + 6, 17], [cx + 5, 24], [cx + 2, 21]], 'scr');
  let s = g.svg(T) + b.svg(T);
  // Lesion, its mask and its box.
  const les = new Grid(VW, VH).ellipse(27, 12, 4.4, 3.6, 'n6').ellipse(27.5, 11.6, 2.2, 1.7, 'n7');
  const mask = new Grid(VW, VH).ellipse(27, 12, 5.2, 4.4, 'g6').ellipse(27, 12, 4, 3.2, null);
  const fill = new Grid(VW, VH).ellipse(27, 12, 4, 3.2, 'g6');
  s += les.svg(T);
  s += `<g class="${m.windows(total, [[1.35, total - 0.4]])}"><g class="${m.keys(0.9, [[0, 'opacity:.85'], [0.45, 'opacity:.4']])}">${fill.svg(T)}</g>${mask.svg(T)}</g>`;
  const scan = m.sample(total, 20, (t) => {
    const p = t < 2.6 ? t / 2.6 : t < 5.2 ? 2 - t / 2.6 : 0;
    return `transform:translateY(${Math.round(1 + 37 * p)}px)`;
  });
  s += `<g class="${scan}"><path fill="${T.g7}" d="M2 0h37v1h-37z"/><path fill="${T.g7}" opacity=".18" d="M2 -4h37v4h-37z"/></g>`;
  // Embeddings: mixed at first, two groups when training ends.
  const fr = new Grid(VW, VH).frame(45, 2, 48, 36, 'n3');
  for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) fr.set(50 + i * 9, 7 + j * 8, 'n2');
  s += fr.svg(T);
  const n = 22;
  for (let i = 0; i < n; i++) {
    const sick = i % 3 === 0;
    const mix = [49 + rand(i, 201) * 39, 5 + rand(i, 202) * 29];
    const a = rand(i, 203) * 2 * Math.PI, r = Math.sqrt(rand(i, 204)) * (sick ? 5.5 : 8);
    const own = [(sick ? 83 : 59) + r * Math.cos(a) * 0.95, (sick ? 11 : 26) + r * Math.sin(a) * 0.95];
    const path = m.sample(total, 12, (t) => {
      const p = t < 0.8 ? 0 : t < 3 ? ((t - 0.8) / 2.2) ** 0.7 : t < 5.5 ? 1 : 1 - (t - 5.5) / 0.5;
      const wob = 1 - p;
      return at(Math.round(lerp(mix[0], own[0], p) + wob * Math.sin(t * 5 + i)), Math.round(lerp(mix[1], own[1], p) + wob * Math.cos(t * 4 + i * 2)));
    });
    s += `<g class="${path}" style="${at(Math.round(own[0]), Math.round(own[1]))}"><path fill="${sick ? T.g6 : T.n5}" d="M0 0h2v2h-2z"/></g>`;
  }
  const ring = new Grid(VW, VH);
  for (let k = 0; k < 26; k++) ring.set(84 + 8 * Math.cos((k / 13) * Math.PI), 12 + 8 * Math.sin((k / 13) * Math.PI), k % 2 ? 'g6' : null);
  s += `<g class="${m.windows(total, [[3, 5.5]])}">${ring.svg(T)}</g>`;
  return s;
}

const POSES = {
  open: [[13, 33], [8, 29], [4, 25], [2, 21], [1, 18], [8, 19], [7, 12], [6.5, 8], [6, 4], [12.5, 18], [12.5, 10], [12.5, 6], [12.5, 2], [17, 19], [18, 12], [18.5, 8], [19, 4], [21, 21], [23, 15], [24, 12], [25, 9]],
  fist: [[13, 33], [8, 29], [5, 25], [8, 22.5], [13, 23.5], [8, 19], [8, 14], [8.5, 17], [9, 20], [12.5, 18], [12.5, 13], [13, 16], [13, 20], [17, 19], [17, 14], [17, 17], [17, 20], [21, 21], [21, 17], [21, 19], [21, 21.5]],
  two: [[13, 33], [8, 29], [5, 25], [9, 22.5], [15, 24], [8, 19], [6.5, 12], [5.5, 8], [4.5, 4], [12.5, 18], [15, 10], [16.5, 6], [18, 2], [17, 19], [17, 14], [17, 17], [17, 20], [21, 21], [21, 17], [21, 19], [21, 21.5]],
};
const FINGERS = [[17, 18, 19, 20], [13, 14, 15, 16], [9, 10, 11, 12], [5, 6, 7, 8], [1, 2, 3, 4]];

/** A hand drawn from its 21 landmarks, so that one gesture can turn into another. */
function handGrid(joints, marks = true) {
  const g = new Grid(30, 38), P = joints.map(([x, y]) => [x + 2, y + 2]);
  const limb = (a, b, r, k) => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2) + 1;
    for (let i = 0; i <= n; i++) g.disc(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n), r, k);
  };
  const palm = [[7.6, 34], [6.6, 29], [8.4, 20], [14.5, 18.5], [24, 22], [22.5, 30], [19, 35], [19, 38], [10, 38], [10, 35]];
  for (let i = 0; i < palm.length; i++) limb(palm[i], palm[(i + 1) % palm.length], 1.5, 'out');
  g.poly(palm, 'skin');
  for (const f of FINGERS) {
    const pts = f.map((i) => P[i]);
    for (let i = 0; i < 3; i++) limb(pts[i], pts[i + 1], 2.9, 'out');
    for (let i = 0; i < 3; i++) limb(pts[i], pts[i + 1], 1.9, 'skin');
  }
  if (marks) {
    for (const f of FINGERS) {
      if (f[0] !== 1) g.line(...P[0], ...P[f[0]], 'g5');
      else g.line(...P[0], ...P[1], 'g5');
      for (let i = 0; i < 3; i++) g.line(...P[f[i]], ...P[f[i + 1]], 'g5');
    }
    for (const [x, y] of P) g.rect(x - 0.5, y - 0.5, 2, 2, 'shirt2');
  }
  return g;
}

/** Hand gestures: landmarks, a small network and the class it picks. */
function hand(T, m) {
  const order = ['open', 'fist', 'two'], hold = 1.7, total = order.length * hold, tween = 5, dt = 0.05;
  const S = new Strip(30, 38);
  const frames = [];
  order.forEach((k, i) => {
    const next = order[(i + 1) % order.length];
    S.add(k, handGrid(POSES[k]));
    frames.push([i * hold, k]);
    for (let q = 1; q < tween; q++) {
      const name = `${k}${q}`, p = q / tween;
      S.add(name, handGrid(POSES[k].map(([x, y], j) => [lerp(x, POSES[next][j][0], p), lerp(y, POSES[next][j][1], p)])));
      frames.push([(i + 1) * hold - (tween - q) * dt, name]);
    }
  });
  const g = new Grid(VW, VH).rect(0, 0, VW, VH, 'g0').frame(1, 1, 36, 38, 'g2');
  for (const [x, y, sx, sy] of [[1, 1, 1, 1], [36, 1, -1, 1], [1, 38, 1, -1], [36, 38, -1, -1]]) for (let i = 0; i < 5; i++) g.set(x + sx * i, y, 'g5').set(x, y + sy * i, 'g5');
  let s = g.svg(T);
  s += `<g transform="translate(4 2)">${S.svg(T, m.keys(total, frames.map(([t, n]) => [t, `transform:translateX(${S.x(n)}px)`])), 'open')}</g>`;
  // Layers, and the signal that crosses them.
  const layers = [[43, 7, 5], [50, 5, 7], [57, 4, 9]];
  layers.forEach(([x, n, gap], l) => {
    const y0 = Math.round(20 - ((n - 1) * gap) / 2);
    const cell = (k) => {
      const c = new Grid(VW, VH);
      for (let i = 0; i < n; i++) c.rect(x, y0 + i * gap - 1, 3, 3, k);
      return c;
    };
    s += cell('n3').svg(T);
    for (let part = 0; part < 2; part++) {
      const c = new Grid(VW, VH);
      for (let i = part; i < n; i += 2) c.rect(x, y0 + i * gap - 1, 3, 3, part ? 'g7' : 'g6');
      s += `<g class="${m.keys(0.85, [[0, 'opacity:0'], [0.1 + l * 0.17 + part * 0.08, 'opacity:1'], [0.28 + l * 0.17 + part * 0.08, 'opacity:0']])}" opacity="${part}">${c.svg(T)}</g>`;
    }
  });
  // Scores of the three classes.
  order.forEach((k, i) => {
    const y = 3 + i * 12;
    const mini = new Grid(10, 10);
    const src = handGrid(POSES[k], false);
    for (let yy = 0; yy < 10; yy++) for (let xx = 0; xx < 10; xx++) {
      let n = 0;
      for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) if (src.get(xx * 3 + a, yy * 4 - 1 + b) === 'skin') n++;
      if (n >= 5) mini.set(xx, yy, 'n6');
    }
    s += mini.svg(T, 64, y);
    s += `<path fill="${T.n2}" d="M76 ${y + 3}h17v5h-17z"/>`;
    const low = [0.12, 0.2, 0.08][i];
    const bar = m.sample(total, 16, (t) => {
      const u = ((t - i * hold + total) % total), on = u < hold - 0.1;
      const v = on ? Math.min(1, u / 0.35) * 0.94 : low;
      return `transform:translateX(${Math.round(-17 * (1 - Math.max(low, v)))}px)`;
    });
    s += `<svg x="76" y="${y + 3}" width="17" height="5" viewBox="0 0 17 5"><g class="${bar}" style="transform:translateX(${i ? -15 : -1}px)"><path fill="${T.g6}" d="M0 0h17v5h-17z"/></g></svg>`;
    s += `<path class="${m.windows(total, [[i * hold + 0.3, (i + 1) * hold - 0.1]])}"${i ? ' opacity="0"' : ''} fill="${T.g7}" d="M61 ${y + 4}h2v3h-2z"/>`;
  });
  return s;
}

const VITRINES = { lidar, brain, hand };

export function coursework(T, { mobile = false } = {}) {
  const m = new Motion();
  const W = mobile ? 480 : 960, sh = mobile ? 6 : 8, pw = W - sh;
  const pad = mobile ? 16 : 24, u = mobile ? 2 : 3;
  let y = mobile ? 20 : 22;
  let body = px(COURSEWORK.title, pad, y, 3, T.acc);
  y += 15 + (mobile ? 16 : 18);
  const gap = 24, cw = mobile ? pw - 2 * pad : (pw - 2 * pad - 2 * gap) / 3;
  const size = mobile ? 14.5 : 15.5, lead = mobile ? 20 : 21;
  let bottom = 0;
  COURSEWORK.items.forEach((it, i) => {
    const x = pad + (mobile ? 0 : i * (cw + gap)), yy = y + (mobile ? i * 98 : 0);
    const sw = VW * u, vh = VH * u;
    body += view(x, yy, VW, VH, u, VITRINES[it.id](T, m)) + `<rect x="${x - 1}" y="${yy - 1}" width="${sw + 2}" height="${vh + 2}" fill="none" stroke="${T.line}" stroke-width="2"/>`;
    const tx = mobile ? x + sw + 14 : x, ty = mobile ? yy + 6 : yy + vh + 18;
    body += px(it.name, tx, ty, 3, T.ink);
    const room = mobile ? pw - pad - tx + 6 : cw;
    let fs = size;
    while (it.lines.some((l) => measure(l, fs) > room)) fs -= 0.25;
    it.lines.forEach((l, k) => (body += sans(l, tx, ty + 15 + 23 + k * lead, fs, T.ink2)));
    bottom = Math.max(bottom, mobile ? yy + vh + 18 : ty + 15 + 23 + lead + 22);
  });
  const H = Math.round(bottom);
  return doc({ w: W, h: H + sh, title: COURSEWORK.alt, css: String(m), body: panel(T, 0, 0, pw, H, { sh, fill: T.bg }) + body });
}
