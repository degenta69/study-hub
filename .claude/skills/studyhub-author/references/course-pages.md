# Code courses (generic engine)

## Scaffold
```bash
node scripts/new-course.mjs android-native "Android Native" --kicker "Kotlin and Jetpack" --accent "#3ddc84" --level "Beginner to interview-ready"
```
Creates `courses/<slug>/index.html` (loads `shared/course.css/js` and the family shell), `lessons.js`, adds the catalog entry, rebuilds the search index. Open `courses/<slug>/` through any static server (`python3 -m http.server 8765`) to see it.

## `lessons.js`
```js
window.COURSE = {
  title: 'Android Native', kicker: '…', intro: 'One paragraph: who it is for and how to use it.',
  modules: [{ id: 'basics', title: 'App basics', blurb: 'one line' }],
  lessons: [{
    id: 'activity-lifecycle',          // lowercase, dashes; becomes the URL #/activity-lifecycle
    module: 'basics', title: '…', why: 'Why interviewers care / why it matters (1-2 sentences)',
    minutes: 8, level: 'Core',          // Core | Intermediate | Advanced (free text, keep consistent)
    eli5: 'Plain-language analogy.',
    points: ['precise fact', 'precise fact'],
    deep: [['Which one when?', '<div class="tw"><table>…</table></div>']],   // optional: "In depth" sections shown after points, [heading, html]
    code: [{ label: 'Kotlin', lang: 'kotlin', code: '…', note: 'what to notice' }, { label: 'Dart', lang: 'dart', code: '…' }],
    say: 'The one sentence to say in an interview.',
    trap: 'The classic wrong answer / bug.',
    tryit: 'A small exercise.',
    visual: 'activity-lifecycle',   // optional: id of a Visual Lab lesson; adds a "Watch this animated" link
    iq: 'The likely interview question.',
    quiz: [['Question?', ['A', 'B', 'C'], 1, 'Why B is right']],   // [q, options, correctIndex, explanation]
    res: [['Official docs title', 'https://developer.android.com/…']]
  }]
};
```
Use `deep` for longer explanations: comparison tables ("which type / loop / API to use when"), step lists and common mistakes. It is trusted HTML written by authors, so escape `<` as `&lt;` in text and wrap tables in `<div class="tw">` so they scroll on phones. Keep samples under ~25 lines. Check a lesson's code tab in the browser to confirm highlighting looks right for the language.

## Catalog entry (`assets/catalog.js`)
The scaffold inserts `{ slug, path, title, short, kicker, blurb, accent, level, tags, highlights, format:'course', lessonHash:'#/' }`. Fill `blurb` (2 sentences), 4-6 `tags`, 3 `highlights`. The hub card, 3D constellation, search, library (`res` links) and footer all read this entry; nothing else needs editing.

## Progress, points and sync
Stored in `localStorage` under `studyhub-course-<slug>`. Lesson ids are the keys, so never rename an id after publishing (add a new one instead).
That key is synced to the learner's account and scored on their profile automatically (10 points per lesson, quiz answers count too). If you ever build a course that does not use `shared/course.js`, its progress key **must** start with `studyhub-` and either use the `{ done: {id: 1}, quiz: {...} }` shape with `progressKey` set in the catalog entry, or get an adapter in `shared/progress.js`. See `ACCOUNTS.md`.
