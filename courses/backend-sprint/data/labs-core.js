/* Labs: JavaScript, Node and databases */

/* ---------- Event loop step-through ---------- */
LAB('event-loop', {
  group: 'js',
  title: 'Event loop: step through the queues',
  short: 'Watch the call stack, microtasks and timers run one step at a time.',
  lessons: ['js-loop', 'node-runtime', 'js-promises'],
  k: 'One cook (the call stack) does one thing at a time. Quick notes from the manager (microtasks: promises) are read before the next customer order (macrotasks: timers). The cook only picks up new orders when his hands are empty.',
  try: [
    'Pick "Promise vs setTimeout". Type your guess for the output, then step until the end and compare.',
    'Watch the moment the call stack becomes empty: that is when the loop starts draining microtasks.',
    'Switch to "Node: nextTick, promise, immediate". Notice nextTick runs even before promise callbacks.',
    'Read the note on setTimeout vs setImmediate: their order is not guaranteed in the main module. Say that in interviews, it shows depth.'
  ],
  say: 'Synchronous code runs to completion first. When the stack is empty, in a CommonJS file Node drains process.nextTick callbacks, then all promise microtasks, then moves to the next event loop phase such as timers or setImmediate. That is why a resolved promise always logs before a setTimeout of 0.',
  mount: function (root) {
    const SC = {
      basic: {
        name: 'Promise vs setTimeout',
        queues: ['Call stack', 'Microtasks (promises)', 'Timers (macrotasks)'],
        code: [
          "console.log('A');",
          "setTimeout(() => console.log('B'), 0);",
          "Promise.resolve().then(() => console.log('C'));",
          "console.log('D');"
        ],
        answer: 'A D C B',
        steps: [
          { line: 0, q: [['main', "log('A')"], [], []], out: 'A', note: 'Synchronous code runs first, top to bottom. "A" is printed straight away.' },
          { line: 1, q: [['main', 'setTimeout'], [], ['() => log(B)']], out: 'A', note: 'setTimeout does not run the callback. It hands it to the timer system; after 0 ms it waits in the timer (macrotask) queue.' },
          { line: 2, q: [['main', '.then'], ['() => log(C)'], ['() => log(B)']], out: 'A', note: 'The promise is already resolved, so its .then callback goes into the microtask queue.' },
          { line: 3, q: [['main', "log('D')"], ['() => log(C)'], ['() => log(B)']], out: 'A D', note: 'Still synchronous: "D" prints before anything queued.' },
          { line: -1, q: [[], ['() => log(C)'], ['() => log(B)']], out: 'A D', note: 'The script is finished and the stack is empty. Rule: drain ALL microtasks before taking the next macrotask.' },
          { line: -1, q: [["() => log('C')"], [], ['() => log(B)']], out: 'A D C', note: 'The microtask runs and prints "C".' },
          { line: -1, q: [["() => log('B')"], [], []], out: 'A D C B', note: 'Microtasks are empty, so the loop takes one timer callback. "B" prints last even though its delay was 0.' },
          { line: -1, q: [[], [], []], out: 'A D C B', note: 'Done. Final output: A D C B.' }
        ]
      },
      node: {
        name: 'Node: nextTick, promise, immediate',
        queues: ['Call stack', 'process.nextTick queue', 'Microtasks (promises)', 'Timers phase', 'Check phase (setImmediate)'],
        code: [
          "setTimeout(() => console.log('timeout'), 0);",
          "setImmediate(() => console.log('immediate'));",
          "process.nextTick(() => console.log('tick'));",
          "Promise.resolve().then(() => console.log('promise'));",
          "console.log('sync');"
        ],
        answer: 'sync tick promise timeout immediate',
        steps: [
          { line: 0, q: [['main', 'setTimeout'], [], [], ['timeout cb'], []], out: '', note: 'The timer callback is registered for the timers phase.' },
          { line: 1, q: [['main', 'setImmediate'], [], [], ['timeout cb'], ['immediate cb']], out: '', note: 'setImmediate callbacks run in the check phase, which comes after the poll (I/O) phase.' },
          { line: 2, q: [['main', 'nextTick'], ['tick cb'], [], ['timeout cb'], ['immediate cb']], out: '', note: 'process.nextTick has its own queue, and Node empties it before promise microtasks.' },
          { line: 3, q: [['main', '.then'], ['tick cb'], ['promise cb'], ['timeout cb'], ['immediate cb']], out: '', note: 'The promise callback goes to the microtask queue.' },
          { line: 4, q: [['main', "log('sync')"], ['tick cb'], ['promise cb'], ['timeout cb'], ['immediate cb']], out: 'sync', note: 'Synchronous code prints first.' },
          { line: -1, q: [['tick cb'], [], ['promise cb'], ['timeout cb'], ['immediate cb']], out: 'sync tick', note: 'Stack empty. Node first empties the nextTick queue. (This order assumes a CommonJS file; in an ES module the promise would log before tick, because the module body itself runs as a microtask.)' },
          { line: -1, q: [['promise cb'], [], [], ['timeout cb'], ['immediate cb']], out: 'sync tick promise', note: 'Then all promise microtasks.' },
          { line: -1, q: [['timeout cb'], [], [], [], ['immediate cb']], out: 'sync tick promise timeout', note: 'The loop enters the timers phase. Careful: in the main module, whether the 0 ms timer is "ready" yet depends on how fast the process started, so timeout and immediate can swap. Inside an I/O callback, setImmediate always wins.' },
          { line: -1, q: [['immediate cb'], [], [], [], []], out: 'sync tick promise timeout immediate', note: 'Check phase: setImmediate runs.' },
          { line: -1, q: [[], [], [], [], []], out: 'sync tick promise timeout immediate', note: 'Done. The usual output is sync, tick, promise, timeout, immediate (the last two may swap at top level).' }
        ]
      },
      await: {
        name: 'async / await order',
        queues: ['Call stack', 'Microtasks (promises)'],
        code: [
          'async function pay() {',
          "  console.log('1 start');",
          '  await saveOrder();',
          "  console.log('3 after await');",
          '}',
          'pay();',
          "console.log('2 main continues');"
        ],
        answer: '1 2 3',
        steps: [
          { line: 5, q: [['main', 'pay()'], []], out: '', note: 'Calling an async function runs its body synchronously, up to the first await.' },
          { line: 1, q: [['main', 'pay()', "log('1')"], []], out: '1', note: '"1 start" prints immediately.' },
          { line: 2, q: [['main', 'pay()', 'saveOrder()'], []], out: '1', note: 'saveOrder() starts and returns a promise. await pauses pay() and gives control back to the caller. The rest of pay() becomes a microtask that runs once the promise settles.' },
          { line: 6, q: [['main', "log('2')"], ['rest of pay()']], out: '1 2', note: 'The caller keeps going: "2 main continues" prints. await never blocks the thread, it only pauses this one function.' },
          { line: 3, q: [['rest of pay()', "log('3')"], []], out: '1 2 3', note: 'Stack empty, saveOrder settled, so the rest of pay() resumes as a microtask.' },
          { line: -1, q: [[], []], out: '1 2 3', note: 'Done. Output: 1, 2, 3.' }
        ]
      }
    };
    let key = 'basic';
    let i = -1;
    const ui = K.shell(root,
      K.seg('sc', [['basic', SC.basic.name], ['node', SC.node.name], ['await', SC.await.name]], key) +
      '<label class="sl">Your guess <input type="text" data-in="guess" placeholder="e.g. A B C D" style="width:12em"></label>' +
      K.btn('Back', 'back') + K.btn('Step', 'step', true) + K.btn('Reset', 'reset'));
    let guess = '';

    function draw() {
      const s = SC[key];
      const st = i >= 0 ? s.steps[i] : { line: -1, q: s.queues.map(() => []), out: '' };
      const code = s.code.map((c, n) => '<div class="cl' + (n === st.line ? ' on' : '') + '">' + K.esc(c) + '</div>').join('');
      const cols = s.queues.map((name, qi) => {
        const items = st.q[qi] || [];
        const shown = qi === 0 ? items.slice().reverse() : items;
        return '<div class="col"><h5>' + name + (qi === 0 ? ' (top first)' : '') + '</h5>' + (shown.length ? shown.map(x => '<span class="tok' + (qi === 0 ? ' ok' : '') + '">' + K.esc(x) + '</span>').join('') : '<span class="muted">empty</span>') + '</div>';
      }).join('');
      ui.stage.innerHTML = '<div class="split"><div><span class="lbl">Code</span><div class="codebox">' + code + '</div></div>' +
        '<div><span class="lbl">Console output</span><div class="console">' + (st.out ? K.esc(st.out) : '<span class="muted">nothing yet</span>') + '</div>' +
        '<p class="muted" style="margin-top:8px">Step ' + (i + 1) + ' of ' + s.steps.length + '</p></div></div>' +
        '<div class="cols" style="margin-top:12px">' + cols + '</div>';
    }

    function step(dir) {
      const s = SC[key];
      const ni = i + dir;
      if (ni < -1 || ni >= s.steps.length) return;
      i = ni;
      if (dir > 0 && i >= 0) {
        const last = i === s.steps.length - 1;
        ui.log(s.steps[i].note, last ? 'good' : '');
        if (last && guess.trim()) {
          const norm = t => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
          const right = norm(guess) === norm(s.answer) || norm(guess).replace(/ /g, '') === norm(s.answer).replace(/ /g, '');
          ui.log(right ? 'Your guess "' + K.esc(guess) + '" was right.' : 'Your guess was "' + K.esc(guess) + '". The answer is ' + s.answer + '. Step back through and find where your picture differed.', right ? 'good' : 'bad');
        }
      }
      draw();
    }

    ui.onAct(function (act) {
      if (act.indexOf('sc:') === 0) { key = act.slice(3); i = -1; K.setSeg(root, 'sc', key); ui.clearLog(); draw(); return; }
      if (act === 'step') step(1);
      if (act === 'back') step(-1);
      if (act === 'reset') { i = -1; ui.clearLog(); draw(); }
    });
    ui.onInput(function (k, el) { if (k === 'guess') guess = el.value; });
    draw();
  }
});

