/* Labs: system design */

/* ---------- Estimation calculator ---------- */
LAB('estimate', {
  group: 'sd',
  title: 'Back-of-the-envelope estimation calculator',
  short: 'Turn users into requests per second, storage and bandwidth, with the working shown.',
  lessons: ['sd-estimation', 'sd-method', 'sd-video'],
  k: 'Before building a water tank you estimate how many people drink and how much. You do not need exact litres, just whether you need a bucket, a tank or a dam.',
  try: [
    'Load the "Short video app" preset (the TikTok mock interview numbers). Read the working line by line.',
    'Change the peak factor from 3 to 10 (a festival). Which number changes and which does not?',
    'Load "Payments" and notice how small the QPS is. The hard part of payments is correctness, not scale: say that in the interview.',
    'Practise: hide the results, compute on paper, then compare.'
  ],
  say: 'I round a day to 10^5 seconds. 100 million daily users doing 10 reads each is 10^9 reads a day, about 10,000 per second on average and 30,000 at a 3× peak. Storage is writes per day × size × replication × retention. Then I say what the number means: 10k reads per second needs a cache and read replicas, not sharding on day one.',
  mount: function (root) {
    const PRESETS = {
      video: { name: 'Short video app', dau: 10e6, reads: 30, writes: 0.02, size: 5000, readSize: 2000, peak: 3, years: 3, repl: 3 },
      feed: { name: 'Social feed', dau: 200e6, reads: 20, writes: 0.5, size: 1, readSize: 50, peak: 3, years: 5, repl: 3 },
      url: { name: 'URL shortener', dau: 50e6, reads: 2, writes: 0.02, size: 0.5, readSize: 0.5, peak: 5, years: 10, repl: 3 },
      pay: { name: 'Payments', dau: 1e6, reads: 3, writes: 1, size: 2, readSize: 2, peak: 5, years: 7, repl: 3 }
    };
    let p = Object.assign({}, PRESETS.video);
    const fields = [['dau', 'Daily active users'], ['reads', 'Reads per user per day'], ['writes', 'Writes per user per day'], ['size', 'Size of one write (KB)'], ['readSize', 'Size of one read response (KB)'], ['peak', 'Peak ÷ average'], ['years', 'Keep data (years)'], ['repl', 'Copies (replication)']];
    const ui = K.shell(root, K.seg('pre', Object.keys(PRESETS).map(k => [k, PRESETS[k].name]), 'video'));

    function num(n) {
      if (n >= 1e15) return (n / 1e15).toFixed(1) + ' P';
      if (n >= 1e12) return (n / 1e12).toFixed(1) + ' T';
      if (n >= 1e9) return (n / 1e9).toFixed(1) + ' G';
      if (n >= 1e6) return (n / 1e6).toFixed(1) + ' M';
      if (n >= 1e3) return (n / 1e3).toFixed(1) + ' k';
      return n < 10 ? n.toFixed(2) : Math.round(n).toString();
    }
    function bytes(kb) { return num(kb * 1000) + 'B'; }

    function draw() {
      const D = 86400;
      const wDay = p.dau * p.writes;
      const rDay = p.dau * p.reads;
      const wQps = wDay / D, rQps = rDay / D;
      const storeDay = wDay * p.size;
      const storeAll = storeDay * 365 * p.years * p.repl;
      const egress = rQps * p.peak * p.readSize;
      const form = '<div class="est">' + fields.map(f => '<label>' + f[1] + '<input type="number" min="0" step="any" data-in="' + f[0] + '" value="' + p[f[0]] + '"></label>').join('') + '</div>';
      const out = '<div class="stats">' + K.stat('writes / s (avg → peak)', num(wQps) + ' → ' + num(wQps * p.peak)) + K.stat('reads / s (avg → peak)', num(rQps) + ' → ' + num(rQps * p.peak)) +
        K.stat('new data per day', bytes(storeDay)) + K.stat('total storage with copies', bytes(storeAll)) + K.stat('peak outgoing bandwidth', bytes(egress * 8 / 8) + '/s') + K.stat('read : write', wQps ? Math.round(rQps / wQps) + ' : 1' : '—') + '</div>';
      const work = '<ol class="work">' +
        '<li>Writes per day = ' + num(p.dau) + ' users × ' + p.writes + ' = ' + num(wDay) + '. A day is about 10^5 s, so ≈ ' + num(wDay / 1e5) + ' writes/s (exact: ' + num(wQps) + ').</li>' +
        '<li>Reads per day = ' + num(p.dau) + ' × ' + p.reads + ' = ' + num(rDay) + ' → ≈ ' + num(rDay / 1e5) + ' reads/s, ×' + p.peak + ' at peak = ' + num(rQps * p.peak) + '.</li>' +
        '<li>Storage per day = ' + num(wDay) + ' × ' + p.size + ' KB = ' + bytes(storeDay) + '. Over ' + p.years + ' years × 365 × ' + p.repl + ' copies = ' + bytes(storeAll) + '.</li>' +
        '<li>Bandwidth out at peak = ' + num(rQps * p.peak) + ' reads/s × ' + p.readSize + ' KB = ' + bytes(egress) + '/s.</li></ol>';
      const hints = [];
      if (rQps * p.peak > 10000) hints.push('Peak reads above 10k/s: plan a cache and read replicas or a CDN.');
      if (wQps * p.peak > 5000) hints.push('Peak writes above ~5k/s on one primary: think about partitioning or a log-structured store.');
      if (storeAll > 10e9) hints.push('Tens of terabytes or more: object storage for blobs, tiered or archived old data.');
      if (egress > 1e6) hints.push('Gigabytes per second out: a CDN is not optional.');
      if (!hints.length) hints.push('Small numbers: one well-indexed database with a replica is enough. Spend interview time on correctness.');
      ui.stage.innerHTML = form + out + work + '<p class="verdict good">' + hints.join(' ') + '</p>';
    }

    ui.onAct(function (act) {
      if (act.indexOf('pre:') === 0) { const k = act.slice(4); p = Object.assign({}, PRESETS[k]); K.setSeg(root, 'pre', k); ui.log('Loaded preset: ' + PRESETS[k].name + '.'); draw(); }
    });
    root.addEventListener('change', function (e) {
      const k = e.target.dataset && e.target.dataset.in;
      if (k && k in p) { p[k] = Math.max(0, parseFloat(e.target.value) || 0); draw(); }
    });
    draw();
  }
});

