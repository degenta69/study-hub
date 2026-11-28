/* Labs: reliable backends */

/* ---------- Idempotency and retries ---------- */
LAB('idem', {
  group: 'be',
  title: 'Idempotency keys: retries without double charges',
  short: 'Lose the response, retry, double-tap. See when the customer pays twice.',
  lessons: ['be-idem', 'be-failures', 'sd-payments'],
  k: 'You post a letter asking the bank to pay ₹500. No reply comes, so you post another. Without a reference number, the bank pays twice. With "reference #42" on both letters, the bank sees the second is the same request and just sends the first answer again.',
  try: [
    'Turn on "Response gets lost" and keep the key off. Tap Pay: the client retries and the customer is charged twice.',
    'Turn the key on and tap Pay again: the retry gets the saved result, one charge only.',
    'Try "Double tap" with the key off: two charges even without network trouble.',
    'With the key on, double tap: the second request arrives while the first is still running and gets "409: still processing" instead of a second charge.'
  ],
  say: 'A timeout means "unknown", not "failed", so clients retry, and retries must be safe. The client sends an Idempotency-Key per payment intent; the server stores key, request hash and status with a unique constraint, returns the saved response for a repeat, rejects a different body with the same key, and answers 409 while the first attempt is still in progress. The same key is passed to the payment provider.',
  mount: function (root) {
    let lose = true, retry = true, useKey = false;
    let charges, keys, intent, customer;
    const ui = K.shell(root, K.btn('Tap Pay ₹500', 'pay', true) + K.btn('Double tap', 'double') + K.btn('Reset', 'reset') +
      K.check('Response gets lost on the way back', 'lose', lose) + K.check('Client retries on timeout', 'retry', retry) + K.check('Send an Idempotency-Key', 'key', useKey));

    function reset() { charges = []; keys = {}; intent = 0; customer = 0; }

    // One HTTP attempt. "phase" lets a double tap arrive while the first is still running.
    function attempt(key, label, inFlight) {
      if (useKey) {
        const saved = keys[key];
        if (saved && saved.status === 'processing') { ui.log(label + ' arrives with key ' + key + ' while the first is still processing → 409 "still processing". No new charge.', 'good'); return 'busy'; }
        if (saved && saved.status === 'done') { ui.log(label + ' arrives with key ' + key + ': already done → server returns the saved response (charge ' + saved.charge + '). No new charge.', 'good'); return 'replayed'; }
        keys[key] = { status: 'processing' };
      }
      const id = 'ch_' + (charges.length + 1);
      charges.push({ id: id, key: useKey ? key : '—' });
      customer += 500;
      if (useKey && !inFlight) keys[key] = { status: 'done', charge: id };
      ui.log(label + (useKey ? ' with key ' + key : ' (no key)') + ' → server charges the card: ' + id + '.', charges.length > intent ? 'bad' : '');
      return id;
    }

    function finishKey(key) {
      if (useKey && keys[key] && keys[key].status === 'processing') keys[key] = { status: 'done', charge: charges[charges.length - 1].id };
    }

    function pay() {
      intent += 1;
      const key = 'pay-' + intent;
      attempt(key, 'Request 1');
      if (lose) {
        ui.log('The charge worked but the response was lost. The client sees a timeout: it does not know if it paid.', 'warn');
        if (retry) attempt(key, 'Retry');
        else ui.log('No retry: the customer sees "something went wrong" though they paid. Support ticket incoming.', 'warn');
      }
    }

    function double() {
      intent += 1;
      const key = 'pay-' + intent;
      ui.log('The user taps twice quickly. The app sends the same intent twice, 50 ms apart.');
      attempt(key, 'Tap 1', true);
      attempt(key, 'Tap 2', true);
      finishKey(key);
    }

    function draw() {
      const extra = charges.length - intent;
      ui.stage.innerHTML = '<div class="stats">' + K.stat('payments the customer meant', intent) + K.stat('charges made', charges.length, extra > 0 ? 'bad' : 'good') + K.stat('customer was charged', '₹' + customer, extra > 0 ? 'bad' : '') + '</div>' +
        '<div class="cols" style="margin-top:12px"><div class="col"><h5>Provider charges</h5>' + (charges.length ? charges.map(c => '<span class="tok">' + c.id + (c.key !== '—' ? ' · ' + c.key : '') + '</span>').join('') : '<span class="muted">none</span>') + '</div>' +
        '<div class="col"><h5>idempotency_keys table</h5>' + (Object.keys(keys).length ? Object.keys(keys).map(k => '<span class="tok ok">' + k + ' → ' + keys[k].status + (keys[k].charge ? ' (' + keys[k].charge + ')' : '') + '</span>').join('') : '<span class="muted">' + (useKey ? 'empty' : 'not used') + '</span>') + '</div></div>' +
        (extra > 0 ? '<p class="verdict bad">The customer was charged ' + extra + ' extra time' + (extra > 1 ? 's' : '') + '.</p>' : intent ? '<p class="verdict good">Every payment intent became exactly one charge.</p>' : '');
    }

    ui.onAct(function (act) {
      if (act === 'pay') pay();
      if (act === 'double') double();
      if (act === 'reset') { reset(); ui.clearLog(); }
      draw();
    });
    ui.onInput(function (k, el) {
      if (k === 'lose') lose = el.checked;
      if (k === 'retry') retry = el.checked;
      if (k === 'key') useKey = el.checked;
    });
    reset();
    draw();
  }
});

