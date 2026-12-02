#!/usr/bin/env node
/**
 * Validate the whole hub without a browser. Run it before every commit:
 *
 *   node scripts/check.mjs
 *
 * Checks: JS syntax, catalog entries, generic courses (ids, modules, quiz answers, code tabs),
 * Visual Lab lessons (node kinds, link ids, step references, goals, controls), the family shell on
 * every page, and that the search index is up to date. Prints every problem; exits 1 if any.
 */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const problems = [];
const bad = (where, msg) => problems.push(`${where}: ${msg}`);
const ok = (msg) => console.log('ok  ', msg);
const sandbox = (files) => { const c = { console }; c.window = c; vm.createContext(c); for (const f of files) vm.runInContext(read(f), c, { filename: f }); return c; };
const walk = (dir, out = []) => { for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) { if (['node_modules', '.git', 'vendor', '.claude'].includes(e.name)) continue; const p = path.join(dir, e.name); e.isDirectory() ? walk(p, out) : out.push(p); } return out; };

/* 1. syntax of every first-party script */
const jsFiles = walk('.').filter((f) => /\.(m?js)$/.test(f) && !f.startsWith('courses/backend-sprint/data') && !f.includes('templates/'));
for (const f of jsFiles) { try { execFileSync('node', ['--check', path.join(root, f)], { stdio: 'pipe' }); } catch (e) { bad(f, 'syntax error: ' + String(e.stderr).split('\n').slice(0, 3).join(' ')); } }
ok(`syntax of ${jsFiles.length} scripts`);

