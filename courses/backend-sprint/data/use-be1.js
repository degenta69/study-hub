/* "In your projects" for be-queues, be-idem, be-outbox, be-failures, be-ratelimit, be-realtime, be-events + labs. */

U('be-queues', [
  { // 1. Why put work in a queue
    items: [
      { p: 'kanzpay', k: 'fix', h: 'Webhook work runs inline inside the request',
        x: 'When SafeGold sends <code>payment.success</code>, KanzPay does everything inside that one HTTP request: push notifications, commission ledger, custody entries, loyalty, then a PATCH back to SafeGold. If any step is slow, the webhook is slow. There is <b>no queue</b> in kanzPay_Backend (no BullMQ, no SQS). The better way: save the raw event, answer 202 at once, and let a worker do the steps with retries.',
        flow: ['SafeGold outbox', 'POST /api/webhooks/oxy', 'processOxyWebhook (all steps inline)', 'Postgres + SafeGold PATCH'],
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts', 'kanzPay_Backend/src/modules/webhook/webhook.controller.ts'] },
      { p: 'kanzpay', k: 'could', h: 'BullMQ was already proposed in the team review',
        x: 'The internal review doc has a "Phase 1: BullMQ Worker Separation" plan. Redis already runs next to the API on each EC2 box, so BullMQ needs no new infrastructure. Good first jobs: commission billing, custody payouts and statement PDFs, which today run inside the one API process and share its event loop.',
        f: ['kanzPay_Backend/docs/CRITICS IMPLEMENTATION SUGGECTION.md'] },
      { p: 'safegold', k: 'used', h: 'API and worker split into separate processes',
        x: 'safegold-service runs two PM2 apps from one image: <code>safegold-api</code> (cluster x2, <code>PROCESS_ROLE=api</code>) and <code>safegold-worker</code> (fork x1, <code>PROCESS_ROLE=worker</code>) that runs the outbox and crons. The config comment says this work "must not share the API event loop or the same default DB pool". This came from a real 502/504 incident.',
        f: ['safegold/ecosystem.config.cjs', 'safegold/apps/safegold-service/docs/ops-pinpoint-504.md'] },
      { p: 'tripfolio', k: 'could', h: 'pg-boss chosen for slow work, not built yet',
        x: 'ADR-0003 picks pg-boss (a job queue stored in Postgres) so TripFolio needs no Redis at bootstrap. Planned jobs: media processing after upload, PDF trip reports, daily FX fetch. Today the only background work is the OTP SMS send, fired without awaiting.',
        f: ['tripfolio/docs/adr/0003-fastify-drizzle-postgres.md', 'tripfolio/docs/adr/0012-media-limits-and-pipeline.md'] }
    ],
    say: 'In KanzPay all webhook side effects still run inline, which is why I would add a small queue there; in safegold-service we already split the API and the worker into separate processes after a 504 incident, because outbox and cron work was starving the HTTP event loop.'
  },
  { // 2. BullMQ on Redis
    items: [
      { p: 'kanzpay', k: 'used', h: 'A home-made job system: DB-leased cron dispatcher',
        x: 'Without BullMQ, KanzPay built its own scheduler on Postgres. Every minute, <code>claimDueJobs</code> picks due rows from <code>platform_cron_schedules</code> with <code>FOR UPDATE SKIP LOCKED</code>, writes a <code>lease_id</code> and a 20-minute <code>lease_until</code>, then runs the job. <code>finishClaim</code> clears the lease only if the <code>lease_id</code> still matches. So many API instances can run, and each job runs once.',
        flow: ['node-cron tick (1 min)', 'claimDueJobs SKIP LOCKED', 'run job (Promise.all)', 'finishClaim if lease_id matches'],
        f: ['kanzPay_Backend/src/modules/cron/cron-schedule.service.ts', 'kanzPay_Backend/src/modules/cron/cron-lease.ts', 'kanzPay_Backend/src/modules/cron/cron-catalog.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'No retries, backoff or failed list like BullMQ',
        x: 'A thrown cron handler just writes <code>last_status=\'error\'</code> and waits for the next scheduled run. There is no attempts/backoff setting and no "failed jobs" list to alert on. There is also no lease heartbeat: a job longer than 20 minutes can be claimed again and run twice. BullMQ gives attempts, exponential backoff, a failed set and stalled-job detection out of the box.',
        f: ['kanzPay_Backend/src/modules/cron/cron-schedule.service.ts', 'kanzPay_Backend/docs/CRONS.md'] },
      { p: 'food', k: 'could', h: 'Notifications and settlement payouts in a queue',
        x: 'The Food API sends pushes, OneSignal calls and emails inline, and runs 13 node-cron jobs inside the HTTP process. A BullMQ queue on its existing Redis would give each send its own retries, and the daily settlement could be one job per seller instead of one long loop.',
        f: ['Food_app_APIs/src/shared/services/cron-service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Put only an id in the job',
        x: 'Planned media flow: after the client finishes an R2 upload, the API enqueues <code>{ mediaAssetId }</code>. The worker loads the row, checks size and magic bytes, makes thumbnails with EXIF/GPS stripped and sets <code>status=ready</code>. The job holds an id, not the photo.',
        f: ['tripfolio/docs/adr/0012-media-limits-and-pipeline.md'] }
    ],
    say: 'KanzPay has no BullMQ, so I built job scheduling on Postgres: a lease row per job claimed with SKIP LOCKED and fenced by lease id. It made multi-instance crons safe, but it lacks retries, backoff and a failed list, which is exactly what I would get by moving the heavy jobs to BullMQ on the Redis we already run.'
  },
  { // 3. Duplicates: idempotent jobs
    items: [
      { p: 'kanzpay', k: 'used', h: 'Cron jobs are written to be safe on a second run',
        x: 'The dispatcher is at-least-once, so the jobs carry their own guards. Commission billing creates the invoice payment request with a <b>UUIDv5</b> key made from <code>sellerUserId-frequency-period</code>, so a re-run sends the same key. Auto-gold has a unique row per seller and period. KYC reminders dedupe on <code>notifications.dedupe_key</code>.',
        f: ['kanzPay_Backend/src/modules/seller/seller-commission.cron.ts', 'kanzPay_Backend/src/common/uuid-v5.ts', 'kanzPay_Backend/docs/CRONS.md'] },
      { p: 'kanzpay', k: 'fix', h: 'Payout retry uses a new key every time',
        x: 'The custody payout cron retries a FAILED ledger with a fresh key <code>cron:ledger:&lt;id&gt;:&lt;Date.now()&gt;</code>. If the first Lean payout really went through but the reply was lost, the retry is a brand new payout. The key must be stable per ledger (for example <code>custody-payout:&lt;ledgerId&gt;</code>) so a re-run is the same request.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
      { p: 'safegold', k: 'used', h: 'Sell payout key is stable per transaction',
        x: 'For gold sell, the Lean payout key is <code>sell-payout:{sg_transactions.id}</code>, one key per sell row. <code>shouldSkipSellConfirmPayout</code> stops a second payout when a late <code>gold.sell.confirmed</code> arrives after the payout was already opened.',
        f: ['safegold/apps/safegold-service/src/services/sell/sell-payout-idempotency.ts'] }
    ],
    say: 'Our jobs run at least once, so I make the second run harmless: deterministic UUIDv5 keys for cron-created invoices and stable per-transaction payout keys in safegold. The one place we broke that rule, the custody payout retry minting a new key each time, is the first thing I would fix.'
  },
  { // 4. SQS, visibility timeout, DLQ
    items: [
      { p: 'safegold', k: 'used', h: 'The outbox behaves like a tiny SQS',
        x: '<code>claimBatch</code> moves rows to PROCESSING (like a message becoming invisible). <code>failStaleProcessing</code> fails rows stuck in PROCESSING for over 2 minutes, which works like a visibility timeout. <code>max_attempts</code> (default 3) works like <code>maxReceiveCount</code>.',
        flow: ['outbox_events PENDING', 'claimBatch (SKIP LOCKED)', 'PROCESSING', 'COMPLETED or FAILED (attempts++)'],
        f: ['safegold/apps/safegold-service/src/repositories/outbox-events.repository.ts', 'safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] },
      { p: 'safegold', k: 'fix', h: 'No real dead-letter queue and no backoff',
        x: 'A FAILED row is retried on the very next minute, three times, and then stays FAILED forever with no alert. That is a DLQ nobody watches. Better: a <code>next_attempt_at</code> column with exponential backoff and jitter, a DEAD status, and an alert on the DEAD count. Also, unknown event types fall through and are marked COMPLETED, so a typo silently drops events.',
        f: ['safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] },
      { p: 'kanzpay', k: 'could', h: 'SQS in front of the webhook handler',
        x: 'KanzPay already deploys on AWS (ECR, SSM, ap-south-1). The webhook route could verify the HMAC, put the body on an SQS queue and return 202. A worker processes it, with a visibility timeout longer than the slowest handler and a DLQ after 5 receives. The handler is already mostly idempotent by unique keys.',
        f: ['kanzPay_Backend/src/modules/webhook/webhook.controller.ts'] }
    ],
    say: 'safegold\'s outbox is effectively a small SQS on Postgres: claim with SKIP LOCKED, a 2-minute stale timeout like a visibility timeout, and max attempts. What it lacks is backoff and a watched dead-letter state, so failed refunds or webhooks can sit there silently.'
  },
  { // 5. Kafka
    items: [
      { p: 'safegold', k: 'could', h: 'Kafka only when consumers multiply',
        x: 'Today safegold delivers events by HTTP webhooks to each row in <code>webhook_consumers</code> (KanzPay backend, Food app, others). With more consumers, a Kafka topic like <code>payments</code> keyed by <code>paymentRequestId</code> would keep events for one payment in order, and each consumer would read at its own pace and replay after a bug.',
        f: ['safegold/apps/safegold-service/src/webhooks/gold.event.dispatcher.ts'] },
      { p: 'kanzpay', k: 'could', h: 'Why Kafka would be overkill right now',
        x: 'KanzPay runs one API process per environment, with no traffic numbers above a few requests per second documented. Running a Kafka cluster costs more than the problem. A Postgres outbox plus SQS (or BullMQ) covers retries and DLQs. Kafka becomes worth it for replay, many consumers and high volume.',
        f: ['kanzPay_Backend/README.md'] },
      { p: 'tripfolio', k: 'could', h: 'The append-only log idea is already there',
        x: 'TripFolio\'s planned ledger is append-only with balances derived from entries, the same idea as a Kafka partition. With one Postgres and a bootstrap budget, the ledger table itself is the log; Kafka is not needed.',
        f: ['tripfolio/.claude/rules/money-ledger.md'] }
    ],
    say: 'We do not run Kafka: safegold fans events out over signed HTTP webhooks from an outbox. If consumers grew, I would move to a topic keyed by payment request id for per-payment ordering and replay, but at our volume Postgres plus a queue is the cheaper, simpler choice.'
  }
]);

U('be-idem', [
  { // 1. Why duplicates happen
    items: [
      { p: 'kanzpay', k: 'used', h: 'Every duplicate source exists in the payment flow',
        x: 'Real sources in KanzPay: the buyer double-taps "Pay" on a slow network; axios in the buyer app times out after 20 s and the user tries again; SafeGold\'s outbox redelivers <code>payment.success</code> when KanzPay answers non-2xx; the cron dispatcher is at-least-once. So the code assumes duplicates and protects the money writes with unique keys.',
        flow: ['Buyer double-tap', 'KanzPay API', 'safegold-service', 'PSP'],
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts', 'kanzPay_Backend/src/modules/payments/payments.controller.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Webhook redelivery is on purpose',
        x: 'In <code>processOxyWebhook</code>, errors from the payment-success business logic are rethrown (comment <code>KZ-FLOW-001</code>), so KanzPay returns non-2xx and SafeGold sends the event again. That only works because every side effect is safe to repeat.',
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Travel means bad networks and retries',
        x: 'TripFolio users add expenses on trains and in mountains. The planned "add expense" call will be retried by the app on flaky networks, so CLAUDE.md golden rule 2 says every financial write takes an idempotency key. Only the CORS allow-list (<code>Idempotency-Key</code> header) exists in code today.',
        f: ['tripfolio/CLAUDE.md', 'tripfolio/apps/api/src/app.ts'] }
    ],
    say: 'In KanzPay duplicates come from everywhere: double taps, client timeouts, SafeGold redelivering webhooks we deliberately fail, and at-least-once crons. So I treat "the same request twice" as normal and design every money write so the second one has no extra effect.'
  },
  { // 2. The idempotency key
    items: [
      { p: 'kanzpay', k: 'used', h: 'x-idempotency-key is required to start a payment',
        x: '<code>POST /api/v1/payments/payment-sessions</code> rejects the call if the <code>x-idempotency-key</code> header is missing or not a UUID (<code>parseXIdempotencyKeyHeader</code>). The rule is "the client sends a stable UUID; the BFF never mints one". The buyer app keeps one key per pay attempt in <code>payAttemptIdempotencyKeyRef</code> and reuses it on retries.',
        flow: ['Buyer app (same UUID on retry)', 'KanzPay API (validates)', 'safegold-service (stores key)', 'PSP'],
        f: ['kanzPay_Backend/src/modules/payments/payments.validation.ts', 'kanzPay_Backend/src/modules/payments/payments.controller.ts', 'kanzPay_Buyer/components/features/payments/payment-checkout-screen.tsx'],
        code: "const idem = parseXIdempotencyKeyHeader(req.headers['x-idempotency-key']);\nif (!idem.ok) throw new HttpError(400, 'errors.auto.idempotencyKeyRequired');" },
      { p: 'safegold', k: 'used', h: 'Key plus request hash, 409 on mismatch',
        x: 'safegold stores the key on <code>payment_sessions</code> (unique index <code>ps_idempotency_uidx</code>) together with a hash of the request. Same key and same hash returns the existing session (<code>replayed: true</code>). Same key with a different body returns 409 <code>IDEMPOTENCY_KEY_CONFLICT</code>.',
        f: ['safegold/apps/safegold-service/src/services/payment-session.service.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Seller payment requests: key is optional',
        x: 'When a seller creates a bill, <code>idempotencyKey</code> is only an optional body field, and on the safegold side <code>payment_requests.idempotency_key</code> has a normal index, not a unique one. A seller double-tap without a key can create two bills. Fix: require the key from the Flutter app and make the column unique.',
        f: ['kanzPay_Backend/src/modules/payments/payments.validation.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Planned idempotency table for expenses',
        x: 'Designed in the money-ledger rule: store <code>(scope, key)</code> with a unique constraint, the request hash and the original response; a replay returns the stored response. It will sit in front of "add expense", "settle up" and "mark paid".',
        f: ['tripfolio/.claude/rules/money-ledger.md'] }
    ],
    say: 'On KanzPay the buyer app generates one UUID per pay attempt and reuses it on retries; the BFF refuses calls without it and safegold stores it with a request hash, replaying the same session or returning 409 on a mismatched body. The gap I would close is seller bill creation, where the key is still optional.'
  },
  { // 3. Two identical requests at the same moment
    items: [
      { p: 'safegold', k: 'used', h: 'Gold sell: insert first, catch the unique violation',
        x: '<code>sellGold</code> inserts the <code>sg_transactions</code> row with the client key. If two requests race, the unique column lets one win; the loser gets Postgres error 23505, <code>isUniqueViolation</code> catches it, re-reads the row and replays. <code>classifyExistingSell</code> returns 409 <code>SELL_IN_PROGRESS</code> if the winner is still working.',
        f: ['safegold/apps/safegold-service/src/services/gold-sell.service.ts', 'safegold/apps/safegold-service/src/services/sell/sell-payout-idempotency.ts'] },
      { p: 'safegold', k: 'fix', h: 'Payment session: check first, then insert',
        x: '<code>createPaymentSession</code> first calls <code>findByIdempotencyKey</code>, and only then builds and inserts a new session. Two parallel taps can both see "no row". The unique index stops a second row, but that path does not turn the 23505 into a replay the way the sell path does. Fix: reuse the sell pattern (insert, catch unique violation, re-read, replay or 409).',
        f: ['safegold/apps/safegold-service/src/services/payment-session.service.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Same idea with a lock: OTP send reservation',
        x: 'Not money, but the same race: two "send OTP" calls at once could both pass the cooldown check. <code>reserveSend</code> takes <code>pg_advisory_xact_lock</code> on the phone and then the IP inside one transaction, checks the policy, and inserts the <code>send</code> row before commit, so the second caller sees it.',
        f: ['tripfolio/apps/api/src/auth/otp-guard.ts'] }
    ],
    say: 'For simultaneous duplicates I let the database pick the winner: in safegold\'s sell flow both requests insert, the unique key lets one through, and the loser re-reads and replays or gets 409 SELL_IN_PROGRESS. I would apply the same insert-first pattern to session creation, which still checks before inserting.'
  },
  { // 4. Duplicate webhooks
    items: [
      { p: 'safegold', k: 'used', h: 'Raw PSP events stored once per (provider, event_id)',
        x: 'PSP webhooks (Lean, MBME, TrySpare, VaultsPay) are verified, then stored in <code>webhook_events_raw</code> with a unique index <code>webhook_provider_event_uidx</code> and <code>onConflictDoNothing</code>. Completion runs under <code>SELECT ... FOR UPDATE</code> in <code>completeSession</code>, and only the caller that gets <code>completedNow: true</code> runs side effects.',
        flow: ['PSP webhook', 'verify signature', 'webhook_events_raw (unique)', 'completeSession FOR UPDATE', 'side effects once'],
        f: ['safegold/apps/safegold-service/src/repositories/webhook-events-raw.repository.ts', 'safegold/apps/safegold-service/src/services/payment-session-lifecycle.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'KanzPay dedupes by business keys, not event ids',
        x: 'A repeated <code>payment.success</code> hits <code>INSERT ... ON CONFLICT (origin_payment_request_id) DO NOTHING</code> on <code>seller_commission_ledgers</code>, returns <code>DUPLICATE</code>, and still finishes the gift PATCH. Custody entries use keys like <code>custody:gross:&lt;pr&gt;</code>, loyalty uses <code>(payment_request_id, entry_type)</code>.',
        f: ['kanzPay_Backend/src/modules/seller/commission-accrual.service.ts', 'kanzPay_Backend/src/modules/seller/seller-custody.service.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Duplicate path skips the custody step',
        x: 'If the first delivery inserted the ledger but crashed before the custody entries, the redelivery takes the DUPLICATE branch, which never calls <code>applyDeductedAtSourceFollowUp</code>. The seller then has a DEDUCTED ledger with no custody money. Also there is no event-id table and no timestamp in the signature, so a replay is only stopped by business keys. Fix: write ledger and custody in one transaction, or re-run the idempotent custody posting on the duplicate path.',
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts'] },
      { p: 'food', k: 'fix', h: 'Food payment success is check-then-act',
        x: '<code>handleFoodPaymentSuccess</code> does <code>if (masterOrder.paymentStatus !== SUCCESS)</code> and then does the work, without a lock. Two copies of the webhook at the same moment can both pass. Better gate: <code>UPDATE master_orders SET payment_status=\'SUCCESS\' WHERE id=$1 AND payment_status&lt;&gt;\'SUCCESS\' RETURNING id</code>; only the caller that gets a row continues.',
        f: ['Food_app_APIs/src/modules/payments/services/PaymentCompletion.service.ts'] }
    ],
    say: 'safegold stores every PSP event with a unique (provider, event_id) and completes the session under a row lock so only one caller runs side effects; KanzPay then dedupes by business keys like origin_payment_request_id. The weakness I found is that KanzPay\'s duplicate path skips the custody posting, so a crash between two writes is never repaired.'
  }
]);

U('be-outbox', [
  { // 1. The dual-write problem
    items: [
      { p: 'safegold', k: 'fix', h: 'payment.success outbox row is written after commit',
        x: '<code>completeSession</code> marks the session COMPLETED in one transaction. The <code>payment.success</code> outbox row is written <b>afterwards</b>, in a separate statement (<code>webhook-side-effects/index.ts</code>). If the process dies between the two, the payment is complete but nobody is told. The code admits it: a 2-minute heuristic (<code>isPaymentSuccessRecoveryDue</code>) re-dispatches later, and the comment calls it "a time heuristic, not a claim".',
        flow: ['PSP webhook', 'completeSession (tx commits)', 'crash here = lost event', 'outbox row (separate write)'],
        f: ['safegold/apps/safegold-service/src/services/webhook-side-effects/index.ts', 'safegold/apps/safegold-service/src/services/webhook-payment-resolver.service.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Ledger and custody are two separate writes',
        x: 'In the KanzPay webhook, the commission ledger insert and the custody entries (<code>CARD_GROSS_IN</code>, <code>MDR_WITHHOLD</code>) are separate steps, and custody errors are only logged. Same shape as a dual write: one side can succeed alone. Both live in the same Postgres, so one DB transaction fixes it.',
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts', 'kanzPay_Backend/src/modules/seller/seller-custody.service.ts'] },
      { p: 'safegold', k: 'fix', h: 'Ack 202 before saving the SafeGold callback',
        x: 'The SafeGold UAE callback route sends <code>202</code> first, then persists the raw body and processes it. SafeGold will not resend after a 202, so a crash in between loses the event. Persist first, then 202.',
        f: ['safegold/apps/safegold-service/src/webhooks/safegold.webhook.route.ts'] }
    ],
    say: 'I found a real dual write in safegold: the session is committed, then the payment.success outbox row is written separately, and a 2-minute recovery heuristic papers over the gap. The fix is simply to write that outbox row inside the same transaction that completes the session.'
  },
  { // 2. Transactional outbox
    items: [
      { p: 'safegold', k: 'used', h: 'Refund intent and status change in one transaction',
        x: 'When a gold buy cannot be confirmed (rate lock expired or SafeGold failed), <code>enqueuePrepaidBuyRefund</code> updates <code>sg_transactions</code> to <code>SAFEGOLD_TIMEOUT</code> / <code>CONFIRM_FAILED_REFUND_PENDING</code> and inserts a <code>REFUND_REQUESTED</code> outbox row with the same <code>tx</code>. Both are saved or neither.',
        f: ['safegold/apps/safegold-service/src/services/gold-buy.service.ts'],
        code: "await db.transaction(async (tx) => {\n  await tx.update(sgTransactions).set({ status }).where(eq(sgTransactions.id, id));\n  await outboxEventsRepository.create('REFUND_REQUESTED', payload, tx);\n});" },
      { p: 'safegold', k: 'used', h: 'Worker claims with SKIP LOCKED, then fans out',
        x: 'The outbox worker (worker process only) runs every minute: <code>claimBatch</code> uses <code>UPDATE ... WHERE id IN (SELECT ... FOR UPDATE SKIP LOCKED)</code>, then routes each event: refunds, gold gifts, or HMAC-signed webhooks to consumers (<code>goldEventDispatcher</code>). For <code>payment.success</code> it also tries an immediate send right after writing the row, and leaves it PENDING if that fails.',
        flow: ['outbox_events', 'safegold-worker claimBatch', 'goldEventDispatcher (HMAC)', 'KanzPay /api/webhooks/oxy'],
        f: ['safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts', 'safegold/apps/safegold-service/src/repositories/outbox-events.repository.ts'] },
      { p: 'kanzpay', k: 'used', h: 'notifications table doubles as a push outbox',
        x: 'KanzPay first inserts a <code>notifications</code> row (unique <code>dedupe_key</code>), then tries delivery. <code>claimPushDeliveryAttempt</code> is a conditional UPDATE on <code>attempt_count</code> and <code>next_attempt_at</code> that parks the row 15 s (longer than the 8 s FCM timeout), so two callers cannot send twice. Gap: no periodic poller, so a crash mid-send waits for the next trigger.',
        f: ['kanzPay_Backend/src/services/push/notification-outbox.ts', 'kanzPay_Backend/src/db/app/notifications.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Outbox for "expense added, notify members"',
        x: 'BRD says adding a shared expense must notify trip members. Planned: insert the ledger entries and an <code>outbox_events</code> row in one transaction, and a pg-boss worker sends Expo push. Same for "media ready".',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md', 'tripfolio/docs/adr/0003-fastify-drizzle-postgres.md'] }
    ],
    say: 'safegold uses a transactional outbox: when a gold confirm fails we change the transaction status and insert REFUND_REQUESTED in one transaction, and a separate worker process claims rows with SKIP LOCKED and delivers them. In KanzPay the notifications table works the same way for push, with a conditional-update claim so two callers never double-send.'
  },
  { // 3. Payment succeeded, loyalty failed
    items: [
      { p: 'kanzpay', k: 'used', h: 'Exactly this flow: payment.success then loyalty',
        x: 'A store sale is paid on safegold. KanzPay gets <code>payment.success</code> and runs loyalty earn/redeem. The payment is never rolled back: if loyalty throws, KanzPay returns non-2xx and SafeGold redelivers. Loyalty rows are unique on <code>(payment_request_id, entry_type)</code> and the balance row is locked with <code>FOR UPDATE</code>, so the retry cannot double-award.',
        flow: ['PSP', 'safegold (PAID)', 'outbox webhook', 'KanzPay loyalty earn (idempotent)'],
        f: ['kanzPay_Backend/src/modules/seller-loyalty/seller-loyalty-earn.service.ts', 'kanzPay_Backend/src/db/app/seller-loyalty.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Recon cron as the safety net',
        x: '<code>runPaymentSuccessReconCron</code> looks back <code>PAYMENT_SUCCESS_RECON_LOOKBACK_HOURS</code> (48 h) in batches of <code>PAYMENT_SUCCESS_RECON_BATCH_SIZE</code>, re-fetches each safegold payment request, re-applies loyalty (idempotent) and PATCHes missing gift metadata. It does not repair missing custody entries.',
        f: ['kanzPay_Backend/src/modules/webhook/payment-success-recon.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Push isolated from failing side effects',
        x: 'An incident: when commission code threw, the buyer and seller never got "payment received". Now <code>notifyPaymentCompletedParties</code> runs first with its own <code>.catch</code>, so notifications do not depend on loyalty or commission working.',
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts'] }
    ],
    say: 'This is literally our KanzPay flow: the payment stays PAID in safegold, loyalty and commission run from the webhook, failures make SafeGold redeliver, and unique (payment_request_id, entry_type) rows make the retry safe. A 48-hour recon cron catches anything still missing, so points are eventually consistent.'
  },
  { // 4. Refunds and reversing points
    items: [
      { p: 'kanzpay', k: 'fix', h: 'No commission or points reversal on refund',
        x: 'Refunds live in safegold. KanzPay only reads <code>refundedOnly</code> list filters; there is no reversing entry in <code>seller_commission_ledgers</code> or the custody book when a sale is refunded. The better way: on a <code>payment.refunded</code> event, post a reversing custody entry (key <code>custody:refund:&lt;refundId&gt;</code>) and a loyalty <code>REVERSE</code> row, never edit the old rows.',
        f: ['kanzPay_Backend/src/db/app/seller-custody-ledger.ts', 'kanzPay_Backend/src/db/app/seller-loyalty.ts'] },
      { p: 'safegold', k: 'fix', h: 'Refund consumer is not idempotent',
        x: 'The outbox handler for <code>REFUND_REQUESTED</code> calls <code>initiateRefund</code>, which inserts a new <code>refund_requests</code> row every time. The table has no unique key per payment, so a redelivered event creates a second refund record. Also, in this copy I found no caller of <code>processRefund</code> (the old refund-retry job is "superseded, not started"), and <code>REFUND_COMPLETED</code> events have no route in the worker. Fix: unique key on the refund intent, and a worker that really sends PENDING refunds.',
        f: ['safegold/apps/safegold-service/src/services/central-refund.service.ts', 'safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Reversing entries are already the rule',
        x: 'TripFolio\'s money rule says the ledger is append-only and corrections are reversing entries with <code>reason</code> and <code>actor_id</code>. A refunded shared expense would add negative split rows; <code>allocate</code> already works on magnitude so a refund splits symmetrically.',
        f: ['tripfolio/.claude/rules/money-ledger.md', 'tripfolio/packages/domain/src/money/split.ts'] }
    ],
    say: 'A refund should be a new record plus reversing ledger entries, never an edit. In KanzPay we do not yet reverse commission or loyalty on refund, and in safegold the refund outbox consumer inserts a new refund row on every delivery, so I would add a unique refund intent and reversing entries keyed by refund id.'
  },
  { // 5. Sagas
    items: [
      { p: 'safegold', k: 'used', h: 'Gold buy is a saga with a refund compensation',
        x: 'Step 1: <code>buy-gold-verify</code> locks the SafeGold price (about 10 min). Step 2: buyer pays on a PSP. Step 3: <code>buyGoldConfirm</code> at SafeGold. If step 3 fails or the lock expired, the compensation is a refund through the outbox (<code>SAFEGOLD_TIMEOUT</code>). If the confirm result is unknown, it checks <code>fetchFinalOrderStatus</code> first and does not refund on "pending".',
        flow: ['verify (price lock)', 'PSP payment', 'SafeGold confirm', 'fail -> REFUND_REQUESTED'],
        f: ['safegold/apps/safegold-service/src/services/gold-buy.service.ts', 'safegold/apps/safegold-service/src/services/safegold-confirm-status.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Choreography across three services',
        x: 'A store sale runs as events, not one coordinator: safegold completes the session, emits <code>payment.success</code>, KanzPay accrues commission and loyalty, then PATCHes gift metadata back to safegold, which later emits <code>gold.gift.success</code>. On <code>payment.failed|expired</code>, KanzPay releases the loyalty reserve (the compensation).',
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts', 'kanzPay_Backend/src/modules/seller-loyalty/seller-loyalty-redeem.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Payout waits for the webhook, not the reply',
        x: 'Custody payout: claim ledger, insert payout INITIATED, call Lean via safegold, then stay INITIATED "awaiting Lean webhook". <code>merchant.payout.success</code> posts the PAYOUT debit; <code>merchant.payout.failed</code> marks FAILED with no debit. Each step is local and confirmed by an event.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] }
    ],
    say: 'Our gold buy is a saga: lock the SafeGold price, take payment on a PSP, confirm at SafeGold, and if confirm fails the compensation is a refund written to the outbox. Across KanzPay and safegold the store-sale flow is choreographed by events, which works, but the state is spread over two services, so an orchestrated status record would be easier to debug.'
  }
]);

U('be-failures', [
  { // 1. Three outcomes, not two
    items: [
      { p: 'safegold', k: 'used', h: 'Ambiguous SafeGold confirm: unknown is not failed',
        x: 'After the buyer paid, safegold calls SafeGold <code>buyConfirm</code>. If that call times out or the network drops, the code does not refund. It calls <code>tryFetchFinalOrderStatus(txid)</code>: status 1 means success, 2 means failed (refund via outbox), and 0 or "status check also failed" means leave it PENDING. The comment says "do not false-refund".',
        flow: ['Buyer paid (PSP)', 'safegold buyConfirm', 'timeout?', 'order status API', 'success / refund / stay PENDING'],
        f: ['safegold/apps/safegold-service/src/services/gold-buy.service.ts', 'safegold/apps/safegold-service/src/services/safegold-confirm-status.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Payout timeout is treated as a failure',
        x: 'In <code>settleCommissionLedgerPayout</code>, any error from <code>createMerchantPayoutClient</code> (including a lost reply after Lean accepted) marks the payout and ledger FAILED. The cron then retries with a new key, so the seller could be paid twice. Fix: add an UNKNOWN state for timeouts and 5xx, ask Lean/safegold by <code>clientReferenceId = payouts.id</code> before any retry, and reuse the same key.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Payout success comes from the webhook',
        x: 'The good half of the same flow: a successful Lean call only leaves the payout INITIATED. Money is marked sent only when <code>merchant.payout.success</code> arrives, and the finalize handlers return early if already SUCCESS.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] }
    ],
    say: 'In safegold, when the SafeGold confirm times out we ask the order-status API before doing anything, and if that is also unclear we leave the buy pending rather than refund. In KanzPay the custody payout still treats a timeout as a failure and retries with a new key, which is the double-payout risk I would fix with an UNKNOWN state and reconciliation by our reference.'
  },
  { // 2. Timeouts everywhere
    items: [
      { p: 'kanzpay', k: 'used', h: '5 s timeout on every oxy-auth call',
        x: '<code>fetchOxyAuth</code> uses an <code>AbortController</code> with <code>setTimeout</code> (<code>TIMEOUT_MS = 5000</code>) and clears it in <code>finally</code>. An <code>AbortError</code> maps to 503 "auth service timed out", separate from "unreachable". AML screening and partner document fetch use <code>AbortSignal.timeout(15_000)</code>.',
        f: ['kanzPay_Backend/src/services/oxy-auth-client.ts', 'kanzPay_Backend/src/services/aml/screen-person.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'No timeout on calls to safegold-service',
        x: '<code>paymentServiceFetch</code> accepts a <code>signal</code>, but <code>callPaymentService</code> never passes one. Node fetch then waits up to minutes. A hung safegold call holds an Express request and, inside crons, stalls the payout loop. Fix: <code>AbortSignal.timeout</code> per call type (reads about 5 s, writes about 15 s).',
        flow: ['Seller app', 'KanzPay callPaymentService (no timeout)', 'safegold-service', 'SafeGold UAE / PSP'],
        f: ['kanzPay_Backend/src/services/payment/payment-requests.client.ts', 'kanzPay_Backend/src/services/payment/payment-service-http.ts'] },
      { p: 'safegold', k: 'fix', h: 'SafeGold timeout equals the nginx timeout',
        x: 'The SDK default is <code>SAFEGOLD_HTTP_TIMEOUT_MS</code> = 60 s. PM2 lowers it to 15 s only for the worker; the API keeps 60 s, the same as nginx <code>proxy_read_timeout 60s</code>. <code>buyGoldVerify</code> makes 3-4 SafeGold calls in a row, so nginx returns 504 while Node keeps working. Fix: a total deadline per request (for example 8 s) and an API timeout below 10 s.',
        f: ['safegold/packages/safegold-sdk/src/http/SafeGoldHttpClient.ts', 'safegold/ecosystem.config.cjs', 'safegold/DEPLOY_EC2.md'] },
      { p: 'tripfolio', k: 'used', h: 'MSG91 call has a 5 s timeout',
        x: 'The MSG91 adapter sends with <code>signal: AbortSignal.timeout(this.#cfg.timeoutMs)</code> (5 s). Network and 5xx errors become <code>SmsDeliveryError</code> with <code>retryable: true</code>.',
        f: ['tripfolio/apps/api/src/auth/sms/msg91.ts', 'tripfolio/apps/api/src/auth/sms/types.ts'] }
    ],
    say: 'KanzPay\'s oxy-auth client has a 5-second AbortController timeout that maps to a clean 503, but the calls to safegold have none, and safegold\'s own SafeGold timeout equals nginx\'s 60 seconds, which is how we got 504s. I would give every outbound call a timeout from the dependency\'s p99 and a total deadline per request.'
  },
  { // 3. Retries done right
    items: [
      { p: 'kanzpay', k: 'used', h: 'Zoho Desk: retry only transient errors, with jitter',
        x: 'The Zoho Desk client retries at most 2 times, only on 429/502/503/504 and network errors, waiting <code>300 * 2^attempt</code> ms plus up to 100 ms of random jitter. A 400 is not retried.',
        f: ['kanzPay_Backend/src/services/zoho/zoho-desk.client.ts'],
        code: "if (isRetryableStatus(response.status) && attempt < MAX_RETRIES) {\n  await sleep(300 * 2 ** attempt + Math.floor(Math.random() * 100));\n  continue;\n}" },
      { p: 'safegold', k: 'used', h: 'No blind retries on money calls to SafeGold',
        x: 'The SafeGold SDK retries only once, on 401 (refresh the token, try again). It never retries 5xx or timeouts, because buy and sell are not safe to repeat. The India client says it directly: "No retries here: the caller decides".',
        f: ['safegold/packages/safegold-sdk/src/http/SafeGoldHttpClient.ts'] },
      { p: 'safegold', k: 'fix', h: 'Retries at two layers, and a timeout shorter than them',
        x: 'The webhook dispatcher retries 3 times (1 s, 3 s, 9 s, 10 s timeout each, up to about 34 s). The outbox worker wraps it in a 20 s <code>withTimeout</code> and retries the row 3 more times. So one event can be sent up to 9 times, and the outbox marks a row FAILED while the dispatcher is still sending it. <code>withTimeout</code> uses <code>Promise.race</code>, which does not cancel the work. Fix: retry at one layer (the outbox, with backoff) and pass an <code>AbortSignal</code> down.',
        f: ['safegold/apps/safegold-service/src/webhooks/gold.event.dispatcher.ts', 'safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] },
      { p: 'buyer', k: 'used', h: 'Buyer app never retries mutations',
        x: 'TanStack Query in the buyer app retries queries only on network errors and 5xx (max 2), never on 4xx, and mutations have <code>retry: false</code>. Paying twice is not something the client library will do by itself.',
        f: ['kanzPay_Buyer/lib/api/query-client.ts'] }
    ],
    say: 'I retry only transient errors on safe operations: Zoho calls use exponential backoff with jitter, the buyer app never retries mutations, and the SafeGold SDK deliberately does not retry buys. In safegold I found retries stacked at two layers with a timeout shorter than the inner retries, so I would keep retries only in the outbox.'
  },
  { // 4. Circuit breakers
    items: [
      { p: 'safegold', k: 'used', h: 'PSP circuit breaker with probes and shadow mode',
        x: '<code>psp_health</code> keeps one row per card PSP (MBME, N-Genius). Three transport failures in a row within 3 minutes open the breaker; 3 good probes about 60 s apart close it. Only "PSP did not answer" counts (timeout, connection error, 5xx); a 4xx resets the count. One <code>UPDATE ... RETURNING</code> flips the state so two processes cannot both flip it. Routing then fails over card traffic MBME to N-Genius, behind <code>CARD_FAILOVER_ENABLED</code>; when off, it runs in shadow mode.',
        flow: ['PSP call fails', 'psp_health counter', 'open', 'chooseProvider picks other PSP', 'probe job closes'],
        f: ['safegold/apps/safegold-service/src/services/psp-health.service.ts', 'safegold/apps/safegold-service/src/services/checkout-routing.service.ts', 'safegold/apps/safegold-service/src/jobs/psp-probe.job.ts', 'kanzPay_Backend/docs/seller-gateway-failover.md'] },
      { p: 'safegold', k: 'used', h: 'Graceful degradation for gold rates',
        x: 'If SafeGold rates are slow or down, the Home screen gets the last good rates (stale-while-revalidate), or a DB snapshot after a restart. Stale rates have <code>rate_id</code> blanked, so they can be shown but never used to buy. Buys always fetch a live price.',
        f: ['safegold/apps/safegold-service/src/services/user.service.ts'] },
      { p: 'kanzpay', k: 'could', h: 'A breaker around safegold-service itself',
        x: 'Every KanzPay payment call goes to safegold. A simple per-process breaker around <code>callPaymentService</code> (open after N timeouts, fail fast with 503 for 30 s) would stop seller-app requests piling up during a safegold outage, together with the missing timeouts.',
        f: ['kanzPay_Backend/src/services/payment/payment-requests.client.ts'] }
    ],
    say: 'In safegold we built a PSP circuit breaker: three transport failures in three minutes open it, three good probes close it, 4xx never counts, and a single atomic UPDATE flips the state across processes. We ran it in shadow mode first, logging what it would do, before letting it fail card traffic over from MBME to N-Genius.'
  }
]);

U('be-ratelimit', [
  { // 1. Why not an in-memory counter
    items: [
      { p: 'kanzpay', k: 'fix', h: 'OTP limits live in process memory',
        x: 'KanzPay\'s OTP send limiter (5 per destination per 10 minutes in prod) uses <code>express-rate-limit</code> with its default MemoryStore. The team doc says it plainly: "Restarting the process clears counters. Multi-replica shared Redis limits are not wired yet." Today there is one instance, so it works; with 3 instances a phone could get 15 OTPs, and every deploy resets the count.',
        f: ['kanzPay_Backend/src/common/otp-send-rate-limit.ts', 'kanzPay_Backend/docs/otp-send-rate-limits.md'] },
      { p: 'safegold', k: 'fix', h: 'Already 2x: PM2 cluster with two API processes',
        x: 'safegold runs <code>safegold-api</code> as a PM2 cluster of 2. Its global limiter (1000 requests per 15 min per IP) and the session-poll limiter use MemoryStore, so each process counts on its own and the real limit is about 2000. Fix: <code>rate-limit-redis</code> store on the Redis it already connects to.',
        f: ['safegold/apps/safegold-service/src/app.ts', 'safegold/ecosystem.config.cjs'] },
      { p: 'tripfolio', k: 'used', h: 'Limits stored in Postgres, shared by all instances',
        x: 'TripFolio sets Better Auth <code>rateLimit.storage: "database"</code>, so counters live in the <code>rate_limit</code> table, which every Render instance shares. The OTP abuse policy also reads the shared <code>otp_events</code> table. The cost: every auth request writes to the one database; at scale those counters would move to Redis.',
        f: ['tripfolio/apps/api/src/auth/auth.ts', 'tripfolio/packages/db/src/schema/otp-events.ts'] }
    ],
    say: 'KanzPay and safegold both use express-rate-limit\'s memory store, so limits are per process and reset on deploy; safegold already runs two API processes, so its limits are effectively doubled. In TripFolio I stored counters in Postgres from day one so every instance shares them, and I would move to Redis only when that write load matters.'
  },
  { // 2. Token bucket vs sliding window
    items: [
      { p: 'tripfolio', k: 'used', h: 'Sliding windows over an event log',
        x: 'The OTP policy does not keep counters. It reads the last 24 h of <code>otp_events</code> and counts sends in the trailing hour and day from "now" (5/h per phone and requester, 20/h and 50/day per IP). That is an exact sliding-window log. It also has a cooldown ladder 30, 60, 120, 300 s and computes <code>retryAfterSec</code> from when the oldest blocking event leaves the window.',
        f: ['tripfolio/packages/domain/src/auth/otp-policy.ts', 'tripfolio/apps/api/src/auth/otp-guard.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Fixed windows with express-rate-limit',
        x: 'KanzPay\'s limits are fixed windows: login/verify-OTP 10 per minute, PIN 20 per minute, OTP send 5 per 10 minutes per destination plus 10 per client. Simple, but a user can fire 5 at the end of one window and 5 at the start of the next.',
        f: ['kanzPay_Backend/src/app.ts', 'kanzPay_Backend/src/common/otp-send-rate-limit.ts'] },
      { p: 'safegold', k: 'could', h: 'Token bucket for calls to SafeGold',
        x: 'SafeGold\'s own APIs can rate-limit us. A token bucket (for example 5 tokens per second, burst 10) in front of the SDK would allow short bursts on Home load but keep a steady rate, instead of hitting SafeGold\'s 429 during a spike.',
        f: ['safegold/packages/safegold-sdk/src/http/SafeGoldHttpClient.ts'] }
    ],
    say: 'KanzPay uses simple fixed windows, which allow a burst at the window edge. For TripFolio OTPs I used an exact sliding window: the policy counts real send events in the trailing hour and day and returns a precise Retry-After from the oldest event that blocks.'
  },
  { // 3. Doing it safely (atomic)
    items: [
      { p: 'auth', k: 'fix', h: 'OTP attempt counter is read-then-write in Redis',
        x: 'In oxy-auth, <code>incrementAttempts</code> does <code>GET</code> and <code>TTL</code>, adds 1 in Node, then <code>SET</code>s the JSON back. Ten parallel wrong guesses can all read "attempts = 2" and all pass the max-attempts check. Fix: keep the counter in its own key with <code>INCR</code> (atomic), or a Lua script that increments and checks in one step.',
        f: ['oxy-auth/src/adapters/redis/otp-store.redis.ts'],
        code: "// atomic version\nconst n = await redis.incr('otp:attempts:' + txId);\nif (n === 1) await redis.expire('otp:attempts:' + txId, ttl);\nif (n > max) throw tooMany();" },
      { p: 'tripfolio', k: 'used', h: 'Atomic check-and-reserve with advisory locks',
        x: 'TripFolio makes the check and the "use one" step a single move in Postgres: <code>reserveSend</code> opens a transaction, takes <code>pg_advisory_xact_lock</code> on the phone and then the IP (always that order, so no deadlock), reads history, decides, and inserts the <code>send</code> row before commit.',
        flow: ['POST send-otp', 'BEGIN + advisory lock (phone, IP)', 'decideOtpSend', 'INSERT send row', 'COMMIT'],
        f: ['tripfolio/apps/api/src/auth/otp-guard.ts'] },
      { p: 'tripfolio', k: 'fix', h: 'The verify path is not locked',
        x: '<code>checkVerify</code> reads the lockout state without a lock, and failures are written after. A burst of parallel wrong codes can pass the check together. Damage is bounded by Better Auth\'s 3 attempts per code and the 10/min verify limit, but the same lock as <code>reserveSend</code> would close it.',
        f: ['tripfolio/apps/api/src/auth/otp-guard.ts'] }
    ],
    say: 'A limiter must check and consume in one atomic step. I found oxy-auth\'s OTP attempt counter doing GET then SET, so parallel guesses can exceed the limit, and the fix is INCR or a Lua script. In TripFolio I made the OTP reservation atomic with transaction-scoped advisory locks taken in a fixed order.'
  },
  { // 4. What if Redis goes down
    items: [
      { p: 'kanzpay', k: 'used', h: 'Fail open for caches, fail closed for OTP',
        x: 'KanzPay chose per path. <code>tryGetRedis()</code> never throws, so the seller-home caches fall back to memory when Redis is down (fail open). OTP registration sessions and SSO handoff use <code>getRedis()</code> and return 503 (fail closed), because guessing there is unsafe. Redis connect has a 1.5 s timeout.',
        f: ['kanzPay_Backend/src/services/redis/client.ts', 'kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Client never reconnects after a drop',
        x: 'The Redis client is created with <code>reconnectStrategy: false</code> and the module keeps the old <code>connectPromise</code>. After one network blip, <code>getRedis()</code> keeps returning a closed client until the process restarts, so OTP signup stays broken. Fix: reset the promise on <code>end</code>/<code>error</code>, or allow reconnects with backoff.',
        f: ['kanzPay_Backend/src/services/redis/client.ts'] },
      { p: 'food', k: 'used', h: 'Redis calls fail fast in the Food API',
        x: 'The Food API\'s ioredis client uses <code>enableOfflineQueue: false</code>, <code>commandTimeout: 3000</code> and <code>maxRetriesPerRequest: 3</code>, with the comment that a slow Redis read "must never hold an HTTP request open". Menu drafts live only in Redis, so Redis down means 503 for drafts.',
        f: ['Food_app_APIs/src/shared/redis/redis-client.ts', 'Food_app_APIs/src/modules/menu/services/menu-draft-cache.service.ts'] }
    ],
    say: 'In KanzPay we decided per path: caches fail open to memory when Redis is down, while OTP and SSO handoff fail closed with a 503. One bug I would fix is that the Redis client never reconnects after a drop, so a single blip breaks signup until a restart.'
  },
  { // 5. Rate vs concurrency limiting
    items: [
      { p: 'kanzpay', k: 'used', h: 'The DB pool is a concurrency limit',
        x: 'Each KanzPay pg pool has <code>max: 20</code> and <code>connectionTimeoutMillis: 10_000</code>: at most 20 queries at once per pool, and a request waiting longer than 10 s fails fast instead of hanging. That is a concurrency limiter, not a rate limiter.',
        f: ['kanzPay_Backend/src/db/client.ts'] },
      { p: 'kanzpay', k: 'could', h: 'Limit how many statement PDFs build at once',
        x: 'Seller statement PDFs are laid out by pdfkit on the main thread. A rate limit does not help if five sellers ask at the same second. A small semaphore (for example 2 PDFs at a time, others wait or get 429) protects the payment endpoints that share the event loop.',
        f: ['kanzPay_Backend/src/modules/payments/statement-pdf.service.ts'] },
      { p: 'safegold', k: 'used', h: 'Outbox batch size caps work in flight',
        x: 'The worker processes <code>OUTBOX_BATCH_SIZE</code> events per tick (2 in prod), one after another, with a separate DB pool of 5. That caps how many refunds and webhooks run at once. The trade-off is throughput: about 120 events per hour, which can back up during bursts.',
        f: ['safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts', 'safegold/ecosystem.config.cjs'] }
    ],
    say: 'Rate limits stop abuse; concurrency limits protect heavy work. Our DB pools are concurrency limits with a 10-second fail-fast wait, and safegold\'s outbox caps in-flight work by batch size; the next one I would add is a small semaphore around statement PDF generation, which runs on the API event loop.'
  },
  { // 6. Provider quotas
    items: [
      { p: 'safegold', k: 'used', h: 'Shield SafeGold\'s rate limits with cache and coalescing',
        x: 'SafeGold rate endpoints can be rate-limited, and Home calls balance, wallet and rates together. safegold caches rates (30 s, capped by the vendor validity), and <code>coalesceInflight</code> makes many identical in-flight calls share one vendor request. The user never sees SafeGold\'s 429 on Home.',
        flow: ['Buyer app Home', 'safegold /rates', 'cache or one in-flight call', 'SafeGold UAE'],
        f: ['safegold/apps/safegold-service/src/utils/coalesce-inflight.ts', 'safegold/apps/safegold-service/src/services/user.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Seller app burst cut from 10 calls to 1',
        x: 'The Flutter seller app fired the same URL about 10 times in parallel, and each went to safegold. <code>loadWithCoalescedTtlCache</code> keeps one in-flight promise per key plus a 15 s Redis/memory cache, so safegold sees one call per burst.',
        f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts', 'kanzPay_Backend/docs/seller-api-latency.md'] },
      { p: 'tripfolio', k: 'could', h: 'MSG91 SMS through a queue at the provider\'s pace',
        x: 'Today the OTP SMS is sent without awaiting and never retried. With pg-boss, the send becomes a job; workers send through one shared limiter keyed by the MSG91 account, retry on <code>SmsDeliveryError.retryable</code>, and could fail over to a second provider. OTP caps already bound SMS cost.',
        f: ['tripfolio/apps/api/src/auth/auth.ts', 'tripfolio/apps/api/src/auth/sms/types.ts'] }
    ],
    say: 'SafeGold can rate-limit us, so safegold caches rates and coalesces identical in-flight calls, and in KanzPay a single-flight cache turned a ten-call burst from the seller app into one upstream call. For hard outbound quotas, like SMS in TripFolio, I would queue the work and send through one shared limiter keyed by the provider account.'
  }
]);

U('be-realtime', [
  { // 1. Three ways to get updates
    items: [
      { p: 'buyer', k: 'used', h: 'Polling: checkout status every 3 s',
        x: 'After the buyer comes back from the card or bank page, the app polls <code>GET /api/v1/payments/payment-sessions/:id</code> on safegold every 3 s (<code>PAYMENT_SESSION_POLL_MS</code>) and stops when the status is terminal. The pending payment requests list polls every 15 s, only while that tab is visible.',
        flow: ['Buyer app', 'GET payment-session (every 3 s)', 'safegold-service', 'status PAID: stop'],
        f: ['kanzPay_Buyer/components/features/buy/use-payment-session-poll.ts', 'kanzPay_Buyer/lib/payments/pending-payment-requests-refresh.ts'] },
      { p: 'food', k: 'used', h: 'WebSockets: Socket.IO for live orders',
        x: 'The Food API runs Socket.IO with three namespaces, <code>/buyer</code>, <code>/seller</code>, <code>/delivery</code>, on the same HTTP server. The kitchen gets <code>order:new</code> in room <code>seller:{sellerId}</code>; everyone tracking an order gets <code>order:status_changed</code> in <code>order:{orderId}</code>; drivers send <code>location:update</code> and the buyer sees the rider move.',
        f: ['Food_app_APIs/src/shared/services/socket.ts', 'Food_app_APIs/REALTIME_ORDERS_ARCHITECTURE.md'] },
      { p: 'kanzpay', k: 'used', h: 'No sockets in KanzPay: push plus polling',
        x: 'kanzPay_Backend has no WebSockets or SSE. "Realtime" means an FCM push (<code>PAYMENT_REQUEST_CREATED</code>, payment completed) and the app refetching. Push is the fast path; polling covers the cases where push is muted or blocked.',
        f: ['kanzPay_Backend/src/services/push/fcm-sender.ts', 'kanzPay_Buyer/lib/payments/pending-payment-requests-refresh.ts'] }
    ],
    say: 'I have shipped all three styles: the KanzPay buyer app polls safegold every 3 seconds during checkout, the Food platform uses Socket.IO namespaces and rooms for live kitchen and rider updates, and KanzPay relies on FCM push with polling as the fallback.'
  },
  { // 2. Both are HTTP, what is the real difference
    items: [
      { p: 'buyer', k: 'used', h: 'Polling = many short requests that mostly say "no news"',
        x: 'During a 60 s card checkout, the 3 s poll sends about 20 requests, and most answer "PENDING". safegold even has a separate per-user rate-limit bucket for session polling in <code>app.ts</code> so polling does not eat the global limit.',
        f: ['kanzPay_Buyer/components/features/buy/use-payment-session-poll.ts', 'safegold/apps/safegold-service/src/app.ts'] },
      { p: 'safegold', k: 'could', h: 'One SSE stream per payment session',
        x: 'safegold could expose <code>GET /payment-sessions/:id/events</code> with <code>text/event-stream</code>: one request whose response stays open, and the server writes <code>event: status</code> when <code>completeSession</code> runs. One request instead of 20, and the update arrives the moment the PSP webhook lands.',
        flow: ['Buyer app (EventSource)', 'safegold SSE endpoint', 'completeSession', 'event: PAID'],
        f: ['safegold/apps/safegold-service/src/services/payment-session-lifecycle.service.ts'] }
    ],
    say: 'Both are HTTP, but polling is many request-response cycles while SSE is one response the server keeps writing to. Our checkout poll sends about twenty requests a minute, mostly "still pending", which is why safegold needed its own rate-limit bucket for it; an SSE stream per session would send one request and deliver PAID instantly.'
  },
  { // 3. Which one for refund status
    items: [
      { p: 'safegold', k: 'could', h: 'Refund status: polling or SSE, plus push',
        x: 'safegold refunds can stay PENDING for days (VaultsPay reviews by hand). Updates are rare and one-way, so a WebSocket is overkill. Show status by polling with backoff while the screen is open (or SSE), and send an FCM push through KanzPay\'s notification outbox when it reaches COMPLETED or FAILED.',
        f: ['safegold/apps/safegold-service/src/services/central-refund.service.ts', 'kanzPay_Backend/src/services/push/notification-outbox.ts'] },
      { p: 'food', k: 'used', h: 'WebSockets where traffic really is two-way',
        x: 'Food uses sockets for traffic that is frequent and two-way: driver GPS, order chat (<code>chat:message</code>, typing, ticks), dispatch offers that drivers accept. That is where WebSockets earn their cost.',
        f: ['Food_app_APIs/src/shared/services/socket.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Expense list sync during a trip',
        x: 'BRD asks shared trip data to stay in sync across devices. New expenses are server-to-client and not very frequent, so SSE (or polling while the trip screen is open) plus Expo push is enough. Nothing is built yet.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md'] }
    ],
    say: 'For something like refund status, which is rare and server-to-client, I would poll with backoff or use SSE, and send a push when it finishes. I keep WebSockets for genuinely two-way, chatty traffic, like the Food app\'s rider GPS and order chat.'
  },
  { // 4. When the connection drops
    items: [
      { p: 'food', k: 'used', h: 'Rejoin rooms and send current state on reconnect',
        x: 'When a Food socket connects, the server auto-joins the buyer, driver or seller to the rooms of their active orders, then emits <code>order:state_sync</code> with the current order. So a phone that lost signal gets the latest state, not a gap. Heartbeats: <code>pingInterval 25000</code>, <code>pingTimeout 20000</code>.',
        f: ['Food_app_APIs/src/shared/services/socket.ts'] },
      { p: 'food', k: 'used', h: 'Generation counter drops stale results',
        x: 'Buyer <code>order:track</code> uses a per-order <code>generation</code> number. If the buyer untracks or re-tracks before an async lookup returns, the old result is thrown away instead of being sent late.',
        f: ['Food_app_APIs/src/shared/services/socket.ts'] },
      { p: 'buyer', k: 'used', h: 'Re-read the truth after returning from checkout',
        x: 'When the buyer comes back from the PSP page (the WebView may have been reloaded and in-memory state lost), <code>process-payment-return.ts</code> does not trust the return URL alone: it calls <code>fetchPaymentSessionStatus</code> on safegold and continues from the real status. Same idea as "send current state on reconnect".',
        f: ['kanzPay_Buyer/lib/payments/process-payment-return.ts'] }
    ],
    say: 'Connections always drop on mobile, so on the Food platform a reconnecting socket is put back into its active order rooms and immediately gets order:state_sync with the current state, rather than relying on replaying every missed event.'
  },
  { // 5. Scaling WebSockets and SSE
    items: [
      { p: 'food', k: 'fix', h: 'No Redis adapter: only works on one process',
        x: 'Socket.IO in the Food API has no <code>@socket.io/redis-adapter</code>. An <code>io.to(room).emit</code> only reaches sockets on the same process. Today there is one container, so it works; a second instance would silently miss events. Fix: Redis adapter on the Redis it already runs, plus sticky sessions because long-polling fallback needs them.',
        flow: ['Seller on server A', 'order paid on server B', 'Redis pub/sub adapter', 'server A emits to seller'],
        f: ['Food_app_APIs/src/shared/services/socket.ts', 'Food_app_APIs/REALTIME_ORDERS_ARCHITECTURE.md'] },
      { p: 'food', k: 'fix', h: 'Seller can join any order room',
        x: 'Buyer <code>order:track</code> checks ownership, but the seller handler joins <code>order:{orderId}</code> with no ownership check, so a seller could receive another restaurant\'s order events. Socket CORS is <code>origin: "*"</code>. Authorise every room join, not just the connection.',
        f: ['Food_app_APIs/src/shared/services/socket.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Postgres LISTEN/NOTIFY to fan out SSE',
        x: 'With several Render instances, a planned trip SSE endpoint could use Postgres <code>LISTEN/NOTIFY</code> (no Redis needed at bootstrap): the API that writes an expense notifies channel <code>trip_&lt;id&gt;</code>, and every instance forwards it to its own open streams.',
        f: ['tripfolio/docs/adr/0003-fastify-drizzle-postgres.md'] }
    ],
    say: 'Each socket lives on one server, so you need a broadcast layer. Our Food Socket.IO server has no Redis adapter, which is fine on one container but would silently drop events on a second; the fix is the Redis adapter plus sticky sessions, and authorising every room join, which I found missing for sellers.'
  }
]);

U('be-events', [
  { // 1. Queue vs pub/sub
    items: [
      { p: 'safegold', k: 'used', h: 'Outbox is a queue; webhook_consumers is the subscriber list',
        x: 'Inside safegold, <code>outbox_events</code> is a work queue: each row is claimed by one worker. Delivery is closer to pub/sub: the dispatcher looks up the consumer for the event\'s <code>appSource</code> in <code>webhook_consumers</code> (KanzPay seller, KanzPay buyer, Food app...) and POSTs to every callback URL registered there. New consumers register a row; the publisher code does not change.',
        flow: ['outbox_events (queue)', 'goldEventDispatcher', 'webhook_consumers by appSource', 'KanzPay / Food app callbacks'],
        f: ['safegold/apps/safegold-service/src/webhooks/gold.event.dispatcher.ts', 'safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] },
      { p: 'safegold', k: 'fix', h: 'One failing subscriber makes the others get duplicates',
        x: 'A consumer can have several comma-separated callback URLs, all tried with <code>Promise.allSettled</code> under one outbox row. If one URL fails, the whole row is retried, so the URLs that already succeeded receive the event again. Real pub/sub gives each subscriber its own queue and its own retries (for example SNS topic to one SQS queue per consumer, or one outbox delivery row per consumer).',
        f: ['safegold/apps/safegold-service/src/webhooks/gold.event.dispatcher.ts'] },
      { p: 'kanzpay', k: 'used', h: 'KanzPay reacts to events by name',
        x: '<code>processOxyWebhook</code> is the subscriber side: it switches on <code>X-SafeGold-Event</code> (<code>payment.success</code>, <code>gold.buy.confirmed</code>, <code>merchant.payout.success</code>, <code>split.*</code>...), and anything unknown goes to <code>enqueuePushFromSafegoldEvent</code> so it at least becomes a push.',
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts', 'kanzPay_Backend/src/services/push/safegold-push.handler.ts'] }
    ],
    say: 'In safegold the outbox is a queue, one worker per row, and delivery fans out to the consumers registered in webhook_consumers, so adding the Food app needed no publisher change. The weakness is that all URLs of a consumer share one retry, so one failing endpoint causes duplicates for the others; per-subscriber delivery rows or SNS to SQS would fix it.'
  },
  { // 2. Event-driven architecture
    items: [
      { p: 'kanzpay', k: 'used', h: 'KanzPay derives its money books from safegold events',
        x: 'safegold owns payments. KanzPay never asks "is this paid?" in a loop; it reacts to <code>payment.success</code> and builds the commission ledger, custody book and loyalty from it. That decoupling let safegold add PSPs (MBME, TrySpare, VaultsPay) without KanzPay changes. The cost is eventual consistency and the 48 h recon cron as a backstop.',
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts', 'kanzPay_Backend/src/modules/webhook/payment-success-recon.service.ts'] },
      { p: 'safegold', k: 'used', h: 'Internal consumers inside one service',
        x: 'safegold also has an internal dispatcher: events like a SafeGold sell confirmation go to small consumers (<code>sell-confirm-payout</code>, <code>safegold-sync</code>, <code>kyc-status</code>), each doing one reaction. Side effects after a PSP payment are a registry of handlers (gold buy, delivery, corporate gift, seller auto-gold).',
        f: ['safegold/apps/safegold-service/src/webhooks/internal/internal.event.dispatcher.ts', 'safegold/apps/safegold-service/src/services/webhook-side-effects/side-effect.registry.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Hard to trace one payment across services',
        x: 'There is no <code>x-request-id</code> or correlation id passed from the buyer app to KanzPay to safegold and back in the webhook. To follow one payment you grep logs for the payment request id in two services. Add a correlation id to every event and log line (the Food API already uses AsyncLocalStorage for this).',
        f: ['kanzPay_Backend/src/app.ts'] }
    ],
    say: 'KanzPay is event-driven towards safegold: we never poll payment state, we build commission, custody and loyalty from payment.success, which let safegold add new PSPs without touching us. The price is eventual consistency, a recon cron, and tracing; we have no correlation id across the services yet, which is the first thing I would add.'
  },
  { // 3. Designing good events
    items: [
      { p: 'safegold', k: 'used', h: 'Past-tense names and fat payloads',
        x: 'Events are named as facts: <code>payment.success</code>, <code>gold.buy.confirmed</code>, <code>merchant.payout.failed</code>. <code>payment.success</code> carries what KanzPay needs without calling back: <code>paymentRequestId</code>, <code>merchantUserId</code>, <code>amountMinor</code> (integer fils), <code>currency</code>, <code>gateway</code>, and <code>fundsRouting</code>, the authoritative "did money reach the seller or the platform" signal.',
        f: ['safegold/apps/safegold-service/src/services/webhook-side-effects/index.ts'] },
      { p: 'safegold', k: 'fix', h: 'No event id and no schema version',
        x: 'The outbound shape is <code>{ event, appSource, timestamp, data }</code>. There is no unique event id, so consumers must dedupe on business keys, and no version field, so changing <code>data</code> is risky. <code>X-Timestamp</code> is sent but not inside the HMAC, so it gives no replay protection. Add <code>eventId</code> (the outbox row id), <code>version</code>, and sign the timestamp.',
        f: ['safegold/apps/safegold-service/src/webhooks/gold.event.dispatcher.ts'],
        code: "{ eventId: outboxRow.id, event: 'payment.success', version: 2,\n  occurredAt: '2026-11-23T10:00:00Z', data: { paymentRequestId, amountMinor, currency } }" },
      { p: 'kanzpay', k: 'fix', h: 'Webhook body is not schema-validated',
        x: 'KanzPay validates API input with Zod, but the webhook body is checked by hand with many <code>typeof x === "string"</code> checks. A Zod schema per event type (shared with safegold as a contract) would catch a renamed field at the edge instead of deep in commission code.',
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts'] }
    ],
    say: 'safegold\'s events are named as facts and carry enough data, amount in minor units, currency, and an authoritative funds-routing flag, that KanzPay never calls back. What I would add is an event id from the outbox row, a schema version, a signed timestamp, and a Zod contract on the KanzPay side.'
  },
  { // 4. Event sourcing and CQRS
    items: [
      { p: 'kanzpay', k: 'used', h: 'Custody book: balance is the sum of entries',
        x: '<code>seller_custody_ledger_entries</code> is append-only: <code>CARD_GROSS_IN</code> +, <code>MDR_WITHHOLD</code> -, <code>OVERDUE_COMMISSION_RECOVERY</code> -, <code>PAYOUT</code> -. The seller\'s available money is <code>SUM(amount_aed)</code> (<code>getSellerCustodyAvailableBalance</code>), not a stored number. Like a passbook, it can be recomputed any time.',
        f: ['kanzPay_Backend/src/db/app/seller-custody-ledger.ts', 'kanzPay_Backend/src/modules/seller/seller-custody.service.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'The commission ledger is updated in place',
        x: '<code>seller_commission_ledgers</code> is a row per sale whose <code>status</code> and <code>settlement_status</code> are overwritten (PENDING, BILLED, PAID, CLAIMED...). The history of how it got there is lost. Status changes as appended events (or at least an audit row per transition) would make billing disputes answerable.',
        f: ['kanzPay_Backend/src/db/app/seller-commission-ledgers.ts'] },
      { p: 'tripfolio', k: 'used', h: 'otp_events: decisions derived from a log',
        x: 'TripFolio never stores "phone X is locked". It appends <code>send</code>, <code>verify_fail</code>, <code>verify_ok</code> rows to <code>otp_events</code>, and the pure <code>decideOtpSend</code> derives cooldowns, caps and lockouts from the history each time. The planned expense ledger follows the same rule: append-only, balances derived.',
        f: ['tripfolio/packages/db/src/schema/otp-events.ts', 'tripfolio/packages/domain/src/auth/otp-policy.ts', 'tripfolio/.claude/rules/money-ledger.md'] }
    ],
    say: 'KanzPay\'s custody book is event-sourcing-lite: append-only signed entries with the balance as their sum, so it can always be recomputed. In TripFolio the OTP abuse state is never stored, it is derived from an append-only otp_events log every time, and the planned expense ledger works the same way.'
  },
  { // 5. Delivery guarantees and ordering
    items: [
      { p: 'kanzpay', k: 'used', h: 'Forward-only transitions handle late events',
        x: 'Payout events can arrive late or twice. <code>finalizeCustodyPayoutSuccess</code> returns early if the payout is already SUCCESS, and a late <code>merchant.payout.failed</code> after SUCCESS is ignored with a warning. State only moves forward.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
      { p: 'safegold', k: 'fix', h: 'Gold transaction status has no guarded transitions',
        x: '<code>sg_transactions</code> has 13 statuses (PENDING, COMPLETED, REFUND_PENDING...) changed by plain <code>updateTransaction</code> calls. A late or out-of-order callback could move COMPLETED back. Fix: <code>UPDATE ... WHERE status = ANY(:allowedFrom)</code> and an explicit transition table.',
        f: ['safegold/apps/safegold-service/src/db/safegold/schema.ts', 'safegold/apps/safegold-service/src/services/gold-buy.service.ts'] },
      { p: 'safegold', k: 'fix', h: 'Dedupe on ciphertext, not on meaning',
        x: 'The SafeGold callback\'s event id is the SHA-256 of the raw encrypted body. If SafeGold re-encrypts a retry with a new random IV, the hash changes and the same event is processed twice. Dedupe on the decrypted <code>(event, tx_id, status)</code> instead.',
        f: ['safegold/apps/safegold-service/src/webhooks/safegold.webhook.route.ts'] },
      { p: 'safegold', k: 'used', h: 'At-least-once, oldest first',
        x: 'The outbox claims rows <code>ORDER BY created_at</code>, but a failed row is retried later while newer rows go out, so order is only roughly kept. That is why consumers must be idempotent and forward-only, as KanzPay\'s are.',
        f: ['safegold/apps/safegold-service/src/repositories/outbox-events.repository.ts'] }
    ],
    say: 'Our delivery is at-least-once with only rough ordering, so KanzPay\'s payout handlers are forward-only: a duplicate success returns early and a late failure after success is ignored. In safegold I would add the same guarded transitions to gold transactions and dedupe SafeGold callbacks on the decrypted content rather than the ciphertext hash.'
  }
]);

UL('idem', {
  items: [
    { p: 'kanzpay', k: 'used', h: 'Lost response, retry: same key, same session',
      x: 'This lab is the buyer checkout. The buyer app keeps one UUID in <code>payAttemptIdempotencyKeyRef</code>, KanzPay requires it as <code>x-idempotency-key</code>, and safegold returns the existing payment session on a retry. Without the key, a lost response plus a retry would open a second checkout.',
      flow: ['Buyer app (UUID)', 'KanzPay (required header)', 'safegold payment_sessions (unique key)', 'PSP'],
      f: ['kanzPay_Buyer/components/features/payments/payment-checkout-screen.tsx', 'kanzPay_Backend/src/modules/payments/payments.validation.ts', 'safegold/apps/safegold-service/src/services/payment-session.service.ts'] },
    { p: 'kanzpay', k: 'fix', h: 'The "new key per retry" mistake in payouts',
      x: 'Turn the key off in the lab and you see the custody payout bug: the payout cron uses <code>cron:ledger:&lt;id&gt;:&lt;Date.now()&gt;</code>, a new key per attempt, so Lean cannot tell a retry from a new payout.',
      f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
    { p: 'tripfolio', k: 'could', h: 'Double tap on "Add expense"',
      x: 'Planned: the app creates the key when the expense form opens and reuses it on every retry; the server stores key, request hash and response with a unique constraint.',
      f: ['tripfolio/.claude/rules/money-ledger.md'] }
  ],
  say: 'The lab is exactly our KanzPay checkout: one UUID per pay attempt reused on retries, required by the BFF and stored with a request hash by safegold. And the failure mode it shows, a fresh key per retry, is the bug I found in our payout cron.'
});

UL('queue', {
  items: [
    { p: 'safegold', k: 'used', h: 'Crash mid-job: stale rows are failed and retried',
      x: 'In safegold\'s outbox, a worker that dies leaves a row in PROCESSING. After 2 minutes <code>failStaleProcessing</code> marks it FAILED and it is claimed again, like a message reappearing after a visibility timeout.',
      f: ['safegold/apps/safegold-service/src/repositories/outbox-events.repository.ts'] },
    { p: 'safegold', k: 'fix', h: 'Slow worker and poison message',
      x: 'A slow refund call is cut by a 20 s <code>Promise.race</code> timeout but keeps running, and the row is retried: the "slow worker processes twice" case from the lab. A poison event fails 3 times and then sits FAILED forever with no alert: a DLQ nobody reads.',
      f: ['safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] },
    { p: 'kanzpay', k: 'used', h: 'Idempotent consumer on the receiving side',
      x: 'Tick "idempotent consumer" in the lab and you get KanzPay\'s webhook handler: a redelivered <code>payment.success</code> hits <code>ON CONFLICT (origin_payment_request_id) DO NOTHING</code> and changes nothing.',
      f: ['kanzPay_Backend/src/modules/seller/commission-accrual.service.ts'] }
  ],
  say: 'I have seen every case from this lab in safegold\'s outbox: a crashed worker\'s row comes back after a 2-minute stale timeout, a slow refund call times out but keeps running and gets retried, and a poison event ends up FAILED with no alert. That is why KanzPay\'s consumer dedupes on the payment request id.'
});

UL('outbox', {
  items: [
    { p: 'safegold', k: 'used', h: 'Outbox mode: refund intent in the same transaction',
      x: 'safegold\'s failed gold confirm updates <code>sg_transactions</code> and inserts <code>REFUND_REQUESTED</code> into <code>outbox_events</code> in one <code>db.transaction</code>. Crash anywhere and both or neither exist.',
      f: ['safegold/apps/safegold-service/src/services/gold-buy.service.ts'] },
    { p: 'safegold', k: 'fix', h: '"Save, then publish" mode in real life',
      x: 'The <code>payment.success</code> path is the lab\'s "save, then publish": the session commits first, the outbox row is written after. A crash in between loses the event until a 2-minute heuristic re-dispatches it.',
      flow: ['completeSession COMMIT', 'crash', 'no outbox row', '2-min recovery heuristic'],
      f: ['safegold/apps/safegold-service/src/services/webhook-side-effects/index.ts', 'safegold/apps/safegold-service/src/services/webhook-payment-resolver.service.ts'] }
  ],
  say: 'safegold shows both lab modes: refunds use a real outbox written in the same transaction as the status change, while payment.success is still "save then publish" with a time heuristic as a safety net, which I would move into the completing transaction.'
});

UL('ratelimit', {
  items: [
    { p: 'kanzpay', k: 'used', h: 'Fixed window: OTP sends per 10 minutes',
      x: 'KanzPay\'s OTP send limit is a fixed 10-minute window (5 per destination in prod), so the boundary burst from the lab applies. It is also per process memory.',
      f: ['kanzPay_Backend/src/common/otp-send-rate-limit.ts'] },
    { p: 'tripfolio', k: 'used', h: 'Sliding window: OTP policy over events',
      x: 'TripFolio counts real <code>otp_events</code> in the trailing hour and day, the exact sliding-window version from the lab, plus a cooldown ladder.',
      f: ['tripfolio/packages/domain/src/auth/otp-policy.ts'] },
    { p: 'safegold', k: 'could', h: 'Token bucket: protecting SafeGold\'s quota',
      x: 'A token bucket in front of the SafeGold SDK would allow the short Home-screen burst but cap the steady rate below SafeGold\'s limit.',
      f: ['safegold/packages/safegold-sdk/src/http/SafeGoldHttpClient.ts'] }
  ],
  say: 'KanzPay uses fixed windows, TripFolio uses an exact sliding window over its OTP event log, and for an upstream quota like SafeGold\'s I would pick a token bucket so bursts are allowed but the average rate is capped.'
});

UL('circuit', {
  items: [
    { p: 'safegold', k: 'used', h: 'psp_health: the lab\'s breaker in production',
      x: 'Three transport failures within 3 minutes open the MBME or N-Genius breaker; a probe job runs every 60 s and three good probes close it. 4xx answers never count. Admins can force a PSP down or up, and with <code>CARD_FAILOVER_ENABLED=false</code> it runs in shadow mode.',
      f: ['safegold/apps/safegold-service/src/services/psp-health.service.ts', 'safegold/apps/safegold-service/src/jobs/psp-probe.job.ts'] },
    { p: 'kanzpay', k: 'fix', h: 'The "hang" case without a breaker',
      x: 'Make the dependency hang in the lab and requests pile up: that is KanzPay calling safegold with no timeout and no breaker in <code>callPaymentService</code>.',
      f: ['kanzPay_Backend/src/services/payment/payment-requests.client.ts'] }
  ],
  say: 'We built this breaker in safegold for card PSPs, with probes to close it, admin overrides and a shadow mode to watch it before trusting it with traffic. The opposite case from the lab, a hanging dependency with no timeout or breaker, is how KanzPay still calls safegold.'
});

UL('realtime', {
  items: [
    { p: 'buyer', k: 'used', h: 'Polling: checkout status every 3 s',
      x: 'The buyer app polls the payment session on safegold every 3 s until it is terminal; count the requests in the lab and you see why safegold gave polling its own rate-limit bucket.',
      f: ['kanzPay_Buyer/components/features/buy/use-payment-session-poll.ts'] },
    { p: 'food', k: 'used', h: 'WebSockets: Food orders and rider GPS',
      x: 'Socket.IO with <code>/buyer</code>, <code>/seller</code>, <code>/delivery</code> namespaces, order rooms and <code>order:state_sync</code> on reconnect.',
      f: ['Food_app_APIs/src/shared/services/socket.ts'] },
    { p: 'safegold', k: 'could', h: 'SSE for payment session status',
      x: 'One <code>text/event-stream</code> per session would replace about 20 polls per checkout with a single request.',
      f: ['safegold/apps/safegold-service/src/services/payment-session-lifecycle.service.ts'] }
  ],
  say: 'In my work the buyer app polls checkout status, the Food platform uses WebSockets for two-way live orders, and for one-way payment status SSE would be the better fit than either.'
});

UL('saga', {
  items: [
    { p: 'safegold', k: 'used', h: 'Gold buy: lock price, pay, confirm, else refund',
      x: 'Steps: SafeGold price lock (<code>buy-gold-verify</code>), PSP payment, SafeGold <code>buyConfirm</code>. If confirm fails or the lock expired, the compensation is <code>REFUND_REQUESTED</code> written to the outbox with the status change. Unknown outcome means check status first, never compensate blindly.',
      flow: ['price lock', 'PSP payment', 'SafeGold confirm', 'fail: refund (compensation)'],
      f: ['safegold/apps/safegold-service/src/services/gold-buy.service.ts'] },
    { p: 'kanzpay', k: 'used', h: 'Loyalty reserve and release',
      x: 'A buyer redeeming points reserves them before paying (<code>reserveLoyaltyPoints</code>, row locked). On <code>payment.success</code> the reserve becomes a redeem; on <code>payment.failed|expired</code> it is released. The release is the compensation step.',
      f: ['kanzPay_Backend/src/modules/seller-loyalty/seller-loyalty-redeem.service.ts'] }
  ],
  say: 'Two sagas I worked with: the gold buy in safegold, where a failed SafeGold confirm is compensated by an outbox refund, and loyalty redemption in KanzPay, where reserved points are released if the payment fails or expires.'
});

UL('eventsource', {
  items: [
    { p: 'kanzpay', k: 'used', h: 'Custody balance replayed from entries',
      x: 'The seller custody balance is the sum of append-only entries, each with a deterministic idempotency key. Slide back in time in the lab and that is <code>SUM(amount_aed) WHERE created_at &lt;= T</code> on <code>seller_custody_ledger_entries</code>.',
      f: ['kanzPay_Backend/src/db/app/seller-custody-ledger.ts', 'kanzPay_Backend/src/modules/seller/seller-custody.service.ts'] },
    { p: 'tripfolio', k: 'could', h: 'Trip balances from the planned ledger',
      x: 'Planned: balances derived from append-only ledger entries in base currency, then <code>settleUp</code> turns them into transfers. A cached balance table is allowed only if it can be rebuilt by replay.',
      f: ['tripfolio/.claude/rules/money-ledger.md', 'tripfolio/packages/domain/src/money/settle.ts'] }
  ],
  say: 'KanzPay\'s custody book is replayable: every credit and debit is an append-only entry and the balance at any time is their sum, and TripFolio\'s planned trip ledger follows the same rule, with any cached balance rebuildable from the entries.'
});
