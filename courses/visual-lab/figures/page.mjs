/* Shared page wrapper for anatomy figures in the Visual Lab.
   Each figure's build.mjs makes the plate with the anatomy kit, then calls figurePage(). */
import { writeFileSync } from "node:fs";
import * as k from "../../../.claude/skills/anatomy/kit/iso-kit.mjs";
import { kitScript } from "../../../.claude/skills/anatomy/scripts/inline-kit.mjs";

export { k, kitScript };

const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[m]);

/* steps: [{ label, action, text }]  action is passed to window.FIG.run(action) */
export function figurePage({ file, title, intro, plate, steps = [], notes = [], related = [], script, n, total }) {
  const stepHtml = steps.map((s, i) => `<li><button type="button" class="fx-step" data-action="${esc(s.action)}"><b>${i + 1}</b><span><strong>${esc(s.label)}</strong>${esc(s.text)}</span></button></li>`).join("");
  const body = `
<header class="fx-head"><p class="fx-crumb"><a href="../../">Visual Lab</a> / Machines / Figure ${n} of ${total}</p><h1>${esc(title)}</h1><p class="fx-intro">${esc(intro)}</p></header>
${plate}
<section class="fx-guide" aria-label="Guided tour">
  <h2>Walk through it</h2>
  <ol class="fx-steps">${stepHtml}</ol>
  ${notes.length ? `<h2>Say it in the interview</h2><ul class="fx-notes">${notes.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
  <p class="fx-rel">${related.map(([t, h]) => `<a href="${esc(h)}">${esc(t)}</a>`).join("")}</p>
</section>`;
  const css = `${k.ISO_CSS}
*{box-sizing:border-box}html{color-scheme:dark}body[data-theme="light"]{color-scheme:light}
body{margin:0;background:var(--anatomy-page);color:var(--anatomy-text);font:15px/1.6 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
.iso-page{width:min(760px,100% - 32px);margin:40px auto 96px}
.fx-head h1{color:var(--anatomy-strong);font:600 clamp(26px,4vw,36px)/1.1 ui-sans-serif,system-ui,sans-serif;letter-spacing:-.02em;margin:6px 0 10px}
.fx-crumb{font:12px var(--anatomy-mono);color:var(--anatomy-muted);margin:0}.fx-crumb a{color:var(--anatomy-text)}
.fx-intro{margin:0 0 8px;max-width:62ch}
.iso-stage{outline:none;cursor:ew-resize;touch-action:pan-y}.iso-stage:focus-visible{box-shadow:0 0 0 2px var(--anatomy-mid)}
.fx-guide h2{color:var(--anatomy-strong);font:600 13px var(--anatomy-mono);text-transform:uppercase;letter-spacing:.1em;margin:34px 0 12px}
.fx-steps{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.fx-step{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:28px 1fr;gap:12px;width:100%;padding:12px 14px;background:var(--anatomy-card);box-shadow:0 0 0 1px var(--anatomy-faint)}
.fx-step:hover,.fx-step:focus-visible,.fx-step[aria-current="true"]{box-shadow:0 0 0 1px var(--anatomy-mid)}
.fx-step b{font:600 12px var(--anatomy-mono);color:var(--anatomy-muted);padding-top:2px}
.fx-step[aria-current="true"] b{color:var(--anatomy-lit)}
.fx-step strong{display:block;color:var(--anatomy-strong);font-weight:600}
.fx-notes{margin:0;padding-left:18px;display:grid;gap:6px}
.fx-rel{display:flex;flex-wrap:wrap;gap:8px;margin-top:28px}.fx-rel a{color:var(--anatomy-strong);text-decoration:none;padding:8px 12px;box-shadow:0 0 0 1px var(--anatomy-mid);font-size:14px}
.fx-rel a:hover{box-shadow:0 0 0 1px var(--anatomy-hi)}`;
  /* theme: follow the Study Hub toggle (html[data-theme]) or the system setting */
  const themeSync = `(function(){var b=document.body,h=document.documentElement;function s(){var t=h.getAttribute('data-theme')||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');b.setAttribute('data-theme',t)}s();new MutationObserver(s).observe(h,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme: light)').addEventListener('change',s)})();`;
  const steps2 = `document.querySelectorAll('.fx-step').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('.fx-step').forEach(function(x){x.removeAttribute('aria-current')});b.setAttribute('aria-current','true');if(window.FIG)window.FIG.run(b.dataset.action);var st=document.querySelector('.iso-stage');if(st&&st.getBoundingClientRect().top<0)st.scrollIntoView({behavior:'smooth',block:'center'});});});`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)} · Visual Lab</title>
<link rel="icon" href="../../../../assets/favicon.svg" type="image/svg+xml"><style>${css}</style>
<link rel="stylesheet" href="../../../../shared/family.css"><script src="../../../../shared/family.js"></script></head>
<body class="iso" data-theme="dark"><script>${themeSync}</script><main class="iso-page">${body}</main>
<script type="module">${(kitScript() + "\n" + script + "\n" + steps2).replace(/<\/(script)/gi, "<\\/$1")}</script></body></html>`;
  writeFileSync(file, html);
  // thumbnails for the Visual Lab home: the static figure, self-styled, one per theme
  const m = plate.match(/<svg[\s\S]*?<\/svg>/);
  if (m) for (const t of ["dark", "light"]) {
    const thumb = m[0].replace('class="iso-svg"', `class="iso-svg iso" data-theme="${t}"`).replace(/>/, `><style>${k.ISO_CSS}</style>`);
    writeFileSync(file.replace(/index\.html$/, `thumb-${t}.svg`), thumb);
  }
  console.log("wrote", file, Math.round(html.length / 1024) + " KB");
}
