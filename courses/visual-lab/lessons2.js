/* Visual Lab lessons, part 2. Same format as lessons.js. Numbers are teaching examples. */
(function () {
  'use strict';
  var R = Math.round;
  // world-aligned grid in screen tile units: i runs along world x, j along world y (72 world units apart)
  function grid(a0, b0, i, j, step) { step = step || 2.3; return [a0 + step * i - step * j, b0 + step / 2 * i + step / 2 * j]; }
  function traffic(ctx, rate, spawn) { var s = ctx.sim; s.acc = 0; ctx.every(100, function () { s.acc += rate() * 0.1; while (s.acc >= 1) { s.acc -= 1; spawn(); } }); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function fmt(n) { return n >= 1e9 ? (n / 1e9).toFixed(n >= 1e10 ? 0 : 1) + 'B' : n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M' : n >= 1e3 ? R(n).toLocaleString('en-US') : String(R(n)); }

  /* ===== Capacity estimation ===== */
  var WEB = []; for (var i = 0; i < 5; i++) for (var j = 0; j < 2; j++) WEB.push({ id: 'w' + (i * 2 + j), at: grid(5.4, -0.2, i, j), kind: 'server', label: '' });
  var STORE = []; for (var a = 0; a < 2; a++) for (var b2 = 0; b2 < 2; b2++) STORE.push({ id: 'd' + (a * 2 + b2), at: grid(17.6, 6.6, a, b2, 2.1), kind: 'db', label: '', size: 0.9 });
  function cap(v) {
    var dau = v.dau * 1e6, rpu = v.rpu, perDay = dau * rpu, avg = perDay / 86400, peak = avg * 3, servers = Math.ceil(peak / 1000) + 1;
    var photos = dau / 12, storeYr = photos * 3e6 * 365, views = dau * 20, egress = views * 1e5 * 8 / 86400 * 3; // bits/s at peak
    var cacheGB = dau * 2e3 / 1e9 + photos * 1e3 / 1e9;
    return { dau: dau, perDay: perDay, avg: avg, peak: peak, servers: servers, photos: photos, storeYr: storeYr, egress: egress, cacheGB: cacheGB };
  }
  function capChips(ctx, m, upTo) {
    ctx.chip('dau', fmt(m.dau));
    ctx.chip('avg', upTo >= 1 ? fmt(m.avg) : '?', upTo === 1 ? 'accent' : '');
    ctx.chip('peak', upTo >= 2 ? fmt(m.peak) : '?', upTo === 2 ? 'accent' : '');
    ctx.chip('srv', upTo >= 3 ? String(m.servers) : '?', upTo === 3 ? 'accent' : '');
    ctx.chip('sto', upTo >= 4 ? fmt(m.storeYr / 1e12) + ' TB' : '?', upTo === 4 ? 'accent' : '');
  }
  function capEnter(upTo, show) {
    return function (ctx) {
      var v = { dau: ctx.val('dau') || 12, rpu: ctx.val('rpu') || 20 }, m = cap(v);
      capChips(ctx, m, upTo);
      var n = upTo >= 3 ? Math.min(10, m.servers) : 10;
      WEB.forEach(function (w, k) { ctx.node(w.id, { hidden: !(show.web) || k >= n }); });
      ctx.node('u', { sub: fmt(m.dau) + ' daily users' });
      var cards = [
        { title: 'The question', rows: ['A photo app: ' + fmt(m.dau) + ' daily users', 'Each makes ~' + v.rpu + ' requests a day', 'Each uploads 1 photo every 12 days', 'Will one server do?'], hi: 3 },
        { title: 'Requests per second', rows: [fmt(m.dau) + ' × ' + v.rpu + ' = ' + fmt(m.perDay) + ' req/day', '1 day = 86,400 s  (≈ 100k)', fmt(m.perDay) + ' ÷ 86,400 ≈ ' + fmt(m.avg) + ' req/s'], hi: 2 },
        { title: 'Plan for the peak', rows: ['Traffic is not flat: evenings spike', 'Rule of thumb: peak ≈ 2–3 × average', fmt(m.avg) + ' × 3 ≈ ' + fmt(m.peak) + ' req/s'], hi: 2 },
        { title: 'How many servers?', rows: ['One app server ≈ 1,000 req/s', fmt(m.peak) + ' ÷ 1,000 → ' + Math.ceil(m.peak / 1000), '+1 spare so one can fail → ' + m.servers], hi: 2 },
        { title: 'Storage per year', rows: ['New photos: ' + fmt(m.photos) + ' a day', '× 3 MB each = ' + fmt(m.photos * 3e6 / 1e12) + ' TB a day', '× 365 ≈ ' + fmt(m.storeYr / 1e12) + ' TB a year'], hi: 2 },
        { title: 'Bandwidth out', rows: ['Each user views ~20 images a day', fmt(m.dau * 20) + ' × 100 KB = ' + fmt(m.dau * 20 * 1e5 / 1e12) + ' TB/day', 'peak ≈ ' + (m.egress / 1e9).toFixed(1) + ' Gbit/s → serve from a CDN'], hi: 2 },
        { title: 'Hot data in RAM', rows: ['profiles: ' + fmt(m.dau) + ' × 2 KB = ' + R(m.dau * 2e3 / 1e9) + ' GB', 'today’s photo metadata: ' + fmt(m.photos) + ' × 1 KB', '≈ ' + R(m.cacheGB) + ' GB → one 64 GB cache box'], hi: 2 },
        { title: 'Handy numbers', rows: ['1 day ≈ 100,000 s', '1M req/day ≈ 12 req/s', '1 KB × 1M = 1 GB', '1 MB × 1M = 1 TB', 'peak ≈ 2–3 × average'] }
      ];
      ctx.card(cards[Math.min(upTo, cards.length - 1)]);
      if (show.req) traffic(ctx, function () { return 3; }, function () { var t = WEB[Math.floor(Math.random() * Math.min(n, WEB.length))].id; ctx.send(['u', t], 'req', function () { ctx.send([t, 'u'], 'ok', null, 1.6); }); });
      if (show.store) ctx.every(900, function () { var t = pick(WEB.slice(0, n)).id, d = pick(STORE).id; ctx.send([t, d], 'evt'); });
      if (show.cdn) ctx.every(500, function () { ctx.send(['cdn', 'u'], 'ok', null, 1.2); });
      if (show.cache) ctx.every(700, function () { var t = pick(WEB.slice(0, n)).id; ctx.send([t, 'cache'], 'req', function () { ctx.send(['cache', t], 'ok', null, 1.6); }); });
    };
  }
  var capacity = {
    id: 'capacity', title: 'Capacity estimation', module: 'Core concepts', minutes: 8, level: 'Beginner',
    summary: 'Use a sample workload to estimate request rates, servers, storage, bandwidth and cache memory, with round numbers.',
    related: { lab: 'estimate' }, alt: 'A crowd of users sends requests to a web tier of ten servers; the servers use a cache and write photos to a storage cluster, and a CDN serves images back to users',
    scene: {
      nodes: [{ id: 'u', at: [0, 6.6], kind: 'users', label: 'users', size: 1.25 }, { id: 'cache', at: [1.6, 0.4], kind: 'cache', label: 'Cache', sub: '~25 GB' },
        { id: 'cdn', at: [8.2, 10.6], kind: 'cdn', label: 'CDN' }].concat(WEB, STORE),
      zones: [{ id: 'web', nodes: WEB.map(function (w) { return w.id; }), label: 'web tier · app servers', pad: 16 }, { id: 'store', nodes: STORE.map(function (d) { return d.id; }), label: 'storage', pad: 16 }],
      links: [{ id: 'u-web', a: 'u', b: 'w4', label: 'requests', dy: 8 }, { id: 'web-cache', a: 'w0', b: 'cache', label: 'hot reads' }, { id: 'web-store', a: 'w9', b: 'd0', label: 'photo writes' }, { id: 'store-cdn', a: 'd2', b: 'cdn', label: 'cache fill', dash: 1 }, { id: 'cdn-u', a: 'cdn', b: 'u', label: 'images' }]
    },
    chips: [{ k: 'dau', icon: 'users', label: 'Daily users', init: '12M' }, { k: 'avg', icon: 'gauge', label: 'Avg req / s', init: '?' }, { k: 'peak', icon: 'peak', label: 'Peak req / s', init: '?' }, { k: 'srv', icon: 'server', label: 'Servers', init: '?' }, { k: 'sto', icon: 'db', label: 'Storage / year', init: '?' }],
    goals: [['Daily users → requests per second', 1], ['Size for the peak, not the average', 2], ['Estimate servers and storage', 4], ['Bandwidth and memory estimates', 6], ['A few numbers worth memorising', 7]],
    controls: [{ type: 'range', id: 'dau', label: 'Daily users', min: 1, max: 60, value: 12, fmt: function (v) { return v + 'M'; }, on: function (ctx) { ctx.replay(); } },
      { type: 'range', id: 'rpu', label: 'Requests / user / day', min: 5, max: 60, value: 20, on: function (ctx) { ctx.replay(); } }],
    steps: [
      { t: 'Assumptions', tag: 'Setup', title: 'Write the assumptions down first', hide: WEB.map(function (w) { return w.id; }).concat(STORE.map(function (d) { return d.id; }), ['cache', 'cdn']), hideZones: ['web', 'store'], links: [],
        body: '<p>Estimation starts from a few numbers you either know or agree on: <b>how many users</b>, <b>how often they act</b>, and <b>how big the things they make are</b>.</p><p>Say them out loud in the interview. A wrong guess is fine; a hidden one is not.</p>', tip: 'Round everything. 86,400 seconds is "about 100,000". Napkin math is about the order of magnitude.', enter: capEnter(0, {}) },
      { t: 'Request rate', tag: 'Technique', title: 'Daily users → requests per second', hide: STORE.map(function (d) { return d.id; }).concat(['cache', 'cdn']), hideZones: ['store'], links: ['u-web'],
        body: '<p>Multiply users by actions per user to get requests per day, then divide by the seconds in a day.</p><p>Drag the sliders under the stage: every number on this page follows.</p>', tip: '1 million requests a day is only about 12 a second.', changed: ['+Average load computed'], enter: capEnter(1, { web: 1, req: 1 }) },
      { t: 'Peak', tag: 'Technique', title: 'Plan for the peak, not the average', hide: STORE.map(function (d) { return d.id; }).concat(['cache', 'cdn']), hideZones: ['store'], links: ['u-web'],
        body: '<p>Traffic follows people. Evenings, launches and sales days run two or three times the daily average.</p><p>Capacity planned for the average falls over every evening.</p>', changed: ['+Peak ≈ 3 × average'], enter: capEnter(2, { web: 1, req: 1 }) },
      { t: 'Servers', tag: 'Capacity', title: 'How many app servers?', hide: STORE.map(function (d) { return d.id; }).concat(['cache', 'cdn']), hideZones: ['store'], links: ['u-web'],
        body: '<p>Assume one stateless app server handles about <b>1,000 simple requests a second</b>. Divide the peak by that, then add a spare so a single failure does not overload the rest.</p>', trap: 'Forgetting headroom. At 100% planned utilisation, one slow deploy is an outage.', changed: ['+Web tier sized from the peak'], enter: capEnter(3, { web: 1, req: 1 }) },
      { t: 'Storage', tag: 'Capacity', title: 'How much storage?', hide: ['cache', 'cdn'], links: ['u-web', 'web-store'],
        body: '<p>Count what is <b>created</b>, not what is read: new photos a day × size × 365.</p><p>Then remember replication: three copies triples the raw disk.</p>', changed: ['+Storage cluster sized per year'], enter: capEnter(4, { web: 1, req: 1, store: 1 }) },
      { t: 'Bandwidth', tag: 'Capacity', title: 'How much network?', hide: ['cache'], links: ['u-web', 'web-store', 'store-cdn', 'cdn-u'],
        body: '<p>Reads are what cost bandwidth here: every view downloads an image. Tens of gigabits per second at peak is a job for a <b>CDN</b>, not your app servers.</p>', changed: ['+Images served from the CDN'], enter: capEnter(5, { web: 1, req: 1, store: 1, cdn: 1 }) },
      { t: 'Cache size', tag: 'Technique', title: 'Will the hot data fit in memory?', links: ['u-web', 'web-store', 'store-cdn', 'cdn-u', 'web-cache'],
        body: '<p>Feeds read profiles and photo metadata constantly. Could a cache hold the hot part? Profiles plus today’s metadata come to a few tens of gigabytes.</p><p>That fits in one cache server (with a second for redundancy). No exotic architecture needed.</p>', tip: 'Napkin math often says "this is smaller than you think". That is as valuable as finding something big.', changed: ['+Cache: hot data in RAM'], enter: capEnter(6, { web: 1, req: 1, store: 1, cdn: 1, cache: 1 }) },
      { t: 'Numbers', tag: 'Reference', title: 'Numbers worth memorising', links: ['u-web', 'web-store', 'store-cdn', 'cdn-u', 'web-cache'],
        body: '<p>A handful of conversions cover most interview estimates. Learn these and you can size almost anything in a minute.</p>', enter: capEnter(7, { web: 1, req: 1, store: 1, cdn: 1, cache: 1 }) },
      { t: 'Recap', tag: 'Recap', title: 'What to say in an interview', links: ['u-web', 'web-store', 'store-cdn', 'cdn-u', 'web-cache'],
        body: '<ul><li>State assumptions: users, actions per user, object sizes.</li><li>Requests/s = per day ÷ ~100k; size for <b>2–3× the average</b>.</li><li>Servers from peak ÷ per-server capacity, plus a spare.</li><li>Storage from what is created per day × 365 × replicas.</li><li>Bandwidth points to a CDN; hot data often fits in one cache.</li></ul>', enter: capEnter(7, { web: 1, req: 1, store: 1, cdn: 1, cache: 1 }) }
    ]
  };

  /* ===== CDN ===== */
  function cdnSim(ctx, o) {
    var s = ctx.sim; s.c = { eu: {}, as: {} }; s.hits = 0; s.miss = 0; s.lat = []; s.origin = 0; s.ver = 1;
    var RTT = { eu: 30, as: 260 };
    function chips() { var tot = s.hits + s.miss, avg = s.lat.length ? s.lat.reduce(function (x, y) { return x + y; }, 0) / s.lat.length : 0;
      ctx.chip('hr', o.cdn ? (tot ? R(s.hits / tot * 100) : 0) + '%' : 'n/a', o.cdn ? 'good' : ''); ctx.chip('lat', R(avg) + ' ms', avg > 150 ? 'bad' : avg > 60 ? 'warn' : 'good'); ctx.chip('org', s.origin); ctx.chip('ver', 'v' + s.ver); ctx.node('org', { bar: Math.min(1, (s.rate || 0) / 4) }); }
    s.times = []; ctx.every(500, function () { var now = performance.now(); s.times = s.times.filter(function (t) { return now - t < 2000; }); s.rate = s.times.length / 2; chips(); });
    function origin(from, cb) { s.origin++; s.times.push(performance.now()); ctx.send([from, 'org'], 'evt', function () { ctx.send(['org', from], 'ok', cb, 1.5); }); }
    s.get = function (reg) {
      var crowd = reg === 'eu' ? 'ueu' : 'uas', edge = reg === 'eu' ? 'eeu' : 'eas', obj = 'img' + Math.floor(Math.random() * 3);
      if (!o.cdn) { ctx.send([crowd, 'org'], 'req', function () { s.origin++; s.times.push(performance.now()); s.miss++; s.lat.push(RTT[reg] * 2 + 20); trim(); ctx.send(['org', crowd], 'ok', null, 1.4); }); return; }
      ctx.send([crowd, edge], 'req', function () {
        var e = s.c[reg][obj];
        if (e && e.v === s.ver && (!o.ttl || performance.now() - e.t < o.ttl)) { s.hits++; s.lat.push(12); trim(); ctx.fx(edge, 'ok'); ctx.send([edge, crowd], 'ok', null, 1.8); }
        else if (e && e.v !== s.ver && !o.purged) { s.hits++; s.stale = (s.stale || 0) + 1; s.lat.push(12); trim(); ctx.fx(edge, 'bad'); ctx.send([edge, crowd], 'ok', null, 1.8); ctx.note('Served the old version from the edge: stale.'); }
        else { s.miss++; s.lat.push(12 + RTT[reg] * 2); trim(); origin(edge, function () { s.c[reg][obj] = { v: s.ver, t: performance.now() }; ctx.send([edge, crowd], 'ok', null, 1.8); }); }
      });
    };
    function trim() { if (s.lat.length > 30) s.lat.shift(); chips(); }
    chips();
  }
  var cdn = {
    id: 'cdn', title: 'Content delivery networks', module: 'System scaling', minutes: 6, level: 'Beginner',
    summary: 'Edge caches near users: why distance dominates latency, what a hit and a miss cost, and why a deploy needs a purge.',
    related: { lab: 'cdn' }, alt: 'Users in Europe and Asia fetch images either from a distant origin server or from an edge cache in their own region',
    scene: {
      nodes: [{ id: 'ueu', at: [0, 1.6], kind: 'users', label: 'users · Europe', size: .9 }, { id: 'eeu', at: [4.6, 1.6], kind: 'cdn', label: 'Edge', sub: 'Frankfurt' },
        { id: 'uas', at: [0, 8.2], kind: 'users', label: 'users · Asia', size: .9 }, { id: 'eas', at: [4.6, 8.2], kind: 'cdn', label: 'Edge', sub: 'Singapore' },
        { id: 'org', at: [11.6, 4.9], kind: 'server', label: 'Origin', sub: 'Virginia', meter: true }, { id: 'bucket', at: [15.8, 4.9], kind: 'db', label: 'Images' }],
      links: [{ id: 'ueu-org', a: 'ueu', b: 'org', label: '~30 ms each way', dy: -10 }, { id: 'uas-org', a: 'uas', b: 'org', label: '~260 ms each way', dy: 12 },
        { id: 'ueu-e', a: 'ueu', b: 'eeu', label: 'nearby' }, { id: 'uas-e', a: 'uas', b: 'eas', label: 'nearby' }, { id: 'eeu-org', a: 'eeu', b: 'org', label: 'miss: fetch', dash: 1 }, { id: 'eas-org', a: 'eas', b: 'org', label: 'miss: fetch', dash: 1 }, { id: 'org-b', a: 'org', b: 'bucket', label: 'read' }]
    },
    chips: [{ k: 'lat', icon: 'clock', label: 'Avg latency', init: '–' }, { k: 'hr', icon: 'bolt', label: 'Edge hit ratio', init: '–' }, { k: 'org', icon: 'server', label: 'Origin requests', init: 0 }, { k: 'ver', icon: 'list', label: 'Image version', init: 'v1' }],
    goals: [['Why distance is the cost', 0], ['Hits are served at the edge', 1], ['A miss pays the long trip once', 2], ['Stale content and purges', 3]],
    controls: [{ type: 'btn', label: 'Request from Europe', run: function (ctx) { ctx.sim.get && ctx.sim.get('eu'); } }, { type: 'btn', label: 'Request from Asia', run: function (ctx) { ctx.sim.get && ctx.sim.get('as'); } },
      { type: 'btn', label: 'Deploy new image', run: function (ctx) { if (ctx.sim.c) { ctx.sim.ver++; ctx.fx('org', 'ok'); ctx.note('Origin has v' + ctx.sim.ver + '. Edges still hold the old copy.'); } } },
      { type: 'btn', label: 'Purge the edges', run: function (ctx) { if (ctx.sim.c) { ctx.sim.c = { eu: {}, as: {} }; ctx.fx('eeu', 'evt'); ctx.fx('eas', 'evt'); ctx.note('Edges purged: next requests refetch from the origin.'); } } }],
    steps: [
      { t: 'No CDN', tag: 'Problem', title: 'Every image crosses the ocean', hide: ['eeu', 'eas'], links: ['ueu-org', 'uas-org', 'org-b'], body: '<p>The origin is in Virginia. A user in Singapore pays about <b>260 ms each way</b> for every image, before the server does any work. Physics, not code.</p>', card: { title: 'Round trips', icon: 'globe', rows: ['Frankfurt → Virginia  ≈ 30 ms', 'Singapore → Virginia ≈ 260 ms', 'light in fibre ≈ 200 km per ms'] },
        enter: function (ctx) { cdnSim(ctx, { cdn: false }); traffic(ctx, function () { return 2; }, function () { ctx.sim.get(Math.random() < .5 ? 'eu' : 'as'); }); } },
      { t: 'Edge hits', tag: 'Technique', title: 'Serve copies from nearby edges', links: ['ueu-e', 'uas-e', 'eeu-org', 'eas-org', 'org-b'], body: '<p>A CDN keeps copies of static files on <b>edge servers</b> in many cities. Once an edge has the image, users near it get it in about 12 ms, and the origin never hears about it.</p>', changed: ['+Most requests stop at the edge', '+Origin load drops'],
        enter: function (ctx) { cdnSim(ctx, { cdn: true }); traffic(ctx, function () { return 2.4; }, function () { ctx.sim.get(Math.random() < .5 ? 'eu' : 'as'); }); } },
      { t: 'Misses', tag: 'Concept', title: 'The first request pays for everyone', links: ['ueu-e', 'uas-e', 'eeu-org', 'eas-org', 'org-b'], body: '<p>An edge that does not have the file (a <b>miss</b>) fetches it from the origin, stores it, and then serves it. The first Asian user pays the long trip; the next thousand do not.</p><p>Press <b>Request from Asia</b> a few times and watch the latency chip fall.</p>', enter: function (ctx) { cdnSim(ctx, { cdn: true }); } },
      { t: 'Stale', tag: 'Trade-off', title: 'Deploys need a purge or versioned names', links: ['ueu-e', 'uas-e', 'eeu-org', 'eas-org', 'org-b'], body: '<p>Press <b>Deploy new image</b>, then request from both regions: the edges still serve the old one (red flashes). Either <b>purge</b> the edges, wait out the TTL, or give the new file a new name such as <code>logo.v2.png</code>.</p>', trap: 'Caching personalised or private responses at a shared edge. Mark them <code>Cache-Control: private</code>.', enter: function (ctx) { cdnSim(ctx, { cdn: true }); traffic(ctx, function () { return 1.6; }, function () { ctx.sim.get(Math.random() < .5 ? 'eu' : 'as'); }); } },
      { t: 'Recap', tag: 'Recap', title: 'What to say in an interview', links: ['ueu-e', 'uas-e', 'eeu-org', 'eas-org', 'org-b'], body: '<ul><li>A CDN caches static content <b>close to users</b>: lower latency and far less origin load.</li><li>A miss fetches from the origin once; later requests hit.</li><li>Control freshness with TTLs, purges and versioned file names.</li><li>Keep private, per-user responses out of shared caches.</li></ul>', enter: function (ctx) { cdnSim(ctx, { cdn: true }); traffic(ctx, function () { return 2; }, function () { ctx.sim.get(Math.random() < .5 ? 'eu' : 'as'); }); } }
    ]
  };

  /* ===== Sharding ===== */
  function shardSim(ctx, o) {
    var s = ctx.sim, ids = o.shards; s.load = {}; ids.forEach(function (d) { s.load[d] = 0; }); s.n = 0; s.next = 1000;
    function route(key) {
      if (ids.length === 1) return ids[0];
      if (o.mode === 'range') return key < 4000 ? ids[0] : key < 8000 ? ids[1] : ids[2];
      var h = (key * 2654435761) >>> 0; return ids[h % ids.length];
    }
    function chips() { var vals = ids.map(function (d) { return s.load[d]; }), mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals), tot = vals.reduce(function (a, b) { return a + b; }, 0);
      ids.forEach(function (d) { ctx.node(d, { bar: Math.min(1, s.load[d] / 12) }); });
      ctx.chip('hot', tot ? R(mx / tot * 100) + '%' : '–', ids.length > 1 && tot && mx / tot > .55 ? 'bad' : 'good'); ctx.chip('fan', o.fan ? ids.length + ' shards' : '1 shard', o.fan ? 'warn' : 'good'); ctx.chip('keys', s.n); }
    ctx.every(200, function () { ids.forEach(function (d) { s.load[d] = Math.max(0, s.load[d] - 0.5); }); chips(); });
    s.write = function (key) {
      if (o.fan) { ids.forEach(function (d) { ctx.send(['app', 'rt', d], 'req', function () { s.load[d] += 1; ctx.send([d, 'rt'], 'ok', null, 1.6); }); }); s.n++; return; }
      var t = route(key); s.n++; ctx.send(['app', 'rt', t], 'req', function () { s.load[t] += 1.4; ctx.send([t, 'rt'], 'ok', null, 1.6); chips(); });
    };
    chips();
  }
  var sharding = {
    id: 'sharding', title: 'Sharding and hot keys', module: 'Data systems', minutes: 7, level: 'Intermediate',
    summary: 'Split one database across shards by range or by hash, watch a hotspot form, and see what a cross-shard query costs.',
    related: { lab: 'shard', lesson: 'sd-sharding' }, alt: 'An app server sends queries through a shard router to three database shards',
    scene: {
      nodes: [{ id: 'app', at: [0, 4], kind: 'server', label: 'App' }, { id: 'rt', at: [4.6, 4], kind: 'lb', label: 'Shard', sub: 'router' },
        { id: 'big', at: [9.6, 4], kind: 'db', label: 'One DB', meter: true, size: 1.2 },
        { id: 'd1', at: grid(8.4, 1.4, 0, 0), kind: 'db', label: 'Shard 1', meter: true }, { id: 'd2', at: grid(8.4, 1.4, 1, 0), kind: 'db', label: 'Shard 2', meter: true }, { id: 'd3', at: grid(8.4, 1.4, 2, 0), kind: 'db', label: 'Shard 3', meter: true }],
      zones: [{ id: 'cluster', nodes: ['d1', 'd2', 'd3'], label: 'shards', pad: 16 }],
      links: [{ id: 'app-rt', a: 'app', b: 'rt', label: 'user_id → ?' }, { id: 'rt-big', a: 'rt', b: 'big' }, { id: 'rt-d1', a: 'rt', b: 'd1', label: 'ids 0–3,999', dx: -30, dy: -10 }, { id: 'rt-d2', a: 'rt', b: 'd2' }, { id: 'rt-d3', a: 'rt', b: 'd3', label: '8,000+', dx: 10, dy: 16 }]
    },
    chips: [{ k: 'hot', icon: 'gauge', label: 'Busiest shard share', init: '–' }, { k: 'keys', icon: 'db', label: 'Writes', init: 0 }, { k: 'fan', icon: 'link', label: 'Shards per query', init: '1 shard' }],
    goals: [['Why one database stops scaling', 0], ['Range sharding and its hotspot', 2], ['Hash sharding spreads load', 3], ['Hot keys and cross-shard queries', 5]],
    controls: [{ type: 'btn', label: 'Write a new user', run: function (ctx) { var s = ctx.sim; if (s.write) s.write(s.next++); } }, { type: 'btn', label: 'Burst of 10', run: function (ctx) { var s = ctx.sim; for (var i = 0; i < 10; i++) (function (i) { ctx.later(i * 90, function () { if (s.write) s.write(s.next++); }); })(i); } }],
    steps: [
      { t: 'One DB', tag: 'Problem', title: 'One machine holds everything', hide: ['d1', 'd2', 'd3'], hideZones: ['cluster'], links: ['app-rt', 'rt-big'], body: '<p>Replicas help with reads, but every <b>write</b> still lands on one primary, and the whole dataset must fit on its disks. Past a point you have to split the data.</p>',
        enter: function (ctx) { shardSim(ctx, { shards: ['big'] }); traffic(ctx, function () { return 7; }, function () { ctx.sim.write(1000 + R(Math.random() * 9000)); }); } },
      { t: 'Split', tag: 'Technique', title: 'Shard: each machine owns part of the keys', hide: ['big'], links: ['app-rt', 'rt-d1', 'rt-d2', 'rt-d3'], body: '<p>Each <b>shard</b> is an independent database that owns a slice of the keys. A router (or the client library) decides which shard a key belongs to. Writes and storage now scale with the number of shards.</p>', changed: ['+Three shards share the work'],
        enter: function (ctx) { shardSim(ctx, { shards: ['d1', 'd2', 'd3'], mode: 'hash' }); traffic(ctx, function () { return 7; }, function () { ctx.sim.write(R(Math.random() * 12000)); }); } },
      { t: 'Range', tag: 'Trade-off', title: 'Range sharding: new users all land on one shard', hide: ['big'], links: ['app-rt', 'rt-d1', 'rt-d2', 'rt-d3'], body: '<p>Split by ranges of <code>user_id</code>: easy to reason about and good for range scans. But ids grow over time, so <b>every new signup</b> goes to the last shard while the others sit idle.</p>', trap: 'Range-sharding on a timestamp or an auto-increment id: the newest range is always the hot one.',
        enter: function (ctx) { shardSim(ctx, { shards: ['d1', 'd2', 'd3'], mode: 'range' }); var s = ctx.sim; s.next = 8200; traffic(ctx, function () { return 6; }, function () { s.write(s.next++); }); } },
      { t: 'Hash', tag: 'Fix', title: 'Hash sharding spreads writes evenly', hide: ['big'], links: ['app-rt', 'rt-d1', 'rt-d2', 'rt-d3'], body: '<p>Shard by <code>hash(user_id)</code> instead. Consecutive ids scatter across shards, so the load evens out.</p><p>The price: a range query ("users 100 to 200") now has to ask every shard.</p>', changed: ['+Even load', '-Range queries touch every shard'],
        enter: function (ctx) { shardSim(ctx, { shards: ['d1', 'd2', 'd3'], mode: 'hash' }); var s = ctx.sim; s.next = 8200; traffic(ctx, function () { return 6; }, function () { s.write(s.next++); }); } },
      { t: 'Hot key', tag: 'Failure mode', title: 'One celebrity can still melt a shard', hide: ['big'], links: ['app-rt', 'rt-d1', 'rt-d2', 'rt-d3'], body: '<p>Hashing spreads <i>keys</i>, not <i>traffic</i>. If one key (a celebrity’s post) gets half of all writes, its shard is hot no matter how you hash.</p><p>Fixes: split that key into sub-keys (<code>post:42#0..7</code>), cache it, or give it its own shard.</p>',
        enter: function (ctx) { shardSim(ctx, { shards: ['d1', 'd2', 'd3'], mode: 'hash' }); var s = ctx.sim; traffic(ctx, function () { return 7; }, function () { s.write(Math.random() < .6 ? 4242 : R(Math.random() * 12000)); }); } },
      { t: 'Fan-out', tag: 'Trade-off', title: 'Queries without the shard key ask everyone', hide: ['big'], links: ['app-rt', 'rt-d1', 'rt-d2', 'rt-d3'], body: '<p>"Find users by email" when you sharded by <code>user_id</code>: the router does not know which shard, so it asks <b>all of them</b> and merges the answers. Latency is the slowest shard’s.</p><p>Fix with a secondary index table keyed by email, or choose the shard key from your most common query.</p>',
        enter: function (ctx) { shardSim(ctx, { shards: ['d1', 'd2', 'd3'], mode: 'hash', fan: true }); traffic(ctx, function () { return 1.2; }, function () { ctx.sim.write(0); }); } },
      { t: 'Recap', tag: 'Recap', title: 'What to say in an interview', hide: ['big'], links: ['app-rt', 'rt-d1', 'rt-d2', 'rt-d3'], body: '<ul><li>Shard when writes or data size outgrow one primary.</li><li><b>Range</b>: easy scans, but hot ranges. <b>Hash</b>: even load, scatter for ranges.</li><li>Pick the shard key from the main access pattern.</li><li>Watch for hot keys; resharding later is expensive, so consistent hashing helps.</li></ul>',
        enter: function (ctx) { shardSim(ctx, { shards: ['d1', 'd2', 'd3'], mode: 'hash' }); traffic(ctx, function () { return 5; }, function () { ctx.sim.write(R(Math.random() * 12000)); }); } }
    ]
  };

  /* ===== Stateless services ===== */
  function sessSim(ctx, o) {
    var s = ctx.sim, srv = ['s1', 's2', 's3']; s.home = 's1'; s.ok = 0; s.lost = 0; s.rr = 0; s.dead = {};
    function chips() { ctx.chip('ok', s.ok, 'good'); ctx.chip('lost', s.lost, s.lost ? 'bad' : ''); ctx.chip('where', o.store ? 'shared store' : o.sticky ? 'sticky · ' + s.home : 'server memory'); }
    s.req = function () {
      var live = srv.filter(function (x) { return !s.dead[x]; }), t = o.sticky && !s.dead[s.home] ? s.home : live[s.rr++ % live.length];
      ctx.send(['u', 'lb', t], 'req', function () {
        if (o.store) { ctx.send([t, 'store'], 'req', function () { s.ok++; ctx.send(['store', t], 'ok', function () { ctx.send([t, 'lb', 'u'], 'ok', null, 1.6); }, 1.6); chips(); }); return; }
        if (t === s.home) { s.ok++; ctx.fx(t, 'ok'); ctx.send([t, 'lb', 'u'], 'ok', null, 1.6); }
        else { s.lost++; ctx.fx(t, 'bad'); ctx.send([t, 'lb', 'u'], 'bad', null, 1.6); ctx.note(t.toUpperCase() + ' has never seen this session: the user looks logged out.'); }
        chips();
      });
    };
    s.kill = function () { s.dead.s1 = true; ctx.node('s1', { down: true }); ctx.link('lb-s1', 'dim'); if (!o.store) s.home = 'lost'; ctx.note('Server 1 died, and the sessions in its memory died with it.'); chips(); };
    chips();
  }
  var stateless = {
    id: 'stateless', title: 'Stateless services and sessions', module: 'System scaling', minutes: 6, level: 'Beginner',
    summary: 'Why login state kept in one server’s memory breaks behind a load balancer, why sticky sessions only half fix it, and the shared-store fix.',
    alt: 'A user reaches three app servers through a load balancer; sessions live either in server memory or in a shared session store',
    scene: {
      nodes: [{ id: 'u', at: [0, 4.2], kind: 'laptop', label: 'logged-in user' }, { id: 'lb', at: [4.4, 4.2], kind: 'lb', label: 'Load', sub: 'balancer' },
        { id: 's1', at: grid(8, 1.6, 0, 0), kind: 'server', label: 'S1' }, { id: 's2', at: grid(8, 1.6, 1, 0), kind: 'server', label: 'S2' }, { id: 's3', at: grid(8, 1.6, 2, 0), kind: 'server', label: 'S3' },
        { id: 'store', at: [13.6, 8.2], kind: 'cache', label: 'Session', sub: 'store' }],
      zones: [{ id: 'tier', nodes: ['s1', 's2', 's3'], label: 'app servers', pad: 16 }],
      links: [{ id: 'u-lb', a: 'u', b: 'lb', label: 'cookie: sid=91' }, { id: 'lb-s1', a: 'lb', b: 's1' }, { id: 'lb-s2', a: 'lb', b: 's2' }, { id: 'lb-s3', a: 'lb', b: 's3' }, { id: 's-store', a: 's3', b: 'store', label: 'GET session:91', dx: 20 }]
    },
    chips: [{ k: 'ok', icon: 'check', label: 'Recognised', init: 0 }, { k: 'lost', icon: 'x', label: 'Looked logged out', init: 0 }, { k: 'where', icon: 'db', label: 'Session lives in', init: '–' }],
    goals: [['Where session state lives', 0], ['Why it breaks behind a balancer', 1], ['Sticky sessions and their limit', 2], ['A shared session store', 4]],
    controls: [{ type: 'btn', label: 'Next request', run: function (ctx) { ctx.sim.req && ctx.sim.req(); } }, { type: 'btn', label: 'Kill server 1', run: function (ctx) { ctx.sim.kill && ctx.sim.kill(); } }],
    steps: [
      { t: 'One server', tag: 'Setup', title: 'Login state in the server’s memory', hide: ['s2', 's3', 'store'], hideZones: ['tier'], links: ['u-lb', 'lb-s1'], body: '<p>The user logs in, and the server stores <code>session 91 → user Riya</code> in its own memory. The browser keeps a cookie with <code>sid=91</code>. With one server, that works.</p>',
        enter: function (ctx) { sessSim(ctx, { sticky: true }); ctx.every(1100, function () { ctx.sim.req(); }); } },
      { t: 'Round-robin', tag: 'Problem', title: 'The next request lands on a stranger', hide: ['store'], links: ['u-lb', 'lb-s1', 'lb-s2', 'lb-s3'], body: '<p>Add servers behind a balancer. Requests rotate, and two out of three hit a server that has <b>never seen session 91</b>. The user appears logged out at random.</p>', changed: ['-Session found only on S1'],
        enter: function (ctx) { sessSim(ctx, {}); ctx.every(900, function () { ctx.sim.req(); }); } },
      { t: 'Sticky', tag: 'Trade-off', title: 'Sticky sessions pin a user to one server', hide: ['store'], links: ['u-lb', 'lb-s1', 'lb-s2', 'lb-s3'], body: '<p>The balancer remembers which server a user started on and always sends them there. It works, but load is uneven and deploys are awkward.</p>', changed: ['+Requests always reach S1'],
        enter: function (ctx) { sessSim(ctx, { sticky: true }); ctx.every(900, function () { ctx.sim.req(); }); } },
      { t: 'Server dies', tag: 'Failure mode', title: 'If that server dies, so do its sessions', hide: ['store'], links: ['u-lb', 'lb-s1', 'lb-s2', 'lb-s3'], body: '<p>Server 1 crashes (press <b>Kill server 1</b>, or wait). Every user pinned to it is logged out, because their sessions only existed in its memory.</p>',
        enter: function (ctx) { sessSim(ctx, { sticky: true }); ctx.every(900, function () { ctx.sim.req(); }); ctx.later(2600, function () { ctx.sim.kill(); }); } },
      { t: 'Shared store', tag: 'Fix', title: 'Move state out: any server can serve anyone', links: ['u-lb', 'lb-s1', 'lb-s2', 'lb-s3', 's-store'], body: '<p>Keep sessions in a shared store such as Redis. Servers become <b>stateless</b>: each request reads <code>session:91</code> from the store, so any server can answer and any server can die.</p>', tip: 'A signed token (JWT) is another way to make servers stateless: the session data rides in the cookie itself.', changed: ['+Any server recognises the user', '+Servers can be added or killed freely'],
        enter: function (ctx) { sessSim(ctx, { store: true }); ctx.every(900, function () { ctx.sim.req(); }); ctx.later(3500, function () { ctx.sim.kill(); }); } },
      { t: 'Recap', tag: 'Recap', title: 'What to say in an interview', links: ['u-lb', 'lb-s1', 'lb-s2', 'lb-s3', 's-store'], body: '<ul><li>Keep app servers <b>stateless</b> so a balancer can send any request anywhere.</li><li>Sticky sessions are a stopgap: uneven load, lost sessions on failure.</li><li>Put sessions in a shared store (Redis) or a signed token.</li><li>Same rule for uploads: files go to object storage, not local disk.</li></ul>',
        enter: function (ctx) { sessSim(ctx, { store: true }); ctx.every(800, function () { ctx.sim.req(); }); } }
    ]
  };

  /* ===== Timeouts, retries, circuit breaker ===== */
  function depSim(ctx, o) {
    var s = ctx.sim; s.flight = 0; s.fast = 0; s.ok = 0; s.dup = 0; s.fails = 0; s.state = 'closed'; s.timer = 0; s.paid = {};
    var CAP = 12;
    function chips() { ctx.node('api', { bar: Math.min(1, s.flight / CAP) }); ctx.chip('fl', s.flight + ' / ' + CAP, s.flight >= CAP ? 'bad' : s.flight > 7 ? 'warn' : 'good'); ctx.chip('ok', s.ok, 'good'); ctx.chip('fast', s.fast, s.fast ? 'warn' : ''); ctx.chip('st', o.breaker ? s.state : 'none', s.state === 'open' ? 'bad' : s.state === 'half-open' ? 'warn' : 'good'); if (o.idem) ctx.chip('dup', s.dup, s.dup ? 'bad' : 'good'); }
    if (o.breaker) ctx.every(200, function () { if (s.state === 'open') { s.timer -= 0.2; if (s.timer <= 0) { s.state = 'half-open'; ctx.node('brk', { hot: true }); } } chips(); });
    function call(id, attempt) {
      var slow = !s.healthy;
      if (s.flight >= CAP) { s.fast++; ctx.fx('api', 'bad'); ctx.send(['api', 'u'], 'bad', null, 1.6); chips(); return; }
      if (o.breaker && s.state === 'open') { s.fast++; ctx.fx('brk', 'bad'); ctx.send(['brk', 'api', 'u'], 'bad', null, 1.8); chips(); return; }
      if (o.breaker && s.state === 'half-open' && s.probe) { s.fast++; ctx.send(['brk', 'api', 'u'], 'bad', null, 1.8); return; }
      if (o.breaker && s.state === 'half-open') s.probe = true;
      s.flight++; chips();
      var path = o.breaker ? ['api', 'brk', 'pay'] : ['api', 'pay'];
      ctx.send(path, attempt ? 'evt' : 'req', function () {
        if (o.idem || o.charge) { if (s.paid[id]) s.dup++; s.paid[id] = 1; }
        var finish = function (good) {
          s.flight--;
          if (good) { s.ok++; if (o.breaker) { s.fails = 0; if (s.state === 'half-open') { s.state = 'closed'; ctx.node('brk', { hot: false }); } } ctx.send(path.slice().reverse().concat(['u']), 'ok', null, 1.6); }
          else {
            if (o.breaker) { s.fails++; if (s.state === 'half-open' || s.fails >= 4) { s.state = 'open'; s.timer = 3; s.probe = false; ctx.node('brk', { hot: false, bad: true }); ctx.later(300, function () { ctx.node('brk', { bad: false }); }); } }
            if (o.retry && attempt < 2) { var wait = o.jitter ? (300 * Math.pow(2, attempt)) * (0.5 + Math.random()) : 60; ctx.later(wait, function () { call(id, attempt + 1); }); }
            else ctx.send(['api', 'u'], 'bad', null, 1.6);
            if (o.idem && s.paid[id] && Math.random() < .5) { /* the charge went through but the reply was lost */ }
          }
          chips();
        };
        if (!slow) ctx.later(250, function () { finish(true); });
        else if (o.timeout) ctx.later(o.timeout, function () { ctx.fx('api', 'evt'); finish(false); });
        else ctx.later(60000, function () { finish(false); });
      });
    }
    s.healthy = o.healthy !== false; s.id = 0;
    s.send = function () { var id = ++s.id; ctx.send(['u', 'api'], 'req', function () { call(o.idem ? id : (o.charge ? id : id), 0); }); };
    s.toggle = function () { s.healthy = !s.healthy; ctx.node('pay', { bad: !s.healthy }); ctx.note(s.healthy ? 'Payment provider recovered.' : 'Payment provider is hanging: no reply.'); };
    ctx.node('pay', { bad: !s.healthy });
    chips();
  }
  var resil = {
    id: 'timeouts-retries', title: 'Timeouts, retries and circuit breakers', module: 'System reliability', minutes: 8, level: 'Intermediate',
    summary: 'A slow dependency can take your whole API down. Add timeouts, retries with backoff and jitter, a circuit breaker, and idempotency keys.',
    related: { lab: 'circuit', lesson: 'be-ratelimit' }, alt: 'Clients call an API, which calls a payment provider through a circuit breaker',
    scene: {
      nodes: [{ id: 'u', at: [0, 4.2], kind: 'users', label: 'clients', size: .85 }, { id: 'api', at: [4.8, 4.2], kind: 'server', label: 'API', meter: true },
        { id: 'brk', at: [9.2, 4.2], kind: 'breaker', label: 'Circuit', sub: 'breaker' }, { id: 'pay', at: [13.8, 4.2], kind: 'server', label: 'Payments', sub: 'provider', color: 'violet' }],
      links: [{ id: 'u-api', a: 'u', b: 'api', label: 'POST /checkout' }, { id: 'api-pay', a: 'api', b: 'pay', label: 'charge()', dy: -14 }, { id: 'api-brk', a: 'api', b: 'brk', label: 'charge()' }, { id: 'brk-pay', a: 'brk', b: 'pay' }]
    },
    chips: [{ k: 'fl', icon: 'gauge', label: 'Threads busy', init: '0 / 12' }, { k: 'ok', icon: 'check', label: 'Succeeded', init: 0 }, { k: 'fast', icon: 'x', label: 'Failed fast', init: 0 }, { k: 'st', icon: 'bolt', label: 'Breaker', init: 'none' }, { k: 'dup', icon: 'coin', label: 'Double charges', init: 0 }],
    goals: [['How a hanging dependency spreads', 0], ['Timeouts free the threads', 1], ['Retries: backoff and jitter', 2], ['Circuit breaker states', 3], ['Safe retries need idempotency', 4]],
    controls: [{ type: 'btn', label: 'Break / heal provider', run: function (ctx) { ctx.sim.toggle && ctx.sim.toggle(); } }, { type: 'btn', label: 'Send request', run: function (ctx) { ctx.sim.send && ctx.sim.send(); } }],
    steps: [
      { t: 'No timeout', tag: 'Problem', title: 'One hanging dependency eats every thread', hide: ['brk'], links: ['u-api', 'api-pay'], body: '<p>The payment provider stops answering. With no timeout, each request holds an API thread <b>forever</b>. Twelve requests later the API has no threads left, and even pages that never touch payments fail.</p>', trap: 'Default HTTP clients often have no timeout, or one of several minutes.',
        enter: function (ctx) { depSim(ctx, { healthy: false }); ctx.every(500, function () { ctx.sim.send(); }); } },
      { t: 'Timeout', tag: 'Fix', title: 'A timeout gives the thread back', hide: ['brk'], links: ['u-api', 'api-pay'], body: '<p>Give up after 1 second. The request fails, but the thread is free for the next one, so the rest of the API keeps working.</p><p>Pick the timeout from the dependency’s p99 latency, not a guess.</p>', changed: ['+Threads recover after 1 s'],
        enter: function (ctx) { depSim(ctx, { healthy: false, timeout: 1000 }); ctx.every(500, function () { ctx.sim.send(); }); } },
      { t: 'Retries', tag: 'Technique', title: 'Retry with exponential backoff and jitter', hide: ['brk'], links: ['u-api', 'api-pay'], body: '<p>Transient failures often succeed on a second try. But instant retries from thousands of clients hit a struggling service all at once (a <b>retry storm</b>).</p><p>Wait 300 ms, 600 ms, 1.2 s…, randomised (<b>jitter</b>), and cap the attempts. The provider heals halfway through this step.</p>', changed: ['+Amber dots are retries, spread out by jitter'],
        enter: function (ctx) { depSim(ctx, { healthy: false, timeout: 800, retry: true, jitter: true }); ctx.every(700, function () { ctx.sim.send(); }); ctx.later(4500, function () { ctx.sim.toggle(); }); } },
      { t: 'Breaker', tag: 'Technique', title: 'A circuit breaker stops calling a dead service', links: ['u-api', 'api-brk', 'brk-pay'], body: '<p>After 4 failures in a row the breaker <b>opens</b>: calls fail instantly without touching the provider. After 3 seconds it goes <b>half-open</b> and lets one probe through. Success closes it; failure opens it again.</p><p>Use <b>Break / heal provider</b> to drive it.</p>', changed: ['+Fast failures protect both sides'],
        enter: function (ctx) { depSim(ctx, { healthy: false, timeout: 700, breaker: true }); ctx.every(450, function () { ctx.sim.send(); }); } },
      { t: 'Idempotency', tag: 'Correctness', title: 'Retrying a charge needs an idempotency key', links: ['u-api', 'api-brk', 'brk-pay'], body: '<p>A timeout does not mean "failed": the charge may have gone through and only the reply was lost. Retrying blindly can <b>charge twice</b>.</p><p>Send the same <code>Idempotency-Key</code> on every attempt; the provider returns the first result instead of charging again.</p>', trap: 'Treating a timeout as a definite failure for anything that moves money.',
        enter: function (ctx) { depSim(ctx, { healthy: true, timeout: 600, retry: true, jitter: true, charge: true }); ctx.every(900, function () { ctx.sim.send(); }); } },
      { t: 'Recap', tag: 'Recap', title: 'What to say in an interview', links: ['u-api', 'api-brk', 'brk-pay'], body: '<ul><li>Every remote call gets a <b>timeout</b> based on real latency.</li><li>Retry only transient errors, with <b>exponential backoff and jitter</b> and a cap.</li><li>A <b>circuit breaker</b> fails fast while a dependency is down, then probes.</li><li>Retries are only safe with <b>idempotency keys</b>.</li></ul>',
        enter: function (ctx) { depSim(ctx, { healthy: true, timeout: 700, breaker: true }); ctx.every(600, function () { ctx.sim.send(); }); } }
    ]
  };

  /* ===== Pub/sub with partitions ===== */
  function busSim(ctx, o) {
    var s = ctx.sim; s.fill = [0, 0, 0]; s.lag = { mail: 0, ana: 0 }; s.done = { mail: 0, ana: 0 }; s.n = 0; s.order = true;
    function chips() { ctx.chip('pub', s.n); ctx.chip('mail', s.done.mail, 'good'); ctx.chip('ana', s.done.ana, 'good'); ctx.chip('lag', s.lag.ana, s.lag.ana > 6 ? 'bad' : s.lag.ana > 2 ? 'warn' : 'good'); }
    s.publish = function () {
      var user = 'u' + Math.floor(Math.random() * 6), p = o.keyed ? (user.charCodeAt(1) % 3) : (s.n % 3); s.n++;
      if (!o.bus) { ctx.send(['ord', 'm1'], 'req', function () { s.done.mail++; chips(); }); ctx.send(['ord', 'a1'], 'req', function () { s.done.ana++; chips(); }); return; }
      ctx.send(['ord', 'bus'], 'req', function () {
        s.lag.mail++; s.lag.ana++; chips();
        var mailW = o.groups ? (p < 2 ? 'm1' : 'm2') : 'm1';
        ctx.later(200, function () { ctx.send(['bus', mailW], 'evt', function () { s.lag.mail--; s.done.mail++; chips(); }); });
        if (o.slowAna) { s.backlog = (s.backlog || 0) + 1; }
        else ctx.later(260, function () { ctx.send(['bus', 'a1'], 'evt', function () { s.lag.ana--; s.done.ana++; chips(); }); });
      });
    };
    if (o.slowAna) ctx.every(o.slowAna, function () { if (s.backlog > 0) { s.backlog--; ctx.send(['bus', 'a1'], 'evt', function () { s.lag.ana--; s.done.ana++; chips(); }); } });
    s.down = function () { s.anaDown = !s.anaDown; ctx.node('a1', { down: s.anaDown }); };
    chips();
  }
  var pubsub = {
    id: 'pubsub', title: 'Publish/subscribe with a log', module: 'Service communication', minutes: 7, level: 'Intermediate',
    summary: 'Replace direct calls with events on a partitioned log: independent consumers, ordering by key, consumer groups and lag you can replay.',
    related: { lab: 'kafka' }, alt: 'An order service publishes events to a broker with three partitions; an email consumer group and an analytics consumer read them independently',
    scene: {
      nodes: [{ id: 'ord', at: [0, 4.4], kind: 'server', label: 'Orders' }, { id: 'bus', at: [5.6, 4.4], kind: 'broker', label: 'Topic: orders', sub: '3 partitions' },
        { id: 'm1', at: [11, 1.2], kind: 'worker', label: 'Email 1' }, { id: 'm2', at: grid(11, 1.2, 1, 0), kind: 'worker', label: 'Email 2' },
        { id: 'a1', at: [11.8, 8.2], kind: 'worker', label: 'Analytics', color: 'green' }],
      zones: [{ id: 'grp', nodes: ['m1', 'm2'], label: 'group: email', pad: 14 }],
      links: [{ id: 'ord-m1', a: 'ord', b: 'm1', label: 'call email', dy: -16 }, { id: 'ord-a1', a: 'ord', b: 'a1', label: 'call analytics', dy: 18 }, { id: 'ord-bus', a: 'ord', b: 'bus', label: 'publish OrderPlaced' },
        { id: 'bus-m1', a: 'bus', b: 'm1' }, { id: 'bus-m2', a: 'bus', b: 'm2' }, { id: 'bus-a1', a: 'bus', b: 'a1', label: 'own offset' }]
    },
    chips: [{ k: 'pub', icon: 'list', label: 'Events', init: 0 }, { k: 'mail', icon: 'check', label: 'Emails sent', init: 0 }, { k: 'ana', icon: 'check', label: 'Analytics done', init: 0 }, { k: 'lag', icon: 'clock', label: 'Analytics lag', init: 0 }],
    goals: [['Why direct calls couple services', 0], ['Publish once, consume many', 1], ['Partitions and ordering by key', 2], ['Consumer groups share work', 3], ['Lag and replay', 4]],
    controls: [{ type: 'btn', label: 'Place an order', run: function (ctx) { ctx.sim.publish && ctx.sim.publish(); } }, { type: 'btn', label: 'Burst of 8', run: function (ctx) { for (var i = 0; i < 8; i++) ctx.later(i * 120, function () { ctx.sim.publish && ctx.sim.publish(); }); } }],
    steps: [
      { t: 'Direct calls', tag: 'Problem', title: 'The order service calls everyone itself', hide: ['bus', 'm2'], hideZones: ['grp'], links: ['ord-m1', 'ord-a1'], body: '<p>Each new feature that cares about orders becomes another call inside checkout. Checkout gets slower, and if analytics is down, orders fail.</p>',
        enter: function (ctx) { busSim(ctx, {}); ctx.every(1000, function () { ctx.sim.publish(); }); } },
      { t: 'Publish', tag: 'Technique', title: 'Publish one event; subscribers read it', hide: ['m2'], hideZones: ['grp'], links: ['ord-bus', 'bus-m1', 'bus-a1'], body: '<p>Checkout writes one <code>OrderPlaced</code> event to a topic and returns. Email and analytics each read it at their own pace. Adding a third subscriber needs no change to checkout.</p>', changed: ['+Checkout no longer waits on consumers'],
        enter: function (ctx) { busSim(ctx, { bus: true }); ctx.every(900, function () { ctx.sim.publish(); }); } },
      { t: 'Partitions', tag: 'Concept', title: 'Partitions scale the log; keys keep order', hide: ['m2'], hideZones: ['grp'], links: ['ord-bus', 'bus-m1', 'bus-a1'], body: '<p>The topic is split into <b>partitions</b>, each an ordered log. Events with the same key (<code>user_id</code>) always go to the same partition, so one user’s events stay in order. There is no ordering across partitions.</p>',
        enter: function (ctx) { busSim(ctx, { bus: true, keyed: true }); ctx.every(700, function () { ctx.sim.publish(); }); } },
      { t: 'Groups', tag: 'Technique', title: 'A consumer group splits partitions between members', links: ['ord-bus', 'bus-m1', 'bus-m2', 'bus-a1'], body: '<p>Two email workers form one <b>group</b>: each partition is read by exactly one member, so they share the work. Analytics is a different group and still gets every event.</p>', tip: 'Members in a group can never usefully exceed the partition count: extra members sit idle.',
        enter: function (ctx) { busSim(ctx, { bus: true, keyed: true, groups: true }); ctx.every(500, function () { ctx.sim.publish(); }); } },
      { t: 'Lag', tag: 'Failure mode', title: 'A slow consumer falls behind without hurting anyone', links: ['ord-bus', 'bus-m1', 'bus-m2', 'bus-a1'], body: '<p>Analytics is slow today. Its <b>lag</b> (events not yet read) grows, but checkout and email are unaffected. Because the log is kept, analytics catches up later from its saved offset, or replays from the start after a bug fix.</p>', changed: ['~Analytics lag grows, then drains'],
        enter: function (ctx) { busSim(ctx, { bus: true, keyed: true, groups: true, slowAna: 1400 }); ctx.every(450, function () { ctx.sim.publish(); }); } },
      { t: 'Recap', tag: 'Recap', title: 'What to say in an interview', links: ['ord-bus', 'bus-m1', 'bus-m2', 'bus-a1'], body: '<ul><li>Publish events instead of calling every consumer: producers and consumers are <b>decoupled</b>.</li><li>Partitions give scale; a key keeps per-key <b>order</b>.</li><li>Consumer groups share partitions; each group gets every event.</li><li>Watch consumer <b>lag</b>; the retained log allows replay. Use an outbox so the DB write and the publish cannot diverge.</li></ul>',
        enter: function (ctx) { busSim(ctx, { bus: true, keyed: true, groups: true }); ctx.every(700, function () { ctx.sim.publish(); }); } }
    ]
  };

  var add = [capacity, cdn, stateless, sharding, pubsub, resil];
  Array.prototype.push.apply(window.VLESSONS, add);
  var order = window.VMODULES.map(function (m) { return m[0]; });
  window.VLESSONS.sort(function (x, y) { return order.indexOf(x.module) - order.indexOf(y.module); });
})();
