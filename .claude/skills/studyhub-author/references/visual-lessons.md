# Visual Lab lessons

## Scaffold
```bash
node scripts/new-visual-lesson.mjs flutter "Flutter"      # creates courses/visual-lab/lessons-flutter.js and the <script> tag
```
Then write the lesson(s) in that file. The module name must match the second argument; the scaffold registers it in `window.VMODULES`. Worked example: `courses/visual-lab/lessons-mobile.js` (Android activity lifecycle, with sim actions, survival cards and a recap).

## Lesson shape
```js
{ id, title, module, minutes, level, summary, related: ['other-lesson-id'], alt: 'screen-reader description of the scene',
  legend: [...], padRight: 300,           // padRight makes room for the state card
  scene: {
    nodes: [{ id, at: [a, b], kind, label, sub, meter, size, color }],
    zones: [{ id, label, nodes: [...] }],
    links: [{ id, a, b, label, dash, both, dx, dy, cut }]
  },
  chips: [{ k, icon, label, init }],      // live readouts
  goals: [['What you will understand', stepIndex]],   // indexes are 0-based and must exist
  controls: [{ type: 'btn'|'range'|'seg', id, label, … }],
  steps: [{ t, tag, title, body, tip, trap, changed, links: [...], hide: [...], card: {...}, note, enter(ctx) }] }
```
`enter(ctx)` runs when the step is shown. ctx API: `chip(k,v)`, `node(id,{down,hot,bad,hidden,bar,sub})`, `link(id,'on'|'off'|'dim'|'hot')`, `zone`, `note`, `card`, `send(path,kind,cb,mul)` (packet along a list of link ids), `every`, `later`, `fx`, `val`, `step`, `replay`, `reset`.

## Layout rules (these cause 90% of ugly scenes)
- `at:[a,b]` is the node centre in screen tiles. For rows that sit on the iso grid use the `grid()` helper in the template: step (+2.3,+1.15) along x and (-2.3,+1.15) along y.
- **Zones only wrap world-aligned groups**, and their label sits outside the zone.
- Keep 5 to 9 nodes. More than that: split into two lessons.
- Label every link with what travels on it ("HTTPS", "state", "intent"), use `dx`/`dy` to separate labels that collide.
- Reserve `padRight`/`padTop` for cards instead of letting them cover nodes.

## Step writing
One claim per step. Title states the claim ("Rotation destroys the Activity, not the ViewModel"). Body 1-3 sentences. `trap` for the common misconception, `tip` for the practical rule. Include at least one **failure case** step and end with a **Recap** step (`t:'Recap'`) holding the interview lines in a `card`.

## Controls
`btn` runs a sim action, `range` feeds a value (rate, delay), `seg` picks a mode. Put the sim in a closure inside the lesson; derive displayed numbers from the sim, never hard-code results that a control could change. Numbers are "teaching examples, not benchmarks".

## Check yourself
`node scripts/check.mjs` catches unknown node kinds, link/step reference typos, out-of-range goals, duplicate ids and missing recap warnings. `node scripts/smoke.mjs --shots /tmp/shots` renders every step; open the PNGs and fix overlaps before you commit.
