// Local preview of the profile, laid out like GitHub.
//
//     node scripts/preview.mjs        then open http://localhost:4321
//
// /                      the README inside a copy of the profile page, with
//                        buttons for theme, screen size and before / after
// /frames?f=X.svg&t=0,1  the given SVG frozen at those seconds, side by side; with
//                        &still=1, as seen by people who turn animations off

import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { hero } from './art/hero.mjs';
import { DARK } from './engine/theme.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PORT = Number(process.env.PORT || 4321);
const TYPES = { '.svg': 'image/svg+xml', '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.json': 'application/json', '.md': 'text/plain; charset=utf-8' };

const run = promisify(execFile);

/** A file as it is on the main branch: the profile that visitors see today. */
async function published(path) {
  const { stdout } = await run('git', ['show', `main:${path}`], { cwd: ROOT, encoding: 'buffer', maxBuffer: 1 << 26 });
  return stdout;
}

/** The README where GitHub would put it. */
async function profile(q) {
  const old = q.get('v') === 'old';
  const [page, text] = await Promise.all([readFile(join(ROOT, 'scripts/preview-page.html'), 'utf8'), old ? published('README.md') : readFile(join(ROOT, 'README.md'))]);
  const readme = String(text).replaceAll(/(srcset|src)="assets\//g, old ? '$1="/main/assets/' : '$1="/assets/');
  return page.replace('<!-- README -->', () => readme);
}

async function frames(q) {
  const files = (q.get('f') || '').split(',').filter(Boolean);
  const times = (q.get('t') || '0').split(',').map(Number);
  const width = q.get('w') || '460';
  const bg = q.get('bg') || (files[0]?.includes('light') ? '#ffffff' : '#0d1117');
  const svgs = await Promise.all(files.map((f) => readFile(join(ROOT, normalize(f)), 'utf8')));
  const still = q.get('still') ? '*{animation:none!important}' : '';
  // Every copy lives in its own shadow root, so ids and keyframes do not clash.
  return `<!doctype html><meta charset="utf-8"><title>frames</title>
<body style="margin:0;padding:8px;background:${bg};display:flex;flex-wrap:wrap;gap:8px;font:11px monospace;color:#888">
${svgs.flatMap((_, i) => times.map((t) => `<div><div class="cell" data-i="${i}" data-t="${t}" style="width:${width}px"></div>${q.get('nolabel') ? '' : `${t}s`}</div>`)).join('')}
<script>
const svgs = ${JSON.stringify(svgs).replaceAll('</', '<\\/')};
for (const el of document.querySelectorAll('.cell')) {
  const root = el.attachShadow({ mode: 'open' });
  root.innerHTML = '<style>:host>svg,svg:first-of-type{display:block}</style><style>${still}</style>' + svgs[el.dataset.i];
  const svg = root.querySelector('svg');
  svg.setAttribute('width', '100%'); svg.removeAttribute('height'); svg.style.display = 'block';
}
requestAnimationFrame(() => {
  for (const el of document.querySelectorAll('.cell'))
    for (const a of el.shadowRoot.getAnimations()) { a.pause(); a.currentTime = el.dataset.t * 1000; }
  document.title = 'ready';
});
</script>`;
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname === '/frames') {
      const page = await frames(url.searchParams);
      res.writeHead(200, { 'content-type': TYPES['.html'], 'cache-control': 'no-store' });
      return res.end(page);
    }
    if (url.pathname === '/page') {
      const page = await profile(url.searchParams);
      res.writeHead(200, { 'content-type': TYPES['.html'], 'cache-control': 'no-store' });
      return res.end(page);
    }
    if (url.pathname === '/avatar.svg') {
      res.writeHead(200, { 'content-type': TYPES['.svg'] });
      return res.end(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 22 26" shape-rendering="crispEdges">${hero().svg(DARK)}</svg>`);
    }
    if (url.pathname.startsWith('/main/')) {
      const data = await published(normalize(decodeURIComponent(url.pathname.slice(6))).replaceAll('\\', '/'));
      res.writeHead(200, { 'content-type': TYPES[extname(url.pathname)] || 'application/octet-stream', 'cache-control': 'no-store' });
      return res.end(data);
    }
    const path = url.pathname === '/' ? 'scripts/preview.html' : normalize(decodeURIComponent(url.pathname)).replace(/^[\\/]+/, '');
    if (path.startsWith('..') || path.startsWith('.git')) throw new Error('outside the project');
    const data = await readFile(join(ROOT, path));
    res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(data);
  } catch (e) {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end(String(e.message));
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Preview on http://localhost:${PORT}`));
