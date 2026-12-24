// Madrid, landmark by landmark. Every function draws on a grid with its feet
// at `base` and takes the colour roles for walls, shade, light edge and windows.

import { rand } from '../engine/motion.mjs';

const col = (over = {}) => ({ wall: 'g2', shade: 'g1', edge: 'g3', lit: 'g5', ...over });

/** Regular windows. `lit` of them (0..1) are on. */
function windows(g, x, y, cols, rows, dx, dy, c, seed, lit = 0.35, w = 1, h = 1) {
  for (let r = 0; r < rows; r++)
    for (let i = 0; i < cols; i++)
      g.rect(x + i * dx, y + r * dy, w, h, rand(seed, r, i) < lit ? c.lit : c.shade);
}

export function block(g, x, base, w, h, seed, over) {
  const c = col(over);
  g.rect(x, base - h, w, h, c.wall).rect(x, base - h, w, 1, c.edge);
  g.rect(x + w - 1, base - h, 1, h, c.shade);
  windows(g, x + 2, base - h + 3, Math.floor((w - 3) / 3), Math.floor((h - 4) / 4), 3, 4, c, seed, 0.3, 1, 2);
  if (rand(seed, 7) > 0.55) g.rect(x + 3, base - h - 3, 3, 3, c.wall).rect(x + 3, base - h - 3, 3, 1, c.edge);
  if (rand(seed, 8) > 0.5) g.rect(x + w - 4, base - h - 5, 1, 5, c.edge);
}

/** Puerta de Europa: the two leaning KIO towers. 52 wide. */
export function kio(g, x, base, over) {
  const c = col(over), h = 38, w = 14, lean = 10;
  for (let y = 0; y < h; y++) {
    const off = Math.round((lean * y) / h), row = base - 1 - y;
    const band = y % 4 === 3;
    g.rect(x + off, row, w, 1, band ? c.shade : c.wall);
    g.rect(x + 52 - w - off, row, w, 1, band ? c.shade : c.wall);
    // The diagonal steel band that crosses each facade.
    const d = Math.round((w - 2) * (y / h));
    g.set(x + off + d, row, c.edge).set(x + off + d + 1, row, c.edge);
    g.set(x + 51 - off - d, row, c.edge).set(x + 50 - off - d, row, c.edge);
  }
  g.rect(x + lean, base - h, w, 1, c.edge).rect(x + 52 - w - lean, base - h, w, 1, c.edge);
  g.rect(x + lean + 6, base - h - 1, 3, 1, c.lit).rect(x + 52 - lean - 9, base - h - 1, 3, 1, c.lit);
}

/** Cuatro Torres, on the Castellana. 58 wide. */
export function cuatroTorres(g, x, base, over) {
  const c = col(over);
  const face = (x0, w, h, seed) => {
    g.rect(x0, base - h, w, h, c.wall).rect(x0 + w - 2, base - h, 2, h, c.shade);
    for (let y = base - h + 4; y < base - 2; y += 3) g.rect(x0 + 1, y, w - 3, 1, rand(seed, y) > 0.72 ? c.lit : c.shade);
  };
  // Emperador: its square base becomes a pointed ellipse at the top.
  face(x, 11, 44, 1);
  g.rect(x + 1, base - 47, 9, 3, c.wall).rect(x + 2, base - 50, 7, 3, c.wall).rect(x + 4, base - 52, 3, 2, c.wall);
  g.rect(x + 4, base - 52, 3, 1, c.edge);
  // De Cristal: faceted, with a slanted crown.
  face(x + 15, 12, 50, 2);
  for (let i = 0; i < 12; i++) g.rect(x + 15 + i, base - 50 - Math.round(i * 0.6), 1, 8, i > 9 ? c.shade : c.wall);
  for (let i = 0; i < 12; i++) g.set(x + 15 + i, base - 50 - Math.round(i * 0.6), c.edge);
  // PwC: three curved leaves.
  face(x + 31, 11, 48, 3);
  g.rect(x + 32, base - 50, 9, 2, c.wall).rect(x + 33, base - 51, 7, 1, c.edge);
  g.rect(x + 34, base - 48, 1, 46, c.shade).rect(x + 38, base - 48, 1, 46, c.shade);
  // Cepsa: a frame that holds three hanging blocks.
  g.rect(x + 46, base - 54, 12, 54, c.wall).rect(x + 46, base - 54, 12, 1, c.edge);
  g.rect(x + 49, base - 51, 6, 5, null).rect(x + 49, base - 51, 6, 5, c.sky ?? c.shade);
  for (const y of [45, 30, 15]) g.rect(x + 48, base - y, 8, 12, c.shade);
  for (let i = 0; i < 9; i++) g.rect(x + 49, base - 43 + i * 5, 6, 1, rand(9, i) > 0.6 ? c.lit : c.wall);
  g.rect(x + 57, base - 54, 1, 54, c.shade);
}

