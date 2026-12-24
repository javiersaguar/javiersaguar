// European Bad Drivers: the same provinces under three measures. The map
// repaints itself and the ranking falls apart. Real figures, 2024.

import { Grid } from '../../engine/grid.mjs';
import { FPS, at, clamp, ease, lerp } from '../../engine/motion.mjs';
import { textWidth } from '../../engine/font.mjs';
import { COAST, PROVINCES } from './spain-2024.mjs';

const MEASURES = [['CRASHES', 3], ['CRASHES/100K', 4], ['DEATHS/100K', 5]];
const STEP = 4, SHIFT = 0.55;
const S = 6, OX = 5, OY = 3; // pixels per degree
const proj = (lon, lat) => [OX + (lon + 9.4) * 0.766 * S, OY + (43.9 - lat) * S];

const CAR = ['...ooooo.....', '..oggogggo...', '.oggGoggGgoo.', 'obbbbbbbbbbbo', 'obbbbbbbbbbho', 'ookkoooookkoo', '..kk.....kk..'];

/** Which province owns every pixel: the nearest one, inside the coastline. */
function owners() {
  const own = new Grid(157, 62), land = new Grid(157, 62).poly(COAST.map(([a, b]) => proj(a, b)), 1);
  const main = PROVINCES.map((p, i) => [i, p]).filter(([, p]) => p[1] !== null && !['IB', 'CE', 'ML'].includes(p[0]));
  for (let y = 0; y < 62; y++)
    for (let x = 0; x < 80; x++) {
      if (!land.get(x, y)) continue;
      let best = null, bd = Infinity;
      for (const [i, p] of main) {
        const [px, py] = proj(p[1], p[2]);
        const d = (px - x - 0.5) ** 2 + (py - y - 0.5) ** 2;
        if (d < bd) { bd = d; best = i; }
      }
      own.set(x, y, `p${best}`);
    }
  const id = (code) => `p${PROVINCES.findIndex((p) => p[0] === code)}`;
  const [ix, iy] = proj(2.95, 39.65).map(Math.round);
  own.rect(ix - 3, iy, 6, 3, id('IB')).rect(ix - 2, iy - 1, 4, 5, id('IB')).rect(ix + 6, iy - 2, 2, 1, id('IB')).rect(ix - 9, iy + 5, 2, 2, id('IB'));
  for (const code of ['CE', 'ML']) {
    const p = PROVINCES.find((q) => q[0] === code), [x, y] = proj(p[1], p[2]).map(Math.round);
    own.rect(x, y, 2, 2, id(code));
  }
  // The Canary Islands, in the corner where every Spanish map keeps them.
  own.rect(50, 50, 2, 2, id('TF')).rect(54, 48, 3, 3, id('TF')).set(52, 53, id('TF')).rect(59, 50, 3, 3, id('GC')).rect(64, 49, 2, 3, id('GC')).rect(66, 46, 2, 2, id('GC'));
  return own;
}

const OWN = owners();

function choropleth(col) {
  const sorted = PROVINCES.map((p) => p[col]).sort((a, b) => a - b);
  const tone = PROVINCES.map((p) => {
    const q = sorted.indexOf(p[col]) / (sorted.length - 1);
    return q > 0.97 ? 'g7' : q > 0.8 ? 'g6' : q > 0.6 ? 'g5' : q > 0.35 ? 'g4' : q > 0.15 ? 'g3' : 'g2';
  });
  const g = new Grid(157, 62);
  for (let y = 0; y < 62; y++)
    for (let x = 0; x < 157; x++) {
      const o = OWN.get(x, y);
      if (!o) continue;
      const edge = [OWN.get(x + 1, y), OWN.get(x, y + 1)].some((n) => n && n !== o);
      g.set(x, y, edge ? 'g0' : tone[Number(o.slice(1))]);
    }
  return g;
}

