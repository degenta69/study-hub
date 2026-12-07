/* Study Hub home page logic: stats, cards, journey map, demos, library. No framework. */
(function () {
  'use strict';
  window.__hubReady = true;
  var doc = document.documentElement;
  var CAT = window.HUB_CATALOG, IDX = window.HUB_INDEX;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  if (!CAT || !IDX) return;

  var ST = IDX.stats, SP = ST.sprint, DN = ST.dotnet, VZ = ST.visual || { lessons: 0, steps: 0, controls: 0, labs: 0 }, GEN = ST.courses || {};
  var genLessons = Object.keys(GEN).reduce(function (n, k) { return n + GEN[k].lessons; }, 0), genQuiz = Object.keys(GEN).reduce(function (n, k) { return n + (GEN[k].quiz || 0); }, 0);
  var totals = { lessons: SP.lessons + DN.lessons + VZ.lessons + genLessons, labs: SP.labs, questions: SP.interviewQs + DN.quiz + genQuiz, terms: SP.terms, weeks: 6 + DN.weeks, courses: CAT.courses.length };
  var key = function (c) { return c.slug === 'backend-sprint' ? 'sprint' : c.slug; };

  /* ---------- stats (count up once visible) ---------- */
  $$('[data-n]').forEach(function (el) { var v = totals[el.dataset.n]; if (v != null) el.textContent = v; });
  function countUp(el) {
    var end = totals[el.dataset.count]; if (end == null) return;
    if (reduce) { el.textContent = end; return; }
    var t0 = performance.now(), d = 1300;
    (function step(now) { var p = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(end * e); if (p < 1) requestAnimationFrame(step); })(t0);
  }
  var cio = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { $$('[data-count]', x.target).forEach(countUp); cio.disconnect(); } }); }, { threshold: .3 });
  cio.observe($('#stats'));

  /* ---------- nav + theme ---------- */
  var nav = $('#nav');
  function onScroll() { nav.classList.toggle('solid', scrollY > 24); }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var scene = null;
  $('#theme').addEventListener('click', function () {
    var now = doc.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    doc.setAttribute('data-theme', now); store.set('studyhub-theme', now);
    $('meta[name=theme-color]').setAttribute('content', now === 'light' ? '#f7f8fb' : '#07090d');
    if (scene) scene.setTheme(now === 'light');
  });
  $('#openSearch').addEventListener('click', function () { window.StudyHub && window.StudyHub.open(); });

  /* ---------- course cards ---------- */
  function meta(c) {
    if (c.slug === 'backend-sprint') return SP.lessons + ' lessons · ' + SP.labs + ' labs';
    if (c.slug === 'visual-lab') return VZ.lessons + ' animated lessons';
    if (GEN[c.slug]) return GEN[c.slug].lessons + ' lessons · ' + GEN[c.slug].modules + ' modules';
    return DN.lessons + ' lessons · ' + DN.weeks + ' weeks';
  }
  function statsFor(c) {
    var rows = c.slug === 'backend-sprint'
      ? [[SP.lessons, 'lessons'], [SP.labs, 'labs'], [SP.days, 'study days'], [SP.interviewQs, 'interview Qs']]
      : c.slug === 'visual-lab' ? [[VZ.lessons, 'animated lessons'], [VZ.steps, 'guided steps'], [VZ.controls, 'try-it controls'], [VZ.labs, 'linked labs']]
      : GEN[c.slug] ? [[GEN[c.slug].lessons, 'lessons'], [GEN[c.slug].modules, 'modules'], [GEN[c.slug].quiz, 'quiz questions'], [GEN[c.slug].code, 'code samples']]
      : [[DN.lessons, 'lessons'], [DN.weeks, 'weeks'], [DN.quiz, 'quiz questions'], [DN.mapRows, 'Node → .NET rows']];
    return rows.map(function (r) { return '<div><b>' + r[0] + '</b><span>' + r[1] + '</span></div>'; }).join('');
  }
  $('#cards').innerHTML = CAT.courses.map(function (c) {
    return '<article class="course reveal" style="--c:' + c.accent + '"><span class="k">' + esc(c.kicker) + '</span><h3>' + esc(c.title) + '</h3><p class="b">' + esc(c.blurb) + '</p>' +
      '<ul class="hl">' + c.highlights.map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ul>' +
      '<div class="tags">' + c.tags.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + '</div>' +
      '<div class="cstats">' + statsFor(c) + '</div>' +
      '<div class="crow"><a class="btn" href="' + c.path + '">Open course <span aria-hidden="true">→</span></a>' + '<span class="cprog" data-prog="' + esc(c.slug) + '"></span>' + '<span class="tag">' + esc(c.level) + '</span></div></article>';
  }).join('') +
    '<article class="course next reveal"><span class="k">Yours</span><h3>Your own course lives here.</h3><p class="b">Turn your notes, videos, PDFs and questions into a course, then track your progress through it like any other. No code needed.</p><div class="crow"><a class="btn" href="create/#new" style="--c:var(--ink);background:var(--ink);color:var(--bg)">How to add one</a></div></article>';
  $$('.course').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', (x * 100) + '%'); el.style.setProperty('--my', (y * 100) + '%');
      if (!reduce && e.pointerType === 'mouse') el.style.transform = 'perspective(1000px) rotateY(' + ((x - .5) * 7).toFixed(2) + 'deg) rotateX(' + ((.5 - y) * 6).toFixed(2) + 'deg) translateZ(0)';
    });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  });

  /* ---------- hero 3D ---------- */
  var defs = CAT.courses.map(function (c) {
    var n = c.slug === 'backend-sprint' ? SP.lessons : c.slug === 'visual-lab' ? VZ.steps : GEN[c.slug] ? GEN[c.slug].lessons : DN.lessons;
    return { accent: c.accent, title: c.title, href: c.path, meta: meta(c), count: n, scale: c.slug === 'backend-sprint' ? 1.25 : c.slug === 'visual-lab' ? .9 : 1.0 };
  });
  scene = window.HubScene && window.HubScene.init($('#scene'), $('#labels'), defs);
  if (scene) scene.setTheme(doc.getAttribute('data-theme') === 'light');
  else doc.classList.add('no-gl'), document.body.classList.add('no-gl'), (function () {
    // fallback: static labels
    var L = $('#labels'); L.innerHTML = defs.map(function (d) { return '<a class="node" style="--c:' + d.accent + '" href="' + d.href + '"><b>' + esc(d.title) + '</b><span>' + esc(d.meta) + '</span></a>'; }).join('');
  })();

  /* ---------- journey map ---------- */
  var SPRINT = [
    ['Start from zero', 'The web, computers and core coding patterns'], ['JS, Node, SQL', 'JavaScript, Node and SQL foundations'],
    ['Reliable backends', 'Data, APIs and reliable backends'], ['Distributed systems', 'Distributed systems fundamentals'],
    ['Low-level design', 'Low-level design and machine coding'], ['Full designs', 'Full designs, payments and delivery']];
  var DOTNET = [['C# foundations', 'C# foundations'], ['C# for real systems', 'C# for real systems'], ['ASP.NET Core', 'ASP.NET Core'], ['Security & EF Core', 'Security and EF Core'],
    ['Data, tests, messaging', 'Data, tests, messaging'], ['Architecture, deploy', 'Architecture, deploy, Angular'], ['Capstone build', 'Capstone build'], ['Interview ready', 'Interview ready']];
  var sprintCourse = CAT.courses.filter(function (c) { return c.slug === 'backend-sprint'; })[0], visualCourse = CAT.courses.filter(function (c) { return c.slug === 'visual-lab'; })[0], dotnetCourse = CAT.courses.filter(function (c) { return c.slug === 'dotnet'; })[0];
  function wrap(t, n) { var w = t.split(' '), a = [], cur = ''; w.forEach(function (x) { if ((cur + ' ' + x).trim().length > n && cur) { a.push(cur); cur = x; } else cur = (cur + ' ' + x).trim(); }); if (cur) a.push(cur); return a.slice(0, 2); }
  var sx = function (i) { return 90 + i * 150; }, dx = function (i) { return 330 + i * 95; }, SY = 120, DY = 310, TX = 1050, TY = 215;
  var stations = [];
  SPRINT.forEach(function (s, i) { stations.push({ id: 's' + i, course: sprintCourse, x: sx(i), y: SY, n: i + 1, name: s[0], sub: s[1], c: 'var(--g)', label: wrap(s[0], 16) }); });
  DOTNET.forEach(function (s, i) { stations.push({ id: 'd' + i, course: dotnetCourse, x: dx(i), y: DY, n: i + 1, name: s[0], sub: s[1], c: 'var(--p)', label: wrap(s[0], 12) }); });
  var svg = $('#map'), NS = 'http://www.w3.org/2000/svg';
  var rails = [
    ['var(--g)', 'M' + sx(0) + ',' + SY + ' L940,' + SY + ' C1005,' + SY + ' ' + TX + ',150 ' + TX + ',' + TY],
    ['var(--p)', 'M' + dx(0) + ',' + DY + ' L' + dx(7) + ',' + DY + ' C1030,' + DY + ' ' + TX + ',280 ' + TX + ',' + TY]];
  var h = '<defs><linearGradient id="gj" x1="0" x2="1"><stop offset="0" stop-color="var(--g)"/><stop offset="1" stop-color="var(--p)"/></linearGradient></defs>';
  h += '<text class="maptitle" x="90" y="52" fill="var(--g)">Backend Interview Sprint · 6 weeks</text><text class="maptitle" x="330" y="262" fill="var(--p)">.NET From Zero · 8 weeks</text>';
  h += '<path class="branch" d="M315,' + SY + ' C315,215 318,' + DY + ' ' + dx(0) + ',' + DY + '" fill="none" stroke="var(--faint)" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/>';
  h += '<text x="296" y="196" text-anchor="end" font-size="12.5" fill="var(--soft)" style="font-family:var(--text);font-weight:600">Know Node?</text><text x="296" y="213" text-anchor="end" font-size="12.5" fill="var(--faint)" style="font-family:var(--text)">Branch to .NET here</text>';
  rails.forEach(function (r) { h += '<path class="rail draw" d="' + r[1] + '" stroke="' + r[0] + '"/>'; });
  stations.forEach(function (s) {
    h += '<g class="st" id="' + s.id + '" tabindex="0" role="button" aria-label="' + esc(s.course.title + ', week ' + s.n + ': ' + s.name) + '" style="--c:' + s.c + '" transform="translate(' + s.x + ',' + s.y + ')">' +
      '<circle class="o" r="21" stroke="' + s.c + '"/><text class="n" y="1">' + s.n + '</text>' +
      s.label.map(function (l, k) { return '<text class="l" y="' + (46 + k * 16) + '">' + esc(l) + '</text>'; }).join('') + '</g>';
  });
  h += '<g class="st term" id="term" tabindex="0" role="button" aria-label="Interview day: both lines end here" style="--c:var(--amber)" transform="translate(' + TX + ',' + TY + ')"><circle class="o" r="27" stroke="var(--amber)"/><text class="n" y="1" style="font-size:20px">★</text><text class="l" x="42" y="5" style="font-weight:700;fill:var(--ink);text-anchor:start;font-size:14px">Interview day</text></g>';
  svg.innerHTML = h;
  $$('.rail', svg).forEach(function (p) { p.style.setProperty('--len', Math.ceil(p.getTotalLength()) + 2); });
  new IntersectionObserver(function (en, o) { if (en[0].isIntersecting) { $('.map-wrap').classList.add('map-in'); o.disconnect(); } }, { threshold: .25 }).observe($('.map-wrap'));

  var dayTitles = IDX.items.filter(function (i) { return i.c === 'sprint' && i.k === 'day'; });
  var dnLessons = IDX.items.filter(function (i) { return i.c === 'dotnet' && i.k === 'lesson'; });
  var panel = $('#station');
  function show(id) {
    $$('.st', svg).forEach(function (n) { n.classList.toggle('on', n.id === id); });
    var html;
    if (id === 'term') {
      html = '<div><span class="who" style="--c:var(--amber);color:var(--amber)">Where both lines meet</span><h3>Interview day</h3><p>Whichever route you took, you finish with the same habits: explain it simply, show the trade-offs, say it out loud. Use <a href="courses/backend-sprint/#practice" style="color:var(--g)">Quiz me</a> and the <a href="courses/dotnet/#practice" style="color:var(--p)">.NET practice deck</a> as your last-week warm-up.</p></div><div class="go"><a class="btn primary small" href="courses/backend-sprint/#practice">Backend practice</a><a class="btn ghost small" href="courses/dotnet/#practice">.NET practice</a></div>';
      panel.style.setProperty('--c', 'var(--amber)'); panel.innerHTML = html; return;
    }
    var s = stations.filter(function (x) { return x.id === id; })[0], isS = id[0] === 's';
    var list, link, link2;
    if (isS) {
      var first = (s.n - 1) * 7 + 1;
      list = dayTitles.slice(first - 1, first + 6).map(function (d) { return d.t.replace(/^Day \d+: /, ''); }).join(' · ');
      link = ['Open week ' + s.n + ' plan', 'courses/backend-sprint/#day-' + first]; link2 = ['See all 6 weeks', 'courses/backend-sprint/#plan'];
    } else {
      var wk = dnLessons.filter(function (l) { return l.g.indexOf('Week ' + s.n + ':') === 0; });
      list = wk.map(function (l) { return l.t; }).join(' · ');
      link = [wk.length ? 'Start with “' + (wk[0].t.length > 28 ? wk[0].t.slice(0, 26) + '…' : wk[0].t) + '”' : 'Open the plan', wk.length ? 'courses/dotnet/' + wk[0].h : 'courses/dotnet/#plan']; link2 = ['See the 8-week plan', 'courses/dotnet/#plan'];
    }
    panel.style.setProperty('--c', s.c);
    panel.innerHTML = '<div class="big">' + String(s.n).padStart(2, '0') + '</div><div><span class="who" style="color:' + s.c + '">' + esc(s.course.title) + ' · Week ' + s.n + '</span><h3>' + esc(s.sub) + '</h3><p>' + esc(list || 'Details inside the course.') + '</p></div><div class="go"><a class="btn primary small" href="' + link[1] + '">' + esc(link[0]) + '</a><a class="btn ghost small" href="' + link2[1] + '">' + esc(link2[0]) + '</a></div>';
  }
  svg.addEventListener('click', function (e) { var g = e.target.closest('.st'); if (g) show(g.id); });
  svg.addEventListener('keydown', function (e) { var g = e.target.closest && e.target.closest('.st'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(g.id); } });
  show('s0');

  /* ---------- demo: three levels ---------- */
  var LEVELS = [
    '<p>In Node there is one waiter who never waits at a table: he takes an order, moves on, and comes back when the food is ready. In .NET there is a team of waiters (the thread pool). <code>await</code> means "I will not stand here waiting, I will go help others", and any free waiter can finish the job when the food is ready.</p>',
    '<ul><li><code>Task</code> is like a Promise; <code>await</code> frees the thread while I/O is in progress.</li><li>Unlike Node, .NET has many threads: code after <code>await</code> can resume on a different thread, so shared state needs locks or thread-safe types.</li><li><code>Task.WhenAll</code> is <code>Promise.all</code>.</li><li>Never block with <code>.Result</code> or <code>.Wait()</code>: under load it starves the thread pool.</li></ul>',
    '<p>Task is like a Promise, and await frees the thread during I/O. Unlike Node, .NET uses a thread pool, so continuations can resume on another thread and shared state needs thread safety. I never block with .Result or .Wait because it causes thread pool starvation or deadlocks.</p>'];
  var lt = $('#levelText');
  function setLevel(i) {
    $$('#demoLevels [role=tab]').forEach(function (b) { b.setAttribute('aria-selected', String(+b.dataset.l === i)); });
    lt.classList.toggle('say', i === 2); lt.style.animation = 'none'; void lt.offsetWidth; lt.style.animation = ''; lt.innerHTML = LEVELS[i];
  }
  $$('#demoLevels [role=tab]').forEach(function (b) { b.addEventListener('click', function () { setLevel(+b.dataset.l); }); });
  setLevel(0);

  /* ---------- demo: token bucket ---------- */
  var tokens = 5, MAX = 5;
  function drawBucket(msg, cls) {
    $('#bFill').style.width = (tokens / MAX * 100) + '%'; $('#bTokens').textContent = tokens + ' / ' + MAX + ' tokens';
    if (msg) { var l = $('#bLog'); l.textContent = msg; l.className = 'log ' + (cls || ''); }
  }
  $('#bSend').addEventListener('click', function () { if (tokens > 0) { tokens--; drawBucket('200 OK', 'ok'); } else drawBucket('429 Too Many Requests', 'no'); });
  setInterval(function () { if (tokens < MAX && !document.hidden) { tokens++; drawBucket(); } }, 1000);
  drawBucket();

  /* ---------- demo: Node → .NET rows ---------- */
  var want = { 'Promises': 1, 'Cancellation': 1, 'Web framework': 1, 'ORM': 1, 'Real-time': 1, 'CPU-heavy work': 1 };
  $('#mapList').innerHTML = IDX.items.filter(function (i) { return i.k === 'map' && want[i.id]; }).map(function (i) {
    var m = i.t.match(/^(.*?): (.*?) → (.*)$/); if (!m) return '';
    return '<li><b>' + esc(m[1]) + '</b><span>' + esc(m[2]) + ' → <i>' + esc(m[3]) + '</i></span></li>';
  }).join('');

  /* ---------- library ---------- */
  var libAll = IDX.library.concat(CAT.library || []);
  var libState = { q: '', c: 'all', all: false };
  var cname = {}, ccolor = {}, cpath = {}, lhash = { 'backend-sprint': '#lesson-', dotnet: '#l-' };
  CAT.courses.forEach(function (c) { var k = key(c); cname[k] = c.short || c.title; ccolor[k] = c.accent; cpath[k] = c.path; if (c.lessonHash) lhash[k] = c.lessonHash; else if (!lhash[k] && GEN[c.slug]) lhash[k] = '#/'; });
  var libCourses = {}; libAll.forEach(function (e) { libCourses[e.c] = 1; });
  $('#libFilter').innerHTML = [['all', 'All']].concat(Object.keys(libCourses).map(function (k) { return [k, cname[k] || k]; })).map(function (f) { return '<button type="button" data-c="' + f[0] + '" aria-pressed="' + (f[0] === 'all') + '">' + esc(f[1]) + '</button>'; }).join('');
  function drawLib() {
    var q = libState.q.toLowerCase().split(/\s+/).filter(Boolean);
    var rows = libAll.filter(function (e) {
      if (libState.c !== 'all' && e.c !== libState.c) return false;
      var hay = (e.t + ' ' + e.host + ' ' + (e.used || []).map(function (u) { return u.t; }).join(' ')).toLowerCase();
      return q.every(function (w) { return hay.indexOf(w) > -1; });
    });
    rows.sort(function (a, b) { return (b.featured ? 1 : 0) - (a.featured ? 1 : 0); });
    var shown = libState.all || q.length ? rows : rows.slice(0, 24);
    $('#libList').innerHTML = shown.length ? shown.map(function (e) {
      var used = (e.used || []).slice(0, 3).map(function (u) { return '<a href="' + cpath[e.c] + (lhash[e.c] || '#') + u.id + '">' + esc(u.t) + '</a>'; }).join(', ');
      return '<li><span class="h"><i style="--c:' + ccolor[e.c] + '"></i>' + esc(e.host) + ' · ' + (cname[e.c] || e.c) + '</span><a class="t" href="' + esc(e.u) + '" rel="noopener" target="_blank">' + esc(e.t) + ' ↗</a>' + (used ? '<span class="u">Used in: ' + used + '</span>' : '') + '</li>';
    }).join('') : '<li class="lib-empty">No matches. Try a broader word.</li>';
    var more = $('#libMore'); more.hidden = libState.all || q.length || rows.length <= 24; more.textContent = 'Show all ' + rows.length + ' links';
  }
  $('#libQ').addEventListener('input', function (e) { libState.q = e.target.value; drawLib(); });
  $('#libFilter').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; libState.c = b.dataset.c; $$('#libFilter button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); drawLib(); });
  $('#libMore').addEventListener('click', function () { libState.all = true; drawLib(); });
  drawLib();

  /* ---------- direct access ---------- */
  $('#lineage').innerHTML = CAT.courses.map(function (c) {
    return '<div class="lrow" style="--c:' + c.accent + '"><b><i></i>' + esc(c.title) + '</b><a href="' + c.path + '">Open the course</a>' + '<span class="lprog" data-prog="' + esc(c.slug) + '"></span>' + '<a href="' + CAT.site.repo + '/tree/main/' + c.path.replace(/\/$/, '') + '" rel="noopener">Source on GitHub ↗</a></div>';
  }).join('');

  /* ---------- community courses (made by learners, public) ---------- */
  function drawCommunity(A) {
    var el = $('#communityList'); if (!el) return;
    if (!A.configured) { el.innerHTML = '<p class="note">Community courses appear here when accounts are switched on.</p>'; return; }
    A.publicCourses(12).then(function (list) {
      el.innerHTML = list.length ? list.map(function (c) {
        return '<a class="ccard" style="--c:' + esc(c.accent) + '" href="u/?c=' + esc(c.id) + '"><em>' + esc(c.kicker || 'Community course') + '</em><b>' + esc(c.title) + '</b><span>' + esc((c.intro || '').slice(0, 140)) + '</span><small>' + c.lessonCount + ' lessons · by ' + esc(c.ownerName) + '</small></a>';
      }).join('') : '<p class="note">No public courses yet. <a href="create/#new">Make the first one.</a></p>';
    }, function () { el.innerHTML = '<p class="note">Community courses could not load right now.</p>'; });
  }
  (function waitCommunity(n) { if (window.HubAccount) window.HubAccount.onChange(function once(A) { if (once.done) return; once.done = true; drawCommunity(A); }); else if (n < 200) setTimeout(function () { waitCommunity(n + 1); }, 50); })(0);

  /* ---------- your progress (shared/account.js + shared/progress.js) ---------- */
  function drawYou(A) {
    A.stats().then(function (s) {
      var el = $('#you'), u = A.user, p = A.profile || {};
      $$('[data-prog]').forEach(function (n) { var c = s.courses[n.getAttribute('data-prog')]; n.textContent = c && c.done ? c.pct + '% done' : ''; });
      if (!el) return;
      if (!u && !s.points) { el.hidden = true; return; }
      var name = p.name || (u && (u.displayName || (u.email || '').split('@')[0])) || '';
      var best = Object.keys(s.courses).map(function (k) { return [k, s.courses[k]]; }).filter(function (x) { return x[1].done && x[1].pct < 100; }).sort(function (a, b) { return b[1].pct - a[1].pct; })[0];
      el.innerHTML = '<span class="you-hi">' + (name ? 'Welcome back, <b>' + esc(name) + '</b>' : 'Welcome back') + '</span>' +
        '<span class="you-st"><b>' + s.points.toLocaleString() + '</b> pts</span><span class="you-st">Level <b>' + s.level + '</b> · ' + esc(s.title) + '</span><span class="you-st"><b>' + s.streak + '</b>-day streak</span>' +
        (best ? '<a class="you-go" href="' + best[1].href + '">Continue ' + esc(best[1].short) + ' · ' + best[1].pct + '% →</a>' : '') +
        '<a class="you-go ghost" href="me/">' + (u ? 'Your profile' : 'Your stats') + '</a>' + (!u && A.configured ? '<button class="you-go" type="button" data-signin>Sign in to sync</button>' : '');
      el.hidden = false;
    }, function () {});
  }
  (function waitAccount(n) { if (window.HubAccount) window.HubAccount.onChange(drawYou); else if (n < 200) setTimeout(function () { waitAccount(n + 1); }, 50); })(0);
  addEventListener('hub:progress', function () { if (window.HubAccount) drawYou(window.HubAccount); });

  /* ---------- reveal on scroll ---------- */
  var rio = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); rio.unobserve(x.target); } }); }, { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(function (el) { rio.observe(el); });
})();
