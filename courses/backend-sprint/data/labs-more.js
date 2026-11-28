/* More labs: saga, isolation levels, Kafka, event sourcing, backpressure, CDN, URL journey, binary search, BFS */

/* ---------- Saga ---------- */
LAB('saga', {
  group: 'be',
  title: 'Saga: undoing steps across services',
  short: 'Run an order through stock, payment and shipping. Break a step and watch compensations undo the rest.',
  lessons: ['be-events', 'sd-microservices', 'sd-payments', 'be-outbox'],
  k: 'Booking a holiday: you book the flight, then the hotel, then the taxi. If the taxi can\'t be booked, you don\'t leave the flight and hotel booked by accident: you cancel them, newest first. Each booking has its own "undo".',
  try: [
    'Run with no failure: every step completes.',
    'Make "Charge card" fail: stock was reserved, so the saga releases it.',
    'Make "Book courier" fail: the saga refunds the card, then releases the stock, in reverse order.',
    'Turn compensations off and make "Book courier" fail: the customer is charged and stock is held, but nothing ships. That is the bug sagas exist to prevent.',
    'Turn on "Compensation fails once": it is retried, because undo steps must be retryable too.'
  ],
  say: 'Across services there is no shared transaction, so I model the flow as a saga: each step has a compensating action, and on failure the orchestrator runs the compensations in reverse order. Every step and compensation is idempotent and driven by stored saga state, so a crash resumes instead of repeating.',
  mount: function (root) {
    const STEPS = [
      { name: 'Reserve stock', service: 'Inventory', undo: 'Release stock' },
      { name: 'Charge card', service: 'Payments', undo: 'Refund card' },
      { name: 'Book courier', service: 'Shipping', undo: 'Cancel courier' },
      { name: 'Send confirmation', service: 'Notifications', undo: null }
    ];
    let failAt = -1, compensate = true, flaky = false, status;
    const ui = K.shell(root, K.seg('f', [['-1', 'No failure'], ['1', 'Charge card fails'], ['2', 'Book courier fails']], '-1') +
      K.check('Run compensations', 'comp', compensate) + K.check('A compensation fails once', 'flaky', flaky) + K.btn('Run order', 'run', true));

    function reset() { status = STEPS.map(() => 'waiting'); }

    function run() {
      reset();
      ui.clearLog();
      const done = [];
      for (let i = 0; i < STEPS.length; i++) {
        if (i === failAt) {
          status[i] = 'failed';
          ui.log(STEPS[i].service + ': "' + STEPS[i].name + '" failed (card declined / no courier available).', 'bad');
          if (!compensate) {
            ui.log('No compensations: ' + done.map(d => STEPS[d].name.toLowerCase()).join(' and ') + ' stay done. The customer is charged or stock is held for an order that will never ship.', 'bad');
            draw();
            return;
          }
          for (let j = done.length - 1; j >= 0; j--) {
            const step = STEPS[done[j]];
            if (!step.undo) continue;
            if (flaky && j === done.length - 1) ui.log('"' + step.undo + '" timed out; the saga retries it with the same id (it is idempotent).', 'warn');
            status[done[j]] = 'undone';
            ui.log('Compensate: ' + step.undo + '.', 'good');
          }
          ui.log('Saga ended in a clean failed state: nothing half-done. The order is marked FAILED and the customer is told.', 'good');
          draw();
          return;
        }
        status[i] = 'done';
        done.push(i);
        ui.log(STEPS[i].service + ': ' + STEPS[i].name + ' ✓');
      }
      ui.log('All steps done. Order confirmed.', 'good');
      draw();
    }

    function draw() {
      ui.stage.innerHTML = '<div class="flow">' + STEPS.map((s, i) => '<div class="nd' + (status[i] === 'done' ? ' on' : status[i] === 'failed' ? ' hot' : status[i] === 'undone' ? ' down' : '') + '" style="min-width:150px"><b>' + (i + 1) + '. ' + s.name + '</b><div class="muted">' + s.service + '</div><div>' + { waiting: 'not started', done: 'done', failed: 'FAILED', undone: 'undone: ' + (s.undo || '') }[status[i]] + '</div>' + (s.undo ? '<div class="muted">undo: ' + s.undo + '</div>' : '') + '</div>').join('<span class="arrow">→</span>') + '</div>' +
        '<p class="muted" style="margin-top:10px">Orchestrated saga: one coordinator stores the saga state in its database and calls each service in order.</p>';
    }

    ui.onAct(function (act) {
      if (act.indexOf('f:') === 0) { failAt = +act.slice(2); K.setSeg(root, 'f', act.slice(2)); reset(); draw(); }
      if (act === 'run') run();
    });
    ui.onInput(function (k, el) { if (k === 'comp') compensate = el.checked; if (k === 'flaky') flaky = el.checked; });
    reset();
    draw();
  }
});

