/* {{MODULE}}: Visual Lab lessons. Copy of templates/visual-lesson.js: replace everything marked TODO.
   Read .claude/skills/studyhub-author/references/visual-lessons.md before writing the scene and steps. */
(function () {
  'use strict';
  var grid = function (a0, b0, i, j, step) { step = step || 2.3; return [a0 + step * i - step * j, b0 + step / 2 * i + step / 2 * j]; };   // world-aligned rows and grids

  var lesson = {
    id: '{{ID}}',                         // unique; becomes the URL #/{{ID}}
    title: 'TODO: Lesson title',
    module: '{{MODULE}}',                 // modules appear in the order they are pushed to window.VMODULES
    minutes: 8, level: 'Intermediate',    // Beginner | Intermediate | Advanced
    summary: 'TODO: one sentence on what the learner can explain afterwards.',
    alt: 'TODO: describe the scene for screen readers: who talks to whom',
    // related: { lab: 'queue', lesson: 'be-queues' },   // optional links into the Backend Sprint
    scene: {
      nodes: [
        // kind decides what the thing LOOKS like. See references/components.md for the full list.
        { id: 'a', at: [0, 4], kind: 'phone', label: 'user app' },
        { id: 'b', at: [5, 4], kind: 'server', label: 'API', meter: true },
        { id: 'c', at: [10, 4], kind: 'db', label: 'Database' }
      ],
      links: [
        // label every arrow with what travels on it
        { id: 'a-b', a: 'a', b: 'b', label: 'request' },
        { id: 'b-c', a: 'b', b: 'c', label: 'query' }
      ]
    },
    chips: [{ k: 'ok', icon: 'check', label: 'Served', init: 0 }],   // the live numbers above the stage
    goals: [['TODO: first thing learned', 0], ['TODO: second thing learned', 1]],   // [text, step index that completes it]
    controls: [],                         // "Try it" buttons and sliders, see references/visual-lessons.md
    steps: [
      { t: 'Problem', tag: 'Problem', title: 'TODO: show the problem first', links: ['a-b', 'b-c'],
        body: '<p>TODO: one idea per step, in plain words.</p>',
        enter: function (ctx) {
          ctx.every(900, function () { ctx.send(['a', 'b', 'c'], 'req', function () { ctx.send(['c', 'b', 'a'], 'ok', null, 1.6); }); });
        } },
      { t: 'Fix', tag: 'Fix', title: 'TODO: the technique', links: ['a-b', 'b-c'], body: '<p>TODO</p>' },
      { t: 'Recap', tag: 'Recap', title: 'What to say in an interview', links: ['a-b', 'b-c'],
        body: '<ul><li>TODO: three or four short lines a candidate could say aloud.</li></ul>' }
    ]
  };

  if (window.VMODULES && !window.VMODULES.some(function (m) { return m[0] === '{{MODULE}}'; })) window.VMODULES.push(['{{MODULE}}']);
  window.VLESSONS.push(lesson);
})();
