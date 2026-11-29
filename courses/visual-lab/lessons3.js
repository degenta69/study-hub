/* Visual Lab, part 3: project case studies. These are the CORRECT versions of real KanzPay flows,
   with every failure case handled. They are teaching designs, not a copy of production code. */
(function () {
  'use strict';
  /* play a scripted sequence: each item may send a packet along a path, then the next starts */
  function play(ctx, seq, opts) {
    opts = opts || {};
    var i = 0, run = ctx.sim.run = (ctx.sim.run || 0) + 1;
    function step() {
      if (ctx.sim.run !== run) return;
      if (i >= seq.length) { if (opts.loop !== false) ctx.later(opts.pause || 2200, function () { if (ctx.sim.run !== run) return; i = 0; if (opts.reset) opts.reset(ctx); step(); }); return; }
      var it = seq[i++];
      if (it.note !== undefined) ctx.note(it.note);
      if (it.state != null && opts.states) ctx.card({ title: opts.title || 'Order state', icon: 'list', rows: opts.states, hi: it.state });
      if (it.card) ctx.card(it.card);
      if (it.chips) for (var k in it.chips) ctx.chip(k, it.chips[k][0], it.chips[k][1]);
      if (it.fn) it.fn(ctx);
      if (it.p) ctx.send(it.p, it.k || 'req', function () { if (it.fx) ctx.fx(it.fx[0], it.fx[1]); if (it.after) it.after(ctx); ctx.later(it.gap || 180, step); }, it.speed || 1);
      else ctx.later(it.d || 700, step);
    }
    step();
  }

  /* ===================== GOLD BUY ===================== */
  var BUY = ['QUOTED · price locked', 'PENDING_PAYMENT', 'PAYMENT_CAPTURED', 'CONFIRMING', 'COMPLETED', 'FAILED (not paid)', 'UNKNOWN → status check', 'REFUND_REQUESTED', 'REFUNDED'];
  function buyReset(ctx) { ctx.chip('st', '–'); ctx.chip('lock', '–'); ctx.chip('paid', 'no'); ctx.chip('gold', '0 g'); ctx.chip('ref', '–'); }
  var buyLinks = ['ph-api', 'api-svc', 'svc-vault', 'ph-psp', 'psp-svc', 'svc-db', 'db-wk', 'wk-vault'];
  function B(seq, extraLinks) { return function (ctx) { buyReset(ctx); play(ctx, seq, { states: BUY, reset: buyReset }); }; }
  var Q = [
    { p: ['ph', 'api', 'svc'], note: 'POST /gold/buy/quote { grams: 2 }', state: 0 },
    { p: ['svc', 'vault'], k: 'req', note: 'safegold-service asks SafeGold for price + fee and a 10-minute price lock' },
    { p: ['vault', 'svc', 'api', 'ph'], k: 'ok', chips: { st: ['QUOTED', 'accent'], lock: ['10:00', 'warn'] }, note: 'Quote q_81: 2 g for AED 548.20 (fee included), valid until 10:42' }
  ];
  var ORDER = [
    { p: ['ph', 'api', 'svc'], note: 'POST /gold/buy { quoteId: q_81 }  Idempotency-Key: 7f3c…', state: 1 },
    { p: ['svc', 'db'], k: 'evt', note: 'One transaction: INSERT order (status PENDING_PAYMENT, amount 54820 fils, key 7f3c…)', chips: { st: ['PENDING_PAYMENT', 'accent'] } },
    { p: ['db', 'svc', 'api', 'ph'], k: 'ok', note: 'Returns order o_552 and a PSP payment session' },
    { p: ['ph', 'api', 'svc'], note: 'Double tap: same Idempotency-Key again…' },
    { p: ['svc', 'api', 'ph'], k: 'ok', fx: ['ph', 'ok'], note: '…same order o_552 returned. No second order, no second payment session.' }
  ];
  var PAY = [
    { p: ['ph', 'psp'], note: 'Buyer pays on the PSP’s hosted card page (3-D Secure)', state: 1 },
    { p: ['psp', 'ph'], k: 'ok', note: 'Redirect back to the app: "success" — but the app only shows "processing". A redirect proves nothing.' },
    { p: ['psp', 'svc'], k: 'evt', note: 'Webhook payment.captured arrives, signed with HMAC' },
    { fn: function (ctx) { ctx.fx('svc', 'ok'); }, note: 'Verify signature on the raw body, timestamp within 5 min, amount 54820 + currency AED match order o_552', d: 900 },
    { p: ['svc', 'db'], k: 'evt', note: 'One transaction: store event id (unique), order → PAYMENT_CAPTURED, outbox row "confirm_buy o_552"', state: 2, chips: { st: ['PAYMENT_CAPTURED', 'accent'], paid: ['AED 548.20', 'good'] } },
    { p: ['svc', 'psp'], k: 'ok', note: 'Reply 202 Accepted fast. The slow SafeGold call happens later, from the outbox.' }
  ];
  var CONFIRM = [
    { p: ['db', 'wk'], k: 'evt', note: 'Outbox worker claims "confirm_buy o_552" (FOR UPDATE SKIP LOCKED)', state: 3, chips: { st: ['CONFIRMING', 'accent'] } },
    { p: ['wk', 'vault'], note: 'POST buy-confirm { quoteId: q_81, reference: o_552 } with a 15 s timeout' },
    { p: ['vault', 'wk'], k: 'ok', note: 'SafeGold: confirmed, 2.000 g allocated' },
    { p: ['wk', 'db'], k: 'evt', note: 'One transaction: order → COMPLETED, ledger entries, outbox job done', state: 4, chips: { st: ['COMPLETED', 'good'], gold: ['2.000 g', 'good'] },
      card: { title: 'Ledger (double entry)', icon: 'list', rows: ['DR  customer_cash      548.20', 'CR  safegold_payable   548.20', 'DR  vault: safegold    2.000 g', 'CR  vault: user 552   2.000 g', 'every row has order o_552 as its reference'], hi: 3 } },
    { p: ['wk', 'db', 'svc', 'api', 'ph'], k: 'ok', note: 'Push: "2 g of gold added to your vault"' }
  ];

  var goldBuy = {
    id: 'gold-buy', title: 'Gold buy, done right', module: 'Project case studies', minutes: 12, level: 'Advanced',
    summary: 'The KanzPay gold buy end to end: price lock, idempotent order, PSP payment, signed webhooks, outbox confirm at SafeGold, ledger, and every failure case with its fix.',
    related: { lab: 'payment-sm' }, alt: 'A buyer app talks to the KanzPay API and safegold-service, which locks a price at SafeGold, takes payment through a card PSP, records everything in Postgres and confirms the buy through an outbox worker',
    legend: [['req', 'request'], ['ok', 'response'], ['evt', 'webhook / event / DB write'], ['bad', 'failure']], padRight: 330,
    scene: {
      nodes: [{ id: 'ph', at: [0, 4.6], kind: 'phone', label: 'buyer app' }, { id: 'api', at: [4.2, 4.6], kind: 'server', label: 'KanzPay', sub: 'API' },
        { id: 'svc', at: [8.6, 4.6], kind: 'server', label: 'safegold', sub: 'service', color: 'amber' }, { id: 'psp', at: [8.6, 0.4], kind: 'bank', label: 'Card PSP', sub: 'N-Genius' },
        { id: 'vault', at: [13.6, 2.4], kind: 'vault', label: 'SafeGold', sub: 'UAE' }, { id: 'db', at: [8.6, 9.2], kind: 'db', label: 'Postgres', sub: 'ledger + outbox' }, { id: 'wk', at: [13.6, 7.6], kind: 'worker', label: 'Outbox', sub: 'worker' }],
      links: [{ id: 'ph-api', a: 'ph', b: 'api', label: 'HTTPS' }, { id: 'api-svc', a: 'api', b: 'svc', both: 1 }, { id: 'svc-vault', a: 'svc', b: 'vault', label: 'mTLS', dy: 8 }, { id: 'ph-psp', a: 'ph', b: 'psp', label: 'hosted payment page', dash: 1, dx: -20 },
        { id: 'psp-svc', a: 'psp', b: 'svc', label: 'signed webhook', dx: 74, dy: 8 }, { id: 'svc-db', a: 'svc', b: 'db', label: 'one transaction', dx: -46 }, { id: 'db-wk', a: 'db', b: 'wk', label: 'claim job' }, { id: 'wk-vault', a: 'wk', b: 'vault', label: 'buy-confirm' }, { id: 'wk-psp', a: 'wk', b: 'psp', label: 'refund (same key)', dash: 1, dx: 60, dy: -30 }]
    },
    chips: [{ k: 'st', icon: 'list', label: 'Order', init: '–' }, { k: 'lock', icon: 'clock', label: 'Price lock', init: '–' }, { k: 'paid', icon: 'coin', label: 'Charged', init: 'no' }, { k: 'gold', icon: 'bolt', label: 'Gold credited', init: '0 g' }, { k: 'ref', icon: 'x', label: 'Refund', init: '–' }],
    goals: [['Who does what in a gold buy', 0], ['Quote, price lock and idempotent order', 2], ['Trusting webhooks, not redirects', 3], ['Outbox confirm and the ledger', 5], ['Every failure case and its fix', 10], ['Reconciliation', 11]],
    steps: [
      { t: 'The actors', tag: 'Setup', title: 'Who is involved in buying gold', links: buyLinks.concat(['wk-psp']),
        body: '<p>The <b>buyer app</b> talks only to the <b>KanzPay API</b>. Gold logic lives in <b>safegold-service</b>, which talks to <b>SafeGold</b> (the gold custodian) over mutual TLS and to the <b>card PSP</b> for money. <b>Postgres</b> holds orders, the ledger and an <b>outbox</b>; an <b>outbox worker</b> does the slow calls.</p><p>Two systems outside our control (PSP and SafeGold) must end up agreeing with our database. Every design choice in this lesson serves that.</p>',
        card: { title: 'Order state machine', icon: 'list', rows: BUY } },
      { t: 'Quote', tag: 'Step 1', title: 'Quote and lock the price', links: ['ph-api', 'api-svc', 'svc-vault'],
        body: '<p>Gold moves every second. Before taking money we ask SafeGold for a price <b>and a lock</b> (about 10 minutes). The quote has an id, the grams, the total <b>including fees</b>, and an expiry.</p><p>Store money as integers (fils), never floats.</p>', tip: 'Run independent lookups (fee config, user limits) in parallel with the price call, and give the whole quote request one time budget.', enter: B(Q) },
      { t: 'Create order', tag: 'Step 2', title: 'Create the order, idempotently', links: ['ph-api', 'api-svc', 'svc-db'],
        body: '<p>The app sends an <b>Idempotency-Key</b> generated once per checkout. The order row is inserted with that key under a <b>unique</b> constraint, status <code>PENDING_PAYMENT</code>, the quote id and the amount.</p><p>A double tap or a network retry finds the same row and returns the same order and payment session.</p>', trap: 'Checking "does an order exist?" and then inserting: two requests can both pass the check. Let the unique constraint decide.', enter: B(ORDER) },
      { t: 'Pay', tag: 'Step 3', title: 'Pay on the PSP, believe only the webhook', links: ['ph-psp', 'psp-svc', 'svc-db'],
        body: '<p>The buyer pays on the PSP’s hosted page. The redirect back to the app is <b>not proof</b>: it can be faked, lost or arrive before the money settles.</p><p>The truth is the PSP’s <b>signed webhook</b>. Verify the HMAC on the raw body, check the timestamp, match amount and currency to the order, store the event id as unique, update the order and write an outbox row <b>in one transaction</b>, then reply <code>202</code>.</p>', changed: ['+Order → PAYMENT_CAPTURED', '+Outbox row: confirm_buy'], enter: B(PAY) },
      { t: 'Confirm', tag: 'Step 4', title: 'Confirm at SafeGold from the outbox', links: ['db-wk', 'wk-vault', 'svc-db'],
        body: '<p>The webhook handler never calls SafeGold itself. The <b>outbox worker</b> claims the job and calls <code>buy-confirm</code> with the quote id and <b>our order id as the reference</b>, so a repeated call is recognised by SafeGold.</p><p>Because the outbox row was written in the same transaction as the payment, it cannot be lost: if the worker crashes, the job is claimed again.</p>', enter: B(CONFIRM) },
      { t: 'Ledger', tag: 'Step 5', title: 'Credit the vault with a double-entry ledger', links: ['db-wk', 'wk-vault', 'svc-db', 'api-svc', 'ph-api'],
        body: '<p>On success, one transaction marks the order <code>COMPLETED</code> and writes balanced ledger entries: cash in, money owed to SafeGold, and grams moved into the user’s vault account. Balances are <b>sums of entries</b>, never a number someone overwrites.</p><p>Then notify the user.</p>', enter: B(CONFIRM.slice(2)) },
      { t: 'Not paid', tag: 'Failure', title: 'Declined, abandoned or expired payment', links: ['ph-psp', 'psp-svc', 'svc-db'],
        body: '<p>A <code>payment.failed</code> webhook moves the order to <code>FAILED</code>: no money, no gold, nothing to undo.</p><p>If the buyer just closes the app, no webhook may ever come. A sweeper asks the PSP for the session status after the lock expires and closes the order. The price lock simply lapses at SafeGold.</p>',
        enter: B([{ p: ['ph', 'psp'], state: 1, chips: { st: ['PENDING_PAYMENT', 'accent'] }, note: 'Card declined by the issuer' }, { p: ['psp', 'svc'], k: 'bad', note: 'Webhook payment.failed (signed)' }, { p: ['svc', 'db'], k: 'evt', state: 5, chips: { st: ['FAILED', 'bad'], lock: ['released'] }, note: 'Order → FAILED. Nothing was charged, nothing was bought.' }]) },
      { t: 'Duplicate webhooks', tag: 'Failure', title: 'Duplicate and out-of-order webhooks', links: ['psp-svc', 'svc-db'],
        body: '<p>PSPs deliver <b>at least once</b>, and not always in order. The event id is stored with a unique constraint, so the second delivery is a no-op that still answers <code>200</code>.</p><p>A late <code>payment.failed</code> after <code>PAYMENT_CAPTURED</code> is rejected by the state machine: only listed transitions are allowed, and terminal states never change.</p>',
        card: { title: 'Allowed transitions', icon: 'list', rows: ['PENDING_PAYMENT → PAYMENT_CAPTURED | FAILED', 'PAYMENT_CAPTURED → CONFIRMING', 'CONFIRMING → COMPLETED | UNKNOWN | REFUND_REQUESTED', 'UNKNOWN → COMPLETED | REFUND_REQUESTED', 'REFUND_REQUESTED → REFUNDED', 'anything else: ignore and log'], hi: 0 },
        enter: function (ctx) { buyReset(ctx); play(ctx, [{ p: ['psp', 'svc'], k: 'evt', note: 'payment.captured evt_9 (first delivery)' }, { p: ['svc', 'db'], k: 'evt', chips: { st: ['PAYMENT_CAPTURED', 'accent'] }, note: 'Stored evt_9, order captured' }, { p: ['psp', 'svc'], k: 'evt', note: 'payment.captured evt_9 again (retry)' }, { fn: function (c) { c.fx('svc', 'ok'); }, note: 'evt_9 already stored → 200 OK, nothing changes', d: 1000 }, { p: ['psp', 'svc'], k: 'bad', note: 'Late payment.failed for the same order' }, { fn: function (c) { c.fx('svc', 'evt'); }, note: 'CAPTURED → FAILED is not an allowed transition → ignored, logged for review', d: 1400 }]); } },
      { t: 'SafeGold timeout', tag: 'Failure', title: 'A timeout is UNKNOWN, not failed', links: ['db-wk', 'wk-vault', 'svc-db'],
        body: '<p>The buy-confirm call times out. SafeGold may have allocated the gold and only the reply was lost. Refunding now could give the buyer free gold; retrying blindly with a new reference could buy twice.</p><p>Mark the order <code>UNKNOWN</code> and <b>ask SafeGold for the order status by our reference</b>, with backoff. Completed → finish. Failed → refund. Still pending → leave it and let reconciliation retry. Never refund on "pending".</p>',
        enter: B([{ p: ['db', 'wk'], k: 'evt', state: 3, chips: { st: ['CONFIRMING', 'accent'], paid: ['AED 548.20', 'good'] }, note: 'Worker claims confirm_buy o_552' }, { p: ['wk', 'vault'], note: 'buy-confirm …' }, { fn: function (c) { c.fx('wk', 'bad'); }, state: 6, chips: { st: ['UNKNOWN', 'warn'] }, note: '15 s timeout. Did it happen? We do not know.', d: 1300 }, { p: ['wk', 'vault'], k: 'evt', note: 'GET order status by reference o_552 (retry with backoff)' }, { p: ['vault', 'wk'], k: 'ok', note: 'SafeGold: COMPLETED, 2.000 g' }, { p: ['wk', 'db'], k: 'evt', state: 4, chips: { st: ['COMPLETED', 'good'], gold: ['2.000 g', 'good'] }, note: 'Finish normally: ledger + notify. No refund, no double buy.' }]) },
      { t: 'Rejected → refund', tag: 'Failure', title: 'SafeGold rejects after payment: refund', links: ['db-wk', 'wk-vault', 'wk-psp', 'psp-svc', 'svc-db'],
        body: '<p>The buyer paid, but by then the lock had expired, or SafeGold rejected the order. We hold money for gold we cannot deliver, so we <b>compensate</b>: order → <code>REFUND_REQUESTED</code>, and the outbox worker asks the PSP for a refund with a stable key <code>refund:o_552</code>.</p><p>The refund is complete only when the PSP’s <code>refund.succeeded</code> webhook arrives. Then tell the buyer, with the reason.</p>', trap: 'Re-quoting and buying at the new price without asking: the buyer agreed to a price, not to "whatever it costs now".',
        enter: B([{ p: ['db', 'wk'], k: 'evt', state: 3, chips: { st: ['CONFIRMING', 'accent'], paid: ['AED 548.20', 'good'] }, note: 'Worker claims confirm_buy o_552' }, { p: ['wk', 'vault'], note: 'buy-confirm …' }, { p: ['vault', 'wk'], k: 'bad', state: 7, chips: { st: ['REFUND_REQUESTED', 'bad'] }, note: 'SafeGold: QUOTE_EXPIRED' }, { p: ['wk', 'psp'], k: 'evt', chips: { ref: ['requested', 'warn'] }, note: 'POST refund { amount 54820, key refund:o_552 }' }, { p: ['psp', 'svc'], k: 'evt', note: 'Webhook refund.succeeded' }, { p: ['svc', 'db'], k: 'evt', state: 8, chips: { st: ['REFUNDED', 'warn'], ref: ['AED 548.20', 'good'] }, note: 'Order → REFUNDED, ledger reversal, buyer notified' }]) },
      { t: 'Reconcile', tag: 'Safety net', title: 'Reconciliation catches what slipped through', links: ['db-wk', 'wk-vault', 'wk-psp'],
        body: '<p>Every 15 minutes (and a full pass nightly) a job compares three sources: our orders, the PSP’s captures and refunds, and SafeGold’s orders.</p><p>It finishes stuck <code>UNKNOWN</code> orders, refunds captured payments with no gold, and sends anything strange to an <b>ops queue</b> with the evidence. Bugs and outages will happen; this is how money stays correct anyway.</p>',
        card: { title: 'Reconciliation checks', icon: 'list', rows: ['captured at PSP, no order → alert', 'order COMPLETED, no SafeGold order → alert', 'UNKNOWN older than 5 min → status check', 'REFUND_REQUESTED older than 1 h → retry same key', 'ledger: debits = credits, every day'] },
        enter: function (ctx) { buyReset(ctx); play(ctx, [{ p: ['db', 'wk'], k: 'evt', note: 'Load orders updated in the last window' }, { p: ['wk', 'psp'], k: 'req', note: 'List captures and refunds from the PSP' }, { p: ['psp', 'wk'], k: 'ok' }, { p: ['wk', 'vault'], k: 'req', note: 'List SafeGold orders by reference' }, { p: ['vault', 'wk'], k: 'ok' }, { p: ['wk', 'db'], k: 'evt', note: '2 mismatches → ops queue with evidence; 1 UNKNOWN order finished' }]); } },
      { t: 'Recap', tag: 'Recap', title: 'What to say in an interview', links: buyLinks.concat(['wk-psp']),
        body: '<ul><li>Lock the price, then take money; integers for money.</li><li>Idempotency key on order creation; unique constraints decide races.</li><li>Trust <b>signed webhooks</b>, dedupe by event id, enforce a <b>state machine</b>.</li><li>Write state + outbox in <b>one transaction</b>; do slow calls from a worker.</li><li>A timeout is <b>UNKNOWN</b>: check status by reference before refunding.</li><li>Compensate with idempotent refunds; reconcile against both providers.</li></ul>', card: { title: 'Order state machine', icon: 'list', rows: BUY } }
    ]
  };

  /* ===================== GOLD SELL ===================== */
  var SELL = ['QUOTED · sell price locked', 'CREATED · grams on hold', 'CONFIRMING at SafeGold', 'SOLD', 'PAYOUT_INITIATED', 'PAID', 'CANCELLED · hold released', 'PAYOUT_UNKNOWN → status check', 'PAYOUT_FAILED → ops / wallet'];
  function sellReset(ctx) { ctx.chip('st', '–'); ctx.chip('hold', '0 g'); ctx.chip('bal', '5.000 g'); ctx.chip('pay', '–'); ctx.chip('key', '–'); }
  function S(seq) { return function (ctx) { sellReset(ctx); play(ctx, seq, { states: SELL, title: 'Sell state', reset: sellReset }); }; }
  var sellLinks = ['ph-api', 'api-svc', 'svc-vault', 'svc-db', 'db-wk', 'wk-vault', 'wk-bank', 'bank-svc'];
  var SQ = [{ p: ['ph', 'api', 'svc', 'vault'], note: 'Sell 1.5 g: ask SafeGold for a sell price with a lock', state: 0 }, { p: ['vault', 'svc', 'api', 'ph'], k: 'ok', chips: { st: ['QUOTED', 'accent'] }, note: 'Quote sq_17: 1.5 g → AED 405.60 after fees, valid 5 min' }];
  var SCREATE = [
    { p: ['ph', 'api', 'svc'], note: 'POST /gold/sell { quoteId: sq_17, iban: AE07…, Idempotency-Key: a91e… }', state: 1 },
    { p: ['svc', 'db'], k: 'evt', note: 'INSERT sell row first (unique key). Same transaction: check balance 5.000 g ≥ 1.5 g and put 1.5 g on HOLD', chips: { st: ['CREATED', 'accent'], hold: ['1.500 g', 'warn'], bal: ['3.500 g available'] } },
    { p: ['db', 'svc', 'api', 'ph'], k: 'ok', note: 'Sell s_204 created' },
    { p: ['ph', 'api', 'svc'], note: 'Double tap with the same key…' },
    { p: ['svc', 'db'], k: 'evt', note: 'INSERT fails on the unique key (23505) → re-read the row' },
    { p: ['db', 'svc', 'api', 'ph'], k: 'ok', note: 'Still working → 409 SELL_IN_PROGRESS; finished → replay the same result. Never a second sell.' }
  ];
  var SCONF = [
    { p: ['db', 'wk'], k: 'evt', state: 2, chips: { st: ['CONFIRMING', 'accent'], hold: ['1.500 g', 'warn'] }, note: 'Outbox worker claims confirm_sell s_204' },
    { p: ['wk', 'vault'], note: 'POST sell-confirm { quoteId: sq_17, reference: s_204 }' },
    { p: ['vault', 'wk'], k: 'ok', note: 'SafeGold: sold 1.5 g, AED 405.60 owed to KanzPay' },
    { p: ['wk', 'db'], k: 'evt', state: 3, chips: { st: ['SOLD', 'accent'], hold: ['0 g'], bal: ['3.500 g'] }, note: 'One transaction: hold becomes a real debit, cash owed to the user is credited, outbox row "payout s_204"' }
  ];
  var SPAY = [
    { p: ['db', 'wk'], k: 'evt', state: 4, chips: { st: ['PAYOUT_INITIATED', 'accent'], key: ['sell-payout:s_204', 'accent'] }, note: 'Worker claims payout s_204' },
    { p: ['wk', 'bank'], note: 'Lean payout AED 405.60 to AE07…, key sell-payout:s_204, clientReferenceId s_204' },
    { p: ['bank', 'wk'], k: 'ok', note: 'Lean: accepted (not yet paid). Stay INITIATED until the webhook.' },
    { p: ['bank', 'svc'], k: 'evt', note: 'Webhook merchant.payout.success (signed)' },
    { p: ['svc', 'db'], k: 'evt', state: 5, chips: { st: ['PAID', 'good'], pay: ['AED 405.60', 'good'] }, note: 'Payout → PAID, ledger: user cash payable → bank. Push: "AED 405.60 sent to your bank"',
      card: { title: 'Ledger (double entry)', icon: 'list', rows: ['DR  vault: user 204    1.500 g', 'CR  vault: safegold    1.500 g', 'DR  safegold_receivable 405.60', 'CR  user_payable        405.60', 'DR  user_payable        405.60', 'CR  bank (Lean)         405.60'], hi: 5 } }
  ];
  var goldSell = {
    id: 'gold-sell', title: 'Gold sell and bank payout, done right', module: 'Project case studies', minutes: 12, level: 'Advanced',
    summary: 'Selling gold back: locked sell price, insert-first idempotency, grams on hold, confirm at SafeGold, a payout with a stable key that waits for the bank’s webhook, and every failure case.',
    related: { lab: 'idem' }, alt: 'A seller app sells gold through the KanzPay API and safegold-service; SafeGold confirms the sale, Postgres holds the ledger and outbox, and an outbox worker sends the bank payout through Lean',
    legend: [['req', 'request'], ['ok', 'response'], ['evt', 'webhook / event / DB write'], ['bad', 'failure']], padRight: 330,
    scene: {
      nodes: [{ id: 'ph', at: [0, 4.6], kind: 'phone', label: 'user app' }, { id: 'api', at: [4.2, 4.6], kind: 'server', label: 'KanzPay', sub: 'API' },
        { id: 'svc', at: [8.6, 4.6], kind: 'server', label: 'safegold', sub: 'service', color: 'amber' }, { id: 'vault', at: [8.6, 0.4], kind: 'vault', label: 'SafeGold', sub: 'UAE' },
        { id: 'db', at: [8.6, 9.2], kind: 'db', label: 'Postgres', sub: 'ledger + outbox' }, { id: 'wk', at: [13.6, 7.4], kind: 'worker', label: 'Outbox', sub: 'worker' }, { id: 'bank', at: [14.2, 2.6], kind: 'bank', label: 'Lean', sub: 'bank payouts' }],
      links: [{ id: 'ph-api', a: 'ph', b: 'api', label: 'HTTPS' }, { id: 'api-svc', a: 'api', b: 'svc', both: 1 }, { id: 'svc-vault', a: 'svc', b: 'vault', label: 'sell quote', dx: -36 }, { id: 'svc-db', a: 'svc', b: 'db', label: 'one transaction', dx: -46 },
        { id: 'db-wk', a: 'db', b: 'wk', label: 'claim job' }, { id: 'wk-vault', a: 'wk', b: 'vault', label: 'sell-confirm', dx: 30, dy: 20 }, { id: 'wk-bank', a: 'wk', b: 'bank', label: 'payout (stable key)', dx: 40 }, { id: 'bank-svc', a: 'bank', b: 'svc', label: 'signed webhook', dy: -12 }]
    },
    chips: [{ k: 'st', icon: 'list', label: 'Sell', init: '–' }, { k: 'bal', icon: 'bolt', label: 'Vault balance', init: '5.000 g' }, { k: 'hold', icon: 'clock', label: 'On hold', init: '0 g' }, { k: 'pay', icon: 'coin', label: 'Paid out', init: '–' }, { k: 'key', icon: 'link', label: 'Payout key', init: '–' }],
    goals: [['Sell quote and price lock', 1], ['Insert-first idempotency', 2], ['Holds instead of instant debits', 2], ['Payout with a stable key and a webhook', 5], ['Every failure case and its fix', 10], ['Reconciliation', 11]],
    steps: [
      { t: 'The actors', tag: 'Setup', title: 'Who is involved in selling gold', links: sellLinks,
        body: '<p>Selling is the buy flow in reverse with one extra outside party: <b>Lean</b>, which pays money into the user’s bank. Now two irreversible things happen in order: SafeGold takes the gold, then the bank receives the money.</p><p>The rule that keeps this safe: <b>never lose grams, never pay twice</b>.</p>', card: { title: 'Sell state machine', icon: 'list', rows: SELL } },
      { t: 'Quote', tag: 'Step 1', title: 'Lock a sell price', links: ['ph-api', 'api-svc', 'svc-vault'], body: '<p>Exactly like buying: ask SafeGold for a sell price with a short lock, show the user the amount <b>after fees</b> and the expiry, in integer fils.</p>', enter: S(SQ) },
      { t: 'Create + hold', tag: 'Step 2', title: 'Insert first, then hold the grams', links: ['ph-api', 'api-svc', 'svc-db'],
        body: '<p>The sell row is <b>inserted first</b> with the client’s idempotency key under a unique constraint. A racing duplicate fails with a unique violation, re-reads the row and either replays the result or answers <code>409 SELL_IN_PROGRESS</code>.</p><p>In the same transaction, check the balance and put the grams <b>on hold</b>: they cannot be sold twice or withdrawn, but they are not gone until SafeGold confirms.</p>', trap: 'Debiting the balance immediately. If SafeGold rejects, you must "give back" grams that never left; a hold is released instead.', enter: S(SCREATE) },
      { t: 'Confirm', tag: 'Step 3', title: 'Confirm the sale at SafeGold', links: ['db-wk', 'wk-vault', 'svc-db'], body: '<p>The outbox worker calls <code>sell-confirm</code> with our sell id as the reference. On success, one transaction turns the hold into a real debit, records what SafeGold owes us and what we owe the user, and writes the next outbox job: the payout.</p>', enter: S(SCONF) },
      { t: 'Payout', tag: 'Step 4', title: 'Pay out with a stable key, wait for the bank', links: ['db-wk', 'wk-bank', 'bank-svc', 'svc-db'],
        body: '<p>The payout key is derived from the sell, <code>sell-payout:s_204</code>, never from the clock. Lean’s immediate "accepted" only means it took the instruction: the payout stays <code>PAYOUT_INITIATED</code> until the signed <code>merchant.payout.success</code> webhook arrives.</p>', changed: ['+Balanced ledger for grams and cash'], enter: S(SPAY) },
      { t: 'Rejected', tag: 'Failure', title: 'SafeGold rejects: release the hold', links: ['db-wk', 'wk-vault', 'svc-db', 'api-svc', 'ph-api'],
        body: '<p>The lock expired while the job waited, or SafeGold refused. Nothing was sold, so nothing is paid: the sell becomes <code>CANCELLED</code> and the hold is <b>released</b> in one transaction. Tell the user and offer a fresh quote.</p>',
        enter: S([{ p: ['db', 'wk'], k: 'evt', state: 2, chips: { st: ['CONFIRMING', 'accent'], hold: ['1.500 g', 'warn'], bal: ['3.500 g available'] }, note: 'Worker claims confirm_sell s_204' }, { p: ['wk', 'vault'], note: 'sell-confirm …' }, { p: ['vault', 'wk'], k: 'bad', note: 'SafeGold: QUOTE_EXPIRED' }, { p: ['wk', 'db'], k: 'evt', state: 6, chips: { st: ['CANCELLED', 'bad'], hold: ['0 g'], bal: ['5.000 g'] }, note: 'Sell → CANCELLED, hold released. Balance back to 5.000 g.' }, { p: ['db', 'svc', 'api', 'ph'], k: 'ok', note: 'Push: "Price expired, nothing was sold. Get a new quote?"' }]) },
      { t: 'Payout timeout', tag: 'Failure', title: 'Payout timed out: check, then retry with the SAME key', links: ['db-wk', 'wk-bank', 'bank-svc', 'svc-db'],
        body: '<p>The call to Lean times out. The money may already be on its way. Marking it FAILED and retrying with a <b>new</b> key could pay twice.</p><p>Mark it <code>PAYOUT_UNKNOWN</code>, ask Lean for the status by <code>clientReferenceId</code>, and if a retry is needed reuse <code>sell-payout:s_204</code> so Lean deduplicates it.</p>', trap: 'A key like <code>payout:&lt;id&gt;:&lt;Date.now()&gt;</code>: every retry looks like a brand-new payout.',
        enter: S([{ p: ['db', 'wk'], k: 'evt', state: 4, chips: { st: ['PAYOUT_INITIATED', 'accent'], key: ['sell-payout:s_204', 'accent'] }, note: 'Payout s_204' }, { p: ['wk', 'bank'], note: 'POST payout …' }, { fn: function (c) { c.fx('wk', 'bad'); }, state: 7, chips: { st: ['PAYOUT_UNKNOWN', 'warn'] }, note: 'Timeout. Paid or not? Unknown.', d: 1300 }, { p: ['wk', 'bank'], k: 'evt', note: 'GET payout by clientReferenceId s_204' }, { p: ['bank', 'wk'], k: 'ok', note: 'Lean: PROCESSING (it did go through)' }, { p: ['bank', 'svc'], k: 'evt', note: 'Webhook merchant.payout.success' }, { p: ['svc', 'db'], k: 'evt', state: 5, chips: { st: ['PAID', 'good'], pay: ['AED 405.60', 'good'] }, note: 'PAID once. No second payout was ever sent.' }]) },
      { t: 'Payout failed', tag: 'Failure', title: 'The bank rejects the payout', links: ['db-wk', 'wk-bank', 'bank-svc', 'svc-db', 'api-svc', 'ph-api'],
        body: '<p>A <code>merchant.payout.failed</code> webhook says the IBAN is closed. The gold is already sold, so we must <b>not</b> undo the sale. The money stays owed to the user: show it in their wallet, ask them to fix their bank details, and create a <b>new</b> payout attempt only now that the first one is definitely failed (key <code>sell-payout:s_204:2</code>).</p><p>Anything unexpected goes to an ops queue.</p>',
        enter: S([{ p: ['wk', 'bank'], state: 4, chips: { st: ['PAYOUT_INITIATED', 'accent'], key: ['sell-payout:s_204', 'accent'] }, note: 'Payout s_204 sent' }, { p: ['bank', 'svc'], k: 'bad', note: 'Webhook merchant.payout.failed: ACCOUNT_CLOSED' }, { p: ['svc', 'db'], k: 'evt', state: 8, chips: { st: ['PAYOUT_FAILED', 'bad'], pay: ['in wallet', 'warn'] }, note: 'AED 405.60 stays owed to the user; ops notified' }, { p: ['db', 'svc', 'api', 'ph'], k: 'ok', note: 'Push: "We couldn’t reach your bank. Update your IBAN to receive AED 405.60."' }, { p: ['ph', 'api', 'svc', 'db'], note: 'User updates IBAN' }, { p: ['db', 'wk', 'bank'], k: 'evt', chips: { key: ['sell-payout:s_204:2', 'accent'] }, note: 'Attempt 2 with its own stable key' }]) },
      { t: 'Late confirm', tag: 'Failure', title: 'A late or duplicate "sell confirmed" must not pay twice', links: ['svc-vault', 'svc-db', 'db-wk', 'wk-bank'],
        body: '<p>SafeGold also sends <code>gold.sell.confirmed</code> webhooks, and one can arrive after the worker already handled the sale and opened the payout.</p><p>The handler checks the sell state first: payout already opened → <b>skip</b>. Plus, the stable payout key means even a slipped-through second request is deduplicated by Lean.</p>',
        enter: S([{ p: ['db', 'wk', 'bank'], state: 4, chips: { st: ['PAYOUT_INITIATED', 'accent'], key: ['sell-payout:s_204', 'accent'] }, note: 'Payout already opened for s_204' }, { p: ['vault', 'svc'], k: 'evt', note: 'Late webhook gold.sell.confirmed s_204' }, { p: ['svc', 'db'], k: 'evt', note: 'State is PAYOUT_INITIATED → skip, 200 OK' }, { fn: function (c) { c.fx('svc', 'ok'); }, note: 'Nothing new is paid.', d: 1400 }]) },
      { t: 'Reconcile', tag: 'Safety net', title: 'Reconcile grams and money', links: ['db-wk', 'wk-vault', 'wk-bank'],
        body: '<p>A scheduled job compares our sells, SafeGold’s sell orders and Lean’s payouts. Holds older than the lock are released, <code>PAYOUT_UNKNOWN</code> rows get a status check, payouts without a sell (or the reverse) go to ops, and the daily gram and cash ledgers must balance to zero.</p>',
        card: { title: 'Reconciliation checks', icon: 'list', rows: ['hold older than 15 min, not confirmed → release', 'SOLD with no payout row → create it', 'PAYOUT_UNKNOWN → status by clientReferenceId', 'Lean payout with no sell → alert', 'grams in = grams out, cash in = cash out'] },
        enter: function (ctx) { sellReset(ctx); play(ctx, [{ p: ['db', 'wk'], k: 'evt', note: 'Load sells and payouts in the window' }, { p: ['wk', 'vault'], note: 'List SafeGold sell orders' }, { p: ['vault', 'wk'], k: 'ok' }, { p: ['wk', 'bank'], note: 'List Lean payouts by reference' }, { p: ['bank', 'wk'], k: 'ok' }, { p: ['wk', 'db'], k: 'evt', note: '1 stale hold released, 1 UNKNOWN payout resolved, 0 alerts' }]); } },
      { t: 'Recap', tag: 'Recap', title: 'What to say in an interview', links: sellLinks,
        body: '<ul><li>Lock the sell price; show the amount after fees.</li><li><b>Insert first</b> with a unique idempotency key; duplicates replay or get 409.</li><li><b>Hold</b> grams, debit only after SafeGold confirms; release on rejection.</li><li>Payout key derived from the sell (<code>sell-payout:{id}</code>), status by reference on timeout, done only on the bank webhook.</li><li>Gold sold + payout failed → money owed in wallet, never un-sell.</li><li>Reconcile grams and cash daily.</li></ul>', card: { title: 'Sell state machine', icon: 'list', rows: SELL } }
    ]
  };

  window.VMODULES.push(['Project case studies']);
  window.VLESSONS.push(goldBuy, goldSell);
})();