export function badDrivers(T, m) {
  const n = MEASURES.length, total = n * STEP;
  const bg = new Grid(157, 62).rect(0, 0, 157, 62, 'g0');
  for (let x = 6; x < 157; x += 12) for (let y = 5; y < 54; y += 12) bg.set(x, y, 'g2');
  let s = bg.svg(T);

  // Three maps, each wiping over the previous one behind a scan line.
  const W = 72, H = 56;
  const maps = MEASURES.map(([, col]) => choropleth(col).svg(T));
  s += `<g>${maps[0]}</g>`;
  const wipe = (body, start, end) => {
    const p = (t) => Math.min(1, Math.max(0, (t - start) / SHIFT));
    const outer = m.sample(total, 24, (t) => `transform:translateX(${t >= start && t < end ? Math.round(-W + W * p(t)) : -W}px)`);
    const inner = m.sample(total, 24, (t) => `transform:translateX(${t >= start && t < end ? Math.round(W - W * p(t)) : W}px)`);
    return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><g class="${outer}" style="transform:translateX(-${W}px)"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><g class="${inner}" style="transform:translateX(${W}px)">${body}</g></svg></g></svg>`;
  };
  s += wipe(maps[1], STEP - SHIFT, total) + wipe(maps[2], 2 * STEP - SHIFT, total);
  s += wipe(`<rect width="${W}" height="${H}" fill="${T.g0}"/>${maps[0]}`, total - SHIFT, total);
  const scan = m.sample(total, 24, (t) => {
    const u = (t % STEP) - (STEP - SHIFT);
    return `transform:translateX(${u < 0 ? -3 : Math.round((u / SHIFT) * W)}px)`;
  });
  s += `<g class="${scan}" style="transform:translateX(-3px)"><path fill="${T.g7}" d="M0 0h1v${H}h-1z"/><path fill="${T.g7}" opacity=".25" d="M-4 0h4v${H}h-4z"/></g>`;

  // A pin on whoever leads.
  const lead = MEASURES.map(([, col]) => PROVINCES.reduce((a, p) => (p[col] > a[col] ? p : a)));
  const pin = new Grid(7, 10).sprite(['.ooooo.', 'onnnnno', 'onngnno', 'onnnnno', '.onnno.', '..ono..', '...o...'], 0, 0, { o: 'out', n: 'n7', g: 'g6' });
  const spots = lead.map((p) => proj(p[1], p[2]).map(Math.round));
  const pinAt = m.sample(total, 24, (t) => {
    const k = Math.floor(t / STEP), u = t % STEP, [x, y] = spots[k];
    const fall = Math.min(1, u / 0.25), hop = u > 0.25 && u < 0.5 ? Math.round(3 * Math.sin(((u - 0.25) / 0.25) * Math.PI)) : 0;
    return at(x - 3, Math.round(y - 7 - 40 * (1 - fall) ** 1.5) - hop) + `;opacity:${u < STEP - SHIFT ? 1 : 0}`;
  });
  s += `<g class="${pinAt}" style="${at(spots[0][0] - 3, spots[0][1] - 7)}">${pin.svg(T)}</g>`;

  // Measure on screen.
  const bx = 76, bw = 76;
  const head = new Grid(157, 62).rect(bx, 3, bw, 9, 'n3').rect(bx + 1, 4, bw - 2, 7, 'bg');
  s += head.svg(T);
  MEASURES.forEach(([label], k) => {
    const g = new Grid(157, 62).textCenter(label, bx + bw / 2, 5, 'g6');
    s += `<g class="${m.windows(total, [[k * STEP, (k + 1) * STEP]])}"${k ? ' opacity="0"' : ''}>${g.svg(T)}</g>`;
  });

  // Ranking: licence plates that overtake each other.
  const rank = MEASURES.map(([, col]) => [...PROVINCES].sort((a, b) => b[col] - a[col]));
  const cast = PROVINCES.filter((p) => rank.some((r) => r.indexOf(p) < 5));
  const row = 7.6, y0 = 14, bar = 57, tr = 0.5;
  const pos = (p, k) => Math.min(5.4, rank[k].indexOf(p)) * row;
  const len = (p, k) => Math.max(2, Math.round((p[MEASURES[k][1]] / rank[k][0][MEASURES[k][1]]) * bar));
  let bars = '';
  cast.forEach((p, i) => {
    // Half of every overtaking happens before the measure changes, and half after.
    const now = (f, t) => {
      const k = Math.floor(t / STEP), u = t - k * STEP, [a, b] = u > STEP - tr / 2 ? [f(p, k), f(p, (k + 1) % n)] : [f(p, (k + n - 1) % n), f(p, k)];
      return lerp(a, b, ease.inOut(clamp(u > STEP - tr / 2 ? (u - STEP + tr / 2) / tr : 0.5 + u / tr)));
    };
    const yc = m.sample(total, FPS, (t) => `transform:translateY(${+now(pos, t).toFixed(1)}px)`);
    const xc = m.sample(total, FPS, (t) => `transform:translateX(${Math.round(now(len, t)) - bar}px)`);
    const pl = new Grid(14, 7).rect(0, 0, 14, 7, 'n6').rect(1, 1, 12, 5, 'n7').textCenter(p[0], 7, 1, 'bg');
    bars += `<g class="${yc}" style="transform:translateY(${pos(p, 0).toFixed(1)}px)">${pl.svg(T)}<svg x="15" y="1" width="${bar}" height="5" viewBox="0 0 ${bar} 5"><g class="${xc}" style="transform:translateX(${len(p, 0) - bar}px)"><path fill="${i % 2 ? T.g5 : T.g4}" d="M0 0h${bar}v5h-${bar}z"/><path fill="${T.g6}" d="M${bar - 2} 0h2v5h-2z"/></g></svg></g>`;
  });
  s += `<svg x="${bx}" y="${y0}" width="${bw}" height="38" viewBox="0 0 ${bw} 38">${bars}</svg>`;

  // And the traffic: one car keeps its lane, the other one does not.
  const road = new Grid(157, 62).rect(0, 55, 157, 7, 'n1').rect(0, 55, 157, 1, 'n3');
  s += road.svg(T);
  const lane = new Grid(120, 1);
  for (let x = 0; x < 120; x += 10) lane.rect(x, 0, 5, 1, 'n4');
  s += lane.svg(T, 0, 58);
  const car = (body, body2) => new Grid(13, 7).sprite(CAR, 0, 0, { o: 'out', g: 'lens', G: 'skin2', b: body, h: 'n7', k: body2 });
  const good = m.slide(-14, 110, 12.4);
  s += `<g transform="translate(0 53)"><g class="${good}" style="transform:translateX(26px)">${car('n5', 'n3').svg(T)}</g></g>`;
  const bad = m.sample(6, 20, (t) => {
    const x = -16 + t * 32 + 7 * Math.sin(t * 4.2), y = Math.round(1.9 * Math.sin(t * 5.3));
    return at(Math.round(x), y) + `;opacity:${x < 100 ? 1 : 0}`;
  });
  s += `<g transform="translate(0 54)"><g class="${bad}" style="${at(58, 0)}">${car('shirt', 'n3').svg(T)}<path class="${m.keys(0.5, [[0, 'opacity:1'], [0.25, 'opacity:0']])}" fill="${T.n6}" d="M-3 5h2v1h-2zM-6 3h2v1h-2z"/></g></g>`;
  if (textWidth(MEASURES[1][0]) > bw - 4) throw new Error('measure too long');
  return s;
}
