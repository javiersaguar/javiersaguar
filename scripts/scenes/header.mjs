// Header: a platform level over Madrid. The player hops along the letters of
// the name, collects data blocks, slides down the flag and uploads himself.
import { HEADER } from '../content.mjs';
import { advances, glyph, textWidth } from '../engine/font.mjs';
import { Grid, rectPath } from '../engine/grid.mjs';
import { FPS, Motion, at, later, rand } from '../engine/motion.mjs';
import { Actor, Strip, rotate } from '../engine/actor.mjs';
import { border, doc, panel, px, pxWidth, r2, sans, view } from '../engine/svg.mjs';
import { hero } from '../art/hero.mjs';
import { clouds, stars, stripedDisc } from '../art/sky.mjs';
import { fireworks } from '../art/fireworks.mjs';
import * as M from '../art/madrid.mjs';

const U = 3; // one scene pixel
const B = 4; // one block of the name, in scene pixels
const CUBE = [
  ['..aa..', '.awwa.', 'aawaaa', 'aaaaaa', '.adda.', '..aa..'],
  ['..aa..', '..wa..', '.awaa.', '.aaaa.', '..da..', '..aa..'],
  ['..aa..', '..aa..', '..wa..', '..aa..', '..da..', '..aa..'],
  ['..aa..', '..aa..', '.aawa.', '.aaaa.', '..dd..', '..aa..'],
];
const CUBE_INK = { a: 'g6', w: 'g7', d: 'g5' };
// Column where the player lands on every letter. V has two prongs, so he uses both.
const LAND = { J: [3.5], A: [2], V: [0.5, 4.5], I: [1.5], E: [2], R: [1.5], S: [2.5], G: [2.5], U: [0.5, 3.5] };