/** Torrespana, "el Piruli". 15 wide. */
export function piruli(g, x, base, over) {
  const c = col(over), m = x + 7;
  g.rect(m - 1, base - 46, 3, 46, c.wall).rect(m + 1, base - 46, 1, 46, c.shade);
  g.rect(m - 2, base - 8, 5, 8, c.wall).rect(m - 3, base - 3, 7, 3, c.wall);
  g.rect(m - 5, base - 40, 11, 2, c.wall).rect(m - 7, base - 38, 15, 3, c.wall).rect(m - 5, base - 35, 11, 2, c.shade);
  g.rect(m - 7, base - 38, 15, 1, c.edge);
  for (let i = -6; i <= 6; i += 2) g.set(m + i, base - 37, c.lit);
  g.rect(m - 4, base - 46, 9, 3, c.wall).rect(m - 4, base - 46, 9, 1, c.edge).rect(m - 4, base - 44, 9, 1, c.shade);
  g.rect(m, base - 60, 1, 14, c.edge).rect(m - 1, base - 52, 3, 6, c.wall);
}

/** Edificio Telefonica, Gran Via. 26 wide. */
export function telefonica(g, x, base, over) {
  const c = col(over);
  g.rect(x, base - 24, 26, 24, c.wall).rect(x, base - 24, 26, 1, c.edge);
  g.rect(x + 3, base - 34, 20, 10, c.wall).rect(x + 3, base - 34, 20, 1, c.edge);
  g.rect(x + 7, base - 43, 12, 9, c.wall).rect(x + 7, base - 43, 12, 1, c.edge);
  g.rect(x + 9, base - 49, 8, 6, c.wall).rect(x + 9, base - 49, 8, 1, c.edge);
  g.rect(x + 11, base - 52, 4, 3, c.wall).rect(x + 12, base - 56, 2, 4, c.edge);
  windows(g, x + 2, base - 21, 8, 5, 3, 4, c, 21, 0.42, 1, 2);
  windows(g, x + 5, base - 31, 6, 2, 3, 4, c, 22, 0.42, 1, 2);
  windows(g, x + 9, base - 41, 3, 2, 4, 4, c, 23, 0.6, 2, 2);
  // The clock.
  g.rect(x + 11, base - 48, 4, 4, c.shade).rect(x + 12, base - 47, 2, 2, c.lit);
  g.rect(x + 25, base - 24, 1, 24, c.shade).rect(x + 22, base - 34, 1, 10, c.shade).rect(x + 18, base - 43, 1, 9, c.shade);
}

/** Edificio Metropolis, with its dome and winged Victory. 24 wide. */
export function metropolis(g, x, base, over) {
  const c = col(over);
  g.rect(x, base - 20, 24, 20, c.wall).rect(x, base - 20, 24, 1, c.edge);
  windows(g, x + 2, base - 17, 7, 4, 3, 4, c, 31, 0.4, 1, 2);
  g.rect(x + 6, base - 27, 12, 7, c.wall).rect(x + 5, base - 27, 14, 1, c.edge);
  for (let i = 0; i < 4; i++) g.rect(x + 7 + i * 3, base - 25, 1, 4, i % 2 ? c.lit : c.shade);
  g.ellipse(x + 11.5, base - 28, 5.6, 6.5, c.wall);
  g.rect(x + 5, base - 27, 14, 1, c.edge);
  g.line(x + 9, base - 33, x + 7, base - 29, c.edge).line(x + 11, base - 34, x + 11, base - 29, c.shade);
  g.rect(x + 10, base - 37, 4, 3, c.wall).rect(x + 11, base - 42, 2, 5, c.edge);
  // Wings.
  g.set(x + 9, base - 42, c.edge).set(x + 10, base - 41, c.edge).set(x + 13, base - 41, c.edge).set(x + 14, base - 42, c.edge);
  g.rect(x + 23, base - 20, 1, 20, c.shade);
}

/** Edificio Capitol, the prow of Gran Via. 18 wide. The sign is animated apart. */
export function capitol(g, x, base, over) {
  const c = col(over);
  g.rect(x, base - 26, 18, 26, c.wall).rect(x, base - 26, 18, 1, c.edge);
  g.rect(x + 3, base - 38, 12, 12, c.wall).rect(x + 4, base - 39, 10, 1, c.edge);
  g.rect(x + 7, base - 45, 4, 6, c.wall).rect(x + 8, base - 48, 2, 3, c.edge);
  for (let y = base - 23; y < base - 2; y += 3) g.rect(x + 1, y, 15, 1, rand(41, y) > 0.55 ? c.lit : c.shade);
  g.rect(x + 17, base - 26, 1, 26, c.shade).rect(x + 14, base - 38, 1, 12, c.shade);
}

