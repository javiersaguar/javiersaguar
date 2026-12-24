// Section titles. The dashed line of every title is a floor, and on each one
// the player does something that announces what comes next.
import { TITLES } from '../content.mjs';
import { advances, glyph, textWidth } from '../engine/font.mjs';
import { Grid, rectPath } from '../engine/grid.mjs';
import { FPS, Motion, at, later, rand } from '../engine/motion.mjs';
import { Actor, Strip } from '../engine/actor.mjs';
import { doc, mono } from '../engine/svg.mjs';
import { FRIEND, flip, hero } from '../art/hero.mjs';

const U = 3, H = 40, GROUND = 36; // scene pixels

const show = (m, total, spans, body, off = true) => `<g class="${m.windows(total, spans)}"${off ? ' opacity="0"' : ''}>${body}</g>`;
const RUN = ['run1', 'run2', 'run3', 'run4'];
const BACK = ['back1', 'back2', 'back3', 'back4'];

/** The player's sheet, facing both ways. */
function sheet(extra = {}) {
  const s = new Strip(26, 26);
  for (const p of ['idle', 'jump', 'fall', 'land']) s.add(p, hero(p));
  RUN.forEach((p, i) => s.add(p, hero(p, { tilt: 1, bob: i % 2 ? -1 : 0 })).add(BACK[i], flip(hero(p, { tilt: 1, bob: i % 2 ? -1 : 0 }))));
  s.add('blink', hero('idle', { face: 'blink' })).add('cheer', hero('cheer', { face: 'happy' })).add('cheer2', hero('jump', { face: 'happy', bob: -1 }));
  for (const [k, g] of Object.entries(extra)) s.add(k, g);
  return s;
}

const cheer = (s) => (Math.floor(s * 5) % 2 ? 'cheer' : 'cheer2');

/** About me: the character select screen. The cursor always ends on the same one. */
function select(T, m) {
  const total = 8.4, pitch = 25, mid = (i) => 13 + i * pitch;
  const hats = [
    [[[3, 6], [6, 0], [9, 5]], [[12, 5], [15, 0], [18, 6]]],
    [[[8, 4], [10.5, 0], [13, 4]]],
    null,
    [[[2, 6], [4, 1], [17, 1], [18, 5], [22, 6], [22, 8], [2, 8]]],
    [[[4, 6], [2, 0], [8, 4]], [[13, 4], [19, 0], [17, 6]], [[8, 4], [10.5, 1], [13, 4]]],
  ];
  const poses = ['idle', 'land', null, 'idle', 'push'];
  let s = '';
  for (let i = 0; i < 5; i++) {
    s += new Grid(130, H).rect(mid(i) - 9, GROUND - 1, 18, 1, i === 2 ? 'g5' : 'n4').svg(T);
    if (i === 2) continue;
    const g = hero(poses[i]);
    hats[i].forEach((p) => g.poly(p, 'out'));
    const dark = new Grid(22, 26).blit(g, 0, 0, { recolor: 'n2' }).textCenter('?', 11, 9, 'n4');
    s += dark.svg(T, mid(i) - 11, GROUND - 27);
  }
  // The cursor looks around and comes back.
  const tour = [2, 3, 4, 3, 2, 1, 0, 1, 2], dt = 0.24, t0 = 0.5, lock = t0 + tour.length * dt;
  const cur = new Grid(9, 8).text('1P', 0, 0, 'g6').rect(2, 5, 5, 1, 'g6').rect(3, 6, 3, 1, 'g6').rect(4, 7, 1, 1, 'g6');
  const spot = tour.flatMap((k, i) => [[t0 + i * dt, k, -1], [t0 + i * dt + 0.08, k, 0]]);
  const where = [[0, 2, 0], ...spot];
  for (let q = lock + 0.4; q < total; q += 0.5) where.push([q, 2, Math.round((q - lock) * 2) % 2 ? -1 : 0]);
  tour.forEach((k, i) => { if (k !== 2) s += show(m, total, [[t0 + i * dt, t0 + (i + 1) * dt]], `<path fill="${T.g6}" d="M${mid(k) - 9} ${GROUND - 1}h18v1h-18z"/>`); });
  s += show(m, total, [[lock - dt, total]], `<path fill="${T.g6}" d="M${mid(2) - 9} ${GROUND - 1}h18v1h-18z"/><path fill="${T.g6}" opacity=".13" d="M${mid(2) - 8} 0h16l3 ${GROUND - 1}h-22z"/>`, false);
  const strip = sheet({ wave: hero('wave', { face: 'happy' }), wave2: hero('idle', { face: 'happy' }), ghost: new Grid(22, 26).blit(hero('idle'), 0, 0, { recolor: 'g7' }) });
  const a = new Actor(mid(2), GROUND - 1);
  a.hold(1.2).hold(0.14, 'blink').hold(lock - 1.34 + 0.05, 'idle');
  for (let k = 0; k < 3; k++) a.hold(0.07, 'ghost').hold(0.07, 'idle');
  a.hold(3.6, (q) => (Math.floor(q * 4.5) % 2 ? 'wave' : 'wave2')).hold(0.7, 'idle').hold(0.12, 'blink');
  s += a.bake(m, strip, T, { total, ax: 13, rest: { x: mid(2), y: GROUND - 1, pose: 'wave' } });
  s += `<g class="${m.keys(total, where.map(([t, k, d]) => [t, at(mid(k) - 4, d + 1)]))}" style="${at(mid(2) - 4, 1)}">${cur.svg(T)}</g>`;
  // Hello.
  const say = new Grid(17, 14).rect(1, 0, 15, 11, 'out').rect(0, 1, 17, 9, 'out').rect(1, 1, 15, 9, 'paper').rect(3, 11, 3, 1, 'out').rect(3, 10, 2, 1, 'paper').rect(2, 11, 2, 1, 'out').rect(2, 12, 2, 1, 'out');
  say.rect(5, 3, 1, 2, 'pen').rect(11, 3, 1, 2, 'pen').set(4, 6, 'pen').rect(5, 7, 7, 1, 'pen').set(12, 6, 'pen');
  s += show(m, total, [[lock + 0.75, lock + 3.9]], `<g transform="translate(${mid(2) + 12} 3)"><g class="${m.keys(0.9, [[0, at(0, 0)], [0.45, at(0, 1)]])}">${say.svg(T)}</g></g>`, false);
  return { w: 126, body: s };
}

