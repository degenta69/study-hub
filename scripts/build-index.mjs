#!/usr/bin/env node
/**
 * Builds assets/search-index.js from the course sources, so the hub can show
 * real stats, a "jump to any lesson" palette and an auto-generated library.
 *
 *   node scripts/build-index.mjs
 *
 * Run it again whenever you add or change lessons.
 */
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const strip = (s = '') => String(s).replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();

/* ---------- Backend Interview Sprint (data/*.js files share window.S) ---------- */
function loadSprint() {
  const dir = 'courses/backend-sprint';
  const html = read(`${dir}/index.html`);
  const scripts = [...html.matchAll(/<script src="(data\/[^"]+)"/g)].map((m) => m[1]);
  const ctx = { console };
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const s of scripts) vm.runInContext(read(`${dir}/${s}`), ctx, { filename: s });
  return ctx.S;
}

const S = loadSprint();
const items = [];
const library = new Map(); // url -> entry

const sprintTrack = Object.fromEntries(S.tracks.map((t) => [t.id, t.name]));
let topics = 0, interviewQs = 0;
for (const id of S.order) {
  const l = S.lessons[id];
  topics += (l.topics || []).length;
  interviewQs += (l.qs || []).length;
  items.push({
    c: 'sprint', k: 'lesson', id, t: strip(l.title), g: sprintTrack[l.track] || l.track,
    d: strip(l.why).slice(0, 160), h: `#lesson-${id}`,
    x: (l.topics || []).map((tp) => strip(tp.t)).join(' · ').slice(0, 400),
  });
  for (const [title, url] of l.res || []) {
    if (!url) continue;
    const e = library.get(url) || { t: strip(title), u: url, c: 'sprint', used: [] };
    e.used.push({ id, t: strip(l.title) });
    library.set(url, e);
  }
}
for (const id of S.labOrder) {
  const lab = S.labs[id];
  items.push({ c: 'sprint', k: 'lab', id, t: strip(lab.title), g: (S.labGroups.find((x) => x[0] === lab.group) || [0, 'Interactive lab'])[1] + ' lab', d: strip(lab.k || '').slice(0, 160), h: `#lab-${id}` });
}
for (const d of S.days) {
  items.push({ c: 'sprint', k: 'day', id: `day-${d.n}`, t: `Day ${d.n}: ${strip(d.title)}`, g: 'Study plan', d: '', h: `#day-${d.n}` });
}
for (const t of S.tracks) {
  items.push({ c: 'sprint', k: 'track', id: t.id, t: `${t.name} track`, g: 'Track', d: strip(t.blurb), h: `#track-${t.id}` });
}
for (const [term, meaning] of S.glossary) {
  items.push({ c: 'sprint', k: 'term', id: term, t: term, g: 'Glossary', d: strip(meaning).slice(0, 160), h: '#glossary' });
}
const videoCount = (S.videos || []).length;
if (S.playlist) library.set(S.playlist, { t: 'Gaurav Sen: System Design playlist (YouTube)', u: S.playlist, c: 'sprint', used: [], featured: true });

/* ---------- .NET From Zero (inline script in index.html) ---------- */
function loadDotnet() {
  const html = read('courses/dotnet/index.html');
  const a = html.indexOf('const LESSONS = [');
  const b = html.indexOf('const MAPPING = [');
  const mapEnd = html.indexOf('const VIDEO = {');
  const weekStart = html.indexOf('const WEEK = {');
  const weekEnd = html.indexOf('const LABELS = {');
  if (a < 0 || b < 0 || weekStart < 0) throw new Error('Could not locate .NET data blocks');
  const ctx = { console };
  vm.createContext(ctx);
  vm.runInContext(html.slice(a, b).replace('const LESSONS', 'var LESSONS') + '\n' + html.slice(b, mapEnd).replace('const MAPPING', 'var MAPPING') + '\n' + html.slice(weekStart, weekEnd).replace('const WEEK', 'var WEEK'), ctx);
  const video = html.slice(mapEnd, html.indexOf('const BUILD = {'));
  vm.runInContext(video.replace('const VIDEO', 'var VIDEO'), ctx);
  return ctx;
}
const D = loadDotnet();
let dotnetQuiz = 0;
for (const l of D.LESSONS) {
  dotnetQuiz += (l.quiz || []).length;
  items.push({
    c: 'dotnet', k: 'lesson', id: l.id, t: l.t, g: `Week ${l.w}: ${D.WEEK[l.w]?.n || ''}`.trim(),
    d: strip(l.why).slice(0, 160), h: `#l-${l.id}`, x: strip(l.iq || ''),
  });
}
for (const [what, node, dotnet] of D.MAPPING) {
  items.push({ c: 'dotnet', k: 'map', id: what, t: `${what}: ${node} → ${dotnet}`, g: 'Node → .NET map', d: '', h: '#mapping' });
}
library.set(D.VIDEO.url, { t: `${D.VIDEO.title} (${D.VIDEO.author})`, u: D.VIDEO.url, c: 'dotnet', used: [], featured: true });
const weeks = Object.keys(D.WEEK).length;