/* ---------- Message queue ---------- */
LAB('queue', {
  group: 'be',
  title: 'Message queue: crashes, redelivery and dead letters',
  short: 'Run workers, crash one mid-job, make one slow, add a poison message.',
  lessons: ['be-queues', 'be-events', 'be-idem'],
  k: 'A pizza shop with an order rail. A cook takes a ticket and hides it while cooking. If the cook faints, the ticket reappears after a while and another cook makes it. If a cook is very slow, the ticket can reappear and get cooked twice. A ticket that fails three times goes to the manager\'s tray (dead letter queue).',
  try: [
    'Press Play, then "Add 10". Three workers share the work.',
    'Crash worker 1 while it holds a message. After the visibility timeout (3 s) the message comes back and someone else finishes it. Nothing is lost.',
    'Make worker 2 slow (5 s, longer than the 3 s timeout). Its message reappears and is processed twice: watch "duplicate side effects".',
    'Tick "Idempotent consumer" and repeat: the second copy is detected and skipped.',
    'Add a poison message: it fails three times and lands in the dead letter queue instead of blocking everything.'
  ],
  say: 'Queues like SQS give at-least-once delivery: a message is hidden while a worker holds it and comes back if not deleted before the visibility timeout. So consumers must be idempotent (dedupe by message or business id), the timeout must exceed processing time or be extended with a heartbeat, retries need backoff, and messages that keep failing go to a dead letter queue with an alert.',
  mount: function (root) {
    const VT = 3000;
    let sim, timer = null, idem = false;
    const ui = K.shell(root, K.btn('Play', 'play', true) + K.btn('Add 1', 'add1') + K.btn('Add 10', 'add10') + K.btn('Add poison message', 'poison') +
      K.btn('Crash / restart worker 1', 'crash') + K.btn('Worker 2 slow on/off', 'slow') + K.check('Idempotent consumer', 'idem', idem) + K.btn('Reset', 'reset'));

    function reset() {
      sim = { t: 0, next: 1, q: [], dlq: [], done: new Set(), effects: 0, dupes: 0, skipped: 0,
        workers: [1, 2, 3].map(n => ({ n: n, alive: true, slow: false, job: null })) };
    }

    function add(poison) {
      sim.q.push({ id: sim.next++, visibleAt: 0, attempts: 0, poison: !!poison });
    }

    function tick() {
      const dt = 100;
      sim.t += dt;
      sim.workers.forEach(w => {
        if (!w.alive) return;
        if (w.job && sim.t >= w.job.doneAt) {
          const m = w.job.msg;
          if (m.poison) {
            m.attempts += 1;
            if (m.attempts >= 3) {
              sim.q = sim.q.filter(x => x !== m);
              sim.dlq.push(m);
              ui.log('Message ' + m.id + ' failed 3 times and moved to the dead letter queue. Someone gets alerted to look at it.', 'warn');
            } else {
              m.visibleAt = sim.t + 500 * m.attempts;
              ui.log('Worker ' + w.n + ' failed message ' + m.id + ' (attempt ' + m.attempts + '). It returns to the queue after a backoff.', 'warn');
            }
          } else {
            if (sim.done.has(m.id)) {
              if (idem) { sim.skipped += 1; ui.log('Worker ' + w.n + ' got message ' + m.id + ' again, saw it in the processed table, and skipped it.', 'good'); }
              else { sim.dupes += 1; sim.effects += 1; ui.log('Worker ' + w.n + ' processed message ' + m.id + ' a second time: the customer gets a second email (or a second charge!).', 'bad'); }
            } else {
              sim.done.add(m.id);
              sim.effects += 1;
            }
            sim.q = sim.q.filter(x => x !== m);
          }
          w.job = null;
        }
        if (!w.job) {
          const m = sim.q.find(x => x.visibleAt <= sim.t);
          if (m) {
            m.visibleAt = sim.t + VT;
            w.job = { msg: m, start: sim.t, doneAt: sim.t + (w.slow ? 5000 : 1200) };
            if (m.attempts > 0 || m.seen) ui.log('Message ' + m.id + ' is visible again and worker ' + w.n + ' picks it up.', 'warn');
            m.seen = true;
          }
        }
      });
      draw();
    }

    function draw() {
      const visible = sim.q.filter(m => m.visibleAt <= sim.t);
      const hidden = sim.q.filter(m => m.visibleAt > sim.t);
      const tok = m => '<span class="tok' + (m.poison ? ' hot' : '') + '">#' + m.id + (m.poison ? ' ☠' : '') + '</span>';
      ui.stage.innerHTML = '<div class="stats">' + K.stat('unique messages done', sim.done.size, 'good') + K.stat('duplicate side effects', sim.dupes, sim.dupes ? 'bad' : '') + K.stat('duplicates skipped', sim.skipped, sim.skipped ? 'good' : '') + K.stat('dead letters', sim.dlq.length, sim.dlq.length ? 'warn' : '') + '</div>' +
        '<div class="cols" style="margin-top:12px"><div class="col"><h5>Queue: visible</h5>' + (visible.length ? visible.map(tok).join('') : '<span class="muted">empty</span>') + '</div>' +
        '<div class="col"><h5>In flight (hidden for 3 s)</h5>' + (hidden.length ? hidden.map(m => '<span class="tok dim">#' + m.id + ' · ' + ((m.visibleAt - sim.t) / 1000).toFixed(1) + 's</span>').join('') : '<span class="muted">none</span>') + '</div>' +
        '<div class="col"><h5>Dead letter queue</h5>' + (sim.dlq.length ? sim.dlq.map(tok).join('') : '<span class="muted">empty</span>') + '</div></div>' +
        '<div class="nodes" style="margin-top:12px">' + sim.workers.map(w => {
          const p = w.job ? (sim.t - w.job.start) / (w.job.doneAt - w.job.start) : 0;
          return '<div class="nd' + (w.alive ? '' : ' down') + (w.job ? ' on' : '') + '"><b>Worker ' + w.n + '</b>' + (w.slow ? ' <span class="tag">slow</span>' : '') + '<div>' + (!w.alive ? 'crashed' : w.job ? 'working on #' + w.job.msg.id : 'waiting') + '</div>' + K.hbar(p) + '</div>';
        }).join('') + '</div><p class="muted" style="margin-top:8px">Simulated time ' + (sim.t / 1000).toFixed(1) + ' s.</p>';
    }

    function setPlay(on) {
      if (on && !timer) { timer = K.every(tick, 100); root.querySelector('[data-act=play]').textContent = 'Pause'; }
      if (!on && timer) { K.stop(timer); timer = null; root.querySelector('[data-act=play]').textContent = 'Play'; }
    }

    ui.onAct(function (act) {
      if (act === 'play') setPlay(!timer);
      if (act === 'add1') add();
      if (act === 'add10') for (let i = 0; i < 10; i++) add();
      if (act === 'poison') { add(true); ui.log('Added a poison message: one that always throws (for example, bad data).'); }
      if (act === 'crash') {
        const w = sim.workers[0];
        if (w.alive) { ui.log('Worker 1 crashed' + (w.job ? ' while holding message ' + w.job.msg.id + '. The message was never deleted, so it will reappear after the visibility timeout.' : '.'), 'warn'); w.job = null; w.alive = false; }
        else { w.alive = true; ui.log('Worker 1 restarted.'); }
      }
      if (act === 'slow') { const w = sim.workers[1]; w.slow = !w.slow; ui.log(w.slow ? 'Worker 2 now takes 5 s per message, longer than the 3 s visibility timeout.' : 'Worker 2 is fast again.', w.slow ? 'warn' : ''); }
      if (act === 'reset') { reset(); ui.clearLog(); }
      if (!timer && (act === 'add1' || act === 'add10' || act === 'poison')) setPlay(true);
      draw();
    });
    ui.onInput(function (k, el) { if (k === 'idem') idem = el.checked; });
    reset();
    draw();
  }
});

