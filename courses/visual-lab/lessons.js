/* Visual Lab lessons. Each lesson is data plus small simulations that run on the isometric stage
   (shared/iso.js).  Text is original.  Numbers are teaching examples, not benchmarks. */
(function () {
  'use strict';
  var R = function (n) { return Math.round(n); };
  var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  function traffic(ctx, rate, spawn) {
    var s = ctx.sim; s.acc = 0;
    ctx.every(100, function () { s.acc += rate() * 0.1; while (s.acc >= 1) { s.acc -= 1; spawn(); } });
  }
  var USER = { id: 'u', at: [0, 3.8], w: 2, d: 2, h: 12, c: 'slate', label: 'Users', crowd: true };

  /* ===== 1. Load balancing ===== */
  function lbSetup(ctx, o) {
    var s = ctx.sim; s.q = { s1: 0, s2: 0, s3: 0 }; s.ok = 0; s.err = 0; s.rr = 0; s.down = {}; s.known = {}; s.conn = { s1: 0, s2: 0, s3: 0 };
    var ids = o.servers;
    function refresh() {
      var hot = 0; ids.forEach(function (id) { var v = Math.min(1, s.q[id] / 10); hot = Math.max(hot, v); ctx.node(id, { bar: v, bad: v >= 1 && !s.down[id] }); });
      ctx.chip('hot', R(hot * 100) + '%', hot > .85 ? 'bad' : hot > .6 ? 'warn' : 'good');
      ctx.chip('err', s.err, s.err ? 'bad' : '');
      ctx.chip('ok', s.ok, 'good');
      ctx.chip('healthy', ids.filter(function (i) { return !s.down[i]; }).length + ' / ' + ids.length, ids.some(function (i) { return s.down[i]; }) ? 'warn' : 'good');
    }
    ctx.every(200, function () { ids.forEach(function (id) { if (!s.down[id]) s.q[id] = Math.max(0, s.q[id] - (o.cap || 1.2)); }); refresh(); });
    function target() {
      var live = ids.filter(function (i) { return !s.known[i]; });
      if (!live.length) return null;
      if (!o.viaLB) return ids[0];
      if ((ctx.val('policy') || o.policy) === 'least') return live.slice().sort(function (a, b) { return s.q[a] - s.q[b]; })[0];
      s.rr++; return live[s.rr % live.length];
    }
    traffic(ctx, function () { return o.rate || ctx.val('rate') || 4; }, function () {
      var heavy = Math.random() < (o.heavy || 0), cost = heavy ? 6 : 1.4, t = target();
      if (!t) { s.err++; return; }
      var path = o.viaLB ? ['u', 'lb', t] : ['u', t];
      ctx.send(path, heavy ? 'evt' : 'req', function () {
        if (s.down[t] || s.q[t] >= 10) { s.err++; ctx.fx(t, 'bad'); ctx.send([t, o.viaLB ? 'lb' : 'u'], 'bad'); }
        else { s.q[t] += cost; s.ok++; ctx.send([t, o.viaLB ? 'lb' : 'u'], 'ok', null, 1.6); }
        refresh();
      });
    });
    s.refresh = refresh; refresh();
  }
  var lb = {
    id: 'load-balancing', title: 'Load balancing and health checks', module: 'System scaling', minutes: 6, level: 'Beginner',
    summary: 'Spread requests over servers, see why round-robin can go wrong, and watch a health check pull a dead box out of rotation.',
    related: { lab: 'lb' }, alt: 'Users send requests to a load balancer, which forwards each one to one of three servers',
    scene: {
      nodes: [USER, { id: 'lb', at: [4.4, 3.8], w: 1.4, d: 1.4, h: 28, c: 'orange', icon: 'lb', label: 'Load balancer' },
        { id: 's1', at: [9, .6], w: 1.4, d: 1.4, h: 38, c: 'blue', icon: 'server', label: 'Server 1', bar: 1 },
        { id: 's2', at: [9, 3.8], w: 1.4, d: 1.4, h: 38, c: 'blue', icon: 'server', label: 'Server 2', bar: 1 },
        { id: 's3', at: [9, 7], w: 1.4, d: 1.4, h: 38, c: 'blue', icon: 'server', label: 'Server 3', bar: 1 }],
      links: [{ id: 'u-s1', a: 'u', b: 's1', label: 'all traffic', dy: -8 }, { id: 'u-lb', a: 'u', b: 'lb', label: 'requests' },
        { id: 'lb-s1', a: 'lb', b: 's1' }, { id: 'lb-s2', a: 'lb', b: 's2' }, { id: 'lb-s3', a: 'lb', b: 's3' }]
    },
    chips: [{ k: 'hot', label: 'Busiest server', init: '0%' }, { k: 'ok', label: 'Served', init: 0 }, { k: 'err', label: 'Failed', init: 0 }, { k: 'healthy', label: 'Healthy', init: '1 / 1' }],
    goals: [['Why one server is a ceiling', 0], ['What a balancer adds', 1], ['Round-robin vs least connections', 2], ['How health checks hide failures', 3]],
    controls: [{ type: 'seg', id: 'policy', label: 'Policy', value: 'rr', opts: [['rr', 'Round-robin'], ['least', 'Least connections']] },
      { type: 'range', id: 'rate', label: 'Requests/s', min: 1, max: 10, value: 4, fmt: function (v) { return v + '/s'; } },
      { type: 'btn', label: 'Send a heavy request', run: function (ctx) { var s = ctx.sim; if (!s.q) return; var ids = ['s1', 's2', 's3'], t = ids[0]; ctx.send(['u', 'lb', t], 'evt', function () { s.q[t] += 6; s.refresh && s.refresh(); }); } }],
    steps: [
      { t: 'One server', tag: 'Problem', title: 'One server has a ceiling', hide: ['lb', 's2', 's3'], links: ['u-s1'],         body: '<p>Every server can finish only so much work per second. Past that, requests <b>queue, then fail</b>.</p><p>Watch the bar on Server 1 fill up. Once it is full, new requests are dropped and the <b>Failed</b> counter climbs.</p>',
        tip: 'Making this one machine bigger (scaling up) helps, but it is still a single point of failure.', note: 'Server 1 handles about 6 units of work per second.',
        changed: ['-One machine takes all traffic'], enter: function (ctx) { lbSetup(ctx, { servers: ['s1'], viaLB: false, heavy: 0, cap: 1.2, rate: 6 }); } },
      { t: 'Add a balancer', tag: 'Technique', title: 'Put a load balancer in front', links: ['u-lb', 'lb-s1', 'lb-s2', 'lb-s3'],
        body: '<p>The balancer is the one address users know. It picks a server for each request, so <b>three servers share the work</b>.</p><p>Round-robin simply takes turns: 1, 2, 3, 1, 2, 3.</p>',
        changed: ['+A balancer picks a server per request', '+Failed requests drop to zero at this rate'],
        enter: function (ctx) { lbSetup(ctx, { servers: ['s1', 's2', 's3'], viaLB: true, heavy: 0, policy: 'rr' }); } },
      { t: 'Uneven work', tag: 'Trade-off', title: 'Equal turns is not equal load', links: ['u-lb', 'lb-s1', 'lb-s2', 'lb-s3'],
        body: '<p>Some requests are heavy (orange). Round-robin does not look at load, so a server can get several heavy ones in a row.</p><p>Use the <b>Policy</b> switch below: <b>least connections</b> sends each request to the server with the least work in flight.</p>',
        trap: 'Assuming round-robin is "fair". It is fair in count, not in cost.', note: 'Flip the policy and compare the busiest-server number.',
        enter: function (ctx) { lbSetup(ctx, { servers: ['s1', 's2', 's3'], viaLB: true, heavy: .3, policy: 'rr' }); } },
      { t: 'Health checks', tag: 'Reliability', title: 'A health check removes a dead server', links: ['u-lb', 'lb-s1', 'lb-s2', 'lb-s3'],
        body: '<p>Server 2 will crash in a moment. The balancer pings each server every second or so. Until it <b>notices</b>, requests sent to Server 2 fail. After that it stops sending any.</p><p>A <b>passive</b> check also learns from real failures. Faster checks mean fewer failed requests, but more probe traffic.</p>',
        changed: ['+Server 2 leaves rotation after about 1.5 s', '-A short burst of failures first'], note: 'Server 2 is about to crash.',
        enter: function (ctx) {
          lbSetup(ctx, { servers: ['s1', 's2', 's3'], viaLB: true, heavy: .1, policy: 'least' });
          ctx.later(1500, function () { ctx.sim.down.s2 = true; ctx.node('s2', { down: true }); ctx.note('Server 2 crashed. The balancer does not know yet.'); ctx.sim.refresh(); });
          ctx.later(3200, function () { ctx.sim.known.s2 = true; ctx.link('lb-s2', 'dim'); ctx.note('Health check failed: Server 2 removed from rotation.'); });
        } },
      { t: 'Recap', tag: 'Recap', title: 'What to say in an interview', links: ['u-lb', 'lb-s1', 'lb-s2', 'lb-s3'],
        body: '<ul><li>A balancer gives <b>capacity</b> (more servers) and <b>availability</b> (skip the dead ones).</li><li>Round-robin is simple; <b>least connections</b> handles uneven requests.</li><li>Health checks need a sensible interval and a way to bring servers back.</li><li>The balancer itself must not become a single point of failure: run more than one.</li></ul>',
        enter: function (ctx) { lbSetup(ctx, { servers: ['s1', 's2', 's3'], viaLB: true, heavy: .15, policy: 'least' }); } }
    ]
  };

  /* ===== 2. Caching ===== */
  function cacheSim(ctx, o) {
    var s = ctx.sim; s.c = {}; s.order = []; s.ver = {}; s.hit = 0; s.miss = 0; s.stale = 0; s.dbq = 0; s.lat = []; s.infl = {}; s.N = 14;
    function key() { var r = Math.random() * 3.2, k = 1; var tot = 0, w = []; for (var i = 1; i <= s.N; i++) { w.push(1 / i); tot += 1 / i; } r = Math.random() * tot; for (i = 0; i < s.N; i++) { r -= w[i]; if (r <= 0) return i + 1; } return 1; }
    function cap() { return ctx.val('size') || 6; }
    function put(k) { if (!s.c[k] && s.order.length >= cap()) { var old = s.order.shift(); delete s.c[old]; } if (!s.c[k]) s.order.push(k); s.c[k] = { ver: s.ver[k] || 1, at: performance.now() }; }
    function chips() {
      var tot = s.hit + s.miss, hr = tot ? s.hit / tot : 0, avg = s.lat.length ? s.lat.reduce(function (a, b) { return a + b; }, 0) / s.lat.length : 0;
      ctx.chip('hr', o.cache ? R(hr * 100) + '%' : 'n/a', o.cache ? (hr > .7 ? 'good' : hr > .4 ? 'warn' : 'bad') : '');
      ctx.chip('lat', R(avg) + ' ms', avg > 25 ? 'bad' : 'good'); ctx.chip('dbq', s.dbq, ''); ctx.chip('stale', s.stale, s.stale ? 'bad' : '');
      ctx.node('db', { bar: Math.min(1, (s.rate || 0) / 7) }); ctx.node('cache', { bar: s.order.length / cap() });
    }
    s.dbRate = []; ctx.every(500, function () { var now = performance.now(); s.dbRate = s.dbRate.filter(function (t) { return now - t < 2000; }); s.rate = s.dbRate.length / 2; chips(); });
    function dbRead(k, cb) { s.dbq++; s.dbRate.push(performance.now()); ctx.send(['app', 'db'], 'evt', function () { ctx.send(['db', 'app'], 'ok', function () { cb(); }, 1.6); }); }
    s.request = function (k) {
      k = k || key(); ctx.send(['u', 'app'], 'req', function () {
        if (!o.cache) { dbRead(k, function () { s.lat.push(40 + Math.random() * 6); if (s.lat.length > 30) s.lat.shift(); ctx.send(['app', 'u'], 'ok', null, 1.6); }); return; }
        ctx.send(['app', 'cache'], 'req', function () {
          var e = s.c[k]; if (e && o.ttl && performance.now() - e.at > o.ttl) { delete s.c[k]; s.order = s.order.filter(function (x) { return x !== k; }); e = null; }
          if (e) {
            s.hit++; if (e.ver !== (s.ver[k] || 1)) s.stale++; s.lat.push(2 + Math.random() * 2); if (s.lat.length > 30) s.lat.shift();
            ctx.send(['cache', 'app'], 'ok', function () { ctx.send(['app', 'u'], 'ok', null, 1.8); }, 1.8);
          } else {
            s.miss++; var fl = s.infl[k];
            if (fl && o.coalesce) { fl.push(1); return; }
            s.infl[k] = []; dbRead(k, function () { put(k); var w = s.infl[k] || []; delete s.infl[k]; s.lat.push(42 + Math.random() * 6); if (s.lat.length > 30) s.lat.shift(); ctx.send(['app', 'u'], 'ok', null, 1.6); w.forEach(function () { ctx.send(['app', 'u'], 'ok', null, 1.6); }); });
          }
        }, 1.4);
      });
    };
    traffic(ctx, function () { return o.rate || ctx.val('crate') || 4; }, function () { s.request(); });
    s.chips = chips; chips();
  }
  var cacheLesson = {
    id: 'caching', title: 'Caching: hits, staleness and stampedes', module: 'System scaling', minutes: 7, level: 'Beginner',
    summary: 'Cache-aside in motion: the cost of a miss, why stale data happens, and what a stampede does to the database.',
    related: { lab: 'cache', lesson: 'lld-cache' }, alt: 'A user request reaches an app server, which checks a cache first and falls back to the database on a miss',
    scene: {
      nodes: [USER, { id: 'app', at: [4.4, 3.8], w: 1.4, d: 1.4, h: 34, c: 'blue', icon: 'server', label: 'App' },
        { id: 'cache', at: [9, 1.2], w: 1.4, d: 1.4, h: 30, c: 'violet', icon: 'cache', label: 'Cache', bar: 1 },
        { id: 'db', at: [9, 6.4], w: 1.6, d: 1.6, h: 36, c: 'green', icon: 'db', label: 'Database', sub: '~40 ms read', bar: 1 }],
      links: [{ id: 'u-app', a: 'u', b: 'app', label: 'GET /item/7' }, { id: 'app-cache', a: 'app', b: 'cache', label: 'get', dy: -6 }, { id: 'app-db', a: 'app', b: 'db', label: 'on a miss: query', dy: 8 }]
    },
    chips: [{ k: 'hr', label: 'Hit ratio', init: '–' }, { k: 'lat', label: 'Avg latency', init: '–' }, { k: 'dbq', label: 'DB reads', init: 0 }, { k: 'stale', label: 'Stale answers', init: 0 }],
    goals: [['Why a database read is the expensive part', 0], ['Cache-aside: miss, fill, hit', 1], ['Staleness, TTL and invalidation', 2], ['Cache stampedes and coalescing', 3]],
    controls: [{ type: 'range', id: 'size', label: 'Cache size', min: 2, max: 14, value: 6, fmt: function (v) { return v + ' keys'; } },
      { type: 'range', id: 'crate', label: 'Requests/s', min: 1, max: 10, value: 4, fmt: function (v) { return v + '/s'; } },
      { type: 'btn', label: 'Update item #1 in the DB', run: function (ctx) { var s = ctx.sim; if (s.ver) { s.ver[1] = (s.ver[1] || 1) + 1; ctx.fx('db', 'ok'); ctx.note('DB changed item #1. The cache still holds the old copy.'); } } },
      { type: 'btn', label: 'Invalidate item #1', run: function (ctx) { var s = ctx.sim; if (s.c) { delete s.c[1]; s.order = s.order.filter(function (x) { return x !== 1; }); ctx.fx('cache', 'ok'); ctx.note('Deleted #1 from the cache. The next read refetches it.'); } } }],
    steps: [
      { t: 'No cache', tag: 'Problem', title: 'Every read goes to the database', hide: ['cache'], links: ['u-app', 'app-db'], body: '<p>Popular items are read again and again. Without a cache each read pays the full database round trip, and the database carries all the load.</p>', changed: ['-Every request costs about 40 ms'],
        enter: function (ctx) { cacheSim(ctx, { cache: false }); } },
      { t: 'Cache-aside', tag: 'Technique', title: 'Check the cache first, fill it on a miss', links: ['u-app', 'app-cache', 'app-db'], body: '<p>The app asks the cache. <b>Hit</b>: answer in a few milliseconds. <b>Miss</b>: read the database, <b>store the result</b>, then answer.</p><p>Hot keys get cached quickly, so the hit ratio climbs and database reads fall. Shrink the cache with the slider and watch the ratio drop.</p>', changed: ['+Hits answer in ~3 ms', '+Database reads fall as the cache warms'], note: 'Cold at first: the first requests are all misses.',
        enter: function (ctx) { cacheSim(ctx, { cache: true }); } },
      { t: 'Stale data', tag: 'Trade-off', title: 'A cache can be out of date', links: ['u-app', 'app-cache', 'app-db'], body: '<p>When the database changes, cached copies do not know. Press <b>Update item #1</b>, then watch <b>Stale answers</b> rise.</p><p>Two fixes: a <b>TTL</b> (copies expire, here after 6 s) and <b>invalidation</b> (delete the key when you write). Try <b>Invalidate item #1</b>.</p>', trap: 'Setting a long TTL and no invalidation for data users expect to see change.', note: 'TTL is 6 seconds in this lesson.',
        enter: function (ctx) { cacheSim(ctx, { cache: true, ttl: 6000 }); } },
      { t: 'Stampede', tag: 'Failure mode', title: 'When a hot key expires, everyone misses at once', links: ['u-app', 'app-cache', 'app-db'], body: '<p>One very popular key expires. In the same instant dozens of requests miss and <b>all</b> query the database for the same row. That spike can take the database down.</p><p>Press <b>Expire the hot key</b>. Then turn on <b>Coalesce misses</b>: one request fetches, the rest wait for it.</p>', changed: ['+Coalescing: one database read serves many waiters'], note: 'Press "Expire the hot key" below.',
        enter: function (ctx) { cacheSim(ctx, { cache: true, rate: 3, coalesce: false }); var s = ctx.sim; s.setCoalesce = function (v) { s.opts = v; }; } },
      { t: 'Recap', tag: 'Recap', title: 'What to say in an interview', links: ['u-app', 'app-cache', 'app-db'], body: '<ul><li>Cache-aside: <b>read through the cache, fill on a miss</b>.</li><li>Cache what is <b>read often and changes rarely</b>.</li><li>Pick TTL and invalidation on purpose; stale data is a business decision.</li><li>Protect hot keys against stampedes with coalescing, jittered TTLs or pre-warming.</li></ul>',
        enter: function (ctx) { cacheSim(ctx, { cache: true, ttl: 8000 }); } }
    ]
  };
  // extra stampede controls
  cacheLesson.controls.push({ type: 'seg', id: 'coal', label: 'Coalesce misses', value: 'off', opts: [['off', 'Off'], ['on', 'On']], on: function () { } });
  cacheLesson.controls.push({ type: 'btn', label: 'Expire the hot key', run: function (ctx, vals) {
    var s = ctx.sim; if (!s.c) return; delete s.c[1]; s.order = s.order.filter(function (x) { return x !== 1; });
    var co = vals.coal === 'on'; s.infl = {}; ctx.note(co ? 'Hot key expired. Coalescing: one database read.' : 'Hot key expired. Every waiter hits the database.');
    for (var i = 0; i < 12; i++) (function (i) { ctx.later(i * 60, function () {
      ctx.send(['u', 'app'], 'req', function () {
        var fl = s.infl[1]; s.miss++;
        if (fl && co) { fl.push(1); return; }
        s.infl[1] = fl || []; s.dbq++; s.dbRate.push(performance.now()); s.dbRate.push(performance.now()); ctx.node('db', { hot: true });
        ctx.send(['app', 'db'], 'evt', function () { ctx.send(['db', 'app'], 'ok', function () { ctx.node('db', { hot: false }); s.c[1] = { ver: s.ver[1] || 1, at: performance.now() }; if (s.order.indexOf(1) < 0) s.order.push(1); var w = s.infl[1] || []; delete s.infl[1]; ctx.send(['app', 'u'], 'ok', null, 1.6); w.forEach(function () { ctx.send(['app', 'u'], 'ok', null, 1.6); }); }, 1.6); });
      });
    }); })(i);
  } });

  /* ===== 3. Rate limiting ===== */
  function rlSim(ctx, o) {
    var s = ctx.sim; s.b = { u1: o.cap, u2: o.cap }; s.al = 0; s.rej = 0; s.apiq = 0; s.backoff = { u1: 0, u2: 0 };
    function refill() { return ctx.val('refill') || 2; }
    function show() {
      var t = o.perKey ? s.b.u1 : s.b.u1; ctx.node('lim', { bar: o.limit === false ? 0 : t / o.cap }); ctx.node('api', { bar: Math.min(1, s.apiq / 10), bad: s.apiq >= 10 });
      ctx.chip('tok', o.limit === false ? 'n/a' : (Math.floor(t * 10) / 10).toFixed(1), t < 1 ? 'warn' : 'good'); ctx.chip('al', s.al, 'good'); ctx.chip('rej', s.rej, s.rej ? 'bad' : '');
    }
    ctx.every(100, function () { s.b.u1 = Math.min(o.cap, s.b.u1 + refill() * .1); s.b.u2 = Math.min(o.cap, s.b.u2 + refill() * .1); s.apiq = Math.max(0, s.apiq - .75); show(); });
    s.fire = function (who) {
      who = who || 'u1';
      if (o.backoff && s.backoff[who] > performance.now()) return;
      ctx.send([who, 'lim'], 'req', function () {
        var okk = o.limit === false || (o.perKey ? s.b[who] : s.b.u1) >= 1;
        if (okk) { if (o.limit !== false) { if (o.perKey) s.b[who] -= 1; else s.b.u1 -= 1; } s.al++; ctx.send(['lim', 'api'], 'req', function () { s.apiq += 1.4; if (s.apiq > 10) { ctx.fx('api', 'bad'); } ctx.send(['api', who], 'ok', null, 2); show(); }); }
        else { s.rej++; ctx.fx('lim', 'bad'); ctx.send(['lim', who], 'bad', null, 1.6); if (o.backoff) s.backoff[who] = performance.now() + 1500; }
        show();
      });
    };
    s.show = show; show();
  }
  var rl = {
    id: 'rate-limiting', title: 'Rate limiting with a token bucket', module: 'Reliability', minutes: 6, level: 'Beginner',
    summary: 'Let bursts through, throttle the rest, and keep one noisy client from hurting everyone.',
    related: { lab: 'ratelimit', lesson: 'be-ratelimit' }, alt: 'Two clients send requests through a rate limiter that holds a bucket of tokens before the API',
    scene: {
      nodes: [{ id: 'u1', at: [0, 6.2], w: 1.8, d: 1.8, h: 12, c: 'slate', icon: 'user', label: 'Good client' }, { id: 'u2', at: [0, 1.4], w: 1.8, d: 1.8, h: 12, c: 'red', icon: 'user', label: 'Noisy client' },
        { id: 'lim', at: [4.6, 3.8], w: 1.4, d: 1.4, h: 32, c: 'yellow', icon: 'shield', label: 'Rate limiter', sub: 'token bucket', bar: 1 },
        { id: 'api', at: [9.2, 3.8], w: 1.6, d: 1.6, h: 38, c: 'blue', icon: 'server', label: 'API', bar: 1 }],
      links: [{ id: 'u1-lim', a: 'u1', b: 'lim', label: 'request', dy: 8 }, { id: 'u2-lim', a: 'u2', b: 'lim', dy: -6 }, { id: 'lim-api', a: 'lim', b: 'api', label: 'allowed' }]
    },
    chips: [{ k: 'tok', label: 'Tokens left', init: '–' }, { k: 'al', label: 'Allowed', init: 0 }, { k: 'rej', label: 'Rejected (429)', init: 0 }],
    goals: [['What happens with no limit', 0], ['How a bucket allows bursts', 1], ['Sustained rate vs burst size', 2], ['Per-client buckets and backoff', 3]],
    controls: [{ type: 'btn', label: 'Send 1 request', run: function (ctx) { ctx.sim.fire && ctx.sim.fire('u1'); } },
      { type: 'btn', label: 'Burst of 8', run: function (ctx) { for (var i = 0; i < 8; i++) (function (i) { ctx.later(i * 70, function () { ctx.sim.fire && ctx.sim.fire('u1'); }); })(i); } },
      { type: 'range', id: 'refill', label: 'Refill', min: 1, max: 6, value: 2, fmt: function (v) { return v + ' tokens/s'; } }],
    steps: [
      { t: 'No limit', tag: 'Problem', title: 'Without a limit, one client can take everything', hide: ['u2'], links: ['u1-lim', 'lim-api'], body: '<p>A client in a tight loop sends far more than the API can serve. The API bar fills, and <b>other users</b> suffer too.</p><p>Press <b>Burst of 8</b> a few times.</p>', note: 'The limiter is switched off in this step.',
        enter: function (ctx) { rlSim(ctx, { cap: 5, limit: false }); } },
      { t: 'Token bucket', tag: 'Technique', title: 'A bucket of tokens', hide: ['u2'], links: ['u1-lim', 'lim-api'], body: '<p>The bucket holds up to <b>5 tokens</b> and refills at a steady rate. Each request takes one. No token means <code>429 Too Many Requests</code>.</p><p>Send single requests, then press <b>Burst of 8</b>: five pass, the rest are rejected.</p>', changed: ['+Bursts up to the bucket size are allowed', '+Average rate is capped by the refill rate'],
        enter: function (ctx) { rlSim(ctx, { cap: 5 }); } },
      { t: 'Two knobs', tag: 'Concept', title: 'Burst size and sustained rate are separate', hide: ['u2'], links: ['u1-lim', 'lim-api'], body: '<p><b>Bucket size</b> decides how big a burst can be. <b>Refill rate</b> decides the long-run average.</p><p>Drag <b>Refill</b> up and down while a steady stream of requests runs. The same traffic is mostly rejected at 1 token/s and mostly allowed at 5.</p>', tip: 'Real APIs often return a <code>Retry-After</code> header so clients know when to try again.',
        enter: function (ctx) { rlSim(ctx, { cap: 5 }); traffic(ctx, function () { return 3; }, function () { ctx.sim.fire('u1'); }); } },
      { t: 'Per client', tag: 'Design', title: 'One bucket per client', links: ['u1-lim', 'u2-lim', 'lim-api'], body: '<p>A single shared bucket lets the noisy client use up everyone\'s tokens. Give <b>each client its own bucket</b> (keyed by user, API key or IP) and the noisy one is throttled while the good one is untouched.</p><p>Here the noisy client sends 8 requests a second.</p>', changed: ['+The noisy client is throttled alone', '+The good client keeps getting 200s'], note: 'Top: the noisy client. Bottom: the good client.',
        enter: function (ctx) { rlSim(ctx, { cap: 5, perKey: true }); traffic(ctx, function () { return 8; }, function () { ctx.sim.fire('u2'); }); ctx.every(900, function () { ctx.sim.fire('u1'); }); } },
      { t: 'Backoff', tag: 'Client side', title: 'Well-behaved clients back off', links: ['u1-lim', 'u2-lim', 'lim-api'], body: '<p>The noisy client now waits after a 429 instead of hammering. Rejections drop and so does wasted work.</p><p>Retries should use <b>exponential backoff with jitter</b> so many clients do not retry in lockstep.</p>', changed: ['+Rejections fall once the client backs off'],
        enter: function (ctx) { rlSim(ctx, { cap: 5, perKey: true, backoff: true }); traffic(ctx, function () { return 8; }, function () { ctx.sim.fire('u2'); }); ctx.every(900, function () { ctx.sim.fire('u1'); }); } },
      { t: 'Recap', tag: 'Recap', title: 'What to say in an interview', links: ['u1-lim', 'u2-lim', 'lim-api'], body: '<ul><li><b>Token bucket</b>: burst up to capacity, average at the refill rate.</li><li>Key the limit by <b>client</b>, and decide where it runs (gateway, service, Redis for a shared count).</li><li>Return <code>429</code> with <code>Retry-After</code>; clients use backoff and jitter.</li><li>Limits protect you; they do not replace capacity planning.</li></ul>',
        enter: function (ctx) { rlSim(ctx, { cap: 5, perKey: true, backoff: true }); ctx.every(700, function () { ctx.sim.fire('u1'); }); } }
    ]
  };

  /* ===== 4. Queues ===== */
  function qSim(ctx, o) {
    var s = ctx.sim; s.depth = 0; s.done = 0; s.dlq = 0; s.dup = 0; s.lat = 0; s.seen = {}; s.id = 0; s.busy = { w1: 0, w2: 0, w3: 0 }; s.lost = 0;
    function workers() { return o.workers || ctx.val('workers') || 1; }
    function show() {
      ctx.node('q', { bar: Math.min(1, s.depth / 30) }); ctx.chip('depth', s.depth, s.depth > 20 ? 'bad' : s.depth > 8 ? 'warn' : 'good'); ctx.chip('done', s.done, 'good');
      ctx.chip('lat', o.sync ? '~800 ms' : '~15 ms', o.sync ? 'bad' : 'good'); ctx.chip('dlq', s.dlq, s.dlq ? 'warn' : '');
      if (o.idem) ctx.chip('dup', s.dup, s.dup ? 'good' : '');
    }
    var w = ['w1', 'w2', 'w3'];
    function work(id) {
      if (s.busy[id] || s.depth <= 0) return; var n = workers(); if (w.indexOf(id) >= n) return;
      s.busy[id] = 1; s.depth--; var job = ++s.id, poison = o.poison && Math.random() < .25, attempts = 0;
      ctx.send(['q', id], 'evt', function () {
        ctx.node(id, { hot: true });
        ctx.later(900, function () {
          ctx.node(id, { hot: false }); s.busy[id] = 0;
          if (poison) { s.retry = (s.retry || 0) + 1; ctx.fx(id, 'bad'); if (Math.random() < .6) { s.dlq++; ctx.send([id, 'dlq'], 'bad'); } else { s.depth++; ctx.send([id, 'q'], 'evt'); } }
          else { s.done++; ctx.send([id, 'out'], 'ok'); if (o.idem && Math.random() < .3) { s.dup++; ctx.fx('q', 'ok'); } }
          show();
        });
      });
    }
    ctx.every(120, function () { w.forEach(work); show(); });
    traffic(ctx, function () { return o.rate != null ? o.rate : (ctx.val('prate') || 2); }, function () {
      if (o.sync) { ctx.send(['u', 'api'], 'req', function () { ctx.send(['api', 'w1'], 'evt', function () { s.busyS = 1; ctx.later(500, function () { s.done++; ctx.send(['w1', 'api'], 'ok'); ctx.send(['api', 'u'], 'ok', null, 1.4); show(); }); }); }); return; }
      ctx.send(['u', 'api'], 'req', function () { ctx.send(['api', 'u'], 'ok', null, 2); ctx.send(['api', 'q'], 'req', function () { s.depth++; show(); }); });
    });
    s.add = function (n) { for (var i = 0; i < n; i++) (function (i) { ctx.later(i * 50, function () { ctx.send(['u', 'api'], 'req', function () { ctx.send(['api', 'q'], 'req', function () { s.depth++; show(); }); }); }); })(i); };
    show();
  }
  var qLesson = {
    id: 'queues', title: 'Queues and background workers', module: 'Service communication', minutes: 7, level: 'Intermediate',
    summary: 'Move slow work off the request path, watch a backlog build, and see what retries, dead letters and duplicates really do.',
    related: { lab: 'queue', lesson: 'be-queues' }, alt: 'An API puts jobs on a queue; worker processes pull jobs and failed ones go to a dead-letter queue',
    scene: {
      nodes: [{ id: 'u', at: [0, 3.8], w: 1.8, d: 1.8, h: 12, c: 'slate', icon: 'user', label: 'User' }, { id: 'api', at: [3.8, 3.8], w: 1.4, d: 1.4, h: 32, c: 'blue', icon: 'server', label: 'API' },
        { id: 'q', at: [7.8, 3.8], w: 2.4, d: 1.1, h: 16, c: 'orange', icon: 'queue', label: 'Queue', sub: 'jobs waiting', bar: 1 },
        { id: 'w1', at: [12.2, .6], w: 1.3, d: 1.3, h: 30, c: 'violet', icon: 'worker', label: 'Worker 1' }, { id: 'w2', at: [12.2, 3.8], w: 1.3, d: 1.3, h: 30, c: 'violet', icon: 'worker', label: 'Worker 2' }, { id: 'w3', at: [12.2, 7], w: 1.3, d: 1.3, h: 30, c: 'violet', icon: 'worker', label: 'Worker 3' },
        { id: 'dlq', at: [7.8, 8], w: 1.5, d: 1.3, h: 14, c: 'red', icon: 'db', label: 'Dead letters' }, { id: 'out', at: [16, 3.8], w: 1.2, d: 1.2, h: 10, c: 'green', icon: 'globe', label: 'Email sent' }],
      links: [{ id: 'u-api', a: 'u', b: 'api', label: 'POST /signup' }, { id: 'api-w1', a: 'api', b: 'w1', label: 'send email (500 ms)', dy: -10 }, { id: 'api-q', a: 'api', b: 'q', label: 'enqueue' },
        { id: 'q-w1', a: 'q', b: 'w1' }, { id: 'q-w2', a: 'q', b: 'w2' }, { id: 'q-w3', a: 'q', b: 'w3' }, { id: 'q-dlq', a: 'q', b: 'dlq', label: 'after repeated failures', dash: 1, dy: 40 }]
    },
    chips: [{ k: 'depth', label: 'Queue depth', init: 0 }, { k: 'done', label: 'Jobs done', init: 0 }, { k: 'lat', label: 'User waits', init: '–' }, { k: 'dlq', label: 'Dead letters', init: 0 }, { k: 'dup', label: 'Duplicates skipped', init: 0 }],
    goals: [['Why slow work blocks the request', 0], ['How a queue decouples producer and consumer', 1], ['Backlog: producers vs workers', 2], ['Retries and dead letters', 3], ['Idempotent consumers', 4]],
    controls: [{ type: 'range', id: 'prate', label: 'Jobs/s in', min: 1, max: 8, value: 2, fmt: function (v) { return v + '/s'; } }, { type: 'range', id: 'workers', label: 'Workers', min: 1, max: 3, value: 1, fmt: function (v) { return v; } },
      { type: 'btn', label: 'Add 15 jobs', run: function (ctx) { ctx.sim.add && ctx.sim.add(15); } }],
    steps: [
      { t: 'Inline work', tag: 'Problem', title: 'Slow work blocks the user', hide: ['q', 'w2', 'w3', 'dlq'], links: ['u-api', 'api-w1'], body: '<p>Signing up sends a welcome email. If the API does that <b>inside the request</b>, the user waits for the email service, and a slow or broken mail server breaks sign-up.</p>', changed: ['-User waits ~800 ms for work they do not need to wait for'],
        enter: function (ctx) { qSim(ctx, { sync: true, rate: 1 }); } },
      { t: 'Add a queue', tag: 'Technique', title: 'Reply fast, do the work later', hide: ['w2', 'w3', 'dlq'], links: ['u-api', 'api-q', 'q-w1'], body: '<p>The API drops a <b>job</b> on a queue and answers at once. A worker takes the job and sends the email in the background.</p><p>The user waits milliseconds, and mail outages no longer break sign-up.</p>', changed: ['+User waits ~15 ms', '+Mail outages only delay emails'],
        enter: function (ctx) { qSim(ctx, { workers: 1, rate: 1 }); } },
      { t: 'Backlog', tag: 'Capacity', title: 'If jobs arrive faster than workers finish, the queue grows', hide: ['dlq'], links: ['u-api', 'api-q', 'q-w1', 'q-w2', 'q-w3'], body: '<p>One worker finishes about one job a second. Push <b>Jobs/s in</b> above that and the <b>queue depth</b> climbs. Add workers with the slider and watch it drain.</p><p>A growing queue is a signal: scale workers, or slow producers down.</p>', tip: 'Alert on queue depth and on the age of the oldest job, not only on errors.',
        enter: function (ctx) { qSim(ctx, {}); } },
      { t: 'Retries', tag: 'Failure mode', title: 'Failures: retry, then park in a dead-letter queue', links: ['u-api', 'api-q', 'q-w1', 'q-w2', 'q-w3', 'q-dlq'], body: '<p>Some jobs always fail (a "poison" job). Blind retries would loop forever and block good jobs.</p><p>Retry a few times with delay, then move the job to a <b>dead-letter queue</b> where a person can inspect it. Red flashes show failed attempts.</p>', changed: ['+Bad jobs stop blocking good ones'], trap: 'Retrying forever with no delay and no limit.',
        enter: function (ctx) { qSim(ctx, { workers: 2, rate: 1.5, poison: true }); } },
      { t: 'Idempotency', tag: 'Correctness', title: 'Queues deliver at least once, so consumers must cope with duplicates', links: ['u-api', 'api-q', 'q-w1', 'q-w2', 'q-w3'], body: '<p>If a worker crashes after sending the email but before confirming, the queue <b>redelivers</b> the job. Without protection the user gets two emails.</p><p>Give each job an <b>id</b> and record processed ids. A second delivery is recognised and skipped (green pulses on the queue).</p>', changed: ['+Duplicate deliveries do nothing'],
        enter: function (ctx) { qSim(ctx, { workers: 2, rate: 1.5, idem: true }); } },
      { t: 'Recap', tag: 'Recap', title: 'What to say in an interview', links: ['u-api', 'api-q', 'q-w1', 'q-w2', 'q-w3'], body: '<ul><li>A queue <b>decouples</b> the fast path from slow work.</li><li>Watch <b>depth and oldest-job age</b>; scale workers on them.</li><li>Retry with backoff, cap attempts, use a <b>dead-letter queue</b>.</li><li>Assume <b>at-least-once</b> delivery and make handlers idempotent.</li></ul>',
        enter: function (ctx) { qSim(ctx, { workers: 2, rate: 1.5, idem: true }); } }
    ]
  };

  /* ===== 5. Replication ===== */
  function repSim(ctx, o) {
    var s = ctx.sim; s.ver = { p: 1, r1: 1, r2: 1 }; s.reads = 0; s.stale = 0; s.lost = 0; s.primary = 'p'; s.down = false; s.recent = 0; s.rrk = 0;
    function lag() { return ctx.val('lag') || 1200; }
    function show() {
      ['p', 'r1', 'r2'].forEach(function (id) { ctx.node(id, { sub: 'v' + s.ver[id] }); });
      ctx.chip('stale', s.stale, s.stale ? 'bad' : 'good'); ctx.chip('reads', s.reads, ''); ctx.chip('lost', s.lost, s.lost ? 'bad' : '');
    }
    s.write = function () {
      if (s.down) { ctx.fx('app', 'bad'); ctx.note('Writes fail: no primary right now.'); return; }
      s.recent = performance.now(); ctx.send(['app', s.primary], 'req', function () { s.ver[s.primary]++; ctx.fx(s.primary, 'ok'); show();
        var v = s.ver[s.primary]; (o.replicas || []).forEach(function (r, i) { if (r === s.primary) return; ctx.send([s.primary, r], 'evt', function () { ctx.later(lag() * (i ? 1.6 : 1), function () { s.ver[r] = Math.max(s.ver[r], v); ctx.fx(r, 'ok'); show(); }); }, .45); });
      });
    };
    s.read = function (from) {
      var reps = o.replicas || ['r1', 'r2'], target = from || (o.replicas ? reps[s.rrk++ % reps.length] : 'p');
      if (o.ryw && performance.now() - s.recent < 2500) target = s.primary;
      if (target === s.primary && s.down) target = reps[0];
      ctx.send(['app', target], 'req', function () { s.reads++; var latest = Math.max(s.ver.p, s.ver.r1, s.ver.r2); if (s.ver[target] < latest) { s.stale++; ctx.fx(target, 'bad'); ctx.note('Read from ' + target.toUpperCase() + ' returned v' + s.ver[target] + ', but v' + latest + ' exists.'); } else ctx.fx(target, 'ok'); ctx.send([target, 'app'], 'ok', null, 1.6); show(); });
    };
    ctx.every(1000, function () { if (o.autoRead) s.read(); });
    s.kill = function () { s.down = true; ctx.node('p', { down: true }); ctx.note('Primary crashed. Writes fail until a replica is promoted.'); ctx.link('app-p', 'dim'); ctx.later(2500, function () {
      var best = s.ver.r1 >= s.ver.r2 ? 'r1' : 'r2'; var lost = Math.max(0, s.ver.p - s.ver[best]); s.lost += lost; s.primary = best; s.down = false; ctx.node(best, { hot: true }); ctx.link('app-' + best, 'on'); ctx.note('Promoted ' + best.toUpperCase() + ' to primary' + (lost ? '; ' + lost + ' write(s) that had not replicated are lost.' : '.')); s.ver.p = s.ver[best]; show(); }); };
    show();
  }
  var rep = {
    id: 'replication', title: 'Replication, lag and failover', module: 'Data systems', minutes: 7, level: 'Intermediate',
    summary: 'Read replicas scale reads, but copies lag. See stale reads happen, how read-your-writes fixes them, and what failover can lose.',
    related: { lab: 'quorum', lesson: 'sd-replication' }, alt: 'An app writes to a primary database that copies changes to two read replicas',
    scene: {
      nodes: [{ id: 'app', at: [0, 3], w: 1.4, d: 1.4, h: 32, c: 'blue', icon: 'server', label: 'App' }, { id: 'p', at: [5.4, 0.2], w: 1.6, d: 1.6, h: 38, c: 'green', icon: 'db', label: 'Primary', sub: 'v1' },
        { id: 'r1', at: [5.4, 6], w: 1.4, d: 1.4, h: 30, c: 'teal', icon: 'db', label: 'Replica 1', sub: 'v1' }, { id: 'r2', at: [10.6, 3], w: 1.4, d: 1.4, h: 30, c: 'teal', icon: 'db', label: 'Replica 2', sub: 'v1' }],
      links: [{ id: 'app-p', a: 'app', b: 'p', label: 'writes' }, { id: 'app-r1', a: 'app', b: 'r1', label: 'reads', dy: 4 }, { id: 'app-r2', a: 'app', b: 'r2', label: 'reads', dx: 60, dy: -2 }, { id: 'p-r1', a: 'p', b: 'r1', label: 'replicate', dash: 1, dy: 34 }, { id: 'p-r2', a: 'p', b: 'r2', label: 'replicate', dash: 1 }]
    },
    chips: [{ k: 'reads', label: 'Reads', init: 0 }, { k: 'stale', label: 'Stale reads', init: 0 }, { k: 'lost', label: 'Lost writes', init: 0 }],
    goals: [['Why a single database limits you', 0], ['Replicas share read load', 1], ['Replication lag and stale reads', 2], ['Read-your-writes routing', 3], ['What failover can lose', 4]],
    controls: [{ type: 'btn', label: 'Write', run: function (ctx) { ctx.sim.write && ctx.sim.write(); } }, { type: 'btn', label: 'Read from a replica', run: function (ctx) { ctx.sim.read && ctx.sim.read(); } },
      { type: 'btn', label: 'Read from primary', run: function (ctx) { ctx.sim.read && ctx.sim.read(ctx.sim.primary); } },
      { type: 'range', id: 'lag', label: 'Replication lag', min: 200, max: 4000, step: 100, value: 1200, fmt: function (v) { return (v / 1000).toFixed(1) + ' s'; } },
      { type: 'btn', label: 'Crash the primary', run: function (ctx) { ctx.step() === 4 && ctx.sim.kill && ctx.sim.kill(); } }],
    steps: [
      { t: 'One database', tag: 'Problem', title: 'One database does everything', hide: ['r1', 'r2'], links: ['app-p'], body: '<p>All reads and writes hit one machine. Reads usually outnumber writes many times over, so this box is the first to run out of room, and if it dies, you are down.</p><p>Press <b>Write</b> and <b>Read from primary</b>: every operation lands on the same node.</p>', enter: function (ctx) { repSim(ctx, { replicas: null }); ctx.sim.rrk = 0; } },
      { t: 'Read replicas', tag: 'Technique', title: 'Copy the data, spread the reads', links: ['app-p', 'app-r1', 'app-r2', 'p-r1', 'p-r2'], body: '<p>The <b>primary</b> takes all writes and streams changes to <b>replicas</b>. Reads can go to any replica, so read capacity grows with each one you add.</p><p>Press <b>Read from a replica</b> repeatedly: reads alternate between replicas.</p>', changed: ['+Reads spread over two copies', '+A replica can be promoted if the primary fails'], enter: function (ctx) { repSim(ctx, { replicas: ['r1', 'r2'] }); } },
      { t: 'Lag', tag: 'Trade-off', title: 'Replicas are a little behind', links: ['app-p', 'app-r1', 'app-r2', 'p-r1', 'p-r2'], body: '<p>Replication is usually <b>asynchronous</b>: the primary confirms a write before replicas have it. For a moment, replicas hold the <b>old version</b>.</p><p>Press <b>Write</b>, then immediately <b>Read from a replica</b>. You get the old version (<b>Stale reads</b> rises). Raise the lag and it gets worse.</p>', trap: 'Writing then reading from a replica in the same request and expecting your own write.', enter: function (ctx) { repSim(ctx, { replicas: ['r1', 'r2'] }); } },
      { t: 'Read your writes', tag: 'Fix', title: 'After you write, read from the primary for a moment', links: ['app-p', 'app-r1', 'app-r2', 'p-r1', 'p-r2'], body: '<p>A common fix: for a short window after a user writes, route <b>that user\'s reads</b> to the primary (or to a replica known to be caught up). Everyone else keeps using replicas.</p><p>Try the same Write then Read: no stale read, because the router sends it to the primary.</p>', changed: ['+Users always see their own writes', '-Slightly more load on the primary'], enter: function (ctx) { repSim(ctx, { replicas: ['r1', 'r2'], ryw: true }); } },
      { t: 'Failover', tag: 'Failure mode', title: 'If the primary dies, a replica takes over', links: ['app-p', 'app-r1', 'app-r2', 'p-r1', 'p-r2'], body: '<p>Press <b>Write</b> a few times, then <b>Crash the primary</b> before replicas catch up. Writes fail during the election, then a replica is promoted.</p><p>Any write the new primary never received is <b>lost</b>. Synchronous replication avoids that, at the price of slower writes.</p>', trap: 'Treating replication as a backup. A bad delete replicates to every copy.', note: 'Write, then crash the primary quickly.', enter: function (ctx) { repSim(ctx, { replicas: ['r1', 'r2'] }); ctx.sim.ver = { p: 1, r1: 1, r2: 1 }; } },
      { t: 'Recap', tag: 'Recap', title: 'What to say in an interview', links: ['app-p', 'app-r1', 'app-r2', 'p-r1', 'p-r2'], body: '<ul><li>Replicas scale <b>reads</b> and give you a failover target. They do not scale writes.</li><li>Async replication means <b>lag</b>: reads can be stale.</li><li>Use read-your-writes routing where users would notice.</li><li>Failover risks losing unreplicated writes; replication is not a backup.</li></ul>', enter: function (ctx) { repSim(ctx, { replicas: ['r1', 'r2'], ryw: true, autoRead: true }); ctx.every(2200, function () { ctx.sim.write(); }); } }
    ]
  };

  /* ===== 6. Request lifecycle ===== */
  function rtt() { return 0; }
  function lifeEnter(upTo, forceKa) {
    return function (ctx) {
      var r = ctx.val('rtt') || 80, ka = forceKa || ctx.val('ka') === 'on';
      var dns = ka ? 0 : R(r * .8), tcp = ka ? 0 : r, tls = ka ? 0 : r, req = r + 20 + 25;
      var parts = [dns, tcp, tls, req];
      function setChips(n) {
        var tot = 0; ['dns', 'tcp', 'tls', 'srv'].forEach(function (k, i) { var v = i < n ? parts[i] : null; if (v != null) tot += v; ctx.chip(k, v == null ? '–' : v + ' ms', v ? '' : 'good'); });
        ctx.chip('tot', n ? tot + ' ms' : '–', tot > 300 ? 'bad' : tot > 150 ? 'warn' : 'good');
      }
      setChips(upTo);
      var seq = [['b', 'dns'], ['b', 'app'], ['b', 'app'], ['b', 'app', 'db']];
      function run(i) {
        if (i >= upTo) return;
        var kind = i === 3 ? 'req' : 'evt';
        if (parts[i] === 0) { run(i + 1); return; }
        ctx.send(seq[i], kind, function () {
          if (i === 3) ctx.send(['db', 'app', 'b'], 'ok', function () { ctx.later(1800, function () { run(0); }); });
          else ctx.send(seq[i].slice().reverse(), 'ok', function () { run(i + 1); }, 1.6);
        });
      }
      run(0);
    };
  }
  var life = {
    id: 'request-lifecycle', title: 'What happens when you open a URL', module: 'Core concepts', minutes: 5, level: 'Beginner',
    summary: 'Follow one page load through DNS, TCP, TLS and the server, with latency adding up as it goes.',
    related: { lab: 'url-journey', lesson: 'base-web' }, alt: 'A browser resolves a name with DNS, connects to an app server, and the server queries a database',
    scene: {
      nodes: [{ id: 'b', at: [0, 3.8], w: 1.8, d: 1.8, h: 12, c: 'slate', icon: 'user', label: 'Browser' }, { id: 'dns', at: [4.4, 1], w: 1.4, d: 1.4, h: 26, c: 'yellow', icon: 'globe', label: 'DNS' },
        { id: 'app', at: [8.6, 3.8], w: 1.5, d: 1.5, h: 36, c: 'blue', icon: 'server', label: 'App server' }, { id: 'db', at: [12.8, 3.8], w: 1.5, d: 1.5, h: 34, c: 'green', icon: 'db', label: 'Database' }],
      links: [{ id: 'b-dns', a: 'b', b: 'dns', label: 'who is example.com?', dy: -6 }, { id: 'b-app', a: 'b', b: 'app', label: 'connect, TLS, GET /' }, { id: 'app-db', a: 'app', b: 'db', label: 'SELECT' }]
    },
    chips: [{ k: 'dns', label: 'DNS lookup', init: '–' }, { k: 'tcp', label: 'TCP connect', init: '–' }, { k: 'tls', label: 'TLS handshake', init: '–' }, { k: 'srv', label: 'Request + server', init: '–' }, { k: 'tot', label: 'Total', init: '–' }],
    goals: [['Turn a name into an address', 0], ['Why connections need round trips', 1], ['Where the milliseconds go', 3], ['How keep-alive cuts the cost', 4]],
    controls: [{ type: 'range', id: 'rtt', label: 'Round trip to server', min: 10, max: 300, step: 10, value: 80, fmt: function (v) { return v + ' ms'; }, on: function (ctx) { ctx.replay(); } }, { type: 'seg', id: 'ka', label: 'Reuse connection', value: 'off', opts: [['off', 'Off'], ['on', 'On']], on: function (ctx) { ctx.replay(); } }],
    steps: [
      { t: 'DNS', tag: 'Step 1', title: 'Turn a name into an address', links: ['b-dns'], body: '<p>Computers connect to IP addresses, not names. The browser asks <b>DNS</b> where <code>example.com</code> lives. Answers are cached, so most lookups are instant; a cold one costs roughly a round trip.</p>', enter: lifeEnter(1) },
      { t: 'TCP', tag: 'Step 2', title: 'Open a connection', links: ['b-dns', 'b-app'], body: '<p>TCP needs a handshake before data can flow: SYN, SYN-ACK, ACK. That is <b>one round trip</b> before the first byte of your request.</p>', enter: lifeEnter(2) },
      { t: 'TLS', tag: 'Step 3', title: 'Encrypt the connection', links: ['b-dns', 'b-app'], body: '<p>For <code>https</code>, client and server agree on keys and the server proves its identity with a certificate. With TLS 1.3 that costs about <b>one more round trip</b>.</p>', enter: lifeEnter(3) },
      { t: 'Request', tag: 'Step 4', title: 'Send the request and do the work', links: ['b-dns', 'b-app', 'app-db'], body: '<p>Now the real work: the browser sends <code>GET /</code>, the app queries the database (about 25 ms here) and renders (about 20 ms), and the response travels back. Add up the chips: for far-away users the <b>network</b> costs more than the server.</p>', changed: ['+Total is the sum of every stage'], enter: lifeEnter(4) },
      { t: 'Keep-alive', tag: 'Optimisation', title: 'Reuse the connection and skip the setup', links: ['b-dns', 'b-app', 'app-db'], body: '<p>Turn <b>Reuse connection</b> on. The next request rides the open connection: no DNS, no TCP, no TLS. That is why HTTP keep-alive, HTTP/2 and CDNs (which move the server closer) matter so much.</p><p>Drag the <b>round trip</b> slider to see distance hurt.</p>', enter: lifeEnter(4, true) },
      { t: 'Recap', tag: 'Recap', title: 'What to say in an interview', links: ['b-dns', 'b-app', 'app-db'], body: '<ul><li>URL → <b>DNS</b> → <b>TCP</b> → <b>TLS</b> → HTTP request → app → database → response.</li><li>Each setup stage costs <b>round trips</b>, so latency to the user matters.</li><li>Reduce it with caching, keep-alive and a CDN.</li></ul>', enter: lifeEnter(4) }
    ]
  };

  window.VLESSONS = [life, lb, cacheLesson, rl, qLesson, rep];
})();
