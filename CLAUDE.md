# Study Hub: guidance for Claude

Static study site (no build step). Courses live in `courses/`, shared engines in `shared/`, the registry in `assets/catalog.js`.

- To add or change any learning resource (lesson, course, visual, component, studio problem) **use the `studyhub-author` skill** in `.claude/skills/studyhub-author/` and follow its workflow.
- For isometric drawing craft use the `anatomy` skill.
- Never hand-edit `assets/search-index.js` or `shared/akit.js`; regenerate with `node scripts/build-index.mjs` / `node scripts/build-akit.mjs`.
- Before every commit: `node scripts/build-index.mjs && node scripts/check.mjs && node scripts/smoke.mjs`.
- Work on a branch and open a PR; do not push to `main` unless the owner says so.
- Facts must be correct; do not invent APIs, versions or numbers. Repo is public: no secrets, no private/employer details.
- Progress, points and accounts: see `ACCOUNTS.md`. Any new course must store progress under a `studyhub-` localStorage key so it syncs and scores; never touch `shared/account.js` sync rules or `firestore.rules` without the owner.