/* ---------- Load balancer ---------- */
LAB('lb', {
  group: 'sd',
  title: 'Load balancing algorithms',
  short: 'Round robin, least connections, random and hashing on servers of different speeds.',
  lessons: ['sd-scaling', 'sd-hashing'],
  k: 'Supermarket checkouts. Round robin sends the next shopper to the next till, even if that till has a slow cashier. Least connections sends you to the shortest queue. Hashing always sends you to the same till, which is handy if that cashier remembers you.',
  try: [
    'Press Play with Round robin. Server C is slow, so its queue grows.',
    'Switch to Least connections: the slow server gets fewer requests automatically.',
    'Switch to Hash by user: the same user always lands on the same server (sticky), but load is uneven.',
    'Kill server B. With hashing by "user mod N", most users move to a different server: that is why caches go cold. Consistent hashing fixes that (see the hash ring lab).'
  ],
  say: 'Round robin is fine when servers and requests are similar. Least connections or least response time adapts when requests or servers differ. Hashing on a key gives affinity, useful for local caches or WebSockets, but with mod N most keys move when a server is added or removed, so I would use consistent hashing. The balancer also runs health checks and removes dead servers.',
  mount: function (root) {
    let algo = 'rr', rate = 30, sim, timer = null;
    const SPEED = [1, 1, 0.35, 0.7];
    const ui = K.shell(root, K.btn('Play', 'play', true) + K.seg('a', [['rr', 'Round robin'], ['lc', 'Least connections'], ['rand', 'Random'], ['hash', 'Hash by user']], algo) + K.slider('Requests/s', 'rate', 5, 80, rate, 5) + K.btn('Kill / revive B', 'kill') + K.btn('Reset', 'reset'));

    function reset() {
      sim = { t: 0, rr: 0, acc: 0, servers: ['A', 'B', 'C', 'D'].map((n, i) => ({ n: n, up: true, active: [], served: 0, lat: 0 })), moved: null };
    }

    function pick(user) {
      const up = sim.servers.filter(s => s.up);
      if (!up.length) return null;
      if (algo === 'rr') { sim.rr = (sim.rr + 1) % up.length; return up[sim.rr]; }
      if (algo === 'rand') return up[Math.floor(Math.random() * up.length)];
      if (algo === 'lc') return up.reduce((a, b) => a.active.length / SPEED[sim.servers.indexOf(a)] <= b.active.length / SPEED[sim.servers.indexOf(b)] ? a : b);
      return up[K.hash('user' + user) % up.length];
    }

    function tick() {
      sim.t += 100;
      sim.acc += rate / 10;
      while (sim.acc >= 1) {
        sim.acc -= 1;
        const s = pick(Math.floor(Math.random() * 50));
        if (!s) continue;
        s.active.push(sim.t);
      }
      sim.servers.forEach((s, i) => {
        if (!s.up) return;
        // each server works on 4 requests at a time; each takes 200 ms at full speed
        const capacity = 4;
        const work = s.active.slice(0, capacity);
        const doneCount = Math.min(work.length, Math.round(capacity * SPEED[i] * 0.5 + (Math.random() < (capacity * SPEED[i] * 0.5) % 1 ? 1 : 0)));
        for (let k = 0; k < doneCount; k++) { const st = s.active.shift(); s.served += 1; s.lat += sim.t - st + 100; }
      });
      draw();
    }

    function draw() {
      const max = Math.max(10, ...sim.servers.map(s => s.active.length));
      ui.stage.innerHTML = '<div class="nodes">' + sim.servers.map((s, i) => '<div class="nd' + (s.up ? '' : ' down') + (s.active.length > 15 ? ' hot' : '') + '" style="min-width:130px"><b>Server ' + s.n + '</b> <span class="tag">' + (SPEED[i] === 1 ? 'fast' : SPEED[i] > 0.5 ? 'medium' : 'slow') + '</span><div>' + (s.up ? s.active.length + ' in progress' : 'down') + '</div>' + K.hbar(s.active.length / max, s.active.length > 15 ? 'bad' : '') + '<div class="muted">served ' + s.served + ' · avg ' + (s.served ? Math.round(s.lat / s.served) : 0) + ' ms</div></div>').join('') + '</div>' +
        (sim.moved !== null ? '<p class="verdict warn">' + sim.moved + '</p>' : '');
    }

    function setPlay(on) {
      if (on && !timer) { timer = K.every(tick, 100); root.querySelector('[data-act=play]').textContent = 'Pause'; }
      if (!on && timer) { K.stop(timer); timer = null; root.querySelector('[data-act=play]').textContent = 'Play'; }
    }

    ui.onAct(function (act) {
      if (act === 'play') setPlay(!timer);
      if (act.indexOf('a:') === 0) {
        algo = act.slice(2); K.setSeg(root, 'a', algo);
        ui.log({ rr: 'Round robin: next request to the next server, ignoring how busy it is.', lc: 'Least connections: the server with the fewest requests in progress (weighted by speed) gets the next one.', rand: 'Random: simple and stateless; evens out over many requests but ignores slow servers.', hash: 'Hash by user: server = hash(user) mod number of servers. Same user, same server.' }[algo]);
      }
      if (act === 'kill') {
        const before = [];
        const up0 = sim.servers.filter(s => s.up);
        for (let u = 0; u < 100; u++) before.push(up0[K.hash('user' + u) % up0.length].n);
        const b = sim.servers[1];
        b.up = !b.up;
        if (!b.up) { sim.servers[0].active = sim.servers[0].active.concat(b.active); b.active = []; }
        const up1 = sim.servers.filter(s => s.up);
        let moved = 0;
        for (let u = 0; u < 100; u++) if (up1[K.hash('user' + u) % up1.length].n !== before[u]) moved += 1;
        sim.moved = 'With "hash mod N", changing from ' + up0.length + ' to ' + up1.length + ' servers moved ' + moved + '% of users to a different server. Their cached sessions and data are now on the wrong box.';
        ui.log(b.up ? 'Server B is back. Health checks add it to the pool again.' : 'Server B died. The balancer\'s health check removes it and sends its traffic elsewhere.', b.up ? 'good' : 'warn');
      }
      if (act === 'reset') { reset(); ui.clearLog(); }
      draw();
    });
    ui.onInput(function (k, el) { if (k === 'rate') { rate = +el.value; K.setOut(root, 'rate', rate); } });
    reset();
    draw();
  }
});

/* ---------- Consistent hashing ring ---------- */
LAB('ring', {
  group: 'sd',
  title: 'Consistent hashing ring',
  short: 'Add and remove servers, add virtual nodes, and count how many keys move.',
  lessons: ['sd-hashing', 'sd-sharding', 'sd-caching'],
  k: 'Seats around a round table. Every guest walks clockwise and sits with the first host they meet. If a new host sits down, only the guests just before him move over. With "seat number mod number of hosts", almost everyone would have to move.',
  try: [
    'Start with 3 servers and 1 virtual node each. Look at the key counts: very uneven.',
    'Slide virtual nodes up to 20: each server owns many small arcs, so the load evens out.',
    'Add a server and read the result: only about 1/N of keys moved. "mod N" would have moved most of them.',
    'Remove a server: only its keys move, to the next server clockwise.',
    'Tap a key dot to see which server owns it.'
  ],
  say: 'Servers and keys are hashed onto the same ring; a key belongs to the first server clockwise. Adding or removing a server moves only about K/N keys instead of nearly all of them with mod N. Virtual nodes give each server many points on the ring, which evens out load and lets a bigger server take more points. Used by DynamoDB, Cassandra, Memcached clients and load balancers that need affinity.',
  mount: function (root) {
    let servers = ['A', 'B', 'C'];
    let vnodes = 1;
    let last = null;
    let picked = null;
    const KEYS = Array.from({ length: 80 }, (_, i) => 'user:' + (i * 7919 % 10007));
    const NAMES = 'ABCDEFGH'.split('');
    const ui = K.shell(root, K.btn('Add server', 'add', true) + K.btn('Remove server', 'remove') + K.slider('Virtual nodes per server', 'v', 1, 20, vnodes) + K.btn('Reset', 'reset'));

    const pos = s => (K.hash(s) % 3600) / 3600;
    function points() {
      const pts = [];
      servers.forEach(s => { for (let v = 0; v < vnodes; v++) pts.push({ s: s, p: pos(s + '#' + v) }); });
      return pts.sort((a, b) => a.p - b.p);
    }
    function ownerOf(key, pts) {
      const kp = pos(key);
      const hit = pts.find(x => x.p >= kp);
      return (hit || pts[0]).s;
    }
    function assign(list, v) {
      const save = [servers, vnodes];
      servers = list; vnodes = v;
      const pts = points();
      const m = {};
      KEYS.forEach(k => { m[k] = ownerOf(k, pts); });
      servers = save[0]; vnodes = save[1];
      return m;
    }
    function modAssign(list) { const m = {}; KEYS.forEach(k => { m[k] = list[K.hash(k) % list.length]; }); return m; }

    function change(newList, what) {
      const a = assign(servers, vnodes), b = assign(newList, vnodes);
      const ma = modAssign(servers), mb = modAssign(newList);
      const moved = KEYS.filter(k => a[k] !== b[k]).length;
      const modMoved = KEYS.filter(k => ma[k] !== mb[k]).length;
      servers = newList;
      last = { what: what, moved: moved, modMoved: modMoved };
      ui.log(what + ': the ring moved ' + moved + ' of ' + KEYS.length + ' keys (' + Math.round(moved / KEYS.length * 100) + '%). "hash mod N" would have moved ' + modMoved + ' (' + Math.round(modMoved / KEYS.length * 100) + '%).', 'good');
    }

    function color(s) { return K.COLORS[NAMES.indexOf(s) % K.COLORS.length]; }

    function draw() {
      const pts = points();
      const owner = {};
      KEYS.forEach(k => { owner[k] = ownerOf(k, pts); });
      const count = {};
      servers.forEach(s => { count[s] = 0; });
      KEYS.forEach(k => { count[owner[k]] += 1; });
      const R = 150, C = 180;
      const xy = (p, r) => [C + r * Math.sin(p * 2 * Math.PI), C - r * Math.cos(p * 2 * Math.PI)];
      let svg = '<svg viewBox="0 0 360 360" class="ring" role="img" aria-label="Hash ring with ' + servers.length + ' servers"><circle cx="' + C + '" cy="' + C + '" r="' + R + '" fill="none" stroke="currentColor" stroke-opacity=".25" stroke-width="10"/>';
      // arcs owned by each server point
      pts.forEach((pt, i) => {
        const prev = pts[(i - 1 + pts.length) % pts.length].p;
        let a0 = prev, a1 = pt.p;
        if (pts.length === 1) { a0 = pt.p; a1 = pt.p + 0.9999; }
        else if (a1 <= a0) a1 += 1;
        const large = a1 - a0 > 0.5 ? 1 : 0;
        const p0 = xy(a0, R), p1 = xy(a1, R);
        svg += '<path d="M' + p0[0].toFixed(1) + ' ' + p0[1].toFixed(1) + ' A' + R + ' ' + R + ' 0 ' + large + ' 1 ' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + '" fill="none" stroke="' + color(pt.s) + '" stroke-width="10"/>';
      });
      KEYS.forEach(k => {
        const p = xy(pos(k), R - 22);
        svg += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (k === picked ? 7 : 4) + '" fill="' + color(owner[k]) + '" data-act="key:' + k + '" style="cursor:pointer"' + (k === picked ? ' stroke="currentColor" stroke-width="2"' : '') + '/>';
      });
      pts.forEach(pt => {
        const p = xy(pt.p, R);
        svg += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (vnodes > 6 ? 5 : 9) + '" fill="' + color(pt.s) + '" stroke="var(--bg)" stroke-width="2"/>';
        if (vnodes <= 3) { const q = xy(pt.p, R + 18); svg += '<text x="' + q[0].toFixed(1) + '" y="' + (q[1] + 5).toFixed(1) + '" text-anchor="middle" font-weight="700" font-size="15" fill="currentColor">' + pt.s + '</text>'; }
      });
      svg += '</svg>';
      const ideal = KEYS.length / servers.length;
      const bars = servers.map(s => '<div class="kv"><span style="color:' + color(s) + ';font-weight:700">Server ' + s + '</span>' + K.hbar(count[s] / (ideal * 2.2)) + '<span>' + count[s] + ' keys</span></div>').join('');
      const spread = Math.max(...servers.map(s => count[s])) / ideal;
      ui.stage.innerHTML = '<div class="split"><div>' + svg + '</div><div><span class="lbl">Keys per server (fair share ≈ ' + Math.round(ideal) + ')</span>' + bars +
        '<p class="verdict ' + (spread > 1.5 ? 'warn' : 'good') + '">Busiest server has ' + spread.toFixed(1) + '× its fair share.' + (spread > 1.5 ? ' Add virtual nodes to even it out.' : '') + '</p>' +
        (last ? '<p class="verdict good">' + last.what + ': ' + last.moved + ' keys moved on the ring vs ' + last.modMoved + ' with mod N.</p>' : '') +
        (picked ? '<p class="muted">' + picked + ' hashes to position ' + Math.round(pos(picked) * 360) + '° and belongs to server ' + owner[picked] + ' (first server point clockwise).</p>' : '<p class="muted">Tap a small dot (a key) to see its owner.</p>') + '</div></div>';
    }

    ui.onAct(function (act) {
      if (act === 'add') { const n = NAMES.find(x => servers.indexOf(x) < 0); if (n) change(servers.concat(n), 'Added server ' + n); }
      if (act === 'remove') { if (servers.length > 1) { const gone = servers[servers.length - 1]; change(servers.slice(0, -1), 'Removed server ' + gone); } }
      if (act === 'reset') { servers = ['A', 'B', 'C']; last = null; picked = null; ui.clearLog(); }
      if (act.indexOf('key:') === 0) picked = act.slice(4);
      draw();
    });
    ui.onInput(function (k, el) { if (k === 'v') { vnodes = +el.value; K.setOut(root, 'v', vnodes); draw(); } });
    draw();
  }
});