/* ---------- Blocking the event loop ---------- */
LAB('block-loop', {
  group: 'js',
  title: 'Blocking the event loop',
  short: 'One slow CPU task makes every other request wait. See how worker threads fix it.',
  lessons: ['node-runtime', 'node-scaling'],
  k: 'A restaurant with one waiter. If one table asks him to hand-write a 3-page letter, every other table waits, even people who only want water. Hire a helper in the back room (a worker thread) and the waiter stays free.',
  try: [
    'Keep "On the main thread" and look at requests arriving during the heavy job: they all finish at the same moment, late.',
    'Switch to "Worker thread": the quick requests stay quick, only the heavy one takes long.',
    'Try "Split into chunks": the heavy job takes a bit longer overall, but other requests squeeze in between chunks.',
    'Drag the heavy job length up to 4 seconds. Imagine that is a password hash with a too-high cost, or a big JSON.parse.'
  ],
  say: 'Node runs JavaScript on one thread, so a CPU-heavy synchronous task blocks every request on that process. I would move it to worker_threads or a separate service through a queue, or split it into chunks with setImmediate. Clustering adds processes but does not stop one request blocking its own process.',
  mount: function (root) {
    let mode = 'main';
    let heavy = 2000;
    const ui = K.shell(root, K.seg('mode', [['main', 'On the main thread'], ['worker', 'Worker thread'], ['chunk', 'Split into chunks']], mode) + K.slider('Heavy job (ms)', 'heavy', 500, 4000, heavy, 250));

    function simulate() {
      // Quick requests arrive every 250 ms for 6 seconds and need 10 ms of CPU each. One heavy request arrives at 1000 ms.
      const reqs = [];
      for (let t = 0; t <= 6000; t += 250) reqs.push({ at: t, cpu: 10, heavy: false });
      reqs.push({ at: 1000, cpu: heavy, heavy: true });
      reqs.sort((a, b) => a.at - b.at || (a.heavy ? 1 : -1));
      let free = 0; // when the main thread is next free
      let workerFree = 0;
      let chunkLeft = 0;
      let chunkReq = null;
      const queue = [];
      if (mode === 'chunk') {
        // Event simulation in 10 ms slices: each chunk is 50 ms, then waiting quick requests get a turn.
        let t = 0;
        let idx = 0;
        while (idx < reqs.length || queue.length || chunkLeft > 0) {
          while (idx < reqs.length && reqs[idx].at <= t) {
            const r = reqs[idx++];
            if (r.heavy) { chunkReq = r; chunkLeft = r.cpu; } else queue.push(r);
          }
          if (queue.length) {
            const r = queue.shift();
            r.done = t + r.cpu;
            t = r.done;
          } else if (chunkLeft > 0) {
            const slice = Math.min(50, chunkLeft);
            t += slice;
            chunkLeft -= slice;
            if (chunkLeft === 0) chunkReq.done = t;
          } else {
            t = idx < reqs.length ? reqs[idx].at : t;
          }
        }
      } else {
        reqs.forEach(r => {
          if (r.heavy && mode === 'worker') {
            const start = Math.max(r.at, workerFree);
            r.done = start + r.cpu + 5;
            workerFree = r.done;
            return;
          }
          const start = Math.max(r.at, free);
          r.done = start + r.cpu;
          free = r.done;
        });
      }
      return reqs;
    }

    function draw() {
      const reqs = simulate();
      const maxT = Math.max.apply(null, reqs.map(r => r.done)) + 200;
      const quick = reqs.filter(r => !r.heavy);
      const waits = quick.map(r => r.done - r.at);
      const worst = Math.max.apply(null, waits);
      const avg = waits.reduce((a, b) => a + b, 0) / waits.length;
      const rows = reqs.map(r => {
        const left = r.at / maxT * 100;
        const width = Math.max(0.6, (r.done - r.at) / maxT * 100);
        const lat = r.done - r.at;
        const cls = r.heavy ? 'heavy' : lat > 200 ? 'bad' : 'ok';
        return '<div class="tl-row"><span class="tl-lab">' + (r.heavy ? 'heavy' : r.at + ' ms') + '</span><span class="tl-track"><i class="' + cls + '" style="left:' + left + '%;width:' + width + '%"></i></span><span class="tl-val">' + lat + ' ms</span></div>';
      }).join('');
      ui.stage.innerHTML = '<div class="stats">' + K.stat('average quick-request time', Math.round(avg) + ' ms', avg > 200 ? 'bad' : 'good') + K.stat('worst quick request', Math.round(worst) + ' ms', worst > 200 ? 'bad' : 'good') + K.stat('heavy request', reqs.find(r => r.heavy).done - 1000 + ' ms') + '</div>' +
        '<p class="muted" style="margin:10px 0 6px">Each row is one request: the bar starts when it arrives and ends when it is answered. Quick requests need only 10 ms of CPU.</p><div class="tl">' + rows + '</div>';
    }

    ui.onAct(function (act) {
      if (act.indexOf('mode:') === 0) {
        mode = act.slice(5);
        K.setSeg(root, 'mode', mode);
        const msg = { main: 'Main thread: the heavy job holds the only thread, so quick requests queue behind it.', worker: 'Worker thread: the heavy job runs on another thread; the event loop keeps answering quick requests.', chunk: 'Chunks: the heavy job yields every 50 ms (setImmediate), letting waiting requests run in between.' }[mode];
        ui.log(msg, mode === 'main' ? 'bad' : 'good');
        draw();
      }
    });
    ui.onInput(function (k, el) { if (k === 'heavy') { heavy = +el.value; K.setOut(root, 'heavy', heavy); draw(); } });
    draw();
  }
});

