/* Study Hub: shared shell for course pages. Adds a top bar, search palette (Ctrl/Cmd+K),
   theme toggle, reading progress, back-to-top and a "keep going" footer. No dependencies. */
(function () {
  'use strict';
  var script = document.currentScript;
  var ROOT = new URL('../', script.src).href; // shared/family.js -> site root
  var HUB = script.hasAttribute('data-hub'); // the hub page has its own nav, so only the search palette is added
  var doc = document.documentElement;
  var LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  /* progress tracker: every course keeps its own localStorage key; this notices each write so the
     account layer can sync it and the profile can score it. Runs before any course script. */
  var T = window.HubTrack;
  if (!T) {
    var SP = Storage.prototype, rawSet = SP.setItem, rawRemove = SP.removeItem;
    var LEGACY = ['backend-sprint-v2', 'dotnet-zero-v1'], PREFIX = ['studyhub-', 'studio:'], SKIP = /^studyhub-(theme|sync|account|activity|draft)/;
    T = window.HubTrack = {
      prefixes: PREFIX, legacy: LEGACY,
      isTracked: function (k) { if (typeof k !== 'string' || SKIP.test(k)) return false; if (LEGACY.indexOf(k) >= 0) return true; for (var i = 0; i < PREFIX.length; i++) if (k.indexOf(PREFIX[i]) === 0) return true; return false; },
      track: function (k) { if (k.slice(-1) === '*') PREFIX.push(k.slice(0, -1)); else LEGACY.push(k); },
      set: function (k, v) { try { rawSet.call(localStorage, k, v); } catch (e) {} },
      remove: function (k) { try { rawRemove.call(localStorage, k); } catch (e) {} },
      json: function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
      day: function (t) { var d = t ? new Date(t) : new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); },
      keys: function () { var out = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (T.isTracked(k)) out.push(k); } } catch (e) {} return out.sort(); },
      touched: function (k) {
        var now = Date.now(), meta = T.json('studyhub-sync-meta', {}), act = T.json('studyhub-activity', {}), d = T.day(now);
        meta[k] = now; act[d] = (act[d] || 0) + 1;
        T.set('studyhub-sync-meta', JSON.stringify(meta)); T.set('studyhub-activity', JSON.stringify(act));
        try { window.dispatchEvent(new CustomEvent('hub:progress', { detail: { key: k } })); } catch (e) {}
      }
    };
    SP.setItem = function (k, v) { var old = this === localStorage && T.isTracked(k) ? this.getItem(k) : v; rawSet.call(this, k, v); if (this === localStorage && T.isTracked(k) && old !== String(v)) T.touched(k); };
    SP.removeItem = function (k) { var had = this === localStorage && T.isTracked(k) && this.getItem(k) != null; rawRemove.call(this, k); if (had) T.touched(k); };
  }

  /* theme: apply before first paint */
  var saved = LS.get('studyhub-theme');
  if (saved === 'light' || saved === 'dark') doc.setAttribute('data-theme', saved);

  function load(src, cb) {
    var s = document.createElement('script');
    s.src = ROOT + src; s.onload = function () { cb(); }; s.onerror = function () { cb(new Error('load failed ' + src)); };
    document.head.appendChild(s);
  }

  var here = location.pathname;
  function boot() {
    var CAT = window.HUB_CATALOG; if (!CAT) return;
    var cur = CAT.courses.filter(function (c) { return here.indexOf('/' + c.path.replace(/\/$/, '')) >= 0; })[0];
    if (cur) doc.style.setProperty('--fam-accent', cur.accent);

    /* top bar */
    var bar = document.createElement('div'); bar.className = 'fam-bar'; bar.setAttribute('role', 'banner');
    var logo = '<svg class="fam-logo" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l9 5v10l-9 5-9-5V7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="12" r="3" fill="' + (cur ? cur.accent : '#00d68f') + '"/></svg>';
    bar.innerHTML = '<a class="fam-home" href="' + ROOT + '" aria-label="Study Hub home">' + logo + '<span class="n">' + CAT.site.name + '</span></a>' +
      '<div class="fam-nav" role="navigation" aria-label="Courses">' + CAT.courses.map(function (c) {
        return '<a href="' + ROOT + c.path + '" style="--c:' + c.accent + '"' + (cur && cur.slug === c.slug ? ' aria-current="true"' : '') + '><span class="fam-dot"></span>' + c.title + '</a>';
      }).join('') + '<a href="' + ROOT + '#library">Library</a><a href="' + ROOT + 'create/">Create</a></div>' +
      '<button type="button" class="fam-btn" id="famSearch" aria-label="Search all lessons"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><span class="fam-lbl">Search</span><kbd>Ctrl K</kbd></button>' +
      '<span class="fam-acct" data-acct></span>' +
      '<button type="button" class="fam-btn icon" id="famTheme" aria-label="Toggle light and dark theme" title="Theme"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button>';
    if (!HUB) document.body.insertBefore(bar, document.body.firstChild);

    /* progress */
    var prog = document.createElement('div'); prog.className = 'fam-progress'; prog.setAttribute('aria-hidden', 'true'); if (!HUB) document.body.appendChild(prog);
    var top = document.createElement('button'); top.type = 'button'; top.className = 'fam-top'; top.setAttribute('aria-label', 'Back to top');
    top.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    top.onclick = function () { window.scrollTo({ top: 0 }); }; if (!HUB) document.body.appendChild(top);
    var tick = false;
    function onScroll() {
      if (tick) return; tick = true;
      requestAnimationFrame(function () {
        var h = doc.scrollHeight - innerHeight; var p = h > 0 ? Math.min(1, scrollY / h) : 0;
        prog.style.transform = 'scaleX(' + p + ')'; top.classList.toggle('on', scrollY > 700); tick = false;
      });
    }
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('hashchange', onScroll); onScroll();

    /* theme toggle: cycles dark / light, remembered */
    if (!HUB) document.getElementById('famTheme').onclick = function () {
      var now = doc.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      var next = now === 'dark' ? 'light' : 'dark'; doc.setAttribute('data-theme', next); LS.set('studyhub-theme', next);
    };

    /* "keep going" footer */
    var others = CAT.courses.filter(function (c) { return !cur || c.slug !== cur.slug; });
    var foot = document.createElement('footer'); foot.className = 'fam-foot';
    foot.innerHTML = '<div class="fam-foot-in"><div><h2>Keep going: the rest of the family</h2><p>Every course here shares one home, one search and one look. Your progress in every course adds up on one profile. Sign in to keep it across devices.</p></div>' +
      '<div class="fam-cards">' + others.map(function (c) {
        return '<a class="fam-card" style="--c:' + c.accent + '" href="' + ROOT + c.path + '"><em>' + c.kicker + '</em><b>' + c.title + '</b><span>' + c.blurb.split('. ')[0] + '.</span></a>';
      }).join('') + '<a class="fam-card" style="--c:#f5b942" href="' + ROOT + '#library"><em>Library</em><b>All links and references</b><span>Every article, doc and video cited across the courses, in one searchable list.</span></a></div>' +
      '<div class="fam-meta"><a href="' + ROOT + '">← Study Hub home</a>' + '<a href="' + ROOT + 'me/">Your profile and stats</a>' + '<a href="' + CAT.site.repo + '" rel="noopener">Source on GitHub</a></div></div>';
    if (!HUB) document.body.appendChild(foot);

    /* accounts, sync and the profile button (works signed out too) */
    load('shared/account.js', function () {});

    /* search palette */
    var pal = document.createElement('div'); pal.className = 'fam-pal'; pal.setAttribute('role', 'dialog'); pal.setAttribute('aria-modal', 'true'); pal.setAttribute('aria-label', 'Search lessons');
    pal.innerHTML = '<div class="fam-pal-box"><input id="famQ" type="search" autocomplete="off" spellcheck="false" placeholder="Search lessons, labs, glossary terms in every course" aria-label="Search"><ul id="famRes" role="listbox"></ul><div class="fam-pal-foot"><span>↑ ↓ to move</span><span>Enter to open</span><span>Esc to close</span></div></div>';
    document.body.appendChild(pal);
    var q = pal.querySelector('#famQ'), res = pal.querySelector('#famRes'), sel = 0, list = [], idx = null, loading = false;
    var color = {}; CAT.courses.forEach(function (c) { color[c.slug === 'backend-sprint' ? 'sprint' : c.slug] = c.accent; });
    var path = {}; CAT.courses.forEach(function (c) { path[c.slug === 'backend-sprint' ? 'sprint' : c.slug] = c.path; });
    function esc(s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); }
    function score(it, terms) {
      var t = it.t.toLowerCase(), g = (it.g || '').toLowerCase(), d = (it.d || '').toLowerCase(), x = (it.x || '').toLowerCase(), s = 0;
      for (var i = 0; i < terms.length; i++) {
        var w = terms[i], hit = 0;
        if (t.indexOf(w) === 0) hit = 12; else if (t.indexOf(w) > -1) hit = 8; else if (g.indexOf(w) > -1) hit = 4; else if (x.indexOf(w) > -1) hit = 3; else if (d.indexOf(w) > -1) hit = 2;
        if (!hit) return 0; s += hit;
      }
      return s + (it.k === 'lesson' ? 1 : 0);
    }
    function draw() {
      if (!idx) { res.innerHTML = '<li class="fam-pal-empty">Loading the index…</li>'; return; }
      var terms = q.value.toLowerCase().split(/\s+/).filter(Boolean);
      list = terms.length ? idx.items.map(function (it) { return [score(it, terms), it]; }).filter(function (p) { return p[0] > 0; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 40).map(function (p) { return p[1]; })
        : idx.items.filter(function (it) { return it.k === 'lesson'; }).slice(0, 12);
      sel = 0;
      if (!list.length) { res.innerHTML = '<li class="fam-pal-empty">Nothing matches "' + esc(q.value) + '". Try a shorter word like "cache", "async" or "EF Core".</li>'; return; }
      res.innerHTML = list.map(function (it, i) {
        return '<li role="option"><a href="' + ROOT + path[it.c] + it.h + '" data-i="' + i + '" aria-selected="' + (i === 0) + '"><span class="dotc" style="background:' + color[it.c] + '"></span><span><span class="t">' + esc(it.t) + '</span><span class="s">' + esc(it.g) + (it.d ? ' · ' + esc(it.d) : '') + '</span></span><span class="k">' + esc(it.k) + '</span></a></li>';
      }).join('');
    }
    function move(d) {
      var as = res.querySelectorAll('a'); if (!as.length) return;
      as[sel] && as[sel].setAttribute('aria-selected', 'false'); sel = (sel + d + as.length) % as.length;
      as[sel].setAttribute('aria-selected', 'true'); as[sel].scrollIntoView({ block: 'nearest' });
    }
    function open() {
      pal.classList.add('on'); q.value = ''; q.focus(); draw();
      if (!idx && window.HUB_INDEX) { idx = window.HUB_INDEX; draw(); }
      if (!idx && !loading) { loading = true; load('assets/search-index.js', function (err) { loading = false; if (!err && window.HUB_INDEX) { idx = window.HUB_INDEX; draw(); } else res.innerHTML = '<li class="fam-pal-empty">Could not load the search index.</li>'; }); }
    }
    function close() { pal.classList.remove('on'); }
    var fs = document.getElementById('famSearch'); if (fs) fs.onclick = open;
    pal.addEventListener('mousedown', function (e) { if (e.target === pal) close(); });
    res.addEventListener('click', function () { setTimeout(close, 0); });
    q.addEventListener('input', draw);
    q.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); } else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter') { var a = res.querySelectorAll('a')[sel]; if (a) { e.preventDefault(); a.click(); } }
    });
    addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.classList.contains('on') ? close() : open(); }
      else if (e.key === 'Escape' && pal.classList.contains('on')) close();
    });
    /* Backend Sprint pages with a matching animated lesson get a "watch it animated" chip */
    if (!HUB && cur && cur.slug === 'backend-sprint' && CAT.visualLinks) {
      var vc = CAT.courses.filter(function (c) { return c.slug === 'visual-lab'; })[0];
      if (vc) {
        var chip = document.createElement('a'); chip.className = 'fam-vl'; chip.hidden = true; document.body.appendChild(chip);
        var upd = function () {
          var id = CAT.visualLinks[location.hash.slice(1)];
          if (!id) { chip.hidden = true; return; }
          chip.href = ROOT + vc.path + '#/' + id; chip.innerHTML = '<span aria-hidden="true">▶</span> Watch it animated in Visual Lab'; chip.hidden = false;
        };
        addEventListener('hashchange', upd); upd();
        new MutationObserver(upd).observe(document.body, { childList: true });
      }
    }
    window.StudyHub = { open: open, root: ROOT };
  }

  function start() { if (window.HUB_CATALOG) boot(); else load('assets/catalog.js', function (err) { if (!err) boot(); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
