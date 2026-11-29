/* Design Studio: an HLD canvas (Visual Lab components on an isometric grid) and an LLD canvas
   (UML class diagrams), each with a rubric that checks the drawing and a reference answer. */
(function () {
  'use strict';
  var AK = window.AK, C = window.ISOC, ST = window.STUDIO, NS = 'http://www.w3.org/2000/svg';
  var T = 40, P = { origin: [0, 0], scale: 1, azimuth: 45, elevation: 30 }, U = Math.SQRT1_2 * Math.sqrt(1.6) * T;
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]; }); };
  var store = { get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var PALETTE = [['users', 'Users'], ['phone', 'Mobile app'], ['laptop', 'Web client'], ['dns', 'DNS'], ['cdn', 'CDN'], ['lb', 'Load balancer'], ['server', 'Service'], ['cache', 'Cache'], ['db', 'Database'], ['queue', 'Queue'], ['broker', 'Log / Kafka'], ['worker', 'Worker'], ['limiter', 'Rate limiter'], ['breaker', 'Circuit breaker'], ['bank', 'External API'], ['vault', 'Custodian'], ['mail', 'Email / SMS'], ['dlq', 'Dead letters']];
  var REL = { extends: 'extends', implements: 'implements', has: 'has (composition)', agg: 'has (aggregation)', uses: 'uses' };

  var S = { mode: 'hld', pid: null, view: 'mine', sel: null, connect: false, design: null };
  function problems() { return ST[S.mode]; }
  function prob() { return problems().filter(function (p) { return p.id === S.pid; })[0] || problems()[0]; }
  function key() { return 'studio:' + S.mode + ':' + prob().id; }
  function blank() { return S.mode === 'hld' ? { nodes: [], links: [] } : { classes: [], rels: [] }; }
  function load() { S.design = store.get(key()) || blank(); S.sel = null; S.connect = false; }
  function save() { if (S.view === 'mine') store.set(key(), S.design); renderRubric(); }
  function shown() { return S.view === 'ref' ? prob().ref : S.design; }
  var uid = 1; function nid(p) { return p + (Date.now().toString(36)) + (uid++); }

  /* ---------------- brief + rubric ---------------- */
  function renderBrief() {
    var p = prob(), fk = 'studio:frame:' + S.mode + ':' + p.id, fr = store.get(fk) || {};
    var list = function (t, a) { return a && a.length ? '<h3>' + t + '</h3><ul>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : ''; };
    $('#brief').innerHTML = '<h2>' + esc(p.title) + '<span class="pill">' + esc(p.level) + '</span></h2><p style="margin:0;color:var(--ink2)">' + esc(p.prompt) + '</p>' +
      list('Functional', p.functional) + list(S.mode === 'hld' ? 'Non-functional' : 'Constraints', p.nonfunctional || p.notes) + list('Scale', p.scale) +
      '<h3>Interview framework</h3><ul class="checks framework">' + (S.mode === 'hld' ? ST.frame : ['Clarify the use cases', 'List the entities (nouns) and actions (verbs)', 'Draw classes, interfaces and relationships', 'Apply patterns where change is likely', 'Walk through one use case end to end', 'Discuss concurrency, errors and extension']).map(function (x, i) { return '<li><input type="checkbox" data-fr="' + i + '"' + (fr[i] ? ' checked' : '') + '><span>' + esc(x) + '</span></li>'; }).join('') + '</ul>' +
      '<details class="fu"><summary>Follow-up questions</summary><ul>' + p.followups.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></details>';
    $('#brief').onchange = function (e) { var i = e.target.dataset.fr; if (i == null) return; fr[i] = e.target.checked; store.set(fk, fr); };
  }
  function renderRubric() {
    var p = prob(), d = shown(), mk = 'studio:rub:' + S.mode + ':' + p.id, man = store.get(mk) || {}, done = 0;
    var rows = p.rubric.map(function (r, i) {
      if (r.auto) { var ok = false; try { ok = !!r.auto(d); } catch (e) {} if (ok) done++; return '<li class="auto' + (ok ? ' ok' : '') + '"><i>' + (ok ? '✓' : '') + '</i><span>' + esc(r.t) + '<small>checked from your drawing</small></span></li>'; }
      if (man[i]) done++; return '<li><input type="checkbox" data-rb="' + i + '"' + (man[i] ? ' checked' : '') + '><span>' + esc(r.t) + '<small style="display:block;color:var(--soft);font-size:11px">tick when you have explained it</small></span></li>';
    });
    var pct = Math.round(done / p.rubric.length * 100);
    $('#rubric').innerHTML = '<h2>Rubric</h2><div class="score">' + done + '<small> / ' + p.rubric.length + '</small></div><div class="meter"><i style="width:' + pct + '%"></i></div><p style="margin:0 0 6px;color:var(--soft);font-size:12px">' + (S.view === 'ref' ? 'Scoring the reference answer.' : pct >= 85 ? 'Strong answer. Now rehearse the follow-ups out loud.' : pct >= 50 ? 'Good shape. Look at what is still open.' : 'Start with the main request path, then add the parts that make it scale and survive failure.') + '</p><ul class="checks">' + rows.join('') + '</ul>' +
      '<h3>How to use it</h3><ul><li>Talk through the framework on the left while you draw.</li><li>Every component and arrow you add should answer a requirement.</li><li>Then open <b>Reference</b> and compare: what did you miss, and what did you do differently on purpose?</li></ul>';
    $('#rubric').onchange = function (e) { var i = e.target.dataset.rb; if (i == null) return; man[i] = e.target.checked; store.set(mk, man); renderRubric(); };
  }

  /* ---------------- HLD canvas ---------------- */
  var hsvg = null, drag = null;
  function nodeOf(n) {
    var spec = C.KINDS[n.kind] || C.KINDS.box, o = {}; for (var k in spec) o[k] = spec[k]; for (var k2 in n) o[k2] = n[k2];
    o.cx = (n.at[1] + n.at[0] / 2) * T; o.cy = (n.at[1] - n.at[0] / 2) * T; return o;
  }
  function gridMatrix() { var o = AK.iso([0, 0, 0], P), ex = AK.iso([1, 0, 0], P), ey = AK.iso([0, 1, 0], P); return 'matrix(' + [ex[0] - o[0], ex[1] - o[1], ey[0] - o[0], ey[1] - o[1], o[0], o[1]].join(' ') + ')'; }
  function hldMount() {
    $('#canvas').innerHTML = '<div class="vs-wrap vs-free"><svg class="hld-svg" viewBox="' + [-2 * U, -2.6 * U, 23.5 * U, 15.4 * U].map(Math.round).join(' ') + '" role="img" aria-label="System design canvas"></svg></div>';
    hsvg = $('#canvas svg');
    hsvg.addEventListener('pointerdown', hldDown); hsvg.addEventListener('pointermove', hldMove); hsvg.addEventListener('pointerup', hldUp); hsvg.addEventListener('pointercancel', hldUp);
  }
  function toAt(ev) { var pt = hsvg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; var q = pt.matrixTransform(hsvg.getScreenCTM().inverse()); return [q.x / U, q.y / U]; }
  function hldRender() {
    var d = shown(), uidp = 'st', nodes = {}, out = '';
    out += '<defs>' + C.defs(uidp) + '<pattern id="st-pat" patternUnits="userSpaceOnUse" width="20" height="20" patternTransform="' + gridMatrix() + '"><path d="M0 0H20M0 0V20" class="vs-gridline"/></pattern><marker id="st-arr" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse" markerUnits="strokeWidth"><path d="M1,1.2L9,5L1,8.8Z" class="vs-arrowhead"/></marker></defs>';
    out += '<rect x="' + (-2 * U) + '" y="' + (-2.6 * U) + '" width="' + 23.5 * U + '" height="' + 15.4 * U + '" fill="url(#st-pat)" class="bgrect"/>';
    var drawn = d.nodes.map(function (n) { var o = nodeOf(n), r = C.draw(o, P, uidp, {}); nodes[n.id] = r.top; return { id: n.id, depth: o.cx + o.cy, svg: r.svg }; });
    var ls = '', lb = '';
    d.links.forEach(function (l, i) {
      var a = nodes[l.a], b = nodes[l.b]; if (!a || !b) return;
      var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, p1 = [a[0] + ux * 30, a[1] + uy * 30], p2 = [b[0] - ux * 32, b[1] - uy * 32];
      var sel = S.sel && S.sel.t === 'link' && S.sel.i === i;
      ls += '<line class="vs-link' + (l.dash ? ' dash' : '') + (sel ? ' sel' : '') + '" x1="' + p1[0] + '" y1="' + p1[1] + '" x2="' + p2[0] + '" y2="' + p2[1] + '" marker-end="url(#st-arr)"' + (l.both ? ' marker-start="url(#st-arr)"' : '') + '/><line class="hit" data-link="' + i + '" x1="' + p1[0] + '" y1="' + p1[1] + '" x2="' + p2[0] + '" y2="' + p2[1] + '"/>';
      if (l.label) { var mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2, w = l.label.length * 6.4 + 18; lb += '<g class="vs-linklabel" transform="translate(' + mx + ' ' + my + ')" data-link="' + i + '"><rect x="' + (-w / 2) + '" y="-10" width="' + w + '" height="20" rx="10"/><text x="0" y="4">' + esc(l.label) + '</text></g>'; }
    });
    drawn.sort(function (x, y) { return x.depth - y.depth; });
    out += '<g>' + ls + '</g><g>' + drawn.map(function (n) { var sel = S.sel && S.sel.t === 'node' && S.sel.id === n.id; return '<g class="vs-node' + (sel ? ' sel' : '') + '" data-node="' + n.id + '">' + n.svg + '</g>'; }).join('') + '</g><g>' + lb + '</g>';
    if (!d.nodes.length) out += '<text x="' + 9 * U + '" y="' + 5 * U + '" text-anchor="middle" style="font:700 14px var(--mono);fill:var(--ink2)">Add components from the toolbar, drag them into place, then connect them.</text>';
    hsvg.innerHTML = out;
    $('#canvas').classList.toggle('connecting', S.connect);
    var bn = $('#canvas .banner'); if (bn) bn.remove();
    if (S.view === 'ref') $('#canvas').insertAdjacentHTML('afterbegin', '<div class="banner">Reference answer: one good design, not the only one</div>');
  }
  function hldDown(ev) {
    var g = ev.target.closest('[data-node]'), lk = ev.target.closest('[data-link]'), d = shown();
    if (g) {
      var id = g.dataset.node;
      if (S.view === 'mine' && (S.connect || ev.shiftKey) && S.sel && S.sel.t === 'node' && S.sel.id !== id) { S.design.links.push({ a: S.sel.id, b: id, label: '' }); S.connect = false; S.sel = { t: 'link', i: S.design.links.length - 1 }; save(); render(); return; }
      S.sel = { t: 'node', id: id };
      if (S.view === 'mine') { var n = d.nodes.filter(function (x) { return x.id === id; })[0], at = toAt(ev); drag = { n: n, off: [at[0] - n.at[0], at[1] - n.at[1]], moved: false }; hsvg.setPointerCapture(ev.pointerId); }
      render(); return;
    }
    if (lk) { S.sel = { t: 'link', i: +lk.dataset.link }; render(); return; }
    S.sel = null; S.connect = false; render();
  }
  var raf = 0;
  function hldMove(ev) {
    if (!drag) return; var at = toAt(ev), q = 0.25;
    drag.n.at = [Math.round((at[0] - drag.off[0]) / q) * q, Math.round((at[1] - drag.off[1]) / q) * q]; drag.moved = true;
    if (!raf) raf = requestAnimationFrame(function () { raf = 0; hldRender(); });
  }
  function hldUp() { if (drag && drag.moved) save(); drag = null; }
  function freeSpot() {
    var d = S.design;
    for (var b = 1; b < 12; b += 3.2) for (var a = 1; a < 20; a += 4) { if (!d.nodes.some(function (n) { return Math.hypot(n.at[0] - a, n.at[1] - b) < 2.8; })) return [a, b]; }
    return [Math.random() * 16, Math.random() * 9];
  }

  /* ---------------- LLD canvas ---------------- */
  var lsvg = null, ldrag = null, LW = 1100, LH = 720;
  function boxOf(c) {
    var lines = [c.name].concat(c.fields, c.methods), w = Math.max(150, Math.max.apply(null, lines.map(function (s) { return s.length; })) * 7.3 + 28);
    var head = c.kind === 'class' ? 32 : 44, h = head + Math.max(1, c.fields.length) * 17 + 10 + Math.max(1, c.methods.length) * 17 + 10;
    return { x: c.x, y: c.y, w: w, h: h, head: head };
  }
  function lldMount() {
    $('#canvas').innerHTML = '<div class="lld-wrap"><svg class="lld-svg" style="width:max(100%,900px);height:auto" viewBox="0 0 ' + LW + ' ' + LH + '" role="img" aria-label="Class diagram canvas"></svg></div>';
    lsvg = $('#canvas svg');
    lsvg.addEventListener('pointerdown', lldDown); lsvg.addEventListener('pointermove', lldMove); lsvg.addEventListener('pointerup', function () { if (ldrag && ldrag.moved) save(); ldrag = null; });
  }
  function edgePoint(b, tx, ty) { var cx = b.x + b.w / 2, cy = b.y + b.h / 2, dx = tx - cx, dy = ty - cy; if (!dx && !dy) return [cx, cy]; var s = Math.min(Math.abs((b.w / 2) / (dx || 1e-9)), Math.abs((b.h / 2) / (dy || 1e-9))); return [cx + dx * s, cy + dy * s]; }
  function lldRender() {
    var d = shown(), boxes = {}, out = '<defs><marker id="m-tri" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="13" markerHeight="13" orient="auto" markerUnits="userSpaceOnUse"><path d="M1 1L11 6L1 11Z" class="mk-hollow"/></marker><marker id="m-arrow" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="11" markerHeight="11" orient="auto" markerUnits="userSpaceOnUse"><path d="M1 1L11 6L1 11" fill="none" stroke="currentColor" style="stroke:var(--ink);stroke-width:1.5"/></marker><marker id="m-dfill" viewBox="0 0 16 10" refX="1" refY="5" markerWidth="17" markerHeight="11" orient="auto" markerUnits="userSpaceOnUse"><path d="M1 5L8 1L15 5L8 9Z" class="mk-fill"/></marker><marker id="m-dhollow" viewBox="0 0 16 10" refX="1" refY="5" markerWidth="17" markerHeight="11" orient="auto" markerUnits="userSpaceOnUse"><path d="M1 5L8 1L15 5L8 9Z" class="mk-hollow"/></marker></defs>';
    d.classes.forEach(function (c) { boxes[c.id] = boxOf(c); });
    d.rels.forEach(function (r, i) {
      var A = boxes[r.a], B = boxes[r.b]; if (!A || !B) return;
      var p1 = edgePoint(A, B.x + B.w / 2, B.y + B.h / 2), p2 = edgePoint(B, A.x + A.w / 2, A.y + A.h / 2), sel = S.sel && S.sel.t === 'rel' && S.sel.i === i;
      var start = r.type === 'has' ? 'url(#m-dfill)' : r.type === 'agg' ? 'url(#m-dhollow)' : '', end = r.type === 'extends' || r.type === 'implements' ? 'url(#m-tri)' : r.type === 'uses' ? 'url(#m-arrow)' : '';
      out += '<line class="rel' + (r.type === 'implements' || r.type === 'uses' ? ' dash' : '') + (sel ? ' sel' : '') + '" x1="' + p1[0] + '" y1="' + p1[1] + '" x2="' + p2[0] + '" y2="' + p2[1] + '"' + (start ? ' marker-start="' + start + '"' : '') + (end ? ' marker-end="' + end + '"' : '') + '/><line class="relhit" data-rel="' + i + '" x1="' + p1[0] + '" y1="' + p1[1] + '" x2="' + p2[0] + '" y2="' + p2[1] + '"/>';
    });
    d.classes.forEach(function (c) {
      var b = boxes[c.id], sel = S.sel && S.sel.t === 'cls' && S.sel.id === c.id, y = b.y, g = '';
      g += '<rect class="box" x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="6"/><rect class="head" x="' + (b.x + 1) + '" y="' + (b.y + 1) + '" width="' + (b.w - 2) + '" height="' + (b.head - 1) + '" rx="5"/>';
      if (c.kind !== 'class') g += '<text class="stereo" x="' + (b.x + b.w / 2) + '" y="' + (y + 15) + '">«' + c.kind + '»</text>';
      g += '<text class="name" x="' + (b.x + b.w / 2) + '" y="' + (y + b.head - 11) + '">' + esc(c.name) + '</text>';
      y += b.head; g += '<line x1="' + b.x + '" y1="' + y + '" x2="' + (b.x + b.w) + '" y2="' + y + '"/>';
      (c.fields.length ? c.fields : ['']).forEach(function (f, i) { g += '<text x="' + (b.x + 10) + '" y="' + (y + 17 + i * 17) + '">' + esc(f) + '</text>'; });
      y += Math.max(1, c.fields.length) * 17 + 10; g += '<line x1="' + b.x + '" y1="' + y + '" x2="' + (b.x + b.w) + '" y2="' + y + '"/>';
      (c.methods.length ? c.methods : ['']).forEach(function (m, i) { g += '<text x="' + (b.x + 10) + '" y="' + (y + 17 + i * 17) + '">' + esc(m) + '</text>'; });
      out += '<g class="cls ' + c.kind + (sel ? ' sel' : '') + '" data-cls="' + c.id + '">' + g + '</g>';
    });
    if (!d.classes.length) out += '<text x="' + LW / 2 + '" y="' + LH / 2 + '" text-anchor="middle" style="font:700 14px var(--mono);fill:var(--ink2)">Add classes and interfaces from the toolbar, then relate them in the editor below.</text>';
    lsvg.innerHTML = out;
    var bn = $('#canvas .banner'); if (bn) bn.remove();
    if (S.view === 'ref') $('#canvas').insertAdjacentHTML('afterbegin', '<div class="banner">Reference answer: one good design, not the only one</div>');
  }
  function lpt(ev) { var pt = lsvg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; return pt.matrixTransform(lsvg.getScreenCTM().inverse()); }
  function lldDown(ev) {
    var g = ev.target.closest('[data-cls]'), r = ev.target.closest('[data-rel]');
    if (g) { var c = shown().classes.filter(function (x) { return x.id === g.dataset.cls; })[0]; S.sel = { t: 'cls', id: c.id }; if (S.view === 'mine') { var p = lpt(ev); ldrag = { c: c, off: [p.x - c.x, p.y - c.y], moved: false }; lsvg.setPointerCapture(ev.pointerId); } render(); return; }
    if (r) { S.sel = { t: 'rel', i: +r.dataset.rel }; render(); return; }
    S.sel = null; render();
  }
  function lldMove(ev) { if (!ldrag) return; var p = lpt(ev); ldrag.c.x = Math.max(0, Math.round((p.x - ldrag.off[0]) / 10) * 10); ldrag.c.y = Math.max(0, Math.round((p.y - ldrag.off[1]) / 10) * 10); ldrag.moved = true; if (!raf) raf = requestAnimationFrame(function () { raf = 0; lldRender(); }); }

  function tsCode(d) {
    var by = {}; d.classes.forEach(function (c) { by[c.id] = c; });
    var clean = function (s) { return s.replace(/^[+\-#~]\s*/, ''); };
    var vis = function (s) { return s[0] === '-' ? 'private ' : s[0] === '#' ? 'protected ' : ''; };
    return d.classes.map(function (c) {
      var name = c.name.replace(/\s+/g, ''), ext = d.rels.filter(function (r) { return r.a === c.id && r.type === 'extends'; }).map(function (r) { return by[r.b] && by[r.b].name.replace(/\s+/g, ''); }), imp = d.rels.filter(function (r) { return r.a === c.id && r.type === 'implements'; }).map(function (r) { return by[r.b] && by[r.b].name.replace(/\s+/g, ''); });
      if (c.kind === 'enum') return 'export enum ' + name + ' {\n' + c.fields.map(function (f) { return '  ' + clean(f) + ','; }).join('\n') + '\n}';
      if (c.kind === 'interface') return 'export interface ' + name + (ext.length ? ' extends ' + ext.join(', ') : '') + ' {\n' + c.fields.map(function (f) { return '  ' + clean(f) + ';'; }).concat(c.methods.map(function (m) { var s = clean(m); return '  ' + (/\)\s*:/.test(s) ? s : s.replace(/\)\s*$/, '): void')) + ';'; })).join('\n') + '\n}';
      var head = 'export ' + (c.kind === 'abstract' ? 'abstract ' : '') + 'class ' + name + (ext.length ? ' extends ' + ext[0] : '') + (imp.length ? ' implements ' + imp.join(', ') : '') + ' {';
      var body = c.fields.map(function (f) { return '  ' + vis(f) + clean(f) + ';'; }).concat(c.methods.map(function (m) { var s = clean(m); if (!/\(/.test(s)) s += '()'; if (!/\)\s*:/.test(s)) s = s.replace(/\)\s*$/, '): void'); return '  ' + vis(m) + s.replace(/\(\.\.\.\)/, '(...args: unknown[])') + ' {\n    throw new Error(\'not implemented\');\n  }'; }));
      return head + '\n' + body.join('\n') + '\n}';
    }).join('\n\n');
  }

  /* ---------------- toolbar + editor ---------------- */
  function renderPalette() {
    var ro = S.view === 'ref';
    if (S.mode === 'hld') $('#palette').innerHTML = '<span class="lbl">Add</span>' + PALETTE.map(function (p) { return '<button type="button" data-add="' + p[0] + '"' + (ro ? ' disabled' : '') + '>' + p[1] + '</button>'; }).join('');
    else $('#palette').innerHTML = '<span class="lbl">Add</span>' + [['class', 'Class'], ['interface', 'Interface'], ['abstract', 'Abstract class'], ['enum', 'Enum']].map(function (p) { return '<button type="button" data-addc="' + p[0] + '"' + (ro ? ' disabled' : '') + '>' + p[1] + '</button>'; }).join('');
  }
  function renderEditor() {
    var e = $('#editor'), d = shown(), ro = S.view === 'ref';
    if (!S.sel) { e.innerHTML = '<span class="hint">' + (S.mode === 'hld' ? 'Click a component to rename it, change its kind or connect it. Shift-click a second component to draw an arrow. Delete removes the selection.' : 'Click a class to edit its members or relate it to another class. Drag to arrange.') + '</span>'; return; }
    if (S.sel.t === 'node') {
      var n = d.nodes.filter(function (x) { return x.id === S.sel.id; })[0]; if (!n) { S.sel = null; return renderEditor(); }
      e.innerHTML = '<b>Component</b> <input id="eLabel" value="' + esc(n.label) + '" placeholder="name" ' + (ro ? 'disabled' : '') + '> <input id="eSub" value="' + esc(n.sub || '') + '" placeholder="detail (optional)" ' + (ro ? 'disabled' : '') + '> <select id="eKind" ' + (ro ? 'disabled' : '') + '>' + PALETTE.map(function (p) { return '<option value="' + p[0] + '"' + (p[0] === n.kind ? ' selected' : '') + '>' + p[1] + '</option>'; }).join('') + '</select>' +
        (ro ? '' : ' <button type="button" class="btn' + (S.connect ? ' on' : '') + '" id="eConnect">' + (S.connect ? 'Click the target…' : 'Connect to…') + '</button> <button type="button" class="btn" id="eDel">Delete</button>');
    } else if (S.sel.t === 'link') {
      var l = d.links[S.sel.i]; if (!l) { S.sel = null; return renderEditor(); }
      e.innerHTML = '<b>Arrow</b> <input id="lLabel" value="' + esc(l.label || '') + '" placeholder="what travels here, e.g. GET /feed" ' + (ro ? 'disabled' : '') + ' style="min-width:260px"> <label><input type="checkbox" id="lDash"' + (l.dash ? ' checked' : '') + (ro ? ' disabled' : '') + '> async / dashed</label> <label><input type="checkbox" id="lBoth"' + (l.both ? ' checked' : '') + (ro ? ' disabled' : '') + '> two-way</label>' + (ro ? '' : ' <button type="button" class="btn" id="lFlip">Flip</button> <button type="button" class="btn" id="lDel">Delete</button>');
    } else if (S.sel.t === 'cls') {
      var c = d.classes.filter(function (x) { return x.id === S.sel.id; })[0]; if (!c) { S.sel = null; return renderEditor(); }
      var others = d.classes.filter(function (x) { return x.id !== c.id; });
      e.innerHTML = '<div class="col"><b>Class</b><input id="cName" value="' + esc(c.name) + '" ' + (ro ? 'disabled' : '') + '><select id="cKind" ' + (ro ? 'disabled' : '') + '>' + ['class', 'interface', 'abstract', 'enum'].map(function (k) { return '<option' + (k === c.kind ? ' selected' : '') + '>' + k + '</option>'; }).join('') + '</select>' + (ro ? '' : '<button type="button" class="btn" id="cDel">Delete class</button>') + '</div>' +
        '<div class="col"><b>' + (c.kind === 'enum' ? 'Values' : 'Fields') + '</b> <span class="hint">one per line, e.g. - spots: Spot[]</span><textarea id="cFields" ' + (ro ? 'disabled' : '') + '>' + esc(c.fields.join('\n')) + '</textarea></div>' +
        '<div class="col"><b>Methods</b> <span class="hint">e.g. + park(v: Vehicle): Ticket</span><textarea id="cMethods" ' + (ro ? 'disabled' : '') + '>' + esc(c.methods.join('\n')) + '</textarea></div>' +
        (ro || !others.length ? '' : '<div class="col"><b>Relate</b><select id="rType">' + Object.keys(REL).map(function (k) { return '<option value="' + k + '">' + c.name + ' ' + REL[k] + '…</option>'; }).join('') + '</select><select id="rTo">' + others.map(function (o) { return '<option value="' + o.id + '">' + esc(o.name) + '</option>'; }).join('') + '</select><button type="button" class="btn" id="rAdd">Add relationship</button></div>');
    } else if (S.sel.t === 'rel') {
      var r = d.rels[S.sel.i]; if (!r) { S.sel = null; return renderEditor(); }
      var nm = function (id) { var x = d.classes.filter(function (k) { return k.id === id; })[0]; return x ? x.name : '?'; };
      e.innerHTML = '<b>Relationship</b> <span>' + esc(nm(r.a)) + '</span> <select id="rT" ' + (ro ? 'disabled' : '') + '>' + Object.keys(REL).map(function (k) { return '<option value="' + k + '"' + (k === r.type ? ' selected' : '') + '>' + REL[k] + '</option>'; }).join('') + '</select> <span>' + esc(nm(r.b)) + '</span>' + (ro ? '' : ' <button type="button" class="btn" id="rFlip">Flip</button> <button type="button" class="btn" id="rDel">Delete</button>');
    }
  }
  $('#palette').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || S.view !== 'mine') return;
    if (b.dataset.add) { var lab = PALETTE.filter(function (p) { return p[0] === b.dataset.add; })[0][1]; var n = { id: nid('n'), kind: b.dataset.add, at: freeSpot(), label: lab }; S.design.nodes.push(n); S.sel = { t: 'node', id: n.id }; }
    if (b.dataset.addc) { var k = b.dataset.addc, cnt = S.design.classes.length; var c = { id: nid('c'), name: k === 'interface' ? 'NewInterface' : k === 'enum' ? 'NewEnum' : 'NewClass', kind: k, x: 30 + (cnt % 4) * 260, y: 30 + Math.floor(cnt / 4) * 220, fields: k === 'enum' ? ['VALUE_A', 'VALUE_B'] : [], methods: [] }; S.design.classes.push(c); S.sel = { t: 'cls', id: c.id }; }
    save(); render();
  });
  $('#editor').addEventListener('input', function (e) {
    if (S.view !== 'mine' || !S.sel) return; var d = S.design, t = e.target.id;
    if (S.sel.t === 'node') { var n = d.nodes.filter(function (x) { return x.id === S.sel.id; })[0]; if (t === 'eLabel') n.label = e.target.value; if (t === 'eSub') n.sub = e.target.value; if (t === 'eKind') n.kind = e.target.value; hldRender(); }
    if (S.sel.t === 'link') { var l = d.links[S.sel.i]; if (t === 'lLabel') l.label = e.target.value; if (t === 'lDash') l.dash = e.target.checked; if (t === 'lBoth') l.both = e.target.checked; hldRender(); }
    if (S.sel.t === 'cls') { var c = d.classes.filter(function (x) { return x.id === S.sel.id; })[0]; if (t === 'cName') c.name = e.target.value; if (t === 'cKind') c.kind = e.target.value; if (t === 'cFields') c.fields = e.target.value.split('\n').filter(function (s) { return s.trim(); }); if (t === 'cMethods') c.methods = e.target.value.split('\n').filter(function (s) { return s.trim(); }); lldRender(); }
    if (S.sel.t === 'rel' && t === 'rT') { d.rels[S.sel.i].type = e.target.value; lldRender(); }
    save();
  });
  $('#editor').addEventListener('change', function (e) { if (e.target.id === 'eKind' || e.target.id === 'cKind' || e.target.id === 'rT') renderEditor(); });
  $('#editor').addEventListener('click', function (e) {
    var id = e.target.id, d = S.design; if (S.view !== 'mine') return;
    if (id === 'eConnect') { S.connect = !S.connect; render(); }
    if (id === 'eDel') del();
    if (id === 'lDel' || id === 'rDel' || id === 'cDel') del();
    if (id === 'lFlip') { var l = d.links[S.sel.i]; var t = l.a; l.a = l.b; l.b = t; save(); render(); }
    if (id === 'rFlip') { var r = d.rels[S.sel.i]; var t2 = r.a; r.a = r.b; r.b = t2; save(); render(); }
    if (id === 'rAdd') { d.rels.push({ a: S.sel.id, b: $('#rTo').value, type: $('#rType').value }); save(); render(); }
  });
  function del() {
    var d = S.design; if (!S.sel || S.view !== 'mine') return;
    if (S.sel.t === 'node') { d.nodes = d.nodes.filter(function (x) { return x.id !== S.sel.id; }); d.links = d.links.filter(function (l) { return l.a !== S.sel.id && l.b !== S.sel.id; }); }
    if (S.sel.t === 'link') d.links.splice(S.sel.i, 1);
    if (S.sel.t === 'cls') { d.classes = d.classes.filter(function (x) { return x.id !== S.sel.id; }); d.rels = d.rels.filter(function (r) { return r.a !== S.sel.id && r.b !== S.sel.id; }); }
    if (S.sel.t === 'rel') d.rels.splice(S.sel.i, 1);
    S.sel = null; save(); render();
  }
  document.addEventListener('keydown', function (e) { if ((e.key === 'Delete' || e.key === 'Backspace') && !e.target.closest('input,textarea,select') && S.sel) { e.preventDefault(); del(); } if (e.key === 'Escape') { S.connect = false; S.sel = null; render(); } });

  /* ---------------- top bar ---------------- */
  function render() { if (S.mode === 'hld') hldRender(); else lldRender(); renderPalette(); renderEditor(); renderRubric(); }
  function setMode(m) {
    S.mode = m; document.querySelectorAll('[data-mode]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mode === m)); });
    $('#problem').innerHTML = problems().map(function (p) { return '<option value="' + p.id + '">' + esc(p.title) + ' · ' + p.level + '</option>'; }).join('');
    S.pid = (store.get('studio:last:' + m) || problems()[0].id); if (!problems().some(function (p) { return p.id === S.pid; })) S.pid = problems()[0].id;
    $('#problem').value = S.pid; $('#code').hidden = m !== 'lld';
    S.view = 'mine'; setView('mine', true);
    load(); if (m === 'hld') hldMount(); else lldMount(); renderBrief(); render();
    try { history.replaceState(null, '', '#' + m + '/' + S.pid); } catch (e) {}
  }
  function setView(v, quiet) { S.view = v; S.sel = null; S.connect = false; $('#viewMine').classList.toggle('on', v === 'mine'); $('#viewRef').classList.toggle('on', v === 'ref'); if (!quiet) render(); }
  document.querySelectorAll('[data-mode]').forEach(function (b) { b.onclick = function () { setMode(b.dataset.mode); }; });
  $('#problem').onchange = function () { S.pid = this.value; store.set('studio:last:' + S.mode, S.pid); setView('mine', true); load(); renderBrief(); render(); try { history.replaceState(null, '', '#' + S.mode + '/' + S.pid); } catch (e) {} };
  $('#viewMine').onclick = function () { setView('mine'); };
  $('#viewRef').onclick = function () { setView('ref'); };
  $('#copyRef').onclick = function () { if ((S.design.nodes || S.design.classes || []).length && !confirm('Replace your drawing with the reference?')) return; S.design = clone(prob().ref); if (S.mode === 'hld') S.design.nodes.forEach(function (n) { n.id = n.id || nid('n'); }); setView('mine', true); save(); render(); };
  $('#clear').onclick = function () { if (!confirm('Clear your drawing for this problem?')) return; S.design = blank(); setView('mine', true); save(); render(); };
  $('#code').onclick = function () { $('#codeOut').textContent = tsCode(shown()) || '// Add some classes first.'; $('#modal').hidden = false; };
  $('#closeModal').onclick = function () { $('#modal').hidden = true; };
  $('#modal').onclick = function (e) { if (e.target.id === 'modal') $('#modal').hidden = true; };
  $('#copyCode').onclick = function () { try { navigator.clipboard.writeText($('#codeOut').textContent); this.textContent = 'Copied'; } catch (e) {} };
  var h = (location.hash || '').slice(1).split('/');
  if (h[0] === 'lld' || h[0] === 'hld') { if (h[1]) store.set('studio:last:' + h[0], h[1]); setMode(h[0]); } else setMode('hld');
})();