/* ---------- Cache eviction ---------- */
LAB('cache', {
  group: 'sd',
  title: 'Cache eviction: LRU vs LFU vs FIFO',
  short: 'Feed the same requests to three caches and compare hit ratios. Then cause thrashing.',
  lessons: ['sd-caching', 'be-redis', 'code-hashing'],
  k: 'A small desk that fits only a few books; the rest are on a far shelf. When the desk is full, which book goes back? The one you used longest ago (LRU), the one you use least often (LFU), or simply the one that came first (FIFO)?',
  try: [
    'Tap keys yourself: A, B, A, C, A, D... and watch which key each cache throws out.',
    'Run "Popular key + one-off scan": LFU keeps the popular key, LRU loses it during the scan.',
    'Run "Loop bigger than the cache" with capacity 3: hit ratio 0% for LRU and FIFO. That is thrashing: the cache is just slightly too small for the working set.',
    'Raise capacity to 4 and run the loop again: suddenly almost everything hits.'
  ],
  say: 'LRU evicts the least recently used key and suits most web workloads; it is a hash map plus a doubly linked list for O(1) get and put. LFU protects frequently used keys from one-off scans but adapts slowly. A cache smaller than the working set thrashes, with a near-zero hit ratio, so I size it from the hot-set and watch hit ratio and evictions. Redis offers allkeys-lru and allkeys-lfu policies.',
  mount: function (root) {
    let cap = 3;
    let caches, seq, timer = null;
    const ui = K.shell(root, K.slider('Capacity', 'cap', 2, 6, cap) + '<span class="seg">' + 'ABCDEFG'.split('').map(k => '<button type="button" class="chip" data-act="k:' + k + '">' + k + '</button>').join('') + '</span>' +
      K.btn('Popular key + one-off scan', 'scan') + K.btn('Loop bigger than the cache', 'loop') + K.btn('Reset', 'reset'));

    function reset() {
      caches = ['LRU', 'LFU', 'FIFO'].map(n => ({ n: n, items: [], hits: 0, miss: 0, lastEvict: null }));
      seq = [];
    }

    function access(key) {
      seq.push(key);
      const tick = seq.length;
      caches.forEach(c => {
        const it = c.items.find(x => x.k === key);
        c.lastEvict = null;
        c.lastHit = !!it;
        if (it) { c.hits += 1; it.used = tick; it.freq += 1; return; }
        c.miss += 1;
        if (c.items.length >= cap) {
          let victim;
          if (c.n === 'LRU') victim = c.items.reduce((a, b) => a.used <= b.used ? a : b);
          if (c.n === 'LFU') victim = c.items.reduce((a, b) => a.freq < b.freq || (a.freq === b.freq && a.used <= b.used) ? a : b);
          if (c.n === 'FIFO') victim = c.items.reduce((a, b) => a.added <= b.added ? a : b);
          c.items = c.items.filter(x => x !== victim);
          c.lastEvict = victim.k;
        }
        c.items.push({ k: key, used: tick, freq: 1, added: tick });
      });
    }

    function play(list, label) {
      if (timer) { K.stop(timer); timer = null; }
      reset();
      ui.clearLog();
      ui.log(label);
      let i = 0;
      timer = K.every(function () {
        if (i >= list.length) {
          K.stop(timer); timer = null;
          ui.log('Finished. Hit ratio: ' + caches.map(c => c.n + ' ' + Math.round(c.hits / (c.hits + c.miss) * 100) + '%').join(', ') + '.', 'good');
          return;
        }
        access(list[i++]);
        draw();
      }, 250);
    }

    function draw() {
      ui.stage.innerHTML = '<p class="muted" style="margin:0 0 8px">Requests so far: ' + (seq.length ? seq.slice(-24).join(' ') : 'none') + '</p><div class="cols">' + caches.map(c => {
        const total = c.hits + c.miss;
        return '<div class="col"><h5>' + c.n + ' · hit ratio ' + (total ? Math.round(c.hits / total * 100) : 0) + '%</h5>' +
          '<div class="cslots">' + Array.from({ length: cap }, (_, i) => { const it = c.items[i]; return '<span class="cslot' + (it ? '' : ' empty') + '">' + (it ? it.k + '<small>' + (c.n === 'LFU' ? '×' + it.freq : c.n === 'LRU' ? 'used ' + it.used : 'in ' + it.added) + '</small>' : '') + '</span>'; }).join('') + '</div>' +
          '<p class="muted" style="margin:6px 0 0">' + (seq.length ? (c.lastHit ? 'last: hit' : 'last: miss' + (c.lastEvict ? ', evicted ' + c.lastEvict : '')) : '') + '</p></div>';
      }).join('') + '</div>';
    }

    ui.onAct(function (act) {
      if (act.indexOf('k:') === 0) {
        if (timer) { K.stop(timer); timer = null; }
        const key = act.slice(2);
        access(key);
        ui.log('Request ' + key + ': ' + caches.map(c => c.n + ' ' + (c.lastHit ? 'hit' : 'miss' + (c.lastEvict ? ' (evicted ' + c.lastEvict + ')' : ''))).join(', ') + '.');
      }
      if (act === 'scan') play(['A', 'A', 'A', 'B', 'A', 'C', 'D', 'E', 'F', 'A', 'G', 'A', 'B', 'A'], 'A is popular; C, D, E, F and G are a one-off scan (like a report reading everything once).');
      if (act === 'loop') play(['A', 'B', 'C', 'D', 'A', 'B', 'C', 'D', 'A', 'B', 'C', 'D', 'A', 'B', 'C', 'D'], 'Looping over A, B, C, D with capacity ' + cap + '. Each key is evicted just before it is needed again.');
      if (act === 'reset') { if (timer) { K.stop(timer); timer = null; } reset(); ui.clearLog(); }
      draw();
    });
    ui.onInput(function (k, el) { if (k === 'cap') { cap = +el.value; K.setOut(root, 'cap', cap); reset(); ui.clearLog(); draw(); } });
    reset();
    draw();
  }
});

