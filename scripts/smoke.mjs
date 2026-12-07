#!/usr/bin/env node
/**
 * Browser smoke test: serves the repo locally, opens the hub, every course, every Visual Lab lesson
 * (every step), every generic course lesson and the Design Studio, and fails on any console or page error.
 *
 *   node scripts/smoke.mjs [--shots <dir>]
 *
 * Needs Playwright (npm i -D playwright, or a global install; set PLAYWRIGHT_PATH to its folder if needed).
 * No external network is used: non-localhost requests are aborted.
 */
import http from 'node:http';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const shots = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
const require = createRequire(import.meta.url);
let chromium;
for (const p of [process.env.PLAYWRIGHT_PATH, 'playwright', path.join(root, 'node_modules/playwright'), '/usr/lib/node_modules/playwright', '/usr/local/lib/node_modules/playwright'].filter(Boolean)) { try { ({ chromium } = require(p)); break; } catch {} }
if (!chromium) { console.error('Playwright not found. Run: npm i -D playwright && npx playwright install chromium'); process.exit(2); }

const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  let f = path.join(root, decodeURIComponent(req.url.split('?')[0])); if (f.endsWith(path.sep)) f += 'index.html';
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(0);
const base = `http://localhost:${server.address().port}`;
const load = (files) => { const c = { console }; c.window = c; vm.createContext(c); for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), c); return c; };
const cat = load(['assets/catalog.js']).HUB_CATALOG;
const vdir = fs.readdirSync(path.join(root, 'courses/visual-lab')).filter((f) => /^lessons.*\.js$/.test(f)).sort((a, b) => (a === 'lessons.js' ? -1 : b === 'lessons.js' ? 1 : a.localeCompare(b)));
const vlessons = load(vdir.map((f) => 'courses/visual-lab/' + f)).VLESSONS;

const browser = await chromium.launch();
const errors = [];
for (const [theme, vp] of [['light', { width: 1400, height: 900 }], ['dark', { width: 390, height: 800 }]]) {
  const ctx = await browser.newContext({ viewport: vp, colorScheme: theme });
  await ctx.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
  const page = await ctx.newPage();
  let where = '';
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource|@firebase\/(firestore|auth)/.test(m.text())) errors.push(`[${theme}] ${where}: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`[${theme}] ${where}: PAGEERROR ${e.message}`));
  const go = async (url, label) => { where = label; await page.goto(base + url); await page.waitForTimeout(350); };
  await go('/', 'hub');
  for (const c of cat.courses) {
    await go('/' + c.path, c.slug);
    if (c.format === 'course') {
      const C = load([c.path + 'lessons.js']).COURSE;
      for (const l of C.lessons) { await go(`/${c.path}#/${l.id}`, `${c.slug}#${l.id}`); if (shots && theme === 'light') await page.screenshot({ path: path.join(shots, `${c.slug}-${l.id}.png`) }); }
    }
  }
  for (const l of vlessons) {
    await go(`/courses/visual-lab/#/${l.id}`, `visual-lab#${l.id}`);
    for (let i = 0; i < l.steps.length; i++) {
      const next = page.locator('[data-next], #next, button:has-text("Next")').first();
      if (i && (await next.count())) await next.click({ timeout: 2000 }).catch(() => {});
      await page.waitForTimeout(120);
      if (shots && theme === 'light') await page.screenshot({ path: path.join(shots, `${l.id}-${i + 1}.png`) });
    }
  }
  await go('/courses/visual-lab/studio.html', 'studio');
  await go('/me/', 'profile'); await go('/me/#@nobody', 'public profile');
  await go('/create/', 'course builder'); await go('/create/#new', 'new course');
  await ctx.close();
}
await browser.close(); server.close();
if (errors.length) { console.error(errors.length + ' error(s):\n' + [...new Set(errors)].join('\n')); process.exit(1); }
console.log(`Smoke test passed: hub, ${cat.courses.length} courses, ${vlessons.length} visual lessons, profile, course builder, studio (light desktop + dark mobile).`);
