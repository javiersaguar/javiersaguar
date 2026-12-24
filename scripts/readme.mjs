// Writes README.md from the same content as the images.
//
// Every image is a <picture> with a dark and a light file, and small windows get
// their own layout or a full width card. Two details that are easy to break:
//
//   - When a visitor forces a theme, GitHub rewrites the sources that contain the
//     exact text '(prefers-color-scheme: dark)' and ignores their width. Compact
//     sources of solid panels are written without the space, so that they survive.
//   - Titles are transparent and would be unreadable on the wrong theme, so they
//     always keep the space and put the desktop version first.

import { ABOUT, BUTTONS, CERTS, COURSEWORK, DEMOS, FOOTER, HEADER, INVENTORY_ALT, PROJECTS, QUESTS, TITLES } from './content.mjs';

const COMPACT = 1011, WIDE = 1240; // widths of the window where GitHub squeezes the README
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const themes = ['dark', 'light'];
const file = (theme, name) => `assets/${theme}/${name}.svg`;
const source = (media, src, width) => `<source media="${media}" srcset="${src}"${width ? ` width="${width}"` : ''} />`;

function picture(name, alt, { width = '100%', phone, small, titles = false } = {}) {
  let sources;
  if (titles) {
    sources = [
      ...themes.map((t) => source(`(prefers-color-scheme: ${t}) and (min-width: ${COMPACT + 1}px)`, file(t, name))),
      ...themes.map((t) => source(`(prefers-color-scheme: ${t})`, file(t, `m/${name}`))),
    ];
  } else {
    sources = [
      ...(phone ? themes.map((t) => source(`(max-width: ${COMPACT}px) and (prefers-color-scheme:${t})`, file(t, phone), width === '100%' ? '' : '100%')) : []),
      ...(small ? themes.map((t) => source(`(prefers-color-scheme: ${t}) and (max-width: ${WIDE - 1}px)`, file(t, name), small)) : []),
      ...themes.map((t) => source(`(prefers-color-scheme: ${t})`, file(t, name))),
    ];
  }
  return ['<picture>', ...sources.map((s) => `  ${s}`), `  <img src="${file('dark', name)}" width="${width}" align="top" alt="${esc(alt)}" />`, '</picture>'];
}

const indent = (lines, by = '  ') => lines.map((l) => by + l);
const link = (href, pic) => [`<a href="${href}">${pic[0]}`, ...pic.slice(1, -1), `${pic[pic.length - 1]}</a>`];
const block = (...items) => ['<p align="center">', ...items.flatMap((i) => indent(i)), '</p>'].join('\n');
const panel = (name, alt) => block(picture(name, alt, { phone: `m/${name}` }));

/** Items that touch each other: no blank inside a picture, and comments that eat the line breaks. */
const seamless = (items) => {
  const flat = items.map((lines) => lines.map((l) => l.trim()).join(''));
  return ['<p align="center">', ...flat.map((l, i) => `  ${i ? '-->' : ''}${l}${i < flat.length - 1 ? '<!--' : ''}`), '</p>'].join('\n');
};

const title = (id) => {
  const t = TITLES.find((q) => q.id === id);
  return block(picture(`titles/${id}`, t.alt, { titles: true }));
};

export function readme() {
  return [
    panel('header', HEADER.alt),
    block(...BUTTONS.map((b) => link(b.href, picture(`buttons/${b.id}`, b.alt, { width: '32.6%', phone: `m/buttons/${b.id}` })))),
    title('about'),
    panel('about', ABOUT.alt),
    title('featured'),
    block(...PROJECTS.map((p) => link(p.href, picture(`cards/${p.id}`, p.alt, { width: '49%', phone: `cards/${p.id}` })))),
    block(...DEMOS.map((d) => link(d.href, picture(`demos/${d.id}`, d.alt, { width: '32.6%', phone: `m/demos/${d.id}` })))),
    panel('coursework', COURSEWORK.alt),
    title('quests'),
    seamless(QUESTS.map((q) => link(q.href, picture(`quests/${q.id}`, q.alt, { width: '24.9%', small: '49.9%' })))),
    title('stack'),
    panel('stack', INVENTORY_ALT),
    title('certifications'),
    block(...CERTS.map((c) => picture(`certifications/${c.id}`, c.alt, { width: '49%', phone: `certifications/${c.id}` }))),
    panel('footer', FOOTER.alt),
  ].join('\n\n') + '\n';
}
