/* Study Hub: turns what every course saved in this browser into one set of stats.
   window.HubProgress.summary(catalog, index[, snapshot]) -> { points, level, title, next, lessons, streak, best,
   activeDays, quizRight, courses: { slug: { done, total, pct, label, extra, href } }, badges: [...] }
   Pure function of the saved data, so the same numbers come out on every device once progress is synced.

   How a course is scored (add an adapter here when you add a course with its own storage format;
   courses built on shared/course.js are scored automatically): */
(function () {
  'use strict';
  var POINTS = { ownLesson: 5, ownQuiz: 1, lesson: 10, step: 2, visualDone: 10, quizRight: 3, quizTried: 1, review: 5, build: 5, design: 15, activeDay: 5 };

  function snapshotLocal() {
    var T = window.HubTrack, keys = {}; if (!T) return { keys: keys, activity: {} };
    T.keys().forEach(function (k) { keys[k] = localStorage.getItem(k); });
    return { keys: keys, activity: T.json('studyhub-activity', {}) };
  }
  function parse(s, d) { try { var v = JSON.parse(s); return v == null ? d : v; } catch (e) { return d; } }
  function count(o) { return o ? Object.keys(o).filter(function (k) { return o[k]; }).length : 0; }

  /* adapters: (snapshot, catalog entry, index) -> { done, total, unit, quizRight, quizTried, extra: [[n,label]], points } */
  var ADAPT = {
    'backend-sprint': function (S, c, I) {
      var st = parse(S.keys['backend-sprint-v2'], {}), lessons = (st.lessons || []).length, days = (st.days || []).length;
      var q = st.quiz || {}, right = 0, tried = 0; Object.keys(q).forEach(function (k) { tried++; if (q[k] && q[k].box > 0) right++; });
      var total = I.stats.sprint ? I.stats.sprint.lessons : lessons;
      return { done: lessons, total: total, unit: 'lessons', quizRight: right, quizTried: tried, extra: [[days, 'review day', 'review days'], [right, 'card known', 'cards known']],
        points: lessons * POINTS.lesson + days * POINTS.review + right * POINTS.quizRight + (tried - right) * POINTS.quizTried };
    },
    dotnet: function (S, c, I) {
      var st = parse(S.keys['dotnet-zero-v1'], {}), done = count(st.done), build = count(st.build), right = 0, tried = 0;
      Object.keys(st.quiz || {}).forEach(function (l) { var a = st.quiz[l] || {}; Object.keys(a).forEach(function (i) { tried++; if (a[i] === true) right++; }); });
      var total = I.stats.dotnet ? I.stats.dotnet.lessons : done;
      return { done: done, total: total, unit: 'lessons', quizRight: right, quizTried: tried, extra: [[right, 'quiz answer right', 'quiz answers right'], [build, 'build', 'builds']],
        points: done * POINTS.lesson + build * POINTS.build + right * POINTS.quizRight + (tried - right) * POINTS.quizTried };
    },
    'visual-lab': function (S, c, I) {
      var per = (I.stats.visual && I.stats.visual.per) || {}, steps = 0, full = 0, designs = 0;
      Object.keys(per).forEach(function (id) { var seen = count(parse(S.keys['studyhub-iso-' + id], {})); steps += Math.min(seen, per[id]); if (seen >= per[id]) full++; });
      Object.keys(S.keys).forEach(function (k) { if (/^studio:(hld|lld):/.test(k)) { var d = parse(S.keys[k], {}); if ((d.nodes && d.nodes.length) || (d.classes && d.classes.length)) designs++; } });
      var total = I.stats.visual ? I.stats.visual.steps : steps;
      return { done: steps, total: total, unit: 'steps', quizRight: 0, quizTried: 0, lessonsDone: full, extra: [[full, 'lesson finished', 'lessons finished'], [designs, 'studio design', 'studio designs']], designs: designs,
        points: steps * POINTS.step + full * POINTS.visualDone + designs * POINTS.design };
    }
  };
  /* quiz answers on the shared engine: quiz {lesson: {q: option}}, ok {lesson: {q: true|false}} (ok was added later;
     answers saved before it count as tried) */
  function quizOf(st) {
    var right = 0, tried = 0;
    Object.keys(st.quiz || {}).forEach(function (l) { Object.keys(st.quiz[l] || {}).forEach(function (q) { tried++; if (st.ok && st.ok[l] && st.ok[l][q] === true) right++; }); });
    return { right: right, tried: tried };
  }
  /* courses learners made (u/?c=<id>): studyhub-course-u-<id>, with { info: { title, total, accent } } saved by the
     engine. They earn fewer points than the hub's own courses, so the leaderboard stays fair. */
  function ownCourses(S, C) {
    var pts = 0, lessons = 0, right = 0, tried = 0;
    Object.keys(S.keys).forEach(function (k) {
      var m = k.match(/^studyhub-course-u-([\w-]+)$/); if (!m) return;
      var st = parse(S.keys[k], {}), info = st.info || {}, done = count(st.done), q = quizOf(st), total = Math.max(info.total || 0, done);
      if (!done && !q.tried) return;
      var p = done * POINTS.ownLesson + q.right * POINTS.ownQuiz;
      C['u-' + m[1]] = { title: info.title || 'Your course', short: info.title || 'Your course', accent: /^#[0-9a-fA-F]{6}$/.test(info.accent || '') ? info.accent : '#64748b', href: 'u/?c=' + m[1], own: true,
        done: done, total: total, unit: 'lessons', pct: total ? Math.min(100, Math.round(done / total * 100)) : 0, extra: [[q.right, 'quiz answer right', 'quiz answers right']], points: p };
      pts += p; lessons += done; right += q.right; tried += q.tried;
    });
    return { points: pts, lessons: lessons, right: right, tried: tried };
  }

  /* any course on the shared engine: studyhub-course-<slug> = { done: {id: 1}, quiz: {id: {q: option}} } */
  function generic(S, c, I) {
    var st = parse(S.keys[c.progressKey || 'studyhub-course-' + c.slug], {}), done = count(st.done), q = quizOf(st);
    var g = I.stats.courses && I.stats.courses[c.slug], total = g ? g.lessons : done;
    return { done: done, total: total, unit: 'lessons', quizRight: q.right, quizTried: q.tried, extra: [[q.right, 'quiz answer right', 'quiz answers right']],
      points: done * POINTS.lesson + q.right * POINTS.quizRight + (q.tried - q.right) * POINTS.quizTried };
  }

  var TITLES = ['Curious', 'Learner', 'Apprentice', 'Practitioner', 'Builder', 'Engineer', 'Senior', 'Staff', 'Principal', 'Architect'];
  function level(points) { var l = Math.floor(Math.sqrt(points / 40)) + 1, at = 40 * (l - 1) * (l - 1), nx = 40 * l * l; return { level: l, title: TITLES[Math.min(l - 1, TITLES.length - 1)], from: at, to: nx, pct: Math.round((points - at) / (nx - at) * 100) }; }

  function streaks(act) {
    var days = Object.keys(act || {}).filter(function (d) { return act[d] > 0; }).sort(), set = {}, best = 0, run = 0, prev = null;
    days.forEach(function (d) { set[d] = 1; var t = Date.parse(d + 'T00:00:00'); run = prev != null && Math.round((t - prev) / 864e5) === 1 ? run + 1 : 1; prev = t; if (run > best) best = run; });
    var cur = 0, day = new Date(); day.setHours(0, 0, 0, 0);
    var key = function (dt) { return window.HubTrack ? window.HubTrack.day(dt.getTime()) : dt.toISOString().slice(0, 10); };
    if (!set[key(day)]) day.setDate(day.getDate() - 1); // today not studied yet: the streak is still alive from yesterday
    while (set[key(day)]) { cur++; day.setDate(day.getDate() - 1); }
    return { current: cur, best: best, active: days.length };
  }

  var BADGES = [
    ['first', 'First step', 'Finish your first lesson', function (s) { return s.lessons >= 1; }],
    ['ten', 'Ten down', 'Finish 10 lessons', function (s) { return s.lessons >= 10; }],
    ['fifty', 'Half century', 'Finish 50 lessons', function (s) { return s.lessons >= 50; }],
    ['hundred', 'Centurion', 'Finish 100 lessons', function (s) { return s.lessons >= 100; }],
    ['visual', 'Seen it move', 'Watch a Visual Lab lesson to the end', function (s) { return s.visualDone >= 1; }],
    ['lab', 'Whole lab', 'Finish every Visual Lab lesson', function (s, C) { return C['visual-lab'] && C['visual-lab'].pct >= 100; }],
    ['design', 'On the whiteboard', 'Save a design in the Design Studio', function (s) { return s.designs >= 1; }],
    ['quiz', 'Quiz ace', 'Get 25 quiz questions or cards right', function (s) { return s.quizRight >= 25; }],
    ['streak3', 'Warming up', 'Study 3 days in a row', function (s) { return s.best >= 3; }],
    ['streak7', 'One week', 'Study 7 days in a row', function (s) { return s.best >= 7; }],
    ['streak30', 'Habit', 'Study 30 days in a row', function (s) { return s.best >= 30; }],
    ['poly', 'Polyglot', 'Make progress in 3 different courses', function (s, C) { return Object.keys(C).filter(function (k) { return C[k].done > 0; }).length >= 3; }],
    ['finish', 'Finisher', 'Complete any Study Hub course', function (s, C) { return Object.keys(C).some(function (k) { return !C[k].own && C[k].total > 0 && C[k].pct >= 100; }); }],
    ['self', 'Self-taught', 'Finish 10 lessons in courses made by learners', function (s, C) { return Object.keys(C).filter(function (k) { return C[k].own; }).reduce(function (n, k) { return n + C[k].done; }, 0) >= 10; }]
  ];

  function summary(CAT, IDX, S) {
    S = S || snapshotLocal(); IDX = IDX || { stats: {} };
    var C = {}, pts = 0, lessons = 0, right = 0, tried = 0, visualDone = 0, designs = 0;
    CAT.courses.forEach(function (c) {
      var f = ADAPT[c.slug] || (c.format === 'course' || c.progressKey ? generic : null); if (!f) return;
      var r = f(S, c, IDX), pct = r.total ? Math.min(100, Math.round(r.done / r.total * 100)) : 0;
      C[c.slug] = { title: c.title, short: c.short || c.title, accent: c.accent, href: c.path, done: r.done, total: r.total, unit: r.unit, pct: pct, extra: r.extra, points: r.points };
      pts += r.points; right += r.quizRight; tried += r.quizTried;
      if (r.unit === 'lessons') lessons += r.done; else { lessons += r.lessonsDone || 0; visualDone += r.lessonsDone || 0; }
      designs += r.designs || 0;
    });
    var own = ownCourses(S, C); pts += own.points; lessons += own.lessons; right += own.right; tried += own.tried;
    var st = streaks(S.activity); pts += st.active * POINTS.activeDay;
    var out = { points: pts, lessons: lessons, quizRight: right, quizTried: tried, visualDone: visualDone, designs: designs, streak: st.current, best: st.best, activeDays: st.active, courses: C, activity: S.activity || {} };
    var lv = level(pts); out.level = lv.level; out.title = lv.title; out.next = lv;
    out.badges = BADGES.map(function (b) { return { id: b[0], name: b[1], how: b[2], got: !!b[3](out, C) }; });
    return out;
  }

  window.HubProgress = { summary: summary, snapshot: snapshotLocal, POINTS: POINTS, level: level, adapters: ADAPT };
})();
