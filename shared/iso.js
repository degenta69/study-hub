/* Isometric stage engine (2.5D SVG, no WebGL): blocks, labelled links, travelling packets,
   live metric chips, a step timeline and "try it" controls.  Used by courses/visual-lab.
   Lesson shape is documented in ADDING-A-RESOURCE.md ("Visual lessons"). */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', U = 44;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); };
  function P(x, y, z) { return [(x - y) * U, (x + y) * U / 2 - (z || 0)]; }
  function pts(a) { return a.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }
  function el(tag, attrs, parent, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e); return e;
  }
  var GLYPH = {
    server: ['M-9 -9h18v5h-18z M-9 -2h18v5h-18z M-9 5h18v5h-18z M-5 -6.5h.1 M-5 0.5h.1 M-5 7.5h.1'],
    db: ['M-8 -6a8 3 0 1 0 16 0a8 3 0 1 0 -16 0 M-8 -6v12a8 3 0 0 0 16 0v-12 M-8 0a8 3 0 0 0 16 0'],
    user: ['M-4 -5a4 4 0 1 0 8 0a4 4 0 1 0 -8 0 M-9 10c0-6 4-8 9-8s9 2 9 8'],
    lb: ['M-10 0h7 M-3 0L5 -7 M-3 0L5 7 M5 -7h5 M5 7h5 M7 -9l3 2l-3 2 M7 5l3 2l-3 2'],
    cache: ['M3 -10L-6 2H0L-3 10L7 -3H1Z'],
    queue: ['M-11 -4h6v8h-6z M-3 -4h6v8h-6z M5 -4h6v8h-6z'],
    worker: ['M-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0 M0 -10v4 M0 6v4 M-10 0h4 M6 0h4 M-7 -7l3 3 M4 4l3 3 M7 -7l-3 3 M-4 4l-3 3'],
    globe: ['M-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0 M-9 0h18 M0 -9a14 14 0 0 1 0 18 M0 -9a14 14 0 0 0 0 18'],
    shield: ['M0 -10L9 -6V1C9 7 4 10 0 11C-4 10 -9 7 -9 1V-6Z'],
    bucket: ['M-8 -8h16l-3 17h-10z M-6 -3h12'],
    clock: ['M-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0 M0 -5V0l4 3'],
    bolt: ['M3 -10L-6 2H0L-3 10L7 -3H1Z']
  };
  var FILL = { cache: 1, bolt: 1 };

  function mount(root, L, opts) {
    opts = opts || {};
    var uid = 'iso-' + L.id, key = 'studyhub-iso-' + L.id;
    var st = { step: 0, paused: false, speed: 1, done: {}, packets: [], timers: [], vals: {}, sim: {}, raf: 0, last: 0, alive: true };
    try { st.done = JSON.parse(store.get(key) || '{}') || {}; } catch (e) { st.done = {}; }

    /* ---------- DOM ---------- */
    root.innerHTML = '';
    var wrap = document.createElement('div'); wrap.className = 'iso iso-wrap'; root.appendChild(wrap);
    var left = document.createElement('div'), rail = document.createElement('aside'); rail.className = 'iso-rail'; rail.setAttribute('aria-label', 'Lesson guide');
    wrap.appendChild(left); wrap.appendChild(rail);
    var stageCard = document.createElement('section'); stageCard.className = 'iso-card';
    stageCard.innerHTML = '<div class="iso-stage"><div class="iso-hud" role="group" aria-label="Live metrics"></div><div class="iso-tools"><button type="button" class="iso-tool" data-a="replay" title="Replay this step (R)">↻ Replay</button><button type="button" class="iso-tool" data-a="pause" title="Pause traffic (Space)">❚❚ Pause</button></div><div class="iso-svgwrap"></div><div class="iso-note" aria-hidden="true"></div></div><div class="iso-legend"><span><i style="background:var(--req)"></i>request</span><span><i style="background:var(--ok)"></i>success</span><span><i style="background:var(--bad)"></i>failure</span><span><i style="background:var(--evt)"></i>event or retry</span></div>';
    left.appendChild(stageCard);
    var hud = stageCard.querySelector('.iso-hud'), svgWrap = stageCard.querySelector('.iso-svgwrap'), noteEl = stageCard.querySelector('.iso-note');
    var tryEl = null;
    if (L.controls && L.controls.length) { tryEl = document.createElement('div'); tryEl.className = 'iso-try'; stageCard.appendChild(tryEl); }
    var tl = document.createElement('section'); tl.className = 'iso-card iso-timeline'; left.appendChild(tl);
    var guide = document.createElement('section'); guide.className = 'iso-card iso-guide'; rail.appendChild(guide);
    var goals = document.createElement('section'); goals.className = 'iso-card iso-goals'; rail.appendChild(goals);
    var live = document.createElement('div'); live.className = 'iso-sr'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite'); root.appendChild(live);

    /* ---------- scene ---------- */
    // `at: [a, b]` places a node's centre by screen position (1 unit = one tile): easier than x/y for left-to-right layouts
    L.scene.nodes.forEach(function (n) { if (n.at) { var cx = n.at[1] + n.at[0] / 2, cy = n.at[1] - n.at[0] / 2; n.x = cx - n.w / 2; n.y = cy - n.d / 2; } });
    var nodes = {}, links = {}, order = L.scene.nodes.slice().sort(function (a, b) { return (a.x + a.y + a.w + a.d) - (b.x + b.y + b.w + b.d); });
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    L.scene.nodes.forEach(function (n) {
      [[n.x, n.y], [n.x + n.w, n.y], [n.x + n.w, n.y + n.d], [n.x, n.y + n.d]].forEach(function (c) {
        [0, n.h].forEach(function (z) { var p = P(c[0], c[1], z); minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); });
      });
    });
    var vb = [minX - 70, minY - 60, maxX - minX + 140, maxY - minY + 150];
    var svg = el('svg', { 'class': 'iso-svg', viewBox: vb.join(' '), role: 'img', 'aria-label': L.alt || L.title, preserveAspectRatio: 'xMidYMid meet' }, svgWrap);
    var defs = el('defs', {}, svg);
    var pat = el('pattern', { id: uid + '-pat', patternUnits: 'userSpaceOnUse', x: -U, y: 0, width: 2 * U, height: U }, defs);
    el('path', { d: 'M' + U + ' 0L' + 2 * U + ' ' + U / 2 + 'L' + U + ' ' + U + 'L0 ' + U / 2 + 'Z', fill: 'none', stroke: 'var(--grid)', 'stroke-width': .8 }, pat);
    var rg = el('radialGradient', { id: uid + '-fade', gradientUnits: 'userSpaceOnUse', cx: vb[0] + vb[2] / 2, cy: vb[1] + vb[3] / 2, r: Math.max(vb[2], vb[3]) * .62 }, defs);
    el('stop', { offset: 0, 'stop-color': '#fff' }, rg); el('stop', { offset: .6, 'stop-color': '#fff', 'stop-opacity': .7 }, rg); el('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 0 }, rg);
    var mask = el('mask', { id: uid + '-mask', maskUnits: 'userSpaceOnUse', x: vb[0], y: vb[1], width: vb[2], height: vb[3] }, defs);
    el('rect', { x: vb[0], y: vb[1], width: vb[2], height: vb[3], fill: 'url(#' + uid + '-fade)' }, mask);
    var mk = el('marker', { id: uid + '-arr', viewBox: '0 0 10 10', refX: 8.6, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, defs);
    el('path', { d: 'M1,1.2L9,5L1,8.8Z', style: 'fill:var(--stage-line);stroke:var(--stage-line);stroke-width:1;stroke-linejoin:round' }, mk);
    el('rect', { 'class': 'iso-grid', x: vb[0], y: vb[1], width: vb[2], height: vb[3], style: 'fill:url(#' + uid + '-pat)', mask: 'url(#' + uid + '-mask)' }, svg);
    var gLinks = el('g', {}, svg), gNodes = el('g', {}, svg), gLab = el('g', {}, svg), gPk = el('g', {}, svg);

    function anchor(id) { var n = nodes[id]; return n ? n.a : [0, 0]; }

    order.forEach(function (n) {
      var g = el('g', { 'class': 'iso-block', 'data-id': n.id }, gNodes), c = n.c || 'blue';
      var A = [n.x, n.y], B = [n.x + n.w, n.y], C = [n.x + n.w, n.y + n.d], D = [n.x, n.y + n.d];
      var sh = [P(A[0] + .25, A[1] + .25, 0), P(B[0] + .35, B[1] + .1, 0), P(C[0] + .35, C[1] + .35, 0), P(D[0] + .1, D[1] + .35, 0)];
      el('polygon', { 'class': 'iso-shadow', points: pts(sh) }, g);
      el('polygon', { 'class': 'iso-face', points: pts([P(D[0], D[1], n.h), P(C[0], C[1], n.h), P(C[0], C[1], 0), P(D[0], D[1], 0)]), style: 'fill:var(--' + c + '-l)' }, g);
      el('polygon', { 'class': 'iso-face', points: pts([P(B[0], B[1], n.h), P(C[0], C[1], n.h), P(C[0], C[1], 0), P(B[0], B[1], 0)]), style: 'fill:var(--' + c + '-r)' }, g);
      el('polygon', { 'class': 'iso-top', points: pts([P(A[0], A[1], n.h), P(B[0], B[1], n.h), P(C[0], C[1], n.h), P(D[0], D[1], n.h)]), style: 'fill:var(--' + c + '-t)' }, g);
      // anatomy-style finish: side seam, bevel highlight on the visible top edges, inset groove and corner screws
      if (n.h >= 14) el('polyline', { 'class': 'iso-seam', points: pts([P(D[0], D[1], n.h * .32), P(C[0], C[1], n.h * .32), P(B[0], B[1], n.h * .32)]) }, g);
      var e = .07;
      el('polyline', { 'class': 'iso-bevel', points: pts([P(D[0] + e, D[1] - e, n.h), P(C[0] - e, C[1] - e, n.h), P(B[0] - e, B[1] + e, n.h)]) }, g);
      if (n.w >= 1.2 && n.d >= 1.2 && !n.crowd) {
        var gi = .18, si = .1;
        el('polygon', { 'class': 'iso-groove', points: pts([P(A[0] + gi, A[1] + gi, n.h), P(B[0] - gi, B[1] + gi, n.h), P(C[0] - gi, C[1] - gi, n.h), P(D[0] + gi, D[1] - gi, n.h)]) }, g);
        [[A[0] + si, A[1] + si], [B[0] - si, B[1] + si], [C[0] - si, C[1] - si], [D[0] + si, D[1] - si]].forEach(function (q) { var sp = P(q[0], q[1], n.h); el('circle', { 'class': 'iso-screw', cx: sp[0], cy: sp[1], r: 1.15 }, g); });
      }
      var tc = P(n.x + n.w / 2, n.y + n.d / 2, n.h), bot = P(C[0], C[1], 0);
      n.a = tc;
      if (n.icon && GLYPH[n.icon]) {
        var gl = el('g', { transform: 'translate(' + tc[0] + ' ' + (tc[1] - 1) + ') scale(.95)' }, g);
        GLYPH[n.icon].forEach(function (d) { el('path', { 'class': 'iso-glyph' + (FILL[n.icon] ? ' fill' : ''), d: d }, gl); });
      }
      if (n.crowd) {
        [[-14, 4], [0, -2], [14, 4]].forEach(function (o) { var gg = el('g', { transform: 'translate(' + (tc[0] + o[0]) + ' ' + (tc[1] + o[1]) + ') scale(.5)' }, g); GLYPH.user.forEach(function (d) { el('path', { 'class': 'iso-glyph', d: d }, gg); }); });
      }
      var lab = el('g', { 'class': 'iso-label', transform: 'translate(' + bot[0] + ' ' + (bot[1] + 8) + ')' }, g);
      var wlab = Math.max(n.label.length * 7 + 18, (n.sub ? n.sub.length * 6 + 16 : 0), 56);
      el('rect', { x: -wlab / 2, y: 0, width: wlab, height: n.sub ? 32 : 20, rx: 10 }, lab);
      el('text', { x: 0, y: 14 }, lab, n.label);
      if (n.sub) el('text', { 'class': 'sub', x: 0, y: 27 }, lab, n.sub);
      var subText = n.sub ? lab.lastChild : null;
      var bar = null, bfg = null;
      if (n.bar) {
        bar = el('g', { 'class': 'iso-bar', transform: 'translate(' + (bot[0] - 26) + ' ' + (bot[1] + (n.sub ? 44 : 32)) + ')' }, g);
        el('rect', { 'class': 'bg', x: 0, y: 0, width: 52, height: 6, rx: 3 }, bar); bfg = el('rect', { 'class': 'fg', x: 0, y: 0, width: 0, height: 6, rx: 3 }, bar);
      }
      nodes[n.id] = { def: n, g: g, a: tc, sub: subText, bar: bar, bfg: bfg };
    });

    L.scene.links.forEach(function (l) {
      var a = nodes[l.a].a, b = nodes[l.b].a, dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, cut = l.cut == null ? 26 : l.cut;
      var p1 = [a[0] + ux * cut, a[1] + uy * cut], p2 = [b[0] - ux * cut, b[1] - uy * cut];
      var path = el('line', { 'class': 'iso-link' + (l.dash ? ' dash' : ''), x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], 'marker-end': l.noArrow ? '' : 'url(#' + uid + '-arr)' }, gLinks);
      var lbl = null;
      if (l.label) {
        var mx = (p1[0] + p2[0]) / 2 + (l.dx || 0), my = (p1[1] + p2[1]) / 2 + (l.dy || 0), w = l.label.length * 6.3 + 12;
        lbl = el('g', { 'class': 'iso-linklabel', transform: 'translate(' + mx + ' ' + my + ')' }, gLab);
        el('rect', { x: -w / 2, y: -9, width: w, height: 17, rx: 8 }, lbl); el('text', { x: 0, y: 4 }, lbl, l.label);
      }
      links[l.id] = { def: l, line: path, lbl: lbl };
    });

    /* ---------- HUD chips ---------- */
    var chips = {};
    (L.chips || []).forEach(function (c) {
      var d = document.createElement('div'); d.className = 'iso-chip'; d.innerHTML = '<span>' + esc(c.label) + '</span><b>' + esc(c.init == null ? '–' : c.init) + '</b>'; hud.appendChild(d); chips[c.k] = d;
    });

    /* ---------- ctx ---------- */
    var ctx = {
      sim: st.sim, speed: function () { return st.speed; },
      chip: function (k, v, level) {
        var d = chips[k]; if (!d) return; var b = d.querySelector('b'); if (b.textContent !== String(v)) { b.textContent = v; d.classList.remove('pulse'); void d.offsetWidth; d.classList.add('pulse'); }
        d.classList.remove('good', 'bad', 'warn'); if (level) d.classList.add(level);
      },
      node: function (id, o) {
        var n = nodes[id]; if (!n) return; o = o || {};
        ['down', 'hot', 'bad', 'hidden'].forEach(function (k) { if (k in o) n.g.classList.toggle(k, !!o[k]); });
        if ('bar' in o && n.bar) { var v = Math.max(0, Math.min(1, o.bar)); n.bfg.setAttribute('width', 52 * v); n.bar.setAttribute('class', 'iso-bar' + (v > .85 ? ' high' : v > .6 ? ' mid' : '')); }
        if ('sub' in o && n.sub) n.sub.textContent = o.sub;
      },
      link: function (id, state) { var l = links[id]; if (!l) return; l.line.classList.toggle('off', state === 'off'); l.line.classList.toggle('dim', state === 'dim'); if (l.lbl) l.lbl.classList.toggle('off', state === 'off'); },
      note: function (t) { noteEl.textContent = t || ''; },
      say: function (t) { live.textContent = t; },
      val: function (id) { return st.vals[id]; },
      fx: function (id, kind) { var n = nodes[id]; if (!n) return; var c = el('circle', { 'class': 'iso-fx ' + (kind || 'ok'), cx: n.a[0], cy: n.a[1], r: 14 }, gPk); setTimeout(function () { c.remove(); }, 750); },
      send: function (path, kind, cb, speedMul) {
        if (!path || path.length < 1) return;
        var p = path.map(anchor), c = el('circle', { 'class': 'iso-pkt ' + (kind || 'req'), r: 5.5, cx: p[0][0], cy: p[0][1] }, gPk);
        st.packets.push({ pts: p, seg: 0, t: 0, el: c, cb: cb, kind: kind, last: path[path.length - 1], mul: speedMul || 1 });
        kick();
      },
      every: function (ms, fn, opt) {
        if (reduce && !(opt && opt.always)) return;
        var h = { ms: ms, fn: fn, acc: 0 }; st.timers.push(h);
        kick();
      },
      later: function (ms, fn) { var h = { ms: ms, fn: function () { fn(); h.dead = true; }, acc: 0, once: true }; st.timers.push(h); kick(); },
      step: function () { return st.step; }, replay: function () { enter(); },
      reset: function () { for (var k in st.sim) delete st.sim[k]; }
    };

    /* ---------- loop ---------- */
    function kick() { if (!st.raf && st.alive) { st.last = performance.now(); st.raf = requestAnimationFrame(tick); } }
    function tick(now) {
      st.raf = 0; if (!st.alive) return;
      var dt = Math.min(.05, (now - st.last) / 1000); st.last = now;
      if (!st.paused) {
        var v = 190 * st.speed * (reduce ? 1.6 : 1);
        for (var i = st.packets.length - 1; i >= 0; i--) {
          var k = st.packets[i], a = k.pts[k.seg], b = k.pts[k.seg + 1];
          if (!b) { finish(k, i); continue; }
          var len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; k.t += v * k.mul * dt / len;
          while (k.t >= 1) { k.t -= 1; k.seg++; a = k.pts[k.seg]; b = k.pts[k.seg + 1]; if (!b) break; len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; }
          if (!b) { finish(k, i); continue; }
          k.el.setAttribute('cx', a[0] + (b[0] - a[0]) * k.t); k.el.setAttribute('cy', a[1] + (b[1] - a[1]) * k.t);
        }
        for (var j = st.timers.length - 1; j >= 0; j--) {
          var h = st.timers[j]; h.acc += dt * 1000 * st.speed;
          if (h.acc >= h.ms) { h.acc -= h.ms; h.fn(); if (h.dead) st.timers.splice(j, 1); }
        }
      }
      if (st.packets.length || st.timers.length) st.raf = requestAnimationFrame(tick);
    }
    function finish(k, i) { st.packets.splice(i, 1); k.el.remove(); if (k.cb) k.cb(k.last); }
    function clearRun() { st.timers.length = 0; st.packets.forEach(function (k) { k.el.remove(); }); st.packets.length = 0; }

    /* ---------- steps ---------- */
    function renderTimeline() {
      tl.innerHTML = '<div class="h"><span>In this lesson</span><span>Step ' + (st.step + 1) + ' of ' + L.steps.length + '</span></div><ol class="iso-steps">' + L.steps.map(function (s, i) {
        return '<li class="' + (i === st.step ? 'cur' : st.done[i] ? 'done' : '') + '"><button type="button" data-s="' + i + '" aria-label="Step ' + (i + 1) + ': ' + esc(s.t) + '"' + (i === st.step ? ' aria-current="step"' : '') + '><span class="dot">' + (st.done[i] && i !== st.step ? '✓' : i + 1) + '</span><span>' + esc(s.t) + '</span></button></li>';
      }).join('') + '</ol>';
    }
    function renderGuide() {
      var s = L.steps[st.step];
      guide.innerHTML = '<div class="eb"><span>Step ' + (st.step + 1) + ' / ' + L.steps.length + '</span><span>' + esc(s.tag || 'Concept') + '</span></div><h2>' + esc(s.title) + '</h2><div class="body">' + s.body + '</div>' +
        (s.tip ? '<div class="iso-callout"><div><b>Good to know</b>' + s.tip + '</div></div>' : '') +
        (s.trap ? '<div class="iso-callout warn"><div><b>Common mistake</b>' + s.trap + '</div></div>' : '') +
        (s.changed ? '<ul class="iso-changes">' + s.changed.map(function (c) { var m = c[0] === '-'; return '<li class="' + (m ? 'minus' : '') + '">' + (m ? c.slice(1) : c) + '</li>'; }).join('') + '</ul>' : '') +
        '<div class="iso-nav"><button type="button" data-a="back"' + (st.step === 0 ? ' disabled' : '') + '>← Back</button><button type="button" class="next" data-a="next">' + (st.step === L.steps.length - 1 ? (opts.nextLabel || 'Finish') : 'Next: ' + esc(L.steps[st.step + 1].t)) + ' →</button></div>' +
        '<div class="iso-keys"><kbd>←</kbd> <kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> pause</div>';
      goals.innerHTML = '<h3>You will learn</h3><ul>' + (L.goals || []).map(function (g) { var hit = st.done[g[1]] || g[1] <= st.step; return '<li class="' + (hit ? 'hit' : '') + '"><i>' + (hit ? '✓' : '') + '</i>' + esc(g[0]) + '</li>'; }).join('') + '</ul>';
    }
    function enter() {
      clearRun(); ctx.reset(); var s = L.steps[st.step];
      Object.keys(nodes).forEach(function (id) { ctx.node(id, { down: false, hot: false, bad: false, hidden: !!(s.hide && s.hide.indexOf(id) > -1) }); });
      Object.keys(links).forEach(function (id) { var on = s.links === 'all' || (s.links && s.links.indexOf(id) > -1); ctx.link(id, on ? 'on' : (s.dim && s.dim.indexOf(id) > -1 ? 'dim' : 'off')); });
      if (s.nodes) for (var id in s.nodes) ctx.node(id, s.nodes[id]);
      if (s.chips) for (var k in s.chips) ctx.chip(k, s.chips[k][0], s.chips[k][1]);
      ctx.note(s.note || '');
      if (s.enter) s.enter(ctx);
      st.done[st.step] = 1; store.set(key, JSON.stringify(st.done));
      renderTimeline(); renderGuide(); ctx.say('Step ' + (st.step + 1) + ': ' + s.title);
      if (opts.onStep) opts.onStep(st.step);
    }
    function go(i) { if (i < 0 || i >= L.steps.length) { if (i >= L.steps.length && opts.onFinish) opts.onFinish(); return; } st.step = i; enter(); }

    /* ---------- controls ---------- */
    if (tryEl) {
      tryEl.innerHTML = '<span class="lbl">Try it</span>';
      L.controls.forEach(function (c) {
        if (c.type === 'btn') { var b = document.createElement('button'); b.type = 'button'; b.textContent = c.label; b.onclick = function () { c.run(ctx, st.vals); }; tryEl.appendChild(b); }
        else if (c.type === 'range') {
          var lab = document.createElement('label'), out = document.createElement('output'), inp = document.createElement('input');
          inp.type = 'range'; inp.min = c.min; inp.max = c.max; inp.step = c.step || 1; inp.value = c.value; st.vals[c.id] = +c.value; out.textContent = c.fmt ? c.fmt(+c.value) : c.value;
          inp.oninput = function () { st.vals[c.id] = +inp.value; out.textContent = c.fmt ? c.fmt(+inp.value) : inp.value; if (c.on) c.on(ctx, +inp.value); };
          lab.appendChild(document.createTextNode(c.label)); lab.appendChild(inp); lab.appendChild(out); tryEl.appendChild(lab);
        } else if (c.type === 'seg') {
          var box = document.createElement('span'); box.style.cssText = 'display:inline-flex;gap:6px;align-items:center'; box.appendChild(document.createTextNode(c.label + ' '));
          st.vals[c.id] = c.value;
          c.opts.forEach(function (o) { var b = document.createElement('button'); b.type = 'button'; b.textContent = o[1]; b.className = o[0] === c.value ? 'on' : ''; b.onclick = function () { st.vals[c.id] = o[0]; Array.prototype.forEach.call(box.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); }); if (c.on) c.on(ctx, o[0]); }; box.appendChild(b); });
          tryEl.appendChild(box);
        }
      });
    }

    /* ---------- events ---------- */
    function setPause(p) { st.paused = p; var b = stageCard.querySelector('[data-a=pause]'); b.textContent = p ? '▶ Resume' : '❚❚ Pause'; if (!p) kick(); }
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a],[data-s]'); if (!b) return;
      if (b.dataset.s != null) go(+b.dataset.s);
      else if (b.dataset.a === 'next') go(st.step + 1);
      else if (b.dataset.a === 'back') go(st.step - 1);
      else if (b.dataset.a === 'replay') enter();
      else if (b.dataset.a === 'pause') setPause(!st.paused);
    });
    function onKey(e) {
      if (!st.alive || e.target.closest('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight') { go(st.step + 1); e.preventDefault(); }
      else if (e.key === 'ArrowLeft') { go(st.step - 1); e.preventDefault(); }
      else if (e.key.toLowerCase() === 'r') enter();
      else if (e.key === ' ' && !e.target.closest('button,a')) { setPause(!st.paused); e.preventDefault(); }
    }
    document.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', function () { if (document.hidden) { st.paused = true; } else { setPause(false); } });

    enter();
    return { destroy: function () { st.alive = false; clearRun(); document.removeEventListener('keydown', onKey); root.innerHTML = ''; }, go: go, ctx: ctx };
  }

  window.IsoStage = { mount: mount };
})();
