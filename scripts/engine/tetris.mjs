// Finds a Tetris game that ends in a perfect board.
//
// The stack has a fixed number of items per category, and every category owns a
// band of rows. This looks for a tiling of the whole board with tetrominoes,
// spreads the spare cells so that every piece carries its share, and sorts the
// pieces so that each one can really fall into place.

const BASE = {
  I: [[0, 0], [1, 0], [2, 0], [3, 0]],
  O: [[0, 0], [1, 0], [0, 1], [1, 1]],
  T: [[0, 0], [1, 0], [2, 0], [1, 1]],
  S: [[1, 0], [2, 0], [0, 1], [1, 1]],
  Z: [[0, 0], [1, 0], [1, 1], [2, 1]],
  J: [[0, 0], [0, 1], [1, 1], [2, 1]],
  L: [[2, 0], [0, 1], [1, 1], [2, 1]],
};

const sorted = (cells) => {
  const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1]));
  return cells.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
};

const ORIENTATIONS = Object.entries(BASE).flatMap(([type, base]) => {
  const seen = new Map();
  let cells = base;
  for (let q = 0; q < 4; q++) {
    const n = sorted(cells), key = JSON.stringify(n);
    if (!seen.has(key)) seen.set(key, { type, cells: n });
    cells = cells.map(([x, y]) => [-y, x]);
  }
  return [...seen.values()];
});

function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(list, rnd) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** One random tiling, or null when the search takes too long. */
function tile(cols, rows, rnd) {
  const board = new Array(cols * rows).fill(-1), pieces = [], used = {};
  const most = Math.ceil((cols * rows) / 4 / 7) + 1;
  let budget = 40000;
  const holes = () => {
    // Every empty region needs a multiple of four cells.
    const seen = new Uint8Array(board.length);
    for (let i = 0; i < board.length; i++) {
      if (board[i] !== -1 || seen[i]) continue;
      const stack = [i];
      seen[i] = 1;
      let n = 0;
      while (stack.length) {
        const c = stack.pop(), x = c % cols;
        n++;
        for (const d of [x > 0 ? c - 1 : -1, x < cols - 1 ? c + 1 : -1, c - cols, c + cols])
          if (d >= 0 && d < board.length && board[d] === -1 && !seen[d]) { seen[d] = 1; stack.push(d); }
      }
      if (n % 4) return true;
    }
    return false;
  };
  const go = () => {
    const at = board.indexOf(-1);
    if (at < 0) return true;
    if (--budget < 0) return false;
    const x0 = at % cols, y0 = Math.floor(at / cols);
    for (const o of shuffle(ORIENTATIONS, rnd)) {
      if ((used[o.type] ?? 0) >= most) continue;
      const cells = o.cells.map(([x, y]) => [x0 + x - o.cells[0][0], y0 + y]);
      if (cells.some(([x, y]) => x < 0 || x >= cols || y >= rows || board[y * cols + x] !== -1)) continue;
      const id = pieces.length;
      for (const [x, y] of cells) board[y * cols + x] = id;
      pieces.push({ type: o.type, cells });
      used[o.type] = (used[o.type] ?? 0) + 1;
      if (!holes() && go()) return true;
      pieces.pop();
      used[o.type]--;
      for (const [x, y] of cells) board[y * cols + x] = -1;
    }
    return false;
  };
  return go() && Object.keys(BASE).every((k) => used[k]) ? { board, pieces } : null;
}

/** Order in which everything can fall: whatever is below goes first. */
function drops({ board, pieces }, cols, rows, rnd) {
  const needs = pieces.map(() => new Set());
  for (let y = 0; y + 1 < rows; y++)
    for (let x = 0; x < cols; x++) {
      const a = board[y * cols + x], b = board[(y + 1) * cols + x];
      if (a !== b) needs[a].add(b);
    }
  const order = [], left = new Set(pieces.keys());
  let last = -10;
  while (left.size) {
    const free = [...left].filter((i) => [...needs[i]].every((j) => !left.has(j)));
    if (!free.length) return null; // two pieces hug each other
    const score = (i) => {
      const c = pieces[i].cells, mx = c.reduce((s, q) => s + q[0], 0) / 4;
      return Math.max(...c.map((q) => q[1])) * 2 + Math.min(4, Math.abs(mx - last)) * 0.45 + rnd();
    };
    const pick = free.map((i) => [score(i), i]).sort((a, b) => b[0] - a[0])[0][1];
    last = pieces[pick].cells.reduce((s, q) => s + q[0], 0) / 4;
    order.push(pick);
    left.delete(pick);
  }
  return order;
}

/** Gives every piece its spare cells so that each band ends up with the right number. */
function spare(pieces, bandOf, want, each, rnd) {
  const slots = pieces.flatMap((_, i) => Array(each).fill(i));
  const got = want.map(() => []); // slots that chose each band
  const place = (s, seen) => {
    for (const b of shuffle(new Set(pieces[slots[s]].cells.map((c) => bandOf(c[1]))), rnd)) {
      if (seen.has(b)) continue;
      seen.add(b);
      if (got[b].length < want[b]) { got[b].push(s); return true; }
      for (let k = 0; k < got[b].length; k++) if (place(got[b][k], seen)) { got[b][k] = s; return true; }
    }
    return false;
  };
  for (const s of shuffle(slots.keys(), rnd)) place(s, new Set());
  if (got.some((g, b) => g.length < want[b])) return null;
  const out = new Set();
  for (let b = 0; b < want.length; b++)
    for (const s of got[b]) {
      const near = ([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => out.has(`${x + dx},${y + dy}`)).length;
      const free = pieces[slots[s]].cells.filter((c) => bandOf(c[1]) === b && !out.has(`${c}`));
      if (!free.length) return null;
      out.add(`${free.map((c) => [near(c) + rnd() * 0.5, c]).sort((p, q) => p[0] - q[0])[0][1]}`);
    }
  return out;
}

/**
 * items: number of items per band, top to bottom. Returns the pieces in drop
 * order, with their cells, and the set of spare cells as 'x,y'.
 */
export function solve({ cols, rows, band, items, seed = 1 }) {
  const want = items.map((n) => cols * band - n);
  if (want.some((n) => n < 0)) throw new Error('a category has more items than cells: make the board wider');
  if ((cols * rows) % 4) throw new Error('the board has to be a multiple of four cells');
  const each = Math.ceil(want.reduce((a, b) => a + b, 0) / ((cols * rows) / 4));
  for (let k = 0; k < 4000; k++) {
    const rnd = random(seed * 7919 + k), t = tile(cols, rows, rnd);
    if (!t) continue;
    const order = drops(t, cols, rows, rnd);
    const empty = order && spare(t.pieces, (y) => Math.floor(y / band), want, each, rnd);
    if (empty) return { pieces: order.map((i) => t.pieces[i]), empty };
  }
  throw new Error('no perfect game found: try another seed');
}
