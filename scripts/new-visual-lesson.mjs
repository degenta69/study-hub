#!/usr/bin/env node
/**
 * Scaffold a new Visual Lab lesson file and load it on the Visual Lab page.
 *
 *   node scripts/new-visual-lesson.mjs flutter-rebuild "Mobile apps"
 *
 * Creates courses/visual-lab/lessons-<name>.js from templates/visual-lesson.js and adds its
 * <script> tag after the last lessons*.js tag in courses/visual-lab/index.html.
 * (If the module already exists, new lessons join it; otherwise a new module is added.)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [name, module] = process.argv.slice(2);
if (!name || !module || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)) { console.error('Usage: node scripts/new-visual-lesson.mjs <name-with-dashes> "<Module title>"'); process.exit(1); }
const file = `lessons-${name}.js`, target = path.join(root, 'courses/visual-lab', file);
if (fs.existsSync(target)) { console.error(file + ' already exists.'); process.exit(1); }
const id = name;
fs.writeFileSync(target, fs.readFileSync(path.join(root, 'templates/visual-lesson.js'), 'utf8').replaceAll('{{ID}}', id).replaceAll('{{MODULE}}', module.replace(/'/g, "\\'")));
const pagePath = path.join(root, 'courses/visual-lab/index.html');
let html = fs.readFileSync(pagePath, 'utf8');
const tags = [...html.matchAll(/<script src="lessons[^"]*\.js"><\/script>/g)];
const last = tags[tags.length - 1];
html = html.slice(0, last.index + last[0].length) + `\n<script src="${file}"></script>` + html.slice(last.index + last[0].length);
fs.writeFileSync(pagePath, html);
console.log(`Created courses/visual-lab/${file} and loaded it in courses/visual-lab/index.html.\nOpen http://localhost:8000/courses/visual-lab/#/${id} after \`python3 -m http.server 8000\`.\nThen: node scripts/build-index.mjs && node scripts/check.mjs`);
