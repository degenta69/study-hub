---
name: studyhub-author
description: Add new learning resources to the Study Hub repo: code-lesson courses (Android native/Kotlin, Flutter/Dart, anything else), animated isometric Visual Lab lessons, new component kinds, and Design Studio problems. Use whenever someone asks to build, add, extend or fix a lesson, course, module or visual in this repo, e.g. "add a lesson on Flutter widget rebuilds", "build an Android lifecycle visual", "start a Jetpack Compose course".
---

# Study Hub author

Study Hub is a static site (no build step for the site itself) holding several study resources as one family. You add resources by writing **data files** that the shared engines render. Never copy-paste a whole new app.

## Pick the format

| The user wants | Use | Scaffold |
|---|---|---|
| A topic taught with explanation, code samples, interview line, quiz | **Code course** (generic engine) | `node scripts/new-course.mjs <slug> "<Title>"` |
| A mechanism you can *watch* (lifecycle, rebuild, state flow, threading) | **Visual Lab lesson** | `node scripts/new-visual-lesson.mjs <name> "<Module>"` |
| A thing no existing component can show | **New component kind** | see `references/components.md` |
| An interview design prompt (HLD/LLD) | **Studio problem** | edit `courses/visual-lab/studio-problems.js` |

Most good resources are both: a code course for the words and code, plus Visual Lab lessons for the moving parts, linked through `visual:` on the course lesson.

## Workflow (do all of it, in order)

1. **Look first.** Read `ADDING-A-RESOURCE.md`, `courses/visual-lab/lessons-mobile.js` (worked visual example) and `templates/course/lessons.js` (worked course example). Check `assets/catalog.js` so you do not duplicate an existing course.
2. **Plan the lessons** as a list: id, one-line claim per lesson. One lesson = one idea. Share the plan before writing 10 lessons if the request was vague.
3. **Scaffold** with the scripts above (they register the catalog entry, the page and the script tags). Never hand-edit `assets/search-index.js`.
4. **Write content** following the quality bar below and the reference for the format:
   - `references/course-pages.md` for code courses
   - `references/visual-lessons.md` for Visual Lab lessons
   - `references/mobile-playbook.md` for Android native and Flutter topics, facts and component ideas
5. **Replace every TODO and EXAMPLE** the scaffold left (catalog blurb/tags/highlights, example lessons). `check.mjs` fails on them.
6. **Verify**: `node scripts/build-index.mjs && node scripts/check.mjs && node scripts/smoke.mjs --shots /tmp/shots`. Then actually look at the screenshots of every visual step you built (open the PNGs). Fix overlaps, clipped labels, empty stages.
7. **Commit on a branch and open a PR** (see CONTRIBUTING.md). Do not push to `main` directly unless the owner says so.

## Quality bar (the repo's voice)

- **Correct beats impressive.** Every API name, lifecycle order, default, version number and number in a lesson must be right. If unsure, say so in the PR and mark the lesson `level` honestly; do not invent. Prefer official docs (developer.android.com, docs.flutter.dev, dart.dev, kotlinlang.org) and put them in `res`.
- **One claim per step / lesson.** Plain language first (`eli5`), then precision (`points`), then code, then the sentence to say in an interview (`say`), the trap (`trap`), something to try (`tryit`), the likely interview question (`iq`), and a 3 to 5 question quiz with explanations.
- **Show failure cases**, not only the happy path (process death, config change, leak, ANR, jank, race). Interviews probe these.
- **Code samples compile.** Kotlin and Dart tabs side by side when the idea exists on both platforms (`code: [{label:'Kotlin', lang:'kotlin', ...}, {label:'Dart', lang:'dart', ...}]`).
- **Visuals follow the anatomy rule**: the object is the explanation. Decide what the component actually *is* before choosing a kind (a phone screen is a `screen`, a ViewModel store is a `cache`, a disk is a `db`). Label every arrow with what travels on it. Use honest numbers, labelled as teaching examples.
- **Last visual step is a Recap** with the lines to say in an interview.
- **Do not lose or rewrite other people's content.** Add; only change existing lessons to fix a verified error.
- Never commit secrets, employer-internal names or private data. The repo is public.

## Hard rules for the engines

- Relative links only, hash routing, no build step, no frameworks, no external CDNs (everything vendored or inline). The smoke test aborts all non-localhost requests.
- Visual lessons must push to `window.VLESSONS` and register their module in `window.VMODULES`.
- Colours: use the existing family tokens (`--<family>-t/0/1/2/3`) from `shared/iso.css`; do not hard-code new palettes in lessons.
- Both light and dark themes and a 390px-wide phone must look right.
- Progress must live under a `studyhub-` localStorage key (the engines already do this) so it syncs to accounts and counts towards points. See `ACCOUNTS.md`. Do not change the sync or scoring rules as part of a content PR.
- If someone just wants their own notes as a course (no code, no PR), point them to the in-site builder at `create/` instead: it saves to their account and tracks progress the same way.

For the isometric drawing craft itself (shading, painter's order, audits) use the `anatomy` skill in `.claude/skills/anatomy` whenever you create or change a component.
