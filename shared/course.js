/* Study Hub generic course engine: renders window.COURSE (see templates/course/lessons.js) as a
   home page of modules and lesson pages with explanation, code tabs, quiz and progress.
   Hash routes: #/ (home), #/<lessonId>. Progress lives in localStorage per course. */
(function () {
  'use strict';
  var C = window.COURSE, view = document.getElementById('view');
  var slug = location.pathname.replace(/\/index\.html$/, '').split('/').filter(Boolean).pop() || 'course';
  var KEY = window.COURSE_KEY || 'studyhub-course-' + slug, P = { done: {}, quiz: {}, ok: {} };
  try { var raw = localStorage.getItem(KEY); if (raw) P = Object.assign(P, JSON.parse(raw)); } catch (e) {}
  var save = function () { if (C.info) P.info = C.info; try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {} };
  /* section labels: the defaults suit interview courses; a course can rename them (user-made courses do) */
  var LB = Object.assign({ eli5: 'Like you’re five', points: 'Like a senior engineer', deep: 'In depth', code: 'Code', say: 'Say it in the interview', trap: 'Common mistake', tryit: 'Try it', quiz: 'Check yourself', iq: 'Interview question', res: 'Go deeper', video: 'Watch' }, C.labels || {});
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); };
  if (!P.ok) P.ok = {}; if (!P.done) P.done = {}; if (!P.quiz) P.quiz = {};
  var byId = {}; C.lessons.forEach(function (l, i) { l._i = i; byId[l.id] = l; });
  var mods = C.modules.map(function (m) { return Object.assign({}, m, { lessons: C.lessons.filter(function (l) { return l.module === m.id; }) }); }).filter(function (m) { return m.lessons.length; });
  var ordered = []; mods.forEach(function (m) { m.lessons.forEach(function (l) { ordered.push(l); }); });
  var doneCount = function () { return ordered.filter(function (l) { return P.done[l.id]; }).length; };

  /* tiny syntax colouring: comments, strings, numbers, annotations, keywords, Types */
  var KW = 'abstract as async await break by case catch class companion const constructor continue data default delegate do else enum extends extension external factory false final finally for fun get if implements import in infix init inline inner interface internal is it late lateinit let library mixin new null object on open operator out override package part private protected public required return sealed set static super suspend switch this throw true try typealias typedef val var vararg void when where while with yield override Future Stream'.split(' ');
  var KWS = {}; KW.forEach(function (w) { KWS[w] = 1; });
  function hl(code) {
    var re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->)|("""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(@[A-Za-z_]\w*)|(\b\d[\d_]*(?:\.\d+)?[fLdu]?\b)|(\b[A-Za-z_]\w*\b)/g, out = '', last = 0, m;
    while ((m = re.exec(code))) {
      out += esc(code.slice(last, m.index)); last = re.lastIndex;
      if (m[1]) out += '<span class="hc">' + esc(m[1]) + '</span>'; else if (m[2]) out += '<span class="hs">' + esc(m[2]) + '</span>';
      else if (m[3]) out += '<span class="ha">' + esc(m[3]) + '</span>'; else if (m[4]) out += '<span class="hn">' + esc(m[4]) + '</span>';
      else out += KWS[m[5]] ? '<span class="hk">' + m[5] + '</span>' : /^[A-Z]/.test(m[5]) ? '<span class="ht">' + m[5] + '</span>' : esc(m[5]);
    }
    return out + esc(code.slice(last));
  }

  function home() {
    document.title = C.title + ' · Study Hub';
    var next = ordered.filter(function (l) { return !P.done[l.id]; })[0] || ordered[0], pct = ordered.length ? Math.round(doneCount() / ordered.length * 100) : 0;
    view.innerHTML = '<section class="hero"><p class="eyebrow">' + esc(C.kicker || 'Course') + ' · ' + ordered.length + ' lessons</p><h1>' + esc(C.title) + '</h1><p class="lede">' + esc(C.intro || '') + '</p>' +
      '<div class="meter"><span>' + doneCount() + ' / ' + ordered.length + ' done</span><div class="bar"><i style="width:' + pct + '%"></i></div></div>' +
      (next ? '<p style="margin-top:20px"><a class="btn primary" href="#/' + next.id + '">' + (doneCount() ? 'Continue: ' : 'Start: ') + esc(next.title) + ' →</a></p>' : '') + '</section>' +
      mods.map(function (m, mi) {
        return '<section class="mod"><h2>' + String(mi + 1).padStart(2, '0') + '. ' + esc(m.title) + ' <small>' + m.lessons.length + ' lesson' + (m.lessons.length > 1 ? 's' : '') + '</small></h2>' + (m.blurb ? '<p>' + esc(m.blurb) + '</p>' : '') + '<div class="grid">' + m.lessons.map(function (l, i) {
          var q = (l.quiz || []).length, c = (l.code || []).length;
          return '<a class="card' + (P.done[l.id] ? ' done' : '') + '" href="#/' + l.id + '"><span class="n"><span>Lesson ' + (i + 1) + '</span><span class="tick">' + (P.done[l.id] ? '✓' : '') + '</span></span><h3>' + esc(l.title) + '</h3><p>' + esc(l.why || '') + '</p><div class="meta"><span>' + (l.minutes || 10) + ' min</span><span>' + esc(l.level || 'Beginner') + '</span>' + (c ? '<span>' + c + ' code</span>' : '') + (q ? '<span>' + q + ' quiz</span>' : '') + '</div></a>';
        }).join('') + '</div></section>';
      }).join('');
  }

  function lesson(id) {
    var l = byId[id]; if (!l) return home();
    document.title = l.title + ' · ' + C.title;
    var i = ordered.indexOf(l), prev = ordered[i - 1], nx = ordered[i + 1], m = mods.filter(function (x) { return x.id === l.module; })[0];
    var tabs = '', quiz = '';
    if (l.code && l.code.length) {
      tabs = '<div class="sec"><h2>' + esc(LB.code) + '</h2><div class="codebox"><div class="tabs" role="tablist">' + l.code.map(function (c, k) { return '<button role="tab" type="button" data-t="' + k + '" aria-selected="' + (k === 0) + '">' + esc(c.label) + '</button>'; }).join('') + '<button type="button" class="copy" data-copy>Copy</button></div><pre><code id="codeOut"></code></pre><div class="note" id="codeNote" hidden></div></div></div>';
    }
    if (l.quiz && l.quiz.length) {
      var saved = P.quiz[l.id] || {};
      quiz = '<div class="sec"><h2>' + esc(LB.quiz) + '</h2>' + l.quiz.map(function (q, qi) {
        var ch = saved[qi];
        return '<div class="q" data-q="' + qi + '"><p>' + esc(q[0]) + '</p><div class="opts">' + q[1].map(function (o, oi) { return '<button type="button" class="opt' + (ch != null ? (oi === q[2] ? ' right' : oi === ch ? ' wrong' : '') : '') + '" data-o="' + oi + '">' + esc(o) + '</button>'; }).join('') + '</div><p class="fb" ' + (ch == null ? 'hidden' : '') + '>' + (ch == null ? '' : (ch === q[2] ? '✓ ' : '✗ ') + esc(q[3] || '')) + '</p></div>';
      }).join('') + '</div>';
    }
    view.innerHTML = '<p class="crumb"><a href="#/">' + esc(C.title) + '</a><span class="sep">/</span><span>' + esc(m ? m.title : '') + '</span><span class="sep">/</span><span>Lesson ' + (i + 1) + ' of ' + ordered.length + '</span></p>' +
      '<div class="lh"><h1>' + esc(l.title) + '</h1><div class="tags"><span class="tag t1">' + (l.minutes || 10) + ' min</span><span class="tag t2">' + esc(l.level || 'Beginner') + '</span>' + (l.code ? '<span class="tag t3">' + l.code.length + ' code sample' + (l.code.length > 1 ? 's' : '') + '</span>' : '') + '</div>' + (l.why ? '<p class="why">' + esc(l.why) + '</p>' : '') + '</div>' +
      '<div class="layout"><div>' +
      (l.video && /^[\w-]{11}$/.test(l.video) ? '<div class="sec video"><h2>' + esc(LB.video) + '</h2><div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/' + l.video + '" title="' + esc(l.title) + ' video" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div></div>' : '') +
      (l.eli5 ? '<div class="eli5"><b class="l">' + esc(LB.eli5) + '</b>' + l.eli5 + '</div>' : '') +
      (l.points && l.points.length ? '<div class="sec"><h2>' + esc(LB.points) + '</h2><ul class="points">' + l.points.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul></div>' : '') +
      (l.deep && l.deep.length ? '<div class="sec deep"><h2>' + esc(LB.deep) + '</h2>' + l.deep.map(function (d) { return '<h3>' + esc(d[0]) + '</h3><div class="dbody">' + d[1] + '</div>'; }).join('') + '</div>' : '') +
      tabs +
      (l.say ? '<div class="sec"><div class="say"><b class="l">' + esc(LB.say) + '</b>' + l.say + '</div></div>' : '') +
      (l.trap ? '<div class="sec"><div class="trap"><b class="l">' + esc(LB.trap) + '</b>' + l.trap + '</div></div>' : '') +
      (l.tryit ? '<div class="sec"><div class="tryit"><b class="l">' + esc(LB.tryit) + '</b>' + l.tryit + '</div></div>' : '') +
      (l.visual ? '<div class="sec"><a class="visual" href="../visual-lab/#/' + esc(l.visual) + '">▶ <span>Watch this animated in the Visual Lab</span></a></div>' : '') +
      quiz +
      '<div class="foot"><span>' + (prev ? '<a class="btn" href="#/' + prev.id + '">← ' + esc(prev.title) + '</a>' : '') + '</span><button type="button" class="btn" id="mark">' + (P.done[l.id] ? '✓ Done (tap to undo)' : 'Mark lesson done') + '</button><span>' + (nx ? '<a class="btn primary" href="#/' + nx.id + '">' + esc(nx.title) + ' →</a>' : '<a class="btn primary" href="#/">All lessons</a>') + '</span></div>' +
      '</div><aside class="side">' +
      (l.iq ? '<div class="box"><h3>' + esc(LB.iq) + '</h3>' + esc(l.iq) + '</div>' : '') +
      (l.res && l.res.length ? '<div class="box"><h3>' + esc(LB.res) + '</h3><ul>' + l.res.map(function (r) { return '<li><a href="' + esc(r[1]) + '" rel="noopener" target="_blank">' + esc(r[0]) + ' ↗</a></li>'; }).join('') + '</ul></div>' : '') +
      '</aside></div>';
    var out = document.getElementById('codeOut'), note = document.getElementById('codeNote'), cur = 0;
    function show(k) { cur = k; var c = l.code[k]; out.innerHTML = hl(c.code); note.hidden = !c.note; note.innerHTML = c.note || ''; Array.prototype.forEach.call(view.querySelectorAll('[data-t]'), function (b) { b.setAttribute('aria-selected', String(+b.dataset.t === k)); }); }
    if (out) show(0);
    view.onclick = function (e) {
      var t = e.target.closest('[data-t]'); if (t) return show(+t.dataset.t);
      if (e.target.closest('[data-copy]')) { try { navigator.clipboard.writeText(l.code[cur].code); e.target.textContent = 'Copied'; setTimeout(function () { e.target.textContent = 'Copy'; }, 1400); } catch (x) {} return; }
      if (e.target.id === 'mark') { P.done[l.id] = P.done[l.id] ? 0 : 1; save(); e.target.textContent = P.done[l.id] ? '✓ Done (tap to undo)' : 'Mark lesson done'; return; }
      var o = e.target.closest('[data-o]'); if (o) {
        var qe = o.closest('[data-q]'), qi = +qe.dataset.q, oi = +o.dataset.o, q = l.quiz[qi];
        (P.quiz[l.id] = P.quiz[l.id] || {})[qi] = oi; (P.ok[l.id] = P.ok[l.id] || {})[qi] = oi === q[2]; save();
        Array.prototype.forEach.call(qe.querySelectorAll('.opt'), function (b, k) { b.classList.toggle('right', k === q[2]); b.classList.toggle('wrong', k === oi && oi !== q[2]); });
        var fb = qe.querySelector('.fb'); fb.hidden = false; fb.textContent = (oi === q[2] ? '✓ ' : '✗ ') + (q[3] || '');
      }
    };
    window.scrollTo(0, 0);
    if (C.onRender) C.onRender('lesson', l);
  }
  function route() { var m = location.hash.match(/^#\/([\w-]+)/); m ? lesson(m[1]) : (home(), C.onRender && C.onRender('home')); }
  addEventListener('hashchange', route); route();
})();
