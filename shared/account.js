/* Study Hub accounts: sign in (Google, GitHub, email), sync progress across devices, publish profile stats.
   Loaded by shared/family.js on every page. Without a Firebase config (shared/account-config.js) it runs in
   local mode: the profile page still shows your stats from this browser.

   window.HubAccount = { configured, user, profile, onChange(fn), open(), signOut(), saveProfile(p),
                         leaderboard(), publicProfile(uid), syncNow(), deleteAccount() } */
(function () {
  'use strict';
  if (window.HubAccount) return;
  var script = document.currentScript, ROOT = new URL('../', script.src).href, T = window.HubTrack;
  var listeners = [], A = window.HubAccount = { configured: false, ready: false, user: null, profile: null, summary: null, onChange: function (f) { listeners.push(f); if (A.ready) f(A); } };
  function emit() { A.ready = true; render(); listeners.forEach(function (f) { try { f(A); } catch (e) { console.error(e); } }); }
  function load(src, cb) { var s = document.createElement('script'); s.src = ROOT + src; s.onload = function () { cb(); }; s.onerror = function () { cb(new Error(src)); }; document.head.appendChild(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
  function need(globalName, src) { return new Promise(function (ok, no) { if (window[globalName]) return ok(); load(src, function (e) { if (e || !window[globalName]) no(e || new Error(src)); else ok(); }); }); }
  function catalogAndIndex() { return Promise.all([need('HUB_CATALOG', 'assets/catalog.js'), need('HUB_INDEX', 'assets/search-index.js'), need('HubProgress', 'shared/progress.js')]); }
  A.stats = function () { return catalogAndIndex().then(function () { return (A.summary = window.HubProgress.summary(window.HUB_CATALOG, window.HUB_INDEX)); }); };

  /* ---------- the button in the top bar ---------- */
  function initials(n) { return String(n || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }
  function avatar(u, size) {
    var name = (A.profile && A.profile.name) || (u && (u.displayName || u.email || u.phoneNumber)) || '';
    var photo = (A.profile && A.profile.photo) || (u && u.photoURL);
    return photo ? '<img class="fam-ava" src="' + esc(photo) + '" alt="" width="' + size + '" height="' + size + '" referrerpolicy="no-referrer">' : '<span class="fam-ava" aria-hidden="true">' + esc(initials(name)) + '</span>';
  }
  function render() {
    var slots = document.querySelectorAll('[data-acct]'); if (!slots.length) return;
    var html;
    if (A.user) html = '<a class="fam-btn fam-me" href="' + ROOT + 'me/" title="Your profile and stats">' + avatar(A.user, 22) + '<span class="fam-lbl">' + (A.summary ? A.summary.points + ' pts' : 'Profile') + '</span></a>';
    else if (A.configured) html = '<button type="button" class="fam-btn fam-signin" data-signin><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg><span class="fam-lbl">Sign in</span></button>';
    else html = '<a class="fam-btn icon" href="' + ROOT + 'me/" title="Your stats" aria-label="Your stats"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg></a>';
    Array.prototype.forEach.call(slots, function (s) { s.innerHTML = html; });
  }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-signin]'); if (b) { e.preventDefault(); A.open(); } });

  /* ---------- sign-in dialog ---------- */
  var dlg;
  var ERR = {
    'auth/invalid-credential': 'That email and password do not match.', 'auth/wrong-password': 'That email and password do not match.', 'auth/user-not-found': 'No account with that email yet. Create one instead.',
    'auth/email-already-in-use': 'An account with that email exists. Sign in instead (or use the provider you used before).', 'auth/weak-password': 'Use at least 6 characters.',
    'auth/invalid-email': 'That email address does not look right.', 'auth/popup-closed-by-user': 'The sign-in window was closed before finishing.', 'auth/cancelled-popup-request': 'Sign-in was cancelled.',
    'auth/account-exists-with-different-credential': 'You already have an account with this email through another sign-in method. Use that one.',
    'auth/too-many-requests': 'Too many attempts. Wait a minute and try again.', 'auth/network-request-failed': 'Network problem. Check your connection.',
    'auth/unauthorized-domain': 'This site is not yet allowed to sign people in (the owner must add the domain in Firebase).', 'auth/operation-not-allowed': 'This sign-in method is not switched on yet.',
    'auth/requires-recent-login': 'For safety, sign out and sign in again, then retry.',
    'auth/invalid-phone-number': 'Enter the number with its country code, like +91 98765 43210.', 'auth/missing-phone-number': 'Enter your phone number.',
    'auth/invalid-verification-code': 'That code is not right. Check the SMS and try again.', 'auth/code-expired': 'That code expired. Send a new one.',
    'auth/captcha-check-failed': 'The robot check failed. Reload the page and try again.', 'auth/quota-exceeded': 'Too many SMS sent today. Try email or Google instead.',
    'auth/billing-not-enabled': 'Phone sign-in is not available yet. Use Google, GitHub or email.'
  };
  function msg(e) { return ERR[e && e.code] || (e && e.message) || 'Something went wrong.'; }
  A.open = function (mode) {
    if (!A.configured) { location.href = ROOT + 'me/'; return; }
    if (!dlg) {
      dlg = document.createElement('div'); dlg.className = 'fam-pal fam-auth'; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-labelledby', 'famAuthH');
      dlg.innerHTML = '<div class="fam-pal-box fam-auth-box"><button type="button" class="fam-x" data-x aria-label="Close">×</button>' +
        '<h2 id="famAuthH">Sign in to Study Hub</h2><p class="fam-auth-sub">Free. Your progress, points and streak follow you to every device and every course.</p>' +
        '<button type="button" class="fam-prov" data-p="google"><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>Continue with Google</button>' +
        '<button type="button" class="fam-prov" data-p="github"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5a11.5 11.5 0 00-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 015.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.4-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0012 .5z"/></svg>Continue with GitHub</button>' +
        '<button type="button" class="fam-prov" data-phone><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>Continue with phone</button>' +
        '<div class="fam-or"><span>or with email</span></div>' +
        '<form class="fam-form" novalidate><label data-only="up">Name<input name="name" autocomplete="name" maxlength="40"></label>' +
        '<label>Email<input name="email" type="email" autocomplete="email" required></label>' +
        '<label>Password<input name="password" type="password" autocomplete="current-password" minlength="6" required></label>' +
        '<button type="submit" class="fam-go">Sign in</button>' +
        '<p class="fam-auth-row"><button type="button" class="fam-link" data-switch>New here? Create an account</button><button type="button" class="fam-link" data-reset>Forgot password?</button></p></form>' +
        '<form class="fam-form fam-phone" novalidate><label>Phone number<input name="phone" type="tel" autocomplete="tel" placeholder="+91 98765 43210" required></label>' +
        '<label data-step="code">6-digit code from the SMS<input name="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6"></label>' +
        '<button type="submit" class="fam-go" id="famPhoneGo">Send code</button>' +
        '<p class="fam-auth-row"><button type="button" class="fam-link" data-back>← Other ways to sign in</button></p>' +
        '<p class="fam-auth-fine">Protected by reCAPTCHA: the Google <a href="https://policies.google.com/privacy" rel="noopener" target="_blank">Privacy Policy</a> and <a href="https://policies.google.com/terms" rel="noopener" target="_blank">Terms of Service</a> apply. Standard SMS rates may apply.</p></form>' +
        '<p class="fam-auth-msg" role="status" aria-live="polite"></p>' +
        '<p class="fam-auth-fine">We keep your name, email or phone number, avatar and study progress, nothing else. You can export or delete it all from your profile.</p></div>';
      document.body.appendChild(dlg);
      var form = dlg.querySelector('form'), out = dlg.querySelector('.fam-auth-msg');
      var say = function (t, bad) { out.textContent = t; out.className = 'fam-auth-msg' + (bad ? ' bad' : ''); };
      var busy = function (on) { Array.prototype.forEach.call(dlg.querySelectorAll('button,input'), function (b) { b.disabled = on; }); };
      var setMode = function (m) { dlg.dataset.mode = m; dlg.querySelector('#famAuthH').textContent = m === 'up' ? 'Create your free account' : m === 'phone' ? 'Sign in with your phone' : 'Sign in to Study Hub'; dlg.querySelector('.fam-go').textContent = m === 'up' ? 'Create account' : 'Sign in'; dlg.querySelector('[data-switch]').textContent = m === 'up' ? 'Have an account? Sign in' : 'New here? Create an account'; form.password.autocomplete = m === 'up' ? 'new-password' : 'current-password'; say(''); };
      A._setMode = setMode;
      dlg.addEventListener('click', function (e) {
        if (e.target === dlg || e.target.closest('[data-x]')) return close();
        var p = e.target.closest('[data-p]'); if (p) { busy(true); say('Opening ' + (p.dataset.p === 'google' ? 'Google' : 'GitHub') + '…'); providerSignIn(p.dataset.p).then(function () { busy(false); close(); }, function (er) { busy(false); say(msg(er), true); }); }
        if (e.target.closest('[data-switch]')) setMode(dlg.dataset.mode === 'up' ? 'in' : 'up');
        if (e.target.closest('[data-phone]')) { setMode('phone'); phoneConfirm = null; dlg.dataset.step = 'number'; dlg.querySelector('#famPhoneGo').textContent = 'Send code'; setTimeout(function () { pform.phone.focus(); }, 20); }
        if (e.target.closest('[data-back]')) setMode('in');
        if (e.target.closest('[data-reset]')) { var em = form.email.value.trim(); if (!em) return say('Type your email above first, then press "Forgot password?".', true); busy(true); FB.sendPasswordResetEmail(auth, em).then(function () { busy(false); say('If that email has an account, a reset link is on its way.'); }, function (er) { busy(false); say(msg(er), true); }); }
      });
      dlg.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
      var pform = dlg.querySelector('.fam-phone');
      pform.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!phoneConfirm) {
          var num = pform.phone.value.replace(/[\s()-]/g, '');
          if (!/^\+\d{8,15}$/.test(num)) return say(ERR['auth/invalid-phone-number'], true);
          busy(true); say('Sending a code to ' + num + '…');
          if (!recaptcha) recaptcha = new FB.RecaptchaVerifier(auth, 'famPhoneGo', { size: 'invisible' });
          FB.signInWithPhoneNumber(auth, num, recaptcha).then(function (c) {
            phoneConfirm = c; busy(false); dlg.dataset.step = 'code'; dlg.querySelector('#famPhoneGo').textContent = 'Verify and sign in'; say('Code sent. It can take a minute to arrive.'); pform.code.focus();
          }, function (er) { busy(false); say(msg(er), true); try { recaptcha.clear(); } catch (x) {} recaptcha = null; });
        } else {
          var code = pform.code.value.trim(); if (!/^\d{6}$/.test(code)) return say('Enter the 6-digit code.', true);
          busy(true); say('Checking the code…');
          phoneConfirm.confirm(code).then(function () { busy(false); pform.reset(); phoneConfirm = null; close(); }, function (er) { busy(false); say(msg(er), true); });
        }
      });
      form.addEventListener('submit', function (e) {
        e.preventDefault(); var em = form.email.value.trim(), pw = form.password.value, up = dlg.dataset.mode === 'up';
        if (!em || !pw) return say('Email and password, please.', true);
        busy(true); say(up ? 'Creating your account…' : 'Signing in…');
        if (up) pendingName = form.name.value.trim();
        var p = up ? FB.createUserWithEmailAndPassword(auth, em, pw).then(function (cr) { var n = form.name.value.trim(); return (n ? FB.updateProfile(cr.user, { displayName: n }) : Promise.resolve()).then(function () { FB.sendEmailVerification(cr.user).catch(function () {}); pendingName = n; }); }) : FB.signInWithEmailAndPassword(auth, em, pw);
        p.then(function () { busy(false); form.reset(); close(); }, function (er) { busy(false); say(msg(er), true); });
      });
    }
    A._setMode(mode === 'up' ? 'up' : 'in');
    dlg.classList.add('on'); setTimeout(function () { var b = dlg.querySelector('.fam-prov'); if (b) b.focus(); }, 30);
  };
  function close() { if (dlg) dlg.classList.remove('on'); }

  /* ---------- Firebase ---------- */
  var FB, app, auth, db, pendingName = '', recaptcha = null, phoneConfirm = null;
  function providerSignIn(name) {
    var p = name === 'google' ? new FB.GoogleAuthProvider() : new FB.GithubAuthProvider();
    if (name === 'github') p.addScope('read:user');
    return FB.signInWithPopup(auth, p).catch(function (e) {
      if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) return FB.signInWithRedirect(auth, p);
      throw e;
    });
  }
  A.signOut = function () {
    // progress is safe in the cloud; clear it from this device so the next person starts fresh
    return flush().then(function () { return FB.signOut(auth); }).then(function () {
      T.keys().concat(['studyhub-sync-meta', 'studyhub-activity', 'studyhub-sync-uid']).forEach(function (k) { T.remove(k); });
      location.reload();
    });
  };

  /* ---------- sync: localStorage <-> progress/{uid} ---------- */
  var UNION = /^(backend-sprint-v2|dotnet-zero-v1|studyhub-course-|studyhub-iso-)/;
  function parse(s) { try { return JSON.parse(s); } catch (e) { return s; } }
  function isObj(v) { return v && typeof v === 'object' && !Array.isArray(v); }
  function union(a, b) {
    if (a == null) return b; if (b == null) return a;
    if (Array.isArray(a) && Array.isArray(b)) { var seen = {}, out = []; a.concat(b).forEach(function (x) { var k = JSON.stringify(x); if (!seen[k]) { seen[k] = 1; out.push(x); } }); return out; }
    if (isObj(a) && isObj(b)) { var o = {}; Object.keys(a).concat(Object.keys(b)).forEach(function (k) { o[k] = union(a[k], b[k]); }); return o; }
    if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
    if (typeof a === 'boolean' && typeof b === 'boolean') return a || b;
    return a;
  }
  function localState() { var keys = {}; T.keys().forEach(function (k) { keys[k] = localStorage.getItem(k); }); return { keys: keys, meta: T.json('studyhub-sync-meta', {}), activity: T.json('studyhub-activity', {}) }; }
  function merge(L, C, firstLink) {
    var M = { keys: {}, meta: {}, activity: {} };
    Object.keys(L.activity).concat(Object.keys(C.activity || {})).forEach(function (d) { M.activity[d] = Math.max(L.activity[d] || 0, (C.activity || {})[d] || 0); });
    var all = {}; [L.keys, C.keys || {}, L.meta, C.meta || {}].forEach(function (o) { Object.keys(o).forEach(function (k) { if (T.isTracked(k)) all[k] = 1; }); });
    Object.keys(all).forEach(function (k) {
      var lv = k in L.keys ? L.keys[k] : null, cv = C.keys && k in C.keys ? C.keys[k] : null, lt = L.meta[k] || 0, ct = (C.meta || {})[k] || 0, v;
      if (firstLink && UNION.test(k) && lv != null && cv != null) v = JSON.stringify(union(parse(lv), parse(cv)));
      else if (lv == null && !lt) v = cv; else if (cv == null && !ct) v = lv; else v = ct > lt ? cv : lv;
      M.meta[k] = Math.max(lt, ct) || Date.now();
      if (v != null) M.keys[k] = v;
    });
    return M;
  }
  var syncing = null, again = false, timer = 0;
  function sync(opts) {
    opts = opts || {};
    if (!A.user) return Promise.resolve();
    if (syncing) { again = true; return syncing; }
    var uid = A.user.uid, ref = FB.doc(db, 'progress', uid);
    syncing = FB.getDoc(ref).then(function (snap) {
      var C = { keys: {}, meta: {}, activity: {} };
      if (snap.exists()) { try { C = JSON.parse(snap.data().blob); } catch (e) {} }
      var L = localState(), first = localStorage.getItem('studyhub-sync-uid') !== uid, M = merge(L, C, first), changed = [];
      Object.keys(L.keys).concat(Object.keys(M.keys)).forEach(function (k) { if (L.keys[k] !== M.keys[k] && changed.indexOf(k) < 0) changed.push(k); });
      changed.forEach(function (k) { if (M.keys[k] == null) T.remove(k); else T.set(k, M.keys[k]); });
      T.set('studyhub-sync-meta', JSON.stringify(M.meta)); T.set('studyhub-activity', JSON.stringify(M.activity)); T.set('studyhub-sync-uid', uid);
      var blob = JSON.stringify(M), write = blob !== JSON.stringify(C) ? FB.setDoc(ref, { v: 1, blob: blob, updated: FB.serverTimestamp() }) : Promise.resolve();
      return write.then(function () { return publish(); }).then(function () {
        A.lastSync = Date.now();
        // a course already read its old progress at page load; reload once so it shows the merged copy
        if (changed.length && opts.reload !== false && !/\/me\/?$/.test(location.pathname)) {
          var g = +sessionStorage.getItem('studyhub-sync-reload') || 0;
          if (Date.now() - g > 15000) { sessionStorage.setItem('studyhub-sync-reload', Date.now()); location.reload(); }
        }
      });
    }).catch(function (e) { console.warn('Study Hub sync failed', e); A.syncError = msg(e); }).then(function () {
      syncing = null; if (again) { again = false; return sync({ reload: false }); }
    });
    return syncing;
  }
  function flush() { clearTimeout(timer); return sync({ reload: false }); }
  A.syncNow = flush;
  addEventListener('hub:progress', function () { if (!A.user) { A.stats().then(render); return; } clearTimeout(timer); timer = setTimeout(function () { sync({ reload: false }); }, 2500); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && A.user && timer) flush(); });

  /* ---------- profile: profiles/{uid} (public only if the user opts in) + handles/{handle} ---------- */
  function slug(s) { return String(s || '').toLowerCase().replace(/@.*/, '').replace(/[^a-z0-9_]+/g, '').slice(0, 16) || 'learner'; }
  function publish() {
    return A.stats().then(function (s) {
      var u = A.user, p = A.profile || {};
      var doc = { name: (p.name || u.displayName || pendingName || (u.email ? slug(u.email) : 'Learner ' + String(u.phoneNumber || u.uid).slice(-4))).slice(0, 40), handle: p.handle || '', photo: (p.photo != null ? p.photo : u.photoURL || '').slice(0, 400), bio: (p.bio || '').slice(0, 200), public: !!p.public,
        points: s.points, level: s.level, title: s.title, lessons: s.lessons, streak: s.streak, best: s.best, activeDays: s.activeDays,
        courses: Object.keys(s.courses).filter(function (k) { return !s.courses[k].own; }).reduce(function (o, k) { var c = s.courses[k]; o[k] = { done: c.done, total: c.total, pct: c.pct }; return o; }, {}),
        badges: s.badges.filter(function (b) { return b.got; }).map(function (b) { return b.id; }), joined: p.joined || Date.now(), updated: FB.serverTimestamp() };
      return (doc.handle ? Promise.resolve(doc.handle) : claimHandle(slug(doc.name), 0)).then(function (h) {
        doc.handle = h; A.profile = Object.assign({}, doc, { updated: Date.now() });
        return FB.setDoc(FB.doc(db, 'profiles', u.uid), doc);
      }).then(function () { render(); emit(); });
    });
  }
  function claimHandle(base, n) {
    var h = n ? (base.slice(0, 16) + (n < 3 ? n + 1 : Math.floor(Math.random() * 9000 + 1000))) : base;
    if (h.length < 3) h = (h + 'learner').slice(0, 8);
    return FB.runTransaction(db, function (tx) {
      var r = FB.doc(db, 'handles', h);
      return tx.get(r).then(function (s) { if (s.exists() && s.data().uid !== A.user.uid) throw new Error('taken'); tx.set(r, { uid: A.user.uid }); return h; });
    }).catch(function (e) { if (n > 6) throw e; return claimHandle(base, n + 1); });
  }
  A.saveProfile = function (p) {
    var old = A.profile || {}, h = String(p.handle || old.handle || '').toLowerCase();
    if (!/^[a-z0-9_]{3,20}$/.test(h)) return Promise.reject(new Error('Handle: 3 to 20 characters, lowercase letters, digits or _.'));
    var next = Object.assign({}, old, { name: String(p.name || '').trim().slice(0, 40) || old.name, bio: String(p.bio || '').slice(0, 200), public: !!p.public });
    var step = h === old.handle ? Promise.resolve() : FB.runTransaction(db, function (tx) {
      var r = FB.doc(db, 'handles', h);
      return tx.get(r).then(function (s) { if (s.exists() && s.data().uid !== A.user.uid) throw new Error('That handle is taken. Try another.'); tx.set(r, { uid: A.user.uid }); if (old.handle) tx.delete(FB.doc(db, 'handles', old.handle)); });
    });
    return step.then(function () { next.handle = h; A.profile = next; return publish(); });
  };
  A.leaderboard = function (n) {
    return FB.getDocs(FB.query(FB.collection(db, 'profiles'), FB.where('public', '==', true), FB.orderBy('points', 'desc'), FB.limit(n || 50)))
      .then(function (qs) { var out = []; qs.forEach(function (d) { var x = d.data(); x.uid = d.id; out.push(x); }); return out; });
  };
  A.publicProfile = function (handle) {
    return FB.getDoc(FB.doc(db, 'handles', String(handle).toLowerCase())).then(function (h) { if (!h.exists()) return null; return FB.getDoc(FB.doc(db, 'profiles', h.data().uid)); })
      .then(function (s) { return s && s.exists() ? Object.assign({ uid: s.id }, s.data()) : null; });
  };
  /* ---------- courses made by learners: courses/{id} (see create/ and u/) ---------- */
  var fbResolve, fbReject, fbReady = new Promise(function (ok, no) { fbResolve = ok; fbReject = no; });
  fbReady.catch(function () {});
  A.ready$ = function () { return fbReady; };
  function courseDoc(snap) { var d = snap.data(); d.id = snap.id; return d; }
  A.getCourse = function (id) { return fbReady.then(function () { return FB.getDoc(FB.doc(db, 'courses', id)); }).then(function (s) { return s.exists() ? courseDoc(s) : null; }); };
  A.myCourses = function () {
    if (!A.user) return Promise.resolve([]);
    return FB.getDocs(FB.query(FB.collection(db, 'courses'), FB.where('owner', '==', A.user.uid), FB.limit(100)))
      .then(function (qs) { var out = []; qs.forEach(function (d) { out.push(courseDoc(d)); }); return out.sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); }); });
  };
  A.publicCourses = function (n) {
    return fbReady.then(function () { return FB.getDocs(FB.query(FB.collection(db, 'courses'), FB.where('visibility', '==', 'public'), FB.orderBy('updated', 'desc'), FB.limit(n || 24))); })
      .then(function (qs) { var out = []; qs.forEach(function (d) { out.push(courseDoc(d)); }); return out; });
  };
  A.saveCourse = function (c) {
    if (!A.user) return Promise.reject(new Error('Sign in to save your course.'));
    var p = A.profile || {}, id = c.id, ref = id ? FB.doc(db, 'courses', id) : FB.doc(FB.collection(db, 'courses'));
    var data = { v: 1, owner: A.user.uid, ownerName: String(p.name || A.user.displayName || 'A learner').slice(0, 40), ownerHandle: p.public && p.handle ? p.handle : '',
      title: c.title, kicker: c.kicker || '', intro: c.intro || '', accent: c.accent, visibility: c.visibility, modules: c.modules, lessons: c.lessons,
      lessonCount: c.lessons.length, created: c.created || Date.now(), updated: Date.now() };
    return FB.setDoc(ref, data).then(function () { data.id = ref.id; return data; });
  };
  A.deleteCourse = function (id) { return FB.deleteDoc(FB.doc(db, 'courses', id)); };

  A.exportData = function () { return { exported: new Date().toISOString(), profile: A.profile, progress: localState() }; };
  A.deleteAccount = function () {
    var u = A.user, h = A.profile && A.profile.handle;
    return A.myCourses().then(function (cs) { return Promise.all(cs.map(function (c) { return A.deleteCourse(c.id); })); }).then(function () { return Promise.all([FB.deleteDoc(FB.doc(db, 'progress', u.uid)), FB.deleteDoc(FB.doc(db, 'profiles', u.uid)), h ? FB.deleteDoc(FB.doc(db, 'handles', h)) : null]); })
      .then(function () { return FB.deleteUser(u); })
      .then(function () { T.keys().concat(['studyhub-sync-meta', 'studyhub-activity', 'studyhub-sync-uid']).forEach(function (k) { T.remove(k); }); location.href = ROOT; });
  };

  /* ---------- boot ---------- */
  A.stats().then(render, function () {});
  load('shared/account-config.js', function () {
    var cfg = window.STUDYHUB_FIREBASE;
    if (!cfg || !cfg.apiKey) { fbReject(new Error('Accounts are not switched on for this site.')); emit(); return; }
    A.configured = true; render();
    need('StudyFB', 'shared/vendor/firebase.js').then(function () {
      FB = window.StudyFB; app = FB.initializeApp(cfg); auth = FB.getAuth(app); db = FB.getFirestore(app); fbResolve();
      FB.getRedirectResult(auth).catch(function (e) { A.authError = msg(e); });
      FB.onAuthStateChanged(auth, function (u) {
        A.user = u || null;
        if (!u) { A.profile = null; emit(); return; }
        FB.getDoc(FB.doc(db, 'profiles', u.uid)).then(function (s) { A.profile = s.exists() ? s.data() : null; }, function () {})
          .then(function () { return sync(); }).then(emit, emit);
      });
    }, function (e) { A.configured = false; fbReject(e || new Error('Could not load sign-in.')); emit(); });
  });
})();