const ICON_INK = { '#': 'g6', '+': 'g3', w: 'g7', '-': 'g1' };
const ICONS = [
  ['.#######...', '.#+++++##..', '.#+www++##.', '.#+++++++#.', '.#+wwwww+#.', '.#+++++++#.', '.#+www+++ww', '.#++++++ww.', '.#++ww+ww#.', '.#+++www+#.', '.#####w###.'],
  ['...........', '....www....', '..#######..', '..#++#++#..', '.##++#++##.', '###########', '#w#w#w#w#w#', '###########', '#+w+###+w+#', '..w.....w..', '...........'],
  ['.....#.....', '....###....', '....#+#....', '....#+#....', '..###+###..', '###++w++###', '#####+#####', '....#+#....', '....#+#....', '...##+##...', '...#####...'],
  ['#####.#####', '#++++#++++#', '#+++www+++#', '#++w+++w++#', '#+wwwwwww+#', '#+www+www+#', '#+www+www+#', '.#wwwwwww#.', '..#+++++#..', '...##+##...', '.....#.....'],
  ['.....#.....', '....#+#....', '....#+#....', '...#+w+#...', '...#+w+#...', '..#++w++#..', '..#++w++#..', '.#+++++++#.', '.#+++w+++#.', '#+++++++++#', '###########'],
  ['...#####...', '..#+++++#..', '.#++++++w#.', '#++++++++w#', '#+++###+++#', '####www####', '#---###---#', '#---------#', '.#-------#.', '..#-----#..', '...#####...'],
];