/* ---------- Sharding ---------- */
LAB('shard', {
  group: 'sd',
  title: 'Choosing a shard key',
  short: 'Range, hash, by country, or two-level: see data spread, hot shards and scatter-gather queries.',
  lessons: ['sd-sharding', 'db-choose'],
  k: 'Splitting a huge library into rooms. By the first letter of the title: easy to find "Harry Potter", but the "S" room overflows. By a random-looking number: every room is even, but finding "all books by one author" means visiting every room.',
  try: [
    'Pick "Range by user id": data is even, but all new sign-ups (today\'s writes) hit the last shard.',
    'Pick "By country": half the users are in India, so one shard is hot (like a festival-day spike).',
    'Pick "Two-level": big countries are split again by hash. Even load, and a country query only visits that country\'s shards.',
    'Look at "Find user by email" for each: anything not using the shard key must ask every shard.'
  ],
  say: 'A good shard key spreads both data and traffic evenly and matches the main query, so most requests hit one shard. Range keys keep ranges together but create hotspots on sequential ids; hashing spreads evenly but range queries become scatter-gather; a skewed key like country creates hot shards, which hierarchical sharding splits further. Queries on other columns need a secondary lookup table or a scatter-gather.',
  mount: function (root) {
    let strat = 'range', n = 4;
    const COUNTRY = [['IN', 0.5], ['US', 0.2], ['BR', 0.1], ['UK', 0.08], ['DE', 0.07], ['SG', 0.05]];
    const users = [];
    for (let i = 0; i < 1200; i++) {
      let r = (K.hash('c' + i) % 1000) / 1000, c = 'IN';
      for (const pair of COUNTRY) { if (r < pair[1]) { c = pair[0]; break; } r -= pair[1]; }
      users.push({ id: i + 1, c: c, isNew: i >= 1100 });
    }
    const ui = K.shell(root, K.seg('s', [['range', 'Range by user id'], ['hash', 'Hash of user id'], ['country', 'By country'], ['two', 'Two-level: country, then hash']], strat) + K.slider('Shards', 'n', 2, 8, n));

    function shardOf(u) {
      if (strat === 'range') return Math.min(n - 1, Math.floor((u.id - 1) / (1200 / n)));
      if (strat === 'hash') return K.hash('u' + u.id) % n;
      const ci = COUNTRY.findIndex(p => p[0] === u.c);
      if (strat === 'country') return ci % n;
      // two-level: India gets half the shards, everyone else shares the rest by country
      const big = Math.max(1, Math.floor(n / 2));
      if (u.c === 'IN') return K.hash('u' + u.id) % big;
      return big + (ci % Math.max(1, n - big));
    }

    function draw() {
      const data = new Array(n).fill(0), writes = new Array(n).fill(0), countries = Array.from({ length: n }, () => new Set());
      users.forEach(u => { const s = shardOf(u); data[s] += 1; if (u.isNew) writes[s] += 1; countries[s].add(u.c); });
      const maxD = Math.max(...data), maxW = Math.max(...writes);
      const fair = 1200 / n, fairW = 100 / n;
      const inShards = new Set(users.filter(u => u.c === 'IN').map(shardOf)).size;
      const queries = [
        ['Get user 42 by id', strat === 'country' || strat === 'two' ? 'needs country too, or a lookup table' : '1 shard'],
        ['All users in India', strat === 'range' || strat === 'hash' ? 'all ' + n + ' shards (scatter-gather)' : inShards + ' shard' + (inShards > 1 ? 's' : '')],
        ['Find user by email', 'all ' + n + ' shards, unless you keep an email → user id lookup table']
      ];
      ui.stage.innerHTML = '<div class="shards">' + data.map((d, i) => '<div class="nd' + (d > fair * 1.6 || writes[i] > fairW * 2 ? ' hot' : '') + '"><b>Shard ' + (i + 1) + '</b><div class="muted">' + Array.from(countries[i]).join(', ') + '</div><span class="lbl">data</span>' + K.hbar(d / maxD, d > fair * 1.6 ? 'bad' : '') + '<div>' + d + ' users</div><span class="lbl">today\'s writes</span>' + K.hbar(maxW ? writes[i] / maxW : 0, writes[i] > fairW * 2 ? 'bad' : '') + '<div>' + writes[i] + '</div></div>').join('') + '</div>' +
        '<div class="scroll" style="margin-top:12px"><table><thead><tr><th>Query</th><th>Shards it touches</th></tr></thead><tbody>' + queries.map(q => '<tr><td>' + q[0] + '</td><td>' + q[1] + '</td></tr>').join('') + '</tbody></table></div>';
    }

    ui.onAct(function (act) {
      if (act.indexOf('s:') === 0) {
        strat = act.slice(2); K.setSeg(root, 's', strat);
        ui.log({ range: 'Range: users 1–' + Math.round(1200 / n) + ' on shard 1 and so on. New users all get the highest ids, so the last shard takes every new write.', hash: 'Hash: shard = hash(user id) mod ' + n + '. Even spread of data and writes; but range or country queries must ask every shard.', country: 'Country: all Indian users live on one shard. Half the data and traffic on one machine: a hot shard.', two: 'Two-level: first by country, then India (the big one) is split again by hash. Like splitting a crowded festival-day region into sub-shards.' }[strat], strat === 'country' ? 'bad' : strat === 'two' || strat === 'hash' ? 'good' : 'warn');
      }
      draw();
    });
    ui.onInput(function (k, el) { if (k === 'n') { n = +el.value; K.setOut(root, 'n', n); draw(); } });
    draw();
  }
});

