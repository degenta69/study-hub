// Regenerates shared/akit.js (the anatomy kit as a browser global, window.AK) from the vendored skill.
import fs from 'node:fs';
let s = fs.readFileSync(new URL('../.claude/skills/anatomy/kit/iso-kit.mjs', import.meta.url), 'utf8');
const names = [...s.matchAll(/^export (?:function|const|let) (\w+)/gm)].map((m) => m[1]);
s = s.replace(/^export /gm, '');
fs.writeFileSync(new URL('../shared/akit.js', import.meta.url), `/* Generated from .claude/skills/anatomy/kit/iso-kit.mjs (MIT). Rebuild: node scripts/build-akit.mjs */\nwindow.AK=(function(){\n${s}\nreturn {${names.join(',')}};\n})();\n`);
console.log('wrote shared/akit.js with', names.length, 'exports');