/** Featured projects: six switches on the floor, one hologram for each project. */
function reveal(T, m) {
  const pitch = 18, x = (i) => 30 + i * pitch, w = 154;
  const a = new Actor(9, GROUND, 'idle');
  a.hold(0.6).walk(w - 11, { speed: 46 });
  const back0 = a.t;
  a.hold(2.6, cheer).hold(0.7, 'idle');
  const back = a.t;
  a.walk(9, { speed: 46, poses: BACK }).hold(1.1, 'idle');
  const total = a.t;
  let s = '';
  ICONS.forEach((rows, i) => {
    const on = 0.6 + (x(i) - 9) / 46, off = back + (w - 11 - x(i)) / 46;
    const g = new Grid(11, 11).sprite(rows, 0, 0, ICON_INK);
    s += new Grid(w, H).rect(x(i) - 6, GROUND - 1, 12, 1, 'n4').svg(T);
    s += show(m, total, [[on, off]], `<path fill="${T.g6}" d="M${x(i) - 6} ${GROUND - 1}h12v1h-12z"/><path fill="${T.g6}" opacity=".16" d="M${x(i) - 5} ${GROUND - 1}h10l3 -14h-16z"/>`, false);
    // Out of the floor, a little too far, and then it floats.
    const pos = m.sample(total, 20, (t) => {
      if (t < on || t >= off + 0.15) return `${at(0, 14)};opacity:0`;
      if (t >= off) return `${at(0, 8)};opacity:.5`;
      const p = (t - on) / 0.3;
      const y = p < 1 ? 14 - 16 * p : p < 1.4 ? -2 : Math.sin((t + i * 0.45) * 3) > 0 ? 0 : -1;
      return `${at(0, Math.round(y))};opacity:${p < 0.5 ? '.6' : '1'}`;
    });
    s += `<g transform="translate(${x(i) - 5} 10)"><g class="${pos}">${g.svg(T)}</g></g>`;
  });
  // Last one: a little celebration.
  const star = new Grid(5, 5).rect(2, 0, 1, 5, 'g7').rect(0, 2, 5, 1, 'g7');
  [[w - 26, 4, 0], [w - 3, 8, 0.25], [w - 8, 0, 0.5]].forEach(([sx, sy, d]) => (s += show(m, total, [0, 1, 2].map((k) => [back0 + d + k * 0.8, back0 + d + k * 0.8 + 0.25]), star.svg(T, sx - 2, sy))));
  s += a.bake(m, sheet(), T, { rest: { x: w - 11, y: GROUND, pose: 'cheer' } });
  return { w, body: s };
}

const PIPS = { 1: [[4, 4]], 2: [[2, 2], [6, 6]], 3: [[2, 2], [4, 4], [6, 6]], 4: [[2, 2], [6, 2], [2, 6], [6, 6]], 5: [[2, 2], [6, 2], [4, 4], [2, 6], [6, 6]], 6: [[2, 2], [6, 2], [2, 4], [6, 4], [2, 6], [6, 6]] };