/* ---------- Isolation levels ---------- */
LAB('isolation', {
  group: 'db',
  title: 'Isolation levels: which anomalies can happen?',
  short: 'Pick an anomaly and an isolation level and step through two transactions, the Postgres way.',
  lessons: ['db-tx', 'db-locks'],
  k: 'Two people editing the same shared notebook. Isolation levels are house rules about whether you notice the other person\'s saved changes while you are still working, and what happens when both change the same page or pages that depend on each other.',
  try: [
    'Non-repeatable read at Read Committed: T1 reads the balance twice and gets two different numbers.',
    'Same story at Repeatable Read: T1 keeps seeing its first snapshot.',
    'Lost update at Repeatable Read: Postgres makes T2 fail with a serialization error, which you must retry.',
    'Write skew (two doctors going off call) at Repeatable Read: it still happens! Only Serializable stops it.',
    'Notice: Postgres never shows dirty reads, even if you ask for Read Uncommitted.'
  ],
  say: 'Postgres defaults to Read Committed, where each statement sees the latest committed data, so non-repeatable reads, phantoms and application-level lost updates can happen. Repeatable Read gives a stable snapshot and aborts conflicting updates, but still allows write skew. Serializable prevents all of them by aborting one transaction, so the application must retry on serialization failures.',
  mount: function (root) {
    const LEVELS = [['rc', 'Read Committed'], ['rr', 'Repeatable Read'], ['ser', 'Serializable']];
    const SC = {
      dirty: { name: 'Dirty read', steps: ['T2: UPDATE balance = 0 (not committed)', 'T1: SELECT balance', 'T2: ROLLBACK'],
        out: { rc: ['good', 'T1 reads 100. Postgres never shows uncommitted data at any level.'], rr: ['good', 'T1 reads 100.'], ser: ['good', 'T1 reads 100.'] } },
      nonrep: { name: 'Non-repeatable read', steps: ['T1: SELECT balance → 100', 'T2: UPDATE balance = 50; COMMIT', 'T1: SELECT balance'],
        out: { rc: ['bad', 'T1 now reads 50: the same query in one transaction gave two answers.'], rr: ['good', 'T1 still reads 100: it sees the snapshot taken at its first query.'], ser: ['good', 'T1 still reads 100.'] } },
      phantom: { name: 'Phantom row', steps: ['T1: SELECT count(*) FROM orders WHERE seller = 7 → 3', 'T2: INSERT order for seller 7; COMMIT', 'T1: SELECT count(*) ... again'],
        out: { rc: ['bad', 'T1 now counts 4: a new "phantom" row appeared.'], rr: ['good', 'T1 still counts 3 (in Postgres, the snapshot hides new rows too).'], ser: ['good', 'T1 still counts 3.'] } },
      lost: { name: 'Lost update', steps: ['T1: SELECT balance → 100', 'T2: SELECT balance → 100', 'T1: UPDATE balance = 100 - 30; COMMIT', 'T2: UPDATE balance = 100 - 50; COMMIT'],
        out: { rc: ['bad', 'Final balance 50: T1\'s withdrawal of 30 vanished. Read Committed doesn\'t stop read-modify-write in your code.'], rr: ['warn', 'T2\'s UPDATE fails: "could not serialize access due to concurrent update". The app must retry T2, which then reads 70.'], ser: ['warn', 'T2 is aborted with a serialization failure; retry it.'] } },
      skew: { name: 'Write skew (doctors on call)', steps: ['Rule: at least one doctor must stay on call. Alice and Bob are on call.', 'T1: SELECT count on call → 2, so Alice may leave', 'T2: SELECT count on call → 2, so Bob may leave', 'T1: UPDATE Alice off call; COMMIT', 'T2: UPDATE Bob off call; COMMIT'],
        out: { rc: ['bad', 'Nobody is on call. Each transaction changed a different row, so nothing conflicted.'], rr: ['bad', 'Still nobody on call: snapshot isolation allows write skew because the two writes touch different rows.'], ser: ['warn', 'Postgres detects the dangerous pattern and aborts T2 with a serialization failure. Retrying T2 sees 1 on call and refuses.'] } }
    };
    let sc = 'nonrep', lvl = 'rc', i = -1;
    const ui = K.shell(root, K.seg('s', Object.keys(SC).map(k => [k, SC[k].name]), sc) + K.seg('l', LEVELS, lvl) + K.btn('Step', 'step', true) + K.btn('Reset', 'reset'));

    function draw() {
      const s = SC[sc];
      ui.stage.innerHTML = '<div class="codebox">' + s.steps.map((st, n) => '<div class="cl' + (n === i ? ' on' : n < i ? ' past' : '') + '" style="white-space:normal">' + K.esc(st) + '</div>').join('') + '</div>' +
        (i >= s.steps.length - 1 ? '<p class="verdict ' + s.out[lvl][0] + '">' + LEVELS.find(x => x[0] === lvl)[1] + ': ' + s.out[lvl][1] + '</p>' : '<p class="muted" style="margin-top:8px">Step through to the end to see the result at ' + LEVELS.find(x => x[0] === lvl)[1] + '.</p>');
    }

    ui.onAct(function (act) {
      if (act.indexOf('s:') === 0) { sc = act.slice(2); K.setSeg(root, 's', sc); i = -1; ui.clearLog(); }
      if (act.indexOf('l:') === 0) { lvl = act.slice(2); K.setSeg(root, 'l', lvl); i = -1; ui.clearLog(); }
      if (act === 'step' && i < SC[sc].steps.length - 1) {
        i += 1;
        ui.log(SC[sc].steps[i]);
        if (i === SC[sc].steps.length - 1) ui.log(SC[sc].out[lvl][1], SC[sc].out[lvl][0]);
      }
      if (act === 'reset') { i = -1; ui.clearLog(); }
      draw();
    });
    draw();
  }
});

