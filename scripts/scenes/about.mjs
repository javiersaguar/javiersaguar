// About me: a room at night over Madrid and the RPG dialogue box under it.
// Each paragraph lights up its own corner of the room.
import { ABOUT } from '../content.mjs';
import { Grid } from '../engine/grid.mjs';
import { Motion, beat, later, rand, snap } from '../engine/motion.mjs';
import { Strip } from '../engine/actor.mjs';
import { doc, panel, px, pxWidth, r2, richLine, view, wrapRich } from '../engine/svg.mjs';
import { hero, HERO_INK } from '../art/hero.mjs';
import { stars } from '../art/sky.mjs';
import * as M from '../art/madrid.mjs';

const U = 3;
const TURN = 5; // seconds each paragraph keeps its light on

// The player from behind, at the desk. Two typing frames share the head.
const BACK_HEAD = [
  '.....ooo.ooo.....',
  '...ooHHhoHHhoo...',
  '..oHHhhdhHhhdHo..',
  '.oHhhdhhhhdhhhHo.',
  'ohhhhHHhhhhHHhhho',
  'ohdhHhhdhhHhhdhho',
  'ohhdhhhhdhhhhhhdo',
  'ohhhhHhhhhHhhdhho',
  'ohhdhhhdhhhhdhhho',
  '.ohhhhhhhdhhhhdo.',
  '.osdhhdhhhhdhdso.',
  '.oosdhdhhdhhdsoo.',
  '...osdhddhdhso...',
  '....osssssso.....',
];
const BACK_BODY = [
  '......oottttoo.......',
  '....ootTttttTtoo.....',
  '...otttTttttTttto....',
  '..ottttTttttTtttto...',
  '..oTttTtttttTtttTo...',
  '..oTttTtttttTtttTo...',
  '..oTttTtttttTtttTo...',
];

function back(frame) {
  const g = new Grid(23, 24);
  g.sprite(BACK_BODY, 1, 14, HERO_INK);
  // Hands over the keyboard take turns.
  g.rect(1, 18 + (frame ? 1 : 0), 2, 2, 'skin').rect(19, 18 + (frame ? 0 : 1), 2, 2, 'skin');
  g.sprite(BACK_HEAD, 2, 1 + (frame ? 0 : 0), HERO_INK);
  return g;
}