/** Side quests: somebody with an exclamation mark and a die. */
function quest(T, m) {
  const w = 112, nx = w - 12, hx = 52, home = 10;
  const a = new Actor(home, GROUND, 'idle');
  a.hold(0.5).walk(hx, { speed: 40 });
  const meet = a.t;
  a.hold(0.9, 'idle');
  const roll = a.t, land = roll + 1.35;
  a.hold(1.35, 'idle').hold(1.7, cheer).hold(0.3, 'idle');
  a.walk(home, { speed: 40, poses: BACK }).hold(1.1, 'idle');
  const total = a.t;
  // The friend.
  const f = new Strip(26, 26);
  const pal = (b, o) => flip(hero(b, { ink: FRIEND, ...o }));
  f.add('idle', pal('idle', { face: 'plain' })).add('blink', pal('idle', { face: 'plainBlink' })).add('cheer', pal('cheer', { face: 'plainHappy' })).add('cheer2', pal('jump', { face: 'plainHappy', bob: -1 })).add('throw', pal('push', { face: 'plainHappy' }));
  const b = new Actor(nx, GROUND, 'idle');
  b.hold(meet - 0.5).hold(0.12, 'blink').hold(roll - meet + 0.38, 'idle').hold(0.35, 'throw').hold(1, 'idle').hold(1.7, (s) => cheer(s + 0.2)).hold(total - land - 1.7, 'idle');
  let s = b.bake(m, f, T, { rest: { x: nx, y: GROUND, pose: 'cheer' } });
  // Exclamation mark: it jumps when the player arrives.
  const mark = new Grid(5, 10).rect(0, 0, 5, 7, 'out').rect(0, 7, 5, 3, 'out').rect(1, 1, 3, 5, 'g6').rect(1, 1, 1, 5, 'g7').rect(1, 7, 3, 2, 'g6');
  const bob = m.sample(total, 10, (t) => (t > meet + 0.55 && t < total - 1.2 ? 'transform:none;opacity:0' : `${at(0, t > meet && t < meet + 0.3 ? -1 : t > meet ? 1 : Math.sin(t * 6) > 0 ? 0 : 1)};opacity:1`));
  s += `<g transform="translate(${nx - 3} 0)"><g class="${bob}">${mark.svg(T)}</g></g>`;
  // The die flies, bounces twice and stops on six.
  const die = new Strip(13, 13);
  for (const n of [1, 2, 3, 5, 6]) {
    const g = new Grid(9, 9).rect(1, 0, 7, 9, 'out').rect(0, 1, 9, 7, 'out').rect(1, 1, 7, 7, 'paper').rect(1, 7, 7, 1, 'paper2').rect(7, 1, 1, 7, 'paper2');
    PIPS[n].forEach(([x, y]) => g.set(x, y, 'pen'));
    const full = new Grid(13, 13).blit(g, 2, 4);
    die.add(`n${n}`, full);
    if (n < 4) {
      const t = new Grid(13, 13).poly([[6.5, 0], [13, 6.5], [6.5, 13], [0, 6.5]], 'out').poly([[6.5, 1.6], [11.4, 6.5], [6.5, 11.4], [1.6, 6.5]], 'paper');
      PIPS[n].forEach(([x, y]) => t.set(6 + ((x - 4) - (y - 4)) * 0.8, 6 + ((x - 4) + (y - 4)) * 0.8, 'pen'));
      die.add(`t${n}`, t);
    }
  }
  const x0 = nx - 14, x1 = 76, order = ['t1', 'n3', 't3', 'n5', 't2', 'n2', 't1', 'n1', 't3', 'n3'];
  const pos = m.sample(total, 24, (t) => {
    const u = t - roll - 0.12;
    if (u < 0 || t > land + 1.9) return `${at(x0 - 6, 10)};opacity:0`;
    const p = Math.min(1, u / 1.05), hop = u < 0.45 ? 14 * (1 - (u / 0.45) ** 2) : u < 0.8 ? 26 * ((u - 0.45) / 0.35) * (1 - (u - 0.45) / 0.35) * 1.6 : u < 1.05 ? 14 * ((u - 0.8) / 0.25) * (1 - (u - 0.8) / 0.25) : 0;
    return `${at(Math.round(x0 + (x1 - x0) * p) - 6, Math.round(GROUND - 13 - hop))};opacity:1`;
  });
  const face = m.keys(total, [[0, `transform:translateX(${die.x('t1')}px)`], ...order.map((n, i) => [roll + 0.12 + i * 0.1, `transform:translateX(${die.x(n)}px)`]), [land - 0.18, `transform:translateX(${die.x('n6')}px)`]]);
  s += `<g class="${pos}" style="${at(x1 - 6, GROUND - 13)}">${die.svg(T, face, 'n6')}</g>`;
  const spark = new Grid(21, 12).line(3, 11, 0, 8, 'g6').line(17, 11, 20, 8, 'g6').line(6, 6, 4, 2, 'g7').line(14, 6, 16, 2, 'g7').rect(10, 1, 1, 4, 'g6');
  s += show(m, total, [0, 1, 2].map((k) => [land - 0.1 + k * 0.4, land + 0.1 + k * 0.4]), spark.svg(T, x1 - 10, GROUND - 23), false);
  s += a.bake(m, sheet(), T, { rest: { x: hx, y: GROUND, pose: 'cheer' } });
  return { w, body: s };
}

const SHAPES = [
  { cells: [[0, 0], [1, 0], [0, 1], [1, 1]], ink: ['g5', 'g6', 'g4'] },
  { cells: [[1, 0], [0, 1], [1, 1], [2, 1]], ink: ['n5', 'n7', 'n4'] },
  { cells: [[2, 0], [0, 1], [1, 1], [2, 1]], ink: ['g4', 'g6', 'g3'] },
];