/* ---------- Kafka partitions and consumer groups ---------- */
LAB('kafka', {
  group: 'be',
  title: 'Kafka: partitions, keys and consumer groups',
  short: 'Change partitions and consumers, send keyed events, and watch ordering, idle consumers and lag.',
  lessons: ['be-kafka', 'be-events', 'be-queues'],
  k: 'A topic is a set of conveyor belts (partitions). Parcels with the same label always go on the same belt, so they stay in order. Each worker in a team watches one or more belts, but a belt is never shared by two workers of the same team.',
  try: [
    'With 3 partitions and 2 consumers, one consumer gets two belts.',
    'Raise consumers to 5: two of them have nothing to do. Partitions cap parallelism.',
    'Send events for order A several times: they all land in the same partition, in order.',
    'Make consumers slow and press "Burst 30": lag grows. Add consumers (up to the partition count) to catch up.',
    'Kill a consumer: its partitions are rebalanced to the others.'
  ],
  say: 'Events are keyed by entity id so each entity\'s events land in one partition and stay ordered; a consumer group assigns each partition to exactly one consumer, so partition count caps parallelism, and I watch consumer lag to know when to scale.',
  mount: function (root) {
    let P = 3, C = 2, slow = false, sim, timer = null;
    const KEYS = ['A', 'B', 'C', 'D', 'E', 'F'];
    const ui = K.shell(root, K.slider('Partitions', 'p', 1, 6, P) + K.slider('Consumers in group', 'c', 1, 6, C) + K.btn('Play', 'play', true) + K.btn('Send 1 event', 'one') + K.btn('Burst 30', 'burst') + K.btn('Kill a consumer', 'kill') + K.check('Slow consumers', 'slow', slow) + K.btn('Reset', 'reset'));

    function reset() { sim = { parts: Array.from({ length: 6 }, () => []), offsets: new Array(6).fill(0), alive: new Array(6).fill(true), seq: {}, done: 0, t: 0 }; }
    function partOf(key) { return K.hash('order-' + key) % P; }
    function assignment() {
      const live = [];
      for (let c = 0; c < C; c++) if (sim.alive[c]) live.push(c);
      const map = {};
      live.forEach(c => { map[c] = []; });
      for (let p = 0; p < P; p++) if (live.length) map[live[p % live.length]].push(p);
      return map;
    }
    function produce(n) {
      for (let k = 0; k < n; k++) {
        const key = KEYS[Math.floor(Math.random() * KEYS.length)];
        sim.seq[key] = (sim.seq[key] || 0) + 1;
        sim.parts[partOf(key)].push(key + sim.seq[key]);
      }
    }
    function tick() {
      sim.t += 1;
      const map = assignment();
      Object.keys(map).forEach(c => {
        const capacity = slow ? (sim.t % 3 === 0 ? 1 : 0) : 2;
        let left = capacity;
        map[c].forEach(p => {
          while (left > 0 && sim.offsets[p] < sim.parts[p].length) { sim.offsets[p] += 1; sim.done += 1; left -= 1; }
        });
      });
      if (sim.t % 4 === 0) produce(1);
      draw();
    }
    function draw() {
      const map = assignment();
      const owner = {};
      Object.keys(map).forEach(c => map[c].forEach(p => { owner[p] = +c; }));
      let lag = 0;
      for (let p = 0; p < P; p++) lag += sim.parts[p].length - sim.offsets[p];
      const parts = Array.from({ length: P }, (_, p) => '<div class="col"><h5>Partition ' + p + ' → ' + (owner[p] !== undefined ? 'consumer ' + (owner[p] + 1) : 'nobody') + '</h5>' +
        (sim.parts[p].length ? sim.parts[p].slice(-14).map((m, idx, arr) => { const abs = sim.parts[p].length - arr.length + idx; return '<span class="tok' + (abs < sim.offsets[p] ? ' dim' : ' ok') + '">' + m + '</span>'; }).join('') : '<span class="muted">empty</span>') +
        '<div class="muted">offset ' + sim.offsets[p] + ' / ' + sim.parts[p].length + '</div></div>').join('');
      const consumers = Array.from({ length: C }, (_, c) => '<div class="nd' + (sim.alive[c] ? (map[c] && map[c].length ? ' on' : '') : ' down') + '"><b>Consumer ' + (c + 1) + '</b><div>' + (!sim.alive[c] ? 'dead' : map[c] && map[c].length ? 'reads P' + map[c].join(', P') : 'idle: no partition left') + '</div></div>').join('');
      ui.stage.innerHTML = '<div class="stats">' + K.stat('consumer lag (unread)', lag, lag > 20 ? 'bad' : lag ? 'warn' : 'good') + K.stat('processed', sim.done) + '</div>' +
        '<div class="cols" style="margin-top:12px">' + parts + '</div><span class="lbl" style="margin-top:12px">Consumer group "billing"</span><div class="nodes">' + consumers + '</div>' +
        '<p class="muted" style="margin-top:8px">Event names are key + sequence: A3 is the third event for order A. Faded = already read.</p>';
    }
    function setPlay(on) {
      if (on && !timer) { timer = K.every(tick, 400); root.querySelector('[data-act=play]').textContent = 'Pause'; }
      if (!on && timer) { K.stop(timer); timer = null; root.querySelector('[data-act=play]').textContent = 'Play'; }
    }
    ui.onAct(function (act) {
      if (act === 'play') setPlay(!timer);
      if (act === 'one') { produce(1); ui.log('Sent one event. Its key decides the partition: hash(key) mod ' + P + '.'); }
      if (act === 'burst') { produce(30); ui.log('Burst of 30 events.', 'warn'); if (!timer) setPlay(true); }
      if (act === 'kill') {
        const c = sim.alive.findIndex((a, idx) => a && idx < C);
        if (c >= 0 && sim.alive.filter((a, idx) => a && idx < C).length > 1) { sim.alive[c] = false; ui.log('Consumer ' + (c + 1) + ' died. The group rebalances: its partitions move to the survivors (reading pauses briefly during a rebalance).', 'warn'); }
        else ui.log('Keep at least one consumer alive.');
      }
      if (act === 'reset') { reset(); ui.clearLog(); }
      draw();
    });
    ui.onInput(function (k, el) {
      if (k === 'slow') { slow = el.checked; return; }
      const v = +el.value;
      if (k === 'p') { P = v; reset(); ui.log('Changing partition count changes which partition a key maps to. In real Kafka you can add partitions, but existing keys may move, breaking per-key order across the change.', 'warn'); }
      if (k === 'c') { C = v; ui.log(C > P ? C + ' consumers but only ' + P + ' partitions: ' + (C - P) + ' consumer(s) will sit idle.' : 'Rebalanced across ' + C + ' consumers.', C > P ? 'warn' : ''); }
      K.setOut(root, k, v);
      draw();
    });
    reset();
    produce(6);
    draw();
  }
});

