/* Labs: low-level design */

/* ---------- Vending machine state machine ---------- */
LAB('vending', {
  group: 'lld',
  title: 'Vending machine: the State pattern',
  short: 'Press buttons in any order. Each state decides which actions are allowed.',
  lessons: ['lld-state', 'lld-patterns-b'],
  k: 'A vending machine behaves differently depending on its mood: when idle it only wants money, after money it wants a choice, while dropping a snack it ignores everything. Each mood is a "state", and each state has its own rules.',
  try: [
    'Press "Select Chips" first: the Idle state refuses, politely.',
    'Insert ₹10, then ₹10 again, then select Chips (₹15): you get change.',
    'Insert ₹10, select Cola (₹25): not enough money, the state stays HasMoney.',
    'Insert money and Cancel: refund. Then buy the last Cola twice to reach SoldOut.',
    'Read the code panel: each state is a small class, and the machine just delegates to its current state.'
  ],
  say: 'Instead of a big switch on status in every method, I model each state as a class implementing the same interface (insertCoin, select, cancel, dispense). The machine holds a reference to the current state and delegates; states decide the next state. Adding a state such as Maintenance means one new class, not edits to every method. I also keep an explicit transition table so invalid actions are rejected and easy to test.',
  mount: function (root) {
    const PRICE = { Chips: 15, Cola: 25, Candy: 10 };
    let st;
    const ui = K.shell(root, K.btn('Insert ₹5', 'c:5') + K.btn('Insert ₹10', 'c:10') + K.btn('Select Chips ₹15', 's:Chips', true) + K.btn('Select Cola ₹25', 's:Cola', true) + K.btn('Select Candy ₹10', 's:Candy', true) + K.btn('Cancel', 'cancel') + K.btn('Reset', 'reset'));
    function reset() { st = { state: 'Idle', balance: 0, stock: { Chips: 2, Cola: 1, Candy: 3 }, tray: [] }; }
    const total = () => Object.keys(st.stock).reduce((a, k) => a + st.stock[k], 0);

    const STATES = {
      Idle: {
        coin: a => { st.balance += a; st.state = 'HasMoney'; return ['Idle → HasMoney. Balance ₹' + st.balance + '.', 'good']; },
        select: () => ['Idle: insert money first. Request ignored.', 'warn'],
        cancel: () => ['Idle: nothing to cancel.', '']
      },
      HasMoney: {
        coin: a => { st.balance += a; return ['HasMoney: balance now ₹' + st.balance + '.', '']; },
        select: item => {
          if (!st.stock[item]) return [item + ' is out of stock. Pick something else or cancel.', 'warn'];
          if (st.balance < PRICE[item]) return ['Not enough: ' + item + ' costs ₹' + PRICE[item] + ', balance ₹' + st.balance + '. Still HasMoney.', 'warn'];
          st.state = 'Dispensing';
          const change = st.balance - PRICE[item];
          st.stock[item] -= 1;
          st.balance = 0;
          st.tray.unshift(item + (change ? ' + ₹' + change + ' change' : ''));
          const next = total() ? 'Idle' : 'SoldOut';
          st.state = next;
          return ['HasMoney → Dispensing → ' + next + ': dropped ' + item + (change ? ' and ₹' + change + ' change' : '') + '.', 'good'];
        },
        cancel: () => { const r = st.balance; st.balance = 0; st.state = 'Idle'; st.tray.unshift('refund ₹' + r); return ['HasMoney → Idle: refunded ₹' + r + '.', 'good']; }
      },
      SoldOut: {
        coin: a => { st.tray.unshift('returned ₹' + a); return ['SoldOut: coin returned straight away.', 'warn']; },
        select: () => ['SoldOut: nothing to sell.', 'warn'],
        cancel: () => ['SoldOut: nothing to cancel.', '']
      }
    };

    function draw() {
      const names = ['Idle', 'HasMoney', 'Dispensing', 'SoldOut'];
      ui.stage.innerHTML = '<div class="cbrow">' + names.map(n => '<div class="cbs' + (st.state === n ? ' on' : '') + '">' + n + '</div>').join('<span class="arrow">→</span>') + '</div>' +
        '<div class="stats" style="margin-top:12px">' + K.stat('balance', '₹' + st.balance) + Object.keys(st.stock).map(k => K.stat(k + ' left', st.stock[k], st.stock[k] ? '' : 'bad')).join('') + '</div>' +
        '<div class="split" style="margin-top:12px"><div><span class="lbl">Tray</span><div class="console">' + (st.tray.length ? st.tray.slice(0, 5).map(K.esc).join('<br>') : '<span class="muted">empty</span>') + '</div></div>' +
        '<div><span class="lbl">The code idea (TypeScript)</span><pre><code>' + K.esc('interface State {\n  insertCoin(m: Machine, amount: number): void;\n  select(m: Machine, item: string): void;\n  cancel(m: Machine): void;\n}\n\nclass Machine {\n  state: State = new IdleState();\n  insertCoin(a: number) { this.state.insertCoin(this, a); }\n  select(item: string)  { this.state.select(this, item); }\n}\n// current: ' + st.state + 'State') + '</code></pre></div></div>';
    }

    ui.onAct(function (act) {
      const s = STATES[st.state];
      let r;
      if (act.indexOf('c:') === 0) r = s.coin(+act.slice(2));
      if (act.indexOf('s:') === 0) r = s.select(act.slice(2));
      if (act === 'cancel') r = s.cancel();
      if (act === 'reset') { reset(); ui.clearLog(); }
      if (r) ui.log(r[0], r[1]);
      draw();
    });
    reset();
    draw();
  }
});