/** Tech stack: the player feeds the board that waits under the floor. */
function feed(T, m) {
  const C = 5, w = 128, drop = 34, hole = [92, 110];
  const a = new Actor(16, GROUND, 'idle');
  const runs = [];
  for (const shape of SHAPES) {
    const pw = (Math.max(...shape.cells.map((c) => c[0])) + 1) * C, t0 = a.t;
    a.hold(0.55, 'idle').walk(drop - 8, { speed: 40 });
    const t1 = a.t, end = hole[0] + 1 - 8 - 0;
    a.walk(end, { speed: 30, poses: ['push', 'push2'], fps: 7 });
    const t2 = a.t;
    a.hold(0.7, cheer).hold(0.1, 'idle').walk(16, { speed: 62, poses: BACK, fps: 14 });
    runs.push({ shape, pw, t0, t1, t2 });
  }
  const total = a.t;
  let s = '';
  // Edges of the hole and a lamp that says where things go.
  const g = new Grid(w, H).rect(hole[0] - 3, GROUND, 2, 3, 'g5').rect(hole[1] + 1, GROUND, 2, 3, 'g5');
  g.rect(hole[1] + 8, 12, 1, GROUND - 12, 'n4').rect(hole[1] + 5, 11, 7, 9, 'n3').rect(hole[1] + 6, 12, 5, 7, 'n1');
  s += g.svg(T);
  const arrow = new Grid(w, H).rect(hole[1] + 8, 13, 1, 3, 'g6').rect(hole[1] + 7, 15, 3, 1, 'g6').rect(hole[1] + 8, 16, 1, 1, 'g6').rect(hole[1] + 6, 14, 1, 1, null);
  s += `<g class="${m.keys(0.8, [[0, 'opacity:1'], [0.5, 'opacity:.2']])}">${arrow.svg(T)}</g>`;
  runs.forEach(({ shape, t0, t1, t2 }, i) => {
    const p = new Grid(3 * C, 2 * C), [mid, hi, lo] = shape.ink;
    for (const [cx, cy] of shape.cells) p.rect(cx * C, cy * C, C, C, mid).rect(cx * C, cy * C, C, 1, hi).rect(cx * C, cy * C, 1, C, hi).rect(cx * C, cy * C + C - 1, C, 1, lo).rect(cx * C + C - 1, cy * C, 1, C, lo);
    const top = GROUND - 2 * C;
    const pos = m.sample(total, 24, (t) => {
      const u = t - t0;
      if (u < 0 || t > t2 + 0.35) return `${at(drop, -12)};opacity:0`;
      if (u < 0.26) return `${at(drop, Math.round(-12 + (top + 12) * (u / 0.26) ** 1.6))};opacity:1`;
      if (t < t1) return `${at(drop, top + (u < 0.32 ? 1 : 0))};opacity:1`;
      if (t < t2) return `${at(Math.round(a.at(t).x + 8), top)};opacity:1`;
      return `${at(hole[0] + 1, Math.round(top + 160 * (t - t2) ** 2 + 8 * (t - t2)))};opacity:1`;
    });
    s += `<g class="${pos}" style="${at(drop, top)}"${i ? ' opacity="0"' : ''}>${p.svg(T)}</g>`;
    const puff = new Grid(27, 3).rect(0, 1, 3, 1, 'n5').rect(24, 1, 3, 1, 'n5').rect(2, 0, 2, 1, 'n4').rect(23, 0, 2, 1, 'n4');
    s += show(m, total, [[t0 + 0.26, t0 + 0.42]], puff.svg(T, drop - 6, GROUND - 3));
    s += show(m, total, [[t2 + 0.2, t2 + 0.3], [t2 + 0.4, t2 + 0.5]], `<path fill="${T.g6}" d="M${hole[0]} ${GROUND}h${hole[1] - hole[0]}v2h-${hole[1] - hole[0]}z"/>`);
  });
  s += a.bake(m, sheet({ push: hero('push', { tilt: 1 }), push2: hero('push2', { tilt: 1, bob: 1 }) }), T, { rest: { x: 16, y: GROUND, pose: 'idle' } });
  return { w, body: s, hole };
}

const CUP = ['.ooooooooooo.', 'ooawaaaaaadoo', 'oaoawaaaadoao', 'oaoawaaaadoao', '.oaowaaadoao.', '..oowaaadoo..', '....oaado....', '.....oao.....', '...ooaaaoo...', '...oddddddo..', '...oooooooo..'];