/** Puerta de Alcala. 48 wide. */
export function alcala(g, x, base, over) {
  const c = col({ wall: 'g3', edge: 'g4', ...over });
  g.rect(x, base - 17, 48, 17, c.wall).rect(x - 1, base - 18, 50, 1, c.edge).rect(x, base - 15, 48, 1, c.shade);
  // Raised centre with its pediment.
  g.rect(x + 15, base - 23, 18, 5, c.wall).rect(x + 14, base - 24, 20, 1, c.edge).rect(x + 17, base - 22, 14, 3, c.shade);
  for (let i = 0; i < 5; i++) g.rect(x + 15 + i * 2, base - 25 - i, 18 - i * 4, 1, i === 4 ? c.edge : c.wall);
  // Three round arches, two square doors.
  for (const cx of [15, 23, 31]) {
    g.rect(x + cx - 2, base - 9, 5, 9, c.hole ?? 'g0').rect(x + cx - 1, base - 11, 3, 2, c.hole ?? 'g0');
    g.rect(x + cx - 1, base - 12, 3, 1, c.edge);
  }
  for (const cx of [5, 41]) g.rect(x + cx - 1, base - 9, 4, 9, c.hole ?? 'g0').rect(x + cx - 2, base - 10, 6, 1, c.edge);
  // Columns, urns and trophies.
  for (const i of [1, 10, 19, 27, 36, 46]) g.rect(x + i, base - 14, 1, 14, c.edge);
  for (const i of [1, 6, 11, 36, 41, 46]) g.rect(x + i, base - 20, 1, 2, c.edge);
}

/** Torre de Madrid and Edificio Espana. 42 wide. */
export function plazaEspana(g, x, base, over) {
  const c = col(over);
  g.rect(x, base - 26, 28, 26, c.wall).rect(x + 4, base - 34, 20, 8, c.wall).rect(x + 8, base - 41, 12, 7, c.wall);
  g.rect(x, base - 26, 4, 1, c.edge).rect(x + 24, base - 26, 4, 1, c.edge).rect(x + 4, base - 34, 4, 1, c.edge);
  g.rect(x + 20, base - 34, 4, 1, c.edge).rect(x + 8, base - 41, 12, 1, c.edge);
  windows(g, x + 2, base - 23, 9, 6, 3, 4, c, 51, 0.36, 1, 2);
  windows(g, x + 6, base - 31, 6, 2, 3, 4, c, 52, 0.36, 1, 2);
  windows(g, x + 10, base - 39, 3, 1, 4, 4, c, 53, 0.5, 2, 2);
  g.rect(x + 13, base - 44, 2, 3, c.edge);
  g.rect(x + 30, base - 46, 12, 46, c.wall).rect(x + 30, base - 46, 12, 1, c.edge).rect(x + 32, base - 49, 8, 3, c.wall);
  windows(g, x + 32, base - 43, 3, 10, 3, 4, c, 54, 0.4, 1, 2);
  g.rect(x + 41, base - 46, 1, 46, c.shade).rect(x + 36, base - 53, 1, 4, c.edge);
}

/** Faro de Moncloa, next door to ETSIT. 18 wide. */
export function faro(g, x, base, over) {
  const c = col(over), m = x + 9;
  g.rect(m - 1, base - 40, 3, 40, c.wall).rect(m + 1, base - 40, 1, 40, c.shade);
  g.rect(m - 8, base - 42, 17, 3, c.wall).rect(m - 6, base - 39, 13, 2, c.wall).rect(m - 3, base - 37, 7, 2, c.shade);
  g.rect(m - 8, base - 43, 17, 1, c.edge);
  for (let i = -7; i <= 7; i += 2) g.set(m + i, base - 41, c.lit);
  g.rect(m - 2, base - 46, 5, 3, c.wall).rect(m, base - 52, 1, 6, c.edge);
}

/** El Oso y el Madrono, the city's emblem. 27 wide, 31 high. */
export const OSO = [
  '..............ttttttt......',
  '...........tttTttttTttt....',
  '..........ttTttttrttttTt...',
  '.........tttttrtttttttttt..',
  '.........tTttttttTttrtttt..',
  '..bb.bb..ttttttttttttttTt..',
  '..bbbbbb..trttTtttrttttt...',
  '.bbbbbbbbb.tttttttttTtt....',
  '.bbbbbobbbbb.tttttttt......',
  '.bbbbbbbbbbbk...nn.........',
  '.bbbbbbbbbbb....nn.........',
  '..bbbbbbBB......nn.........',
  '..bbbbbbb.......nN.........',
  '..bbbbbbbbbb.bbbbN.........',
  '.bbbbbbbbbbbbbbbbN.........',
  '.bbbbbbbbbbbbbB.nN.........',
  '.bbbbbbbbBBBB...nN.........',
  'bbbbbbbbbb.....bbN.........',
  'bbbbbbbbbbbbbbbbbN.........',
  'bbbbbbbbbbbbbbB.nN.........',
  'bbbbbbbbbbBB....nN.........',
  'bbbbbbbbbbb.....nN.........',
  'bbbbbbbbbbbb....nN.........',
  '.bbbbbBbbbbb....nN.........',
  '.bbbbB..bbbb....nN.........',
  '.bbbbb..bbbbb..nnNN........',
  'ppppppppppppppppppppppp....',
  'pPPPPPPPPPPPPPPPPPPPPPp....',
  'pPPPPPPPPPPPPPPPPPPPPPp....',
  '.ppppppppppppppppppppp.....',
  'ppppppppppppppppppppppp....',
];

export const OSO_INK = { t: 'g5', T: 'g6', r: 'g7', n: 'n4', N: 'n3', b: 'n5', B: 'n4', o: 'out', k: 'out', p: 'n4', P: 'n3' };