/* ---------- Seat booking ---------- */
LAB('seat', {
  group: 'lld',
  title: 'Seat booking: holds, expiry and double booking',
  short: 'Two people want the same seat. Try it with no locking, then with a hold that expires.',
  lessons: ['lld-booking', 'db-locks'],
  k: 'At a cinema counter, two people point at the same seat on two screens. Without a rule, both pay and both turn up. With a rule, the first person gets a 5-minute "hold" tag on the seat; the second sees it is taken. If the first never pays, the tag falls off and the seat is free again.',
  try: [
    'Mode "Check, then book": Asha and Ravi both tap seat C4 before either pays. Both payments succeed: double booking.',
    'Mode "Hold with expiry": Ravi\'s hold on C4 is refused because Asha holds it.',
    'Asha holds a seat and does not pay; press "+2 min" three times. The hold expires and Ravi can take it.',
    'Asha holds, the hold expires, Ravi takes it, then Asha\'s late payment arrives: it is rejected and refunded, because the payment checks that she still owns the hold.'
  ],
  say: 'I make the database the referee: seat rows with status AVAILABLE, HELD or BOOKED plus held_by and held_until, and a hold is a conditional UPDATE ... WHERE status = AVAILABLE OR held_until < now(), checking rows affected (or SET NX with a TTL in Redis). Booking confirms only if the hold is still mine and unexpired, inside a transaction; a booked_seats table with (show_id, seat_id) as primary key is the final guard. Expired holds are released lazily or by a sweeper, and a late payment is refunded.',
  mount: function (root) {
    const HOLD = 5;
    let mode = 'naive', st;
    const ROWS = ['A', 'B', 'C'], COLS = 6;
    const ui = K.shell(root, K.seg('m', [['naive', 'Check, then book'], ['hold', 'Hold with expiry']], mode) +
      K.seg('who', [['Asha', 'Acting as Asha'], ['Ravi', 'Acting as Ravi']], 'Asha') + K.btn('Pay for my seats', 'pay', true) + K.btn('+2 min', 'time') + K.btn('Reset', 'reset'));
    let who = 'Asha';

    function reset() {
      st = { now: 0, seats: {}, picked: { Asha: [], Ravi: [] }, bookings: [], refunds: 0 };
      ROWS.forEach(r => { for (let c = 1; c <= COLS; c++) st.seats[r + c] = { status: 'free', by: null, until: 0 }; });
      st.seats.A1.status = 'booked'; st.seats.A1.by = 'someone';
      st.seats.B3.status = 'booked'; st.seats.B3.by = 'someone';
    }

    function expire() {
      Object.keys(st.seats).forEach(k => { const s = st.seats[k]; if (s.status === 'held' && s.until <= st.now) { s.status = 'free'; ui.log('Hold on ' + k + ' by ' + s.by + ' expired at minute ' + st.now + '. The seat is free again.', 'warn'); s.by = null; } });
    }

    function tap(seat) {
      const s = st.seats[seat];
      if (mode === 'naive') {
        if (s.status === 'booked') { ui.log(seat + ' shows as booked.', 'warn'); return; }
        if (st.picked[who].indexOf(seat) < 0) st.picked[who].push(seat);
        ui.log(who + ' sees ' + seat + ' as free and adds it to the cart. Nothing is reserved yet.');
        return;
      }
      expire();
      if (s.status === 'booked') { ui.log(seat + ' is already booked.', 'warn'); return; }
      if (s.status === 'held' && s.by !== who) { ui.log(who + ' tries to hold ' + seat + ': UPDATE ... WHERE status = AVAILABLE changed 0 rows. ' + s.by + ' holds it until minute ' + s.until + '.', 'good'); return; }
      s.status = 'held'; s.by = who; s.until = st.now + HOLD;
      if (st.picked[who].indexOf(seat) < 0) st.picked[who].push(seat);
      ui.log(who + ' holds ' + seat + ' until minute ' + s.until + ' (1 row changed).', 'good');
    }

    function pay() {
      const mine = st.picked[who];
      if (!mine.length) { ui.log(who + ' has no seats selected.'); return; }
      if (mode === 'naive') {
        mine.forEach(seat => {
          const s = st.seats[seat];
          const already = s.status === 'booked';
          s.status = 'booked';
          st.bookings.push(seat + ' → ' + who);
          ui.log(who + ' pays and the code writes a booking for ' + seat + (already ? '. But it was already booked by ' + s.by + ' a moment ago. Two tickets, one seat.' : '.'), already ? 'bad' : '');
          s.by = s.by && already ? s.by + ' and ' + who : who;
        });
      } else {
        expire();
        mine.forEach(seat => {
          const s = st.seats[seat];
          if (s.status === 'held' && s.by === who && s.until > st.now) {
            s.status = 'booked';
            st.bookings.push(seat + ' → ' + who);
            ui.log(who + '\'s payment confirms ' + seat + ': the hold is still theirs and unexpired. Booked.', 'good');
          } else {
            st.refunds += 1;
            ui.log(who + '\'s payment for ' + seat + ' arrived but the hold is gone (' + (s.status === 'free' ? 'expired' : 'now ' + s.status + ' by ' + s.by) + '). Booking rejected, payment refunded automatically.', 'warn');
          }
        });
      }
      st.picked[who] = [];
    }

    function draw() {
      const grid = ROWS.map(r => '<div class="seatrow"><b>' + r + '</b>' + Array.from({ length: COLS }, (_, i) => {
        const k = r + (i + 1);
        const s = st.seats[k];
        const mine = st.picked.Asha.indexOf(k) >= 0 ? 'A' : st.picked.Ravi.indexOf(k) >= 0 ? 'R' : '';
        const label = s.status === 'held' ? s.by[0] + ' ' + Math.max(0, s.until - st.now) + 'm' : s.status === 'booked' ? '✕' : mine || '';
        return '<button type="button" class="seatb ' + s.status + (mine ? ' mine' : '') + '" data-act="t:' + k + '" aria-label="Seat ' + k + ' ' + s.status + '">' + k + '<small>' + label + '</small></button>';
      }).join('') + '</div>').join('');
      const doubles = st.bookings.length - new Set(st.bookings.map(b => b.split(' ')[0])).size;
      ui.stage.innerHTML = '<div class="split"><div><span class="lbl">Screen this way · minute ' + st.now + '</span><div class="seats">' + grid + '</div><p class="muted">Green: free. Yellow: held (initial + minutes left). Grey ✕: booked. Outlined: in someone\'s cart.</p></div>' +
        '<div><div class="stats">' + K.stat('bookings', st.bookings.length) + K.stat('seats sold twice', doubles, doubles ? 'bad' : 'good') + K.stat('late payments refunded', st.refunds, st.refunds ? 'warn' : '') + '</div>' +
        '<p class="muted" style="margin-top:8px">Asha\'s cart: ' + (st.picked.Asha.join(', ') || 'empty') + ' · Ravi\'s cart: ' + (st.picked.Ravi.join(', ') || 'empty') + '</p></div></div>';
    }

    ui.onAct(function (act) {
      if (act.indexOf('m:') === 0) { mode = act.slice(2); K.setSeg(root, 'm', mode); reset(); ui.clearLog(); }
      if (act.indexOf('who:') === 0) { who = act.slice(4); K.setSeg(root, 'who', who); }
      if (act.indexOf('t:') === 0) tap(act.slice(2));
      if (act === 'pay') pay();
      if (act === 'time') { st.now += 2; ui.log('Time passes: minute ' + st.now + '.'); if (mode === 'hold') expire(); }
      if (act === 'reset') { reset(); ui.clearLog(); }
      draw();
    });
    reset();
    draw();
  }
});