/* ---------- Quorum replication ---------- */
LAB('quorum', {
  group: 'sd',
  title: 'Replication quorums: N, W and R',
  short: 'Write to W copies, read from R copies, knock nodes out, and catch stale reads.',
  lessons: ['sd-replication', 'sd-consistency', 'db-internals'],
  k: 'You tell a secret to W of your N friends. Later someone asks R friends and believes the newest story. If W + R is bigger than N, at least one friend they ask must have heard the latest version.',
  try: [
    'Set N = 3, W = 1, R = 1. Write, then Read: you may get the old value (stale read).',
    'Set W = 2, R = 2: W + R > N, so every read overlaps the last write.',
    'Tap a node to take it down. With W = 3 writes start failing: strong but less available.',
    'Try W = 1, R = 3: fast writes, slow reads that still see the latest. Which would you pick for a like counter? For a bank balance?'
  ],
  say: 'With N replicas, a write waits for W acknowledgements and a read asks R replicas and takes the newest version. If W + R > N, read and write sets overlap, so reads normally see the latest acknowledged write (not a hard guarantee: sloppy quorums and partly failed writes break it); W = R = 2 of 3 is common. Lower W or R gives lower latency and higher availability but allows stale reads, which background read repair and anti-entropy fix later. This is the Dynamo and Cassandra model.',
  mount: function (root) {
    let N = 3, W = 2, R = 2, nodes, latest, readFrom = [];
    const ui = K.shell(root, K.slider('N copies', 'N', 3, 5, N) + K.slider('W (write acks)', 'W', 1, 5, W) + K.slider('R (read from)', 'R', 1, 5, R) + K.btn('Write next value', 'w', true) + K.btn('Read', 'r', true) + K.btn('Reset', 'reset'));

    function reset() { nodes = Array.from({ length: N }, (_, i) => ({ n: 'ABCDE'[i], up: true, v: 0 })); latest = 0; readFrom = []; }

    function write() {
      const up = nodes.filter(x => x.up);
      if (up.length < W) { ui.log('Write failed: only ' + up.length + ' node(s) up, but W = ' + W + ' acknowledgements are required. Consistent, not available.', 'bad'); return; }
      const v = latest + 1;
      // the write reaches the first W live nodes in time; the rest would catch up later
      up.slice(0, W).forEach(x => { x.v = v; });
      latest = v;
      ui.log('Wrote version ' + v + '. ' + up.slice(0, W).map(x => x.n).join(', ') + ' acknowledged (W = ' + W + '). The others still have older versions until repair.');
    }

    function read() {
      const up = nodes.filter(x => x.up);
      if (up.length < R) { ui.log('Read failed: need answers from R = ' + R + ' nodes, only ' + up.length + ' up.', 'bad'); return; }
      // read from the last R live nodes: the ones least likely to have the write
      const chosen = up.slice(-R);
      readFrom = chosen.map(x => x.n);
      const got = Math.max(...chosen.map(x => x.v));
      const fresh = got === latest;
      ui.log('Read asked ' + readFrom.join(', ') + ' and took the highest version: ' + got + '. ' + (fresh ? 'That is the latest write.' : 'STALE: the latest is ' + latest + '.') + (fresh && chosen.some(x => x.v < got) ? ' Read repair would now update the older copies.' : ''), fresh ? 'good' : 'bad');
    }

    function draw() {
      const overlap = W + R > N;
      ui.stage.innerHTML = '<p class="verdict ' + (overlap ? 'good' : 'warn') + '">W + R = ' + (W + R) + (overlap ? ' > ' : ' ≤ ') + 'N = ' + N + ': ' + (overlap ? 'every read overlaps the last successful write, so reads are up to date.' : 'a read can miss every node that got the write: stale reads possible.') + '</p>' +
        '<div class="nodes">' + nodes.map(x => '<button type="button" class="nd' + (x.up ? '' : ' down') + (readFrom.indexOf(x.n) >= 0 ? ' on' : '') + '" data-act="t:' + x.n + '"><b>Node ' + x.n + '</b><div>' + (x.up ? 'version ' + x.v : 'down') + '</div><div class="muted">' + (x.v === latest && latest ? 'latest' : x.up ? 'tap to take down' : 'tap to bring up') + '</div></button>').join('') + '</div>' +
        '<p class="muted" style="margin-top:8px">Latest acknowledged version: ' + latest + '. Highlighted nodes were used by the last read.</p>';
    }

    ui.onAct(function (act) {
      if (act === 'w') write();
      if (act === 'r') read();
      if (act === 'reset') { reset(); ui.clearLog(); }
      if (act.indexOf('t:') === 0) { const x = nodes.find(y => y.n === act.slice(2)); x.up = !x.up; ui.log('Node ' + x.n + (x.up ? ' is back up (still with version ' + x.v + ').' : ' is down.'), x.up ? '' : 'warn'); }
      draw();
    });
    ui.onInput(function (k, el) {
      const v = +el.value;
      if (k === 'N') { N = v; reset(); }
      if (k === 'W') W = v;
      if (k === 'R') R = v;
      W = Math.min(W, N); R = Math.min(R, N);
      ['N', 'W', 'R'].forEach(x => { K.setOut(root, x, { N: N, W: W, R: R }[x]); });
      root.querySelector('[data-in=W]').value = W;
      root.querySelector('[data-in=R]').value = R;
      draw();
    });
    reset();
    draw();
  }
});

/* ---------- Split brain and majority ---------- */
LAB('splitbrain', {
  group: 'sd',
  title: 'Network partition: split brain vs majority quorum',
  short: 'Cut the network between two data centres and send withdrawals to both sides.',
  lessons: ['sd-replication', 'sd-consistency', 'sd-spof'],
  k: 'A team of five splits into two rooms and the phone line between them breaks. If both rooms keep making decisions, they contradict each other. Rule: a room may only decide if it holds a majority (3 of 5). The room with 2 must wait.',
  try: [
    'Start with "No quorum rule". Cut the network, then withdraw ₹100 on side 1 and ₹50 on side 2. Heal: the ₹120 account paid out ₹150.',
    'Switch to "Majority quorum" and repeat: side 1 (2 nodes) refuses the write; side 2 elects a new leader and carries on.',
    'After healing, notice the old leader steps down because it sees a higher term number.'
  ],
  say: 'In a partition, two sides that both accept writes cause split brain. Consensus systems like Raft require a majority for leader election and for committing writes, so only the side with a majority makes progress and the minority becomes read-only or unavailable. Terms (epochs) and fencing tokens make a stale leader step down. That is the CAP choice: under partition, choose consistency (refuse) or availability (accept and reconcile later).',
  mount: function (root) {
    let quorum = false, st;
    const ui = K.shell(root, K.seg('q', [['off', 'No quorum rule'], ['on', 'Majority quorum (Raft-style)']], 'off') + K.btn('Cut network', 'cut', true) + K.btn('Withdraw ₹100 via side 1', 'w1') + K.btn('Withdraw ₹50 via side 2', 'w2') + K.btn('Heal network', 'heal') + K.btn('Reset', 'reset'));

    function reset() { st = { cut: false, term: 1, leaders: { 1: 'A' }, bal: { 1: 120, 2: 120 }, paid: 0, healed: false }; }

    function sideOf(n) { return 'AB'.indexOf(n) >= 0 ? 1 : 2; }

    function withdraw(side, amt) {
      if (!st.cut) { side = 1; }
      const size = st.cut ? (side === 1 ? 2 : 3) : 5;
      const leader = st.cut ? st.leaders[side] : st.leaders[1];
      if (!leader) { ui.log('Side ' + side + ' has no leader yet.', 'warn'); return; }
      if (quorum && size < 3) { ui.log('Side ' + side + ' leader ' + leader + ' can reach only ' + size + ' of 5 nodes, not a majority. The withdrawal is refused (unavailable, but safe).', 'good'); return; }
      const bal = st.cut ? st.bal[side] : st.bal[1];
      if (bal < amt) { ui.log('Insufficient funds on side ' + side + ' (balance ' + bal + ').', 'good'); return; }
      if (st.cut) st.bal[side] -= amt; else { st.bal[1] -= amt; st.bal[2] -= amt; }
      st.paid += amt;
      ui.log('Leader ' + leader + (st.cut ? ' on side ' + side : '') + ' accepts: ₹' + amt + ' paid out. It sees balance ' + (st.cut ? st.bal[side] : st.bal[1]) + '.', st.cut && !quorum ? 'warn' : 'good');
    }

    function draw() {
      const node = n => {
        const side = sideOf(n);
        const isLeader = st.cut ? st.leaders[side] === n : st.leaders[1] === n;
        return '<div class="nd' + (isLeader ? ' on' : '') + '"><b>' + n + '</b>' + (isLeader ? ' <span class="tag">leader</span>' : '') + '<div class="muted">sees ₹' + (st.cut ? st.bal[side] : st.bal[1]) + '</div></div>';
      };
      ui.stage.innerHTML = '<div class="part"><div class="side"><h5>Side 1 (2 nodes)</h5><div class="nodes">' + ['A', 'B'].map(node).join('') + '</div></div>' +
        '<div class="cut ' + (st.cut ? 'on' : '') + '">' + (st.cut ? '✂ network cut' : 'connected') + '</div>' +
        '<div class="side"><h5>Side 2 (3 nodes)</h5><div class="nodes">' + ['C', 'D', 'E'].map(node).join('') + '</div></div></div>' +
        '<div class="stats" style="margin-top:12px">' + K.stat('account started with', '₹120') + K.stat('paid out in total', '₹' + st.paid, st.paid > 120 ? 'bad' : '') + K.stat('term', st.term) + '</div>';
    }

    ui.onAct(function (act) {
      if (act.indexOf('q:') === 0) { quorum = act === 'q:on'; K.setSeg(root, 'q', act.slice(2)); reset(); ui.clearLog(); }
      if (act === 'cut' && !st.cut) {
        st.cut = true;
        st.term = 2;
        st.leaders[2] = 'C';
        ui.log('Network cut. Side 2 stops hearing leader A, waits for the election timeout, and C wins an election with 3 of 5 votes (term 2).');
        ui.log(quorum ? 'A is still leader in term 1 on side 1, but it can only reach 2 nodes, so it cannot commit anything.' : 'A still thinks it is leader on side 1 and keeps accepting writes. Two leaders: split brain.', quorum ? 'good' : 'bad');
      }
      if (act === 'w1') withdraw(1, 100);
      if (act === 'w2') withdraw(2, 50);
      if (act === 'heal' && st.cut) {
        st.cut = false;
        st.leaders = { 1: 'C' };
        const conflict = st.bal[1] !== st.bal[2];
        ui.log('Network healed. A sees term 2 > its term 1 and steps down; C is the only leader.');
        if (conflict && !quorum) ui.log('The two sides disagree (₹' + st.bal[1] + ' vs ₹' + st.bal[2] + '). ₹' + st.paid + ' was paid from a ₹120 account. Someone now has to reconcile by hand.', 'bad');
        else ui.log('No conflict: only the majority side ever committed. A copies C\'s log and catches up.', 'good');
        st.bal = { 1: Math.min(st.bal[1], st.bal[2]), 2: Math.min(st.bal[1], st.bal[2]) };
      }
      if (act === 'reset') { reset(); ui.clearLog(); }
      draw();
    });
    reset();
    draw();
  }
});

