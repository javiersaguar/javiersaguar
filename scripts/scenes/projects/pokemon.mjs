// Pokemon Spain: a turn-based battle that plays itself, with creatures of our
// own: a lynx, a bull and a flamingo that dances flamenco. Then the RandomLocke
// reel picks the next rival, and an egg hatches.
import { Grid } from '../../engine/grid.mjs';
import { at, rand } from '../../engine/motion.mjs';
import { Actor, Strip } from '../../engine/actor.mjs';

const LYNX = [
  '................k.......k.....',
  '................ok.....ko.....',
  '...............omko...okmo....',
  '...............ommmooommmo....',
  '..............oommmmmmmmmo....',
  '..............ommsmmmmmsmmo...',
  '.ooo..........ommmmmmmmmmmo...',
  'okkko.........omnnmmmmmnnmo...',
  'okkmo........oomnemmmmmnemo...',
  '.ommoooooooooommmmmmkmmmmmwo..',
  '..ommmmmmmmmmmowwmmkkkmmwwwo..',
  '..ommsmmssmmsmoowwwwwwwwwwo...',
  '...omsmmssmmsmmmoowwwwwwwo....',
  '...ommmmmmmmmmmmmmowwwwwo.....',
  '...ommssmmsmmssmmmmooooo......',
  '...ommssmmsmmssmmmo...........',
  '...ommmmmmmmmmmmmmo...........',
  '...ommmmooooooommmmo..........',
  '...ommo..ommo.ommoommo........',
  '...ommo..ommo.ommoommo........',
  '...owwo..owwo.owwoowwo........',
  '...oooo..oooo.oooooooo........',
];
const BULL = [
  '..oo.......oo...................',
  '.owo.......owo...oooooo.........',
  '.owwo.....owwo.oobbbbbboo.......',
  '.owwwooooowwwoobbbbbbbbbboo.....',
  '..oowbbbbbwoo.obbbbbbbbbbbboo...',
  '...obbbbbbbooobbbbbbbbbbbbbbboo.',
  '.oobbbbbbbbboobbbbbbbbbbbbbbbbbo',
  'obBobbbbbbbobBobbbbbbbbbbbbbbbbo',
  '.oobnnbbbnnboobbbbbbbbbbbbbbbbbo',
  '...obnebbnebobbbbbbbbbbbbbbbboBo',
  '...obbbbbbbbobbbbbbbbbbbbbbbboBo',
  '...obssssssbobbbbbbbbbbbbbbbboBo',
  '...osskssksso.obbbbbbbbbbbbbboBo',
  '...osswsswsso.obbbbbbbbbbbbBBoBo',
  '....oswsswso..obbbbbbbbbbbBBBoBo',
  '.....oowwoo...obbbbBBBBBBBBbbokk',
  '......o..o.....obbbooooooobbbokk',
  '...............obbbo.....obbbo..',
  '...............obBbo.....obBbo..',
  '...............obBBo.....obBBo..',
  '...............owwwo.....owwwo..',
  '...............ooooo.....ooooo..',
];
const FLAMENCO = [
  '......oooo..............',
  '....ooppppff............',
  '...opppppfDf............',
  '..okpnnpppff............',
  '.okkpneppppo......oo....',
  '.okkooopppo......offo...',
  '.oko...oppo....ooffffo..',
  '..o....oppo...offwffwfo.',
  '......oppo....offffffffo',
  '.....oppo......owffwffo.',
  '.....oppo.......offffo..',
  '.....opppoooo....owwo...',
  '......opppppppoooppo....',
  '.......oppppPPppppo.....',
  '.......oDDDDDDDDDDo.....',
  '.......oDDwDDDwDDDo.....',
  '......oDDDDDwDDDwDDo....',
  '.....owwowwowwowwowwo...',
  '.....oDDDDDDDDDDDDDDDo..',
  '....oDDwDDDwDDDwDDDwDDo.',
  '...owwowwowwowwowwowwowo',
  '...oooooooooooooooooooo.',
  '..........ok......ok....',
  '.........okk.....okk....',
];
const CUB = [
  '..k.......k..',
  '..ok.....ko..',
  '..omo...omo..',
  '..ommooommo..',
  '.ommmmmmmmmo.',
  '.omnemmmnemo.',
  '.ommmmkmmmmo.',
  '..owwwwwwwo..',
  '...ommmmmo...',
  '...ommmmmo...',
  '...owo.owo...',
];

