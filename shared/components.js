/* Visual Lab component library: what each system component actually looks like, drawn with the
   anatomy kit (window.AK) in one isometric camera. Every component stands on a rounded plinth whose
   colour says what family it belongs to, and carries a recognisable object on top:
   server → a stack of rack servers with drive LEDs, database → a tub of disk platters,
   cache → a memory chip, DNS / CDN → a globe with an orbit, users → a crowd, client → a laptop,
   load balancer → a network switch, queue → a row of messages, worker → a gear, rate limiter →
   a stack of tokens, mail → an envelope, dead letters → a tray of failed envelopes. */
(function () {
  'use strict';
  var AK = window.AK;
  var KINDS = {
    server:  { color: 'blue',   w: 62, d: 62, h: 34 },
    db:      { color: 'purple', w: 60, d: 60, h: 38, round: true },
    cache:   { color: 'green',  w: 62, d: 62, h: 34 },
    dns:     { color: 'amber',   w: 62, d: 62, h: 32 },
    cdn:     { color: 'green',  w: 64, d: 64, h: 34 },
    users:   { color: 'slate',  w: 104, d: 84, h: 10, pill: true },
    laptop:  { color: 'slate',  w: 72, d: 62, h: 10, pill: true },
    lb:      { color: 'orange', w: 62, d: 62, h: 30 },
    queue:   { color: 'orange', w: 112, d: 50, h: 18 },
    worker:  { color: 'violet', w: 56, d: 56, h: 30 },
    limiter: { color: 'amber',   w: 60, d: 60, h: 30 },
    mail:    { color: 'green',  w: 52, d: 52, h: 18 },
    dlq:     { color: 'red',    w: 58, d: 52, h: 16 },
    broker:  { color: 'orange', w: 120, d: 70, h: 20 },
    breaker: { color: 'amber',  w: 58, d: 58, h: 28 },
    bank:    { color: 'teal',   w: 66, d: 62, h: 22 },
    vault:   { color: 'amber',  w: 66, d: 62, h: 26 },
    phone:   { color: 'slate',  w: 58, d: 64, h: 10, pill: true },
    screen:  { color: 'slate',  w: 90, d: 60, h: 8, pill: true },
    widget:  { color: 'blue',   w: 54, d: 54, h: 14 },
    box:     { color: 'blue',   w: 60, d: 60, h: 30 }
  };
  var SHIRTS = ['#5b8fd6', '#e8e3da', '#3f8a63', '#c0574b', '#8a64c4', '#d9a441'];
  var SKINS = ['#8d5a3b', '#c68c5f', '#e7b98f', '#5a3a28', '#b07a52'];
  var HAIR = ['#1d1612', '#3a2618', '#6b4a2b', '#121212'];

  function f1(v) { return Math.round(v * 10) / 10; }
  function pt(p) { return f1(p[0]) + ' ' + f1(p[1]); }
  function poly(points, cls, extra) { return '<path class="' + cls + '" d="M' + points.map(pt).join('L') + 'Z"' + (extra || '') + '/>'; }
  function solid(paths, cls) { return AK.solidSvg(paths, { tone: 'hi', crease: 'faint', className: cls }); }
  function kOf(P) { return P.scale * Math.sqrt(1.6); }

  function plinth(n, P, color) {
    var plan = { x: n.cx - n.w / 2, y: n.cy - n.d / 2, w: n.w, d: n.d, r: Math.min(n.w, n.d) * 0.17 };
    var out = '<path class="v-halo" d="' + AK.haloOf(plan, 0, 2, P) + '"/>';
    if (n.round) out += solid(AK.cylinder(n.cx, n.cy, Math.min(n.w, n.d) / 2, 0, n.h, P, 56, 1.2), 'k-' + color);
    else out += solid(AK.slabOf(plan, 0, n.h, P, 7, 1.4), 'k-' + color);
    return out;
  }

  /* ---------- toppers ---------- */
  function server(n, P) {
    var w = n.w * 0.62, d = n.d * 0.44, x = n.cx - w / 2, y = n.cy - d / 2, out = '', z = n.h;
    for (var u = 0; u < 2; u++) {
      var z0 = z + u * 11;
      out += solid(AK.slabOf({ x: x, y: y, w: w, d: d, r: 2.5 }, z0, 10, P, 3, 0.6), 'k-metal');
      // front bezel: a recessed band with drive LEDs, edge to edge on the +y face
      var fy = y + d;
      out += poly([[x + 3, fy, z0 + 2.5], [x + w - 3, fy, z0 + 2.5], [x + w - 3, fy, z0 + 7.5], [x + 3, fy, z0 + 7.5]].map(function (q) { return AK.iso(q, P); }), 'v-bezel');
      for (var i = 0; i < 3; i++) { var lp = AK.iso([x + 7 + i * 5, fy, z0 + 5], P); out += '<circle class="v-led' + (i === 2 && u === 0 ? ' amber' : '') + '" cx="' + f1(lp[0]) + '" cy="' + f1(lp[1]) + '" r="1.25"/>'; }
      // vent slots on the +x face
      var fx = x + w;
      for (var j = 0; j < 3; j++) out += '<path class="v-groove" d="' + AK.segment([fx, y + 4 + j * 5, z0 + 3], [fx, y + 4 + j * 5, z0 + 7], P) + '"/>';
    }
    return { svg: out, top: AK.iso([n.cx, n.cy, z + 22], P) };
  }
  function db(n, P) {
    var R = Math.min(n.w, n.d) / 2, out = '', z = n.h;
    // the tub's open top: a darker well inside the rim
    out += '<path class="v-well" d="' + AK.ring(n.cx, n.cy, R * 0.8, z, P, 48) + '"/>';
    for (var i = 0; i < 3; i++) {
      var z0 = z - 3 + i * 6.5;
      out += solid(AK.cylinder(n.cx, n.cy, R * 0.5, z0, 5, P, 40, 0.5), 'k-disk');
      out += '<path class="v-band" d="' + AK.sideArc(n.cx, n.cy, R * 0.5, z0 + 2.5, P, 28) + '"/>';
    }
    out += '<path class="v-groove" d="' + AK.ring(n.cx, n.cy, R * 0.16, z + 15.5, P, 20) + '"/>';
    return { svg: out, top: AK.iso([n.cx, n.cy, z + 16], P) };
  }
  function cache(n, P) {
    var s = n.w * 0.46, x = n.cx - s / 2, y = n.cy - s / 2, z = n.h, out = '';
    // pins along the two far edges first (behind the chip), then the chip, then the near pins
    var pins = function (near) {
      var o = '';
      for (var i = 0; i < 4; i++) {
        var t = 5 + i * (s - 10) / 3;
        if (!near) { o += solid(AK.slabOf({ x: x + t - 1.4, y: y - 4, w: 2.8, d: 4, r: 0.5 }, z, 1.4, P, 1), 'k-gold'); o += solid(AK.slabOf({ x: x - 4, y: y + t - 1.4, w: 4, d: 2.8, r: 0.5 }, z, 1.4, P, 1), 'k-gold'); }
        else { o += solid(AK.slabOf({ x: x + t - 1.4, y: y + s, w: 2.8, d: 4, r: 0.5 }, z, 1.4, P, 1), 'k-gold'); o += solid(AK.slabOf({ x: x + s, y: y + t - 1.4, w: 4, d: 2.8, r: 0.5 }, z, 1.4, P, 1), 'k-gold'); }
      }
      return o;
    };
    out += pins(false);
    out += solid(AK.slabOf({ x: x, y: y, w: s, d: s, r: 2.5 }, z, 5, P, 3, 0.6), 'k-chip');
    out += pins(true);
    // three stacked layers printed on the die
    for (var l = 0; l < 3; l++) { var m = s * (0.32 - l * 0.02), zz = z + 5.2 + l * 2.2; out += '<path class="v-layer" d="' + AK.planOutline({ x: n.cx - m / 2, y: n.cy - m / 2, w: m, d: m, r: 1.5 }, zz, P, 2) + '"/>'; }
    return { svg: out, top: AK.iso([n.cx, n.cy, z + 9], P) };
  }
  function globe(n, P, uid) {
    var k = kOf(P), R = Math.min(n.w, n.d) * 0.27, z = n.h, c = AK.iso([n.cx, n.cy, z + R * 1.05], P), r = R * k;
    var base = AK.iso([n.cx, n.cy, z], P), out = '';
    out += '<ellipse class="v-shadow" cx="' + f1(base[0]) + '" cy="' + f1(base[1]) + '" rx="' + f1(r * 0.9) + '" ry="' + f1(r * 0.42) + '"/>';
    var orbit = function (half) { // the orbit ring, back half drawn before the globe and front half after
      var rx = r * 1.42, ry = r * 0.42, a0 = half ? 0 : Math.PI, a1 = half ? Math.PI : 2 * Math.PI, d = '';
      for (var i = 0; i <= 24; i++) { var a = a0 + (a1 - a0) * i / 24, px = Math.cos(a) * rx, py = Math.sin(a) * ry; var rot = -0.32; d += (i ? 'L' : 'M') + f1(c[0] + px * Math.cos(rot) - py * Math.sin(rot)) + ' ' + f1(c[1] + px * Math.sin(rot) + py * Math.cos(rot)); }
      return '<path class="v-orbit" d="' + d + '"/>';
    };
    out += orbit(false);
    out += '<circle class="v-globe" cx="' + f1(c[0]) + '" cy="' + f1(c[1]) + '" r="' + f1(r) + '" fill="url(#' + uid + '-globe)"/>';
    out += '<ellipse class="v-meridian" cx="' + f1(c[0]) + '" cy="' + f1(c[1]) + '" rx="' + f1(r * 0.42) + '" ry="' + f1(r) + '"/>';
    out += '<path class="v-meridian" d="M' + f1(c[0] - r) + ' ' + f1(c[1]) + 'H' + f1(c[0] + r) + 'M' + f1(c[0] - r * 0.87) + ' ' + f1(c[1] - r * 0.5) + 'Q' + f1(c[0]) + ' ' + f1(c[1] - r * 0.36) + ' ' + f1(c[0] + r * 0.87) + ' ' + f1(c[1] - r * 0.5) + 'M' + f1(c[0] - r * 0.87) + ' ' + f1(c[1] + r * 0.5) + 'Q' + f1(c[0]) + ' ' + f1(c[1] + r * 0.64) + ' ' + f1(c[0] + r * 0.87) + ' ' + f1(c[1] + r * 0.5) + '"/>';
    out += '<circle class="v-globe-rim" cx="' + f1(c[0]) + '" cy="' + f1(c[1]) + '" r="' + f1(r) + '"/>';
    out += orbit(true);
    var dotA = [c[0] - r * 1.2, c[1] + r * 0.1]; out += '<circle class="v-led" cx="' + f1(dotA[0]) + '" cy="' + f1(dotA[1]) + '" r="1.8"/>';
    return { svg: out, top: [c[0], c[1] - r] };
  }
  function users(n, P) {
    var k = kOf(P), z = n.h, out = '', pts = [], cols = Math.max(2, Math.round(n.w / 21)), rows = Math.max(2, Math.round(n.d / 19));
    for (var i = 0; i < cols; i++) for (var j = 0; j < rows; j++) {
      var x = n.cx - n.w / 2 + 10 + (i + (j % 2) * 0.5) * (n.w - 20) / cols, y = n.cy - n.d / 2 + 9 + j * (n.d - 18) / (rows - 0.6);
      if (x > n.cx + n.w / 2 - 7) continue; pts.push([x, y, (i * 7 + j * 3) % 31]);
    }
    pts.sort(function (a, b) { return (a[0] + a[1]) - (b[0] + b[1]); });
    pts.forEach(function (q) {
      var s = AK.iso([q[0], q[1], z], P), u = k * 0.92, seed = q[2];
      var shirt = SHIRTS[seed % SHIRTS.length], skin = SKINS[seed % SKINS.length], hair = HAIR[seed % HAIR.length];
      out += '<ellipse class="v-shadow" cx="' + f1(s[0]) + '" cy="' + f1(s[1]) + '" rx="' + f1(6 * u) + '" ry="' + f1(2.4 * u) + '"/>';
      out += '<path class="v-person" style="fill:' + shirt + '" d="M' + f1(s[0] - 6 * u) + ' ' + f1(s[1]) + 'C' + f1(s[0] - 6 * u) + ' ' + f1(s[1] - 8 * u) + ' ' + f1(s[0] + 6 * u) + ' ' + f1(s[1] - 8 * u) + ' ' + f1(s[0] + 6 * u) + ' ' + f1(s[1]) + 'Z"/>';
      out += '<circle class="v-person" style="fill:' + skin + '" cx="' + f1(s[0]) + '" cy="' + f1(s[1] - 11 * u) + '" r="' + f1(3.9 * u) + '"/>';
      out += '<path class="v-hair" style="fill:' + hair + '" d="M' + f1(s[0] - 4 * u) + ' ' + f1(s[1] - 11.5 * u) + 'A' + f1(4 * u) + ' ' + f1(4 * u) + ' 0 0 1 ' + f1(s[0] + 4 * u) + ' ' + f1(s[1] - 11.5 * u) + 'Q' + f1(s[0]) + ' ' + f1(s[1] - 13.5 * u) + ' ' + f1(s[0] - 4 * u) + ' ' + f1(s[1] - 11.5 * u) + 'Z"/>';
    });
    return { svg: out, top: AK.iso([n.cx, n.cy, z + 16], P) };
  }
  function laptop(n, P, uid) {
    var w = n.w * 0.62, d = n.d * 0.42, x = n.cx - w / 2, y = n.cy - d / 2 + 4, z = n.h, out = '';
    var back = y, H = 26, lean = 7;
    var S = [[x, back, z + 2.4], [x + w, back, z + 2.4], [x + w, back - lean, z + 2.4 + H], [x, back - lean, z + 2.4 + H]].map(function (q) { return AK.iso(q, P); });
    out += poly(S, 'v-lid');
    var I = [[x + 3, back - 0.6, z + 5], [x + w - 3, back - 0.6, z + 5], [x + w - 3, back - lean + 0.4, z + H], [x + 3, back - lean + 0.4, z + H]].map(function (q) { return AK.iso(q, P); });
    out += poly(I, 'v-screen', ' fill="url(#' + uid + '-screen)"');
    out += solid(AK.slabOf({ x: x, y: y, w: w, d: d, r: 2 }, z, 2.4, P, 2, 0.4), 'k-metal');
    var keys = AK.dotGrid(x + 5, y + 4, 9, 3, (w - 10) / 8, z + 2.4, P).map(function (q) { return '<circle class="v-key" cx="' + f1(q[0]) + '" cy="' + f1(q[1]) + '" r="1"/>'; }).join('');
    out += keys + '<path class="v-groove" d="' + AK.planOutline({ x: n.cx - 7, y: y + d - 8, w: 14, d: 6, r: 1 }, z + 2.4, P, 2) + '"/>';
    return { svg: out, top: AK.iso([n.cx, n.cy - 6, z + 26], P) };
  }
  function lb(n, P) {
    var w = n.w * 0.7, d = n.d * 0.42, x = n.cx - w / 2, y = n.cy - d / 2, z = n.h, out = '';
    out += solid(AK.slabOf({ x: x, y: y, w: w, d: d, r: 2.5 }, z, 9, P, 3, 0.6), 'k-dark');
    var fy = y + d;
    for (var i = 0; i < 6; i++) {
      var px = x + 4 + i * (w - 8) / 6;
      out += poly([[px, fy, z + 2], [px + 4.5, fy, z + 2], [px + 4.5, fy, z + 5.6], [px, fy, z + 5.6]].map(function (q) { return AK.iso(q, P); }), 'v-port');
      var lp = AK.iso([px + 2.2, fy, z + 7.3], P); out += '<circle class="v-led" cx="' + f1(lp[0]) + '" cy="' + f1(lp[1]) + '" r="1"/>';
    }
    // fan-out arrows printed on the lid: one in, three out
    var zz = z + 9, a = [n.cx - w * 0.3, n.cy], m = [n.cx - w * 0.05, n.cy];
    var t = [[n.cx + w * 0.3, n.cy - d * 0.32], [n.cx + w * 0.3, n.cy], [n.cx + w * 0.3, n.cy + d * 0.32]];
    out += '<path class="v-print" d="' + AK.lineOnTop(a, m, zz, P) + t.map(function (q) { return AK.lineOnTop(m, q, zz, P); }).join('') + '"/>';
    return { svg: out, top: AK.iso([n.cx, n.cy, z + 9], P) };
  }
  function envelope(x, y, w, d, z, P, cls) {
    var o = solid(AK.slabOf({ x: x, y: y, w: w, d: d, r: 1 }, z, 1.8, P, 1), cls || 'k-paper');
    o += '<path class="v-flap" d="' + AK.onTop([[x + 1, y + 1], [x + w / 2, y + d * 0.55], [x + w - 1, y + 1]], z + 1.8, P) + '"/>';
    return o;
  }
  function queue(n, P, st) {
    var z = n.h, out = '', count = st.bar == null ? 4 : Math.round(Math.max(0, Math.min(1, st.bar)) * 8);
    // a tray with raised lips, then messages lined up from the head of the queue
    var tray = { x: n.cx - n.w * 0.44, y: n.cy - n.d * 0.32, w: n.w * 0.88, d: n.d * 0.64, r: 3 };
    out += '<path class="v-well" d="' + AK.planOutline(tray, z, P, 3) + '"/>';
    var ew = (tray.w - 6) / 8;
    for (var i = count - 1; i >= 0; i--) {
      var x = tray.x + tray.w - 3 - (i + 1) * ew;
      out += envelope(x + 0.6, tray.y + 3, ew - 1.6, tray.d - 6, z + i * 0, P);
    }
    return { svg: out, top: AK.iso([n.cx, n.cy, z + 4], P) };
  }
  function worker(n, P) {
    var z = n.h, R = n.w * 0.3, out = '', ring = [], teeth = 10;
    for (var i = 0; i < teeth * 4; i++) { var a = i / (teeth * 4) * Math.PI * 2, rr = (i % 4 < 2) ? R : R * 0.8; ring.push([n.cx + Math.cos(a + 0.12) * rr, n.cy + Math.sin(a + 0.12) * rr]); }
    out += solid(AK.extrude(ring, z, 6, P, { convex: false }), 'k-metal');
    out += solid(AK.cylinder(n.cx, n.cy, R * 0.36, z + 6, 2.4, P, 24, 0.4), 'k-dark');
    out += '<path class="v-groove" d="' + AK.ring(n.cx, n.cy, R * 0.6, z + 6, P, 32) + '"/>';
    return { svg: out, top: AK.iso([n.cx, n.cy, z + 9], P) };
  }
  function limiter(n, P, st) {
    var z = n.h, out = '', tokens = st.bar == null ? 5 : Math.round(Math.max(0, Math.min(1, st.bar)) * 5);
    // a token dispenser: a clear column on a foot, tokens stacked inside it
    var cx = n.cx - n.w * 0.08, cy = n.cy - n.d * 0.06, R = n.w * 0.17;
    out += solid(AK.cylinder(cx, cy, R + 3, z, 2.4, P, 32, 0.5), 'k-dark');
    for (var i = 0; i < tokens; i++) out += solid(AK.cylinder(cx, cy, R, z + 2.4 + i * 3.2, 2.6, P, 32, 0.5), 'k-gold');
    out += '<path class="v-glass" d="' + AK.sideArc(cx, cy, R + 1.5, z + 2.4 + 16.5, P, 28) + AK.segment([cx - (R + 1.5) * 0.707, cy + (R + 1.5) * 0.707, z + 2.4], [cx - (R + 1.5) * 0.707, cy + (R + 1.5) * 0.707, z + 19], P) + AK.segment([cx + (R + 1.5) * 0.707, cy - (R + 1.5) * 0.707, z + 2.4], [cx + (R + 1.5) * 0.707, cy - (R + 1.5) * 0.707, z + 19], P) + '"/>';
    // the refill tap
    out += solid(AK.slabOf({ x: n.cx + n.w * 0.16, y: n.cy - n.d * 0.3, w: 7, d: 7, r: 1.5 }, z, 14, P, 2, 0.4), 'k-metal');
    out += solid(AK.slabOf({ x: n.cx + n.w * 0.04, y: n.cy - n.d * 0.28, w: 12, d: 3, r: 1 }, z + 12, 2.2, P, 2), 'k-metal');
    return { svg: out, top: AK.iso([cx, cy, z + 20], P) };
  }
  function mail(n, P) { var w = n.w * 0.56, d = n.d * 0.4; return { svg: envelope(n.cx - w / 2, n.cy - d / 2, w, d, n.h, P) + '<circle class="v-seal" cx="' + f1(AK.iso([n.cx, n.cy + d * 0.08, n.h + 1.8], P)[0]) + '" cy="' + f1(AK.iso([n.cx, n.cy + d * 0.08, n.h + 1.8], P)[1]) + '" r="2.2"/>', top: AK.iso([n.cx, n.cy, n.h + 3], P) }; }
  function dlq(n, P) {
    var w = n.w * 0.5, d = n.d * 0.36, out = '';
    for (var i = 0; i < 3; i++) out += envelope(n.cx - w / 2 + i * 1.5, n.cy - d / 2 - i * 1.5, w, d, n.h + i * 2, P);
    var zz = n.h + 6, c = [n.cx + 1.5, n.cy - 1.5];
    out += '<path class="v-x" d="' + AK.lineOnTop([c[0] - 4, c[1] - 4], [c[0] + 4, c[1] + 4], zz, P) + AK.lineOnTop([c[0] - 4, c[1] + 4], [c[0] + 4, c[1] - 4], zz, P) + '"/>';
    return { svg: out, top: AK.iso([n.cx, n.cy, n.h + 7], P) };
  }
  function broker(n, P, st) {
    // a log broker: partitions as long trays, each holding messages in order
    var z = n.h, out = '', parts = n.partitions || 3, gap = (n.d - 14) / parts;
    for (var p = 0; p < parts; p++) {
      var y = n.cy - n.d / 2 + 7 + p * gap, tray = { x: n.cx - n.w / 2 + 8, y: y, w: n.w - 16, d: gap - 4, r: 2 };
      out += solid(AK.slabOf(tray, z, 2, P, 2, 0.4), 'k-dark');
      var cnt = n.fill ? n.fill[p] : 4;
      for (var i = 0; i < cnt; i++) out += solid(AK.slabOf({ x: tray.x + 3 + i * 8.5, y: tray.y + 2, w: 7, d: tray.d - 4, r: 1 }, z + 2, 2.4, P, 1), 'k-paper');
    }
    return { svg: out, top: AK.iso([n.cx, n.cy, z + 6], P) };
  }
  function breaker(n, P) {
    // a DIN-rail breaker module: light case, dark handle window, toggle and two terminal screws
    var w = n.w * 0.42, d = n.d * 0.6, x = n.cx - w / 2, y = n.cy - d / 2, z = n.h, out = '';
    out += solid(AK.slabOf({ x: x, y: y, w: w, d: d, r: 2.5 }, z, 14, P, 3, 0.6), 'k-metal');
    out += solid(AK.slabOf({ x: n.cx - 4, y: n.cy - 7, w: 8, d: 14, r: 2 }, z + 14, 1.2, P, 2), 'k-dark');
    out += solid(AK.slabOf({ x: n.cx - 3, y: n.cy - 6, w: 6, d: 5, r: 1.4 }, z + 15.2, 5, P, 2, 0.4), 'k-amber');
    [y + 3.5, y + d - 3.5].forEach(function (yy) { out += solid(AK.cylinder(n.cx, yy, 2, z + 14, 1, P, 14), 'k-dark'); });
    return { svg: out, top: AK.iso([n.cx, n.cy, z + 20], P) };
  }
  function bank(n, P) {
    // a payment provider / bank: stepped plinth, a row of columns, an entablature and a roof
    var w = n.w * 0.7, d = n.d * 0.5, x = n.cx - w / 2, y = n.cy - d / 2, z = n.h, out = '';
    out += solid(AK.slabOf({ x: x - 3, y: y - 3, w: w + 6, d: d + 6, r: 1.5 }, z, 3, P, 2, 0.4), 'k-metal');
    var cols = [];
    for (var i = 0; i < 4; i++) for (var j = 0; j < 2; j++) cols.push([x + 5 + i * (w - 10) / 3, y + 4 + j * (d - 8)]);
    cols.sort(function (a, b) { return (a[0] + a[1]) - (b[0] + b[1]); });
    cols.forEach(function (c) { out += solid(AK.cylinder(c[0], c[1], 2.6, z + 3, 15, P, 16), 'k-metal'); });
    out += solid(AK.slabOf({ x: x - 2, y: y - 2, w: w + 4, d: d + 4, r: 1 }, z + 18, 3.5, P, 2, 0.4), 'k-metal');
    out += solid(AK.slabOf({ x: x + 2, y: y + 2, w: w - 4, d: d - 4, r: 1 }, z + 21.5, 3, P, 2, 0.4), 'k-metal');
    out += solid(AK.slabOf({ x: x + 8, y: y + 6, w: w - 16, d: d - 12, r: 1 }, z + 24.5, 2.5, P, 2, 0.4), 'k-metal');
    return { svg: out, top: AK.iso([n.cx, n.cy, z + 28], P) };
  }
  function vault(n, P) {
    // gold bars stacked 3-2-1, each a bevelled bar
    var bw = n.w * 0.2, bd = n.d * 0.34, z = n.h, out = '', rows = [3, 2, 1];
    rows.forEach(function (cnt, r) {
      for (var i = 0; i < cnt; i++) {
        var x = n.cx - (cnt * bw + (cnt - 1) * 2) / 2 + i * (bw + 2), y = n.cy - bd / 2;
        out += solid(AK.slabOf({ x: x, y: y, w: bw, d: bd, r: 1.5 }, z + r * 6, 6, P, 2, 0.8), 'k-gold');
      }
    });
    return { svg: out, top: AK.iso([n.cx, n.cy, z + 18], P) };
  }
  function phone(n, P, uid) {
    var w = n.w * 0.42, d = n.d * 0.68, x = n.cx - w / 2, y = n.cy - d / 2, z = n.h, out = '';
    out += solid(AK.slabOf({ x: x, y: y, w: w, d: d, r: 5 }, z, 3.2, P, 4, 0.5), 'k-dark');
    var scr = AK.ringOf({ x: x + 2.4, y: y + 4, w: w - 4.8, d: d - 8, r: 3 }, 3).map(function (q) { return AK.iso([q[0], q[1], z + 3.25], P); });
    out += poly(scr, 'v-screen', ' fill="url(#' + uid + '-screen)"');
    var b = AK.iso([n.cx, y + d * 0.38, z + 3.3], P);
    out += '<circle class="v-seal" cx="' + f1(b[0]) + '" cy="' + f1(b[1]) + '" r="3.2" style="fill:#f5c24a"/>';
    out += '<path class="v-print" d="' + AK.lineOnTop([x + 6, y + d * 0.62], [x + w - 6, y + d * 0.62], z + 3.3, P) + AK.lineOnTop([x + 6, y + d * 0.72], [x + w - 10, y + d * 0.72], z + 3.3, P) + '"/>';
    return { svg: out, top: AK.iso([n.cx, n.cy, z + 6], P) };
  }
  function facePoly(x0, x1, z0, z1, y, P) { return [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]].map(function (q) { return AK.iso(q, P); }); }
  function screenKind(n, P, uid, st) {
    // an app screen standing on a small plinth: status bar, app bar, list rows and a button on the glass.
    // st.bar is the brightness of the glass: 1 resumed, ~0.5 paused or covered, 0 stopped or destroyed.
    var b = st.bar == null ? 1 : st.bar, w = n.w * 0.76, d = 5, x = n.cx - w / 2, y = n.cy, z = n.h, H = 66, out = '';
    out += solid(AK.slabOf({ x: x - 2, y: y - 2.5, w: w + 4, d: d + 5, r: 4 }, z, H + 4, P, 4, 0.6), 'k-dark');
    var yy = y + d + 2.5 + 0.2, a = Math.max(0.12, b);
    out += poly(facePoly(x + 1.5, x + w - 1.5, z + 3, z + H + 1, yy, P), 'v-glass-off');
    out += '<g style="opacity:' + a.toFixed(2) + '">';
    out += poly(facePoly(x + 1.5, x + w - 1.5, z + H - 7, z + H + 1, yy, P), 'v-ui-bar');
    for (var i = 0; i < 4; i++) out += poly(facePoly(x + 5, x + w - 5, z + H - 19 - i * 10, z + H - 12.5 - i * 10, yy, P), 'v-ui-row');
    out += poly(facePoly(x + w * 0.28, x + w * 0.72, z + 6, z + 12, yy, P), 'v-ui-btn');
    out += '</g>';
    var cam = AK.iso([x + w / 2, yy, z + H - 0.5], P); out += '<circle class="v-led" cx="' + f1(cam[0]) + '" cy="' + f1(cam[1]) + '" r="1.1" style="opacity:.6"/>';
    return { svg: out, top: AK.iso([n.cx, n.cy, z + H + 6], P) };
  }
  function widget(n, P, uid, st) {
    // a UI element (Flutter widget / Compose node): a tile with a tag stripe. st.bar > .5 means "dirty, rebuilding now".
    var dirty = (st.bar || 0) > 0.5, w = n.w * 0.7, d = n.d * 0.7, x = n.cx - w / 2, y = n.cy - d / 2, z = n.h, out = '';
    out += solid(AK.slabOf({ x: x, y: y, w: w, d: d, r: 3 }, z, 5, P, 3, 0.6), 'k-metal');
    out += poly(facePoly(x + 3, x + w - 3, z + 1.2, z + 3.6, y + d, P), dirty ? 'v-ui-dirty' : 'v-ui-bar');
    out += '<path class="v-groove" d="' + AK.lineOnTop([x + 5, y + d / 2], [x + w - 5, y + d / 2], z + 5, P) + '"/>';
    if (dirty) out += '<path class="v-orbit" d="' + AK.planOutline({ x: x - 2, y: y - 2, w: w + 4, d: d + 4, r: 4 }, z + 5, P, 3) + '"/>';
    return { svg: out, top: AK.iso([n.cx, n.cy, z + 6], P) };
  }
  var TOP = { screen: screenKind, widget: widget, bank: bank, vault: vault, phone: phone, breaker: breaker, server: server, db: db, cache: cache, dns: globe, cdn: globe, users: users, laptop: laptop, lb: lb, queue: queue, worker: worker, limiter: limiter, mail: mail, dlq: dlq, broker: broker, box: function (n, P) { return { svg: '', top: AK.iso([n.cx, n.cy, n.h], P) }; } };

  function meter(top, v) {
    var w = 54, x = top[0] - w / 2, y = top[1] - 24, f = Math.max(0, Math.min(1, v)), lvl = f > 0.85 ? 'high' : f > 0.6 ? 'mid' : 'low';
    return '<g class="v-meter ' + lvl + '"><rect class="bg" x="' + f1(x) + '" y="' + f1(y) + '" width="' + w + '" height="15" rx="7.5"/><rect class="track" x="' + f1(x + 6) + '" y="' + f1(y + 5) + '" width="24" height="5" rx="2.5"/><rect class="fill" x="' + f1(x + 6) + '" y="' + f1(y + 5) + '" width="' + f1(24 * f) + '" height="5" rx="2.5"/><text x="' + f1(x + w - 6) + '" y="' + f1(y + 11) + '">' + Math.round(f * 100) + '%</text></g>';
  }

  window.ISOC = {
    KINDS: KINDS,
    defs: function (uid) {
      return '<radialGradient id="' + uid + '-globe" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#7fb6ff"/><stop offset=".45" stop-color="#2f6fd0"/><stop offset="1" stop-color="#173a78"/></radialGradient>' +
        '<linearGradient id="' + uid + '-screen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5d8fe0"/><stop offset="1" stop-color="#1f3f78"/></linearGradient>';
    },
    /* n: { kind, cx, cy, w, d, h, label, sub, pill, round, ... }  st: { bar, sub } */
    draw: function (n, P, uid, st) {
      st = st || {};
      var spec = KINDS[n.kind] || KINDS.box, color = n.color || spec.color;
      var body = plinth(n, P, color), t = TOP[n.kind] || TOP.box, r = t(n, P, uid, st) || {};
      var svg = body + (r.svg || '');
      var face = AK.iso([n.cx + n.w / 2, n.cy + n.d / 2, n.h * 0.5], P), bottom = AK.iso([n.cx + n.w / 2, n.cy + n.d / 2, 0], P);
      var sub = st.sub != null ? st.sub : n.sub;
      if (!n.pill && !(spec.pill && !n.facelabel)) {
        svg += '<text class="v-name" x="' + f1(face[0]) + '" y="' + f1(face[1] + (sub ? -2 : 4)) + '">' + n.label + '</text>';
        if (sub) svg += '<text class="v-sub" x="' + f1(face[0]) + '" y="' + f1(face[1] + 11) + '">' + sub + '</text>';
      } else {
        var lab = n.label + (sub ? ' · ' + sub : ''), w = lab.length * 6.6 + 22, lx = bottom[0] - (n.pillShift || 0), ly = bottom[1] + 12;
        svg += '<g class="v-pill"><rect x="' + f1(lx - w / 2) + '" y="' + f1(ly) + '" width="' + f1(w) + '" height="19" rx="9.5"/><text x="' + f1(lx) + '" y="' + f1(ly + 13) + '">' + lab + '</text></g>';
      }
      if (st.bar != null && n.meter) svg += meter(r.top || face, st.bar);
      return { svg: svg, top: r.top || face, face: face };
    }
  };
})();