/* ---------- Outbox ---------- */
LAB('outbox', {
  group: 'be',
  title: 'Dual writes vs the outbox pattern',
  short: 'Crash the service between "save" and "publish" and see which design stays consistent.',
  lessons: ['be-outbox', 'be-events'],
  k: 'A shop clerk must do two things: write the sale in the book and tell the warehouse. If the phone dies between the two, the book and the warehouse disagree. Better: write the sale and a "tell the warehouse" note on the same page in one go, and a runner reads the notes and phones the warehouse, again and again until it works.',
  try: [
    'Pick "Save, then publish" and crash between the steps: the order exists but nobody is told.',
    'Pick "Publish, then save" and crash: the warehouse ships an order that does not exist.',
    'Pick "Outbox" and crash between the steps: the relay picks the event up after restart.',
    'Outbox with "crash after publish, before marking sent": the event is sent twice. That is why consumers dedupe by event id.'
  ],
  say: 'Writing to the database and publishing to a broker are two systems, so there is no shared transaction; a crash between them loses or invents events. With the outbox pattern I insert the business row and an outbox row in one local transaction; a relay (polling or CDC like Debezium) publishes outbox rows and marks them sent. Delivery is at-least-once, so events carry an id and consumers are idempotent.',
  mount: function (root) {
    let mode = 'save';
    let crash = 'none';
    const ui = K.shell(root, K.seg('mode', [['save', 'Save, then publish'], ['pub', 'Publish, then save'], ['outbox', 'Outbox']], mode) +
      K.seg('crash', [['none', 'No crash'], ['between', 'Crash between the steps'], ['broker', 'Broker down 1 minute'], ['after', 'Crash after publish, before marking sent']], crash) + K.btn('Run', 'run', true));

    function run() {
      ui.clearLog();
      const st = { order: false, outbox: 'none', events: 0 };
      const L = (m, k) => ui.log(m, k);
      if (mode === 'save') {
        st.order = true; L('1. BEGIN; INSERT order; COMMIT. The order is saved.');
        if (crash === 'between' || crash === 'after') { L('2. The process crashes before publishing.', 'warn'); }
        else if (crash === 'broker') { L('2. publish(OrderCreated) fails: broker is down. The code logs an error and moves on (or returns 500 although the order exists).', 'warn'); }
        else { st.events = 1; L('2. publish(OrderCreated) succeeds.'); }
      }
      if (mode === 'pub') {
        if (crash === 'broker') { L('1. publish fails because the broker is down, so the request fails. The user can retry: safe but unavailable.', 'warn'); }
        else {
          st.events = 1; L('1. publish(OrderCreated) succeeds. The warehouse starts packing.');
          if (crash === 'between' || crash === 'after') L('2. The process crashes before saving the order.', 'warn');
          else { st.order = true; L('2. INSERT order; COMMIT.'); }
        }
      }
      if (mode === 'outbox') {
        st.order = true; st.outbox = 'pending';
        L('1. BEGIN; INSERT order; INSERT outbox(event_id=e1, OrderCreated); COMMIT. Both or neither: one local transaction.');
        if (crash === 'between') L('2. The process crashes. Nothing is lost: the outbox row is safely in the database.', 'warn');
        if (crash === 'broker') L('2. The relay tries to publish e1, the broker is down. The row stays "pending" and the relay retries with backoff.', 'warn');
        if (crash === 'between' || crash === 'broker') L('3. Later the relay (or the restarted process) reads pending outbox rows and publishes e1.');
        st.events = 1;
        if (crash === 'after') { L('2. Relay publishes e1, then crashes before marking the row sent.', 'warn'); L('3. After restart it sees e1 still pending and publishes it again.'); st.events = 2; }
        st.outbox = 'sent';
        L((crash === 'after' ? '4' : crash === 'none' ? '2' : '4') + '. Relay marks e1 as sent.');
      }
      const consistent = (st.order && st.events >= 1) || (!st.order && st.events === 0);
      let verdict;
      if (!consistent && st.order) verdict = ['bad', 'Order saved, but no event: no email, no shipping, until someone reconciles by hand.'];
      else if (!consistent) verdict = ['bad', 'Event published for an order that does not exist: the warehouse ships a phantom order.'];
      else if (st.events > 1) verdict = ['warn', 'Consistent, but the event was delivered twice. Consumers must dedupe by event id (e1).'];
      else if (!st.order) verdict = ['warn', 'Nothing happened: consistent, but the user saw an error.'];
      else verdict = ['good', 'Database and broker agree: one order, one event.'];
      ui.log(verdict[1], verdict[0]);
      draw(st, verdict);
    }

    function draw(st, verdict) {
      st = st || { order: false, outbox: 'none', events: 0 };
      ui.stage.innerHTML = '<div class="flow"><div class="nd' + (st.order ? ' on' : '') + '"><b>orders table</b><div>' + (st.order ? 'order #1 saved' : 'empty') + '</div></div>' +
        (mode === 'outbox' ? '<div class="nd' + (st.outbox !== 'none' ? ' on' : '') + '"><b>outbox table</b><div>' + (st.outbox === 'none' ? 'empty' : 'e1: ' + st.outbox) + '</div></div>' : '') +
        '<div class="nd' + (st.events ? ' on' : '') + '"><b>broker</b><div>' + (st.events ? st.events + ' × OrderCreated' : 'no events') + '</div></div>' +
        '<div class="nd"><b>warehouse + email</b><div>' + (st.events ? (st.order ? 'ships order #1' : 'ships a phantom order') : 'never heard about it') + '</div></div></div>' +
        (verdict ? '<p class="verdict ' + verdict[0] + '">' + verdict[1] + '</p>' : '<p class="muted">Pick a design and a failure, then Run.</p>');
    }

    ui.onAct(function (act) {
      if (act.indexOf('mode:') === 0) { mode = act.slice(5); K.setSeg(root, 'mode', mode); draw(); }
      if (act.indexOf('crash:') === 0) { crash = act.slice(6); K.setSeg(root, 'crash', crash); draw(); }
      if (act === 'run') run();
    });
    draw();
  }
});