/* ---------- Event sourcing ---------- */
LAB('eventsource', {
  group: 'be',
  title: 'Event sourcing: rebuild state by replaying events',
  short: 'Store what happened, not just the result. Slide back in time and take snapshots.',
  lessons: ['be-events', 'sd-ledger'],
  k: 'Your bank passbook. The bank doesn\'t just remember "balance ₹420"; it keeps every line (deposit, withdrawal) and the balance is what you get when you add them up. You can work out the balance on any past date.',
  try: [
    'Add a few deposits and withdrawals. The balance is computed by replaying every event.',
    'Drag the time slider back: you see the account as it was after event 2.',
    'Try to withdraw more than the balance: the command is rejected and no event is stored.',
    'Press "Take snapshot": replay now starts from the snapshot instead of event 1.',
    'Notice you never edit or delete an event. Mistakes are fixed with a new correcting event.'
  ],
  say: 'With event sourcing the source of truth is an append-only list of domain events; current state is a fold over them, which gives a full audit trail and time travel. Commands are validated against current state before an event is appended, snapshots bound replay time, and read models are projections built from the events.',
  mount: function (root) {
    let events, cursor, snapshot;
    const ui = K.shell(root, K.btn('Deposit ₹100', 'd:100', true) + K.btn('Deposit ₹50', 'd:50') + K.btn('Withdraw ₹70', 'w:70') + K.btn('Withdraw ₹500', 'w:500') + K.btn('Take snapshot', 'snap') + K.btn('Reset', 'reset') +
      '<label class="sl">Time travel <input type="range" data-in="t" min="0" max="0" value="0"><output data-out="t">now</output></label>');

    function reset() { events = [{ type: 'AccountOpened', amount: 0 }]; cursor = null; snapshot = null; }
    function fold(upto) {
      let balance = 0, replayed = 0, start = 0;
      if (snapshot && snapshot.at <= upto) { balance = snapshot.balance; start = snapshot.at; }
      for (let k = start; k < upto; k++) {
        const e = events[k];
        replayed += 1;
        if (e.type === 'Deposited') balance += e.amount;
        if (e.type === 'Withdrawn') balance -= e.amount;
      }
      return { balance: balance, replayed: replayed };
    }
    function draw() {
      const upto = cursor === null ? events.length : cursor;
      const st = fold(upto);
      const slider = root.querySelector('[data-in=t]');
      slider.max = events.length;
      slider.value = upto;
      K.setOut(root, 't', cursor === null ? 'now' : 'after ' + upto);
      ui.stage.innerHTML = '<div class="split"><div><span class="lbl">Event store (append-only)</span><ol class="evlist">' + events.map((e, n) => '<li class="' + (n < upto ? '' : 'future') + (snapshot && n === snapshot.at - 1 ? ' snap' : '') + '">' + (n + 1) + '. ' + e.type + (e.amount ? ' ₹' + e.amount : '') + '</li>').join('') + '</ol></div>' +
        '<div><div class="stats">' + K.stat('balance ' + (cursor === null ? 'now' : 'at that time'), '₹' + st.balance) + K.stat('events replayed to compute it', st.replayed, st.replayed > 8 ? 'warn' : 'good') + '</div>' +
        (snapshot ? '<p class="muted" style="margin-top:8px">Snapshot after event ' + snapshot.at + ': balance ₹' + snapshot.balance + '. Replay starts there.</p>' : '<p class="muted" style="margin-top:8px">No snapshot yet: every read replays from event 1.</p>') + '</div></div>';
    }
    ui.onAct(function (act) {
      cursor = null;
      const amt = +act.split(':')[1];
      if (act.indexOf('d:') === 0) { events.push({ type: 'Deposited', amount: amt }); ui.log('Command "deposit ₹' + amt + '" accepted → event Deposited appended.'); }
      if (act.indexOf('w:') === 0) {
        const bal = fold(events.length).balance;
        if (bal < amt) ui.log('Command "withdraw ₹' + amt + '" rejected: balance is ₹' + bal + '. No event stored.', 'good');
        else { events.push({ type: 'Withdrawn', amount: amt }); ui.log('Command accepted → event Withdrawn ₹' + amt + ' appended.'); }
      }
      if (act === 'snap') { snapshot = { at: events.length, balance: fold(events.length).balance }; ui.log('Snapshot saved: state after event ' + snapshot.at + '. Old events are kept for audit, but reads start from the snapshot.', 'good'); }
      if (act === 'reset') { reset(); ui.clearLog(); }
      draw();
    });
    ui.onInput(function (k, el) { if (k === 't') { const v = +el.value; cursor = v >= events.length ? null : v; draw(); } });
    reset();
    events.push({ type: 'Deposited', amount: 500 }, { type: 'Withdrawn', amount: 120 });
    draw();
  }
});