/* ---------- Two-phase commit ---------- */
LAB('twopc', {
  group: 'sd',
  title: 'Two-phase commit, step by step',
  short: 'Prepare, vote, decide, commit. Inject failures and see who waits with locks held.',
  lessons: ['sd-consistency', 'sd-replication', 'sd-microservices'],
  k: 'A wedding. The priest asks both people "Do you?" (prepare). Only if both say yes does he declare them married (commit). Once someone has said "I do", they cannot walk away on their own; they must wait for the priest, even if he faints.',
  try: [
    'Run with no failure and read each step.',
    '"Inventory votes NO": the coordinator tells everyone to roll back.',
    '"Coordinator crashes after votes": both participants voted yes and now hold locks, waiting. They cannot decide alone. That is the blocking problem.',
    '"COMMIT to Payments lost": the coordinator retries the commit until acknowledged; transaction ids make the retry safe.'
  ],
  say: 'Two-phase commit gets atomic commit across resources: phase one asks every participant to prepare and vote, phase two commits only if all voted yes. Its weakness is blocking: a participant that voted yes holds locks until it hears the decision, so a coordinator crash stalls everything, and it adds round trips. Across microservices I usually prefer a saga with compensating steps and an outbox, and keep 2PC for inside one database system.',
  mount: function (root) {
    let fail = 'none', steps = [], i = -1;
    const ui = K.shell(root, K.seg('f', [['none', 'No failure'], ['no', 'Inventory votes NO'], ['crash', 'Coordinator crashes after votes'], ['lost', 'COMMIT to Payments lost']], fail) + K.btn('Back', 'back') + K.btn('Step', 'step', true) + K.btn('Reset', 'reset'));

    function build() {
      const P = (c, p, n, note, kind) => ({ c: c, p: p, n: n, note: note, kind: kind || '' });
      // state: c = coordinator text, p = payments text, n = inventory text
      const s = [];
      s.push(P('start: transfer order #9', 'idle', 'idle', 'The coordinator (order service) wants to charge the card and reserve stock atomically.'));
      s.push(P('sent PREPARE to both', 'preparing…', 'preparing…', 'Phase 1: PREPARE. Each participant does the work in a transaction but does not commit.'));
      if (fail === 'no') {
        s.push(P('waiting for votes', 'voted YES · locks held', 'voted NO (out of stock)', 'Inventory cannot reserve the item and votes NO.'));
        s.push(P('decision: ABORT (logged)', 'rolling back', 'rolled back', 'One NO is enough. The coordinator writes ABORT to its log and tells everyone to roll back.', 'good'));
        s.push(P('done: aborted', 'rolled back · locks released', 'rolled back', 'All-or-nothing kept: nothing was charged, nothing reserved.', 'good'));
        return s;
      }
      s.push(P('waiting for votes', 'voted YES · locks held', 'voted YES · locks held', 'Both vote YES. A YES is a promise: "I can commit and I will not change my mind." From now on they hold their locks.'));
      if (fail === 'crash') {
        s.push(P('CRASHED before deciding', 'waiting for decision · locks held', 'waiting for decision · locks held', 'The coordinator crashes before writing its decision. Participants voted yes, so they may not abort on their own and may not commit either.', 'bad'));
        s.push(P('down', 'still waiting · rows locked', 'still waiting · rows locked', 'Other requests touching these rows now block. Nobody can progress until the coordinator recovers and reads its log. This is why 2PC is called a blocking protocol.', 'bad'));
        s.push(P('recovered: no decision in log → ABORT', 'rolled back', 'rolled back', 'On recovery, no COMMIT in the log means abort. Locks are finally released.', 'warn'));
        return s;
      }
      s.push(P('decision: COMMIT (logged)', 'voted YES · locks held', 'voted YES · locks held', 'Phase 2: the coordinator first writes COMMIT to its own durable log. That is the moment the transaction is decided.'));
      if (fail === 'lost') {
        s.push(P('sent COMMIT to both', 'message lost · still waiting', 'committed · locks released', 'The COMMIT to Payments is lost. Inventory committed; Payments is still holding locks.', 'warn'));
        s.push(P('no ack from Payments → resend COMMIT tx=9', 'committed · locks released', 'committed', 'The coordinator retries. Payments sees transaction 9, commits (or says "already committed"): retries are idempotent.', 'good'));
      } else {
        s.push(P('sent COMMIT to both', 'committed · locks released', 'committed · locks released', 'Both commit and release locks.', 'good'));
      }
      s.push(P('done: committed', 'committed', 'committed', 'Both sides agree. The cost: two round trips and locks held across them.', 'good'));
      return s;
    }

    function draw() {
      const cur = i >= 0 ? steps[i] : { c: '—', p: '—', n: '—' };
      const box = (title, text) => '<div class="nd' + (/lock|waiting/.test(text) ? ' hot' : /commit|rolled/.test(text) ? ' on' : '') + '" style="min-width:180px"><b>' + title + '</b><div>' + text + '</div></div>';
      ui.stage.innerHTML = '<div class="flow">' + box('Coordinator', cur.c) + box('Payments DB', cur.p) + box('Inventory DB', cur.n) + '</div><p class="muted" style="margin-top:8px">Step ' + (i + 1) + ' of ' + steps.length + '</p>';
    }

    ui.onAct(function (act) {
      if (act.indexOf('f:') === 0) { fail = act.slice(2); K.setSeg(root, 'f', fail); steps = build(); i = -1; ui.clearLog(); }
      if (act === 'step' && i < steps.length - 1) { i += 1; ui.log(steps[i].note, steps[i].kind); }
      if (act === 'back' && i > -1) i -= 1;
      if (act === 'reset') { i = -1; ui.clearLog(); }
      draw();
    });
    steps = build();
    draw();
  }
});

