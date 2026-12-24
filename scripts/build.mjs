// Builds the profile README and every image in it.
//
//     node scripts/build.mjs [name...]     no dependencies, Node 18 or newer
//
// Each scene is drawn twice, for GitHub's dark and light themes, and once more
// for phones when its layout does not survive a narrow screen.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { THEMES } from './engine/theme.mjs';
import { header } from './scenes/header.mjs';
import { about } from './scenes/about.mjs';
import { card } from './scenes/cards.mjs';
import { button, demo } from './scenes/buttons.mjs';
import { coursework } from './scenes/coursework.mjs';
import { cabinet } from './scenes/arcade.mjs';
import { stack } from './scenes/stack.mjs';
import { certificate } from './scenes/certifications.mjs';
import { title } from './scenes/titles.mjs';
import { footer } from './scenes/footer.mjs';
import { readme } from './readme.mjs';
import { BUTTONS, CERTS, DEMOS, PROJECTS, QUESTS, TITLES } from './content.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const only = process.argv.slice(2);

/** Desktop and phone versions of every item of a list. */
function both(list, folder, draw) {
  return Object.fromEntries(list.flatMap(({ id }) => [
    [`${folder}/${id}`, (T) => draw(T, id)],
    [`m/${folder}/${id}`, (T) => draw(T, id, { mobile: true })],
  ]));
}

const JOBS = {
  header: (T) => header(T),
  'm/header': (T) => header(T, { mobile: true }),
  about: (T) => about(T),
  'm/about': (T) => about(T, { mobile: true }),
  ...both(TITLES, 'titles', title),
  ...both(BUTTONS, 'buttons', button),
  ...both(DEMOS, 'demos', demo),
  footer: (T) => footer(T),
  'm/footer': (T) => footer(T, { mobile: true }),
  coursework: (T) => coursework(T),
  'm/coursework': (T) => coursework(T, { mobile: true }),
  stack: (T) => stack(T),
  'm/stack': (T) => stack(T, { mobile: true }),
  ...Object.fromEntries(CERTS.map((c) => [`certifications/${c.id}`, (T) => certificate(T, c.id)])),
  ...Object.fromEntries(QUESTS.map((q) => [`quests/${q.id}`, (T) => cabinet(T, q.id)])),
  ...Object.fromEntries(PROJECTS.map((p) => [`cards/${p.id}`, (T) => card(T, p.id)])),
};

let bytes = 0;
for (const [name, draw] of Object.entries(JOBS)) {
  if (only.length && !only.some((o) => `${name}/`.startsWith(`${o}/`) || `${name}/`.startsWith(`m/${o}/`))) continue;
  for (const T of THEMES) {
    const file = join(ROOT, 'assets', T.id, `${name}.svg`);
    const data = draw(T);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, data);
    bytes += data.length;
    if (T.night) console.log(`${name.padEnd(28)} ${(data.length / 1024).toFixed(1)} KB`);
  }
}
if (!only.length || only.includes('readme')) writeFileSync(join(ROOT, 'README.md'), readme());
console.log(`Total ${(bytes / 1024).toFixed(0)} KB, both themes`);