/* ---------- Backpressure ---------- */
LAB('backpressure', {
  group: 'js',
  title: 'Streams and backpressure',
  short: 'A fast producer and a slow consumer. Ignore backpressure and memory explodes.',
  lessons: ['node-streams', 'node-scaling'],
  k: 'Filling a bucket from a tap while the bucket drains through a small hole. If the tap is faster than the hole, you must turn the tap down when the bucket is nearly full, or it overflows.',
  try: [
    'Press Play with backpressure off: the buffer (memory) keeps growing.',
    'Turn backpressure on: the producer pauses when the buffer hits the high-water mark, and memory stays flat.',
    'Speed up the consumer: the producer pauses less often.',
    'This is what stream.pipe() and pipeline() do for you: write() returns false when the buffer is full, and you wait for "drain".'
  ],
  say: 'Backpressure means a slow consumer signals a fast producer to pause: write() returns false when the internal buffer passes highWaterMark and you resume on drain. pipeline() handles it automatically; ignoring it makes memory grow until the process crashes.',
  mount: function (root) {
    let bp = false, prodRate = 10, consRate = 4, sim, timer = null;
    const HWM = 16;
    const ui = K.shell(root, K.btn('Play', 'play', true) + K.check('Respect backpressure', 'bp', bp) + K.slider('Producer chunks/tick', 'pr', 1, 20, prodRate) + K.slider('Consumer chunks/tick', 'cr', 1, 20, consRate) + K.btn('Reset', 'reset'));
    function reset() { sim = { buffer: 0, written: 0, consumed: 0, paused: false, peak: 0, ticks: 0, pausedTicks: 0 }; }
    function tick() {
      sim.ticks += 1;
      if (bp && sim.buffer >= HWM) { if (!sim.paused) ui.log('write() returned false: buffer passed the high-water mark (' + HWM + '). Producer pauses until "drain".', 'good'); sim.paused = true; }
      if (sim.paused && sim.buffer < consRate) { sim.paused = false; ui.log('"drain" event: the buffer has fully emptied, producer resumes.'); }
      if (!sim.paused) { sim.buffer += prodRate; sim.written += prodRate; } else sim.pausedTicks += 1;
      const take = Math.min(consRate, sim.buffer);
      sim.buffer -= take;
      sim.consumed += take;
      sim.peak = Math.max(sim.peak, sim.buffer);
      if (!bp && sim.buffer > 300 && sim.buffer - prodRate + consRate <= 300) ui.log('Buffer passed 300 chunks and is still growing. In a real process this ends in "JavaScript heap out of memory".', 'bad');
      draw();
    }
    function draw() {
      const mem = sim.buffer * 64;
      ui.stage.innerHTML = '<div class="stats">' + K.stat('chunks waiting in memory', sim.buffer, sim.buffer > 100 ? 'bad' : 'good') + K.stat('approx memory', mem >= 1024 ? (mem / 1024).toFixed(1) + ' MB' : mem + ' KB', sim.buffer > 100 ? 'bad' : '') + K.stat('producer state', sim.paused ? 'paused' : 'writing', sim.paused ? 'warn' : '') + K.stat('consumed', sim.consumed) + '</div>' +
        '<span class="lbl" style="margin-top:12px">Buffer (each square is a 64 KB chunk; the line is the high-water mark)</span><div class="slots">' + Array.from({ length: Math.min(sim.buffer, 200) }, (_, n) => '<span class="slot ' + (n < HWM ? 'busy' : 'leak') + '"></span>').join('') + (sim.buffer > 200 ? ' +' + (sim.buffer - 200) : '') + '</div>';
    }
    function setPlay(on) {
      if (on && !timer) { timer = K.every(tick, 250); root.querySelector('[data-act=play]').textContent = 'Pause'; }
      if (!on && timer) { K.stop(timer); timer = null; root.querySelector('[data-act=play]').textContent = 'Play'; }
    }
    ui.onAct(function (act) {
      if (act === 'play') { if (!timer) ui.log(bp ? 'Writing with backpressure: the producer stops when write() returns false and waits for "drain".' : 'Writing without backpressure: the producer ignores write() returning false.'); setPlay(!timer); }
      if (act === 'reset') { reset(); ui.clearLog(); draw(); }
    });
    ui.onInput(function (k, el) {
      if (k === 'bp') { bp = el.checked; sim.paused = false; return; }
      const v = +el.value;
      if (k === 'pr') prodRate = v;
      if (k === 'cr') consRate = v;
      K.setOut(root, k, v);
    });
    reset();
    draw();
  }
});