/* ---------- Race conditions and locking ---------- */
LAB('race', {
  group: 'db',
  title: 'Race condition: two withdrawals at once',
  short: 'Interleave two transactions yourself and watch money appear or vanish. Then fix it four ways.',
  lessons: ['db-locks', 'db-tx'],
  k: 'Two people share one piggy bank with ₹100. Both look inside, both see ₹100, both take ₹70. Each one thinks it was fine, but the bank should have stopped the second person.',
  try: [
    'Mode "Read, then write": press "Play the bad order". Both withdrawals succeed and the balance is wrong.',
    'Switch to "Atomic UPDATE" and play the same order. The second UPDATE waits for the row lock, re-checks the balance and changes 0 rows.',
    'Try "SELECT ... FOR UPDATE": T2 gets stuck at its first step until T1 commits.',
    'Try "Version check": T2 is not blocked, but its write changes 0 rows, so it retries with fresh data.',
    'Step T1 and T2 by hand in any order you like and try to break each fix.'
  ],
  say: 'The bug is read-modify-write in application code: both transactions read 100 before either writes. I would make it one atomic conditional UPDATE (balance = balance - 70 WHERE balance >= 70) and check rows affected; or lock the row with SELECT FOR UPDATE when I need several steps; or use optimistic locking with a version column and retry when contention is low.',
  mount: function (root) {
    const PROG = {
      naive: ['SELECT balance', 'if balance < 70: stop', 'UPDATE SET balance = (what I read) - 70', 'COMMIT'],
      atomic: ['UPDATE SET balance = balance - 70 WHERE balance >= 70', 'if 0 rows changed: stop', 'COMMIT'],
      lock: ['SELECT balance FOR UPDATE', 'if balance < 70: stop', 'UPDATE SET balance = (what I read) - 70', 'COMMIT (releases lock)'],
      version: ['SELECT balance, version', 'if balance < 70: stop', 'UPDATE ... WHERE version = (what I read)', 'COMMIT']
    };
    let mode = 'naive';
    let db, tx;
    const ui = K.shell(root, K.seg('mode', [['naive', 'Read, then write'], ['atomic', 'Atomic UPDATE'], ['lock', 'SELECT ... FOR UPDATE'], ['version', 'Version check']], mode) +
      K.btn('Step T1', 't0', true) + K.btn('Step T2', 't1', true) + K.btn('Play the bad order', 'bad') + K.btn('Reset', 'reset'));

    function reset() {
      db = { balance: 100, version: 1, lock: null };
      tx = [0, 1].map(n => ({ name: 'T' + (n + 1), pc: 0, bal: null, ver: null, rows: null, status: 'ready', ok: false }));
    }

    function step(n) {
      const t = tx[n];
      const other = tx[1 - n];
      if (t.status === 'done' || t.status === 'stopped') { ui.log(t.name + ' has already finished.'); return; }
      const me = t.name;
      if (mode === 'naive') {
        if (t.pc === 0) { t.bal = db.balance; ui.log(me + ' reads balance = ' + t.bal + '.'); }
        else if (t.pc === 1) { if (t.bal < 70) return stopTx(t, 'sees ' + t.bal + ' < 70 and stops.'); ui.log(me + ' checks: ' + t.bal + ' ≥ 70, looks fine.'); }
        else if (t.pc === 2) { db.balance = t.bal - 70; ui.log(me + ' writes balance = ' + t.bal + ' - 70 = ' + db.balance + '. It used the value it read earlier, even if it is now out of date.', other.pc >= 1 && other.status !== 'ready' ? 'bad' : ''); }
        else { return finish(t); }
      }
      if (mode === 'atomic') {
        if (t.pc === 0) {
          if (db.lock && db.lock !== me) { t.status = 'waiting'; ui.log(me + ' tries to UPDATE but ' + db.lock + ' holds the row lock. It waits.', 'warn'); draw(); return; }
          db.lock = me;
          if (db.balance >= 70) { db.balance -= 70; t.rows = 1; ui.log(me + ' runs the UPDATE in one go: the database checks and subtracts together. Balance is now ' + db.balance + '. 1 row changed.'); }
          else { t.rows = 0; ui.log(me + ' runs the UPDATE: the WHERE clause sees balance ' + db.balance + ' < 70, so 0 rows changed.', 'good'); }
          t.status = 'running';
        } else if (t.pc === 1) { if (t.rows === 0) { db.lock = null; return stopTx(t, 'sees 0 rows changed and tells the user "insufficient funds".'); } ui.log(me + ' sees 1 row changed: withdrawal accepted.'); }
        else { return finish(t); }
      }
      if (mode === 'lock') {
        if (t.pc === 0) {
          if (db.lock && db.lock !== me) { t.status = 'waiting'; ui.log(me + ' asks for the row with FOR UPDATE but ' + db.lock + ' holds the lock. It waits.', 'warn'); draw(); return; }
          db.lock = me; t.bal = db.balance; t.status = 'running'; ui.log(me + ' locks the row and reads balance = ' + t.bal + '. Nobody else can lock or change it until ' + me + ' commits.');
        } else if (t.pc === 1) { if (t.bal < 70) { db.lock = null; return stopTx(t, 'sees ' + t.bal + ' < 70, stops and releases the lock.'); } ui.log(me + ' checks: ' + t.bal + ' ≥ 70.'); }
        else if (t.pc === 2) { db.balance = t.bal - 70; ui.log(me + ' writes balance = ' + db.balance + '. Safe, because the value it read cannot have changed.'); }
        else { return finish(t); }
      }
      if (mode === 'version') {
        if (t.pc === 0) { t.bal = db.balance; t.ver = db.version; t.status = 'running'; ui.log(me + ' reads balance = ' + t.bal + ', version = ' + t.ver + '. No lock taken.'); }
        else if (t.pc === 1) { if (t.bal < 70) return stopTx(t, 'sees ' + t.bal + ' < 70 and stops.'); ui.log(me + ' checks: ' + t.bal + ' ≥ 70.'); }
        else if (t.pc === 2) {
          if (db.version === t.ver) { db.balance = t.bal - 70; db.version += 1; ui.log(me + ' updates WHERE version = ' + t.ver + ': matches, 1 row changed. Balance ' + db.balance + ', version ' + db.version + '.'); }
          else { ui.log(me + ' updates WHERE version = ' + t.ver + ' but the row is now version ' + db.version + ': 0 rows changed. Someone else got there first, so ' + me + ' starts again with fresh data.', 'good'); t.pc = 0; t.status = 'running'; draw(); return; }
        } else { return finish(t); }
      }
      t.pc += 1;
      if (t.status === 'ready') t.status = 'running';
      draw();
    }

    function stopTx(t, why) {
      t.status = 'stopped';
      ui.log(t.name + ' ' + why, 'good');
      wake();
      draw();
    }

    function finish(t) {
      t.status = 'done';
      t.ok = true;
      if (db.lock === t.name) db.lock = null;
      ui.log(t.name + ' commits. The ₹70 is handed out.');
      wake();
      verdict();
      draw();
    }

    function wake() {
      tx.forEach(o => { if (o.status === 'waiting' && !db.lock) { o.status = 'running'; ui.log(o.name + ' is unblocked and can continue.', 'warn'); } });
    }

    function verdict() {
      if (!tx.every(t => t.status === 'done' || t.status === 'stopped')) return;
      const paid = tx.filter(t => t.ok).length * 70;
      const correct = 100 - paid;
      if (db.balance !== correct || db.balance < 0 || paid > 100) ui.log('Result: ₹' + paid + ' handed out from a ₹100 account, but the balance says ₹' + db.balance + '. ₹' + (paid - (100 - db.balance)) + ' was created out of thin air. This is a lost update.', 'bad');
      else ui.log('Result: ₹' + paid + ' handed out, balance ₹' + db.balance + '. Correct: only one withdrawal could succeed.', 'good');
    }

    function draw() {
      const prog = PROG[mode];
      const col = t => '<div class="txcol"><h5>' + t.name + ' <span class="tag">' + t.status + '</span></h5>' +
        prog.map((line, n) => '<div class="cl' + (n === t.pc && t.status !== 'done' && t.status !== 'stopped' ? ' on' : '') + (n < t.pc || t.status === 'done' ? ' past' : '') + '">' + K.esc(line) + '</div>').join('') +
        '<p class="muted" style="margin:6px 0 0">' + (t.bal !== null ? 'remembers balance ' + t.bal : 'has read nothing yet') + (t.ver !== null ? ', version ' + t.ver : '') + '</p></div>';
      ui.stage.innerHTML = '<div class="txgrid">' + col(tx[0]) +
        '<div class="dbbox"><h5>accounts row</h5><b>₹' + db.balance + '</b>' + (mode === 'version' ? '<div>version ' + db.version + '</div>' : '') + '<div class="muted">' + (db.lock ? 'locked by ' + db.lock : 'no lock') + '</div></div>' + col(tx[1]) + '</div>';
    }

    function playBad() {
      reset();
      ui.clearLog();
      // Alternate T1, T2, T1, T2 ... which is the worst case for read-then-write.
      const finished = t => t.status === 'done' || t.status === 'stopped';
      let n = 0;
      for (let guard = 0; guard < 24; guard++) {
        if (finished(tx[0]) && finished(tx[1])) break;
        if (finished(tx[n])) n = 1 - n;
        step(n);
        n = 1 - n;
      }
    }

    ui.onAct(function (act) {
      if (act.indexOf('mode:') === 0) { mode = act.slice(5); K.setSeg(root, 'mode', mode); reset(); ui.clearLog(); draw(); return; }
      if (act === 't0') step(0);
      if (act === 't1') step(1);
      if (act === 'bad') playBad();
      if (act === 'reset') { reset(); ui.clearLog(); draw(); }
    });
    reset();
    draw();
  }
});

