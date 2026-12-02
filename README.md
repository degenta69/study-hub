# Study Hub

One home for everything you study. Courses, notes and references live in a single repo and a single website, share one look, one search and one progress system, and can be shared with anyone as a link.

**Live site:** `https://degenta69.github.io/study-hub/` (after GitHub Pages is switched on, see [Deploy](#deploy))

## What is in the family

| Course | What it is | Where |
| --- | --- | --- |
| **Backend Interview Sprint** | A 6-week route from "what is a server?" to senior backend and system-design rounds. 84 lessons, 36 interactive labs, 42 study days, 373 interview questions, 137 glossary terms. | [`courses/backend-sprint`](courses/backend-sprint) |
| **.NET From Zero** | An 8-week route into C#, ASP.NET Core, EF Core, testing, messaging and deployment, written for Node developers. 30 lessons, 61 quiz questions, a Node → .NET mapping table. | [`courses/dotnet`](courses/dotnet) |

| **Visual Lab** | Fourteen animated isometric lessons drawn from real components, including KanzPay gold buy and gold sell case studies with every failure case, plus a **Design Studio** for practising HLD and LLD interview rounds (capacity estimation, request lifecycle, load balancing, caching, CDN, stateless sessions, sharding, replication, queues, pub/sub, rate limiting, timeouts and circuit breakers) with step playback, live metrics and try-it controls that change the simulation. | [`courses/visual-lab`](courses/visual-lab) |
| **Mobile Engineering Hub** | 111 lessons in 26 modules, from beginner to senior, for Android, iOS, Flutter and cross-platform developers. Starts with Kotlin, Dart and Swift fundamentals (types, null safety, loops, collections, functions, classes) and Android and Flutter basics (project setup, UI, state, navigation, lists, forms, APIs, themes), then covers platform internals, state management, threads and callbacks, storage (Hive, SQLite, shared_preferences) and offline sync, performance, responsive UI and RTL, networking, slow and weak network handling, sockets, plugins, SDKs and platform fallbacks, permissions, NFC and background work, payments (including no double charges on a poor network) and subscriptions, secrets and security, flavors and signing, Firebase (Analytics, Crashlytics, Cloud Messaging, Remote Config), unit and widget testing, Git branching, CI/CD with GitHub Actions and Fastlane, store deployment, Agile/Scrum, backend basics (REST, Node.js, Spring Boot, SQL, MongoDB), AI, a Flutter vs Kotlin vs Swift vs React Native vs Capacitor vs Next.js comparison, design patterns, LLD/HLD rounds and case studies. Every lesson has an in-depth section; 405 quiz questions and 245 code samples in Kotlin, Swift, Dart, TypeScript, Java, SQL and YAML. | [`courses/mobile-hub`](courses/mobile-hub) |

The first two started life as Claude artifacts. Their original links are kept in [`assets/catalog.js`](assets/catalog.js) and shown on the site under "Direct access and lineage".

## What the hub adds on top

- **Home page** with an interactive 3D constellation (each course is a core, each lesson an orbiting satellite), a clickable journey map, two live demos and a searchable library.
- **Shared shell** on every course page: top bar to hop between courses, `Ctrl/Cmd + K` search across **every lesson, lab, glossary term and mapping row**, light/dark toggle, reading progress line, back-to-top and a "keep going" footer. It is added with two lines in each page's `<head>`, and the course content itself is untouched.
- **Library** of every external article, doc and video cited in the lessons, with a link back to the lesson that uses it.
- **Generated index** (`assets/search-index.js`) so stats on the home page are always real numbers, never typed by hand.

Nothing was removed or shortened from either course. The two course folders are byte-for-byte the original artifact files plus the two shared `<head>` lines.

## Run it locally

No build step and no dependencies for the site itself. Any static file server works:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/. (Opening `index.html` straight from disk also mostly works, but the search index is easier to test over http.)

## Add a new resource

See [`ADDING-A-RESOURCE.md`](ADDING-A-RESOURCE.md). Short version: drop the page in `courses/<slug>/`, add one entry to `assets/catalog.js`, add the two shared `<head>` lines, run `node scripts/build-index.mjs`, push.

## Deploy

The site is plain static files, so GitHub Pages serves it as-is:

1. Repo **Settings → Pages**.
2. **Source:** *Deploy from a branch*, branch `main`, folder `/ (root)`.
3. Wait about a minute. The URL appears at the top of that page.

All links are relative, so it also works from any sub-path or other static host (Netlify, Cloudflare Pages, Vercel) with no changes.

## Layout

```
index.html                 the hub home page
assets/
  hub.css hub.js scene.js  home page styles, logic and the 3D scene
  catalog.js               the list of courses (edit this to add resources)
  search-index.js          GENERATED by scripts/build-index.mjs
  vendor/three.min.js      three.js r150 (MIT), vendored so the site works offline
shared/
  family.css family.js     top bar, search palette, theme, footer for course pages
  iso.css iso.js           isometric stage engine used by the Visual Lab
courses/
  backend-sprint/          Backend Interview Sprint (index.html + data/*.js)
  dotnet/                  .NET From Zero (single index.html)
  visual-lab/              animated isometric lessons (index.html + lessons.js)
  mobile-hub/              Mobile Engineering Hub (generic course: index.html + lessons.js)
scripts/build-index.mjs    regenerates the search index and library
.claude/skills/anatomy/     the anatomy figure skill + kit (MIT, vendored); the Visual Lab stage draws with its kit
```

## Notes

- Progress (completed lessons, quiz answers, flashcards) is stored in each visitor's own browser, per course. Nothing is sent to a server.
- Course pages load fonts from Google Fonts; everything else is local.
- The Backend Sprint's "In your projects" sections describe the author's own production code. Review them before making the repo public if any of that should stay private.
- Linked videos belong to their creators (Gaurav Sen's System Design playlist, Milan Jovanović's .NET roadmap). The notes next to them are original summaries with credit.


## Contributing a resource

See [CONTRIBUTING.md](CONTRIBUTING.md) and [ADDING-A-RESOURCE.md](ADDING-A-RESOURCE.md). Claude Code users get the `studyhub-author` skill automatically (`.claude/skills/studyhub-author`).
