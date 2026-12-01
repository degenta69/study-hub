/* Study Hub hero: a 3D constellation. Each course is a glowing core with its lessons
   orbiting it as satellites; light pulses travel between courses to show they are one family. */
(function () {
  'use strict';

  function glowTexture(THREE, soft) {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    if (soft) { g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); }
    else { g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.55, 'rgba(255,255,255,.95)'); g.addColorStop(.62, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0)'); }
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  function init(canvas, labelsEl, courses) {
    var THREE = window.THREE; if (!THREE || !canvas) return null;
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
    if (!renderer.getContext()) return null;
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var light = document.documentElement.getAttribute('data-theme') === 'light';
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(50, 1, .1, 200); camera.position.set(0, 0, 16);
    var world = new THREE.Group(); scene.add(world);
    var glowTex = glowTexture(THREE, true), dotTex = glowTexture(THREE, false);

    /* stars */
    var starN = 1100, sp = new Float32Array(starN * 3);
    for (var i = 0; i < starN; i++) { sp[i * 3] = (Math.random() - .5) * 90; sp[i * 3 + 1] = (Math.random() - .5) * 56; sp[i * 3 + 2] = -50 + Math.random() * 62; }
    var starGeo = new THREE.BufferGeometry(); starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
    var starMat = new THREE.PointsMaterial({ size: .13, map: dotTex, transparent: true, opacity: .55, depthWrite: false, color: 0xffffff, blending: THREE.AdditiveBlending });
    var stars = new THREE.Points(starGeo, starMat); scene.add(stars);

    var nodes = [], glows = [], mats = [];
    function makeNode(def, i) {
      var color = new THREE.Color(def.color), g = new THREE.Group();
      var core = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: color, wireframe: true, transparent: true, opacity: def.ghost ? .22 : .6 }));
      var inner = new THREE.Mesh(new THREE.IcosahedronGeometry(.5, 2), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: def.ghost ? .25 : .92 }));
      var glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: color, transparent: true, opacity: def.ghost ? .22 : .6, blending: THREE.AdditiveBlending, depthWrite: false }));
      glow.scale.set(8, 8, 1); glows.push({ s: glow, base: def.ghost ? .22 : .6 });
      g.add(core, inner, glow);
      var spins = [], per = Math.max(6, Math.round(def.count / 3));
      for (var k = 0; k < 3; k++) {
        var r = 1.9 + k * .8, tilt = new THREE.Group(); tilt.rotation.set(.5 + k * .55, k * .8, k * .4);
        var spin = new THREE.Group(); tilt.add(spin);
        var pts = []; for (var a = 0; a <= 128; a++) { var t = a / 128 * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(t) * r, Math.sin(t) * r, 0)); }
        spin.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: def.ghost ? .12 : .26 })));
        var arr = new Float32Array(per * 3);
        for (var j = 0; j < per; j++) { var th = Math.random() * Math.PI * 2; arr[j * 3] = Math.cos(th) * r; arr[j * 3 + 1] = Math.sin(th) * r; arr[j * 3 + 2] = (Math.random() - .5) * .12; }
        var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
        var pm = new THREE.PointsMaterial({ size: .24, map: dotTex, color: color, transparent: true, opacity: def.ghost ? .35 : 1, depthWrite: false, blending: THREE.AdditiveBlending });
        spin.add(new THREE.Points(geo, pm)); spins.push({ g: spin, v: (.18 + k * .11) * (k % 2 ? -1 : 1) });
        mats.push(pm);
        g.add(tilt);
      }
      g.scale.setScalar(def.scale); world.add(g);
      return { g: g, core: core, spins: spins, def: def, hot: false, s: def.scale, el: null };
    }

    var defs = courses.map(function (c) { return { color: c.accent, count: c.count, scale: c.scale, ghost: false, c: c }; });
    defs.push({ color: '#6b7788', count: 12, scale: .62, ghost: true, c: null });
    defs.forEach(function (d, i) { nodes.push(makeNode(d, i)); });

    /* labels: real links over each node (keyboard accessible) */
    labelsEl.innerHTML = '';
    nodes.forEach(function (n, i) {
      var a = document.createElement('a'); a.className = 'node' + (n.def.ghost ? ' ghost' : '');
      a.style.setProperty('--c', n.def.ghost ? 'var(--faint)' : n.def.color);
      if (n.def.ghost) { a.href = '#add'; a.innerHTML = '<b>Your next resource</b><span>add it in 3 steps</span>'; }
      else { a.href = n.def.c.href; a.innerHTML = '<b>' + n.def.c.title + '</b><span>' + n.def.c.meta + '</span>'; }
      a.addEventListener('mouseenter', function () { n.hot = true; a.classList.add('hot'); });
      a.addEventListener('mouseleave', function () { n.hot = false; a.classList.remove('hot'); });
      a.addEventListener('focus', function () { n.hot = true; });
      a.addEventListener('blur', function () { n.hot = false; });
      labelsEl.appendChild(a); n.el = a;
    });

    /* links with travelling pulses */
    var links = [];
    function makeLink(a, b, color) {
      var pts = new Array(48), mid = new THREE.Vector3();
      var line = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: color, transparent: true, opacity: .28 }));
      var pulse = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: color, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false }));
      pulse.scale.set(1.1, 1.1, 1); world.add(line, pulse);
      var l = { a: a, b: b, line: line, pulse: pulse, curve: null, t: Math.random(), speed: .07 + Math.random() * .05 };
      links.push(l); return l;
    }
    var last = nodes.length - 1;
    for (var li = 0; li < last - 1; li++) makeLink(nodes[li], nodes[li + 1], li ? 0x8a97a8 : 0xffffff);
    if (last > 2) makeLink(nodes[0], nodes[last - 1], 0x8a97a8);
    makeLink(nodes[last - 1], nodes[last], 0x8a97a8);

    function layout() {
      var w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight, asp = w / h;
      renderer.setSize(w, h, false); camera.aspect = asp; camera.updateProjectionMatrix();
      var halfH = Math.tan(camera.fov * Math.PI / 360) * camera.position.z, halfW = halfH * asp;
      var N = nodes.length, P = [], i, row, col;
      if (asp >= 1.15) {
        for (i = 0; i < N; i++) {
          if (i === N - 1) { P.push([halfW * .86, -5.6, -3.4]); continue; }   // the "your next resource" ghost
          row = Math.floor(i / 3); col = i % 3;
          P.push([halfW * (.32 + .27 * col + (row % 2) * .1), 2.2 - row * 3.6 - col * 1.2, -col * .8 - row * 1.2]);
        }
      } else {
        for (i = 0; i < N; i++) { col = i % 2; P.push([(col ? 1 : -1) * halfW * .36, 1.4 - i * (N > 5 ? 1.55 : 1.9), -(i % 3) * .8]); }
      }
      nodes.forEach(function (n, i) { n.g.position.set(P[i][0], P[i][1], P[i][2]); n.base = n.g.position.clone(); });
      links.forEach(function (l) {
        var A = l.a.g.position, B = l.b.g.position, M = A.clone().add(B).multiplyScalar(.5); M.z += 1.4; M.y += 1.1;
        l.curve = new THREE.QuadraticBezierCurve3(A.clone(), M, B.clone());
        l.line.geometry.setFromPoints(l.curve.getPoints(60));
      });
      var narrow = asp < 1.15;
      nodes.forEach(function (n) { n.s = n.def.scale * (narrow ? .72 : 1) * (nodes.length > 5 ? .82 : 1); });
    }

    function setTheme(isLight) {
      light = isLight;
      starMat.color.set(isLight ? 0x3b4a63 : 0xffffff); starMat.opacity = isLight ? .45 : .55;
      starMat.blending = isLight ? THREE.NormalBlending : THREE.AdditiveBlending; starMat.needsUpdate = true;
      mats.forEach(function (m) { m.blending = isLight ? THREE.NormalBlending : THREE.AdditiveBlending; m.needsUpdate = true; });
      glows.forEach(function (g) { g.s.material.opacity = g.base * (isLight ? .45 : 1); });
    }

    var mouse = { x: 0, y: 0 }, visible = true, last = performance.now(), clock = 0, raf = 0, tmp = new THREE.Vector3();
    addEventListener('pointermove', function (e) { mouse.x = (e.clientX / innerWidth - .5) * 2; mouse.y = (e.clientY / innerHeight - .5) * 2; }, { passive: true });
    var io = new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) loop(); }, { threshold: 0 });
    io.observe(canvas);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) loop(); });

    function frame(dt) {
      clock += dt;
      camera.position.x += (mouse.x * 1.0 - camera.position.x) * .04;
      camera.position.y += (-mouse.y * .6 - camera.position.y) * .04;
      camera.lookAt(0, 0, 0);
      var sy = Math.min(scrollY, innerHeight);
      world.position.y = sy * .006; world.rotation.y = Math.sin(clock * .15) * .08 + sy * .0004;
      stars.rotation.y += dt * .004; stars.position.y = sy * .003;
      var W = canvas.clientWidth, H = canvas.clientHeight;
      nodes.forEach(function (n, i) {
        n.core.rotation.y += dt * .25; n.core.rotation.x += dt * .12;
        n.spins.forEach(function (s) { s.g.rotation.z += dt * s.v * (n.hot ? 3 : 1); });
        var target = n.s * (n.hot ? 1.18 : 1) * (1 + Math.sin(clock * .8 + i) * .02);
        n.g.scale.setScalar(n.g.scale.x + (target - n.g.scale.x) * .1);
        n.g.position.y = n.base.y + Math.sin(clock * .6 + i * 1.7) * .22;
        tmp.copy(n.g.position); world.localToWorld(tmp); tmp.project(camera);
        var px = (tmp.x + 1) / 2 * W, py = (1 - tmp.y) / 2 * H, off = 2.9 * n.g.scale.x * (H / 15.5) * .62;
        n.el.style.transform = 'translate(' + px.toFixed(1) + 'px,' + (py + off).toFixed(1) + 'px) translate(-50%,0)';
      });
      links.forEach(function (l) {
        l.t = (l.t + dt * l.speed) % 1; l.pulse.position.copy(l.curve.getPoint(l.t));
        l.pulse.material.opacity = Math.sin(l.t * Math.PI) * .95;
      });
      renderer.render(scene, camera);
    }
    function loop() {
      cancelAnimationFrame(raf);
      if (!visible || document.hidden || reduce) return;
      raf = requestAnimationFrame(function tick(now) {
        var dt = Math.min(.05, (now - last) / 1000); last = now; frame(dt);
        if (visible && !document.hidden) raf = requestAnimationFrame(tick);
      });
      last = performance.now();
    }

    layout(); setTheme(light); frame(0);
    if (!reduce) loop();
    var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { layout(); frame(0); }, 120); });
    return { setTheme: function (l) { setTheme(l); frame(0); }, renderOnce: function () { frame(0); } };
  }

  window.HubScene = { init: init };
})();
