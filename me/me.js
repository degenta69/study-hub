/* Study Hub profile page: your stats (from every course), badges, activity, leaderboard, settings.
   Route me/#@handle shows someone's public profile instead. */
(function () {
  'use strict';
  var CAT = window.HUB_CATALOG, IDX = window.HUB_INDEX, P = window.HubProgress, root = document.getElementById('me');
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); };
  var fmt = function (n) { return Number(n || 0).toLocaleString(); };
  var initials = function (n) { return String(n || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); };
  var A = null, board = null, boardErr = '';

  function ava(photo, name, cls) { return photo ? '<img class="' + cls + '" src="' + esc(photo) + '" alt="" referrerpolicy="no-referrer">' : '<span class="' + cls + '" aria-hidden="true">' + esc(initials(name)) + '</span>'; }

  function hero(name, handle, photo, bio, s, extra) {
    var lv = P.level(s.points);
    return '<div class="card hero">' + ava(photo, name, 'ava') +
      '<div class="who"><h1>' + esc(name) + '</h1><div class="handle">' + (handle ? '<span>@' + esc(handle) + '</span>' : '') + '<span class="tag">Level ' + lv.level + ' · ' + esc(lv.title) + '</span>' + (extra || '') + '</div>' + (bio ? '<p class="bio">' + esc(bio) + '</p>' : '') + '</div>' +
      '<div class="lvl"><div class="pts">' + fmt(s.points) + '<small>points</small></div><div class="t">' + fmt(lv.to - s.points) + ' to level ' + (lv.level + 1) + '</div><div class="bar" role="progressbar" aria-label="Progress to next level" aria-valuenow="' + lv.pct + '" aria-valuemin="0" aria-valuemax="100"><i style="width:' + lv.pct + '%"></i></div></div></div>';
  }
  function tiles(s) {
    return '<div class="tiles">' + [[fmt(s.points), 'points', 'level ' + s.level], [fmt(s.lessons), 'lessons finished', ''], [s.streak + (s.streak === 1 ? ' day' : ' days'), 'current streak', 'best ' + s.best], [fmt(s.activeDays), 'days studied', ''], [fmt(s.quizRight), 'quiz answers right', '']]
      .map(function (t) { return '<div class="card tile"><b>' + t[0] + '</b><span>' + t[1] + '</span>' + (t[2] ? '<em>' + t[2] + '</em>' : '') + '</div>'; }).join('') + '</div>';
  }
  function courses(C, mine) {
    var ks = CAT.courses.filter(function (c) { return C[c.slug]; }).concat(Object.keys(C).filter(function (k) { return C[k].own; }).map(function (k) { return { slug: k, title: C[k].title, accent: C[k].accent, path: C[k].href }; }));
    return '<section><h2>Courses <small>progress counts in every course, including ones added later</small></h2><div class="courses">' + ks.map(function (c) {
      var x = C[c.slug], ex = x.extra || [];
      return '<div class="card course" style="--c:' + c.accent + '"><h3>' + esc(c.title) + '<span>' + (x.pct || 0) + '%</span></h3>' +
        '<div class="bar"><i style="width:' + (x.pct || 0) + '%"></i></div>' +
        '<p>' + fmt(x.done) + ' of ' + fmt(x.total) + ' ' + esc(x.unit || 'lessons') + (x.points != null ? ' · ' + fmt(x.points) + ' pts' : '') + '</p>' +
        (ex.length ? '<div class="ex">' + ex.map(function (e) { return '<span class="tag mute">' + fmt(e[0]) + ' ' + esc(e[0] === 1 || !e[2] ? e[1] : e[2]) + '</span>'; }).join('') + '</div>' : '') +
        (mine ? '<a class="btn" href="../' + c.path + '">' + (x.done ? 'Continue' : 'Start') + ' →</a>' : '') + '</div>';
    }).join('') + '</div></section>';
  }
  var mine = null, mineErr = '';
  function made() {
    if (!A || !A.configured) return '';
    var body = !A.user ? '<p class="fine">Sign in to keep your own courses in your account.</p>' : mineErr ? '<p class="fine">' + esc(mineErr) + '</p>' : mine == null ? '<p class="fine">Loading…</p>' : !mine.length ? '<p class="fine">You have not made a course yet. Turn your notes into one and track your progress through it.</p>' :
      '<div class="courses">' + mine.map(function (c) {
        return '<div class="card course" style="--c:' + esc(c.accent) + '"><h3>' + esc(c.title) + '<span>' + esc({ private: 'private', link: 'link', public: 'public' }[c.visibility]) + '</span></h3><p>' + c.lessonCount + ' lessons' + (c.kicker ? ' · ' + esc(c.kicker) : '') + '</p><div class="row"><a class="btn" href="../u/?c=' + esc(c.id) + '">Study</a><a class="btn" href="../create/#' + esc(c.id) + '">Edit</a></div></div>';
      }).join('') + '</div>';
    return '<section><h2>Courses you made <small><a href="../create/#new">+ Create a course</a></small></h2>' + body + '</section>';
  }
  function loadMine() { if (!A || !A.user || mine) return; A.myCourses().then(function (l) { mine = l; route(); }, function (e) { mine = []; mineErr = 'Could not load your courses (' + (e.code || e.message) + ').'; route(); }); }

  function heat(act) {
    var T = window.HubTrack, cells = [], d = new Date(); d.setHours(0, 0, 0, 0);
    var today = T.day(d.getTime()), start = new Date(d); start.setDate(start.getDate() - 7 * 25 - start.getDay());
    var max = 1; Object.keys(act).forEach(function (k) { if (act[k] > max) max = act[k]; });
    for (var x = new Date(start); x <= d; x.setDate(x.getDate() + 1)) {
      var k = T.day(x.getTime()), n = act[k] || 0, l = n ? Math.min(4, Math.ceil(n / max * 4)) : 0;
      cells.push('<i data-l="' + l + '"' + (k === today ? ' class="today"' : '') + ' title="' + k + ': ' + n + (n === 1 ? ' save' : ' saves') + '"></i>');
    }
    return '<section><h2>Activity <small>last 26 weeks, one square per day</small></h2><div class="card heat-wrap"><div class="heat" role="img" aria-label="Study activity heatmap">' + cells.join('') + '</div>' +
      '<div class="heat-legend">Less <i style="background:var(--heat0)"></i><i style="background:color-mix(in srgb,var(--g) 35%,transparent)"></i><i style="background:color-mix(in srgb,var(--g) 60%,transparent)"></i><i style="background:color-mix(in srgb,var(--g) 85%,transparent)"></i><i style="background:var(--g)"></i> More</div></div></section>';
  }
  function badges(list) {
    var got = list.filter(function (b) { return b.got; }).length;
    return '<section><h2>Badges <small>' + got + ' of ' + list.length + '</small></h2><div class="badges">' + list.map(function (b) {
      return '<div class="card badge' + (b.got ? ' got' : '') + '"><span class="medal" aria-hidden="true">' + (b.got ? '★' : '☆') + '</span><div><b>' + esc(b.name) + '</b><span>' + esc(b.how) + '</span></div></div>';
    }).join('') + '</div></section>';
  }
  function how() {
    var p = P.POINTS;
    return '<details class="how"><summary>How points work</summary><table><tbody>' +
      [['Finish a lesson (any course)', p.lesson], ['See a Visual Lab step', p.step], ['Finish a whole Visual Lab lesson', '+' + p.visualDone], ['Quiz answer right / flashcard known', p.quizRight], ['Quiz answer tried', p.quizTried], ['Sprint review day done', p.review], ['.NET build task done', p.build], ['Design saved in the Design Studio', p.design], ['Each day you study', p.activeDay]]
        .map(function (r) { return '<tr><td>' + r[0] + '</td><td><b>' + r[1] + '</b></td></tr>'; }).join('') + '</tbody></table><p class="fine">Levels: level n starts at 40 × (n − 1)² points. Points come only from what you do here, and every course added to the hub counts automatically.</p></details>';
  }
  function boardHtml(meUid) {
    if (!A || !A.configured) return '';
    var body;
    if (!A.user) body = '<div class="empty">Sign in to see the leaderboard. <button class="btn primary" type="button" data-signin>Sign in</button></div>';
    else if (boardErr) body = '<div class="empty">' + esc(boardErr) + '</div>';
    else if (!board) body = '<div class="empty">Loading…</div>';
    else if (!board.length) body = '<div class="empty">Nobody has a public profile yet. Turn yours on in Settings and be first.</div>';
    else body = '<ol>' + board.map(function (u, i) {
      return '<li' + (u.uid === meUid ? ' class="me-row"' : '') + '><a href="#@' + esc(u.handle) + '"><span class="rk">' + (i + 1) + '</span>' + ava(u.photo, u.name, 'av') + '<span class="nm"><b>' + esc(u.name) + '</b><span>@' + esc(u.handle) + ' · L' + u.level + '</span></span><span class="st">' + fmt(u.lessons) + ' lessons · ' + (u.streak || 0) + 'd streak</span><span class="pt">' + fmt(u.points) + '</span></a></li>';
    }).join('') + '</ol>';
    return '<section id="leaderboard"><h2>Leaderboard <small>public profiles only, by points</small></h2><div class="card board">' + body + '</div></section>';
  }
  function settings() {
    var signedIn = A && A.user, p = (A && A.profile) || {};
    var acct = signedIn ? '<div class="card"><h3>Profile</h3><form class="f" id="pf">' +
      '<label>Display name<input type="text" name="name" maxlength="40" value="' + esc(p.name || '') + '"></label>' +
      '<label>Handle (your public link: me/#@handle)<input type="text" name="handle" maxlength="20" pattern="[a-z0-9_]{3,20}" value="' + esc(p.handle || '') + '"></label>' +
      '<label>Bio<textarea name="bio" maxlength="200" placeholder="What are you preparing for?">' + esc(p.bio || '') + '</textarea></label>' +
      '<label class="sw"><input type="checkbox" name="public"' + (p.public ? ' checked' : '') + '><span>Show my profile on the leaderboard and at a public link (name, avatar, points, course progress and badges; never your email)</span></label>' +
      '<p class="msg" id="pfMsg" role="status"></p><div class="row"><button class="btn primary" type="submit">Save profile</button>' + (p.public && p.handle ? '<a class="btn" href="#@' + esc(p.handle) + '">View public profile</a>' : '') + '</div></form>' +
      '<p class="fine">Signed in as ' + esc(A.user.email || A.user.displayName || 'you') + '. ' + (A.lastSync ? 'Progress synced ' + new Date(A.lastSync).toLocaleTimeString() + '.' : '') + (A.syncError ? ' Last sync problem: ' + esc(A.syncError) : '') + '</p></div>' : '';
    return '<section id="settings"><h2>Settings and data</h2><div class="settings">' + acct +
      '<div class="card"><h3>Your data</h3><p class="fine" style="margin-top:0">Every course saves progress in this browser' + (signedIn ? ' and syncs it to your account.' : '. Sign in to keep it across devices.') + '</p>' +
      '<div class="row" style="margin-top:12px"><button class="btn" type="button" id="exp">Export JSON</button><label class="btn" for="imp">Import JSON</label><input type="file" id="imp" accept="application/json" hidden>' +
      (signedIn ? '<button class="btn" type="button" id="sync">Sync now</button><button class="btn" type="button" id="out">Sign out</button>' : '') + '</div>' +
      '<div class="row" style="margin-top:12px">' + (signedIn ? '<button class="btn danger" type="button" id="del">Delete account</button>' : '<button class="btn danger" type="button" id="wipe">Reset progress on this device</button>') + '</div>' +
      '<p class="msg fine" id="dataMsg" role="status"></p>' + how() + '</div></div></section>';
  }

  function renderMine() {
    var s = P.summary(CAT, IDX), u = A && A.user, p = (A && A.profile) || {};
    var name = p.name || (u && (u.displayName || (u.email || '').split('@')[0])) || 'Your progress';
    var banner = '';
    if (A && A.configured && !u) banner = '<div class="banner"><span><b>You are studying as a guest.</b> Your progress below lives in this browser only. Sign in free to keep it on every device and join the leaderboard.</span><span class="row"><button class="btn primary" type="button" data-signin>Sign in</button><button class="btn" type="button" data-signup>Create account</button></span></div>';
    else if (A && !A.configured) banner = '<div class="banner"><span><b>Saved in this browser.</b> Accounts are not switched on for this copy of Study Hub yet, so progress stays on this device. Export it below to move it.</span></div>';
    else if (u && !p.public) banner = '<div class="banner"><span><b>Your profile is private.</b> Turn on "Show my profile" in Settings to appear on the leaderboard.</span><a class="btn" href="#settings">Settings</a></div>';
    root.innerHTML = hero(name, p.handle, p.photo || (u && u.photoURL), p.bio, s, u ? (p.public ? '<span class="tag p">public</span>' : '<span class="tag mute">private</span>') : '<span class="tag mute">guest</span>') +
      banner + tiles(s) + courses(s.courses, true) + made() + heat(s.activity) + badges(s.badges) + boardHtml(u && u.uid) + settings();
    var hw = root.querySelector('.heat-wrap'); if (hw) hw.scrollLeft = hw.scrollWidth;
    wire();
  }
  function renderPublic(h) {
    root.innerHTML = '<p class="me-loading">Loading @' + esc(h) + '…</p>';
    if (!A || !A.configured) { root.innerHTML = '<div class="banner">Public profiles need accounts, which are not switched on here. <a class="btn" href="#">Your stats</a></div>'; return; }
    A.publicProfile(h).then(function (u) {
      if (!u) { root.innerHTML = '<div class="banner"><span>No public profile called <b>@' + esc(h) + '</b>.</span><a class="btn" href="#">Back to your profile</a></div>'; return; }
      var C = {}; Object.keys(u.courses || {}).forEach(function (k) { C[k] = u.courses[k]; var c = CAT.courses.filter(function (x) { return x.slug === k; })[0]; if (c && !C[k].unit) C[k].unit = k === 'visual-lab' ? 'steps' : 'lessons'; });
      var all = P.summary(CAT, IDX, { keys: {}, activity: {} }).badges, have = {}; (u.badges || []).forEach(function (b) { have[b] = 1; });
      var s = { points: u.points, level: u.level, lessons: u.lessons, streak: u.streak, best: u.best, activeDays: u.activeDays, quizRight: 0 };
      root.innerHTML = '<p style="margin:0 0 14px"><a class="btn" href="#">← Your profile</a></p>' + hero(u.name, u.handle, u.photo, u.bio, s) +
        '<div class="tiles">' + [[fmt(u.points), 'points'], [fmt(u.lessons), 'lessons finished'], [(u.streak || 0) + ' days', 'current streak'], [u.best || 0, 'best streak'], [fmt(u.activeDays), 'days studied']].map(function (t) { return '<div class="card tile"><b>' + t[0] + '</b><span>' + t[1] + '</span></div>'; }).join('') + '</div>' +
        courses(C, false) + badges(all.map(function (b) { return { name: b.name, how: b.how, got: !!have[b.id] }; }));
    }, function () { root.innerHTML = '<div class="banner">That profile is private or could not be loaded. <a class="btn" href="#">Back</a></div>'; });
  }

  function wire() {
    var $ = function (id) { return document.getElementById(id); }, dm = $('dataMsg');
    var say = function (el, t, bad) { if (el) { el.textContent = t; el.classList.toggle('bad', !!bad); } };
    root.querySelectorAll('[data-signup]').forEach(function (b) { b.onclick = function () { A.open('up'); }; });
    $('exp').onclick = function () {
      var data = A && A.exportData ? A.exportData() : { exported: new Date().toISOString(), progress: P.snapshot() };
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })); a.download = 'study-hub-progress.json'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    };
    $('imp').onchange = function () {
      var f = this.files[0]; if (!f) return;
      f.text().then(function (t) {
        var d = JSON.parse(t), keys = (d.progress && d.progress.keys) || {}, n = 0;
        Object.keys(keys).forEach(function (k) { if (window.HubTrack.isTracked(k) && typeof keys[k] === 'string') { localStorage.setItem(k, keys[k]); n++; } });
        var act = (d.progress && d.progress.activity) || {}, cur = window.HubTrack.json('studyhub-activity', {}); Object.keys(act).forEach(function (k) { cur[k] = Math.max(cur[k] || 0, act[k]); }); window.HubTrack.set('studyhub-activity', JSON.stringify(cur));
        say(dm, 'Imported ' + n + ' saved items.'); renderMine();
      }).catch(function () { say(dm, 'That file is not a Study Hub export.', true); });
    };
    if ($('wipe')) $('wipe').onclick = function () { if (!confirm('Remove all Study Hub progress from this browser? This cannot be undone.')) return; window.HubTrack.keys().concat(['studyhub-activity', 'studyhub-sync-meta']).forEach(function (k) { window.HubTrack.remove(k); }); renderMine(); };
    if ($('out')) $('out').onclick = function () { this.disabled = true; A.signOut(); };
    if ($('sync')) $('sync').onclick = function () { var b = this; b.disabled = true; A.syncNow().then(function () { b.disabled = false; renderMine(); }); };
    if ($('del')) $('del').onclick = function () {
      var c = prompt('This deletes your account, profile and synced progress for good. Type DELETE to confirm.'); if (c !== 'DELETE') return;
      say(dm, 'Deleting…'); A.deleteAccount().catch(function (e) { say(dm, e && e.code === 'auth/requires-recent-login' ? 'For safety, sign out, sign in again, then delete.' : 'Could not delete: ' + (e && e.message), true); });
    };
    var pf = $('pf');
    if (pf) pf.onsubmit = function (e) {
      e.preventDefault(); var m = $('pfMsg'), btn = pf.querySelector('[type=submit]'); btn.disabled = true; say(m, 'Saving…');
      A.saveProfile({ name: pf.name.value, handle: pf.handle.value.trim().toLowerCase(), bio: pf.bio.value, public: pf.public.checked })
        .then(function () { btn.disabled = false; board = null; loadBoard(); renderMine(); say($('pfMsg'), 'Saved.'); }, function (er) { btn.disabled = false; say(m, er.message || 'Could not save.', true); });
    };
  }
  function loadBoard() {
    if (!A || !A.user || board) return;
    A.leaderboard(50).then(function (b) { board = b; boardErr = ''; route(); }, function (e) { boardErr = 'The leaderboard could not load (' + (e.code || e.message) + ').'; route(); });
  }
  function route() { var h = decodeURIComponent(location.hash.slice(1)); if (h.charAt(0) === '@') renderPublic(h.slice(1)); else renderMine(); }

  addEventListener('hashchange', function () { route(); var h = location.hash; if (h.charAt(1) === '@') scrollTo(0, 0); });
  addEventListener('hub:progress', function () { if (location.hash.charAt(1) !== '@') renderMine(); });
  route();
  (function wait() {
    if (!window.HubAccount) return setTimeout(wait, 50);
    window.HubAccount.onChange(function (acc) { A = acc; loadBoard(); loadMine(); route(); });
  })();
})();