/* ---------- Single points of failure ---------- */
LAB('spof', {
  group: 'sd',
  title: 'Kill a box: single points of failure and availability',
  short: 'Click components to fail them, add redundancy, and compute yearly downtime.',
  lessons: ['sd-spof', 'sd-scaling', 'sd-replication'],
  k: 'A chain of bridges to reach a village. If any single bridge is the only way across, one collapse cuts off everyone. Two bridges side by side at every river means one can fall and life goes on.',
  try: [
    'Click the single database to fail it: the whole system is down. That box is a single point of failure.',
    'Add a replica with failover to the database layer and fail one again.',
    'Watch the availability number: boxes in a row multiply (each one makes it worse), boxes side by side add a backup.',
    'Make every layer redundant and compare the yearly downtime with the start.'
  ],
  say: 'Every layer a request passes through must have redundancy, otherwise it is a single point of failure: multiple load balancers behind DNS or a floating IP, stateless app servers in several zones, a database primary with a synchronous standby and automatic failover, and for the biggest risks a second region. Availability of components in series multiplies, so ten 99.9% parts in a row give about 99%; two in parallel give 1 − 0.001² = 99.9999%.',
  mount: function (root) {
    const P = 0.999;
    let layers;
    const ui = K.shell(root, K.btn('Add redundancy everywhere', 'all') + K.btn('Repair all', 'repair') + K.btn('Reset', 'reset'));

    function reset() {
      layers = [
        { n: 'DNS', boxes: [{ up: true }], max: 2, add: 'second DNS provider' },
        { n: 'Load balancer', boxes: [{ up: true }], max: 2, add: 'second load balancer' },
        { n: 'App servers', boxes: [{ up: true }, { up: true }], max: 4, add: 'app server' },
        { n: 'Cache', boxes: [{ up: true }], max: 2, add: 'cache replica', optional: true },
        { n: 'Database', boxes: [{ up: true }], max: 2, add: 'replica with automatic failover' }
      ];
    }

    function avail() {
      return layers.reduce((acc, l) => acc * (1 - Math.pow(1 - P, l.boxes.length)), 1);
    }

    function draw() {
      const up = layers.every(l => l.optional || l.boxes.some(b => b.up));
      const degraded = layers.some(l => l.optional && !l.boxes.some(b => b.up));
      const a = avail();
      const down = (1 - a) * 365 * 24 * 60;
      ui.stage.innerHTML = '<div class="layers">' + layers.map((l, li) => '<div class="layer"><h5>' + l.n + (l.boxes.length === 1 ? ' <span class="tag bad">single point</span>' : '') + '</h5><div class="nodes">' +
        l.boxes.map((b, bi) => '<button type="button" class="nd' + (b.up ? ' on' : ' down') + '" data-act="b:' + li + ':' + bi + '">' + l.n.split(' ')[0] + ' ' + (bi + 1) + '<div class="muted">' + (b.up ? 'up' : 'failed') + '</div></button>').join('') +
        (l.boxes.length < l.max ? '<button type="button" class="nd add" data-act="add:' + li + '">+ ' + l.add + '</button>' : '') + '</div></div>').join('<div class="arrowv">↓</div>') + '</div>' +
        '<p class="verdict ' + (up ? (degraded ? 'warn' : 'good') : 'bad') + '">' + (up ? (degraded ? 'Up but degraded: the cache is gone, so every read hits the database. Can it take the load?' : 'System is up.') : 'System is DOWN: a whole layer has no working box.') + '</p>' +
        '<div class="stats">' + K.stat('availability if each box is 99.9%', (a * 100).toFixed(4) + '%') + K.stat('expected downtime per year', down > 120 ? (down / 60).toFixed(1) + ' hours' : down.toFixed(1) + ' minutes', down > 120 ? 'bad' : 'good') + '</div>';
    }

    ui.onAct(function (act) {
      if (act.indexOf('b:') === 0) {
        const p = act.split(':');
        const l = layers[+p[1]], b = l.boxes[+p[2]];
        b.up = !b.up;
        const alive = l.boxes.filter(x => x.up).length;
        ui.log(l.n + ' ' + (+p[2] + 1) + (b.up ? ' repaired.' : ' failed. ' + (alive ? alive + ' still working in this layer: traffic fails over.' : l.optional ? 'No cache left: slower, but still up.' : 'Nothing left in this layer: outage.')), b.up ? '' : alive || l.optional ? 'warn' : 'bad');
      }
      if (act.indexOf('add:') === 0) { const l = layers[+act.slice(4)]; l.boxes.push({ up: true }); ui.log('Added a ' + l.add + '.', 'good'); }
      if (act === 'all') { layers.forEach(l => { while (l.boxes.length < l.max) l.boxes.push({ up: true }); }); ui.log('Every layer now has a backup.', 'good'); }
      if (act === 'repair') layers.forEach(l => l.boxes.forEach(b => { b.up = true; }));
      if (act === 'reset') { reset(); ui.clearLog(); }
      draw();
    });
    reset();
    draw();
  }
});

/* ---------- Feed fan-out ---------- */
LAB('fanout', {
  group: 'sd',
  title: 'News feed fan-out: push, pull or hybrid',
  short: 'Change the poster\'s follower count and compare the work at post time and read time.',
  lessons: ['sd-feed'],
  k: 'A teacher hands every student a printed notice (push): fine for a class of 30, impossible for a stadium of 50,000. For the stadium you put one notice on the board and people look when they come (pull). Mix: print for small classes, board for the stadium.',
  try: [
    'With 300 followers, push wins: one cheap write per follower and instant, cheap reads.',
    'Drag followers to 10 million (a celebrity): push means 10 million cache writes for one post.',
    'Pick Pull: posting is cheap, but every feed open must query everyone you follow.',
    'Pick Hybrid: push for normal accounts, pull only for the few celebrities you follow, merged at read time.'
  ],
  say: 'Fan-out on write precomputes each follower\'s feed in a cache list, so reads are one fetch, but a celebrity post means millions of writes. Fan-out on read queries followees at read time, cheap writes but slow reads. The usual answer is hybrid: push for normal users, pull for accounts above a follower threshold, merge at read time, and only precompute feeds for recently active users.',
  mount: function (root) {
    let exp = 2.5, strat = 'push';
    const FOLLOWS = 300, CELEBS = 5, WRITES_PER_SEC = 100000;
    const ui = K.shell(root, K.slider('Poster\'s followers: 10^', 'f', 1, 7.5, exp, 0.5) + K.seg('s', [['push', 'Push (fan-out on write)'], ['pull', 'Pull (fan-out on read)'], ['hybrid', 'Hybrid']], strat));

    function fmt(n) { return n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : Math.round(n).toString(); }

    function draw() {
      const followers = Math.pow(10, exp);
      const celeb = followers > 100000;
      let postWrites, readQueries, deliverSec;
      if (strat === 'push' || (strat === 'hybrid' && !celeb)) { postWrites = followers; deliverSec = followers / WRITES_PER_SEC; }
      else { postWrites = 1; deliverSec = 0; }
      if (strat === 'push') readQueries = 1;
      else if (strat === 'pull') readQueries = FOLLOWS;
      else readQueries = 1 + CELEBS;
      const readMs = strat === 'pull' ? 250 : strat === 'hybrid' ? 30 : 5;
      ui.stage.innerHTML = '<div class="stats">' + K.stat('writes when this person posts', fmt(postWrites), postWrites > 1e5 ? 'bad' : 'good') + K.stat('time to deliver to every follower', deliverSec ? (deliverSec < 1 ? Math.round(deliverSec * 1000) + ' ms' : deliverSec.toFixed(0) + ' s') : 'nothing to deliver', deliverSec > 10 ? 'bad' : '') +
        K.stat('queries when a reader opens their feed', readQueries, readQueries > 20 ? 'bad' : 'good') + K.stat('feed load time (rough)', readMs + ' ms', readMs > 100 ? 'bad' : 'good') + '</div>' +
        '<p class="muted" style="margin-top:8px">Assumes the reader follows ' + FOLLOWS + ' accounts, ' + CELEBS + ' of them celebrities, and the system can do ' + fmt(WRITES_PER_SEC) + ' feed-cache writes per second.' + (strat === 'hybrid' ? ' Threshold for "celebrity": 100k followers. This poster is ' + (celeb ? 'a celebrity, so their posts are pulled at read time.' : 'a normal user, so their posts are pushed.') : '') + '</p>';
    }

    ui.onAct(function (act) {
      if (act.indexOf('s:') === 0) {
        strat = act.slice(2);
        K.setSeg(root, 's', strat);
        ui.log({ push: 'Push: when someone posts, write the post id into every follower\'s feed list. Reads are one cache fetch.', pull: 'Pull: store the post once; when someone opens their feed, query everyone they follow and merge.', hybrid: 'Hybrid: push for normal accounts, pull for celebrities, merged when the feed is opened.' }[strat]);
        draw();
      }
    });
    ui.onInput(function (k, el) {
      if (k === 'f') {
        exp = +el.value;
        K.setOut(root, 'f', exp);
        draw();
        if (exp >= 6 && strat === 'push') ui.log('A post from an account with ' + fmt(Math.pow(10, exp)) + ' followers means that many writes. Feeds update minutes late and the write path is swamped.', 'bad');
      }
    });
    draw();
  }
});