/* ---------- Rate limiting ---------- */
LAB('ratelimit', {
  group: 'be',
  title: 'Rate limiters side by side',
  short: 'Send the same requests to a fixed window, a sliding window and a token bucket.',
  lessons: ['be-ratelimit'],
  k: 'A club lets in 5 people every 10 seconds. A "fixed window" bouncer resets his count when the clock hits :00, so 5 people at :09 and 5 more at :10 all get in. A "sliding window" bouncer looks at the last 10 seconds. A "token bucket" bouncer hands out tickets: one new ticket every 2 seconds, at most 5 saved up.',
  try: [
    'Press "Send 1" a few times, slowly. Everyone allows them.',
    'Press "Burst 8": each limiter allows about 5.',
    'Press "Boundary trick": 5 requests just before a window edge and 5 just after. The fixed window lets 10 through in about one second.',
    'After a burst, wait and watch the token bucket refill one token every 2 seconds.'
  ],
  say: 'Fixed window counters are cheap (one Redis INCR with expiry) but allow double bursts at window edges. A sliding window log is exact but stores every timestamp; a sliding window counter approximates it with two counters. A token bucket allows controlled bursts up to the bucket size and a steady refill rate. Across many servers I keep the state in Redis and update it atomically with a Lua script, and return 429 with Retry-After.',
  mount: function (root) {
    const LIMIT = 5, WIN = 10, RATE = 0.5;
    let sim, timer = null;
    const ui = K.shell(root, K.btn('Send 1', 'one', true) + K.btn('Burst 8', 'burst') + K.btn('Boundary trick', 'edge') + K.btn('Pause clock', 'clock') + K.btn('Reset', 'reset'));

    function reset() {
      sim = { t: 0, fixed: { start: 0, count: 0, hist: [] }, slide: { log: [], hist: [] }, bucket: { tokens: LIMIT, last: 0, hist: [] } };
    }

    function send() {
      const t = sim.t;
      // fixed window
      const ws = Math.floor(t / WIN) * WIN;
      if (ws !== sim.fixed.start) { sim.fixed.start = ws; sim.fixed.count = 0; }
      const fOk = sim.fixed.count < LIMIT;
      if (fOk) sim.fixed.count += 1;
      sim.fixed.hist.push([t, fOk]);
      // sliding log
      sim.slide.log = sim.slide.log.filter(x => x > t - WIN);
      const sOk = sim.slide.log.length < LIMIT;
      if (sOk) sim.slide.log.push(t);
      sim.slide.hist.push([t, sOk]);
      // token bucket
      refill();
      const bOk = sim.bucket.tokens >= 1;
      if (bOk) sim.bucket.tokens -= 1;
      sim.bucket.hist.push([t, bOk]);
      return [fOk, sOk, bOk];
    }

    function refill() {
      const b = sim.bucket;
      b.tokens = Math.min(LIMIT, b.tokens + (sim.t - b.last) * RATE);
      b.last = sim.t;
    }

    function draw() {
      refill();
      const t = sim.t;
      const span = 20;
      const from = Math.max(0, t - span);
      const strip = hist => '<div class="strip">' + hist.filter(h => h[0] >= from).map(h => '<i class="' + (h[1] ? 'ok' : 'no') + '" style="left:' + ((h[0] - from) / span * 100).toFixed(2) + '%"></i>').join('') +
        Array.from({ length: 3 }, (_, k) => { const edge = Math.ceil(from / WIN) * WIN + k * WIN; return edge <= from + span ? '<b style="left:' + ((edge - from) / span * 100).toFixed(2) + '%"></b>' : ''; }).join('') + '<s style="left:' + ((t - from) / span * 100).toFixed(2) + '%"></s></div>';
      const count = hist => { const a = hist.filter(h => h[1]).length; return a + ' allowed, ' + (hist.length - a) + ' rejected'; };
      const ws = Math.floor(t / WIN) * WIN;
      const fCount = ws === sim.fixed.start ? sim.fixed.count : 0;
      ui.stage.innerHTML = '<p class="muted" style="margin:0 0 10px">Limit: ' + LIMIT + ' requests per ' + WIN + ' s. Clock: ' + t.toFixed(1) + ' s. Green dot = allowed, red = 429. Dark ticks = fixed-window edges.</p>' +
        '<div class="rl"><div><h5>Fixed window</h5><p>' + fCount + ' / ' + LIMIT + ' used in window ' + ws + '–' + (ws + WIN) + ' s · ' + count(sim.fixed.hist) + '</p>' + strip(sim.fixed.hist) + '</div>' +
        '<div><h5>Sliding window log</h5><p>' + sim.slide.log.filter(x => x > t - WIN).length + ' / ' + LIMIT + ' in the last ' + WIN + ' s · ' + count(sim.slide.hist) + '</p>' + strip(sim.slide.hist) + '</div>' +
        '<div><h5>Token bucket (size ' + LIMIT + ', +1 token every 2 s)</h5><p>' + sim.bucket.tokens.toFixed(1) + ' tokens · ' + count(sim.bucket.hist) + '</p>' + strip(sim.bucket.hist) + '</div></div>';
    }

    function setClock(on) {
      if (on && !timer) { timer = K.every(() => { sim.t += 0.1; draw(); }, 100); root.querySelector('[data-act=clock]').textContent = 'Pause clock'; }
      if (!on && timer) { K.stop(timer); timer = null; root.querySelector('[data-act=clock]').textContent = 'Start clock'; }
    }

    ui.onAct(function (act) {
      if (act === 'one') { const r = send(); ui.log('Request at ' + sim.t.toFixed(1) + ' s → fixed ' + (r[0] ? 'OK' : '429') + ', sliding ' + (r[1] ? 'OK' : '429') + ', bucket ' + (r[2] ? 'OK' : '429') + '.'); }
      if (act === 'burst') { let ok = [0, 0, 0]; for (let i = 0; i < 8; i++) { const r = send(); r.forEach((v, j) => { if (v) ok[j] += 1; }); sim.t += 0.02; } ui.log('Burst of 8 → fixed allowed ' + ok[0] + ', sliding ' + ok[1] + ', bucket ' + ok[2] + '.'); }
      if (act === 'edge') {
        reset();
        ui.clearLog();
        sim.t = 9.3; sim.bucket.last = 9.3; sim.fixed.start = 0;
        let ok = [0, 0, 0];
        for (let i = 0; i < 5; i++) { send().forEach((v, j) => { if (v) ok[j] += 1; }); sim.t += 0.1; }
        sim.t = 10.1;
        for (let i = 0; i < 5; i++) { send().forEach((v, j) => { if (v) ok[j] += 1; }); sim.t += 0.1; }
        ui.log('10 requests between 9.3 s and 10.5 s. Fixed window allowed ' + ok[0] + ' (it reset at 10 s), sliding window ' + ok[1] + ', token bucket ' + ok[2] + '.', ok[0] > LIMIT ? 'bad' : '');
      }
      if (act === 'clock') setClock(!timer);
      if (act === 'reset') { reset(); ui.clearLog(); }
      draw();
    });
    reset();
    setClock(true);
    draw();
  }
});

