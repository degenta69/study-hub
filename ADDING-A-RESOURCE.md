# Adding a new resource to Study Hub

A "resource" is anything with its own page: a course, a cheat sheet, a visual explainer, a set of notes. Four steps.

## 1. Put it in `courses/<slug>/`

Make a folder with an `index.html` (and any `data/`, images, scripts it needs). Use **relative** URLs only, so it keeps working under any path:

```
courses/
  my-new-resource/
    index.html
```

If it is a single-file Claude artifact, copy the HTML in as `index.html`. For a multi-file artifact, copy its files with the same relative paths.

## 2. Give it the family shell (two lines)

In the new page's `<head>`:

```html
<link rel="stylesheet" href="../../shared/family.css">
<script src="../../shared/family.js"></script>
```

That adds the top bar, `Ctrl/Cmd + K` search, the light/dark toggle, the progress line and the footer that links to the other courses.

## 3. List it in `assets/catalog.js`

Add an object to `courses`:

```js
{
  slug: 'my-new-resource',
  path: 'courses/my-new-resource/',
  title: 'My New Resource',
  kicker: 'One line that sells it',
  blurb: 'Two or three sentences on what it teaches and who it is for.',
  accent: '#f5b942',      // its colour in the 3D scene, cards and top bar
  accent2: '#ffd98a',
  tags: ['Topic', 'Topic'],
  origin: 'https://claude.ai/artifact/...',  // where it started, or '' if none
  highlights: ['Feature one', 'Feature two'],
  level: 'Beginner',
}
```

The home page cards, the 3D constellation, the top bar and the footers all read this list, so nothing else needs editing. Extra links that are not inside a lesson can go in `library` in the same file: `{ t: 'Title', u: 'https://…', c: 'sprint', host: 'example.com', used: [] }`.

## 4. Regenerate the index and push

```bash
node scripts/build-index.mjs
git add -A && git commit -m "Add my-new-resource" && git push
```

The index script currently understands the two existing course formats (the Backend Sprint's `data/*.js` registry and the .NET page's inline `LESSONS` array). For a new format, add a small loader to `scripts/build-index.mjs` that pushes `{ c, k, id, t, g, d, h }` items into `items`, where `h` is the `#hash` of the lesson inside that course. If you skip that, the resource still appears on the home page and is fully usable; it just is not part of the global search.

## Visual lessons (the isometric stage)

`shared/iso.js` + `shared/iso.css` draw a small isometric (2.5D) world in SVG: blocks, labelled links, travelling packets, live metric chips, a step timeline and "Try it" controls. `courses/visual-lab/lessons.js` shows how to describe one. A lesson is an object:

```js
{
  id, title, module, minutes, level, summary, alt,        // alt = screen-reader description of the scene
  related: { lab: 'lb', lesson: 'sd-...' },               // links to the Backend Sprint lab / lesson
  scene: {
    nodes: [{ id, at: [a, b], w, d, h, c: 'blue', icon: 'server', label, sub, bar: 1 }],
    links: [{ id, a: 'nodeId', b: 'nodeId', label: 'what travels here', dash: 1 }]
  },
  chips: [{ k, label, init }],                             // the HUD numbers
  goals: [['What you will learn', stepIndex]],
  controls: [{ type: 'btn' | 'range' | 'seg', ... }],      // the "Try it" bar
  steps: [{ t, tag, title, body, tip, trap, changed: [], links: [ids], hide: [ids], enter(ctx) }]
}
```

- `at: [a, b]` is the node's centre on screen in tile units (a goes right, b goes down), so you can lay a diagram out left to right. Use `x, y` instead for raw isometric grid coordinates.
- `enter(ctx)` runs when a step opens. `ctx.send(['u','lb','s1'], 'req', cb)` moves a packet along nodes (`req`, `ok`, `bad`, `evt`), `ctx.every(ms, fn)` runs auto traffic, `ctx.chip(k, value, level)` updates a number, `ctx.node(id, { bar, down, hot, bad, sub })` changes a block, `ctx.link(id, 'on'|'off'|'dim')` shows or hides a link, `ctx.later(ms, fn)` schedules one event.
- Drawing rules: label every link with what travels on it, show only the parts the idea turns on, and keep one claim per lesson step. Colours come from CSS tokens, so scenes work in light and dark.
- Add the lesson to `window.VLESSONS`, run `node scripts/build-index.mjs`, and it appears in search and on the home page. To connect it to a Backend Sprint page, add an entry to `visualLinks` in `assets/catalog.js`.

## Machines (anatomy figures)

The Visual Lab's machines (card catalog, circuit breaker, hash ring) are built with the **anatomy** skill, vendored in `.claude/skills/anatomy` (MIT, from github.com/wheresryan22/anatomy). Claude Code sessions in this repo pick it up automatically. Its rule is "the object is the explanation": invent a real machine whose working *is* the concept, with 40 to 80 small precise parts, four-tone shading, and one lit accent. A live readout comes from the same model that moves the parts.

To add one:

1. `mkdir courses/visual-lab/figures/<slug>` and write `build.mjs` there. Copy the closest existing figure. Each one imports `../page.mjs`, which re-exports the kit and wraps the plate in a Study Hub page (family bar, theme sync, guided steps, interview notes).
2. Put the model in a small string or module so the build and the page share it. The page calls `window.FIG.run(action)` when a guided step is clicked, so expose that.
3. `node courses/visual-lab/figures/<slug>/build.mjs` writes `index.html` plus `thumb-dark.svg` and `thumb-light.svg`.
4. Add the figure to `courses/visual-lab/figures/list.js`, optionally map a Backend Sprint page to it in `visualLinks` (`'lab-x': 'figures/<slug>/'`), and run `node scripts/build-index.mjs`.

Read `.claude/skills/anatomy/SKILL.md` and `references/craft.md` before designing.