/** Certifications: up goes the cup. */
function trophy(T, m) {
  const w = 124, px = 92, hx = 58;
  const a = new Actor(-14, GROUND, 'idle');
  a.walk(hx + 14, { speed: 40 }).hold(0.35, 'idle').hold(0.12, 'land');
  const grab = a.t;
  a.hop(hx, GROUND, { h: 8, dt: 0.45, up: 'cheer2', down: 'cheer2' }).hold(0.12, 'land');
  const up = a.t;
  a.hold(3.4, 'cheer');
  const put = a.t;
  a.hold(0.5, 'idle').walk(-14, { speed: 44, poses: BACK }).hold(0.7, 'idle');
  const total = a.t;
  let s = '';
  s += show(m, total, [[up, put]], `<path fill="${T.g6}" opacity=".12" d="M6 0h12l${hx} ${GROUND}h-44zM${2 * hx - 6} 0h-12l-${hx} ${GROUND}h44z"/>`, false);
  const ped = new Grid(w, H).rect(px - 9, GROUND - 10, 18, 2, 'n5').rect(px - 9, GROUND - 10, 18, 1, 'n6').rect(px - 7, GROUND - 8, 14, 6, 'n3').rect(px - 7, GROUND - 8, 3, 6, 'n4').rect(px - 3, GROUND - 7, 7, 4, 'g4').rect(px - 9, GROUND - 2, 18, 2, 'n4');
  s += ped.svg(T);
  const cup = new Grid(13, 11).sprite(CUP, 0, 0, { o: 'out', a: 'g6', w: 'g7', d: 'g4' }).svg(T);
  const home = [px - 6, GROUND - 21], high = (t) => [hx - 6, t > up + 0.1 && Math.floor((t - up) * 5) % 2 ? 0 : 1];
  const pos = m.sample(total, 24, (t) => {
    let q = home;
    const p = (t - grab) / 0.4, b = (t - put) / 0.35;
    if (t >= grab && p < 1) q = [home[0] + (hx - 6 - home[0]) * p, home[1] + (1 - home[1]) * p - 24 * p * (1 - p) * 0.4];
    else if (t >= grab && t < put) q = high(t);
    else if (t >= put && b < 1) q = [hx - 6 + (home[0] - hx + 6) * b, 1 + (home[1] - 1) * b - 6 * b * (1 - b)];
    return at(Math.round(q[0]), Math.max(0, Math.round(q[1])));
  });
  s += a.bake(m, sheet(), T, { rest: { x: hx, y: GROUND, pose: 'cheer' } });
  s += `<g class="${pos}" style="${at(hx - 6, 1)}">${cup}</g>`;
  // Confetti and cameras.
  for (let i = 0; i < 22; i++) {
    const x = 8 + rand(i, 401) * 100, d = up + rand(i, 402) * 1.4, v = 14 + rand(i, 403) * 9, sway = 1 + rand(i, 404) * 2;
    const cls = m.sample(total, 10, (t) => {
      const y = (t - d) * v;
      return t < d || y > GROUND ? 'transform:none;opacity:0' : `${at(Math.round(sway * Math.sin((t - d) * 5 + i)), Math.round(y))};opacity:1`;
    });
    s += `<g transform="translate(${Math.round(x)} -1)"><g class="${cls}" opacity="0"><path fill="${[T.g6, T.n6, T.g5, T.g7][i % 4]}" d="M0 0h${i % 3 ? 2 : 1}v${i % 3 ? 1 : 2}h-${i % 3 ? 2 : 1}z"/></g></g>`;
  }
  const flash = new Grid(9, 9).rect(4, 0, 1, 9, 'g7').rect(0, 4, 9, 1, 'g7').rect(3, 3, 3, 3, 'n7');
  [[24, 24, 0.1], [110, 12, 0.5], [34, 8, 0.95], [104, 26, 1.3], [20, 14, 1.8], [96, 5, 2.3]].forEach(([x, y, d]) => (s += show(m, total, [[up + d, up + d + 0.12]], flash.svg(T, x - 4, y - 4))));
  return { w, body: s };
}

const SCENES = { about: select, featured: reveal, quests: quest, stack: feed, certifications: trophy };