/* ---------- Indexes ---------- */
LAB('index', {
  group: 'db',
  title: 'Indexes: scan vs B-tree, and the leftmost-prefix rule',
  short: 'See how few pages an index reads, and which WHERE clauses can use a composite index.',
  lessons: ['db-index'],
  k: 'Finding a word in a dictionary: you do not read every page, you jump using the alphabet. An index is that alphabet. A composite index sorted by (country, city, age) is like a phone book sorted by surname, then first name: easy to search by surname, useless if you only know the first name.',
  try: [
    'Slide the table size up to a billion rows. The B-tree only gets one or two levels deeper.',
    'In the second part, tick only "city =". The index cannot be used: city is not the first column.',
    'Tick "country =" and "age >": only country is used, because city was skipped in between.',
    'Tick "country =", "city =" and "age >", then add "ORDER BY age": all three columns used and no extra sort.'
  ],
  say: 'A B-tree index turns a full scan of N rows into about log base 200 of N page reads, so a billion rows is around 4 to 5 levels. A composite index (a, b, c) helps queries that filter on a leftmost prefix: a, or a and b, or a, b and c. Equality columns first, then the range column, because columns after a range cannot narrow the search.',
  mount: function (root) {
    let exp = 6;
    const use = { country: true, city: true, ageEq: false, ageRange: false, order: false };
    const ui = K.shell(root, K.slider('Rows in table: 10^', 'exp', 3, 9, exp));

    function fmt(n) { return n >= 1e9 ? (n / 1e9) + ' billion' : n >= 1e6 ? (n / 1e6) + ' million' : n.toLocaleString('en-IN'); }

    function draw() {
      const n = Math.pow(10, exp);
      const pages = Math.ceil(n / 100); // about 100 rows per 8 KB page
      const levels = Math.max(1, Math.ceil(Math.log(n) / Math.log(200)));
      const scanMs = pages * 0.05;
      const idxMs = (levels + 1) * 0.1;
      const boxes = [];
      for (let l = 0; l < levels; l++) boxes.push('<div class="bt-level"><span>level ' + (l + 1) + '</span>' + '<i></i>'.repeat(Math.min(8, Math.pow(3, l))) + (Math.pow(200, l) > 8 ? '<em>… ' + fmt(Math.min(n, Math.pow(200, l))) + ' pages</em>' : '') + '</div>');
      const ticks = [['country', 'country ='], ['city', 'city ='], ['ageEq', 'age ='], ['ageRange', 'age > 30'], ['order', 'ORDER BY age']];
      const result = composite();
      ui.stage.innerHTML = '<div class="split"><div><span class="lbl">WHERE email = ? on ' + fmt(n) + ' rows</span><div class="stats">' +
        K.stat('pages read without an index', fmt(pages), 'bad') + K.stat('pages read with a B-tree index', levels + 1, 'good') + '</div>' +
        '<p class="muted" style="margin-top:8px">Rough time from memory: scan about ' + (scanMs >= 1000 ? (scanMs / 1000).toFixed(1) + ' s' : scanMs.toFixed(1) + ' ms') + ', index about ' + idxMs.toFixed(1) + ' ms. From disk the gap is far bigger.</p></div>' +
        '<div><span class="lbl">B-tree depth: ' + levels + ' level' + (levels > 1 ? 's' : '') + ' (each page points to ~200 children)</span><div class="bt">' + boxes.join('') + '</div></div></div>' +
        '<div class="sec2"><span class="lbl">Composite index ON users (country, city, age). Which filters does your query have?</span><div class="chips">' +
        ticks.map(t => '<button type="button" class="chip" data-act="u:' + t[0] + '" aria-pressed="' + use[t[0]] + '">' + t[1] + '</button>').join('') + '</div>' +
        '<div class="idxcols">' + ['country', 'city', 'age'].map((c, ci) => '<span class="idxcol ' + (ci < result.used ? 'used' : '') + '">' + c + '</span>').join('<span class="arrow">→</span>') + '</div>' +
        '<p class="verdict ' + result.kind + '">' + result.text + '</p></div>';
    }

    function composite() {
      if (!use.country) {
        return { used: 0, kind: 'bad', text: 'The index cannot be used to search (it can at most be scanned in full). The rows are sorted by country first, and you did not give a country, just like looking up a first name in a phone book sorted by surname.' };
      }
      if (!use.city) {
        const more = (use.ageEq || use.ageRange) ? ' Age cannot help: inside one country the rows are sorted by city first, so ages are scattered.' : '';
        return { used: 1, kind: 'warn', text: 'Only country is used.' + more + (use.order ? ' ORDER BY age needs a separate sort step.' : '') };
      }
      if (use.ageEq) return { used: 3, kind: 'good', text: 'All three columns used: an exact jump to country, then city, then age.' + (use.order ? ' ORDER BY age is free.' : '') };
      if (use.ageRange) return { used: 3, kind: 'good', text: 'All three used: equal on country and city, then a range scan over age, which is already sorted inside that city.' + (use.order ? ' ORDER BY age is free: rows come out in age order.' : '') };
      return { used: 2, kind: 'good', text: 'Country and city used.' + (use.order ? ' ORDER BY age is free, because inside one country and city the index is sorted by age.' : '') };
    }

    ui.onAct(function (act) {
      if (act.indexOf('u:') === 0) {
        const k = act.slice(2);
        use[k] = !use[k];
        if (k === 'ageEq' && use.ageEq) use.ageRange = false;
        if (k === 'ageRange' && use.ageRange) use.ageEq = false;
        const r = composite();
        ui.log(r.text, r.kind);
        draw();
      }
    });
    ui.onInput(function (k, el) { if (k === 'exp') { exp = +el.value; K.setOut(root, 'exp', exp); draw(); } });
    draw();
  }
});