export function header(T, { mobile = false } = {}) {
  const m = new Motion();
  const W = mobile ? 480 : 960;
  const pw = W - 8;
  const sw = Math.floor((pw - 4) / U);
  const lines = mobile ? HEADER.name : [HEADER.name.join(' ')];
  const top = mobile ? 72 : 68; // where the first line of letters starts
  const lineGap = 26;
  const ground = top + 5 * B + (lines.length - 1) * lineGap;
  const sh = ground + 12;
  const intro = 1.5;
  let scene = '';

  // Sky ------------------------------------------------------------------
  const disc = stripedDisc(mobile ? 24 : 30, 'g3', 'g3');
  const dx = mobile ? 92 : 196, dy = mobile ? 14 : 16;
  if (T.night) scene += stars(T, m, sw, ground - 16, mobile ? 34 : 70);
  scene += `<g transform="translate(${dx} ${dy})">${disc.svg(T)}</g>`;
  scene += clouds(T, m, sw, mobile
    ? [[26, 2.2, 1, 20], [38, 3.4, 0, 96]]
    : [[20, 2.2, 1, 40], [33, 3.2, 0, 150], [25, 2.7, 2, 262]], { b: 'g1', s: 'g0' });
  if (T.night) {
    const streak = new Grid(14, 7);
    for (let i = 0; i < 7; i++) streak.rect(12 - i * 2, i, 2, 1, i > 4 ? 'g7' : i > 2 ? 'g5' : 'g3');
    const fall = m.sample(11, 24, (t) => (t < 0.5 ? `${at(Math.round(sw * 0.45 - t * 110), Math.round(4 + t * 55))};opacity:1` : 'transform:none;opacity:0'));
    scene += `<g class="${fall}" opacity="0" style="${later(3)}">${streak.svg(T)}</g>`;
  }

  // City -----------------------------------------------------------------
  const base = ground - 10;
  const city = new Grid(sw + 16, ground + 1);
  const far = { wall: 'g1', shade: 'g0', edge: 'g2', lit: 'lit1', sky: 'bg' };
  const near = { wall: 'g2', shade: 'g1', edge: 'g3', lit: 'lit2', hole: 'g0' };
  if (mobile) {
    M.faro(city, 0, base, far);
    M.telefonica(city, 18, base, near);
    M.metropolis(city, 45, base, near);
    M.piruli(city, 68, base, far);
    M.kio(city, 84, base, { ...far, edge: 'g3' });
    M.cuatroTorres(city, 116, base, far);
  } else {
    M.faro(city, 2, base, far);
    M.plazaEspana(city, 20, base, far);
    M.capitol(city, 63, base, near);
    M.telefonica(city, 84, base, near);
    M.metropolis(city, 113, base, near);
    M.alcala(city, 141, base, { wall: 'g3', shade: 'g2', edge: 'g4', hole: 'g1' });
    M.piruli(city, 193, base, far);
    M.kio(city, 209, base, { ...far, edge: 'g3' });
    M.cuatroTorres(city, 266, base, far);
  }
  // Windows that switch on and off, taken from the ones already lit.
  const lit = [];
  for (let y = 0; y < base; y++) for (let x = 0; x < city.w; x++) if (['lit1', 'lit2'].includes(city.get(x, y)) && city.get(x, y - 1) !== city.get(x, y)) lit.push([x, y]);
  const lamps = [0, 1, 2, 3].map((k) => {
    const g = new Grid(city.w, city.h);
    lit.forEach(([x, y], i) => {
      if (rand(i, 77) < 0.42 && Math.floor(rand(i, 78) * 4) === k) g.set(x, y, k === 3 ? 'g1' : 'g6').set(x, y + 1, k === 3 ? 'g1' : 'g6');
    });
    return g;
  });
  const lampOn = m.windows(9, [[0.8, 3.1], [5.2, 7.7]]);

  // Trees of the Retiro between the city and the letters.
  const trees = new Grid(sw + 24, 18);
  for (let x = -4; x < trees.w; x += 5) {
    const r = 4 + Math.floor(rand(x + 50, 5) * 4);
    trees.disc(x + rand(x + 50, 6) * 4, 14, r, 'g1');
  }
  trees.rect(0, 14, trees.w, 4, 'g1');
  for (let i = 0; i < trees.w / 3; i++) {
    const x = Math.floor(rand(i, 91) * trees.w), y = 7 + Math.floor(rand(i, 92) * 8);
    if (trees.get(x, y) && trees.get(x, y - 1)) trees.set(x, y, 'g2');
  }

  // The name -------------------------------------------------------------
  const letters = [];
  lines.forEach((line, li) => {
    const adv = advances(line);
    const x0 = mobile ? Math.round((sw - textWidth(line) * B) / 2) - 2 : 15;
    [...line].forEach((ch, i) => {
      if (ch === ' ') return;
      const cells = [];
      glyph(ch).forEach((row, r) => [...row].forEach((c, k) => c === '#' && cells.push([k, r])));
      letters.push({ ch, line: li, x: x0 + adv[i] * B, y: top + li * lineGap, cells });
    });
  });
  const path = letters.filter((l) => l.line === 0);

  // The player's script --------------------------------------------------
  const poleX = sw - 40, rackX = sw - 26;
  const a = new Actor(path[0].x + LAND[path[0].ch][0] * B, top, 'idle');
  const hits = [];
  a.hide(0.3).hold(0.14, 'ghost').hold(0.5, 'idle').hold(0.12, 'blink').hold(0.3, 'idle');
  path.forEach((l, i) => {
    LAND[l.ch].forEach((c, k) => {
      if (i === 0 && k === 0) hits.push({ l, t: a.t - 0.2, x: a.x });
      else {
        const x = l.x + c * B, far2 = Math.abs(x - a.x) > 24;
        a.hop(x, top, { h: far2 ? 19 : k ? 9 : 12, dt: far2 ? 0.62 : 0.42, spin: far2 });
        if (k === 0) hits.push({ l, t: a.t, x });
      }
      a.hold(0.09, 'land');
    });
  });
  const flagY = top - 22;
  let slideAt = 0, winAt;
  if (mobile) {
    // No room for a flag: he lands on the roof of the server.
    a.hop(rackX + 11, ground - 40, { h: 14, dt: 0.55 });
    winAt = a.t;
    a.hold(1.5, (s) => (Math.floor(s * 5) % 2 ? 'cheer' : 'cheer2'));
  } else {
    a.hop(poleX - 5, flagY + 8, { h: 12, dt: 0.5 });
    slideAt = a.t;
    a.seg(0.75, (p) => ({ y: flagY + 8 + (ground - 4 - flagY - 8) * p, pose: 'slide' }));
    a.hop(poleX + 4, ground, { h: 5, dt: 0.26 });
    winAt = a.t;
    a.hold(1.5, (s) => (Math.floor(s * 5) % 2 ? 'cheer' : 'cheer2'));
    a.walk(rackX + 11, { speed: 26 });
  }
  const upAt = a.t;
  a.hold(0.12, 'ghost').hide(2.6);
  const T0 = a.t;

  // Everything that reacts to the player replays the same keyframes later on.
  const press = m.keys(T0, [[0, 'transform:translateY(1px)'], [0.12, 'transform:none']]);
  const flash = m.keys(T0, [[0, 'opacity:1'], [0.3, 'opacity:.55'], [0.42, 'opacity:.25'], [0.54, 'opacity:0']]);
  const drop = m.sample(0.4, FPS, (t) => `transform:translateY(${t < 0.3 ? Math.round(-60 * (1 - (t / 0.3) ** 1.8)) : t < 0.35 ? -2 : 0}px);opacity:${t < 0.05 ? 0 : 1}`, { once: true });

  let name = '';
  const shadow = new Grid(sw, sh);
  for (const l of letters) for (const [c, r] of l.cells) shadow.rect(l.x + c * B + 2, l.y + r * B + (l.line === lines.length - 1 && r === 4 ? 0 : 2), B, B, 'g4');
  const shadowIn = m.keys(0.6, [[0, 'opacity:0'], [0.6, 'opacity:1']], { once: true, delay: 1.1 });
  name += `<g class="${shadowIn}">${shadow.svg(T)}</g>`;
  letters.forEach((l, i) => {
    const hit = hits.find((h) => h.l === l);
    const groups = [[], [], []];
    l.cells.forEach(([c, r], k) => groups[Math.floor(rand(i, k, 3) * 3)].push([l.x + c * B, l.y + r * B]));
    const bricks = groups
      .map((cells, k) => {
        if (!cells.length) return '';
        const main = rectPath(cells.map(([x, y]) => [x, y, B, B]));
        const edge = rectPath(cells.flatMap(([x, y]) => [[x, y + B - 1, B, 1], [x + B - 1, y, 1, B - 1]]));
        const d = 0.05 + i * 0.06 + k * 0.11 + rand(i, k, 9) * 0.1;
        return `<g class="${drop}" style="${later(d)}"><path fill="${T.ink}" d="${main}"/><path fill="${T.ink2}" d="${edge}"/></g>`;
      })
      .join('');
    const glow = rectPath(l.cells.map(([c, r]) => [l.x + c * B, l.y + r * B, B, B]));
    name += hit
      ? `<g class="${press}" style="${later(intro + hit.t)}">${bricks}<path class="${flash}" style="${later(intro + hit.t)}" opacity="0" fill="${T.g6}" d="${glow}"/></g>`
      : bricks;
  });

  // Data blocks above the letters.
  const cubes = new Strip(6, 6);
  CUBE.forEach((f, i) => cubes.add(`c${i}`, new Grid(6, 6).sprite(f, 0, 0, CUBE_INK)));
  const spin = m.keys(0.8, [0, 1, 2, 3].map((i) => [i * 0.2, `transform:translateX(${cubes.x(`c${i}`)}px)`]));
  const back = 6.6;
  const take = m.keys(T0, [
    [0, 'transform:translateY(-3px);opacity:1'], [0.06, 'transform:translateY(-7px);opacity:1'], [0.12, 'transform:translateY(-10px);opacity:1'],
    [0.2, 'transform:translateY(-12px);opacity:1'], [0.3, 'transform:translateY(-12px);opacity:0'],
    [back, 'transform:translateY(-3px);opacity:1'], [back + 0.1, 'transform:none;opacity:1'],
  ]);
  const popIn = m.keys(0.3, [[0, 'opacity:0'], [0.3, 'opacity:1']], { once: true });
  let coins = '';
  hits.forEach((h, i) => {
    coins += `<g class="${popIn}" style="${later(1.1 + i * 0.05)}"><g transform="translate(${Math.round(h.x) - 3} ${top - 11})"><g class="${take}" style="${later(intro + h.t)}">${cubes.svg(T, spin, 'c0')}</g></g></g>`;
  });

  // Flag, server and fireworks ------------------------------------------
  const prop = new Grid(sw, ground + 1);
  if (!mobile) {
    prop.rect(poleX, flagY, 1, ground - flagY, 'n6').rect(poleX + 1, flagY, 1, ground - flagY, 'n4');
    prop.rect(poleX - 1, flagY - 3, 4, 3, 'g6').rect(poleX - 3, ground - 2, 8, 2, 'n4');
  }
  const rk = { x: rackX, y: ground - 40, w: 23, h: 40 };
  prop.rect(rk.x, rk.y, rk.w, rk.h, 'n3').frame(rk.x, rk.y, rk.w, rk.h, 'n5').rect(rk.x + 2, rk.y + 2, rk.w - 4, 9, 'n1');
  prop.rect(rk.x + 6, ground - 26, 11, 26, 'n1').frame(rk.x + 5, ground - 27, 13, 27, 'n5').rect(rk.x + 6, ground - 1, 11, 1, 'g5');
  for (const y of [ground - 23, ground - 17, ground - 11, ground - 5]) prop.rect(rk.x + 2, y, 2, 1, 'n1').rect(rk.x + 19, y, 2, 1, 'n1');
  prop.rect(rk.x + 3, rk.y - 4, 1, 4, 'n5').rect(rk.x + 19, rk.y - 6, 1, 6, 'n5');
  const leds = [0, 1, 2].map((k) => {
    const g = new Grid(rk.w, rk.h);
    for (let i = 0; i < 7; i++) if (i % 3 === k) g.rect(3 + i * 2 + (i > 6 ? 1 : 0), 4 + (i % 2) * 3, 1, 1, 'g6');
    [2, 19].forEach((x, s) => [17, 23, 29, 35].forEach((y, r) => (r + s) % 3 === k && g.set(x + (k % 2), y, 'g6')));
    return g;
  });
  const ledOn = m.keys(1.2, [[0, 'opacity:1'], [0.3, 'opacity:.15'], [0.5, 'opacity:1'], [0.9, 'opacity:.15']]);
  let props = prop.svg(T);
  props += `<g transform="translate(${rk.x} ${rk.y})">${leds.map((g, i) => `<g class="${ledOn}" style="${later(-i * 0.4)}">${g.svg(T)}</g>`).join('')}</g>`;
  // Upload: the progress bar on the rack fills up while the player is away.
  const bar = m.sample(T0, 12, (t) => {
    const p = (t - upAt) / 2;
    return `transform:translateX(${p < 0 || p > 1.2 ? -17 : Math.round(-17 + 17 * Math.min(1, p))}px)`;
  }, { delay: intro });
  props += `<svg x="${rk.x + 3}" y="${rk.y + 9}" width="17" height="1" viewBox="0 0 17 1"><rect class="${bar}" style="transform:translateX(-17px)" width="17" height="1" fill="${T.g7}"/></svg>`;
  const flagArt = [
    ['aaaaaaaa...', 'aaaaaaaaaaa', 'aaobbobaaaa', 'aaobobbaaaa', 'aaaaaaaaaaa', '...aaaaaaaa'],
    ['...aaaaaaaa', 'aaaaaaaaaaa', 'aaobbobaaaa', 'aaobobbaaaa', 'aaaaaaaaaaa', 'aaaaaaaa...'],
  ].map((f) => new Grid(11, 6).sprite(f, 0, 0, { a: 'g6', o: 'bg', b: 'g6' }));
  const flags = new Strip(11, 6).add('a', flagArt[0]).add('b', flagArt[1]);
  const wave = m.keys(0.7, [[0, `transform:translateX(${flags.x('a')}px)`], [0.35, `transform:translateX(${flags.x('b')}px)`]]);
  const raise = m.sample(T0, 20, (t) => {
    const p = (t - slideAt) / 0.75;
    return `transform:translateY(${Math.round(p < 0 || t > T0 - 0.8 ? ground - flagY - 12 : (ground - flagY - 12) * (1 - Math.min(1, p)))}px)`;
  }, { delay: intro, hold: true });
  if (!mobile) props += `<g transform="translate(${poleX + 2} ${flagY})"><g class="${raise}">${flags.svg(T, wave, 'a')}</g></g>`;

  const shots = mobile ? [[118, 6, 0], [92, 22, 0.35], [126, 26, 0.75], [104, 2, 1.1]] : [[258, 4, 0], [226, 14, 0.3], [284, 20, 0.6], [200, 2, 0.9], [262, 24, 1.15]];
  const party = fireworks(T, m, T0, shots.map(([x, y, d]) => [x, y, intro + winAt + d]));

  // The player ------------------------------------------------------------
  const strip = new Strip(26, 26);
  for (const p of ['idle', 'run1', 'run2', 'run3', 'run4', 'jump', 'fall', 'land', 'slide']) strip.add(p, hero(p, { tilt: p.startsWith('run') ? 1 : 0, bob: p === 'run2' || p === 'run4' ? -1 : 0 }));
  strip.add('blink', hero('idle', { face: 'blink' }));
  strip.add('cheer', hero('cheer', { face: 'happy' })).add('cheer2', hero('jump', { face: 'happy', bob: -1 }));
  const white = new Grid(22, 26);
  white.blit(hero('idle'), 0, 0, { recolor: 'g7' });
  strip.add('ghost', white);
  for (let q = 0; q < 4; q++) strip.add(`spin${q}`, rotate(hero('jump'), q));
  const player = a.bake(m, strip, T, { delay: intro, rest: { x: hits[0].x, y: top, pose: 'idle' } });

  // Landing dust and the beam that brings him in.
  const dust = new Strip(20, 4);
  [[8, 11], [5, 14], [2, 17]].forEach(([l, r], i) => dust.add(`d${i}`, new Grid(20, 4).rect(l - 1, 2 - i, 2, 2 - (i > 1 ? 1 : 0), i > 1 ? 'n4' : 'n6').rect(r, 2 - i, 2, 2 - (i > 1 ? 1 : 0), i > 1 ? 'n4' : 'n6')));
  const puff = m.keys(T0, [0, 1, 2].map((i) => [i * 0.07, `transform:translateX(${dust.x(`d${i}`)}px)`]));
  const puffOn = m.keys(T0, [[0, 'opacity:1'], [0.21, 'opacity:0']]);
  const puffs = hits
    .slice(1)
    .map((h) => `<g transform="translate(${Math.round(h.x) - 10} ${top - 4})"><g class="${puffOn}" opacity="0" style="${later(intro + h.t)}"><svg width="20" height="4" viewBox="0 0 20 4"><g class="${puff}" style="${later(intro + h.t)}">${dust.sheet().svg(T)}</g></svg></g></g>`)
    .join('');
  const beamX = Math.round(hits[0].x);
  const beam = [[11, 0.05, 0.13, 'g4'], [7, 0.1, 0.36, 'g6'], [3, 0.16, 0.42, 'g7']]
    .map(([w, on, off, c]) => `<rect class="${m.windows(T0, [[on, off]], { delay: intro })}" opacity="0" x="${beamX - Math.floor(w / 2)}" y="0" width="${w}" height="${top}" fill="${T[c]}"/>`)
    .join('');

  // Ground: grass, bricks and a pipeline that never stops ------------------
  const floor = new Grid(sw, 13);
  floor.rect(0, 1, sw, 1, 'g6').rect(0, 2, sw, 1, 'g5').rect(0, 3, sw, 10, 'g2');
  for (let x = 0; x < sw; x++) {
    if (rand(x, 61) > 0.8) floor.set(x, 0, 'g5');
    if (rand(x, 62) > 0.55) floor.set(x, 3, 'g4');
  }
  for (let r = 0; r < 3; r++) {
    floor.rect(0, 5 + r * 3 + (r > 1 ? 0 : 0), sw, 1, 'g1');
    for (let x = (r % 2) * 5; x < sw; x += 10) floor.rect(x, 3 + r * 3, 1, 3, 'g1');
  }
  floor.rect(0, 7, sw, 3, 'bg').rect(0, 6, sw, 1, 'g3').rect(0, 10, sw, 1, 'g3');
  const packet = new Grid(48, 3);
  [[2, 4, 'g6'], [12, 2, 'g5'], [18, 5, 'g4'], [30, 3, 'g6'], [40, 4, 'g5']].forEach(([x, w, c]) => packet.rect(x, 1, w, 1, c));
  const flow = m.slide(-48, 0, 2.4);
  let packets = '';
  for (let x = 0; x < sw + 48; x += 48) packets += `<use href="#pk" x="${x}"/>`;
  const floorSvg = `<g transform="translate(0 ${ground - 1})">${floor.svg(T)}<g transform="translate(0 7)"><g class="${flow}">${packets}</g></g></g>`;

  // The camera follows the player: near things move more than far ones.
  const pan = (amount) =>
    m.sample(T0, 10, (t) => {
      const s = a.at(t);
      const p = t > upAt ? 1 - Math.min(1, (t - upAt) / 2.4) : (s.x - hits[0].x) / (rackX - hits[0].x);
      return `transform:translateX(${Math.round(amount * (0.5 - p))}px)`;
    }, { delay: intro, hold: true });
  scene += `<g class="${pan(6)}"><g transform="translate(-6 0)">${city.svg(T)}${lamps.map((g, i) => `<g class="${lampOn}" opacity="0" style="${later(-i * 2.3)}">${g.svg(T)}</g>`).join('')}</g></g>`;
  scene += party;
  scene += `<g class="${pan(14)}"><g transform="translate(-10 ${ground - 17})">${trees.svg(T)}</g></g>`;
  scene += props + floorSvg + name + coins + beam + puffs + player;

  // Interface --------------------------------------------------------------
  const y0 = 2 + sh * U;
  const x0 = mobile ? 24 : 48;
  let ui = px(HEADER.role, x0, mobile ? 24 : 28, mobile ? 2.5 : 3, T.acc);
  // Block counter: a reel of numbers that turns with every block.
  const cu = mobile ? 2.5 : 3, right = pw - x0;
  const digits = [...Array(hits.length + 1).keys()].map((n) => String(n).padStart(2, '0'));
  const reel = m.keys(T0, [[0, 'transform:none'], ...hits.map((h, i) => [h.t, `transform:translateY(${-(i + 1) * 8}px)`])], { delay: intro });
  const numW = pxWidth('00', 1);
  ui += `<svg x="${right - numW * cu}" y="${mobile ? 24 : 28}" width="${numW * cu}" height="${5 * cu}" viewBox="0 0 ${numW} 5" shape-rendering="crispEdges"><g class="${reel}">${digits.map((d, i) => px(d, 0, i * 8, 1, T.ink)).join('')}</g></svg>`;
  ui += view(right - numW * cu - 8 * cu, (mobile ? 24 : 28) - cu / 2, 6, 6, cu, new Grid(6, 6).sprite(CUBE[0], 0, 0, CUBE_INK).svg(T));

  // Subtitle and typed lines.
  let y = y0 + (mobile ? 34 : 36);
  if (mobile) {
    const [l1, l2] = HEADER.subtitle.split(' · ');
    ui += sans(l1, x0, y, 18, T.ink2) + sans(l2, x0, y + 24, 18, T.ink2);
    y += 24;
  } else ui += sans(HEADER.subtitle, x0, y, 19, T.ink2);
  y += mobile ? 20 : 19;
  ui += typed(T, m, HEADER.typed, x0, y, mobile ? 2.5 : 4, right);
  y += mobile ? 34 : 42;
  HEADER.bars.forEach((label, i) => {
    const bx = mobile ? x0 : x0 + i * 440, by = mobile ? y + i * 42 : y;
    ui += skillBar(T, m, label, bx, by, mobile ? 408 : 400, i);
  });
  const ph = y + (mobile ? 84 : 42) + (mobile ? 18 : 22);
  const H = Math.round(ph) + 8;

  const defs = `<g id="pk">${packet.svg(T)}</g>`;
  const body = panel(T, 0, 0, pw, H - 8) + view(2, 2, sw, sh, U, scene) + border(T, 0, 0, pw, H - 8) + ui;
  return doc({ w: W, h: H, title: HEADER.alt, css: String(m), defs, body });
}

