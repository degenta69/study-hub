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

The Visual Lab stage draws real components with the anatomy kit (`shared/akit.js`, generated from `.claude/skills/anatomy` by `node scripts/build-akit.mjs`). `shared/components.js` holds the component library, and `shared/iso.js` holds the engine (packets, chips, info card, timeline, guide, controls). Lessons live in `courses/visual-lab/lessons.js` and `lessons2.js`.

A node is `{ id, at: [a, b], kind, label, sub, meter, size, color }`:

- `kind` picks what the thing really looks like: `server` (rack servers), `db` (tub of disk platters), `cache` (memory chip), `dns` / `cdn` (globe), `users` (crowd), `laptop` (client), `lb` (network switch), `queue` (tray of messages; `bar` sets how many), `worker` (gear), `limiter` (token stack; `bar` sets tokens), `breaker`, `broker` (log partitions), `mail`, `dlq`.
- `at: [a, b]` is the centre in screen tiles (a right, b down). For a row or grid that should read as one tier, keep it world-aligned: step `(+2.3, +1.15)` along x and `(-2.3, +1.15)` along y (see `grid()` in `lessons2.js`).
- `scene.zones: [{ id, nodes: [...], label }]` draws a dashed tier outline with an engraved label. Use it only for world-aligned groups.
- `meter: true` shows a load pill driven by `ctx.node(id, { bar })`.
- A step can set `card: { title, rows: [...], hi }` for the formula panel, `hideZones`, `hide`, `links`, `chips`, `tip`, `trap` and `changed` (`+`, `-`, `~`).

Before drawing a new component, ask what the thing really is and how you would recognise it in a photo, then build it from kit solids on a plinth in its family colour (`shared/iso.css`, `--<family>-t/0/1/2/3`).


## Scaffolders, checks and the author skill

```bash
node scripts/new-course.mjs <slug> "<Title>"               # code-lesson course (shared/course.js engine)
node scripts/new-visual-lesson.mjs <name> "<Module>"       # animated Visual Lab lesson file
node scripts/build-index.mjs                               # regenerate search + library (never edit by hand)
node scripts/check.mjs                                     # validate catalog, lessons, quizzes, scene references, index freshness
node scripts/smoke.mjs [--shots dir]                       # browser pass over every page and step
```

Templates are in `templates/`. A Claude Code skill, `.claude/skills/studyhub-author`, teaches Claude the formats, quality bar and a mobile (Android native + Flutter) roadmap; it loads automatically when you work in this repo. See `CONTRIBUTING.md` for the branch and PR flow.