/* ---------- CDN ---------- */
LAB('cdn', {
  group: 'sd',
  title: 'CDN: serving files from nearby',
  short: 'Pick where the user is, turn the CDN on, and compare first and repeat request latency.',
  lessons: ['sd-caching', 'sd-video', 'base-net'],
  k: 'A bakery with one oven in Mumbai ships cakes everywhere: customers far away wait days. Put small shops (edges) in each city that keep popular cakes on the shelf; only a cake they don\'t have is fetched from Mumbai.',
  try: [
    'User in Frankfurt, CDN off: every request crosses to the origin in Mumbai.',
    'Turn the CDN on: the first request is a miss (edge fetches from origin), the next ones are fast hits.',
    'Press "Publish new version": the edge copy is invalidated, so the next request is a miss again.',
    'Try São Paulo: the further the user, the bigger the win.'
  ],
  say: 'A CDN caches static and cacheable content at edge locations near users, so repeat requests skip the long round trip to the origin; I version asset URLs (content hashes) so I can cache them for a long time, and invalidate or use short TTLs for content that changes.',
  mount: function (root) {
    const ONE_WAY_MS = { mumbai: 5, singapore: 30, frankfurt: 60, saopaulo: 150 };   // one way to the Mumbai origin
    const NAMES = { mumbai: 'Mumbai', singapore: 'Singapore', frankfurt: 'Frankfurt', saopaulo: 'São Paulo' };
    let city = 'frankfurt', cdn = false, edge, reqs;
    const ui = K.shell(root, K.seg('c', Object.keys(NAMES).map(k => [k, 'User in ' + NAMES[k]]), city) + K.check('CDN on', 'cdn', cdn) + K.btn('Request image', 'req', true) + K.btn('Publish new version', 'pub') + K.btn('Reset', 'reset'));
    function reset() { edge = {}; reqs = []; }
    function request() {
      let ms, kind;
      if (!cdn) { ms = ONE_WAY_MS[city] * 2 + 20; kind = 'origin'; }
      else if (edge[city]) { ms = 15; kind = 'hit'; }
      else { ms = 15 + ONE_WAY_MS[city] * 2 + 20; kind = 'miss'; edge[city] = true; }
      reqs.push({ ms: ms, kind: kind, city: city });
      ui.log({ origin: 'No CDN: request goes to the origin in Mumbai and back: ' + ms + ' ms.', hit: 'CDN hit: served from the ' + NAMES[city] + ' edge: ' + ms + ' ms.', miss: 'CDN miss: the ' + NAMES[city] + ' edge fetches from the origin once (' + ms + ' ms) and keeps a copy.' }[kind], kind === 'hit' ? 'good' : kind === 'miss' ? 'warn' : '');
    }
    function draw() {
      const last = reqs.slice(-12);
      const hits = reqs.filter(r => r.kind === 'hit').length;
      const avg = reqs.length ? Math.round(reqs.reduce((a, r) => a + r.ms, 0) / reqs.length) : 0;
      ui.stage.innerHTML = '<div class="stats">' + K.stat('requests', reqs.length) + K.stat('edge hit ratio', reqs.length ? Math.round(hits / reqs.length * 100) + '%' : '—', 'good') + K.stat('average latency', avg + ' ms', avg > 200 ? 'bad' : 'good') + '</div>' +
        '<div class="flow" style="margin-top:12px"><div class="nd on"><b>User</b><div>' + NAMES[city] + '</div></div><span class="arrow">→</span><div class="nd' + (cdn ? (edge[city] ? ' on' : '') : ' down') + '"><b>Edge ' + NAMES[city] + '</b><div>' + (cdn ? (edge[city] ? 'has a copy' : 'empty') : 'CDN off') + '</div></div><span class="arrow">→</span><div class="nd"><b>Origin</b><div>Mumbai</div></div></div>' +
        '<span class="lbl" style="margin-top:12px">Last requests (ms)</span><div class="tl">' + last.map(r => '<div class="tl-row"><span class="tl-lab">' + r.kind + '</span><span class="tl-track"><i class="' + (r.kind === 'hit' ? 'ok' : 'bad') + '" style="left:0;width:' + Math.min(100, r.ms / 7) + '%"></i></span><span class="tl-val">' + r.ms + '</span></div>').join('') + '</div>';
    }
    ui.onAct(function (act) {
      if (act.indexOf('c:') === 0) { city = act.slice(2); K.setSeg(root, 'c', city); }
      if (act === 'req') request();
      if (act === 'pub') { edge = {}; ui.log('New version published: edge copies invalidated (or, better, the file gets a new hashed URL).', 'warn'); }
      if (act === 'reset') { reset(); ui.clearLog(); }
      draw();
    });
    ui.onInput(function (k, el) { if (k === 'cdn') { cdn = el.checked; draw(); } });
    reset();
    draw();
  }
});

/* ---------- URL journey ---------- */
LAB('url-journey', {
  group: 'base',
  title: 'What happens when you open a URL',
  short: 'Step through DNS, TCP, TLS, the load balancer, the app and the database, adding up the milliseconds.',
  lessons: ['base-web', 'base-net', 'be-http'],
  k: 'Sending a letter: find the address, travel there, knock, check it\'s really the right house, hand over the letter, wait while they find the answer, carry it back.',
  try: [
    'Step through a "cold" first visit and read each step.',
    'Tick "DNS already cached" and "Connection reused": several steps vanish. That is why the second click on a site feels faster.',
    'Tick "Static file from CDN": the request never reaches your servers.',
    'Notice where the time goes: mostly round trips, not your code.'
  ],
  say: 'A cold request pays for DNS, a TCP handshake and a TLS handshake before any HTTP, then the load balancer, app logic and database; caching DNS, reusing connections and serving static files from a CDN remove most of that, which is why round trips dominate user-visible latency.',
  mount: function (root) {
    let dnsCached = false, reuse = false, cdn = false, i = -1;
    const ui = K.shell(root, K.check('DNS already cached', 'dns', dnsCached) + K.check('Connection reused (keep-alive)', 'reuse', reuse) + K.check('Static file from CDN', 'cdn', cdn) + K.btn('Back', 'back') + K.btn('Step', 'step', true) + K.btn('Reset', 'reset'));
    function steps() {
      const s = [];
      if (!reuse) {
        s.push(dnsCached ? ['Browser DNS cache', 1, 'The browser already knows the IP from a recent visit.'] : ['DNS lookup', 40, 'Resolver asks root, .com and the site\'s name servers, then caches the IP for its TTL.']);
        s.push(['TCP handshake', 30, 'SYN, SYN-ACK, ACK: one round trip to open a reliable connection.']);
        s.push(['TLS handshake', 30, 'Server shows its certificate; both agree on encryption keys (one more round trip with TLS 1.3).']);
      } else s.push(['Reuse open connection', 0, 'An existing keep-alive connection is used: no handshakes.']);
      s.push(['Send HTTP request', 15, 'GET /products/42 with headers and cookies travels to the server (or the nearest CDN edge).']);
      if (cdn) { s.push(['CDN edge hit', 5, 'The edge has a cached copy and answers directly.']); s.push(['Response travels back', 15, 'Bytes return to the browser.']); return s; }
      s.push(['Load balancer', 2, 'Picks a healthy app server; may terminate TLS.']);
      s.push(['App server', 8, 'Checks the session, validates input, runs the business logic.']);
      s.push(['Cache, then database', 12, 'Redis miss, so a database query using an index.']);
      s.push(['Build response', 3, 'JSON with status 200 and cache headers.']);
      s.push(['Response travels back', 15, 'Bytes return over the same connection.']);
      s.push(['Browser renders', 30, 'Parses, fetches any CSS/JS/images, paints the page.']);
      return s;
    }
    function draw() {
      const s = steps();
      const total = s.reduce((a, x) => a + x[1], 0);
      let acc = 0;
      ui.stage.innerHTML = '<div class="stats">' + K.stat('total (rough)', total + ' ms', total > 150 ? 'warn' : 'good') + K.stat('step', (i + 1) + ' / ' + s.length) + '</div><div class="tl" style="margin-top:12px">' + s.map((x, n) => {
        const left = acc / total * 100;
        acc += x[1];
        return '<div class="tl-row" style="grid-template-columns:150px minmax(0,1fr) 52px"><span class="tl-lab" style="' + (n === i ? 'font-weight:700' : n > i ? 'opacity:.45' : '') + '">' + x[0] + '</span><span class="tl-track"><i class="' + (n <= i ? 'ok' : '') + '" style="left:' + left.toFixed(1) + '%;width:' + Math.max(0.8, x[1] / total * 100).toFixed(1) + '%;' + (n > i ? 'opacity:.25' : '') + '"></i></span><span class="tl-val">' + x[1] + ' ms</span></div>';
      }).join('') + '</div>';
    }
    ui.onAct(function (act) {
      const s = steps();
      if (act === 'step' && i < s.length - 1) { i += 1; ui.log('<b>' + s[i][0] + '</b>: ' + s[i][2]); }
      if (act === 'back' && i > -1) i -= 1;
      if (act === 'reset') { i = -1; ui.clearLog(); }
      draw();
    });
    ui.onInput(function (k, el) { if (k === 'dns') dnsCached = el.checked; if (k === 'reuse') reuse = el.checked; if (k === 'cdn') cdn = el.checked; i = -1; ui.clearLog(); draw(); });
    draw();
  }
});