/* ---------- Circuit breaker ---------- */
LAB('circuit', {
  group: 'be',
  title: 'Circuit breaker: stop calling a sick service',
  short: 'Make a dependency fail or hang and compare with and without a breaker.',
  lessons: ['be-failures', 'sd-spof', 'sd-microservices'],
  k: 'An electrical fuse. When something goes badly wrong, it trips and cuts the line, so the house does not burn. After a while you try switching it on once; if it holds, power is back.',
  try: [
    'Press Play with the dependency "Healthy": the breaker stays Closed.',
    'Switch the dependency to "Hanging (2 s)" with the breaker off: requests pile up waiting, which is how one slow service takes down its callers.',
    'Turn the breaker on: after 5 failures it Opens, and calls fail fast with a fallback instead of waiting.',
    'Set the dependency back to Healthy and watch Half-open: one trial call, then Closed again.'
  ],
  say: 'A circuit breaker counts recent failures or timeouts to a dependency. Past a threshold it opens and fails fast (or serves a fallback such as cached data) for a cool-down, then half-opens to let a few trial calls through and closes if they succeed. Combined with timeouts and bulkheads, it stops a slow dependency from exhausting our threads and connections, which is how cascading failures start.',
  mount: function (root) {
    let health = 'ok', useCb = true, sim, timer = null;
    const ui = K.shell(root, K.btn('Play', 'play', true) + K.seg('h', [['ok', 'Healthy'], ['err', 'Failing fast'], ['slow', 'Hanging (2 s)']], health) + K.check('Circuit breaker on', 'cb', useCb) + K.btn('Reset', 'reset'));

    function reset() { sim = { t: 0, state: 'closed', fails: 0, openedAt: 0, waiting: [], ok: 0, failed: 0, fallback: 0, latSum: 0, n: 0, trial: false }; }

    function tick() {
      sim.t += 100;
      // finish hanging calls
      sim.waiting = sim.waiting.filter(w => {
        if (sim.t < w.until) return true;
        sim.failed += 1; sim.latSum += w.until - w.start; sim.n += 1;
        onResult(false);
        return false;
      });
      if (sim.t % 200 !== 0) { draw(); return; }
      // one request every 200 ms
      if (useCb && sim.state === 'open') {
        if (sim.t - sim.openedAt >= 3000) { sim.state = 'half'; ui.log('Cool-down over: breaker is Half-open and lets one trial call through.', 'warn'); }
        else { sim.fallback += 1; sim.latSum += 1; sim.n += 1; draw(); return; }
      }
      if (useCb && sim.state === 'half' && sim.trial) { sim.fallback += 1; sim.n += 1; draw(); return; }
      if (useCb && sim.state === 'half') sim.trial = true;
      if (health === 'ok') { sim.ok += 1; sim.latSum += 40; sim.n += 1; onResult(true); }
      else if (health === 'err') { sim.failed += 1; sim.latSum += 30; sim.n += 1; onResult(false); }
      else sim.waiting.push({ start: sim.t, until: sim.t + 2000 });
      draw();
    }

    function onResult(ok) {
      if (!useCb) return;
      if (sim.state === 'half') {
        sim.trial = false;
        if (ok) { sim.state = 'closed'; sim.fails = 0; ui.log('Trial call succeeded: breaker Closed. Normal traffic resumes.', 'good'); }
        else { sim.state = 'open'; sim.openedAt = sim.t; ui.log('Trial call failed: breaker Open again for another 3 s.', 'bad'); }
        return;
      }
      if (ok) { sim.fails = 0; return; }
      sim.fails += 1;
      if (sim.state === 'closed' && sim.fails >= 5) { sim.state = 'open'; sim.openedAt = sim.t; ui.log('5 failures in a row: breaker Opens. For 3 s every call fails fast with a fallback, no waiting.', 'warn'); }
    }

    function draw() {
      const st = useCb ? sim.state : 'off';
      const node = (id, label) => '<div class="cbs' + (st === id ? ' on' : '') + '">' + label + '</div>';
      ui.stage.innerHTML = '<div class="stats">' + K.stat('calls waiting on the dependency', sim.waiting.length, sim.waiting.length > 5 ? 'bad' : '') + K.stat('succeeded', sim.ok, 'good') + K.stat('failed after trying', sim.failed, sim.failed ? 'bad' : '') + K.stat('failed fast with fallback', sim.fallback, sim.fallback ? 'warn' : '') + K.stat('average response', sim.n ? Math.round(sim.latSum / sim.n) + ' ms' : '—') + '</div>' +
        '<div class="cbrow">' + node('closed', 'Closed: calls go through') + '<span class="arrow">→ 5 failures →</span>' + node('open', 'Open: fail fast for 3 s') + '<span class="arrow">→ wait →</span>' + node('half', 'Half-open: one trial call') + '</div>' +
        (useCb ? '' : '<p class="verdict warn">Breaker off: every request calls the dependency, however sick it is.</p>') +
        '<span class="lbl" style="margin-top:10px">Threads or connections stuck waiting</span><div class="slots">' + sim.waiting.map(() => '<span class="slot wait"></span>').join('') + '</div>';
    }

    function setPlay(on) {
      if (on && !timer) { timer = K.every(tick, 100); root.querySelector('[data-act=play]').textContent = 'Pause'; }
      if (!on && timer) { K.stop(timer); timer = null; root.querySelector('[data-act=play]').textContent = 'Play'; }
    }

    ui.onAct(function (act) {
      if (act === 'play') setPlay(!timer);
      if (act.indexOf('h:') === 0) { health = act.slice(2); K.setSeg(root, 'h', health); ui.log('Dependency is now ' + { ok: 'healthy.', err: 'failing fast (returns 500 immediately).', slow: 'hanging: each call takes 2 s and then times out.' }[health], health === 'ok' ? 'good' : 'warn'); if (!timer) setPlay(true); }
      if (act === 'reset') { reset(); ui.clearLog(); }
      draw();
    });
    ui.onInput(function (k, el) { if (k === 'cb') { useCb = el.checked; sim.state = 'closed'; sim.fails = 0; draw(); } });
    reset();
    draw();
  }
});

