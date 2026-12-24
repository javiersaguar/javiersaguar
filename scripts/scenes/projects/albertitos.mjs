// Albertitos: an invoice factory. The LLM reads each paper, the versioned
// rules stamp it, and it flies to pay, don't pay or escalate.

import { Grid } from '../../engine/grid.mjs';
import { Actor, Strip } from '../../engine/actor.mjs';

const BEAT = 1.7, MOVE = 0.6; // one invoice per beat; the belt moves, then stops
const PLAN = ['pay', 'pay', 'esc', 'pay', 'no', 'pay'];
const LANES = { pay: ["PAY", 4, 7], no: ["DON'T PAY", 23, 1], esc: ['ESCALATE', 42, 3] };
const STAMP = {
  pay: ['......g', '.....gg', 'g...gg.', 'gg.gg..', '.ggg...', '..g....'],
  no: ['k....k.', '.k..k..', '..kk...', '..kk...', '.k..k..', 'k....k.'],
  esc: ['...g...', '..ggg..', '.g.g.g.', '...g...', '...g...', '...g...'],
};

function paper(mark) {
  const g = new Grid(13, 16);
  g.rect(0, 0, 13, 16, 'out').rect(1, 1, 11, 14, 'paper').rect(9, 1, 3, 3, 'paper2').rect(11, 1, 1, 1, 'out').rect(10, 1, 1, 1, 'out').rect(11, 2, 1, 1, 'out');
  for (const [x, y, w] of [[3, 3, 4], [3, 5, 6], [3, 7, 7], [3, 9, 5], [3, 11, 7]]) g.rect(x, y, w, 1, 'pen');
  if (mark) g.rect(2, 6, 9, 8, 'paper').sprite(STAMP[mark], 3, 7, { g: 'g5', k: 'pen' });
  return g;
}