/* ---------- Binary search ---------- */
LAB('bsearch', {
  group: 'code',
  title: 'Binary search, step by step',
  short: 'Watch low, middle and high close in on a target, and count steps against a linear scan.',
  lessons: ['code-search-sort'],
  k: 'Looking up a word in a dictionary: open in the middle, see if your word comes before or after, and throw away the other half. Repeat.',
  try: [
    'Search for 37 and step through. Each step throws away half of what\'s left.',
    'Search for a number that isn\'t there, like 40: the loop ends where it would be inserted.',
    'Compare the step counts: binary search needs about log₂(n) steps, a linear scan up to n.'
  ],
  say: 'Each comparison discards half the remaining range, so a sorted array of a million items needs about 20 steps; I use the half-open lower-bound template so "not found" returns the insertion point.',
  mount: function (root) {
    const nums = [2, 5, 8, 12, 16, 19, 23, 27, 31, 37, 42, 48, 53, 60, 66, 71];
    let target = 37, low, high, mid, steps, done;
    const ui = K.shell(root, '<label class="sl">Target <input type="number" data-in="target" value="37" style="width:5em"></label>' + K.btn('Step', 'step', true) + K.btn('Run to end', 'run') + K.btn('Reset', 'reset'));
    function reset() { low = 0; high = nums.length; mid = null; steps = 0; done = false; }
    function step() {
      if (done) return;
      if (low >= high) {
        done = true;
        const found = low < nums.length && nums[low] === target;
        ui.log(found ? 'Found ' + target + ' at index ' + low + ' in ' + steps + ' steps.' : target + ' is not in the array; it would be inserted at index ' + low + '. ' + steps + ' steps.', 'good');
        return;
      }
      mid = Math.floor((low + high) / 2);
      steps += 1;
      if (nums[mid] >= target) { ui.log('Middle index ' + mid + ' holds ' + nums[mid] + ' ≥ ' + target + ', so the answer is at ' + mid + ' or to the left: high = ' + mid + '.'); high = mid; }
      else { ui.log('Middle index ' + mid + ' holds ' + nums[mid] + ' < ' + target + ', so drop it and everything left of it: low = ' + (mid + 1) + '.'); low = mid + 1; }
    }
    function draw() {
      const linear = nums.findIndex(x => x >= target);
      ui.stage.innerHTML = '<div class="barr">' + nums.map((x, n) => '<span class="bcell' + (n >= low && n < high ? ' live' : '') + (n === mid ? ' mid' : '') + '"><b>' + x + '</b><small>' + n + (n === low ? ' L' : '') + (n === high - 1 && high > low ? ' H' : '') + '</small></span>').join('') + '</div>' +
        '<div class="stats" style="margin-top:12px">' + K.stat('binary search steps', steps) + K.stat('linear scan would need', (linear < 0 ? nums.length : linear + 1) + ' steps') + K.stat('range left', Math.max(0, high - low) + ' items') + '</div>';
    }
    ui.onAct(function (act) {
      if (act === 'step') step();
      if (act === 'run') { let guard = 0; while (!done && guard++ < 20) step(); }
      if (act === 'reset') { reset(); ui.clearLog(); }
      draw();
    });
    ui.onInput(function (k, el) { if (k === 'target') { target = +el.value; reset(); ui.clearLog(); draw(); } });
    reset();
    draw();
  }
});