export function about(T, { mobile = false } = {}) {
  const m = new Motion();
  const W = mobile ? 480 : 960, pw = W - 8;
  const sw = Math.floor((pw - 4) / U), sh = mobile ? 102 : 82;
  const floorY = mobile ? 88 : 68;
  const cycle = TURN * 4;
  const focus = (i) => m.keys(cycle, [[0, 'opacity:1'], [TURN, 'opacity:0']]) && { cls: m.keys(cycle, [[0, 'opacity:1'], [TURN, 'opacity:0']]), st: later(typeEnd + i * TURN) };

  // Text first: the scene waits for it.
  const size = 17, lh = mobile ? 26 : 27, gap = 15;
  const face = mobile ? 0 : 150; // room for the portrait
  const tx = mobile ? 26 : 44 + face, right = pw - (mobile ? 24 : 44);
  const paras = ABOUT.paragraphs.map((p) => wrapRich(p, size, right - tx));
  const typeEnd = 6.2;

  const at = mobile
    ? { rack: 4, window: 40, desk: 62, shelf: 122, shield: 129 }
    : { rack: 12, window: 78, desk: 148, shelf: 266, shield: 223 };

  // Room --------------------------------------------------------------------
  const wall = new Grid(sw, sh);
  wall.rect(0, 0, sw, floorY, 'g0');
  for (let y = 5; y < floorY - 6; y += 10) for (let x = (y % 20 === 5 ? 0 : 8); x < sw; x += 16) wall.rect(x, y, 3, 1, 'g1');
  wall.rect(0, floorY - 5, sw, 5, 'g1').rect(0, floorY - 5, sw, 1, 'g2');
  wall.rect(0, floorY, sw, sh - floorY, 'n1').rect(0, floorY, sw, 1, 'n3');
  for (let x = 6; x < sw; x += 22) wall.rect(x + (x % 3), floorY + 1, 1, sh, 'bg');
  for (let y = floorY + 3; y < sh; y += 3) wall.rect(0, y, sw, 1, 'bg');

  // Window over the city.
  const ww = mobile ? 58 : 58, wh = 42, wx = at.window, wy = mobile ? 24 : 7;
  const sky = new Grid(ww, wh);
  sky.rect(0, 0, ww, wh, 'bg');
  sky.disc(ww - 13, 10, 6, T.night ? 'n6' : 'g3');
  if (T.night) sky.disc(ww - 10, 8, 5, 'bg');
  const town = { wall: 'g2', shade: 'g1', edge: 'g3', lit: 'lit2' };
  M.telefonica(sky, 2, wh + 2, town);
  M.metropolis(sky, 27, wh + 4, town);
  M.block(sky, 50, wh, 12, 18, 5, town);
  const frame = new Grid(ww + 8, wh + 8);
  frame.rect(0, 0, ww + 8, wh + 4, 'n4').rect(1, 1, ww + 6, wh + 2, 'n3').rect(4, 4, ww, wh, null);
  frame.rect(-2, wh + 4, ww + 12, 3, 'n5').rect(0, wh + 7, ww + 8, 1, 'n3');
  frame.rect(4 + Math.floor(ww / 2), 4, 2, wh, 'n4').rect(4, 4 + 16, ww, 1, 'n4');
  const plane = m.slide(ww, -6, 13, { rest: 13 });
  const strobe = m.keys(0.8, [[0, 'opacity:1'], [0.15, 'opacity:0']]);
  let scene = wall.svg(T);
  scene += `<svg x="${wx + 4}" y="${wy + 4}" width="${ww}" height="${wh}" viewBox="0 0 ${ww} ${wh}">${sky.svg(T)}${T.night ? stars(T, m, ww - 16, 15, 12, 8) : ''}<g class="${plane}" style="transform:translateX(-6px)"><path fill="${T.n5}" d="M0 9h4v1h-4z"/><path class="${strobe}" fill="${T.g6}" d="M5 9h1v1h-1z"/></g></svg>`;
  scene += `<g transform="translate(${wx} ${wy})">${frame.svg(T)}</g>`;
  // A plant on the sill.
  const plant = new Grid(12, 12).sprite(['...g....g...', '.g.gg..gg.g.', '.gg.gggg.gg.', '..gggggggg..', '...gGggGg...', '....gggg....', '...oooooo...', '...oOOOOo...', '....oOOo....', '....oooo....'], 0, 0, { g: 'g5', G: 'g4', o: 'n6', O: 'n5' });
  scene += `<g transform="translate(${wx + (mobile ? 1 : 3)} ${wy + wh - 6})">${plant.svg(T)}</g>`;

  // 1. Pipelines: server racks that feed the desk through a pipe.
  const racks = new Grid(mobile ? 32 : 58, 60);
  const rackAt = mobile ? [0] : [0, 30];
  rackAt.forEach((x) => {
    racks.rect(x, 4, 27, 54, 'n2').frame(x, 4, 27, 54, 'n4').rect(x + 1, 58, 4, 2, 'n4').rect(x + 22, 58, 4, 2, 'n4');
    for (let r = 0; r < 6; r++) racks.rect(x + 3, 7 + r * 8, 21, 6, 'n1').rect(x + 3, 7 + r * 8, 21, 1, 'n3').rect(x + 12, 10 + r * 8, 10, 1, 'n3').rect(x + 12, 12 + r * 8, 10, 1, 'n3');
  });
  const blinkers = [0, 1, 2, 3].map((k) => {
    const g = new Grid(racks.w, racks.h);
    rackAt.forEach((x, s) => { for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) if ((r * 3 + c + s * 5) % 4 === k) g.rect(x + 5 + c * 2, 10 + r * 8, 1, 1 + (c === 1 ? 1 : 0), 'g6'); });
    return g;
  });
  const led = m.keys(1.6, [[0, 'opacity:1'], [0.3, 'opacity:.2'], [0.5, 'opacity:1'], [1.1, 'opacity:.2'], [1.3, 'opacity:1']]);
  const rackGlow = new Grid(racks.w, racks.h);
  rackAt.forEach((x) => { rackGlow.frame(x, 4, 27, 54, 'g6'); for (let r = 0; r < 6; r++) rackGlow.rect(x + 12, 10 + r * 8, 3 + Math.floor(rand(r, x, 2) * 8), 1, 'g6').rect(x + 12, 12 + r * 8, 2 + Math.floor(rand(r, x, 3) * 8), 1, 'g5'); });
  const f1 = focus(0);
  scene += `<g transform="translate(${at.rack} ${floorY - 58})">${racks.svg(T)}${blinkers.map((g, i) => `<g class="${led}" style="${later(-i * 0.43)}">${g.svg(T)}</g>`).join('')}<g class="${f1.cls}" opacity="0" style="${f1.st}">${rackGlow.svg(T)}</g></g>`;

  // The desk, with three screens.
  const D = { x: at.desk, w: mobile ? 58 : 96, y: floorY - 17 };
  const desk = new Grid(D.w, 19);
  desk.rect(0, 0, D.w, 3, 'n5').rect(0, 3, D.w, 1, 'n3').rect(3, 4, 3, 13, 'n4').rect(D.w - 6, 4, 3, 13, 'n4');
  if (!mobile) desk.rect(D.w - 26, 4, 20, 11, 'n3').rect(D.w - 25, 5, 18, 4, 'n2').rect(D.w - 25, 10, 18, 4, 'n2').rect(D.w - 18, 6, 4, 1, 'n5').rect(D.w - 18, 11, 4, 1, 'n5');
  // Pipe along the floor from the racks to the desk.
  const pipeFrom = at.rack + (mobile ? 27 : 57), pipeTo = D.x + 5, pl = pipeTo - pipeFrom;
  const pipe = new Grid(pl + 6, 14);
  pipe.rect(0, 9, pl + 2, 4, 'n4').rect(0, 10, pl + 2, 2, 'bg').rect(0, 8, 3, 6, 'n5').rect(pl - 1, 0, 4, 13, 'n4').rect(pl, 0, 2, 12, 'bg');
  for (let x = 14; x < pl - 6; x += 18) pipe.rect(x, 8, 2, 6, 'n5');
  scene += `<g transform="translate(${pipeFrom} ${floorY - 13})">${pipe.svg(T)}</g>`;
  const dot = m.slide(-16, 0, 1.5);
  let dots = '';
  for (let x = 0; x < pl + 16; x += 16) dots += `<path fill="${T.g6}" d="M${x} 0h4v2h-4z"/><path fill="${T.g4}" d="M${x + 8} 0h3v2h-3z"/>`;
  scene += `<svg x="${pipeFrom + 1}" y="${floorY - 3}" width="${pl}" height="2" viewBox="0 0 ${pl} 2"><g class="${dot}">${dots}</g></svg>`;

  const screen = (x, y, w, h) => {
    const g = new Grid(w + 4, h + 9);
    g.rect(0, 0, w + 4, h + 4, 'n4').rect(1, 1, w + 2, h + 2, 'n2').rect(2, 2, w, h, 'scr');
    g.rect(Math.floor(w / 2) - 1, h + 4, 6, 3, 'n4').rect(Math.floor(w / 2) - 4, h + 7, 12, 2, 'n5');
    return `<g transform="translate(${x} ${y})">${g.svg(T)}</g>`;
  };
  const cx = D.x + Math.floor(D.w / 2);
  const main = mobile ? { w: 44, h: 27 } : { w: 40, h: 26 };
  const mx = cx - main.w / 2 - 2, my = D.y - main.h - 9;
  if (!mobile) {
    // Left screen: a stream of events. Right screen: bars that keep moving.
    scene += screen(D.x - 1, D.y - 25, 22, 16) + screen(D.x + D.w - 25, D.y - 25, 22, 16);
    const log = new Grid(22, 32);
    for (let r = 0; r < 8; r++) { const w = 6 + Math.floor(rand(r, 12) * 11); log.rect(2, 1 + r * 2, 2, 1, r % 3 ? 'g4' : 'g7').rect(5, 1 + r * 2, w, 1, r % 3 ? 'g5' : 'g6').rect(2, 17 + r * 2, 2, 1, r % 3 ? 'g4' : 'g7').rect(5, 17 + r * 2, w, 1, r % 3 ? 'g5' : 'g6'); }
    const roll = m.keys(3.2, [...Array(8).keys()].map((i) => [i * 0.4, `transform:translateY(${-i * 2}px)`]));
    scene += `<svg x="${D.x + 1}" y="${D.y - 23}" width="22" height="16" viewBox="0 0 22 16"><g class="${roll}">${log.svg(T)}</g></svg>`;
    let bars = '';
    for (let i = 0; i < 5; i++) {
      const c = m.sample(3.6, 5, (t) => `transform:translateY(${14 - Math.round(4 + 7 * Math.abs(Math.sin(t * 1.745 + i * 1.3)) * (0.5 + rand(i, 8) / 2))}px)`);
      bars += `<g class="${c}" style="transform:translateY(${6 + i}px)"><rect x="${2 + i * 4}" y="0" width="3" height="16" fill="${T[i % 2 ? 'g5' : 'g6']}"/></g>`;
    }
    scene += `<svg x="${D.x + D.w - 23}" y="${D.y - 23}" width="22" height="16" viewBox="0 0 22 16">${bars}<rect y="15" width="22" height="1" fill="${T.g3}"/></svg>`;
  }
  // 4. The thesis, on the main screen: an attack graph found step by step.
  scene += screen(mx, my, main.w, main.h);
  const nodes = [[6, 13], [15, 6], [15, 20], [25, 13], [34, 6], [34, 20]].map(([x, y]) => [x + (mobile ? 2 : 0), y]);
  const edges = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5]];
  const net = new Grid(main.w, main.h);
  edges.forEach(([a, b]) => net.line(...nodes[a], ...nodes[b], 'g3'));
  nodes.forEach(([x, y]) => net.rect(x - 1, y - 1, 3, 3, 'g4'));
  let graph = net.svg(T);
  const hot = [[[0], []], [[2], [[0, 2]]], [[3], [[2, 3]]], [[4], [[3, 4]]]];
  hot.forEach(([ns, es], i) => {
    const g = new Grid(main.w, main.h);
    es.forEach(([a, b]) => g.line(...nodes[a], ...nodes[b], 'g6'));
    ns.forEach((k) => g.rect(nodes[k][0] - 2, nodes[k][1] - 2, 5, 5, 'g6').rect(nodes[k][0] - 1, nodes[k][1] - 1, 3, 3, 'g7'));
    graph += `<g class="${m.windows(5, [[0.4 + i * 0.7, 4.6]])}">${g.svg(T)}</g>`;
  });
  const lock = new Grid(main.w, main.h);
  const [ax, ay] = nodes[4];
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) lock.rect(ax + sx * 5 - (sx < 0 ? 0 : 2), ay + sy * 5, 3, 1, 'g7').rect(ax + sx * 5, ay + sy * 5 - (sy < 0 ? 0 : 2), 1, 3, 'g7');
  graph += `<g class="${m.windows(5, [[2.9, 3.1], [3.3, 3.5], [3.7, 4.6]])}" opacity="0">${lock.svg(T)}</g>`;
  scene += `<g transform="translate(${mx + 2} ${my + 2})">${graph}</g>`;
  const f4 = focus(3);
  const mainGlow = new Grid(main.w + 4, main.h + 4).frame(0, 0, main.w + 4, main.h + 4, 'g6').frame(1, 1, main.w + 2, main.h + 2, 'g7');
  scene += `<g transform="translate(${mx} ${my})"><g class="${f4.cls}" opacity="0" style="${f4.st}">${mainGlow.svg(T)}</g></g>`;

  scene += `<g transform="translate(${D.x} ${D.y})">${desk.svg(T)}</g>`;
  // Keyboard, mug with steam.
  const bits = new Grid(D.w, 8);
  bits.rect(Math.floor(D.w / 2) - 11, 6, 22, 2, 'n3').rect(Math.floor(D.w / 2) - 10, 6, 20, 1, 'n6');
  const mug = D.w - (mobile ? 9 : 34);
  bits.rect(mug, 3, 5, 5, 'n7').rect(mug + 5, 4, 1, 3, 'n6').rect(mug + 1, 5, 3, 1, 'g5');
  scene += `<g transform="translate(${D.x} ${D.y - 8})">${bits.svg(T)}</g>`;
  const steam = new Strip(5, 7);
  [['.....', '.....', '..s..', '...s.', '..s..', '.s...', '..s..'], ['.....', '..s..', '...s.', '..s..', '.s...', '..s..', '.....'], ['..s..', '...s.', '..s..', '.s...', '.....', '.....', '.....'], ['...s.', '..s..', '.....', '.....', '.....', '.....', '..s..']].forEach((f, i) => steam.add(`s${i}`, new Grid(5, 7).sprite(f, 0, 0, { s: 'n4' })));
  scene += `<g transform="translate(${D.x + mug} ${D.y - 13})">${steam.svg(T, m.keys(1.6, [0, 1, 2, 3].map((i) => [i * 0.4, `transform:translateX(${steam.x(`s${i}`)}px)`])), 's1')}</g>`;

  // Chair and player, from behind.
  const body = new Strip(23, 24).add('a', back(0)).add('b', back(1));
  const type = m.sample(3, 12, (t, i) => `transform:translateX(${body.x(t < 2.3 && rand(i, 5) > 0.45 ? 'a' : 'b')}px)`);
  const chair = new Grid(27, 28);
  chair.rect(3, 0, 21, 15, 'n4').rect(4, 1, 19, 13, 'n2').rect(3, 0, 21, 1, 'n6').rect(12, 15, 3, 6, 'n4').rect(5, 21, 17, 2, 'n5').rect(5, 23, 2, 2, 'n6').rect(20, 23, 2, 2, 'n6').rect(12, 23, 3, 2, 'n6');
  scene += `<g transform="translate(${cx - 11} ${floorY - 37})">${body.svg(T, type, 'a')}</g>`;
  scene += `<g transform="translate(${cx - 13} ${floorY - 18})">${chair.svg(T)}</g>`;

  // 2. Security: a shield on the wall.
  const shield = new Grid(19, 22).sprite([
    '.........o.........', '.......ooaoo.......', '....ooooaaaoooo....', '.ooooaaaaaaaaaoooo.', 'oaaaaaaaaaaaaaaaaao', 'oaaaaaadddddaaaaaao',
    'oaaaaadaaaaadaaaaao', 'oaaaaadaaaaadaaaaao', 'oaaaaadaaaaadaaaaao', 'oaaaawwwwwwwwwaaaao', 'oaaaawwwwwwwwwaaaao', '.oaaawwwwkwwwwaaao.',
    '.oaaawwwkkkwwwaaao.', '.oaaawwwwkwwwwaaao.', '..oaawwwwwwwwwaao..', '..oaaaaaaaaaaaaao..', '...oaaaaaaaaaaao...', '....oaaaaaaaaao....', '.....ooaaaaaoo.....', '.......ooaoo.......', '.........o.........',
  ], 0, 0, { o: 'n5', a: 'g3', d: 'n6', w: 'n6', k: 'g1' });
  const shieldOn = new Grid(19, 22).blit(shield, 0, 0, { recolor: (k) => ({ n5: 'g7', g3: 'g5', n6: 'g7', g1: 'g1' })[k] });
  const f2 = focus(1);
  scene += `<g transform="translate(${at.shield} ${mobile ? 4 : 2})">${shield.svg(T)}<g class="${f2.cls}" opacity="0" style="${f2.st}">${shieldOn.svg(T)}</g></g>`;

  {
    const neon = new Grid(16, 9).sprite(['a.........', '.aa.......', '...aa.....', '.....a....', '...aa.....', '.aa.......', 'a.........'], 0, 1, { a: 'g6' });
    const cur = new Grid(16, 9).rect(9, 7, 6, 1, 'g7');
    scene += `<g transform="translate(${mobile ? 12 : D.x + 3} 9)">${neon.svg(T)}<g class="${m.keys(1.2, [[0, 'opacity:1'], [0.6, 'opacity:0']])}">${cur.svg(T)}</g></g>`;
  }

  // 3. Fun: chips, cards, a die and a handheld on the shelves.
  const sx = at.shelf, shelfW = mobile ? 32 : 46;
  const shelf = new Grid(shelfW + 2, 58);
  const boards = [18, 37, 56];
  shelf.rect(0, 0, shelfW, 58, 'n1').frame(0, 0, shelfW, 58, 'n4').rect(0, 0, shelfW, 2, 'n4');
  boards.forEach((y) => shelf.rect(1, y, shelfW - 2, 2, 'n4').rect(1, y, shelfW - 2, 1, 'n5'));
  const toys = (hi) => {
    const g = new Grid(shelfW + 2, 58);
    const c = hi ? { a: 'g7', b: 'g6', c: 'g5', d: 'g6', w: 'g7', k: 'bg' } : { a: 'g6', b: 'g5', c: 'g4', d: 'g4', w: 'n6', k: 'n1' };
    // Chips.
    [[4, 5], [12, 3]].forEach(([x, n2]) => { for (let i = 0; i < n2; i++) g.rect(x, 16 - i * 2, 7, 2, i % 2 ? c.b : c.w).rect(x + 2, 16 - i * 2, 3, 2, i % 2 ? c.w : c.b); });
    // Cards.
    if (!mobile) g.rect(27, 6, 8, 12, c.c).rect(30, 5, 8, 13, c.w).rect(32, 7, 2, 2, c.b).rect(34, 13, 2, 2, c.b);
    else g.rect(22, 6, 7, 12, c.w).rect(24, 9, 3, 3, c.b);
    // Handheld console.
    g.rect(5, 23, 12, 14, c.w).rect(7, 25, 8, 5, hi ? 'g5' : 'g3').rect(7, 32, 3, 1, c.k).rect(8, 31, 1, 3, c.k).rect(13, 32, 1, 1, c.b).rect(11, 33, 1, 1, c.b);
    // Dice.
    const dx = mobile ? 20 : 24;
    g.rect(dx, 29, 8, 8, c.w).rect(dx + 1, 30, 2, 2, c.k).rect(dx + 5, 34, 2, 2, c.k).rect(dx + 3, 32, 2, 2, c.k);
    if (!mobile) g.rect(35, 31, 6, 6, c.b).rect(36, 32, 1, 1, c.k).rect(39, 35, 1, 1, c.k);
    // An egg from the fangame, books.
    const ex = mobile ? 8 : 10;
    g.ellipse(ex, 49.5, 4.6, 6, c.w).rect(ex - 2, 47, 2, 2, c.b).rect(ex + 1, 51, 2, 2, c.b).rect(ex + 1, 45, 1, 1, c.b);
    const bx = mobile ? 17 : 21;
    [[0, 12, c.b], [4, 14, c.c], [8, 11, c.w], ...(mobile ? [] : [[12, 13, c.c], [16, 12, c.b]])].forEach(([o, h, k]) => g.rect(bx + o, 56 - h, 3, h, k));
    return g;
  };
  const f3 = focus(2);
  const shelfPos = `translate(${sx} ${floorY - 58})`;
  const jump = m.keys(1, [[0, 'transform:none'], [0.12, 'transform:translateY(-1px)'], [0.24, 'transform:none']]);
  scene += `<g transform="${shelfPos}">${shelf.svg(T)}${toys(false).svg(T)}<g class="${f3.cls}" opacity="0" style="${f3.st}"><g class="${jump}">${toys(true).svg(T)}</g></g></g>`;

  // Lamp light over the desk, only at night.
  if (T.night && !mobile) {
    const lx = D.x + D.w + 6;
    const lamp = new Grid(16, 52);
    lamp.rect(7, 6, 1, 44, 'n5').rect(4, 50, 7, 2, 'n5').rect(3, 0, 9, 1, 'n6').rect(2, 1, 11, 2, 'n6').rect(1, 3, 13, 3, 'n6').rect(3, 6, 9, 1, 'g7');
    scene += `<path d="M${lx + 1} ${floorY - 46}l-14 46h41l-14-46z" fill="${T.g7}" opacity=".05"/><g transform="translate(${lx} ${floorY - 52})">${lamp.svg(T)}</g>`;
  }

  // Dialogue box --------------------------------------------------------------
  const boxTop = sh * U - 4;
  const n = paras.reduce((s, p) => s + p.length, 0);
  const textTop = boxTop + (mobile ? 52 : 50);
  const textH = (n - 1) * lh + (paras.length - 1) * gap;
  const bh = textTop - boxTop + textH + 40;
  const H = boxTop + bh + 8;
  let ui = panel(T, 0, boxTop, pw, bh, { stroke: T.ink, sw: 4 });
  const tab = pxWidth(ABOUT.speaker, 3) + 32;
  ui += `<rect x="30" y="${boxTop - 16}" width="${tab}" height="34" fill="${T.bg}" stroke="${T.ink}" stroke-width="4"/>` + px(ABOUT.speaker, 46, boxTop - 6, 3, T.acc);

  // Typing: every line is uncovered once, left to right.
  const chars = paras.flat().map((l) => l.reduce((s, t) => s + t.word.length + (t.space ? 1 : 0), 0));
  const totalChars = chars.reduce((a, b) => a + b, 0);
  let t = 0.5, y = textTop, k = 0;
  const start = [];
  let texts = '', covers = '', marks = '';
  const dist = right - tx + 30;
  paras.forEach((lines, i) => {
    start.push(t);
    const y0 = y;
    for (const line of lines) {
      texts += richLine(T, line, tx, y, size);
      const dur = Math.max(0.12, (chars[k] / totalChars) * (typeEnd - 1.1));
      const c = m.keys(dur, [[0, 'transform:none'], [dur, `transform:translateX(${dist}px)`]], { linear: true, once: true, delay: t });
      covers += `<rect class="${c}" style="transform:translateX(${dist}px)" x="${tx - 3}" y="${r2(y - size - 3)}" width="${dist}" height="${lh}" fill="${T.bg}"/>`;
      t += dur;
      y += lh;
      k++;
    }
    // The marker that ties the paragraph to its light.
    const f = focus(i);
    const mh = (lines.length - 1) * lh + 20;
    marks += `<rect x="${tx - 16}" y="${y0 - 16}" width="4" height="${mh}" fill="${T.line}"/><rect class="${f.cls}" opacity="0" style="${f.st}" x="${tx - 16}" y="${y0 - 16}" width="4" height="${mh}" fill="${T.acc}"/>`;
    y += gap;
  });
  ui += marks + `<svg x="0" y="${boxTop + 4}" width="${pw - 4}" height="${bh - 8}" viewBox="0 ${boxTop + 4} ${pw - 4} ${bh - 8}"><svg x="${tx - 4}" y="${boxTop + 6}" width="${right + 12 - tx}" height="${bh - 12}" viewBox="${tx - 4} ${boxTop + 6} ${right + 12 - tx} ${bh - 12}">${texts}${covers}</svg></svg>`;

  if (!mobile) {
    // Portrait: the same head, close up. He talks while the text appears.
    const head = (faceName) => { const g = new Grid(22, 22); g.blit(hero('idle', { face: faceName }), 0, 0); return g; };
    const p = new Strip(22, 22);
    for (const f of ['open', 'blink', 'talk', 'happy', 'glint']) p.add(f, head(f));
    const pu = 5, box = 22 * pu + 12, bx = 30, by = boxTop + 36;
    const talk = m.sample(typeEnd, 10, (s, i) => `transform:translateX(${p.x(s > 0.5 && s < typeEnd - 0.5 && i % 2 ? 'talk' : s > typeEnd - 0.5 ? 'happy' : 'open')}px)`, { once: true });
    const idle = m.keys(7, [[0, 'open'], [2.2, 'blink'], [2.35, 'open'], [4.4, 'glint'], [4.55, 'open'], [6, 'blink'], [6.12, 'open'], [6.24, 'blink'], [6.36, 'open']].map(([s, f]) => [s, `transform:translateX(${p.x(f)}px)`]), { delay: typeEnd });
    m.raw(`.pt{animation:${talk} ${snap(typeEnd)}s step-end ${beat(0)} both,${idle} 7s step-end ${beat(typeEnd)} infinite}`);
    ui +=
      `<rect x="${bx}" y="${by}" width="${box}" height="${box}" fill="${T.g1}" stroke="${T.line}" stroke-width="3"/>` +
      `<g transform="translate(${bx + 6} ${by + 10}) scale(${pu})" shape-rendering="crispEdges">${p.svg(T, 'pt', 'open')}</g>` +
      `<rect x="${bx}" y="${by}" width="${box}" height="${box}" fill="none" stroke="${T.line}" stroke-width="3"/>`;
  }
  // "Next" arrow once everything is written.
  const next = m.keys(0.9, [[0, 'opacity:1'], [0.45, 'opacity:0']], { delay: typeEnd });
  ui += `<path class="${next}" fill="${T.acc}" d="M${pw - 40} ${boxTop + bh - 27}h15v3h-3v3h-3v3h-3v-3h-3v-3h-3z"/>`;

  const top =
    `<rect x="8" y="8" width="${pw}" height="${boxTop}" fill="${T.dim}"/><rect width="${pw}" height="${boxTop + 4}" fill="${T.bg}"/>` +
    view(2, 2, sw, sh, U, scene) +
    `<rect x="1" y="1" width="${pw - 2}" height="${boxTop + 4}" fill="none" stroke="${T.line}" stroke-width="2"/>`;
  return doc({ w: W, h: Math.round(H), title: ABOUT.alt, css: String(m), body: top + ui });
}
