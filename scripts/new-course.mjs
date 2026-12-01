#!/usr/bin/env node
/**
 * Scaffold a new code-lesson course (Kotlin, Dart, Java, Swift, anything) and list it in the hub.
 *
 *   node scripts/new-course.mjs android-native "Android Native (Kotlin)" --kicker "Compose, coroutines and architecture" --accent "#3ddc84"
 *
 * Creates courses/<slug>/index.html + lessons.js from templates/course/, adds the catalog entry,
 * and regenerates the search index. Then write real lessons in lessons.js.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf('--' + n); return i > -1 ? args[i + 1] : d; };
const pos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const [slug, title] = pos;
if (!slug || !title || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
  console.error('Usage: node scripts/new-course.mjs <slug-with-dashes> "<Course title>" [--kicker "..."] [--accent "#rrggbb"] [--level "..."]');
  process.exit(1);
}
const accent = flag('accent', '#3ddc84'), kicker = flag('kicker', 'Lessons with code, interview lines and quizzes'), level = flag('level', 'Beginner to intermediate');
if (!/^#[0-9a-fA-F]{6}$/.test(accent)) { console.error('--accent must look like #3ddc84'); process.exit(1); }
const dir = path.join(root, 'courses', slug);
if (fs.existsSync(dir)) { console.error('courses/' + slug + ' already exists. Pick another slug.'); process.exit(1); }

fs.mkdirSync(dir, { recursive: true });
for (const f of ['index.html', 'lessons.js']) {
  const src = fs.readFileSync(path.join(root, 'templates/course', f), 'utf8').replaceAll('{{TITLE}}', title.replace(/'/g, "\\'")).replaceAll('{{KICKER}}', kicker.replace(/'/g, "\\'")).replaceAll('{{SLUG}}', slug);
  fs.writeFileSync(path.join(dir, f), f === 'index.html' ? src.replaceAll("\\'", "'") : src);
}

const catPath = path.join(root, 'assets/catalog.js');
let cat = fs.readFileSync(catPath, 'utf8');
const q = (s) => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
const entry = `    {
      slug: ${q(slug)},
      path: 'courses/${slug}/',
      format: 'course',
      lessonHash: '#/',
      title: ${q(title)},
      kicker: ${q(kicker)},
      blurb: 'TODO: two or three sentences on what this teaches and who it is for.',
      accent: ${q(accent)},
      accent2: ${q(accent)},
      tags: ['TODO', 'TODO'],
      origin: '',
      highlights: ['TODO: a concrete feature', 'TODO: another', 'TODO: another', 'TODO: another'],
      level: ${q(level)},
    },
`;
const marker = cat.indexOf('\n  ],\n', cat.indexOf('courses: ['));
if (marker < 0) { console.error('Could not find the end of the courses array in assets/catalog.js. Add the entry by hand.'); process.exit(1); }
cat = cat.slice(0, marker + 1) + entry + cat.slice(marker + 1);
fs.writeFileSync(catPath, cat);

execFileSync('node', [path.join(root, 'scripts/build-index.mjs')], { stdio: 'inherit' });
console.log(`\nCreated courses/${slug}/ and a catalog entry.\nNext:\n  1. Replace the TODO fields of the new entry in assets/catalog.js (blurb, tags, highlights).\n  2. Write real lessons in courses/${slug}/lessons.js (delete the two EXAMPLE lessons).\n  3. node scripts/build-index.mjs && node scripts/check.mjs\n  4. Open courses/${slug}/ over http (python3 -m http.server) and read every lesson.`);
