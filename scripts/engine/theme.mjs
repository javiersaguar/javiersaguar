// Two palettes, one drawing. The dark theme is Madrid at night and the light
// theme is the same city by day. Scenes ask for colours by role, never by hex.

export const DARK = {
  id: 'dark',
  night: true,
  // Interface. Same palette as the portfolio.
  bg: '#0c0d0b', bg2: '#131512', line: '#2c2e29',
  ink: '#eceee6', ink2: '#c9ccc1', muted: '#8d9288',
  acc: '#5ce483', dim: '#2a6b3d', hi: '#b6f7c8',
  // Scenery, from the backdrop (g0) to the brightest light (g7).
  g0: '#0f1410', g1: '#141d16', g2: '#1a2b1f', g3: '#21422d',
  g4: '#2a6b3d', g5: '#3f9f5d', g6: '#5ce483', g7: '#b6f7c8',
  lit1: '#2b6a3e', lit2: '#409f5e', // windows, far and near
  n1: '#1c1f1b', n2: '#2c2e29', n3: '#474b43', n4: '#6b7066', n5: '#8d9288', n6: '#c9ccc1', n7: '#eceee6',
  // The player keeps his own colours in both themes.
  out: '#0c0d0b', skin: '#eceee6', skin2: '#b9beb0',
  hair: '#2f7a45', hair2: '#52c475', hair0: '#1c4a2b',
  lens: '#b9f5c9', shirt: '#5ce483', shirt2: '#379653', pants: '#7b8176', pants2: '#50554c', shoe: '#eceee6',
  // Paper, screens and other props that do not invert.
  paper: '#eceee6', paper2: '#b9beb0', pen: '#2c2e29', scr: '#0a120c',
};

export const LIGHT = {
  id: 'light',
  night: false,
  bg: '#f8faf8', bg2: '#eef4ef', line: '#b8c8bc',
  ink: '#17261c', ink2: '#344b3b', muted: '#526858',
  acc: '#1c763a', dim: '#c1d8c7', hi: '#115b2b',
  g0: '#f1f6f2', g1: '#e4eee7', g2: '#d2e2d7', g3: '#b7d2bf',
  g4: '#8cbb9a', g5: '#4a9a66', g6: '#1c763a', g7: '#115b2b',
  lit1: '#9cc5a8', lit2: '#5fa878',
  n1: '#e6ece7', n2: '#cbd6cd', n3: '#a9b9ad', n4: '#7f9385', n5: '#526858', n6: '#344b3b', n7: '#17261c',
  out: '#17261c', skin: '#fbfdfb', skin2: '#cfdcd2',
  hair: '#2c4d38', hair2: '#4f8563', hair0: '#17261c',
  lens: '#c4ecd0', shirt: '#3aa861', shirt2: '#1c763a', pants: '#64796a', pants2: '#3f5546', shoe: '#17261c',
  paper: '#ffffff', paper2: '#c4d3c8', pen: '#6d8374', scr: '#f8fcf9',
};

export const THEMES = [DARK, LIGHT];