/** Letters that fall in block by block and then do the wave from time to time. */
export function bricks(T, m, text, x, y, unit, { ink = T.ink, shadow = T.dim, off = 3, period = 7, start = 0.05 } = {}) {
  const adv = advances(text);
  const drop = m.sample(0.4, FPS, (t) => `${at(0, t < 0.25 ? Math.round(-26 * (1 - (t / 0.25) ** 1.8)) : t < 0.35 && t > 0.27 ? -2 : 0)};opacity:${t < 0.05 ? 0 : 1}`, { once: true });
  const hop = m.keys(period, [[0, 'transform:none'], [period * 0.5, at(0, -unit)], [period * 0.5 + 0.12, 'transform:none']]);
  let s = '', back = '';
  [...text].forEach((ch, i) => {
    if (ch === ' ') return;
    const parts = [[], [], []], all = [], rows = glyph(ch);
    rows.forEach((row, r) => [...row].forEach((c, k) => {
      if (c !== '#') return;
      // Bricks overlap their neighbours a little, so that no gap shows when scaled.
      const w = unit + (row[k + 1] === '#' ? 0.8 : 0), h = unit + (rows[r + 1]?.[k] === '#' ? 0.8 : 0);
      const q = [x + (adv[i] + k) * unit, y + r * unit, w, h];
      parts[Math.floor(rand(i, r * 8 + k, 5) * 3)].push(q);
      all.push([q[0] + off, q[1] + off, w, h]);
    }));
    const wave = `class="${hop}" style="${later(i * 0.06 - period * 0.4)}"`;
    back += `<g ${wave}><path fill="${shadow}" d="${rectPath(all)}"/></g>`;
    s += `<g ${wave}>${parts.map((p, k) => (p.length ? `<path class="${drop}" style="${later(start + i * 0.035 + k * 0.08)}" fill="${ink}" d="${rectPath(p)}"/>` : '')).join('')}</g>`;
  });
  return `<g shape-rendering="crispEdges">${back}${s}</g>`;
}

export function title(T, id, { mobile = false } = {}) {
  const t = TITLES.find((q) => q.id === id), m = new Motion();
  const W = mobile ? 480 : 960, unit = 5, tx = 35;
  const scene = SCENES[id](T, m);
  const head = mobile ? (t.sub ? 72 : 48) : 0, height = head + H * U;
  const ty = mobile ? 12 : GROUND * U - 38;
  const sx = Math.round(mobile ? (W / U - scene.w) / 2 : W / U - scene.w - 3);
  const cols = W / U;

  // Dashed floor, with a hole when the scene asks for one, and a spark along it.
  const dashes = [];
  for (let x = 0; x < cols; x += 4) {
    const w = Math.min(3, cols - x);
    if (!scene.hole || x + w <= sx + scene.hole[0] - 3 || x >= sx + scene.hole[1] + 3) dashes.push([x, GROUND, w, 1]);
  }
  const n = Math.ceil(cols / 4);
  const run = m.slide(-24, n * 4, 4.8, { px: 4, rest: 1.2 });
  let floor = `<path fill="${T.line}" d="${rectPath(dashes)}"/>`;
  floor += `<g class="${run}" style="transform:translateX(-24px)"><path fill="${T.g6}" d="M16 ${GROUND}h3v1h-3zM20 ${GROUND}h3v1h-3z"/><path fill="${T.g4}" d="M8 ${GROUND}h3v1h-3zM12 ${GROUND}h3v1h-3z"/></g>`;
  if (scene.hole) floor = `<clipPath id="fl"><path d="M0 0h${sx + scene.hole[0] - 3}v${H}h-${sx + scene.hole[0] - 3}zM${sx + scene.hole[1] + 3} 0h${cols}v${H}h-${cols}z"/></clipPath><g clip-path="url(#fl)">${floor}</g>`;

  let body = `<svg y="${head}" width="${W}" height="${H * U}" viewBox="0 0 ${cols} ${H}" shape-rendering="crispEdges">${floor}<g transform="translate(${sx} 0)">${scene.body}</g></svg>`;
  const nudge = m.keys(1, [[0, 'transform:none'], [0.5, at(unit, 0)]]);
  body += `<g class="${nudge}"><path fill="${T.dim}" d="${rectPath([0, 1, 2, 3, 4].map((r) => [3, ty + r * unit + 3, [1, 2, 3, 2, 1][r] * unit, unit]))}"/><path fill="${T.acc}" d="${rectPath([0, 1, 2, 3, 4].map((r) => [0, ty + r * unit, [1, 2, 3, 2, 1][r] * unit, unit]))}"/></g>`;
  body += bricks(T, m, t.label, tx, ty, unit);
  if (t.sub) body += mobile ? mono(t.sub, tx, ty + 52, 17, T.muted) : mono(t.sub, tx + (textWidth(t.label) + 4) * unit, ty + 4.4 * unit, 14.5, T.muted);
  return doc({ w: W, h: height, title: t.alt, css: String(m), body });
}