/* ---------- BFS on a grid ---------- */
LAB('bfs', {
  group: 'code',
  title: 'BFS vs DFS on a grid',
  short: 'Draw walls, then watch breadth-first search spread in rings and find the shortest path.',
  lessons: ['code-trees-graphs'],
  k: 'Drop a stone in a pond: the ripple reaches everything 1 step away, then 2, then 3. The first ripple to touch the goal took the shortest route. DFS is a person running down one corridor as far as possible before turning back.',
  try: [
    'Tap cells to add or remove walls, then press Play with BFS.',
    'Look at the numbers: each cell shows its distance from the start.',
    'Switch to DFS on the same maze: it finds a path, but often a much longer one.',
    'Wall off the goal completely: both report "no path".'
  ],
  say: 'BFS explores level by level with a queue, so in an unweighted grid the first time it reaches the target is via a shortest path; DFS uses a stack, finds some path, but not necessarily the shortest. Both are O(rows × cols).',
  mount: function (root) {
    const R = 8, C = 10;
    let algo = 'bfs', walls, timer = null, st;
    const ui = K.shell(root, K.seg('a', [['bfs', 'BFS (queue)'], ['dfs', 'DFS (stack)']], algo) + K.btn('Play', 'play', true) + K.btn('Step', 'step') + K.btn('Clear search', 'clear') + K.btn('Random walls', 'rand'));
    const key = (r, c) => r + ',' + c;
    function defaultWalls() { walls = new Set(['1,2', '2,2', '3,2', '4,2', '5,2', '2,5', '3,5', '4,5', '5,5', '6,5', '1,7', '2,7', '3,7', '0,5']); }
    function clear() { st = { frontier: [[0, 0]], head: 0, seen: new Map([[key(0, 0), { d: 0, prev: null }]]), done: false, found: false, steps: 0 }; }
    function step() {
      if (st.done) return;
      let cur;
      if (algo === 'bfs') { if (st.head >= st.frontier.length) { st.done = true; ui.log('No path: the goal is walled off.', 'bad'); return; } cur = st.frontier[st.head++]; }
      else { if (!st.frontier.length) { st.done = true; ui.log('No path: the goal is walled off.', 'bad'); return; } cur = st.frontier.pop(); }
      st.steps += 1;
      const [r, c] = cur;
      if (r === R - 1 && c === C - 1) {
        st.done = true; st.found = true;
        ui.log((algo === 'bfs' ? 'BFS' : 'DFS') + ' reached the goal. Path length ' + st.seen.get(key(r, c)).d + ' after visiting ' + st.steps + ' cells.' + (algo === 'bfs' ? ' This is the shortest possible.' : ' Not guaranteed shortest; compare with BFS.'), algo === 'bfs' ? 'good' : 'warn');
        return;
      }
      [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(([dr, dc]) => {
        const nr = r + dr, nc = c + dc, k2 = key(nr, nc);
        if (nr < 0 || nc < 0 || nr >= R || nc >= C || walls.has(k2) || st.seen.has(k2)) return;
        st.seen.set(k2, { d: st.seen.get(key(r, c)).d + 1, prev: key(r, c) });
        st.frontier.push([nr, nc]);
      });
    }
    function draw() {
      const path = new Set();
      if (st.found) { let k2 = key(R - 1, C - 1); while (k2) { path.add(k2); k2 = st.seen.get(k2).prev; } }
      let html = '<div class="grid" style="grid-template-columns:repeat(' + C + ',1fr)">';
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        const k2 = key(r, c), info = st.seen.get(k2);
        const cls = walls.has(k2) ? 'wall' : path.has(k2) ? 'path' : info ? 'seen' : '';
        html += '<button type="button" class="gcell ' + cls + '" data-act="w:' + k2 + '" aria-label="cell ' + k2 + '">' + (r === 0 && c === 0 ? 'S' : r === R - 1 && c === C - 1 ? 'G' : info && !walls.has(k2) ? info.d : '') + '</button>';
      }
      html += '</div>';
      ui.stage.innerHTML = html + '<p class="muted" style="margin-top:8px">S = start, G = goal. Numbers = distance found. Tap a cell to toggle a wall.</p>';
    }
    function setPlay(on) {
      if (on && !timer) { timer = K.every(() => { step(); draw(); if (st.done) setPlay(false); }, 120); root.querySelector('[data-act=play]').textContent = 'Pause'; }
      if (!on && timer) { K.stop(timer); timer = null; root.querySelector('[data-act=play]').textContent = 'Play'; }
    }
    ui.onAct(function (act) {
      if (act.indexOf('a:') === 0) { algo = act.slice(2); K.setSeg(root, 'a', algo); setPlay(false); clear(); ui.clearLog(); }
      if (act === 'play') { if (st.done) clear(); if (!timer) ui.log((algo === 'bfs' ? 'BFS: take cells from the front of the queue, ring by ring.' : 'DFS: take cells from the top of the stack, one corridor at a time. (This DFS marks cells when pushed, which still finds a path; textbook DFS marks when popped.)')); setPlay(!timer); }
      if (act === 'step') step();
      if (act === 'clear') { setPlay(false); clear(); ui.clearLog(); }
      if (act === 'rand') { setPlay(false); walls = new Set(); for (let n = 0; n < 24; n++) { const r = Math.floor(Math.random() * R), c = Math.floor(Math.random() * C); if (!(r === 0 && c === 0) && !(r === R - 1 && c === C - 1)) walls.add(key(r, c)); } clear(); ui.clearLog(); }
      if (act.indexOf('w:') === 0) { const k2 = act.slice(2); if (k2 !== '0,0' && k2 !== key(R - 1, C - 1)) { if (walls.has(k2)) walls.delete(k2); else walls.add(k2); } setPlay(false); clear(); }
      draw();
    });
    defaultWalls();
    clear();
    draw();
  }
});