/** Lines typed and erased one after another behind a cover that slides away. */
export function typed(T, m, lines, x, y, unit, right) {
  const on = 0.07, hold = 2.1, off = 0.028, gap = 0.35;
  const plan = [];
  let t = 0;
  for (const line of lines) {
    plan.push({ line, start: t });
    t += line.length * on + hold + line.length * off + gap;
  }
  const total = t;
  const lx = x + (textWidth('>') + 2) * unit;
  const bh = 5 * unit + 4;
  let s = '';
  const caret = m.keys(1, [[0, 'opacity:1'], [0.5, 'opacity:0']]);
  plan.forEach(({ line, start }, i) => {
    const w = textWidth(line);
    // Long lines shrink to fit narrow panels.
    const u = Math.min(unit, (right - lx - unit * 2) / (w + 2));
    const adv = [...advances(line), w + 1];
    const n = line.length;
    const frames = [[0, 'transform:none']];
    for (let k = 1; k <= n; k++) frames.push([start + k * on, `transform:translateX(${Math.round(adv[k] * u * 100) / 100}px)`]);
    const wipe = start + n * on + hold;
    for (let k = n - 1; k >= 0; k--) frames.push([wipe + (n - k) * off, `transform:translateX(${Math.round(adv[k] * u * 100) / 100}px)`]);
    const cover = m.keys(total, frames);
    const end = i + 1 < plan.length ? plan[i + 1].start : total;
    const show = m.keys(total, start === 0 ? [[0, 'opacity:1'], [end, 'opacity:0']] : [[0, 'opacity:0'], [start, 'opacity:1'], ...(end < total ? [[end, 'opacity:0']] : [])]);
    const dy = ((unit - u) * 5) / 2;
    s +=
      `<g class="${show}"${i ? ' opacity="0"' : ''}>${px(line, 0, 2 + dy, u, T.ink)}` +
      `<g class="${cover}" style="transform:translateX(${i ? 0 : adv[n] * u}px)">` +
      `<rect x="${r2(-unit / 2)}" width="${right - lx + unit}" height="${bh}" fill="${T.bg}"/>` +
      `<rect class="${caret}" width="${unit + 2}" height="${bh}" fill="${T.acc}"/></g></g>`;
  });
  return px('>', x, y, unit, T.acc) + `<svg x="${lx}" y="${y - 2}" width="${right - lx}" height="${bh}" viewBox="0 0 ${right - lx} ${bh}">${s}</svg>`;
}