/* ---------- Payment state machine with webhooks ---------- */
LAB('payment-sm', {
  group: 'lld',
  title: 'Payment state machine vs late and duplicate webhooks',
  short: 'Send webhooks in the wrong order or twice. Compare "status = event" with guarded transitions.',
  lessons: ['lld-payments', 'sd-payments', 'be-idem', 'lld-state'],
  k: 'A parcel tracking page. If a delayed "out for delivery" message arrives after "delivered", a careless page would go backwards. A careful page knows delivered is final and ignores anything older.',
  try: [
    'Naive mode: press Authorized, Captured, then the late "Failed". The payment shows FAILED although the money was taken.',
    'Guarded mode: same sequence. The late Failed is rejected because CAPTURED → FAILED is not an allowed move.',
    'Press "Repeat last webhook": guarded mode skips it by event id, naive mode processes it again (imagine sending a second receipt or a second loyalty credit).',
    'Partial refunds: two refund events of ₹200 on a ₹500 payment, then a third: the guard refuses refunding more than was captured.'
  ],
  say: 'I store payment status as an explicit state machine with an allowed-transitions table, and apply a webhook with a conditional UPDATE ... WHERE status IN (allowed previous states), so out-of-order events cannot move it backwards. Each provider event id is stored with a unique constraint so duplicates are no-ops. If an event looks out of order I fetch the current status from the provider instead of trusting the payload, and refunds are checked against the captured amount.',
  mount: function (root) {
    const ALLOWED = {
      CREATED: ['PENDING', 'FAILED'],
      PENDING: ['AUTHORIZED', 'CAPTURED', 'FAILED'],
      AUTHORIZED: ['CAPTURED', 'VOIDED', 'FAILED'],
      CAPTURED: ['PARTIALLY_REFUNDED', 'REFUNDED'],
      PARTIALLY_REFUNDED: ['PARTIALLY_REFUNDED', 'REFUNDED'],
      REFUNDED: [], FAILED: [], VOIDED: []
    };
    const EV = { pending: 'PENDING', authorized: 'AUTHORIZED', captured: 'CAPTURED', failed: 'FAILED', refund: 'REFUND' };
    let guarded = false, st;
    const ui = K.shell(root, K.seg('g', [['off', 'Naive: status = event'], ['on', 'Guarded state machine']], 'off') +
      K.btn('payment.pending', 'e:pending') + K.btn('payment.authorized', 'e:authorized') + K.btn('payment.captured', 'e:captured') + K.btn('payment.failed (late)', 'e:failed') + K.btn('refund ₹200', 'e:refund') + K.btn('Repeat last webhook', 'dup') + K.btn('Reset', 'reset'));

    function reset() { st = { status: 'CREATED', amount: 500, captured: 0, refunded: 0, seen: new Set(), next: 1, last: null, history: ['CREATED'], effects: 0 }; }

    function apply(ev, id) {
      const label = 'Webhook ' + id + ' (' + ev + ')';
      if (guarded && st.seen.has(id)) { ui.log(label + ': event id already processed → 200 OK, nothing changes.', 'good'); return; }
      st.seen.add(id);
      st.last = { ev: ev, id: id };
      let target = EV[ev];
      if (ev === 'refund') {
        if (guarded && st.refunded + 200 > st.captured) { ui.log(label + ': would refund ₹' + (st.refunded + 200) + ' of ₹' + st.captured + ' captured. Rejected.', 'good'); return; }
        target = st.refunded + 200 >= st.amount ? 'REFUNDED' : 'PARTIALLY_REFUNDED';
      }
      if (guarded && ALLOWED[st.status].indexOf(target) < 0) {
        ui.log(label + ': ' + st.status + ' → ' + target + ' is not an allowed transition. Ignored (and logged; if in doubt, ask the provider for the true status).', 'good');
        return;
      }
      const before = st.status;
      st.status = target;
      if (ev === 'captured') { st.captured = st.amount; st.effects += 1; }
      if (ev === 'refund') st.refunded += 200;
      st.history.push(target);
      const wrong = before === 'CAPTURED' && target === 'FAILED' || (before === 'REFUNDED' && target !== 'REFUNDED');
      ui.log(label + ': ' + before + ' → ' + target + (ev === 'captured' ? '. Receipt email and loyalty points sent.' : '.') + (wrong ? ' The customer paid but your system now says the payment failed: support calls, maybe a second charge attempt.' : ''), wrong ? 'bad' : ev === 'captured' && st.effects > 1 ? 'bad' : '');
      if (ev === 'captured' && st.effects > 1) ui.log('Side effects ran ' + st.effects + ' times: a second receipt and double loyalty points.', 'bad');
    }

    function draw() {
      const states = ['CREATED', 'PENDING', 'AUTHORIZED', 'CAPTURED', 'PARTIALLY_REFUNDED', 'REFUNDED', 'FAILED'];
      ui.stage.innerHTML = '<div class="cbrow wrap">' + states.map(s => '<div class="cbs' + (st.status === s ? ' on' : '') + (s === 'FAILED' && st.status === 'FAILED' && st.captured ? ' bad' : '') + '">' + s + '</div>').join('') + '</div>' +
        '<div class="stats" style="margin-top:12px">' + K.stat('status', st.status, st.status === 'FAILED' && st.captured ? 'bad' : '') + K.stat('captured', '₹' + st.captured) + K.stat('refunded', '₹' + st.refunded, st.refunded > st.captured ? 'bad' : '') + K.stat('receipt side effects', st.effects, st.effects > 1 ? 'bad' : '') + '</div>' +
        '<p class="muted" style="margin-top:8px">History: ' + st.history.join(' → ') + '</p>' +
        (guarded ? '<pre><code>' + K.esc("UPDATE payments SET status = 'CAPTURED'\nWHERE id = $1 AND status IN ('PENDING', 'AUTHORIZED');\n-- 0 rows changed: not allowed from the current state") + '</code></pre>' : '');
    }

    ui.onAct(function (act) {
      if (act.indexOf('g:') === 0) { guarded = act === 'g:on'; K.setSeg(root, 'g', act.slice(2)); reset(); ui.clearLog(); }
      if (act.indexOf('e:') === 0) apply(act.slice(2), 'evt_' + st.next++);
      if (act === 'dup') { if (st.last) apply(st.last.ev, st.last.id); else ui.log('No webhook yet.'); }
      if (act === 'reset') { reset(); ui.clearLog(); }
      draw();
    });
    reset();
    draw();
  }
});