/* ---------- Real-time delivery ---------- */
LAB('realtime', {
  group: 'be',
  title: 'Polling vs long polling vs SSE vs WebSockets',
  short: 'The same 60 seconds of server events, delivered four ways. Count requests and delays.',
  lessons: ['be-realtime', 'sd-chat'],
  k: 'Waiting for a parcel. Polling: you walk to the door every 10 minutes. Long polling: you wait at the door and the courier hands it over the moment he arrives, then you wait again. SSE: the courier has a key and drops parcels in as they come. WebSocket: the same, plus you can hand things back to him.',
  try: [
    'Compare the four rows: polling makes many requests and still delivers late.',
    'Drag the polling interval down to 1 s: delay drops, requests explode.',
    'Press "New events" to change when things happen.',
    'Notice SSE and WebSockets use one long-lived connection: cheap per message, but each open connection costs server memory, and load balancers need to support them.'
  ],
  say: 'Short polling is simple but wastes requests and adds up to one interval of delay. Long polling holds the request until there is data. SSE keeps one HTTP connection open for server-to-client events, with automatic reconnect and Last-Event-ID. WebSockets are full duplex, which suits chat or games. For a payment status page I would use SSE or long polling; for chat, WebSockets with a connection registry so any server can route a message to the right socket.',
  mount: function (root) {
    let interval = 5;
    let events = [];
    const ui = K.shell(root, K.slider('Polling every (s)', 'iv', 1, 15, interval) + K.btn('New events', 'new', true));

    function newEvents() {
      events = [];
      const n = 6 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) events.push(Math.round(Math.random() * 580) / 10);
      events.sort((a, b) => a - b);
    }

    function draw() {
      const T = 60;
      const rows = [];
      // short polling
      const polls = [];
      for (let t = interval; t <= T; t += interval) polls.push(t);
      const pDel = events.map(e => { const p = polls.find(x => x >= e); return p === undefined ? T - e : p - e; });
      rows.push(['Short polling every ' + interval + ' s', polls.length, pDel, polls]);
      // long polling: request held up to 30 s, returns on event, then reconnects (~0.2 s)
      let lpReq = 1, t = 0;
      const lpDel = [];
      const lpMarks = [];
      events.forEach(e => {
        while (e - t > 30) { t += 30; lpReq += 1; lpMarks.push(t); }
        lpDel.push(0.1); lpMarks.push(e); t = e + 0.2; lpReq += 1;
      });
      rows.push(['Long polling (30 s timeout)', lpReq, lpDel, lpMarks]);
      rows.push(['Server-Sent Events', 1, events.map(() => 0.05), []]);
      rows.push(['WebSocket', 1, events.map(() => 0.05), []]);
      const html = rows.map(r => {
        const avg = r[2].reduce((a, b) => a + b, 0) / r[2].length;
        return '<div class="rt"><h5>' + r[0] + '</h5><p>' + r[1] + ' request' + (r[1] > 1 ? 's' : '') + ' · average delay ' + (avg < 0.2 ? 'almost none' : avg.toFixed(1) + ' s') + '</p><div class="strip">' +
          events.map(e => '<i class="ev" style="left:' + (e / T * 100).toFixed(2) + '%"></i>').join('') +
          r[3].map(p => '<b class="req" style="left:' + (p / T * 100).toFixed(2) + '%"></b>').join('') +
          r[2].map((d, k) => d > 0.3 ? '<u style="left:' + (events[k] / T * 100).toFixed(2) + '%;width:' + (d / T * 100).toFixed(2) + '%"></u>' : '').join('') + '</div></div>';
      }).join('');
      ui.stage.innerHTML = '<p class="muted" style="margin:0 0 10px">60 seconds. Green dots: the server has news. Ticks: a request from the client. Orange bars: time the news waited before the user saw it.</p><div class="rl">' + html + '</div>';
    }

    ui.onAct(function (act) { if (act === 'new') { newEvents(); ui.log('New set of ' + events.length + ' events.'); draw(); } });
    ui.onInput(function (k, el) { if (k === 'iv') { interval = +el.value; K.setOut(root, 'iv', interval); draw(); } });
    newEvents();
    draw();
  }
});