/* ---------- Connection pool ---------- */
LAB('pool', {
  group: 'db',
  title: 'Connection pool: waiting, timeouts and leaks',
  short: 'Tune pool size, traffic and query time; then leak connections and watch the app freeze.',
  lessons: ['db-pool'],
  k: 'A taxi stand with 10 taxis. Passengers take a taxi, ride, and bring it back. If rides get slow, a queue forms. If some drivers never come back (a leak), soon there are no taxis at all, even with few passengers.',
  try: [
    'Press Play with the defaults: few requests wait.',
    'Raise query time to 300 ms. The pool is full and requests start queuing, then timing out.',
    'Instead of only raising the pool size, first ask: why is the query slow? Lower query time again.',
    'Turn on "Forget to release on error". Even at low traffic, connections leak one by one until everything times out.'
  ],
  say: 'Little\'s law: connections needed ≈ requests per second × query time. 100 requests per second at 50 ms is about 5 busy connections. When the pool is exhausted, requests wait for pool acquire timeout, so I check query time, long transactions and leaks (a connection not released in finally) before increasing the pool, because the database has its own connection limit across all instances.',
  mount: function (root) {
    let size = 10, rps = 40, qms = 60, leak = false;
    let sim, timer = null;
    const ui = K.shell(root, K.btn('Play', 'play', true) + K.btn('Reset', 'reset') + K.slider('Pool size', 'size', 2, 30, size) + K.slider('Requests/s', 'rps', 5, 200, rps, 5) + K.slider('Query time (ms)', 'qms', 10, 500, qms, 10) + K.check('Forget to release on error (10% of requests)', 'leak', leak));

    function reset() {
      sim = { t: 0, conns: [], queue: [], served: 0, timeouts: 0, waitSum: 0, acc: 0 };
      for (let i = 0; i < 30; i++) sim.conns.push({ busyUntil: 0, leaked: false });
    }

    function tick() {
      const dt = 50;
      sim.t += dt;
      sim.acc += rps * dt / 1000;
      while (sim.acc >= 1) { sim.queue.push({ at: sim.t }); sim.acc -= 1; }
      const live = sim.conns.slice(0, size);
      // time out requests that waited more than 1 s for a connection
      const before = sim.queue.length;
      sim.queue = sim.queue.filter(r => sim.t - r.at < 1000);
      const timedOut = before - sim.queue.length;
      if (timedOut) { sim.timeouts += timedOut; if (sim.timeouts % 20 < timedOut) ui.log(timedOut + ' request(s) gave up after waiting 1 s for a connection: "timeout acquiring connection".', 'bad'); }
      live.forEach(c => {
        if (c.leaked || c.busyUntil > sim.t) return;
        const r = sim.queue.shift();
        if (!r) return;
        sim.waitSum += sim.t - r.at;
        sim.served += 1;
        c.busyUntil = sim.t + qms * (0.7 + Math.random() * 0.6);
        if (leak && Math.random() < 0.1) { c.leaked = true; ui.log('A request hit an error and its code never called release(). One connection is now lost for good.', 'warn'); }
      });
      draw();
    }

    function draw() {
      const live = sim.conns.slice(0, size);
      const busy = live.filter(c => !c.leaked && c.busyUntil > sim.t).length;
      const leaked = live.filter(c => c.leaked).length;
      const need = rps * qms / 1000;
      const avgWait = sim.served ? sim.waitSum / sim.served : 0;
      ui.stage.innerHTML = '<div class="stats">' + K.stat('connections needed (rps × time)', need.toFixed(1), need > size ? 'bad' : '') + K.stat('busy now', busy + ' / ' + size) + K.stat('leaked', leaked, leaked ? 'bad' : '') +
        K.stat('waiting in line', sim.queue.length, sim.queue.length > 5 ? 'bad' : '') + K.stat('average wait', Math.round(avgWait) + ' ms', avgWait > 100 ? 'bad' : 'good') + K.stat('timeouts', sim.timeouts, sim.timeouts ? 'bad' : 'good') + '</div>' +
        '<span class="lbl" style="margin-top:12px">Pool</span><div class="slots">' + live.map(c => '<span class="slot ' + (c.leaked ? 'leak' : c.busyUntil > sim.t ? 'busy' : '') + '" title="' + (c.leaked ? 'leaked' : c.busyUntil > sim.t ? 'busy' : 'idle') + '"></span>').join('') + '</div>' +
        '<span class="lbl" style="margin-top:12px">Requests waiting for a connection</span><div class="slots">' + sim.queue.slice(0, 80).map(() => '<span class="slot wait"></span>').join('') + (sim.queue.length > 80 ? ' +' + (sim.queue.length - 80) : '') + '</div>' +
        '<p class="muted" style="margin-top:8px">Green: in use. Grey: idle. Red: leaked. Orange: a request waiting. Simulated time ' + (sim.t / 1000).toFixed(1) + ' s.</p>';
    }

    function setPlay(on) {
      if (on && !timer) { timer = K.every(tick, 50); root.querySelector('[data-act=play]').textContent = 'Pause'; }
      if (!on && timer) { K.stop(timer); timer = null; root.querySelector('[data-act=play]').textContent = 'Play'; }
    }

    ui.onAct(function (act) {
      if (act === 'play') setPlay(!timer);
      if (act === 'reset') { reset(); ui.clearLog(); draw(); }
    });
    ui.onInput(function (k, el) {
      if (k === 'leak') { leak = el.checked; return; }
      const v = +el.value;
      if (k === 'size') size = v;
      if (k === 'rps') rps = v;
      if (k === 'qms') qms = v;
      K.setOut(root, k, v);
      draw();
    });
    reset();
    draw();
  }
});

