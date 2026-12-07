/* Study Hub course builder. Anyone can draft (kept in this browser); signing in saves the course to the
   account (Firestore courses/{id}) and lets it be shared. Routes: #  (your courses)  #new  #<courseId>. */
(function () {
  'use strict';
  var U = window.UserCourse, app = document.getElementById('app'), esc = U.esc, A = null;
  var S = { c: null, sel: 'course', dirty: false, saving: false, msg: '', list: null, listErr: '' };
  var DRAFT = function () { return 'studyhub-draft-course-' + (S.c && S.c.id ? S.c.id : 'new'); };
  function store(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function read(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function ago(t) { if (!t) return ''; var s = Math.round((Date.now() - t) / 1000); return s < 60 ? 'just now' : s < 3600 ? Math.round(s / 60) + ' min ago' : s < 86400 ? Math.round(s / 3600) + ' h ago' : new Date(t).toLocaleDateString(); }
  var VIS = [['private', 'Private', 'Only you can see it. Good for your own study plan.'], ['link', 'Anyone with the link', 'Not listed anywhere; share the link with friends or a class.'], ['public', 'Public', 'Listed under Community courses on the Study Hub home page.']];

  /* ---------- your courses ---------- */
  function renderList() {
    document.title = 'Your courses · Study Hub';
    var drafts = read('studyhub-draft-course-new');
    var signedIn = A && A.user, list = S.list;
    app.innerHTML = '<section class="cr-hero"><p class="kick">Course builder</p><h1>Turn your notes into a course.</h1>' +
      '<p class="lede">Paste your notes or build lesson by lesson: notes, key points, a video, links to your study material and quiz questions. Then study it here and Study Hub tracks your progress, points and streak, just like every other course.</p>' +
      '<div class="row"><a class="btn primary" href="#new">Start a new course</a><button class="btn" type="button" data-import-new>Start from my notes</button></div></section>' +
      (!A || !A.configured ? '<div class="banner"><span><b>Accounts are not switched on here.</b> You can still draft a course; it stays in this browser.</span></div>' :
        !signedIn ? '<div class="banner"><span><b>Sign in to save and share courses.</b> You can start drafting now; your draft is kept in this browser until you sign in.</span><button class="btn primary" type="button" data-signin>Sign in</button></div>' : '') +
      '<section><h2>Your courses</h2><div class="cr-list">' +
      (drafts && drafts.title !== undefined ? '<a class="card cr-item" href="#new" style="--c:' + esc(drafts.accent || '#64748b') + '"><span class="tag mute">Draft in this browser</span><b>' + esc(drafts.title || 'Untitled course') + '</b><span>' + (drafts.lessons || []).length + ' lessons · not saved to your account yet</span></a>' : '') +
      (!signedIn ? '' : list == null ? '<p class="fine">Loading…</p>' : S.listErr ? '<p class="fine">' + esc(S.listErr) + '</p>' : !list.length && !drafts ? '<p class="fine">No courses yet. Start one above.</p>' :
        list.map(function (c) {
          return '<div class="card cr-item" style="--c:' + esc(c.accent) + '"><span class="tag mute">' + esc({ private: 'Private', link: 'Shared by link', public: 'Public' }[c.visibility]) + '</span><b>' + esc(c.title) + '</b><span>' + c.lessonCount + ' lessons · edited ' + ago(c.updated) + '</span>' +
            '<div class="row"><a class="btn primary" href="../u/?c=' + esc(c.id) + '">Study</a><a class="btn" href="#' + esc(c.id) + '">Edit</a></div></div>';
        }).join('')) + '</div></section>';
  }

  /* ---------- editor ---------- */
  function lessonsOf(mid) { return S.c.lessons.filter(function (l) { return l.module === mid; }); }
  function selLesson() { return S.c.lessons.filter(function (l) { return 'l:' + l.id === S.sel; })[0]; }
  function selModule() { return S.c.modules.filter(function (m) { return 'm:' + m.id === S.sel; })[0]; }
  function status() {
    var signedIn = A && A.user;
    return S.saving ? 'Saving…' : S.msg ? S.msg : S.dirty ? (signedIn ? 'Unsaved changes' : 'Draft kept in this browser') : S.c.updated ? 'Saved ' + ago(S.c.updated) : 'Not saved yet';
  }
  function renderEditor() {
    var c = S.c;
    document.title = (c.title || 'New course') + ' · Course builder';
    app.innerHTML = '<div class="cr-top"><a class="crumb" href="#">← Your courses</a><input class="cr-title" id="ctitle" maxlength="80" placeholder="Name your course, e.g. Class 10 Biology" value="' + esc(c.title) + '" aria-label="Course title">' +
      '<div class="cr-actions"><span class="cr-status" id="status" role="status">' + esc(status()) + '</span><button class="btn" type="button" data-import>Import notes</button>' +
      (c.id ? '<a class="btn" href="../u/?c=' + esc(c.id) + '" target="_blank" rel="noopener">Open course</a>' : '') + '<button class="btn primary" type="button" data-save>' + (A && A.user ? 'Save' : 'Sign in to save') + '</button></div></div>' +
      '<div class="cr-body"><nav class="card cr-outline" aria-label="Course outline">' + outline() + '</nav><section class="card cr-pane" id="pane">' + pane() + '</section></div>';
    bindPane();
  }
  function outline() {
    var c = S.c;
    return '<button type="button" class="ol-item ol-course' + (S.sel === 'course' ? ' on' : '') + '" data-sel="course"><span class="dot" style="background:' + esc(c.accent) + '"></span>Course details and sharing</button>' +
      c.modules.map(function (m, mi) {
        var ls = lessonsOf(m.id);
        return '<div class="ol-mod"><div class="ol-mrow"><button type="button" class="ol-item ol-mtitle' + (S.sel === 'm:' + m.id ? ' on' : '') + '" data-sel="m:' + esc(m.id) + '">' + String(mi + 1).padStart(2, '0') + ' · ' + esc(m.title) + '</button>' +
          '<span class="ol-tools"><button type="button" class="ic" data-mmove="' + esc(m.id) + '" data-dir="-1" aria-label="Move section up"' + (mi ? '' : ' disabled') + '>↑</button><button type="button" class="ic" data-mmove="' + esc(m.id) + '" data-dir="1" aria-label="Move section down"' + (mi < c.modules.length - 1 ? '' : ' disabled') + '>↓</button></span></div>' +
          ls.map(function (l, li) {
            var ok = l.notes || l.points.length || l.video || l.res.length || l.quiz.length;
            return '<div class="ol-lrow"><button type="button" class="ol-item ol-lesson' + (S.sel === 'l:' + l.id ? ' on' : '') + '" data-sel="l:' + esc(l.id) + '"><span class="ol-n">' + (li + 1) + '</span><span class="ol-t">' + esc(l.title || 'Untitled lesson') + '</span>' + (ok ? '' : '<span class="ol-empty" title="No content yet">empty</span>') + '</button>' +
              '<span class="ol-tools"><button type="button" class="ic" data-lmove="' + esc(l.id) + '" data-dir="-1" aria-label="Move lesson up"' + (li ? '' : ' disabled') + '>↑</button><button type="button" class="ic" data-lmove="' + esc(l.id) + '" data-dir="1" aria-label="Move lesson down"' + (li < ls.length - 1 ? '' : ' disabled') + '>↓</button></span></div>';
          }).join('') + '<button type="button" class="ol-add" data-addl="' + esc(m.id) + '">+ Lesson</button></div>';
      }).join('') + '<button type="button" class="ol-add ol-addm" data-addm>+ Section</button>' +
      '<p class="fine ol-count">' + c.lessons.length + ' lesson' + (c.lessons.length === 1 ? '' : 's') + ' in ' + c.modules.length + ' section' + (c.modules.length === 1 ? '' : 's') + '</p>';
  }
  function field(label, name, val, opts) {
    opts = opts || {};
    var input = opts.area ? '<textarea data-f="' + name + '" rows="' + (opts.rows || 3) + '" maxlength="' + (opts.max || 600) + '" placeholder="' + esc(opts.ph || '') + '">' + esc(val || '') + '</textarea>'
      : '<input type="' + (opts.type || 'text') + '" data-f="' + name + '" maxlength="' + (opts.max || 200) + '" value="' + esc(val == null ? '' : val) + '" placeholder="' + esc(opts.ph || '') + '"' + (opts.type === 'number' ? ' min="1" max="600"' : '') + '>';
    return '<label class="fl"><span>' + label + (opts.hint ? ' <em>' + opts.hint + '</em>' : '') + '</span>' + input + '</label>';
  }
  function pane() {
    var c = S.c, l = selLesson(), m = selModule();
    if (l) {
      return '<p class="kick">Lesson</p>' + field('Lesson title', 'title', l.title, { max: 80, ph: 'e.g. Photosynthesis' }) +
        field('What is this lesson about?', 'why', l.why, { max: 600, ph: 'One or two sentences shown on the lesson card.' }) +
        '<div class="two">' + field('Minutes', 'minutes', l.minutes, { type: 'number' }) + field('Level or tag', 'level', l.level, { max: 30, ph: 'e.g. Chapter 3, Beginner' }) + '</div>' +
        field('Notes', 'notes', l.notes, { area: 1, rows: 12, max: 20000, hint: 'blank line = new paragraph · - for bullets · **bold** · # heading · paste links as they are', ph: 'Write or paste your notes for this lesson.' }) +
        field('Key points', 'points', (l.points || []).join('\n'), { area: 1, rows: 4, max: 6000, hint: 'one per line', ph: 'The few things to remember from this lesson.' }) +
        field('Remember this', 'remember', l.remember, { max: 600, ph: 'One sentence that sums it up.' }) +
        field('Video', 'video', l.video, { max: 200, hint: 'YouTube link, plays inside the lesson', ph: 'https://www.youtube.com/watch?v=…' }) +
        (l.video && !U.youtubeId(l.video) ? '<p class="warn">That does not look like a YouTube link, so it will not be shown. Put other videos under Study material.</p>' : '') +
        '<div class="sub"><h3>Study material <em>links to PDFs, Google Drive, articles, slides</em></h3>' + l.res.map(function (r, i) {
          return '<div class="resrow"><input type="text" data-res="' + i + '" data-k="t" maxlength="120" placeholder="Title, e.g. Chapter 3 PDF" value="' + esc(r.t) + '"><input type="url" data-res="' + i + '" data-k="u" maxlength="600" placeholder="https://…" value="' + esc(r.u) + '"><button type="button" class="ic" data-delres="' + i + '" aria-label="Remove link">×</button></div>' + (r.u && !U.safeUrl(r.u) ? '<p class="warn">Links must start with https:// or http://</p>' : '');
        }).join('') + '<button type="button" class="btn small" data-addres>+ Add a link</button></div>' +
        '<div class="sub"><h3>Quiz <em>tick the right answer</em></h3>' + l.quiz.map(function (q, qi) {
          return '<div class="qz"><div class="qz-h"><b>Question ' + (qi + 1) + '</b><button type="button" class="ic" data-delq="' + qi + '" aria-label="Delete question">×</button></div>' +
            '<input type="text" data-q="' + qi + '" data-k="q" maxlength="400" placeholder="Your question" value="' + esc(q.q) + '">' +
            q.o.map(function (o, oi) {
              return '<div class="opt"><input type="radio" name="qa' + qi + '" data-qa="' + qi + '" value="' + oi + '"' + (q.a === oi ? ' checked' : '') + ' aria-label="Right answer"><input type="text" data-qo="' + qi + '" data-oi="' + oi + '" maxlength="200" placeholder="Answer ' + (oi + 1) + '" value="' + esc(o) + '">' + (q.o.length > 2 ? '<button type="button" class="ic" data-delo="' + qi + '" data-oi="' + oi + '" aria-label="Remove answer">×</button>' : '') + '</div>';
            }).join('') + (q.o.length < 6 ? '<button type="button" class="btn small" data-addo="' + qi + '">+ Answer</button>' : '') +
            '<input type="text" data-q="' + qi + '" data-k="e" maxlength="400" placeholder="Why is that the answer? (shown after answering)" value="' + esc(q.e) + '"></div>';
        }).join('') + '<button type="button" class="btn small" data-addq>+ Add a question</button></div>' +
        field('Practice task', 'practice', l.practice, { area: 1, rows: 3, max: 2000, ph: 'Optional: something to do after the lesson.' }) +
        '<div class="sub row"><label class="fl inline"><span>Section</span><select data-f="module">' + c.modules.map(function (x) { return '<option value="' + esc(x.id) + '"' + (x.id === l.module ? ' selected' : '') + '>' + esc(x.title) + '</option>'; }).join('') + '</select></label>' +
        '<button type="button" class="btn danger" data-dell>Delete lesson</button></div>';
    }
    if (m) {
      return '<p class="kick">Section</p>' + field('Section name', 'mtitle', m.title, { max: 80, ph: 'e.g. Unit 1: Cells' }) +
        '<p class="fine">' + lessonsOf(m.id).length + ' lessons in this section.</p><div class="row"><button type="button" class="btn" data-addl="' + esc(m.id) + '">+ Add a lesson here</button>' +
        (c.modules.length > 1 ? '<button type="button" class="btn danger" data-delm>Delete section</button>' : '') + '</div>' + (c.modules.length > 1 ? '<p class="fine">Deleting a section moves its lessons to the first remaining section.</p>' : '');
    }
    return '<p class="kick">Course details</p>' + field('Subject or tagline', 'kicker', c.kicker, { max: 60, ph: 'e.g. CBSE Class 10 · Science' }) +
      field('About this course', 'intro', c.intro, { area: 1, rows: 4, max: 1200, ph: 'Who it is for and what you will learn.' }) +
      '<div class="fl"><span>Colour</span><div class="swatches">' + U.ACCENTS.map(function (a) { return '<button type="button" class="sw' + (a === c.accent ? ' on' : '') + '" data-accent="' + a + '" style="background:' + a + '" aria-label="Colour ' + a + '"></button>'; }).join('') + '</div></div>' +
      '<div class="fl"><span>Who can see it</span><div class="vis">' + VIS.map(function (v) { return '<label class="vis-o' + (c.visibility === v[0] ? ' on' : '') + '"><input type="radio" name="vis" value="' + v[0] + '"' + (c.visibility === v[0] ? ' checked' : '') + '><b>' + v[1] + '</b><span>' + v[2] + '</span></label>'; }).join('') + '</div></div>' +
      (c.visibility === 'public' ? '<p class="fine">Public courses show your display name. Please only share material you have the right to share.</p>' : '') +
      '<div class="sub row"><button type="button" class="btn" data-export>Download a backup (JSON)</button><label class="btn" for="jsonIn">Load a backup</label><input type="file" id="jsonIn" accept="application/json,.json" hidden>' +
      (c.id ? '<button type="button" class="btn danger" data-delc>Delete course</button>' : '<button type="button" class="btn danger" data-discard>Discard draft</button>') + '</div>';
  }
  function setStatus() { var s = document.getElementById('status'); if (s) s.textContent = status(); }
  function changed(redrawOutline) {
    S.dirty = true; S.msg = ''; store(DRAFT(), S.c); setStatus();
    if (redrawOutline) { var o = document.querySelector('.cr-outline'); if (o) o.innerHTML = outline(); }
  }
  function bindPane() {
    var p = document.getElementById('pane');
    document.getElementById('ctitle').oninput = function () { S.c.title = this.value; changed(); };
    p.oninput = function (e) {
      var t = e.target, l = selLesson(), m = selModule(), f = t.dataset.f;
      if (f && l) {
        if (f === 'points') l.points = t.value.split('\n'); else if (f === 'minutes') l.minutes = +t.value || 10; else if (f !== 'module') l[f] = t.value;
        return changed(f === 'title' || f === 'notes');
      }
      if (f === 'mtitle' && m) { m.title = t.value; return changed(true); }
      if (f && S.sel === 'course') { S.c[f] = t.value; return changed(); }
      if (t.dataset.res != null) { l.res[+t.dataset.res][t.dataset.k] = t.value; return changed(); }
      if (t.dataset.q != null) { l.quiz[+t.dataset.q][t.dataset.k] = t.value; return changed(); }
      if (t.dataset.qo != null) { l.quiz[+t.dataset.qo].o[+t.dataset.oi] = t.value; return changed(); }
    };
    p.onchange = function (e) {
      var t = e.target, l = selLesson();
      if (t.dataset.f === 'module' && l) { l.module = t.value; changed(true); return; }
      if (t.dataset.qa != null) { l.quiz[+t.dataset.qa].a = +t.value; return changed(); }
      if (t.name === 'vis') { S.c.visibility = t.value; changed(); redrawPane(); return; }
      if (t.dataset.f === 'video') redrawPane();
      if (t.dataset.res != null && t.dataset.k === 'u') redrawPane();
      if (t.id === 'jsonIn' && t.files[0]) t.files[0].text().then(function (txt) {
        try { var d = JSON.parse(txt); if (!d || !Array.isArray(d.lessons)) throw 0; var keep = { id: S.c.id, created: S.c.created }; S.c = U.clean(d); S.c.id = keep.id; S.c.created = keep.created; S.sel = 'course'; changed(); renderEditor(); }
        catch (x) { alert('That file is not a Study Hub course backup.'); }
      });
    };
  }
  function redrawPane() { var p = document.getElementById('pane'); if (p) { p.innerHTML = pane(); } }
  function select(sel) { S.sel = sel; renderEditor(); var p = document.getElementById('pane'); if (p && innerWidth < 900) p.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  function move(arr, item, dir, sameGroup) {
    var i = arr.indexOf(item), j = i;
    do { j += dir; } while (j >= 0 && j < arr.length && sameGroup && !sameGroup(arr[j]));
    if (j < 0 || j >= arr.length) return; arr.splice(i, 1); arr.splice(j, 0, item);
  }

  app.addEventListener('click', function (e) {
    var t = e.target.closest('button, [data-sel]'); if (!t) return;
    var c = S.c, l = c && selLesson(), d = t.dataset;
    if (d.importNew != null) { location.hash = 'new'; setTimeout(function () { openImport(true); }, 60); return; }
    if (!c) return;
    if (d.sel) return select(d.sel);
    if (d.addm != null) { var m = { id: U.uid('m'), title: 'New section' }; c.modules.push(m); changed(); return select('m:' + m.id); }
    if (d.addl) { var nl = U.blankLesson(d.addl, 'New lesson'); var last = lessonsOf(d.addl).pop(); c.lessons.splice(last ? c.lessons.indexOf(last) + 1 : c.lessons.length, 0, nl); changed(); return select('l:' + nl.id); }
    if (d.lmove) { var ll = c.lessons.filter(function (x) { return x.id === d.lmove; })[0]; move(c.lessons, ll, +d.dir, function (x) { return x.module === ll.module; }); changed(); return renderEditor(); }
    if (d.mmove) { move(c.modules, c.modules.filter(function (x) { return x.id === d.mmove; })[0], +d.dir); changed(); return renderEditor(); }
    if (d.accent) { c.accent = d.accent; changed(); return renderEditor(); }
    if (d.addres != null) { l.res.push({ t: '', u: '' }); changed(); return redrawPane(); }
    if (d.delres != null) { l.res.splice(+d.delres, 1); changed(); return redrawPane(); }
    if (d.addq != null) { l.quiz.push({ q: '', o: ['', ''], a: 0, e: '' }); changed(); return redrawPane(); }
    if (d.delq != null) { l.quiz.splice(+d.delq, 1); changed(); return redrawPane(); }
    if (d.addo != null) { l.quiz[+d.addo].o.push(''); changed(); return redrawPane(); }
    if (d.delo != null) { var q = l.quiz[+d.delo]; q.o.splice(+d.oi, 1); if (q.a >= q.o.length) q.a = 0; changed(); return redrawPane(); }
    if (d.dell != null) { if (!confirm('Delete the lesson "' + (l.title || 'Untitled') + '"?')) return; c.lessons.splice(c.lessons.indexOf(l), 1); changed(); return select('course'); }
    if (d.delm != null) { var mm = selModule(); if (!confirm('Delete the section "' + mm.title + '"? Its lessons move to another section.')) return; c.modules.splice(c.modules.indexOf(mm), 1); c.lessons.forEach(function (x) { if (x.module === mm.id) x.module = c.modules[0].id; }); changed(); return select('course'); }
    if (d.save != null) return save();
    if (d.import != null) return openImport(false);
    if (d.export != null) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(U.clean(c), null, 2)], { type: 'application/json' })); a.download = (c.title || 'course').replace(/[^\w-]+/g, '-').toLowerCase() + '.json'; a.click(); return; }
    if (d.discard != null) { if (!confirm('Throw away this draft?')) return; store(DRAFT(), null); location.hash = ''; return; }
    if (d.delc != null) {
      if (prompt('This deletes the course for everyone. Your progress in it stays on your profile. Type DELETE to confirm.') !== 'DELETE') return;
      A.deleteCourse(c.id).then(function () { store(DRAFT(), null); S.list = null; location.hash = ''; }, function (er) { S.msg = 'Could not delete: ' + (er.message || er.code); setStatus(); });
    }
  });
  addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 's' && S.c) { e.preventDefault(); save(); } });
  addEventListener('beforeunload', function (e) { if (S.c && S.dirty && A && A.user) { e.preventDefault(); e.returnValue = ''; } });

  function save() {
    if (!A || !A.configured) { S.msg = 'Accounts are off here: your draft stays in this browser.'; return setStatus(); }
    if (!A.user) { S.msg = 'Sign in, then press Save. Your draft is kept.'; setStatus(); return A.open(); }
    var clean = U.clean(S.c);
    if (!clean.title || clean.title === 'My course' && !S.c.title) { S.msg = 'Give your course a name first.'; setStatus(); return document.getElementById('ctitle').focus(); }
    var size = JSON.stringify(clean).length;
    if (size > 900000) { S.msg = 'This course is too big to save (' + Math.round(size / 1024) + ' KB of 900 KB). Split it into two courses.'; return setStatus(); }
    S.saving = true; setStatus();
    var wasNew = !S.c.id, oldDraft = DRAFT();
    A.saveCourse(clean).then(function (saved) {
      S.saving = false; S.dirty = false; S.msg = '';
      store(oldDraft, null);
      S.c = Object.assign(clean, { id: saved.id, created: saved.created, updated: saved.updated });
      S.list = null;
      if (wasNew) { history.replaceState(null, '', '#' + saved.id); }
      renderEditor(); S.msg = 'Saved'; setStatus();
    }, function (er) { S.saving = false; S.msg = 'Could not save: ' + (er.code === 'permission-denied' ? 'not allowed (are you the owner?)' : er.message || er.code); setStatus(); });
  }

  /* ---------- import notes ---------- */
  var EXAMPLE = '# Unit 1: Cells\n## The cell\nCells are the smallest unit of life.\n- Plant cells have a cell wall\n- Animal cells do not\nKey: The nucleus holds the DNA\nVideo: https://www.youtube.com/watch?v=URUJD5NEXC8\nLink: Chapter 1 notes | https://example.com/chapter1.pdf\nRemember: All living things are made of cells.\nQ: Which part holds the DNA?\n- Ribosome\n- Nucleus *\n- Cell wall\nWhy: The nucleus stores the genetic material.\n\n## Cell division\nWrite your notes here.\n\n# Unit 2: Genetics\n## DNA\nWrite your notes here.';
  function openImport(fresh) {
    var dlg = document.createElement('div'); dlg.className = 'cr-modal'; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-labelledby', 'impH');
    dlg.innerHTML = '<div class="card cr-modal-box"><h2 id="impH">Import your notes</h2><p class="fine">Paste notes or open a .txt / .md file. Use <b># Section</b> and <b>## Lesson</b> to split them up; everything under a lesson becomes its notes. Optional lines: <code>Key:</code> <code>Video:</code> <code>Link: title | url</code> <code>Remember:</code> <code>Summary:</code>, and quizzes as <code>Q:</code> with <code>- answers</code> (put <code>*</code> after the right one) and <code>Why:</code>.</p>' +
      '<textarea id="impT" rows="14" placeholder="Paste your notes here"></textarea>' +
      '<div class="row"><label class="btn" for="impF">Open a file</label><input id="impF" type="file" accept=".txt,.md,.markdown,text/plain,text/markdown" hidden><button class="btn" type="button" data-ex>Show an example</button></div>' +
      (fresh || !S.c ? '' : '<label class="sw-l"><input type="radio" name="impMode" value="add" checked> Add to this course</label><label class="sw-l"><input type="radio" name="impMode" value="replace"> Replace all lessons</label>') +
      '<p class="fine" id="impPrev"></p><div class="row"><button class="btn primary" type="button" data-go>Import</button><button class="btn" type="button" data-x>Cancel</button></div></div>';
    document.body.appendChild(dlg);
    var ta = dlg.querySelector('#impT'), prev = dlg.querySelector('#impPrev');
    var preview = function () { var r = U.fromNotes(ta.value); prev.textContent = ta.value.trim() ? 'This makes ' + r.modules.length + ' section' + (r.modules.length === 1 ? '' : 's') + ' and ' + r.lessons.length + ' lesson' + (r.lessons.length === 1 ? '' : 's') + (r.lessons.reduce(function (n, l) { return n + l.quiz.length; }, 0) ? ', with ' + r.lessons.reduce(function (n, l) { return n + l.quiz.length; }, 0) + ' quiz questions' : '') + '.' : ''; };
    ta.oninput = preview; ta.focus();
    dlg.querySelector('#impF').onchange = function () { var f = this.files[0]; if (f) f.text().then(function (t) { ta.value = t; preview(); }); };
    var close = function () { dlg.remove(); };
    dlg.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    dlg.onclick = function (e) {
      if (e.target === dlg || e.target.closest('[data-x]')) return close();
      if (e.target.closest('[data-ex]')) { ta.value = EXAMPLE; preview(); return; }
      if (!e.target.closest('[data-go]') || !ta.value.trim()) return;
      var mode = (dlg.querySelector('[name=impMode]:checked') || {}).value;
      if (fresh || !S.c) { S.c = U.fromNotes(ta.value); }
      else if (mode === 'replace') { var keep = { id: S.c.id, created: S.c.created, title: S.c.title, kicker: S.c.kicker, intro: S.c.intro, accent: S.c.accent, visibility: S.c.visibility }; S.c = Object.assign(U.fromNotes(ta.value), keep); if (!keep.title) S.c.title = U.fromNotes(ta.value).title; }
      else { var add = U.fromNotes(ta.value); S.c.modules = S.c.modules.concat(add.modules); S.c.lessons = S.c.lessons.concat(add.lessons); if (!S.c.title) S.c.title = add.title; }
      close(); S.sel = S.c.lessons[0] ? 'l:' + S.c.lessons[0].id : 'course'; changed(); renderEditor();
    };
  }

  /* ---------- routing ---------- */
  function route() {
    var h = decodeURIComponent(location.hash.slice(1));
    if (!h) { S.c = null; renderList(); if (A && A.user && S.list == null) A.myCourses().then(function (l) { S.list = l; S.listErr = ''; if (!location.hash.slice(1)) renderList(); }, function (e) { S.list = []; S.listErr = 'Could not load your courses (' + (e.code || e.message) + ').'; renderList(); }); return; }
    if (h === 'new') { var d = read('studyhub-draft-course-new'); S.c = d && Array.isArray(d.lessons) ? d : U.blank(); S.dirty = !!d; S.sel = 'course'; S.msg = ''; return renderEditor(); }
    if (S.c && S.c.id === h) return renderEditor();
    app.innerHTML = '<p class="me-loading">Opening your course…</p>';
    if (!A || !A.user) { app.innerHTML = '<div class="banner"><span>Sign in to edit this course.</span><button class="btn primary" type="button" data-signin>Sign in</button></div>'; return; }
    A.getCourse(h).then(function (c) {
      if (!c) { app.innerHTML = '<div class="banner"><span>That course does not exist any more.</span><a class="btn" href="#">Your courses</a></div>'; return; }
      if (c.owner !== A.user.uid) { app.innerHTML = '<div class="banner"><span>Only the author can edit this course.</span><a class="btn" href="../u/?c=' + esc(c.id) + '">Open it</a></div>'; return; }
      var draft = read('studyhub-draft-course-' + c.id);
      S.c = U.clean(c); S.c.id = c.id; S.c.created = c.created; S.c.updated = c.updated; S.dirty = false; S.sel = 'course'; S.msg = '';
      if (draft && draft.lessons && confirm('You have unsaved changes to this course from earlier in this browser. Restore them?')) { S.c = Object.assign(draft, { id: c.id, created: c.created, updated: c.updated }); S.dirty = true; }
      renderEditor();
    }, function (e) { app.innerHTML = '<div class="banner"><span>Could not open the course (' + esc(e.code || e.message) + ').</span><a class="btn" href="#">Your courses</a></div>'; });
  }
  addEventListener('hashchange', function () {
    if (S.c && S.dirty && A && A.user && S.c.id !== location.hash.slice(1) && !confirm('You have unsaved changes (a draft is kept in this browser). Leave the editor?')) { history.replaceState(null, '', '#' + (S.c.id || 'new')); return; }
    route();
  });
  (function wait(n) {
    if (!window.HubAccount) return n > 300 ? route() : setTimeout(function () { wait(n + 1); }, 30);
    var lastUid;
    window.HubAccount.onChange(function (acc) {
      var first = !A, uid = acc.user ? acc.user.uid : null; A = acc;
      if (!first && uid === lastUid) return; // same person: keep the editor (and the cursor) as it is
      lastUid = uid;
      if (first || !S.c) { S.list = null; route(); } else renderEditor();
    });
  })(0);
})();