const INK = {
  o: 'out', k: 'pants2', m: 'shirt', s: 'shirt2', w: 'skin', n: 'skin', e: 'out',
  b: 'pants', B: 'pants2', p: 'lens', P: 'hair2', f: 'shirt', D: 'shirt2',
};

export function pokemon(T, m) {
  const total = 14;
  const foeX = 124, foeY = 36, allyX = 34, allyY = 56;

  // The arena: a bullring under the sun, or under the lights.
  const bg = new Grid(157, 62).rect(0, 0, 157, 62, 'g1');
  for (let y = 0; y < 22; y++) bg.rect(0, y, 157, 1, y < 4 ? 'g0' : 'g1');
  for (let x = 0; x < 157; x++) {
    const c = Math.round(2.4 * Math.cos((x - 78) / 38));
    bg.rect(x, 8 - c, 1, 14 + c, 'g2').set(x, 8 - c, 'g3');
    if (x % 9 > 2) bg.rect(x, 11 - c, 1, 4, 'g0');
    if (x % 9 > 3 && x % 9 < 8) bg.set(x, 10 - c, 'g0');
    bg.rect(x, 19, 1, 5, 'g3').set(x, 19, 'g4').set(x, 23, 'g2');
    if (x % 16 === 4) bg.rect(x, 20, 1, 3, 'g2');
  }
  for (let i = 0; i < 90; i++) { const x = Math.floor(rand(i, 91) * 157), c = Math.round(2.4 * Math.cos((x - 78) / 38)); if (x % 9 > 3 && x % 9 < 8) bg.set(x, 12 - c + (i % 2), i % 3 ? 'g4' : 'g5'); }
  bg.rect(0, 24, 157, 38, 'g1');
  for (let i = 0; i < 46; i++) bg.rect(Math.floor(rand(i, 93) * 150), 26 + Math.floor(rand(i, 94) * 34), 4, 1, 'g2');
  bg.ellipse(foeX, foeY - 1, 27, 5, 'g3').ellipse(foeX, foeY - 2, 25, 4, 'g4');
  bg.ellipse(allyX, allyY, 32, 6, 'g3').ellipse(allyX, allyY - 1, 30, 5, 'g4');
  let s = bg.svg(T);

  // Rivals. The bull goes first; the reel decides who comes next.
  const art = {
    bull: new Grid(32, 24).sprite(BULL, 0, 2, INK),
    dance: new Grid(32, 24).sprite(FLAMENCO, 4, 0, INK),
    dance2: new Grid(32, 24).sprite(FLAMENCO, 4, 0, INK, { flip: true }),
    lynx: new Grid(32, 24).sprite(LYNX, 1, 2, INK),
  };
  const shade = (g, k) => new Grid(g.w, g.h).blit(g, 0, 0, { recolor: k });
  const foes = new Strip(32, 24)
    .add('bull', art.bull).add('bullhit', shade(art.bull, 'n7'))
    .add('dance', art.dance).add('dance2', art.dance2)
    .add('s0', shade(art.bull, 'out')).add('s1', shade(art.dance, 'out')).add('s2', shade(new Grid(32, 24).blit(art.lynx, 0, 0, { flip: true }), 'out')).add('flash', shade(art.dance, 'n7'));
  const f = new Actor(foeX, foeY, 'bull');
  const idle = (dt, pose) => f.seg(dt, (p, t) => ({ y: foeY - (Math.floor(t * 2.4) % 2), pose: typeof pose === 'function' ? pose(t) : pose }));
  idle(1.55, 'bull');
  f.seg(0.6, (p, t) => ({ x: foeX + [2, -2, 1, 0][Math.floor(t * 12) % 4], pose: Math.floor(t * 12) % 2 ? 'bull' : 'bullhit' }));
  f.seg(0.05, () => ({ x: foeX }));
  idle(0.9, 'bull');
  f.seg(0.22, (p) => ({ x: foeX + 6 * p })).seg(0.22, (p) => ({ x: foeX + 6 - 52 * p, y: foeY + 9 * p })).seg(0.35, (p) => ({ x: foeX - 46 + 46 * p, y: foeY + 9 - 9 * p }));
  idle(1.1, 'bull');
  const boom = f.t;
  f.seg(0.7, (p, t) => ({ x: foeX + [3, -3, 2, -1][Math.floor(t * 12) % 4], pose: Math.floor(t * 12) % 2 ? 'bull' : 'bullhit' }));
  f.seg(0.3, () => ({ x: foeX, pose: 'bull' }));
  const faint = f.t;
  f.seg(0.35, (p) => ({ y: foeY + 26 * p })).hide(0.45);
  const reel = f.t;
  // Slower and slower, like any good slot machine.
    [0.08, 0.08, 0.08, 0.09, 0.1, 0.11, 0.13, 0.15, 0.18, 0.22, 0.28, 0.4].forEach((dt, i) => { f.seg(dt, () => ({ x: foeX, y: foeY, on: true, pose: `s${i % 3}` })); });
  f.seg(0.12, () => ({ pose: 's1' })).seg(0.12, () => ({ pose: 'flash' }));
  const shown = f.t;
  idle(0.7, 'dance');
  const dance = f.t;
  f.seg(1.5, (p, t) => ({ x: foeX + [0, 2, 0, -2][Math.floor(t * 5) % 4], y: foeY - (Math.floor(t * 5) % 2) * 2, pose: Math.floor(t * 5) % 4 < 2 ? 'dance' : 'dance2' }));
  idle(total - f.t, 'dance');
  const foe = f.bake(m, foes, T, { total, fps: 20, rest: { x: foeX, y: foeY, pose: 'bull' } });
  s += `<svg width="157" height="${foeY + 1}" viewBox="0 0 157 ${foeY + 1}"><g class="${m.windows(total, [[faint, shown]])}" opacity="0">${foe}</g></svg><g class="${m.windows(total, [[0, faint], [shown, total]])}">${foe}</g>`;

  // Our side.
  const lynx = new Strip(32, 24).add('idle', art.lynx).add('hit', shade(art.lynx, 'n7'));
  const a = new Actor(allyX, allyY, 'idle');
  const rest = (dt) => a.seg(dt, (p, t) => ({ x: allyX, y: allyY - (Math.floor(t * 2) % 2), pose: 'idle' }));
  rest(1.1);
  a.seg(0.2, (p) => ({ x: allyX - 5 * p })).seg(0.18, (p) => ({ x: allyX - 5 + 58 * p, y: allyY - 16 * p })).hold(0.12).seg(0.3, (p) => ({ x: allyX + 53 - 53 * p, y: allyY - 16 + 16 * p }));
  rest(3.55 - a.t);
  const hurt = a.t;
  a.seg(0.5, (p, t) => ({ x: allyX - [3, 0, 2, 0][Math.floor(t * 12) % 4], pose: Math.floor(t * 12) % 2 ? 'idle' : 'hit' }));
  rest(boom - 0.55 - a.t);
  a.seg(0.2, () => ({ y: allyY + 1 })).seg(0.35, () => ({ y: allyY - 3 }));
  rest(dance + 1 - a.t);
  const hurt2 = a.t;
  a.seg(0.5, (p, t) => ({ x: allyX - [3, 0, 2, 0][Math.floor(t * 12) % 4], pose: Math.floor(t * 12) % 2 ? 'idle' : 'hit' }));
  rest(total - a.t);
  s += a.bake(m, lynx, T, { total, fps: 20, rest: { x: allyX, y: allyY, pose: 'idle' } });

  // Moves: claws, a spark and castanets.
  const claw = new Grid(20, 20);
  for (const i of [0, 6, 12]) claw.line(16 - 10 + i, 1, 1 + i, 18, 'n7').line(17 - 10 + i, 1, 2 + i, 18, 'g7');
  s += `<g class="${m.windows(total, [[1.52, 1.62], [1.7, 1.84]])}" opacity="0">${claw.svg(T, foeX - 12, foeY - 24)}</g>`;
  const star = new Grid(15, 15).poly([[7, 0], [9, 5], [15, 7], [9, 9], [7, 15], [5, 9], [0, 7], [5, 5]], 'n7').rect(6, 6, 3, 3, 'g6');
  s += `<g class="${m.windows(total, [[hurt, hurt + 0.22]])}" opacity="0">${star.svg(T, allyX + 8, allyY - 20)}</g>`;
  const orb = m.sample(total, 24, (t) => {
    const p = (t - (boom - 0.35)) / 0.35;
    return at(Math.round(allyX + 14 + 72 * p), Math.round(allyY - 16 - 20 * p - 14 * 4 * p * (1 - p) * 0.4)) + `;opacity:${p >= 0 && p < 1 ? 1 : 0}`;
  });
  s += `<g class="${orb}" opacity="0"><path fill="${T.g6}" d="M-1 -3h3v1h1v1h1v3h-1v1h-1v1h-3v-1h-1v-1h-1v-3h1v-1h1z"/><path fill="${T.n7}" d="M0 -2h2v3h-2z"/></g>`;
  const ring = [6, 10, 14].map((r, i) => {
    const g = new Grid(33, 33);
    for (let k = 0; k < 12; k++) g.rect(16 + r * Math.cos((k * Math.PI) / 6), 16 + r * Math.sin((k * Math.PI) / 6), 2, 2, i === 1 ? 'n7' : 'g7');
    return `<g class="${m.windows(total, [[boom + i * 0.1, boom + 0.12 + i * 0.1]])}" opacity="0">${g.svg(T, foeX - 17, foeY - 28)}</g>`;
  });
  s += ring.join('');
  const note = ['..##', '..#.', '..#.', '###.', '###.'];
  [0, 0.3, 0.6].forEach((d, i) => {
    const cls = m.sample(total, 16, (t) => {
      const p = (t - dance - 0.15 - d) / 0.75;
      return at(Math.round(foeX - 20 - 62 * p), Math.round(foeY - 14 + 18 * p + 3 * Math.sin(p * 9 + i))) + `;opacity:${p >= 0 && p < 1 ? 1 : 0}`;
    });
    s += `<g class="${cls}" opacity="0">${new Grid(4, 5).sprite(note, 0, 0, { '#': i % 2 ? 'g7' : 'n7' }).svg(T)}</g>`;
  });

  // Egg. It wobbles for a while and then there are two lynxes.
  const egg = new Grid(11, 13).ellipse(5, 7, 5, 6, 'out').ellipse(5, 7, 4, 5, 'skin').rect(3, 4, 2, 2, 'shirt').rect(6, 7, 2, 2, 'shirt').rect(3, 9, 2, 1, 'shirt').rect(6, 10, 1, 1, 'skin2');
  const hatch = 12.1;
  const wob = m.sample(total, 12, (t, i) => {
    const on = [[2.6, 3], [6.4, 6.9], [9.6, 10.1], [11.3, hatch]].some(([p, q]) => t >= p && t < q);
    return `transform:translateX(${on ? [-1, 0, 1, 0][i % 4] : 0}px);opacity:${t < hatch ? 1 : 0}`;
  });
  s += `<g transform="translate(66 45)"><g class="${wob}">${egg.svg(T)}</g></g>`;
  const cub = new Grid(13, 11).sprite(CUB, 0, 0, INK);
  const heart = new Grid(7, 6).sprite(['.#...#.', '###.###', '#######', '.#####.', '..###..', '...#...'], 0, 0, { '#': 'g7' });
  const pop = m.sample(total, 16, (t) => at(0, t < hatch ? 0 : -Math.round(Math.abs(6 * Math.sin((t - hatch) * 6.5)) * (t - hatch < 0.97 ? 1 : 0.4))) + `;opacity:${t >= hatch ? 1 : 0}`);
  s += `<g transform="translate(65 47)"><g class="${pop}" opacity="0">${cub.svg(T)}<g class="${m.keys(0.8, [[0, 'transform:none'], [0.4, 'transform:translateY(-2px)']])}">${heart.svg(T, 3, -8)}</g></g></g>`;
  const shell = new Grid(23, 14).rect(2, 3, 2, 2, 'skin').rect(18, 2, 2, 2, 'skin').rect(0, 9, 2, 1, 'skin').rect(21, 8, 2, 2, 'skin').rect(10, 0, 2, 2, 'shirt');
  s += `<g class="${m.windows(total, [[hatch, hatch + 0.25]])}" opacity="0">${shell.svg(T, 60, 42)}</g>`;

  // Status boxes.
  const box = (x, y, w, name) => new Grid(157, 62).rect(x + 1, y, w - 2, 14, 'out').rect(x, y + 1, w, 12, 'out').rect(x + 1, y + 1, w - 2, 12, 'bg2').text(name, x + 4, y + 3, 'n7').rect(x + 4, y + 9, w - 8, 3, 'n2');
  const hp = (x, y, w, steps) => {
    const full = w - 8;
    const fr = steps.map(([t, v]) => [t, `transform:translateX(${Math.round(-full * (1 - v))}px)`]);
    const cls = m.keys(total, [...fr, [total, fr[fr.length - 1][1]]], { linear: true });
    return `<svg x="${x + 4}" y="${y + 9}" width="${full}" height="3" viewBox="0 0 ${full} 3"><g class="${cls}"><path fill="${T.g6}" d="M0 0h${full}v3h-${full}z"/></g></svg>`;
  };
  const names = [['TORO', [[0, faint]]], ['???', [[faint + 0.3, shown]]], ['FLAMENCO', [[shown, total]]]];
  names.forEach(([n, w], i) => (s += `<g class="${m.windows(total, w)}"${i ? ' opacity="0"' : ''}>${box(6, 4, 56, n).svg(T)}</g>`));
  s += hp(6, 4, 56, [[0, 1], [1.7, 1], [2.3, 0.46], [boom + 0.15, 0.46], [boom + 0.8, 0], [shown, 0], [shown + 0.5, 1]]);
  s += box(96, 37, 56, 'LINCE').svg(T) + hp(96, 37, 56, [[0, 1], [hurt + 0.1, 1], [hurt + 0.5, 0.72], [hurt2 + 0.1, 0.72], [hurt2 + 0.5, 0.4], [hatch + 0.5, 0.4], [hatch + 1, 1]]);

  // Every fight starts and ends with blinds.
  const blind = m.sample(total, 24, (t) => {
    const p = t < 0.45 ? 1 - t / 0.45 : t > total - 0.4 ? (t - total + 0.4) / 0.4 : 0;
    return `transform:translateX(${Math.round(-158 + 158 * p)}px)`;
  });
  const bars = [0, 1, 2, 3].map((i) => `M0 ${i * 16}h157v8h-157z`).join('');
  s += `<g class="${blind}" style="transform:translateX(-158px)"><path fill="${T.out}" d="${bars}"/></g><g transform="translate(157 8) scale(-1 1)"><g class="${blind}" style="transform:translateX(-158px)"><path fill="${T.out}" d="${bars}"/></g></g>`;
  return s;
}