/* 2. catalog */
const cat = sandbox(['assets/catalog.js']).HUB_CATALOG, slugs = new Set();
for (const c of cat.courses) {
  const w = `catalog:${c.slug}`;
  if (slugs.has(c.slug)) bad(w, 'duplicate slug'); slugs.add(c.slug);
  for (const k of ['slug', 'path', 'title', 'kicker', 'blurb', 'accent', 'tags', 'highlights', 'level']) if (!c[k] || (Array.isArray(c[k]) && !c[k].length)) bad(w, `missing ${k}`);
  if (!/^#[0-9a-fA-F]{6}$/.test(c.accent || '')) bad(w, 'accent must be #rrggbb');
  if (/TODO/.test(JSON.stringify(c))) bad(w, 'still contains TODO placeholders');
  if (!fs.existsSync(path.join(root, c.path, 'index.html'))) { bad(w, `${c.path}index.html missing`); continue; }
  const html = read(c.path + 'index.html');
  if (!html.includes('shared/family.js')) bad(w, 'index.html does not load shared/family.js (no top bar or search)');
  if (!/<title>[^<]{3,}/.test(html)) bad(w, 'index.html has no <title>');
}
ok(`catalog: ${cat.courses.length} courses`);

/* 3. generic code-lesson courses */
for (const course of cat.courses.filter((c) => c.format === 'course')) {
  const w = course.path + 'lessons.js';
  let C;
  try { C = sandbox([w]).COURSE; } catch (e) { bad(w, 'does not run: ' + e.message); continue; }
  if (!C || !Array.isArray(C.lessons) || !Array.isArray(C.modules)) { bad(w, 'must set window.COURSE = { title, modules: [], lessons: [] }'); continue; }
  const mods = new Set(C.modules.map((m) => m.id)), ids = new Set();
  for (const l of C.lessons) {
    const lw = `${w} lesson "${l.id}"`;
    if (!l.id || !/^[a-z0-9-]+$/.test(l.id)) bad(lw, 'id must be lowercase letters, digits and dashes');
    if (ids.has(l.id)) bad(lw, 'duplicate id'); ids.add(l.id);
    if (!mods.has(l.module)) bad(lw, `module "${l.module}" is not in modules`);
    for (const k of ['title', 'why']) if (!l[k]) bad(lw, `missing ${k}`);
    if (!l.eli5 && !(l.points && l.points.length)) bad(lw, 'needs an eli5 and/or points');
    if (!l.say) bad(lw, 'missing "say" (the one line to say in the interview)');
    if (/^EXAMPLE/.test(l.title)) bad(lw, 'still an EXAMPLE lesson from the template: replace or delete it');
    for (const [i, c] of (l.code || []).entries()) if (!c.label || !c.code) bad(lw, `code[${i}] needs label and code`);
    for (const [i, q] of (l.quiz || []).entries()) { if (!Array.isArray(q) || q.length < 3 || !Array.isArray(q[1]) || q[1].length < 2) bad(lw, `quiz[${i}] must be [question, [options], correctIndex, explanation]`); else if (!Number.isInteger(q[2]) || q[2] < 0 || q[2] >= q[1].length) bad(lw, `quiz[${i}] correct index ${q[2]} is out of range`); else if (!q[3]) bad(lw, `quiz[${i}] needs an explanation`); }
    for (const [i, d] of (l.deep || []).entries()) if (!Array.isArray(d) || typeof d[0] !== 'string' || typeof d[1] !== 'string' || !d[0] || !d[1]) bad(lw, `deep[${i}] must be [heading, html]`);
    for (const [i, r] of (l.res || []).entries()) if (!/^https?:\/\//.test(r[1] || '')) bad(lw, `res[${i}] needs an http(s) url`);
  }
  for (const m of C.modules) if (!C.lessons.some((l) => l.module === m.id)) bad(w, `module "${m.id}" has no lessons`);
  ok(`${course.slug}: ${C.lessons.length} lessons in ${C.modules.length} modules`);
}

/* 4. Visual Lab lessons */
{
  const files = fs.readdirSync(path.join(root, 'courses/visual-lab')).filter((f) => /^lessons.*\.js$/.test(f)).sort((a, b) => (a === 'lessons.js' ? -1 : b === 'lessons.js' ? 1 : a.localeCompare(b))).map((f) => 'courses/visual-lab/' + f);
  const page = read('courses/visual-lab/index.html');
  for (const f of files) if (!page.includes(`src="${path.basename(f)}"`)) bad(f, 'is not loaded by courses/visual-lab/index.html (add its <script> tag)');
  const kinds = new Set(Object.keys(sandbox(['shared/components.js']).ISOC.KINDS));
  const V = sandbox(files), mods = new Set((V.VMODULES || []).map((m) => m[0])), ids = new Set();
  for (const l of V.VLESSONS) {
    const w = `visual-lab lesson "${l.id}"`;
    if (ids.has(l.id)) bad(w, 'duplicate id'); ids.add(l.id);
    for (const k of ['title', 'module', 'summary', 'alt']) if (!l[k]) bad(w, `missing ${k}`);
    if (/TODO/.test(JSON.stringify(l, (k, v) => (typeof v === 'function' ? undefined : v)))) bad(w, 'still contains TODO placeholders');
    if (!mods.has(l.module)) bad(w, `module "${l.module}" is not in VMODULES`);
    const nodes = new Set(), links = new Set();
    for (const n of l.scene.nodes) {
      if (nodes.has(n.id)) bad(w, `duplicate node id ${n.id}`); nodes.add(n.id);
      if (!kinds.has(n.kind)) bad(w, `node ${n.id}: unknown kind "${n.kind}" (known: ${[...kinds].join(', ')})`);
      if (!Array.isArray(n.at) || n.at.length !== 2 || n.at.some((v) => typeof v !== 'number')) bad(w, `node ${n.id}: at must be [a, b]`);
      if (!n.label && !n.size) console.log(`warn ${w}: node ${n.id} has no label`);
    }
    for (const k of l.scene.links) {
      if (links.has(k.id)) bad(w, `duplicate link id ${k.id}`); links.add(k.id);
      if (!nodes.has(k.a) || !nodes.has(k.b)) bad(w, `link ${k.id}: unknown node ${!nodes.has(k.a) ? k.a : k.b}`);
      if (!k.label && !k.noLabel) console.log(`warn ${w}: link ${k.id} has no label (label every arrow with what travels on it)`);
    }
    for (const z of l.scene.zones || []) for (const n of z.nodes) if (!nodes.has(n)) bad(w, `zone ${z.id}: unknown node ${n}`);
    if (!l.steps || l.steps.length < 3) bad(w, 'needs at least 3 steps');
    (l.steps || []).forEach((s, i) => {
      const sw = `${w} step ${i + 1}`;
      for (const k of ['t', 'title', 'body']) if (!s[k]) bad(sw, `missing ${k}`);
      if (s.links !== 'all') for (const id of s.links || []) if (!links.has(id)) bad(sw, `links: unknown link ${id}`);
      for (const id of s.hide || []) if (!nodes.has(id)) bad(sw, `hide: unknown node ${id}`);
      for (const id of Object.keys(s.nodes || {})) if (!nodes.has(id)) bad(sw, `nodes: unknown node ${id}`);
      for (const id of s.dim || []) if (!links.has(id)) bad(sw, `dim: unknown link ${id}`);
    });
    const last = l.steps[l.steps.length - 1];
    if (last && !/recap/i.test(last.t + ' ' + (last.tag || ''))) console.log(`warn ${w}: the last step is usually a Recap with the lines to say in an interview`);
    for (const g of l.goals || []) if (!(g[1] >= 0 && g[1] < l.steps.length)) bad(w, `goal "${g[0]}": step index ${g[1]} out of range`);
    const chips = new Set(); for (const c of l.chips || []) { if (chips.has(c.k)) bad(w, `duplicate chip ${c.k}`); chips.add(c.k); }
    const cids = new Set(); for (const c of l.controls || []) { if (c.id) { if (cids.has(c.id)) bad(w, `duplicate control id ${c.id}`); cids.add(c.id); } if (!['btn', 'range', 'seg'].includes(c.type)) bad(w, `control "${c.label}": unknown type ${c.type}`); }
  }
  ok(`visual lab: ${V.VLESSONS.length} lessons`);
}

/* 5. every page carries the family shell */
for (const f of walk('courses').filter((p) => p.endsWith('.html'))) { if (!read(f).includes('shared/family.js')) bad(f, 'does not load shared/family.js'); }

/* 6. search index */
try { execFileSync('node', [path.join(root, 'scripts/build-index.mjs'), '--check'], { stdio: 'pipe' }); ok('search index up to date'); } catch (e) { bad('assets/search-index.js', 'out of date: run node scripts/build-index.mjs'); }

if (problems.length) { console.error('\n' + problems.length + ' problem(s):\n- ' + problems.join('\n- ')); process.exit(1); }
console.log('\nAll checks passed.');
