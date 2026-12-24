// SVG building blocks: documents, panels, pixel text and wrapped body text.

import { readFileSync } from 'node:fs';
import { litPixels, textWidth } from './font.mjs';
import { rectPath } from './grid.mjs';

export const SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI','Noto Sans',Helvetica,Arial,sans-serif";
export const MONO = "ui-monospace,SFMono-Regular,'SF Mono',Menlo,Consolas,'Liberation Mono',monospace";

const METRICS = JSON.parse(readFileSync(new URL('./metrics.json', import.meta.url), 'utf8'));

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const r2 = (v) => String(Math.round(v * 100) / 100);

/** A complete SVG file. Reduced motion shows the resting state of every element. */
export function doc({ w, h, title, css = '', defs = '', body }) {
  const style =
    `.s{font-family:${SANS}}.m{font-family:${MONO}}` +
    css +
    '@media (prefers-reduced-motion:reduce){*{animation:none!important}}';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">` +
    `<title>${esc(title)}</title><style>${style}</style>${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>\n`
  );
}

/** Panel with the profile's hard offset shadow. Takes up (w + sh) x (h + sh). */
export function panel(T, x, y, w, h, { fill = T.bg, stroke = T.line, sw = 2, sh = 8, shadow = T.dim } = {}) {
  return (
    `<rect x="${x + sh}" y="${y + sh}" width="${w}" height="${h}" fill="${shadow}"/>` +
    `<rect x="${x + sw / 2}" y="${y + sw / 2}" width="${w - sw}" height="${h - sw}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`
  );
}

/** Border only, drawn over a scene so that nothing spills past it. */
export function border(T, x, y, w, h, { stroke = T.line, sw = 2 } = {}) {
  return `<rect x="${x + sw / 2}" y="${y + sw / 2}" width="${w - sw}" height="${h - sw}" fill="none" stroke="${stroke}" stroke-width="${sw}"/>`;
}

/** Pixel text as a single path, so letters have no seams at any scale. */
export function px(text, x, y, unit, fill, extra = '') {
  return `<path fill="${fill}"${extra} d="${textPath(text, x, y, unit)}"/>`;
}

export function textPath(text, x, y, unit) {
  const cells = new Map();
  for (const [cx, cy] of litPixels(text)) {
    if (!cells.has(cy)) cells.set(cy, []);
    cells.get(cy).push(cx);
  }
  const rects = [];
  for (const [cy, xs] of [...cells].sort((a, b) => a[0] - b[0])) {
    let start = xs[0], prev = xs[0];
    for (const c of [...xs.slice(1), Infinity]) {
      if (c !== prev + 1) {
        rects.push([x + start * unit, y + cy * unit, (prev - start + 1) * unit, unit]);
        start = c;
      }
      prev = c;
    }
  }
  return rectPath(rects);
}

export const pxWidth = (text, unit) => textWidth(text) * unit;
export const pxRight = (text, right, y, unit, fill, extra) => px(text, right - pxWidth(text, unit), y, unit, fill, extra);
export const pxCenter = (text, cx, y, unit, fill, extra) => px(text, cx - pxWidth(text, unit) / 2, y, unit, fill, extra);

/** A clipped window onto a pixel scene: (w x h) pixels drawn at `unit` size. */
export function view(x, y, w, h, unit, body, attrs = '') {
  return `<svg x="${r2(x)}" y="${r2(y)}" width="${r2(w * unit)}" height="${r2(h * unit)}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges"${attrs}>${body}</svg>`;
}

/** Text width in Segoe UI, with room for the wider fonts of other systems. */
export function measure(text, size, bold = false) {
  const table = METRICS[bold ? 'bold' : 'regular'];
  let w = 0;
  for (const ch of text) w += table[ch] ?? 560;
  return (w / 1000) * size * 1.07;
}

export function sans(text, x, y, size, fill, { bold = false, anchor = '', extra = '' } = {}) {
  return `<text class="s" x="${r2(x)}" y="${r2(y)}" font-size="${size}" fill="${fill}"${bold ? ' font-weight="700"' : ''}${anchor ? ` text-anchor="${anchor}"` : ''}${extra}>${esc(text)}</text>`;
}

export function mono(text, x, y, size, fill, { anchor = '', extra = '' } = {}) {
  return `<text class="m" x="${r2(x)}" y="${r2(y)}" font-size="${size}" fill="${fill}"${anchor ? ` text-anchor="${anchor}"` : ''}${extra}>${esc(text)}</text>`;
}

/** '**bold**' and '!!accent!!' markup to [{word, style, space}]. */
export function richTokens(src) {
  const out = [];
  let style = '', word = '', space = false;
  const flush = () => {
    if (word) {
      out.push({ word, style, space });
      word = '';
      space = false;
    }
  };
  for (let i = 0; i < src.length; ) {
    const pair = src.slice(i, i + 2);
    if (pair === '**' || pair === '!!') {
      flush();
      const mark = pair === '**' ? 'b' : 'a';
      style = style === mark ? '' : mark;
      i += 2;
    } else if (src[i] === ' ') {
      flush();
      space = true;
      i++;
    } else word += src[i++];
  }
  flush();
  return out;
}

export function wrapRich(src, size, maxWidth) {
  const lines = [];
  let line = [], width = 0;
  for (const tok of richTokens(src)) {
    const w = measure(tok.word, size, tok.style !== '');
    const gap = line.length && tok.space ? measure(' ', size) : 0;
    if (line.length && width + gap + w > maxWidth) {
      lines.push(line);
      line = [{ ...tok, space: false }];
      width = w;
    } else {
      line.push({ ...tok, space: tok.space && line.length > 0 });
      width += gap + w;
    }
  }
  if (line.length) lines.push(line);
  return lines;
}

export const wrap = (src, size, maxWidth) =>
  wrapRich(src, size, maxWidth).map((l) => l.map((t) => (t.space ? ' ' : '') + t.word).join(''));

export function richLine(T, line, x, y, size) {
  const paint = { '': `fill="${T.ink2}"`, b: `fill="${T.ink}" font-weight="700"`, a: `fill="${T.acc}" font-weight="700"` };
  const spans = [];
  for (const t of line) {
    const text = (t.space ? ' ' : '') + esc(t.word);
    const last = spans[spans.length - 1];
    if (last && last.style === t.style) last.text += text;
    else spans.push({ style: t.style, text });
  }
  return (
    `<text class="s" x="${r2(x)}" y="${r2(y)}" font-size="${size}" xml:space="preserve">` +
    spans.map((s) => `<tspan ${paint[s.style]}>${s.text}</tspan>`).join('') +
    '</text>'
  );
}

export const plain = (src) => src.replaceAll('**', '').replaceAll('!!', '');