export function albertitos(T, m) {
  const total = BEAT * PLAN.length;
  const belt = 47;
  // The hall.
  const bg = new Grid(157, 62);
  bg.rect(0, 0, 157, 62, 'g0');
  for (let x = 4; x < 108; x += 13) bg.rect(x, 0, 1, belt, 'g1');
  for (let y = 9; y < belt; y += 12) bg.rect(0, y, 108, 1, 'g1');
  bg.rect(0, 3, 108, 2, 'g2').rect(0, 5, 108, 1, 'g1').rect(18, 1, 3, 6, 'g3').rect(66, 1, 3, 6, 'g3');
  bg.rect(0, belt + 8, 110, 7, 'n1').rect(0, belt + 8, 110, 1, 'n2');
  // Belt with rollers.
  bg.rect(0, belt, 107, 6, 'n2').rect(0, belt, 107, 1, 'n5').rect(0, belt + 5, 107, 1, 'n4');
  for (let x = 6; x < 106; x += 12) bg.disc(x, belt + 3, 1.5, 'n4').set(x, belt + 3, 'n1');
  for (const x of [12, 92]) bg.rect(x, belt + 6, 3, 9, 'n3');
  let s = bg.svg(T);
  const ticks = new Grid(120, 1);
  for (let x = 0; x < 120; x += 8) ticks.rect(x, 0, 3, 1, 'n7');
  const roll = m.sample(BEAT, 24, (t) => `transform:translateX(${Math.round(Math.min(1, t / MOVE) * 16) - 16}px)`);
  s += `<svg x="0" y="${belt}" width="107" height="1" viewBox="0 0 107 1"><g class="${roll}">${ticks.svg(T)}</g></svg>`;

  // Lanes.
  for (const [k, [label, y, docs]] of Object.entries(LANES)) {
    const lane = (hot) => {
      const g = new Grid(47, 18);
      g.rect(0, 0, 47, 18, hot ? 'g3' : 'n1').frame(0, 0, 47, 18, hot ? 'g6' : 'n3').text(label, 3, 3, hot ? 'g7' : 'n6');
      for (let i = 0; i < docs; i++) g.rect(3 + i * 6, 11, 4, 5, hot && i === docs - 1 ? 'g7' : k === 'pay' ? 'g5' : 'n5').rect(4 + i * 6, 13, 2, 1, hot ? 'g3' : 'n1');
      return g;
    };
    s += `<g transform="translate(110 ${y - 3})">${lane(false).svg(T)}`;
    const spans = PLAN.map((d, i) => (d === k ? (i * BEAT + BEAT * 2 + 0.95) % total : null)).filter((v) => v !== null).sort((a, b) => a - b).map((t) => [t, Math.min(total, t + 0.45)]);
    s += `<g class="${m.windows(total, spans)}" opacity="0">${lane(true).svg(T)}</g></g>`;
  }

  // Back half of the machines.
  const back = new Grid(157, 62);
  back.rect(35, 17, 3, 30, 'n4').rect(60, 17, 3, 30, 'n4').rect(37, 17, 1, 30, 'n3');
  back.rect(77, 16, 3, 31, 'n4').rect(102, 16, 3, 31, 'n4').rect(79, 16, 1, 31, 'n3');
  s += back.svg(T);

  // Invoices.
  const strip = new Strip(13, 16).add('new', paper()).add('pay', paper('pay')).add('no', paper('no')).add('esc', paper('esc'));
  const fly = new Grid(13, 16).rect(3, 5, 7, 8, 'out').rect(4, 6, 5, 6, 'paper').rect(5, 8, 3, 1, 'pen').rect(5, 10, 2, 1, 'pen');
  strip.add('fly', fly);
  PLAN.forEach((d, i) => {
    const a = new Actor(-8, belt, 'new');
    const go = (x) => a.seg(MOVE, (p) => ({ x: a0 + (x - a0) * p }));
    let a0 = -8;
    go(49); a0 = 49;
    a.hold(BEAT - MOVE);
    go(91); a0 = 91;
    a.hold(0.52).hold(BEAT - MOVE - 0.52, d);
    go(104);
    a.hop(132, LANES[d][1] + 16, { h: 12, dt: 0.4, up: 'fly', down: 'fly' });
    a.hide(total - a.t);
    s += a.bake(m, strip, T, { total, fps: 20, ax: 6, ay: 16, delay: i * BEAT - total, rest: { x: [49, 91, -30, -30, -30, 22][i], y: belt, pose: i === 1 ? 'pay' : 'new' } });
  });

  // Reader: head, lens and beam.
  const top = new Grid(157, 62);
  top.rect(34, 7, 30, 12, 'n4').rect(35, 8, 28, 10, 'n2').rect(34, 7, 30, 1, 'n6').textCenter('LLM', 49, 10, 'g6').rect(45, 19, 8, 3, 'n5').rect(47, 22, 4, 1, 'g6');
  top.rect(75, 7, 32, 12, 'n4').rect(76, 8, 30, 10, 'n2').rect(75, 7, 32, 1, 'n6').textCenter('RULES', 91, 10, 'n7');
  // Cable that carries the facts.
  top.rect(64, 12, 11, 3, 'n3').rect(64, 13, 11, 1, 'bg');
  const work = [MOVE + 0.05, BEAT - 0.05];
  s += `<g class="${m.windows(BEAT, [work])}" opacity="0"><path fill="${T.g6}" opacity=".22" d="M47 23h4l5 24h-14z"/>`;
  const sweep = m.sample(BEAT, 16, (t) => `transform:translateY(${Math.round(Math.max(0, Math.min(1, (t - work[0]) / 0.9)) * 13)}px)`);
  s += `<g class="${sweep}"><path fill="${T.g7}" d="M42 32h14v1h-14z"/></g></g>`;
  // Stamp.
  const ram = m.sample(BEAT, 20, (t) => {
    const p = t - MOVE;
    return `transform:translateY(${p < 0.3 ? 0 : p < 0.42 ? 4 : p < 0.62 ? 8 : p < 0.75 ? 4 : 0}px)`;
  });
  const press = new Grid(16, 14).rect(6, 0, 4, 9, 'n5').rect(9, 0, 1, 9, 'n4').rect(2, 9, 12, 3, 'n6').rect(3, 12, 10, 1, 'g6');
  s += `<svg x="83" y="16" width="16" height="24" viewBox="0 0 16 24"><g class="${ram}">${press.svg(T)}</g></svg>`;
  s += top.svg(T);
  // Facts travel while the belt moves.
  const facts = m.sample(BEAT, 20, (t) => `transform:translateX(${Math.round(Math.min(1, t / 0.5) * 22) - 11}px)`);
  s += `<svg x="64" y="13" width="11" height="1" viewBox="0 0 11 1"><g class="${facts}"><path fill="${T.g7}" d="M0 0h2v1h-2zM4 0h2v1h-2zM8 0h2v1h-2z"/></g></svg>`;
  // Machine lights and sparks from the stamp.
  s += `<path class="${m.windows(BEAT, [work])}" opacity="0" fill="${T.g6}" d="M36 9h2v2h-2zM60 9h2v2h-2z"/>`;
  s += `<path class="${m.windows(BEAT, [[MOVE + 0.42, MOVE + 0.75]])}" opacity="0" fill="${T.g6}" d="M77 9h2v2h-2zM103 9h2v2h-2zM81 30h2v1h-2zM99 30h2v1h-2zM82 27h1v1h-1zM99 27h1v1h-1z"/>`;
  return s;
}