/** Twenty cells that charge once and then stay full, with energy running through. */
function skillBar(T, m, label, x, y, width, i) {
  const n = 20, gap = 4, w = (width - gap * (n - 1)) / n, h = 14, top = y + 18;
  const cells = [...Array(n).keys()].map((k) => [x + k * (w + gap), top, w, h]);
  const all = rectPath(cells);
  const id = `bar${i}`;
  const cover = m.keys(2.2, [...Array(n + 1).keys()].map((k) => [0.1 + k * 0.1, `transform:translateX(${Math.round(k * (w + gap) * 10) / 10}px)`]).map((f, k) => (k ? f : [0, 'transform:none'])), { once: true, delay: 0.5 + i * 0.2 });
  const run = m.keys(3.4, [...Array(n + 6).keys()].map((k) => [k * 0.05, `transform:translateX(${Math.round((k - 3) * (w + gap) * 10) / 10}px)`]).concat([[(n + 6) * 0.05, `transform:translateX(${-width}px)`]]));
  return (
    px(label, x, y, 2, T.ink2) +
    `<clipPath id="${id}"><path d="${all}"/></clipPath>` +
    `<path fill="${T.line}" d="${all}"/>` +
    `<g clip-path="url(#${id})">` +
    `<rect x="${x}" y="${top}" width="${width}" height="${h}" fill="${T.acc}"/>` +
    `<rect x="${x}" y="${top}" width="${width}" height="3" fill="${T.g7}" opacity=".55"/>` +
    `<rect x="${x}" y="${top + h - 3}" width="${width}" height="3" fill="${T.g4}" opacity=".6"/>` +
    `<g class="${run}" style="transform:translateX(${-width}px)${i ? `;${later(1.7)}` : ''}"><rect x="${x}" y="${top}" width="${3 * (w + gap)}" height="${h}" fill="${T.g7}"/></g>` +
    `<g class="${cover}" style="transform:translateX(${width + gap}px)"><rect x="${x}" y="${top}" width="${width + 2}" height="${h}" fill="${T.line}"/></g>` +
    '</g>'
  );
}