/* ---------- Elevator scheduling ---------- */
LAB('elevator', {
  group: 'lld',
  title: 'Elevator: first-come-first-served vs SCAN',
  short: 'Add floor requests and compare how far the lift travels with each strategy.',
  lessons: ['lld-state', 'lld-patterns-b'],
  k: 'A lift that goes wherever the next person pressed, up, down, up, down, wastes time. A smart lift keeps going in one direction, picking everyone up on the way, then turns around, like a bus on a route.',
  try: [
    'Use "Random 6 requests" and compare total floors travelled for both strategies.',
    'Tap floors yourself: 9, 1, 8, 2. FCFS zig-zags; SCAN sweeps up, then down.',
    'Notice the design: the scheduling rule is a Strategy you can swap without touching the Elevator class.'
  ],
  say: 'In the LLD I separate the Elevator (state: floor, direction, doors) from a pluggable scheduling Strategy. FCFS is simple but zig-zags. SCAN, the elevator algorithm, serves requests in the current direction then reverses, cutting travel and wait time; LOOK reverses at the last request instead of the top floor. With several lifts, a dispatcher assigns each hall call to the lift with the lowest estimated arrival time.',
  mount: function (root) {
    let start = 5, reqs = [];
    const ui = K.shell(root, '<span class="seg">' + Array.from({ length: 10 }, (_, i) => '<button type="button" class="chip" data-act="f:' + i + '">' + i + '</button>').join('') + '</span>' + K.btn('Random 6 requests', 'rand', true) + K.btn('Clear', 'clear'));

    function fcfs() { const path = [start]; reqs.forEach(r => path.push(r)); return path; }
    function scan() {
      const up = reqs.filter(r => r >= start).sort((a, b) => a - b);
      const down = reqs.filter(r => r < start).sort((a, b) => b - a);
      return [start].concat(up, down);
    }
    function dist(p) { let d = 0; for (let i = 1; i < p.length; i++) d += Math.abs(p[i] - p[i - 1]); return d; }

    function chart(path, color) {
      const W = 300, H = 200;
      const x = i => 20 + i * ((W - 40) / Math.max(1, path.length - 1));
      const y = f => H - 15 - f * ((H - 30) / 9);
      let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="elev" role="img" aria-label="Lift path">';
      for (let f = 0; f <= 9; f++) s += '<line x1="15" x2="' + (W - 10) + '" y1="' + y(f) + '" y2="' + y(f) + '" stroke="currentColor" stroke-opacity=".1"/><text x="2" y="' + (y(f) + 4) + '" font-size="10" fill="currentColor">' + f + '</text>';
      s += '<polyline fill="none" stroke="' + color + '" stroke-width="3" points="' + path.map((f, i) => x(i) + ',' + y(f)).join(' ') + '"/>';
      path.forEach((f, i) => { s += '<circle cx="' + x(i) + '" cy="' + y(f) + '" r="4" fill="' + color + '"/>'; });
      return s + '</svg>';
    }

    function draw() {
      const a = fcfs(), b = scan();
      ui.stage.innerHTML = '<p class="muted" style="margin:0 0 8px">Lift starts at floor ' + start + '. Requests in the order pressed: ' + (reqs.join(', ') || 'none yet') + '.</p>' +
        '<div class="split"><div><h5>First come, first served · ' + dist(a) + ' floors</h5>' + chart(a, '#d63c22') + '</div><div><h5>SCAN (keep direction, then reverse) · ' + dist(b) + ' floors</h5>' + chart(b, '#00a862') + '</div></div>' +
        '<pre><code>' + K.esc('interface SchedulingStrategy {\n  nextStop(current: number, direction: "UP" | "DOWN", pending: number[]): number;\n}\nclass Elevator {\n  constructor(private strategy: SchedulingStrategy) {}\n}') + '</code></pre>';
    }

    ui.onAct(function (act) {
      if (act.indexOf('f:') === 0) { const f = +act.slice(2); if (f !== start && reqs.indexOf(f) < 0) reqs.push(f); }
      if (act === 'rand') { reqs = []; while (reqs.length < 6) { const f = Math.floor(Math.random() * 10); if (f !== start && reqs.indexOf(f) < 0) reqs.push(f); } }
      if (act === 'clear') reqs = [];
      if (reqs.length) ui.log('FCFS travels ' + dist(fcfs()) + ' floors, SCAN ' + dist(scan()) + '.', dist(scan()) < dist(fcfs()) ? 'good' : '');
      draw();
    });
    draw();
  }
});
