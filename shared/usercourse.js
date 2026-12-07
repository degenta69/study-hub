/* Study Hub: courses made by learners (create/ builds them, u/ shows them).
   Everything a learner types is plain text. It is escaped first, then a small, safe subset of formatting is
   applied (**bold**, *italic*, `code`, links, lists, headings). No HTML from a course is ever trusted, because
   other people open public and shared courses while signed in.

   Stored shape (Firestore courses/{id}; no arrays inside arrays):
   { title, kicker, intro, accent, visibility: 'private'|'link'|'public',
     modules: [{ id, title }],
     lessons: [{ id, module, title, why, minutes, level, notes, points: [str], video, remember, practice,
                 res: [{ t, u }], quiz: [{ q, o: [str], a: index, e }] }] } */
(function () {
  'use strict';
  var LIMITS = { title: 80, kicker: 60, intro: 1200, lessons: 300, modules: 40, notes: 20000, field: 600, points: 30, res: 20, quiz: 20, options: 6 };
  var ACCENTS = ['#00a86b', '#3b82f6', '#8b5cf6', '#e5534b', '#f59e0b', '#14b8a6', '#ec4899', '#64748b'];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  function safeUrl(u) { u = String(u || '').trim(); return /^https?:\/\/[^\s<>"']+$/i.test(u) ? u : ''; }
  function youtubeId(u) {
    u = String(u || '').trim(); if (/^[\w-]{11}$/.test(u)) return u;
    var m = u.match(/^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i);
    return m ? m[1] : '';
  }
  function uid(p) { return (p || 'x') + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 6); }

  /* inline formatting on ALREADY-ESCAPED text */
  function inlineEsc(t) {
    return t
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, function (m, label, url) { return '<a href="' + url + '" target="_blank" rel="noopener nofollow ugc">' + label + '</a>'; })
      .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, function (m, pre, url) { return pre + '<a href="' + url + '" target="_blank" rel="noopener nofollow ugc">' + url + '</a>'; })
      .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
      .replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?!\w)/g, '$1<i>$2</i>');
  }
  function inline(t) { return inlineEsc(esc(t)); }
  /* block formatting: paragraphs, - bullets, 1. numbers, # headings, > quotes */
  function md(text) {
    var lines = String(text || '').replace(/\r/g, '').split('\n'), out = [], list = null, para = [];
    function flushPara() { if (para.length) { out.push('<p>' + para.map(inline).join('<br>') + '</p>'); para = []; } }
    function flushList() { if (list) { out.push('<' + list.tag + '>' + list.items.map(function (i) { return '<li>' + inline(i) + '</li>'; }).join('') + '</' + list.tag + '>'); list = null; } }
    lines.forEach(function (raw) {
      var line = raw.replace(/\s+$/, ''), m;
      if (!line.trim()) { flushPara(); flushList(); return; }
      if ((m = line.match(/^\s*[-*•]\s+(.*)$/))) { flushPara(); if (!list || list.tag !== 'ul') { flushList(); list = { tag: 'ul', items: [] }; } list.items.push(m[1]); return; }
      if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) { flushPara(); if (!list || list.tag !== 'ol') { flushList(); list = { tag: 'ol', items: [] }; } list.items.push(m[1]); return; }
      if ((m = line.match(/^#{1,6}\s+(.*)$/))) { flushPara(); flushList(); out.push('<h4>' + inline(m[1]) + '</h4>'); return; }
      if ((m = line.match(/^>\s?(.*)$/))) { flushPara(); flushList(); out.push('<blockquote>' + inline(m[1]) + '</blockquote>'); return; }
      flushList(); para.push(line);
    });
    flushPara(); flushList();
    return out.join('');
  }

  function blankLesson(moduleId, title) { return { id: uid('l'), module: moduleId, title: title || 'New lesson', why: '', minutes: 10, level: '', notes: '', points: [], video: '', remember: '', practice: '', res: [], quiz: [] }; }
  function blank() { var m = { id: uid('m'), title: 'Getting started' }; return { title: '', kicker: '', intro: '', accent: ACCENTS[0], visibility: 'private', modules: [m], lessons: [blankLesson(m.id, 'Lesson 1')] }; }

  /* clean + clamp before saving, so what reaches Firestore always fits the rules */
  function clean(c) {
    var cut = function (s, n) { return String(s == null ? '' : s).slice(0, n); };
    var mods = (c.modules || []).slice(0, LIMITS.modules).map(function (m) { return { id: String(m.id || uid('m')).replace(/[^\w-]/g, '').slice(0, 24) || uid('m'), title: cut(m.title, LIMITS.title) || 'Section' }; });
    if (!mods.length) mods = [{ id: uid('m'), title: 'Lessons' }];
    var modIds = {}; mods.forEach(function (m) { modIds[m.id] = 1; });
    var lessons = (c.lessons || []).slice(0, LIMITS.lessons).map(function (l) {
      return {
        id: String(l.id || uid('l')).replace(/[^\w-]/g, '').slice(0, 24) || uid('l'), module: modIds[l.module] ? l.module : mods[0].id,
        title: cut(l.title, LIMITS.title) || 'Untitled lesson', why: cut(l.why, LIMITS.field), minutes: Math.max(1, Math.min(600, parseInt(l.minutes, 10) || 10)), level: cut(l.level, 30),
        notes: cut(l.notes, LIMITS.notes), points: (l.points || []).map(function (p) { return cut(p, LIMITS.field); }).filter(function (p) { return p.trim(); }).slice(0, LIMITS.points),
        video: youtubeId(l.video) ? cut(l.video, 200) : '', remember: cut(l.remember, LIMITS.field), practice: cut(l.practice, 2000),
        res: (l.res || []).map(function (r) { return { t: cut(r.t, 120), u: safeUrl(r.u) }; }).filter(function (r) { return r.u; }).slice(0, LIMITS.res),
        quiz: (l.quiz || []).map(function (q) {
          var o = (q.o || []).map(function (x) { return cut(x, 200); }).filter(function (x) { return x.trim(); }).slice(0, LIMITS.options);
          return { q: cut(q.q, 400), o: o, a: Math.max(0, Math.min(o.length - 1, parseInt(q.a, 10) || 0)), e: cut(q.e, 400) };
        }).filter(function (q) { return q.q.trim() && q.o.length >= 2; }).slice(0, LIMITS.quiz)
      };
    });
    return { id: c.id, created: c.created, title: cut(c.title, LIMITS.title).trim() || 'My course', kicker: cut(c.kicker, LIMITS.kicker), intro: cut(c.intro, LIMITS.intro),
      accent: /^#[0-9a-fA-F]{6}$/.test(c.accent || '') ? c.accent : ACCENTS[0], visibility: ['private', 'link', 'public'].indexOf(c.visibility) >= 0 ? c.visibility : 'private', modules: mods, lessons: lessons };
  }

  /* the engine escapes the lesson summary itself, so show it as plain text without markdown markers */
  function plain(s) { return String(s || '').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*\s][^*]*)\*/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1'); }

  /* stored course -> window.COURSE for shared/course.js (all text made safe here) */
  function toCourse(c) {
    return {
      title: c.title, kicker: c.kicker || 'Community course', intro: c.intro || '',
      modules: c.modules.map(function (m) { return { id: m.id, title: m.title }; }),
      lessons: c.lessons.map(function (l) {
        return { id: l.id, module: l.module, title: l.title, why: plain(l.why), minutes: l.minutes || 10, level: l.level || 'Lesson', video: youtubeId(l.video),
          eli5: md(l.notes), points: (l.points || []).map(inline), say: l.remember ? inline(l.remember) : '', tryit: l.practice ? md(l.practice) : '',
          quiz: (l.quiz || []).map(function (q) { return [q.q, q.o, q.a, q.e || '']; }),
          res: (l.res || []).filter(function (r) { return safeUrl(r.u); }).map(function (r) { return [r.t || r.u, r.u]; }) };
      }),
      labels: { eli5: 'Notes', points: 'Key points', say: 'Remember this', tryit: 'Practice', quiz: 'Quiz yourself', res: 'Study material', video: 'Watch' },
      info: { title: c.title, total: c.lessons.length, accent: c.accent, id: c.id }
    };
  }

  /* paste or upload notes -> sections and lessons.
     # Section     ## Lesson     Key: point     Video: url     Link: title | url     Remember: one line
     Q: question   - wrong   - right *   (a trailing * marks the right answer)   Why: explanation */
  function fromNotes(text, base) {
    var c = base ? JSON.parse(JSON.stringify(base)) : { title: '', kicker: '', intro: '', accent: ACCENTS[0], visibility: 'private', modules: [], lessons: [] };
    var lines = String(text || '').replace(/\r/g, '').split('\n'), hasH2 = lines.some(function (l) { return /^##\s+/.test(l); });
    var mod = null, les = null, q = null, firstTitle = null;
    function newMod(t) { mod = { id: uid('m'), title: t }; c.modules.push(mod); les = null; q = null; }
    function newLes(t) { if (!mod) newMod('Lessons'); les = blankLesson(mod.id, t); c.lessons.push(les); q = null; }
    lines.forEach(function (raw) {
      var line = raw.replace(/\s+$/, ''), m;
      if (hasH2 && (m = line.match(/^#\s+(.+)/))) { if (!c.lessons.length && !c.modules.length && !firstTitle && !c.title) { firstTitle = m[1]; } newMod(m[1]); return; }
      if ((m = line.match(hasH2 ? /^##\s+(.+)/ : /^#\s+(.+)/))) { newLes(m[1]); return; }
      if (!les) { if (line.trim()) { newLes(firstTitle || 'Notes'); } else return; }
      if ((m = line.match(/^Q:\s*(.+)/i))) { q = { q: m[1], o: [], a: 0, e: '' }; les.quiz.push(q); return; }
      if (q && (m = line.match(/^\s*[-*•]\s+(.+?)(\s+\*)?$/))) { if (m[2]) q.a = q.o.length; q.o.push(m[1]); return; }
      if (q && (m = line.match(/^(?:Why|Explanation|Because):\s*(.+)/i))) { q.e = m[1]; return; }
      if (q && !line.trim()) { q = null; return; }
      if ((m = line.match(/^(?:Key|Point):\s*(.+)/i))) { les.points.push(m[1]); return; }
      if ((m = line.match(/^Video:\s*(\S+)/i))) { les.video = m[1]; return; }
      if ((m = line.match(/^(?:Link|Resource|Material):\s*(?:(.+?)\s*\|\s*)?(https?:\/\/\S+)/i))) { les.res.push({ t: m[1] || m[2], u: m[2] }); return; }
      if ((m = line.match(/^Remember:\s*(.+)/i))) { les.remember = m[1]; return; }
      if ((m = line.match(/^Summary:\s*(.+)/i))) { les.why = m[1]; return; }
      les.notes += (les.notes ? '\n' : '') + line;
    });
    c.lessons.forEach(function (l) { l.notes = l.notes.replace(/^\n+|\n+$/g, ''); if (!l.why) { var first = l.notes.split('\n').filter(function (x) { return x.trim() && !/^[#>*-]/.test(x); })[0]; if (first) l.why = first.slice(0, 160); } });
    if (!c.title && firstTitle && c.modules.length > 1) c.title = firstTitle;
    if (!c.modules.length) return blank();
    return c;
  }

  window.UserCourse = { esc: esc, md: md, inline: inline, safeUrl: safeUrl, youtubeId: youtubeId, uid: uid, blank: blank, blankLesson: blankLesson, clean: clean, toCourse: toCourse, fromNotes: fromNotes, ACCENTS: ACCENTS, LIMITS: LIMITS };
})();