/* ---------- Visual Lab (window.VLESSONS in lessons.js) ---------- */
function loadVisual() {
  const ctx = { console };
  ctx.window = ctx;
  vm.createContext(ctx);
  // every courses/visual-lab/lessons*.js file, in name order (lessons.js first); each file adds to window.VLESSONS
  const files = fs.readdirSync(path.join(root, 'courses/visual-lab')).filter((f) => /^lessons.*\.js$/.test(f)).sort((a, b) => (a === 'lessons.js' ? -1 : b === 'lessons.js' ? 1 : a.localeCompare(b)));
  for (const f of files) vm.runInContext(read('courses/visual-lab/' + f), ctx, { filename: 'visual-lab/' + f });
  return ctx.VLESSONS;
}
const VL = loadVisual();
let vSteps = 0;
for (const l of VL) {
  vSteps += l.steps.length;
  items.push({ c: 'visual-lab', k: 'lesson', id: l.id, t: l.title, g: `Visual Lab · ${l.module}`, d: strip(l.summary).slice(0, 160), h: `#/${l.id}`, x: l.steps.map((s) => s.title).join(' · ') });
  l.steps.forEach((s, i) => items.push({ c: 'visual-lab', k: 'step', id: `${l.id}-${i + 1}`, t: `${l.title}: ${s.title}`, g: `Visual Lab · step ${i + 1}`, d: strip(s.body).slice(0, 140), h: `#/${l.id}/${i + 1}` }));
}

{ const c = { console }; c.window = c; vm.createContext(c); vm.runInContext(read('courses/visual-lab/studio-problems.js'), c);
  for (const m of ['hld', 'lld']) for (const p of c.STUDIO[m]) items.push({ c: 'visual-lab', k: 'practice', id: m + '-' + p.id, t: (m === 'hld' ? 'HLD practice: ' : 'LLD practice: ') + p.title, g: 'Design Studio · ' + p.level, d: p.prompt.slice(0, 160), h: 'studio.html#' + m + '/' + p.id }); }

/* ---------- generic code-lesson courses (catalog entries with format: 'course') ---------- */
const genStats = {};
{
  const c = { console }; c.window = c; vm.createContext(c);
  vm.runInContext(read('assets/catalog.js'), c, { filename: 'catalog.js' });
  for (const course of c.HUB_CATALOG.courses.filter((x) => x.format === 'course')) {
    const file = path.join(root, course.path, 'lessons.js');
    if (!fs.existsSync(file)) continue;
    const cx = { console }; cx.window = cx; vm.createContext(cx);
    vm.runInContext(fs.readFileSync(file, 'utf8'), cx, { filename: course.path + 'lessons.js' });
    const C = cx.COURSE, modTitle = Object.fromEntries(C.modules.map((m) => [m.id, m.title]));
    let quiz = 0, code = 0;
    for (const l of C.lessons) {
      quiz += (l.quiz || []).length; code += (l.code || []).length;
      items.push({ c: course.slug, k: 'lesson', id: l.id, t: strip(l.title), g: modTitle[l.module] || '', d: strip(l.why || '').slice(0, 160), h: `#/${l.id}`, x: [...(l.points || []).map(strip), strip(l.iq || '')].join(' · ').slice(0, 400) });
      for (const [title, url] of l.res || []) {
        if (!url) continue;
        const e = library.get(url) || { t: strip(title), u: url, c: course.slug, used: [] };
        e.used.push({ id: l.id, t: strip(l.title) }); library.set(url, e);
      }
    }
    genStats[course.slug] = { lessons: C.lessons.length, modules: C.modules.filter((m) => C.lessons.some((l) => l.module === m.id)).length, quiz, code };
  }
}

/* ---------- output ---------- */
const stats = {
  sprint: { lessons: S.order.length, labs: S.labOrder.length, days: S.days.length, topics, interviewQs, terms: S.glossary.length, videos: videoCount, tracks: S.tracks.length },
  dotnet: { lessons: D.LESSONS.length, weeks, quiz: dotnetQuiz, mapRows: D.MAPPING.length },
  courses: genStats,
  visual: { per: Object.fromEntries(VL.map((l) => [l.id, l.steps.length])), lessons: VL.length, steps: vSteps, controls: VL.reduce((n, l) => n + (l.controls || []).length, 0), labs: VL.filter((l) => l.related && l.related.lab).length },
};
const lib = [...library.values()].map((e) => {
  let host = '';
  try { host = new URL(e.u).hostname.replace(/^www\./, ''); } catch {}
  return { t: e.t, u: e.u, c: e.c, host, featured: !!e.featured, used: e.used.slice(0, 6) };
}).sort((a, b) => a.host.localeCompare(b.host) || a.t.localeCompare(b.t));

const out = `/* GENERATED by scripts/build-index.mjs, do not edit by hand. */\nwindow.HUB_INDEX = ${JSON.stringify({ stats, items, library: lib })};\n`;
const target = path.join(root, 'assets/search-index.js');
if (process.argv.includes('--check')) {
  const have = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : '';
  if (have !== out) { console.error('assets/search-index.js is out of date. Run: node scripts/build-index.mjs'); process.exit(1); }
  console.log('search index is up to date (' + items.length + ' items)'); process.exit(0);
}
fs.writeFileSync(target, out);
console.log('stats', JSON.stringify(stats));
console.log('items', items.length, 'library', lib.length, 'bytes', out.length);