/* ---------- Location search ---------- */
LAB('geo', {
  group: 'sd',
  title: 'Location search: quadtree and Hilbert curve',
  short: 'Split a map where it is crowded, and turn 2D nearness into 1D ranges.',
  lessons: ['sd-geo', 'sd-dating'],
  k: 'To find pizza shops near you, you do not check every shop in the country. You zoom into your district, then your street. A quadtree keeps cutting the map into four until each square has only a few shops. A Hilbert curve is one long string snaked through the map so that places close on the string are usually close on the map.',
  try: [
    'Quadtree mode: lower the split threshold. The crowded city splits into tiny squares; the countryside stays as big squares.',
    'Hilbert mode: tap a cell. Cells within ±6 on the curve light up: mostly a compact neighbourhood.',
    'Tap near the middle of the map: some true neighbours are far away on the curve. That is the edge case; real systems search a few ranges.',
    'Switch to Z-order and compare: it jumps more, so nearness is preserved less well.'
  ],
  say: 'Proximity search needs an index that keeps nearby points together. A quadtree splits regions into four children when a node holds more than a threshold of points, so dense cities get deep, small cells. Geohash, S2 and Hilbert curves map 2D cells to 1D numbers, turning "near me" into a few range scans on an ordinary B-tree index; I search the cell plus its neighbours to handle boundaries.',
  mount: function (root) {
    let mode = 'quad', thr = 4, picked = null;
    const G = 8;
    const pts = [];
    for (let i = 0; i < 70; i++) {
      const city = i < 45;
      const r1 = (K.hash('x' + i) % 1000) / 1000, r2 = (K.hash('y' + i) % 1000) / 1000;
      pts.push(city ? [0.6 + r1 * 0.25, 0.55 + r2 * 0.25] : [r1, r2]);
    }
    const ui = K.shell(root, K.seg('m', [['quad', 'Quadtree'], ['hilbert', 'Hilbert curve'], ['z', 'Z-order']], mode) + K.slider('Split when more than', 'thr', 1, 10, thr));

    function d2xyHilbert(n, d) {
      let x = 0, y = 0, t = d;
      for (let s = 1; s < n; s *= 2) {
        const rx = 1 & (t / 2), ry = 1 & (t ^ rx);
        if (ry === 0) { if (rx === 1) { x = s - 1 - x; y = s - 1 - y; } const tmp = x; x = y; y = tmp; }
        x += s * rx; y += s * ry; t = Math.floor(t / 4);
      }
      return [x, y];
    }
    function d2xyZ(d) { let x = 0, y = 0; for (let b = 0; b < 3; b++) { x |= ((d >> (2 * b)) & 1) << b; y |= ((d >> (2 * b + 1)) & 1) << b; } return [x, y]; }

    function quad(x, y, size, list, depth, out) {
      out.push([x, y, size]);
      if (list.length <= thr || depth >= 5) return;
      const h = size / 2;
      [[x, y], [x + h, y], [x, y + h], [x + h, y + h]].forEach(c => {
        quad(c[0], c[1], h, list.filter(p => p[0] >= c[0] && p[0] < c[0] + h && p[1] >= c[1] && p[1] < c[1] + h), depth + 1, out);
      });
    }

    function draw() {
      const S = 320;
      let svg = '<svg viewBox="0 0 ' + S + ' ' + S + '" class="geo" role="img" aria-label="Map grid">';
      svg += '<rect x="0" y="0" width="' + S + '" height="' + S + '" fill="var(--mist)"/>';
      let info = '';
      if (mode === 'quad') {
        const cells = [];
        quad(0, 0, 1, pts, 0, cells);
        cells.forEach(c => { svg += '<rect x="' + (c[0] * S).toFixed(1) + '" y="' + (c[1] * S).toFixed(1) + '" width="' + (c[2] * S).toFixed(1) + '" height="' + (c[2] * S).toFixed(1) + '" fill="none" stroke="currentColor" stroke-opacity=".45"/>'; });
        const leaves = cells.filter(c => !cells.some(o => o !== c && o[2] < c[2] && o[0] >= c[0] && o[0] < c[0] + c[2] && o[1] >= c[1] && o[1] < c[1] + c[2])).length;
        info = 'The quadtree has ' + leaves + ' leaf squares. Crowded areas are split deeper, empty areas stay coarse. A "near me" search walks down to your square and checks it and its neighbours.';
      } else {
        const order = [];
        for (let d = 0; d < G * G; d++) order.push(mode === 'hilbert' ? d2xyHilbert(G, d) : d2xyZ(d));
        const idx = {};
        order.forEach((c, d) => { idx[c[0] + ',' + c[1]] = d; });
        const cs = S / G;
        let near = [];
        if (picked) {
          const pd = idx[picked[0] + ',' + picked[1]];
          near = order.map((c, d) => ({ c: c, d: d })).filter(o => Math.abs(o.d - pd) <= 6);
          near.forEach(o => { svg += '<rect x="' + (o.c[0] * cs) + '" y="' + (o.c[1] * cs) + '" width="' + cs + '" height="' + cs + '" fill="#00a862" fill-opacity=".35"/>'; });
          const trueN = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(v => [picked[0] + v[0], picked[1] + v[1]]).filter(c => c[0] >= 0 && c[1] >= 0 && c[0] < G && c[1] < G);
          const missed = trueN.filter(c => Math.abs(idx[c[0] + ',' + c[1]] - pd) > 6);
          missed.forEach(c => { svg += '<rect x="' + (c[0] * cs + 3) + '" y="' + (c[1] * cs + 3) + '" width="' + (cs - 6) + '" height="' + (cs - 6) + '" fill="none" stroke="#d63c22" stroke-width="3"/>'; });
          info = 'Cell number ' + pd + ' on the curve. Green: cells with numbers ' + Math.max(0, pd - 6) + '–' + Math.min(G * G - 1, pd + 6) + ' (one range query). ' + (missed.length ? missed.length + ' direct neighbour(s), outlined red, have far-away numbers: the edge case, so real systems also query neighbouring ranges.' : 'All four direct neighbours are inside the range.');
        } else info = 'Each cell gets a number along the curve. Tap a cell.';
        for (let gx = 0; gx <= G; gx++) svg += '<line x1="' + gx * cs + '" y1="0" x2="' + gx * cs + '" y2="' + S + '" stroke="currentColor" stroke-opacity=".12"/><line x1="0" y1="' + gx * cs + '" x2="' + S + '" y2="' + gx * cs + '" stroke="currentColor" stroke-opacity=".12"/>';
        svg += '<polyline fill="none" stroke="#3b6fd8" stroke-width="2.5" points="' + order.map(c => ((c[0] + 0.5) * cs) + ',' + ((c[1] + 0.5) * cs)).join(' ') + '"/>';
        order.forEach((c, d) => { svg += '<text x="' + ((c[0] + 0.5) * cs) + '" y="' + ((c[1] + 0.5) * cs + 4) + '" text-anchor="middle" font-size="11" fill="currentColor" style="pointer-events:none">' + d + '</text>'; });
        for (let gx = 0; gx < G; gx++) for (let gy = 0; gy < G; gy++) svg += '<rect x="' + gx * cs + '" y="' + gy * cs + '" width="' + cs + '" height="' + cs + '" fill="transparent" data-act="c:' + gx + ':' + gy + '" style="cursor:pointer"/>';
      }
      if (mode === 'quad') pts.forEach(p => { svg += '<circle cx="' + (p[0] * S).toFixed(1) + '" cy="' + (p[1] * S).toFixed(1) + '" r="3.5" fill="#d63c22"/>'; });
      svg += '</svg>';
      ui.stage.innerHTML = '<div class="split"><div>' + svg + '</div><div><p>' + info + '</p>' + (mode === 'quad' ? '<p class="muted">Red dots are restaurants: a dense city in the lower right, scattered villages elsewhere.</p>' : '<p class="muted">Blue line: the order cells are numbered in. ' + (mode === 'hilbert' ? 'The Hilbert curve never jumps, so neighbours on the line are neighbours on the map.' : 'Z-order jumps diagonally between blocks, so it keeps nearness less well, but is simpler to compute (interleave the bits of x and y, like a geohash).') + '</p>') + '</div></div>';
    }

    ui.onAct(function (act) {
      if (act.indexOf('m:') === 0) { mode = act.slice(2); K.setSeg(root, 'm', mode); picked = null; ui.log({ quad: 'Quadtree: a square splits into four when it holds more points than the threshold.', hilbert: 'Hilbert curve: one continuous path through every cell; numbers along it become the 1D index.', z: 'Z-order: interleave the bits of x and y. Simple, but the path jumps between blocks.' }[mode]); }
      if (act.indexOf('c:') === 0) { const p = act.split(':'); picked = [+p[1], +p[2]]; ui.log('Picked cell (' + p[1] + ', ' + p[2] + '). Green cells are the ones a single range query on the curve would return.'); }
      draw();
    });
    ui.onInput(function (k, el) { if (k === 'thr') { thr = +el.value; K.setOut(root, 'thr', thr); draw(); } });
    draw();
  }
});
