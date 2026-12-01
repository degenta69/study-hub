# Contributing

1. `git checkout -b add/<topic>` (for example `add/flutter-rebuilds`).
2. Add your resource. With Claude Code, open the repo and ask for it; the `studyhub-author` skill loads automatically. By hand, see [ADDING-A-RESOURCE.md](ADDING-A-RESOURCE.md).
3. Verify:
   ```bash
   node scripts/build-index.mjs
   node scripts/check.mjs
   node scripts/smoke.mjs        # needs Playwright: npm i -D playwright && npx playwright install chromium
   ```
4. Look at the pages in a browser (light, dark, phone width).
5. Open a pull request using the template. Mobile content gets reviewed for factual accuracy before merge.

Run locally: `python3 -m http.server 8765` then open http://localhost:8765/.
