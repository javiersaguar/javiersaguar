// The player: curly hair, round glasses, green shirt. Every pose shares one
// head and swaps body and face, so he stays the same person in every scene.

import { Grid } from '../engine/grid.mjs';

export const HERO_W = 22;
export const HERO_H = 26;

export const HERO_INK = {
  o: 'out', h: 'hair', H: 'hair2', d: 'hair0', s: 'skin', c: 'skin2', l: 'lens', e: 'out',
  t: 'shirt', T: 'shirt2', p: 'pants', P: 'pants2', b: 'shoe', w: 'skin',
};

const HEAD = [
  '.....ooo.ooo.....',
  '...ooHHhoHHhoo...',
  '..oHHhhdhHhhdHo..',
  '.oHhhdhhhhdhhhHo.',
  'ohhhhHHhhhhHHhhho',
  'ohdhHhhdhhHhhdhho',
  'ohhdhhhhdhhhhhhdo',
  '.ohdshdhhsdhsdho.',
  '.odssssssssssddo.',
  '.odsssssssssssso.',
  'ocssssssssssssso.',
  'occsssssssssssso.',
  '.ocsssssssssssso.',
  '..osssssssssssso.',
  '..ossssssssssso..',
  '...ossssssssso...',
  '....ooooooooo....',
];

// Glasses and mouth, drawn over the head at (3, 8).
const FACES = {
  open: ['.ooo...ooo.', 'olllo.olllo', 'olelooolelo', 'olllo.olllo', '.ooo...ooo.', '........o..', '.....ooo...'],
  blink: ['.ooo...ooo.', 'olllo.olllo', 'oeeeoooeeeo', 'olllo.olllo', '.ooo...ooo.', '........o..', '.....ooo...'],
  talk: ['.ooo...ooo.', 'olllo.olllo', 'olelooolelo', 'olllo.olllo', '.ooo...ooo.', '.....ooo...', '.....ooo...'],
  happy: ['.ooo...ooo.', 'olllo.olllo', 'olelooolelo', 'oeleo.oeleo', '.ooo...ooo.', '...o....o..', '....oooo...'],
  plain: ['...........', '...........', '..oo...oo..', '..oo...oo..', '...........', '........o..', '.....ooo...'],
  plainBlink: ['...........', '...........', '...........', '..oo...oo..', '...........', '........o..', '.....ooo...'],
  plainHappy: ['...........', '...........', '..oo...oo..', '.o..o.o..o.', '...........', '...o....o..', '....oooo...'],
  glint: ['.ooo...ooo.', 'ollwo.ollwo', 'olwlooolwlo', 'owllo.owllo', '.ooo...ooo.', '........o..', '.....ooo...'],
};

const BODIES = {
  idle: [
    '....oTttttTo....',
    '...oTtttttTTo...',
    '...oTtttttTTo...',
    '...osTttttTso...',
    '....oPppppPo....',
    '....oppoPppo....',
    '....oppoPppo....',
    '....obbo.obbo...',
  ],
  run1: [
    '....oTttttTo....',
    '..ooTtttttTToo..',
    '.osTTotttToTTso.',
    '..oo.oTttTo.oo..',
    '....oPppppPo....',
    '..ooPPpoopppoo..',
    '.obPPoo..ooppbo.',
    '.obbo......obbo.',
  ],
  run2: [
    '....oTttttTo....',
    '....oTttTTto....',
    '....osTTTtto....',
    '....oottttTo....',
    '....oPppppPo....',
    '....oPppoppo....',
    '...obPo.oppo....',
    '...oboo.obbo....',
  ],
  run3: [
    '....oTttttTo....',
    '..oTTtttttTTo...',
    '.osTotttttoTTso.',
    '..oo.oTttTo.oo..',
    '....oPppppPo....',
    '..oopppooPPPoo..',
    '.obppoo..ooPPbo.',
    '.obbo......obbo.',
  ],
  run4: [
    '....oTttttTo....',
    '....oTtTTtTo....',
    '....oTttTTso....',
    '....oTttttoo....',
    '....oPppppPo....',
    '....oppPoPPo....',
    '...obpo.oPPo....',
    '...oboo.obbo....',
  ],
  jump: [
    'oso.oTttttTo.oso',
    'oTTooTttttTooTTo',
    '.oTTTttttttTTTo.',
    '..ooottttttooo..',
    '....oPppppPo....',
    '...oPppooppPo...',
    '..obbPo.oppbo...',
    '..oboo...obbo...',
  ],
  fall: [
    '.oso.oTttTo.oso.',
    '.oTTooTttToTTo..',
    '..oTTTttttTTo...',
    '...oottttttoo...',
    '....oPppppPo....',
    '....oppooppo....',
    '...oppo..oppo...',
    '...obbo..obbo...',
  ],
  land: [
    '................',
    '....oTttttTo....',
    '..ooTtttttTToo..',
    '.osTTotttttoTTso',
    '..ooopPPPPpooo..',
    '...oppppppppo...',
    '..obppo..oppbo..',
    '..obbo....obbo..',
  ],
  slide: [
    '....oTttttTToso.',
    '....oTttttTTTso.',
    '....oTttttTooo..',
    '....oTttttTo....',
    '....oPppppPoo...',
    '....oPppppppbo..',
    '....oPppppppbo..',
    '.....ooooooooo..',
  ],
  wave: [
    '....oTttttTo.oso',
    '...oTtttttTooTTo',
    '...oTtttttTTTTo.',
    '...osTttttToooo.',
    '....oPppppPo....',
    '....oppoPppo....',
    '....oppoPppo....',
    '....obbo.obbo...',
  ],
  cheer: [
    'oso.oTttttTo.oso',
    'oTToTttttttToTTo',
    '.oTTTttttttTTTo.',
    '..ooottttttooo..',
    '....oPppppPo....',
    '....oppoPppo....',
    '....oppoPppo....',
    '....obbo.obbo...',
  ],
  push: [
    '....oTttttTooo..',
    '....oTtttTTTTso.',
    '....oTtttTTTTso.',
    '....oTttttTooo..',
    '....oPppppPo....',
    '..ooPPpooppoo...',
    '.obPPoo.ooppbo..',
    '.obbo.....obbo..',
  ],
  push2: [
    '....oTttttTooo..',
    '....oTtttTTTTso.',
    '....oTtttTTTTso.',
    '....oTttttTooo..',
    '....oPppppPo....',
    '....oPPpoPpo....',
    '...oPPo.oppo....',
    '...obbo.obbo....',
  ],
};

/** One pose on its own HERO_W x HERO_H grid, feet on the bottom row, facing right. */
export function hero(body = 'idle', { face = 'open', bob = 0, tilt = 0, ink = {} } = {}) {
  const g = new Grid(HERO_W, HERO_H), inks = { ...HERO_INK, ...ink };
  g.sprite(BODIES[body], 3, HERO_H - 8, inks);
  const hy = HERO_H - 8 - 16 + bob, hx = 2 + tilt;
  g.sprite(HEAD, hx, hy, inks);
  g.sprite(FACES[face], hx + 3, hy + 8, inks);
  return g;
}

/** The same body with other hair and clothes: whoever comes to play tonight. */
export const FRIEND = { h: 'n4', H: 'n5', d: 'n3', t: 'n5', T: 'n4', p: 'g4', P: 'g3' };

export const flip = (g) => new Grid(g.w, g.h).blit(g, 0, 0, { flip: true });

export const HERO_BODIES = Object.keys(BODIES);
