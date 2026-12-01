# Components (node kinds)

Existing kinds (`shared/components.js`, `ISOC.KINDS`): server, db, cache, dns, cdn, users, laptop, lb, queue, worker, limiter, mail, dlq, broker, breaker, bank, vault, phone, screen, widget, box.

Mobile-oriented: `phone` (device body), `screen` (app window with status bar, app bar, list rows, button; `bar` = brightness, 0 = dark), `widget` (a Flutter/Compose element; `bar>0.5` shows a dirty ring), `cache` (use for ViewModel / in-memory store), `db` (disk / SharedPreferences / Room), `server` (system process / Dart VM / backend).

## Choose before you draw
Ask "what physical thing is this?" and reuse a kind whose silhouette matches. Only add a kind when none is honest. Reusing with a different `label`/`sub`/`color` is encouraged.

## Add a kind
1. `KINDS` entry in `shared/components.js`: `{ color: '<family>', w, d, h }` (footprint and height in world units, default colour family; see `screen` and `widget`).
2. A topper/draw function in the same file, registered in `TOP`. Use the anatomy kit helpers from `window.AK` (four-tone faces, painter's order). Study `screenKind` and `widget`.
3. Colour tokens: add `--<family>-t/0/1/2/3` and `.k-<family>` in `shared/iso.css` for both themes if you need a new family; otherwise reuse one.
4. If `bar` should render on it, add the kind to the list in `shared/iso.js` (`ctx.node` bar handling and the `enter()` reset).
5. If you change the kit in `.claude/skills/anatomy/kit/iso-kit.mjs`, regenerate: `node scripts/build-akit.mjs`.
6. Render it in a throw-away lesson, screenshot at 2x, compare light and dark, run the anatomy audits. Then `node scripts/check.mjs`.

Component ideas worth adding for mobile: `thread` (looper with message queue), `isolate` (Dart isolate with its own heap), `tree` (widget/element/render tree layers), `gpu` (raster thread), `notification`, `sensor`.