/* ---------- LSM tree ---------- */
LAB('lsm', {
  group: 'db',
  title: 'LSM tree: fast writes with memtables, SSTables and Bloom filters',
  short: 'Write keys, flush sorted files, read through Bloom filters, then compact.',
  lessons: ['db-internals'],
  k: 'A busy shop owner jots every sale in a notebook as it happens (fast). When a page fills, he copies it out neatly in sorted order and files it. To find a sale he checks the notebook, then the newest files first. Every night he merges old files into one big sorted file.',
  try: [
    'Press "Write 4 keys" a few times. Each time the memtable fills, it is flushed as a new sorted SSTable.',
    'Write a key you already wrote (type it): both versions exist until compaction; reads take the newest.',
    'Delete a key: a tombstone is written, nothing is erased yet.',
    'Read a key that does not exist: Bloom filters skip most files without opening them.',
    'Press Compact: files merge like merge sort, old versions and tombstones disappear.'
  ],
  say: 'An LSM tree turns random writes into sequential ones: writes go to a write-ahead log and an in-memory sorted memtable, which is flushed as an immutable sorted SSTable. Reads check the memtable then SSTables newest first, using per-file Bloom filters to skip files. Background compaction merges files and drops overwritten values and tombstones. Cassandra, RocksDB and ScyllaDB work this way; the cost is read and write amplification.',
  mount: function (root) {
    const CAP = 4;
    const BITS = 24;
    let mem, tables, reads, skipped, nextVal;
    const ui = K.shell(root, '<label class="sl">Key <input type="text" data-in="key" value="k7" style="width:5em"></label>' +
      K.btn('Write', 'put', true) + K.btn('Delete', 'del') + K.btn('Read', 'get') + K.btn('Write 4 keys', 'rand') + K.btn('Compact', 'compact') + K.btn('Reset', 'reset'));
    let keyIn = 'k7';

    function reset() { mem = new Map(); tables = []; reads = 0; skipped = 0; nextVal = 1; }
    function bloomBits(key) { return [K.hash(key) % BITS, K.hash(key + '#') % BITS]; }

    function flush() {
      const entries = Array.from(mem.entries()).sort((a, b) => a[0] < b[0] ? -1 : 1);
      const bits = new Array(BITS).fill(0);
      entries.forEach(e => bloomBits(e[0]).forEach(b => { bits[b] = 1; }));
      tables.unshift({ id: tables.length + 1, rows: entries, bits: bits });
      mem = new Map();
      ui.log('Memtable full: flushed as SSTable #' + tables[0].id + ', sorted by key, written in one sequential write and never changed again.');
    }

    function put(key, val) {
      mem.set(key, val);
      if (mem.size >= CAP) flush();
    }

    function get(key) {
      if (mem.has(key)) { const v = mem.get(key); ui.log('Read ' + key + ': found in the memtable (memory) → ' + (v === null ? 'tombstone, so "not found"' : v) + '.', 'good'); return; }
      let checked = 0;
      for (const t of tables) {
        const maybe = bloomBits(key).every(b => t.bits[b]);
        if (!maybe) { skipped += 1; ui.log('SSTable #' + t.id + ': Bloom filter says "definitely not here", file skipped.'); continue; }
        checked += 1; reads += 1;
        const row = t.rows.find(r => r[0] === key);
        if (row) { ui.log('SSTable #' + t.id + ': Bloom says "maybe", binary search finds it → ' + (row[1] === null ? 'tombstone, so "not found"' : row[1]) + '. Older files are not checked: newest wins.', 'good'); return; }
        ui.log('SSTable #' + t.id + ': Bloom said "maybe" but the key is not there (a false positive). One wasted disk read.', 'warn');
      }
      ui.log('Read ' + key + ': not found anywhere. Disk reads: ' + checked + ' of ' + tables.length + ' files.', checked ? '' : 'good');
    }

    function compact() {
      if (tables.length < 2) { ui.log('Need at least two SSTables to compact.'); return; }
      const merged = new Map();
      tables.slice().reverse().forEach(t => t.rows.forEach(r => merged.set(r[0], r[1]))); // oldest first, newer overwrite
      let dropped = 0;
      const rows = [];
      Array.from(merged.keys()).sort().forEach(k => { const v = merged.get(k); if (v === null) dropped += 1; else rows.push([k, v]); });
      const before = tables.reduce((s, t) => s + t.rows.length, 0);
      const bits = new Array(BITS).fill(0);
      rows.forEach(e => bloomBits(e[0]).forEach(b => { bits[b] = 1; }));
      tables = [{ id: 'C', rows: rows, bits: bits }];
      ui.log('Compaction merged ' + before + ' rows into ' + rows.length + ': old versions removed, ' + dropped + ' tombstone(s) and their deleted keys dropped. Reads now check one file.', 'good');
    }

    function draw() {
      const memRows = Array.from(mem.entries()).sort((a, b) => a[0] < b[0] ? -1 : 1);
      const row = r => '<span class="tok' + (r[1] === null ? ' hot' : '') + '">' + r[0] + '=' + (r[1] === null ? '✝' : r[1]) + '</span>';
      ui.stage.innerHTML = '<div class="stats">' + K.stat('SSTables on disk', tables.length) + K.stat('disk reads so far', reads) + K.stat('files skipped by Bloom filters', skipped, 'good') + '</div>' +
        '<div class="cols" style="margin-top:12px"><div class="col"><h5>Memtable (RAM, ' + mem.size + '/' + CAP + ')</h5>' + (memRows.length ? memRows.map(row).join('') : '<span class="muted">empty</span>') + '</div>' +
        '<div class="col" style="grid-column:span 2"><h5>SSTables on disk, newest first</h5>' + (tables.length ? tables.map(t => '<div class="sst"><b>#' + t.id + '</b> ' + t.rows.map(row).join('') + '<div class="bloom" title="Bloom filter bits">' + t.bits.map(b => '<i class="' + (b ? 'on' : '') + '"></i>').join('') + '</div></div>').join('') : '<span class="muted">none yet</span>') + '</div></div>' +
        '<p class="muted" style="margin-top:8px">✝ = tombstone (a delete marker). The row of little squares under each file is its Bloom filter.</p>';
    }

    ui.onAct(function (act) {
      const key = (keyIn || '').trim().slice(0, 6) || 'k1';
      if (act === 'put') { const v = 'v' + nextVal++; put(key, v); ui.log('Write ' + key + '=' + v + ': appended to the log and put in the memtable. No disk seek.'); }
      if (act === 'del') { put(key, null); ui.log('Delete ' + key + ': writes a tombstone. The old value stays in older files until compaction.'); }
      if (act === 'get') get(key);
      if (act === 'rand') { for (let i = 0; i < 4; i++) { const k = 'k' + (1 + Math.floor(Math.random() * 12)); put(k, 'v' + nextVal++); } ui.log('Wrote 4 random keys.'); }
      if (act === 'compact') compact();
      if (act === 'reset') { reset(); ui.clearLog(); }
      draw();
    });
    ui.onInput(function (k, el) { if (k === 'key') keyIn = el.value; });
    reset();
    draw();
  }
});
