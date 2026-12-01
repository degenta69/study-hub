/* Visual Lab stage engine. Components are drawn by shared/components.js with the anatomy kit
   (shared/akit.js) in one isometric camera: azimuth 45°, elevation 30°. On top of that: labelled
   links, travelling packets, live metric chips, an info card, a step timeline, a guide rail and
   "Try it" controls. Lesson format: see ADDING-A-RESOURCE.md, "Visual lessons". */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', T = 40, AK = window.AK, C = window.ISOC;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); };
  var P = { origin: [0, 0], scale: 1, azimuth: 45, elevation: 30 };
  var ICON = {
    users: '<path d="M9 7a3 3 0 1 0 0-.01M3 19c0-3.3 2.7-5 6-5s6 1.7 6 5M16 4.5a3 3 0 0 1 0 5.6M18 14c2 .6 3 2.2 3 5"/>',
    gauge: '<path d="M3 13a9 9 0 0 1 18 0M12 13l4-4"/>', peak: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>', server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/>',
    db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', check: '<path d="M5 12l5 5 9-10"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>', list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>', coin: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/>'
  };
  function icon(name, size) { return '<svg class="vi" width="' + (size || 13) + '" height="' + (size || 13) + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICON[name] || ICON.gauge) + '</svg>'; }
  function el(tag, attrs, parent, text) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; }

  function mount(root, L, opts) {
    opts = opts || {};
    var uid = 'vs-' + L.id, key = 'studyhub-iso-' + L.id;
    var st = { step: 0, paused: false, speed: 1, done: {}, packets: [], timers: [], vals: {}, sim: {}, raf: 0, last: 0, alive: true };
    try { st.done = JSON.parse(store.get(key) || '{}') || {}; } catch (e) { st.done = {}; }

    /* ---------- DOM ---------- */
    root.innerHTML = '';
    var wrap = document.createElement('div'); wrap.className = 'vs-wrap'; root.appendChild(wrap);
    var left = document.createElement('div'), rail = document.createElement('aside'); rail.className = 'vs-rail'; rail.setAttribute('aria-label', 'Lesson guide');
    wrap.appendChild(left); wrap.appendChild(rail);
    var stageCard = document.createElement('section'); stageCard.className = 'vs-stage';
    stageCard.innerHTML = '<div class="vs-hud" role="group" aria-label="Live metrics"></div><div class="vs-tools"><button type="button" class="vs-tool" data-a="replay" title="Replay this step (R)">' + '<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/></svg>' + 'Replay step</button><button type="button" class="vs-tool" data-a="pause" title="Pause traffic (Space)"></button></div><div class="vs-card" hidden></div><div class="vs-svgwrap"></div><div class="vs-note" aria-hidden="true"></div><div class="vs-legend"></div>';
    left.appendChild(stageCard);
    var hud = stageCard.querySelector('.vs-hud'), svgWrap = stageCard.querySelector('.vs-svgwrap'), noteEl = stageCard.querySelector('.vs-note'), cardEl = stageCard.querySelector('.vs-card'), pauseBtn = stageCard.querySelector('[data-a=pause]');
    stageCard.querySelector('.vs-legend').innerHTML = (L.legend || [['req', 'request'], ['ok', 'response'], ['bad', 'failed request']]).map(function (l) { return '<span><i class="lg ' + l[0] + '">' + (l[0] === 'bad' ? '×' : '') + '</i>' + esc(l[1]) + '</span>'; }).join('');
    var tryEl = null;
    if (L.controls && L.controls.length) { tryEl = document.createElement('div'); tryEl.className = 'vs-try'; left.appendChild(tryEl); }
    var tl = document.createElement('section'); tl.className = 'vs-panel vs-timeline'; left.appendChild(tl);
    var guide = document.createElement('section'); guide.className = 'vs-panel vs-guide'; rail.appendChild(guide);
    var goals = document.createElement('section'); goals.className = 'vs-panel vs-goals'; rail.appendChild(goals);
    var live = document.createElement('div'); live.className = 'vs-sr'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite'); root.appendChild(live);

    /* ---------- scene geometry ---------- */
    var nodes = {}, links = {}, defs0 = L.scene.nodes.map(function (raw) {
      var spec = C.KINDS[raw.kind] || C.KINDS.box, n = {};
      for (var k in spec) n[k] = spec[k];
      for (var k2 in raw) n[k2] = raw[k2];
      var a = raw.at[0], b = raw.at[1];
      n.cx = (b + a / 2) * T; n.cy = (b - a / 2) * T;
      if (raw.size) { n.w *= raw.size; n.d *= raw.size; }
      return n;
    });
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    function grow(p) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    defs0.forEach(function (n) { [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (s) { grow(AK.iso([n.cx + s[0] * n.w / 2, n.cy + s[1] * n.d / 2, 0], P)); grow(AK.iso([n.cx + s[0] * n.w / 2, n.cy + s[1] * n.d / 2, n.h + 34], P)); }); });
    var zones = (L.scene.zones || []).map(function (z) {
      var xs = [], ys = []; z.nodes.forEach(function (id) { var n = defs0.filter(function (q) { return q.id === id; })[0]; if (n) { xs.push(n.cx - n.w / 2, n.cx + n.w / 2); ys.push(n.cy - n.d / 2, n.cy + n.d / 2); } });
      var pad = z.pad || 16, plan = { x: Math.min.apply(null, xs) - pad, y: Math.min.apply(null, ys) - pad, w: 0, d: 0, r: 14 };
      plan.w = Math.max.apply(null, xs) + pad - plan.x; plan.d = Math.max.apply(null, ys) + pad - plan.y;
      [[plan.x, plan.y], [plan.x + plan.w, plan.y], [plan.x + plan.w, plan.y + plan.d + 20], [plan.x, plan.y + plan.d + 20]].forEach(function (q) { grow(AK.iso([q[0], q[1], 0], P)); });
      return { plan: plan, label: z.label, id: z.id };
    });
    var vb = [minX - 60, minY - 50 - (L.padTop || 0), maxX - minX + 120 + (L.padRight || 0), maxY - minY + 110 + (L.padTop || 0)];
    var svg = el('svg', { 'class': 'vs-svg', viewBox: vb.map(Math.round).join(' '), role: 'img', 'aria-label': L.alt || L.title, preserveAspectRatio: 'xMidYMid meet' }, svgWrap);
    var defs = el('defs', {}, svg);
    defs.innerHTML = C.defs(uid) +
      '<pattern id="' + uid + '-pat" patternUnits="userSpaceOnUse" width="' + T / 2 + '" height="' + T / 2 + '" patternTransform="' + gridMatrix() + '"><path d="M0 0H' + T / 2 + 'M0 0V' + T / 2 + '" class="vs-gridline"/></pattern>' +
      '<radialGradient id="' + uid + '-fade" gradientUnits="userSpaceOnUse" cx="' + (vb[0] + vb[2] / 2) + '" cy="' + (vb[1] + vb[3] / 2) + '" r="' + Math.max(vb[2], vb[3]) * .62 + '"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<mask id="' + uid + '-mask" maskUnits="userSpaceOnUse" x="' + vb[0] + '" y="' + vb[1] + '" width="' + vb[2] + '" height="' + vb[3] + '"><rect x="' + vb[0] + '" y="' + vb[1] + '" width="' + vb[2] + '" height="' + vb[3] + '" fill="url(#' + uid + '-fade)"/></mask>' +
      '<marker id="' + uid + '-arr" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse" markerUnits="strokeWidth"><path d="M1,1.2L9,5L1,8.8Z" class="vs-arrowhead"/></marker>';
    function gridMatrix() { var o = AK.iso([0, 0, 0], P), ex = AK.iso([1, 0, 0], P), ey = AK.iso([0, 1, 0], P); return 'matrix(' + [ex[0] - o[0], ex[1] - o[1], ey[0] - o[0], ey[1] - o[1], o[0], o[1]].map(function (v) { return v.toFixed(4); }).join(' ') + ')'; }
    el('rect', { 'class': 'vs-grid', x: vb[0], y: vb[1], width: vb[2], height: vb[3], fill: 'url(#' + uid + '-pat)', mask: 'url(#' + uid + '-mask)' }, svg);
    var gZones = el('g', {}, svg), gLinks = el('g', {}, svg), gNodes = el('g', {}, svg), gLab = el('g', {}, svg), gPk = el('g', {}, svg);

    zones.forEach(function (z) {
      var g = el('g', { 'class': 'vs-zone', 'data-zone': z.id || '' }, gZones);
      g.innerHTML = '<path class="vs-zone-line" d="' + AK.planOutline(z.plan, 0, P, 6) + '"/>' +
        (z.label ? AK.faceTextSvg(AK.topMatrix([z.plan.x + 10, z.plan.y + z.plan.d + 12], 0, P, 'x'), z.label, { size: 10, tone: 'mid' }).replace('class="iso-face-text"', 'class="vs-zone-text"') : '');
      z.g = g;
    });

    var order = defs0.slice().sort(function (a, b) { return (a.cx + a.cy) - (b.cx + b.cy); });
    order.forEach(function (n) {
      var g = el('g', { 'class': 'vs-node', 'data-id': n.id }, gNodes);
      nodes[n.id] = { def: n, g: g, st: { bar: n.meter ? 0 : null, sub: null }, sig: '' };
      paint(n.id);
    });
    function paint(id) {
      var o = nodes[id], sig = JSON.stringify(o.st); if (sig === o.sig) return; o.sig = sig;
      var r = C.draw(o.def, P, uid, o.st); o.g.innerHTML = r.svg; o.a = r.top;
    }
    function anchor(id) { var n = nodes[id]; return n ? n.a : [0, 0]; }

    L.scene.links.forEach(function (l) {
      var a = anchor(l.a), b = anchor(l.b), dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
      var ca = l.cutA != null ? l.cutA : (l.cut != null ? l.cut : 30), cb = l.cutB != null ? l.cutB : (l.cut != null ? l.cut : 32);
      var p1 = [a[0] + ux * ca, a[1] + uy * ca], p2 = [b[0] - ux * cb, b[1] - uy * cb];
      var line = el('line', { 'class': 'vs-link' + (l.dash ? ' dash' : ''), x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], 'marker-end': l.noArrow ? '' : 'url(#' + uid + '-arr)', 'marker-start': l.both ? 'url(#' + uid + '-arr)' : '' }, gLinks);
      var lbl = null;
      if (l.label) {
        var mx = (p1[0] + p2[0]) / 2 + (l.dx || 0), my = (p1[1] + p2[1]) / 2 + (l.dy || 0), w = l.label.length * 6.4 + 18;
        lbl = el('g', { 'class': 'vs-linklabel', transform: 'translate(' + mx.toFixed(1) + ' ' + my.toFixed(1) + ')' }, gLab);
        lbl.innerHTML = '<rect x="' + (-w / 2) + '" y="-10" width="' + w + '" height="20" rx="10"/><text x="0" y="4">' + esc(l.label) + '</text>';
      }
      links[l.id] = { def: l, line: line, lbl: lbl };
    });

    /* ---------- chips ---------- */
    var chips = {};
    (L.chips || []).forEach(function (c) { var d = document.createElement('div'); d.className = 'vs-chip'; d.innerHTML = '<span>' + icon(c.icon) + esc(c.label) + '</span><b>' + esc(c.init == null ? '–' : c.init) + '</b>'; hud.appendChild(d); chips[c.k] = d; });

    /* ---------- ctx ---------- */
    var ctx = {
      sim: st.sim,
      chip: function (k, v, level) {
        var d = chips[k]; if (!d) return; var b = d.querySelector('b'); if (b.textContent !== String(v)) { b.textContent = v; d.classList.remove('pulse'); void d.offsetWidth; d.classList.add('pulse'); }
        d.classList.remove('good', 'bad', 'warn', 'accent'); if (level) d.classList.add(level);
      },
      node: function (id, o) {
        var n = nodes[id]; if (!n) return; o = o || {};
        ['down', 'hot', 'bad', 'hidden'].forEach(function (k) { if (k in o) n.g.classList.toggle(k, !!o[k]); });
        var ch = false;
        if ('bar' in o && n.def.meter !== undefined) { var v = Math.round(Math.max(0, Math.min(1, o.bar)) * 40) / 40; if (n.st.bar !== v) { n.st.bar = v; ch = true; } }
        if ('bar' in o && (n.def.kind === 'queue' || n.def.kind === 'limiter' || n.def.kind === 'screen' || n.def.kind === 'widget')) { var v2 = Math.round(Math.max(0, Math.min(1, o.bar)) * 40) / 40; if (n.st.bar !== v2) { n.st.bar = v2; ch = true; } }
        if ('sub' in o && n.st.sub !== o.sub) { n.st.sub = o.sub; ch = true; }
        if (ch) paint(id);
      },
      link: function (id, state) { var l = links[id]; if (!l) return; l.line.classList.toggle('off', state === 'off'); l.line.classList.toggle('dim', state === 'dim'); l.line.classList.toggle('hot', state === 'hot'); if (l.lbl) l.lbl.classList.toggle('off', state === 'off'); },
      zone: function (id, state) { zones.forEach(function (z) { if (z.id === id) z.g.classList.toggle('off', state === 'off'); }); },
      note: function (t) { noteEl.textContent = t || ''; noteEl.hidden = !t; },
      card: function (c) { setCard(c); },
      say: function (t) { live.textContent = t; },
      val: function (id) { return st.vals[id]; },
      fx: function (id, kind) { var p = anchor(id), c = el('circle', { 'class': 'vs-fx ' + (kind || 'ok'), cx: p[0], cy: p[1], r: 13 }, gPk); setTimeout(function () { c.remove(); }, 800); },
      send: function (path, kind, cb, mul) {
        if (!path || path.length < 1) return;
        var p = path.map(anchor), g = el('g', { 'class': 'vs-pkt ' + (kind || 'req') }, gPk);
        el('circle', { r: kind === 'shake' ? 6 : 5.5 }, g);
        if (kind === 'bad') el('path', { d: 'M-2.4 -2.4L2.4 2.4M2.4 -2.4L-2.4 2.4' }, g);
        g.setAttribute('transform', 'translate(' + p[0][0] + ' ' + p[0][1] + ')');
        st.packets.push({ pts: p, seg: 0, t: 0, el: g, cb: cb, last: path[path.length - 1], mul: mul || 1 }); kick();
      },
      every: function (ms, fn, opt) { if (reduce && !(opt && opt.always)) return; st.timers.push({ ms: ms, fn: fn, acc: 0 }); kick(); },
      later: function (ms, fn) { var h = { ms: ms, fn: function () { fn(); h.dead = true; }, acc: 0 }; st.timers.push(h); kick(); },
      step: function () { return st.step; }, replay: function () { enter(); },
      reset: function () { for (var k in st.sim) delete st.sim[k]; }
    };

    function setCard(c) {
      if (!c) { cardEl.hidden = true; return; }
      cardEl.hidden = false;
      cardEl.innerHTML = '<div class="vs-card-h">' + icon(c.icon || 'bolt', 14) + esc(c.title) + '</div>' + c.rows.map(function (r, i) { return '<div class="vs-card-r' + (i === c.hi ? ' hi' : '') + '">' + esc(r) + '</div>'; }).join('');
    }

    /* ---------- loop ---------- */
    function kick() { if (!st.raf && st.alive) { st.last = performance.now(); st.raf = requestAnimationFrame(tick); } }
    function tick(now) {
      st.raf = 0; if (!st.alive) return;
      var dt = Math.min(0.05, (now - st.last) / 1000); st.last = now;
      if (!st.paused) {
        var v = 170 * st.speed * (reduce ? 1.8 : 1);
        for (var i = st.packets.length - 1; i >= 0; i--) {
          var k = st.packets[i], a = k.pts[k.seg], b = k.pts[k.seg + 1];
          if (!b) { finish(k, i); continue; }
          var len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; k.t += v * k.mul * dt / len;
          while (k.t >= 1) { k.t -= 1; k.seg++; a = k.pts[k.seg]; b = k.pts[k.seg + 1]; if (!b) break; len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; }
          if (!b) { finish(k, i); continue; }
          k.el.setAttribute('transform', 'translate(' + (a[0] + (b[0] - a[0]) * k.t).toFixed(1) + ' ' + (a[1] + (b[1] - a[1]) * k.t).toFixed(1) + ')');
        }
        for (var j = st.timers.length - 1; j >= 0; j--) { var h = st.timers[j]; h.acc += dt * 1000 * st.speed; if (h.acc >= h.ms) { h.acc -= h.ms; h.fn(); if (h.dead) st.timers.splice(j, 1); } }
      }
      if (st.packets.length || st.timers.length) st.raf = requestAnimationFrame(tick);
    }
    function finish(k, i) { st.packets.splice(i, 1); k.el.remove(); if (k.cb) k.cb(k.last); }
    function clearRun() { st.timers.length = 0; st.packets.forEach(function (k) { k.el.remove(); }); st.packets.length = 0; }

    /* ---------- steps ---------- */
    function renderTimeline() {
      var n = L.steps.length;
      tl.innerHTML = '<div class="vs-tl-h"><span>In this lesson</span><span>Step ' + (st.step + 1) + ' of ' + n + '</span></div><ol class="vs-steps" style="--n:' + n + ';--p:' + (st.step / Math.max(1, n - 1)) + '">' + L.steps.map(function (s, i) {
        var cls = i === st.step ? 'cur' : (i < st.step || st.done[i]) ? 'done' : '';
        return '<li class="' + cls + '"><button type="button" data-s="' + i + '" aria-label="Step ' + (i + 1) + ': ' + esc(s.t) + '"' + (i === st.step ? ' aria-current="step"' : '') + '><span class="dot">' + (i + 1) + '</span><span class="t">' + esc(s.t) + '</span></button></li>';
      }).join('') + '</ol>';
    }
    function renderGuide() {
      var s = L.steps[st.step], tag = (s.tag || 'Concept');
      guide.innerHTML = '<div class="vs-eb"><span>Step ' + (st.step + 1) + ' / ' + L.steps.length + '</span><span class="vs-tag t-' + tag.toLowerCase().replace(/[^a-z]/g, '') + '">' + esc(tag) + '</span></div><h2>' + esc(s.title) + '</h2><div class="vs-body">' + s.body + '</div>' +
        (s.tip ? '<div class="vs-callout"><span class="ic">' + icon('bolt', 15) + '</span><div><b>Good to know</b>' + s.tip + '</div></div>' : '') +
        (s.trap ? '<div class="vs-callout warn"><span class="ic">' + icon('x', 15) + '</span><div><b>Common mistake</b>' + s.trap + '</div></div>' : '') +
        (s.changed ? '<div class="vs-changes"><div class="vs-mini">What changed</div><ul>' + s.changed.map(function (c) { var m = c[0] === '-' ? 'minus' : c[0] === '~' ? 'swap' : 'plus', t = (c[0] === '-' || c[0] === '~' || c[0] === '+') ? c.slice(1) : c; return '<li class="' + m + '"><i>' + (m === 'minus' ? '−' : m === 'swap' ? '~' : '+') + '</i>' + t + '</li>'; }).join('') + '</ul></div>' : '') +
        '<div class="vs-nav"><button type="button" data-a="back"' + (st.step === 0 ? ' disabled' : '') + '>← Back</button><button type="button" class="next" data-a="next"><span>' + (st.step === L.steps.length - 1 ? (opts.nextLabel || 'Finish') : 'Next: ' + esc(L.steps[st.step + 1].t)) + '</span><span aria-hidden="true">→</span></button></div>' +
        '<div class="vs-keys"><kbd>←</kbd> <kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> pause</div>';
      goals.innerHTML = '<h3>You’ll learn</h3><ul>' + (L.goals || []).map(function (g) { var hit = st.done[g[1]] || g[1] <= st.step; return '<li class="' + (hit ? 'hit' : '') + '"><i>' + (hit ? icon('check', 12) : '') + '</i>' + esc(g[0]) + '</li>'; }).join('') + '</ul>';
    }
    function enter() {
      clearRun(); ctx.reset(); var s = L.steps[st.step];
      Object.keys(nodes).forEach(function (id) { ctx.node(id, { down: false, hot: false, bad: false, hidden: !!(s.hide && s.hide.indexOf(id) > -1) }); var kd = nodes[id].def.kind; if (nodes[id].def.meter) ctx.node(id, { bar: 0 }); if (kd === 'screen') ctx.node(id, { bar: 1 }); if (kd === 'widget') ctx.node(id, { bar: 0 }); ctx.node(id, { sub: null }); });
      Object.keys(links).forEach(function (id) { var on = s.links === 'all' || (s.links && s.links.indexOf(id) > -1); ctx.link(id, on ? 'on' : (s.dim && s.dim.indexOf(id) > -1 ? 'dim' : 'off')); });
      zones.forEach(function (z) { z.g.classList.toggle('off', !!(s.hideZones && s.hideZones.indexOf(z.id) > -1)); });
      if (s.nodes) for (var id in s.nodes) ctx.node(id, s.nodes[id]);
      if (s.chips) for (var k in s.chips) ctx.chip(k, s.chips[k][0], s.chips[k][1]);
      ctx.note(s.note || ''); setCard(s.card || null);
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
          var box = document.createElement('span'); box.className = 'seg'; box.appendChild(document.createTextNode(c.label + ' ')); st.vals[c.id] = c.value;
          c.opts.forEach(function (o) { var b = document.createElement('button'); b.type = 'button'; b.textContent = o[1]; b.className = o[0] === c.value ? 'on' : ''; b.onclick = function () { st.vals[c.id] = o[0]; Array.prototype.forEach.call(box.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); }); if (c.on) c.on(ctx, o[0]); }; box.appendChild(b); });
          tryEl.appendChild(box);
        }
      });
    }

    /* ---------- events ---------- */
    function setPause(p) { st.paused = p; pauseBtn.innerHTML = (p ? '<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5l12 7-12 7z"/></svg>Resume' : '<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>Pause'); if (!p) kick(); }
    setPause(false);
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a],[data-s]'); if (!b) return;
      if (b.dataset.s != null) go(+b.dataset.s); else if (b.dataset.a === 'next') go(st.step + 1); else if (b.dataset.a === 'back') go(st.step - 1); else if (b.dataset.a === 'replay') enter(); else if (b.dataset.a === 'pause') setPause(!st.paused);
    });
    function onKey(e) {
      if (!st.alive || e.target.closest('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'ArrowRight') { go(st.step + 1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { go(st.step - 1); e.preventDefault(); }
      else if (e.key.toLowerCase() === 'r') enter(); else if (e.key === ' ' && !e.target.closest('button,a')) { setPause(!st.paused); e.preventDefault(); }
    }
    document.addEventListener('keydown', onKey);
    function onVis() { if (document.hidden) st.paused = true; else setPause(false); }
    document.addEventListener('visibilitychange', onVis);

    enter();
    return { destroy: function () { st.alive = false; clearRun(); document.removeEventListener('keydown', onKey); document.removeEventListener('visibilitychange', onVis); root.innerHTML = ''; }, go: go, ctx: ctx };
  }
  window.IsoStage = { mount: mount, icon: icon };
})();
