/* In your projects: system design part 1
   sd-method, sd-scaling, sd-telemetry, sd-more, sd-estimation, sd-hashing, sd-caching, sd-sharding, sd-replication
   labs: estimate, lb, ring, cache, shard, quorum */

U('sd-method', [
  { // 1. The 8 steps
    items: [
      { p: 'kanzpay', k: 'used', h: 'Card gateway failover was designed step by step',
        x: 'The card failover design doc follows the same steps as a design round. It states the rule first (unknown is never shown as no), then the data (<code>psp_health</code> table, one row per gateway), the main flow (pick primary, else the other card gateway), and then a long failure walk: what if both are down, what if the health read fails, what if two processes flip the breaker at once. It was built in SafeGold service and runs in shadow mode first.',
        flow: ['Buyer app', 'KanzPay API', 'SafeGold service: chooseProvider', 'MBME or N-Genius'],
        f: ['kanzPay_Backend/docs/seller-gateway-failover.md', 'safegold/apps/safegold-service/src/services/checkout-routing.service.ts', 'safegold/apps/safegold-service/src/services/psp-health.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Must-have: never charge twice, written into the API',
        x: 'Step 2 of the method is "say the rules that must always be true". In KanzPay that rule is in code: creating a payment session needs an <code>x-idempotency-key</code> header that must be a UUID, and the API never invents one (the client must send a stable key). That is the "never charge twice" must-have turned into an API contract.',
        f: ['kanzPay_Backend/src/modules/payments/payments.controller.ts', 'kanzPay_Backend/src/modules/payments/payments.validation.ts'] },
      { p: 'tripfolio', k: 'used', h: 'ADRs are the clarify and trade-off steps on paper',
        x: 'TripFolio has 13 ADRs. Each one writes down the question, the options, the choice and the cost, which is exactly the "clarify, decide, state the trade-off" part of a design round. Example: ADR-0013 picks database sessions over JWTs because instant logout matters more than saving one indexed lookup.',
        f: ['tripfolio/docs/adr/0013-better-auth.md', 'tripfolio/docs/adr/0003-fastify-drizzle-postgres.md'] }
    ],
    say: 'When I designed card gateway failover for KanzPay, I wrote the must-haves first, then the table and the happy path, and spent most of the doc on failures, which is the same order I use in a design round.'
  },
  { // 2. Estimating without a calculator
    items: [
      { p: 'safegold', k: 'fix', h: 'Outbox ceiling: 2 events a minute is 120 an hour',
        x: 'A quick multiplication finds a real limit. The SafeGold worker claims <code>OUTBOX_BATCH_SIZE</code> = 2 events per tick, and the tick runs once a minute. 2 × 60 = 120 events an hour, at most. A busy hour of payments plus webhooks to KanzPay, Food and the buyer app can be more than that, so events queue up. Better: keep claiming batches until the outbox is empty inside one tick, or wake the worker with Postgres LISTEN/NOTIFY.',
        f: ['safegold/ecosystem.config.cjs', 'safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] },
      { p: 'kanzpay', k: 'could', h: 'Say the conclusion: payments volume is small for Postgres',
        x: 'KanzPay has no traffic numbers written down. You can still estimate: even 100,000 paid sales a day is about 1 per second (100,000 / 100,000 seconds). Each sale writes one commission ledger row and two custody rows. That is tiny for one Postgres, so the hard part is correctness (idempotency, locks), not scale. Say that sentence out loud in the round.' },
      { p: 'tripfolio', k: 'could', h: 'SMS cost, estimated from the OTP caps',
        x: 'The OTP policy caps sends at 20 per phone per day for untrusted networks, and sessions last 30 days. If 10,000 users log in about once a month, that is around 330 OTPs a day, a few rupees each. The caps give a worst-case bill too: an attacker can only burn the per-IP limit (50 a day) per address. Numbers like this decide whether Google sign-in should be the main button (it is free).',
        f: ['tripfolio/packages/domain/src/auth/otp-policy.ts'] }
    ],
    say: 'On SafeGold I did the simple maths, 2 events per minute is 120 an hour, and that showed the outbox would fall behind in a busy hour, so the fix is to drain until empty or wake the worker on insert.'
  },
  { // 3. Drawing and talking
    items: [
      { p: 'kanzpay', k: 'used', h: 'The left-to-right money path you can draw',
        x: 'The README has an architecture diagram. In an interview, draw the store payment in request order and number the arrows: 1 seller creates a bill, 2 KanzPay checks seller gates and calls SafeGold service, 3 buyer opens a session, 4 card gateway page, 5 gateway webhook to SafeGold service, 6 SafeGold outbox webhook back to KanzPay, which writes the commission ledger and sends the push.',
        flow: ['Seller app', 'KanzPay API', 'SafeGold service', 'Card gateway', 'Webhook back to KanzPay'],
        f: ['kanzPay_Backend/README.md', 'kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Start simple: one Postgres, add pieces when needed',
        x: 'TripFolio is a modular monolith on one Postgres. Jobs are planned with pg-boss on the same database, not Redis or Kafka, and Redis is added only "if needed" (ADR-0013). This is the "start with the simplest version, add boxes when you reach a reason" rule from the lesson.',
        f: ['tripfolio/docs/adr/0003-fastify-drizzle-postgres.md', 'tripfolio/docs/adr/0013-better-auth.md'] }
    ],
    say: 'I usually draw KanzPay as five boxes left to right, seller app, our API, the SafeGold payment service, the gateway and the webhook back, and then ask whether to go deeper on failures or on scaling.'
  }
]);

U('sd-scaling', [
  { // 1. Vertical vs horizontal
    items: [
      { p: 'kanzpay', k: 'fix', h: 'One EC2 box, one Node process per environment',
        x: 'KanzPay API runs as one container on one EC2 instance per environment, with no cluster and no PM2. That is pure vertical scaling: simple, but a single point of failure, and every deploy recreates the one container, so there is a short outage. To go horizontal it must be stateless first: rate limits and the device-session cache live in process memory today.',
        f: ['kanzPay_Backend/docker-compose.prod.yml', 'kanzPay_Backend/.github/workflows/development.yml', 'kanzPay_Backend/src/server.ts'] },
      { p: 'safegold', k: 'used', h: 'Horizontal on one host: PM2 cluster of 2 plus a worker',
        x: 'SafeGold service runs <code>safegold-api</code> as a PM2 cluster (default 2 processes) and a separate <code>safegold-worker</code> (1 process) for the outbox and crons, chosen by <code>PROCESS_ROLE</code>. More processes use more CPU cores. It is still one machine, so the box itself is a single point of failure.',
        f: ['safegold/ecosystem.config.cjs', 'safegold/apps/safegold-service/src/config/process-role.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Stateless by design, so more instances just work',
        x: 'TripFolio keeps sessions as rows in Postgres and turns the cookie cache off. No user state lives inside a Node process, so Render can run two or ten instances and any of them can serve any request. The trade-off: every request does one indexed session lookup in the database.',
        f: ['tripfolio/apps/api/src/auth/auth.ts', 'tripfolio/render.yaml'] }
    ],
    say: 'KanzPay is vertically scaled today, one process per environment, while SafeGold already runs a PM2 cluster plus a worker; before adding boxes to KanzPay I would move rate limits and the device-session cache into Redis so the app is stateless.'
  },
  { // 2. Load balancers and their algorithms
    items: [
      { p: 'safegold', k: 'used', h: 'PM2 cluster spreads connections round robin',
        x: 'In cluster mode the PM2 master hands new connections to the API processes in turn, which is round robin. nginx in front sends everything to local port 3001 (<code>proxy_pass</code>). Round robin is fine here because both processes are identical.',
        flow: ['Client', 'nginx (TLS)', 'PM2 master', 'API process 1 or 2'],
        f: ['safegold/ecosystem.config.cjs', 'safegold/DEPLOY_EC2.md'] },
      { p: 'kanzpay', k: 'fix', h: 'Health check only says "alive", not "ready"',
        x: 'KanzPay has <code>GET /health</code>, but it does not check Postgres or Redis, and the Docker image has no HEALTHCHECK. A load balancer would keep sending traffic to an instance whose database is down. Add a <code>/ready</code> route that runs <code>SELECT 1</code> and a Redis PING, point the ALB health check at it, and let CI wait for it instead of <code>sleep 15</code>.',
        f: ['kanzPay_Backend/src/app.ts', 'kanzPay_Backend/Dockerfile'] },
      { p: 'food', k: 'could', h: 'Sticky sessions for Socket.IO kitchen updates',
        x: 'The Food API pushes live order updates with Socket.IO (namespaces /buyer, /seller, /delivery). If it ever runs on two instances, the long-polling fallback needs sticky sessions (same client to same server, for example nginx <code>ip_hash</code> or a cookie), plus the Socket.IO Redis adapter so an emit reaches sockets on the other instance.',
        f: ['Food_app_APIs/src/shared/services/socket.ts'] },
      { p: 'tripfolio', k: 'fix', h: 'Render health check is liveness only too',
        x: 'Render uses <code>healthCheckPath: /healthz</code>, which returns <code>{ok:true}</code> without touching Neon. Add <code>/readyz</code> with a DB ping so a deploy that cannot reach the database is not marked healthy.',
        f: ['tripfolio/render.yaml', 'tripfolio/apps/api/src/app.ts'] }
    ],
    say: 'SafeGold uses round robin across identical PM2 processes behind nginx; the gap in both KanzPay and TripFolio is that health checks only prove the process is alive, so I would add a readiness check that pings the database.'
  },
  { // 3. A login request behind a load balancer
    items: [
      { p: 'auth', k: 'used', h: 'OTP login: sessions in Redis, so any instance can answer',
        x: 'The buyer app sends the OTP to KanzPay API, which calls Oxy Auth. Oxy Auth checks the HMAC of the code, creates a session in Redis (<code>auth:session:{id}</code> with a sliding TTL) and returns a JWT access token and a rotating refresh token. On every later request <code>requireAuth</code> checks the JWT and that the session still exists in Redis, so logout is instant and no server keeps login state in memory.',
        flow: ['Buyer app', 'ALB (TLS)', 'KanzPay API', 'Oxy Auth', 'Redis session'],
        f: ['oxy-auth/src/adapters/redis/session-store.redis.ts', 'oxy-auth/src/http/middleware/authenticate.ts', 'kanzPay_Backend/src/services/oxy-auth-client.ts'] },
      { p: 'auth', k: 'used', h: 'Rate limit keyed by phone, because the IP is the BFF',
        x: 'Behind a proxy, <code>req.ip</code> can be wrong. Oxy Auth noticed that KanzPay proxies <code>/otp/request</code>, so every request comes from the same IP. It keys the OTP limiter by contact (phone) instead. KanzPay itself sets <code>trust proxy</code> so its own limiter reads the real client from X-Forwarded-For.',
        f: ['oxy-auth/src/http/middleware/rate-limit.ts', 'kanzPay_Backend/src/app.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Exact proxy hop count and a header the client cannot fake',
        x: 'TripFolio trusts exactly <code>TRUST_PROXY_HOPS</code> proxies (1 on Render), so <code>request.ip</code> is the real client. The auth route deletes any client-sent <code>x-tripfolio-client-ip</code> and sets it itself, and an integration test proves a client cannot spoof it. The session is a Postgres row and an httpOnly cookie, so any instance can serve the next call.',
        flow: ['App or browser', 'Render edge (TLS)', 'Fastify API', 'Better Auth', 'Postgres session row'],
        f: ['tripfolio/apps/api/src/app.ts', 'tripfolio/apps/api/src/http/auth-routes.ts'] }
    ],
    say: 'In TripFolio the load balancer ends TLS, Fastify trusts exactly one proxy hop for the client IP, Better Auth writes a session row in Postgres and sets an httpOnly cookie, so any instance can serve the next request.'
  },
  { // 4. What breaks first at 10x
    items: [
      { p: 'kanzpay', k: 'used', h: 'Seller home took 4 to 6 seconds; fixed by measuring first',
        x: 'A DevTools capture showed seller home screens waiting 4 to 6 s, mostly server time, and the Flutter app firing the same URL about 10 times in parallel. Fixes, in order: stop over-fetching (forward <code>storeId</code> to SafeGold service, <code>fields=lean</code>, skip <code>COUNT(*)</code>), then single-flight plus a 15 s Redis/memory cache so 10 parallel calls share one load, and a new <code>payer_user_id</code> column so the ledger no longer pages through 2,000 payment requests.',
        f: ['kanzPay_Backend/docs/seller-api-latency.md', 'kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts', 'kanzPay_Backend/drizzle/0060_seller_commission_ledgers_payer_user.sql'] },
      { p: 'safegold', k: 'used', h: '502/504 incident: shared event loop and a full table scan',
        x: 'Under load nginx returned 502/504. Causes: the outbox and crons shared the API event loop and DB pool, and an unscoped guest payment-request query could full-scan. Fixes: split API and worker processes, add a 30 s <code>statement_timeout</code>, a per-event outbox timeout, scope the query by payer, and add an event-loop lag probe.',
        f: ['safegold/apps/safegold-service/docs/ops-pinpoint-504.md', 'safegold/ecosystem.config.cjs', 'safegold/apps/safegold-service/src/utils/request-debug.ts'] },
      { p: 'food', k: 'used', h: 'Connection pool cap signed riders out',
        x: 'The Supabase session pooler allows only 16 clients. A pool of 20 could take all of them, and a rider opening the app fires several calls at once, so some returned 500 and a failed profile call signed the rider out. The pool was cut to 10 (<code>DB_POOL_MAX</code>). Pool limits are one of the first things to break at 10x.',
        f: ['Food_app_APIs/src/database/db.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Pool maths before adding instances',
        x: 'Each KanzPay process opens two pools of up to 20 connections (app DB and identity DB), so 40 per process. Ten instances would ask for 400 connections from the Supabase pooler. Before scaling out, lower <code>max</code> per pool or size it from the pooler limit.',
        f: ['kanzPay_Backend/src/db/client.ts'] }
    ],
    say: 'At KanzPay the first thing that broke was seller home latency: I measured 4 to 6 seconds of server time and 10 duplicate calls, cut over-fetching, then added single-flight with a short Redis cache so a burst became one upstream call.'
  },
  { // 5. Replicas, sharding and CAP
    items: [
      { p: 'safegold', k: 'used', h: 'Available for display, consistent for money',
        x: 'Gold rates on the home screen may be served stale when SafeGold UAE is slow (stale-while-revalidate, last good value). But the stale copy has its <code>rate_id</code> blanked by <code>scrubRatesForStaleFallback</code>, so nobody can buy at an old price. Buying always calls the live price and locks it. That is choosing availability for reads and consistency for money in one feature.',
        f: ['safegold/apps/safegold-service/src/services/user.service.ts', 'safegold/apps/safegold-service/src/services/gold-buy.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Payout stays pending until the bank confirms',
        x: 'A custody payout to a seller stays INITIATED until the Lean webhook says success or failure. KanzPay does not trust the quick HTTP answer. When it cannot be sure, it waits instead of guessing: a consistency choice.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Read replica only for reports, never for balances',
        x: 'TripFolio has one Neon primary. When PDF trip reports and analytics arrive (BRD M12, M17), a Neon read replica fits them. Balances and "did my expense save?" screens must read the primary, because a replica can lag a little.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md', 'tripfolio/docs/adr/0004-hosting.md'] }
    ],
    say: 'In SafeGold we serve slightly stale gold rates for display but scrub the rate id so nobody can transact on them; for money I always choose consistency.'
  }
]);

U('sd-telemetry', [
  { // 1. Numbers first
    items: [
      { p: 'safegold', k: 'used', h: 'Gold price snapshots: at most 1,440 rows a day',
        x: 'SafeGold service stores gold prices with a cron that runs every minute (<code>RATES_SNAPSHOT</code>), and only writes when the price changed (a unique index dedupes). Numbers first: 60 × 24 = 1,440 rows a day at most, about 500,000 a year. That is tiny, so one Postgres table with an index is plenty for the trend charts.',
        f: ['safegold/apps/safegold-service/src/jobs/cron-schedule.service.ts', 'safegold/apps/safegold-service/src/modules/market-data/trend.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'otp_events grows forever: estimate it',
        x: 'Every OTP send, wrong guess and success adds a row to <code>otp_events</code>, and nothing deletes them. If 10,000 users do 1 to 3 events a month, that is only about 1,000 rows a day, small. But under an SMS-bombing attack it can be tens of thousands a day. Numbers like this decide the fix: a daily cleanup job (keep <code>verify_ok</code> 90 days, the rest 24 hours) or monthly partitions.',
        f: ['tripfolio/packages/db/src/schema/otp-events.ts', 'tripfolio/apps/api/src/auth/otp-guard.ts'] }
    ],
    say: 'Before designing storage I count rows: the SafeGold price snapshot cron is at most 1,440 rows a day, so one indexed table is enough and the real work is correctness.'
  },
  { // 2. Duplicates
    items: [
      { p: 'safegold', k: 'used', h: 'Every gateway webhook stored once by (provider, event_id)',
        x: 'Gateways resend webhooks, just like devices resend readings. SafeGold service saves each raw webhook in <code>webhook_events_raw</code> with a unique index on <code>(provider, event_id)</code>, so a resend inserts nothing new. Completing the session then runs under a row lock with a <code>completedNow</code> flag, so only one caller runs the side effects.',
        f: ['safegold/apps/safegold-service/src/db/safegold/schema.ts', 'safegold/apps/safegold-service/src/services/payment-session-lifecycle.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Commission ledger: ON CONFLICT DO NOTHING',
        x: 'When SafeGold service redelivers <code>payment.success</code>, KanzPay inserts the commission row with <code>ON CONFLICT (origin_payment_request_id) DO NOTHING</code>. The duplicate writes nothing and the handler still finishes the later steps. This is the same "unique key plus ON CONFLICT" rule as telemetry dedupe.',
        code: "INSERT INTO seller_commission_ledgers (...)\nVALUES (...)\nON CONFLICT (origin_payment_request_id) DO NOTHING\nRETURNING id;",
        f: ['kanzPay_Backend/src/modules/seller/commission-accrual.service.ts', 'kanzPay_Backend/src/db/app/seller-commission-ledgers.ts'] },
      { p: 'safegold', k: 'fix', h: 'SafeGold callback dedupe hashes the encrypted bytes',
        x: 'The SafeGold UAE callback uses the SHA-256 of the raw (encrypted) body as its event id. If SafeGold re-encrypts a retry with a new random IV, the bytes differ, the hash differs, and the event is processed twice. Dedupe on the decrypted meaning instead, like <code>(event, tx_id, status)</code>.',
        f: ['safegold/apps/safegold-service/src/webhooks/safegold.webhook.route.ts'] }
    ],
    say: 'In SafeGold every gateway webhook is stored once by provider and event id, and in KanzPay the commission ledger uses ON CONFLICT on the payment request id, so redelivery is safe.'
  },
  { // 3. Late readings
    items: [
      { p: 'safegold', k: 'used', h: 'Webhooks keep both occurred_at and received_at',
        x: 'The raw webhook table stores <code>occurred_at</code> (when the gateway says it happened, event time) and <code>received_at</code> (when we got it, arrival time), with an index on <code>(payment_request_id, occurred_at)</code>. So the payment detail can show events in the true order even if they arrived out of order.',
        f: ['safegold/apps/safegold-service/src/db/safegold/schema.ts'] },
      { p: 'kanzpay', k: 'used', h: 'A late "payout failed" cannot undo a success',
        x: 'If a <code>merchant.payout.failed</code> webhook arrives after <code>merchant.payout.success</code>, KanzPay checks the stored status first and logs "Ignoring failure webhook for already-SUCCESS payout". A late message never overwrites a newer, final state.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
      { p: 'safegold', k: 'fix', h: 'Gold transaction status changes are not guarded',
        x: 'Status changes on <code>sg_transactions</code> are plain updates spread across files. A late webhook could move a COMPLETED buy back to another status. Guard each move: <code>UPDATE ... SET status = $new WHERE id = $id AND status = ANY($allowedFrom)</code>, so out-of-order events update nothing.',
        f: ['safegold/apps/safegold-service/src/db/safegold/schema.ts', 'safegold/apps/safegold-service/src/services/gold-buy.service.ts'] }
    ],
    say: 'SafeGold stores both the gateway event time and our receive time, and KanzPay ignores a late payout failure once the payout is already successful, so late messages never overwrite fresher state.'
  },
  { // 4. Clock differences
    items: [
      { p: 'kanzpay', k: 'used', h: 'Receipt time: trust the phone clock, but clamp it',
        x: 'When a buyer downloads a receipt PDF, the app sends its own <code>generatedAt</code> time. <code>resolveReceiptGeneratedAt</code> uses it, but if the phone clock is more than 5 minutes ahead of the server it falls back to server time. That is the "flag impossible times" rule.',
        code: "const RECEIPT_GENERATED_SKEW_MS = 5 * 60 * 1000;\nif (parsed.getTime() > serverNow.getTime() + RECEIPT_GENERATED_SKEW_MS) {\n  return serverNow;\n}",
        f: ['kanzPay_Backend/src/modules/payments/pdf-datetime.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Billing period uses the server zone, not Dubai',
        x: 'Most billing uses Dubai dates (<code>dubaiBillingDateString</code>). But <code>getPeriodString</code> in the commission cron uses <code>date.getFullYear()</code> and <code>getMonth()</code>, which follow the server zone (UTC in the container). Near midnight Dubai time the period can be off by one day. Fix: compute every business date in Asia/Dubai with one helper.',
        f: ['kanzPay_Backend/src/modules/seller/seller-commission.cron.ts', 'kanzPay_Backend/src/modules/seller/seller-commission-schedule.ts'] },
      { p: 'tripfolio', k: 'used', h: 'The clock is passed in, so rules are testable',
        x: 'The OTP rules <code>decideOtpSend</code> and <code>decideOtpVerify</code> take <code>now</code> as an argument instead of reading the clock. Tests can check cooldowns exactly with no fake timers, and all timestamps are stored as <code>timestamptz</code>.',
        f: ['tripfolio/packages/domain/src/auth/otp-policy.ts', 'tripfolio/packages/domain/src/auth/otp-policy.test.ts'] }
    ],
    say: 'For KanzPay receipts I use the client time but clamp it when the phone clock is more than five minutes ahead, and one bug I would fix is a billing period computed in UTC while everything else uses Dubai time.'
  },
  { // 5. The architecture, device to dashboard
    items: [
      { p: 'safegold', k: 'used', h: 'The payment event pipeline is a telemetry pipeline',
        x: 'Gateway events flow like device readings: received and verified at the edge (each gateway has its own signature check), stored raw, processed (complete the session under a lock), written to an outbox, and delivered by a worker to KanzPay, which updates ledgers and pushes to phones. The outbox is the buffer that absorbs spikes.',
        flow: ['Gateway webhook', 'SafeGold: verify + store raw', 'Complete session', 'Outbox worker', 'KanzPay webhook', 'Push to app'],
        f: ['safegold/apps/safegold-service/src/services/webhook-payment-resolver.service.ts', 'safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts', 'kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Media upload pipeline: same shape, planned',
        x: 'ADR-0012 plans phone to cloud to worker: the app uploads straight to Cloudflare R2 with a presigned URL, the API marks the asset pending, a pg-boss worker checks size and magic bytes, strips GPS, makes thumbnails, then marks it ready and notifies the trip.',
        flow: ['Expo app', 'Presigned PUT to R2', 'POST complete', 'Worker checks + thumbnails', 'Asset ready'],
        f: ['tripfolio/docs/adr/0012-media-limits-and-pipeline.md'] }
    ],
    say: 'Our payment events go through a pipeline much like telemetry: verify at the edge, store raw with dedupe, process under a lock, buffer in an outbox and deliver to KanzPay, which updates ledgers and notifies users.'
  },
  { // 6. Spotting at-risk things with explainable rules
    items: [
      { p: 'safegold', k: 'used', h: 'Gateway health breaker: simple rules, with reasons',
        x: 'The card gateway breaker is a transparent rule, not a black box: open after 3 transport failures in a row within 3 minutes, close after 3 good probes about 60 s apart. Every flip is written to <code>psp_health_events</code> with cause and actor, and the admin view shows the last 20 events. That is the "rules first, show the reasons" idea from the lesson.',
        f: ['safegold/apps/safegold-service/src/services/psp-health.service.ts', 'safegold/apps/safegold-service/drizzle/0042_psp_health.sql', 'safegold/apps/safegold-service/src/jobs/psp-probe.job.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Seller delinquency: a rule with a grace period',
        x: 'If a seller does not pay a commission invoice within <code>COMMISSION_GRACE_DAYS</code>, enforcement marks them delinquent: plan forced to BASIC and card-only, and overdue debt is skimmed from later card money. A clear rule the seller can understand, like the lender risk score.',
        f: ['kanzPay_Backend/src/modules/seller/seller-enforcement.service.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Show freshness: cron status exists, alerts do not',
        x: 'Each cron row keeps <code>last_status</code>, <code>last_error</code> and <code>last_finished_at</code>, so you can see when a job last worked. But nothing alerts when it goes stale or errors. Add alerts on cron errors, outbox backlog and payout failures, like a dashboard that warns when data stops arriving.',
        f: ['kanzPay_Backend/src/modules/cron/cron-schedule.service.ts'] }
    ],
    say: 'For gateway health in SafeGold I chose a transparent rule, three failures in three minutes opens the breaker and three good probes close it, with every flip logged with a reason, which is the same approach I would use for an at-risk score.'
  },
  { // 7. From 200 to 20,000
    items: [
      { p: 'safegold', k: 'fix', h: 'Outbox must scale with volume',
        x: 'Today the worker claims 2 events per minute. At 100x more payments that is far too slow. Same data model, more infrastructure: drain until empty each tick, add backoff with <code>next_attempt_at</code>, a dead-letter status with an alert, and more workers (claims already use <code>FOR UPDATE SKIP LOCKED</code>, so parallel workers are safe).',
        f: ['safegold/apps/safegold-service/src/repositories/outbox-events.repository.ts', 'safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] },
      { p: 'kanzpay', k: 'could', h: 'Partition growing ledgers by month',
        x: 'Custody ledger entries, loyalty ledger and <code>audit_logs</code> are append-only and grow with every sale. At 100x volume, partition them by month (range on <code>created_at</code>) so old months can be compressed or dropped and recent queries stay fast. The dedupe keys stay the same.',
        f: ['kanzPay_Backend/src/db/app/seller-custody-ledger.ts', 'kanzPay_Backend/docs/DATABASE SCHEMA REVIEW.md'] }
    ],
    say: 'The dedupe and ordering rules stay the same as SafeGold grows; what changes is infrastructure, so I would drain the outbox until empty with backoff and a dead-letter state, and partition append-only ledgers by month.'
  }
]);

U('sd-more', [
  { // 1. Slow task submission
    items: [
      { p: 'kanzpay', k: 'fix', h: 'KYC OCR runs inside the request',
        x: 'Seller and buyer KYC send images through the API (multer in memory, 15 MB, or base64 in a 25 MB JSON body) and call OpenAI vision for OCR and face match while the user waits. Better, like the audio-verification design: upload straight to storage with a presigned URL, <code>POST</code> returns 202 with a task id, a worker does OCR, and the app polls or gets a push.',
        f: ['kanzPay_Backend/src/app.ts', 'kanzPay_Backend/src/services/openai/openai-client.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Media pipeline is already designed this way',
        x: 'ADR-0012 is this exact pattern: bytes never pass through the API, the asset row starts <code>pending</code>, a pg-boss worker verifies and processes it, then it becomes <code>ready</code>. The worker steps must be idempotent so a redelivered job is safe.',
        f: ['tripfolio/docs/adr/0012-media-limits-and-pipeline.md', 'tripfolio/.claude/rules/media.md'] },
      { p: 'safegold', k: 'used', h: 'Accept fast, process after: the SafeGold callback',
        x: 'SafeGold UAE expects a fast answer, so the callback route replies 202 at once and processes afterwards. The weak point: it acks before saving the event, so a crash in between loses it. Save first, then 202.',
        f: ['safegold/apps/safegold-service/src/webhooks/safegold.webhook.route.ts'] }
    ],
    say: 'In KanzPay the KYC OCR still runs inside the request; I would move it to the pattern we designed for TripFolio media: upload direct to storage, return 202 with a task id, and let a worker do the slow part.'
  },
  { // 2. Notification system
    items: [
      { p: 'kanzpay', k: 'used', h: 'Notifications table is both inbox and outbox',
        x: 'Every push is first written to <code>notifications</code> with a unique <code>dedupe_key</code> (so never twice), then sent. A conditional UPDATE claims the row and parks it 15 s, longer than the 8 s FCM timeout, so two callers cannot both send. Multi-device sends use <code>Promise.allSettled</code> so one bad token does not fail the rest. Rows with no device token wait 7 days and are re-queued when the device registers.',
        flow: ['Webhook event', 'Insert notifications row', 'Claim row', 'FCM send', 'Buyer and seller phones'],
        f: ['kanzPay_Backend/src/services/push/notification-outbox.ts', 'kanzPay_Backend/src/services/push/fcm-sender.ts', 'kanzPay_Backend/src/db/app/notifications.ts'] },
      { p: 'auth', k: 'used', h: 'Backup provider for OTP SMS',
        x: 'Oxy Auth sends OTPs through <code>RoutingSmsProvider</code>, which falls back from Twilio SMS to WhatsApp when SMS fails, and logs only the last 4 digits of the phone. That is the "backup provider for critical messages" part of the design.',
        f: ['oxy-auth/src/adapters/sms/routing-sms-provider.ts'] },
      { p: 'tripfolio', k: 'fix', h: 'OTP SMS is fire-and-forget with no retry',
        x: 'TripFolio sends the OTP without awaiting it, on purpose (no timing side channel). But if MSG91 fails, nothing retries and there is no second provider, while the send already counted against the user. Planned fix: a pg-boss job with retry, a fallback provider behind the same <code>OtpSmsSender</code> port, and delivery status.',
        f: ['tripfolio/apps/api/src/auth/auth.ts', 'tripfolio/apps/api/src/auth/sms/types.ts'] }
    ],
    say: 'KanzPay notifications use one table as inbox and outbox, with a unique dedupe key and a claim that parks the row longer than the FCM timeout so a push is never sent twice.'
  },
  { // 3. Draw a feature you built
    items: [
      { p: 'kanzpay', k: 'used', h: 'Store payment by card, end to end',
        x: 'Seller creates a bill: KanzPay checks seller gates (document expiry, VAT, POS lock) and asks SafeGold service to create the payment request. Buyer scans the K-Tag QR, KanzPay marks it in progress, buyer opens a session with an <code>x-idempotency-key</code>, SafeGold service picks the card gateway, buyer pays with 3DS, gateway webhook completes the session under a row lock, SafeGold outbox calls KanzPay, which pushes to both sides, writes the commission ledger and custody entries. Failure at each hop: retries are safe because every write has a unique key.',
        flow: ['Seller app', 'KanzPay API', 'SafeGold service', 'Card gateway', 'Webhook to KanzPay', 'Ledger + push'],
        f: ['kanzPay_Backend/src/services/payment/payment-requests.client.ts', 'kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts', 'kanzPay_Backend/src/modules/seller/seller-custody.service.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Say the weak hop too: custody entries can be lost',
        x: 'Honest improvement to mention: the custody entries are written after the ledger insert, their errors are only logged, and a redelivery takes the duplicate path that skips them. Write ledger and custody entries in one transaction.',
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Phone OTP login, end to end',
        x: 'App sends the phone, the before-hook normalises it to E.164, <code>reserveSend</code> takes advisory locks on phone then IP inside one transaction and asks the pure policy, the code is stored as an HMAC, MSG91 sends it, verify hashes the typed code and compares, a session row is created and the cookie is set.',
        flow: ['App', 'Fastify /api/auth', 'otpGuard (locks)', 'Better Auth', 'MSG91 SMS', 'Session cookie'],
        f: ['tripfolio/apps/api/src/auth/otp-guard.ts', 'tripfolio/apps/api/src/auth/otp-hash.ts', 'tripfolio/apps/api/src/auth/auth.ts'] }
    ],
    say: 'I can walk the KanzPay card payment from the seller tap to the ledger row, with the idempotency key on each hop, and I also say the one weak hop I would fix: custody entries should be in the same transaction as the ledger.'
  }
]);

U('sd-estimation', [
  { // 1. Numbers worth memorising
    items: [
      { p: 'kanzpay', k: 'used', h: 'Real per-box limits written in the code',
        x: 'Good estimates start from real limits. KanzPay: each Node process has two Postgres pools of 20 connections (40 total) with a 10 s connect timeout; JSON bodies up to 25 MB, uploads 15 MB; list pages max 100 rows, <code>ids=</code> batch max 50; one custody payout max 50,000 AED. Food: the Supabase session pooler refuses the 17th client. These are the "cup sizes" to multiply with.',
        f: ['kanzPay_Backend/src/db/client.ts', 'kanzPay_Backend/src/modules/payments/payments.validation.ts', 'Food_app_APIs/src/database/db.ts'] },
      { p: 'safegold', k: 'used', h: 'Vendor latency is the slow number',
        x: 'SafeGold UAE buy and sell calls take about 4 to 7 seconds, and <code>buyGoldVerify</code> makes 3 or 4 calls in a row. So one gold quote is several seconds no matter how fast our code is. Knowing this number explains why rates are cached and coalesced, and why the API timeout must be below nginx\'s 60 s.',
        f: ['safegold/apps/safegold-service/src/services/gold-buy.service.ts', 'safegold/DEPLOY_EC2.md'] }
    ],
    say: 'I keep the real limits of our systems in my head, like 40 Postgres connections per KanzPay process and a 4 to 7 second SafeGold vendor call, and estimate from those.'
  },
  { // 2. Traffic: users to requests per second
    items: [
      { p: 'kanzpay', k: 'used', h: 'One screen open = many requests: the 10x burst',
        x: 'DAU alone hides the real load. The seller Flutter home fired the same URL about 10 times in parallel. So 1,000 sellers opening the app at 9 am is not 1,000 requests, it is 10,000 at once, and each used to call SafeGold service. Single-flight per key turned each burst back into one upstream call.',
        f: ['kanzPay_Backend/docs/seller-api-latency.md', 'kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Reads vs writes for group expenses',
        x: 'Estimate for TripFolio expenses (planned): 10,000 daily users, each adds 3 expenses (writes) and opens balances and lists 30 times (reads) a day. Writes: 30,000 / 100,000 s = 0.3 per second. Reads: 300,000 / 100,000 = 3 per second, maybe 30 at a holiday peak. Read-heavy and tiny, so one Postgres is fine, and caching matters more than write scaling.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md'] }
    ],
    say: 'For KanzPay seller home I had to multiply by the client behaviour: one screen fired the same call ten times, so peak load was ten times the user count until single-flight collapsed it.'
  },
  { // 3. Storage per day and per year
    items: [
      { p: 'kanzpay', k: 'could', h: 'Custody ledger storage, worked out',
        x: 'Each card sale in platform custody writes about 3 custody rows (gross in, MDR withheld, later payout). At 10,000 sales a day, 30,000 rows × about 300 bytes = 9 MB a day, about 3.3 GB a year with indexes. Small for Postgres, but it never shrinks, which is why monthly partitions are worth planning.',
        f: ['kanzPay_Backend/src/db/app/seller-custody-ledger.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Photos go to R2, the database keeps a key',
        x: 'ADR-0012 sets the limits: photo input up to 25 MB, stored long edge 2,560 px, plus a 320 px thumb and a 1,080 px preview in WebP; 5 GB per account. If 1,000 active travellers upload 200 photos a month at about 1 MB stored, that is 200 GB a month in R2 and only small metadata rows in Postgres. R2 has zero egress cost, which matters for a photo app.',
        f: ['tripfolio/docs/adr/0012-media-limits-and-pipeline.md', 'tripfolio/docs/adr/0004-hosting.md'] },
      { p: 'kanzpay', k: 'used', h: 'KYC files in object storage, paths in the row',
        x: 'KYC images (Emirates ID, passport, selfie, licence) are stored in a private Supabase Storage bucket. The seller profile keeps the path, and the app gets a short-lived signed URL or streams bytes through an authenticated route.',
        f: ['kanzPay_Backend/src/services/supabase/storage.service.ts'] }
    ],
    say: 'For TripFolio media I estimated items per day times size times copies, which is why photos and derivatives go to R2 and Postgres only keeps metadata and the object key.'
  },
  { // 4. Memory and bandwidth
    items: [
      { p: 'kanzpay', k: 'used', h: 'Bandwidth: the 604 KB POS list',
        x: 'The POS list returned a 1,024 px QR PNG per terminal as a data URL, 604 KB per call. Bandwidth = requests per second × response size: 10 parallel calls is 6 MB for one screen. Fix: cache the PNG in Redis for 7 days and add <code>includeQr=false</code> so lists skip the images.',
        f: ['kanzPay_Backend/docs/seller-api-latency.md', 'kanzPay_Backend/src/modules/seller/seller-buyer-app-qr.service.ts'] },
      { p: 'kanzpay', k: 'could', h: 'Size the Redis cache before it fills',
        x: 'Cache memory = hot items × size. Seller home caches are small JSON (a few KB) with 10 to 60 s TTLs, so even 10,000 active sellers × 6 keys × 5 KB is about 300 MB. The QR PNGs are the big ones and live 7 days: measure one PNG and multiply by terminal count. Then set Redis <code>maxmemory</code>, which the compose file does not set today.',
        f: ['kanzPay_Backend/src/modules/seller/seller-home-cache.ts', 'kanzPay_Backend/docker-compose.prod.yml'] },
      { p: 'kanzpay', k: 'fix', h: 'In-process L1 cache is capped at 300 entries',
        x: 'The in-process memory cache stops at <code>MEMORY_MAX = 300</code> entries per process. That is a memory bound, which is good, but 300 is small compared with many sellers × several keys, so the L1 hit rate will drop as sellers grow and most hits will come from Redis.',
        f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts'] }
    ],
    say: 'The POS list in KanzPay was 604 KB per call and the app sent ten at once, so bandwidth was the problem; we cached the QR PNG in Redis and let lists skip it.'
  }
]);

U('sd-hashing', [
  { // 1. The problem with hash mod N
    items: [
      { p: 'kanzpay', k: 'could', h: 'If seller caches were split with hash mod N',
        x: 'KanzPay has one Redis today. If it grew to 4 Redis nodes picked by <code>hash(key) % 4</code>, adding a fifth node would move about 80% of keys. The seller home caches would all miss at once, and the 10-call bursts would hit SafeGold service together. Single-flight only protects within one process, so a ring (or Redis Cluster slots) is the safe way.',
        f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts', 'kanzPay_Backend/src/services/redis/client.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Hashing keys to lock ids, where collisions are harmless',
        x: 'TripFolio hashes text to numbers too: <code>pg_advisory_xact_lock(hashtextextended(\'otp:phone:\' || phone, 0))</code> turns a phone into a 64-bit lock id. Here N never changes, and a collision only makes two unrelated requests wait for each other. Good contrast: hashing is fine; the trouble is only "mod N when N changes".',
        f: ['tripfolio/apps/api/src/auth/otp-guard.ts'] }
    ],
    say: 'We run a single Redis for KanzPay, but if I shard it I would not use hash mod N, because adding one node would remap about 80 percent of the seller caches and send a miss storm to the payment service.'
  },
  { // 2. The ring
    items: [
      { p: 'food', k: 'could', h: 'nginx consistent hash for Socket.IO stickiness',
        x: 'When the Food API runs more than one instance, live kitchen and rider sockets must stick to one server. nginx <code>hash $remote_addr consistent;</code> uses a ring (ketama): adding a server only moves the clients in its arc, so most riders keep their connection instead of all reconnecting.',
        f: ['Food_app_APIs/src/shared/services/socket.ts', 'Food_app_APIs/REALTIME_ORDERS_ARCHITECTURE.md'] },
      { p: 'kanzpay', k: 'could', h: 'Explain it with KanzPay cache keys',
        x: 'Picture keys like <code>kanzpay:home:dashboard:v1:&lt;userId&gt;</code> hashed onto a circle with 3 Redis nodes. Each key goes to the next node clockwise. Add a node: only keys between it and the previous node move, about a quarter, not 80%.',
        f: ['kanzPay_Backend/src/modules/seller/seller-home-cache.ts'] }
    ],
    say: 'For the Food real-time service I would use nginx consistent hashing for sticky sockets, so adding a server only moves the riders in one arc of the ring.'
  },
  { // 3. Virtual nodes
    items: [
      { p: 'kanzpay', k: 'could', h: 'Redis Cluster slots are virtual nodes',
        x: 'If KanzPay moves to a managed Redis Cluster, keys map to 16,384 hash slots, and slots are spread over nodes. Slots act like virtual nodes: move a few slots to balance load or to give a bigger node more. Catch: commands touching several keys must be in one slot. Pending signup sessions write the session key and the phone and email index keys in one <code>MULTI</code>, so they would need a hash tag like <code>{sessionId}</code>.',
        f: ['kanzPay_Backend/src/modules/auth/pending-registration-session.ts'] },
      { p: 'safegold', k: 'could', h: 'Weighted spread across uneven workers',
        x: 'If SafeGold service ever runs API processes on boxes of different size, weighting (more virtual nodes for the bigger box) gives it a bigger share. Today PM2 runs identical processes on one host, so plain round robin is enough.',
        f: ['safegold/ecosystem.config.cjs'] }
    ],
    say: 'If we move KanzPay to Redis Cluster, its hash slots work like virtual nodes, and I would add hash tags so the multi-key MULTI in pending registration stays in one slot.'
  },
  { // 4. Where you meet it
    items: [
      { p: 'safegold', k: 'could', h: 'Kafka partitions keyed by payment request',
        x: 'If the SafeGold outbox moved to Kafka for more consumers, the key would be the payment request id, so all events of one payment stay in order on one partition. Kafka uses hash of key mod partitions, which is why you choose the partition count up front and avoid changing it.',
        f: ['safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] },
      { p: 'tripfolio', k: 'could', h: 'CDN routing for public trip photos',
        x: 'Planned public photo derivatives sit behind Cloudflare cache (ADR-0012). CDNs hash the file URL so the same photo is fetched from R2 once and then served from the same cache servers.',
        f: ['tripfolio/docs/adr/0012-media-limits-and-pipeline.md'] }
    ],
    say: 'I have not needed a hash ring yet because we run one Redis and one Postgres, but it is where I would go for a sharded cache, sticky sockets in the Food app, or partitioned event streams.'
  }
]);

U('sd-caching', [
  { // 1. Caches everywhere on the path
    items: [
      { p: 'kanzpay', k: 'used', h: 'Five cache layers between the buyer and SafeGold UAE',
        x: 'A gold price on the buyer home screen can come from: TanStack Query in the app (<code>staleTime</code> 1 minute), the KanzPay gold-rates client (30 s TTL, last good value up to 15 min), the SafeGold service in-memory rates cache (30 s, stale-while-revalidate), the database snapshot on a cold start, and finally the SafeGold UAE vendor.',
        flow: ['Buyer app (TanStack Query)', 'KanzPay rates cache', 'SafeGold service rates cache', 'Rate snapshot table', 'SafeGold UAE'],
        f: ['kanzPay_Buyer/lib/api/query-client.ts', 'kanzPay_Backend/src/services/payment/gold-rates.client.ts', 'safegold/apps/safegold-service/src/services/user.service.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Two 30 s caches stacked = up to a minute stale',
        x: 'KanzPay caches the rates for 30 s, and SafeGold service had already cached them for up to 30 s. Stacked caches add up, so the displayed price can be about 60 s old (more with the app cache). Fine for display only because buying always fetches a live, locked price; still, pick one layer to own freshness, and fix the code comment that still says 5 s.',
        f: ['kanzPay_Backend/src/services/payment/gold-rates.client.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Chose no session cache on purpose',
        x: 'The key question is "how stale can this be?". For sessions TripFolio said: not at all. <code>session.cookieCache</code> is disabled, so a revoked session or a just-verified phone takes effect on the very next request. The cost is one indexed DB lookup per request.',
        f: ['tripfolio/apps/api/src/auth/auth.ts'] }
    ],
    say: 'A gold price in KanzPay passes through up to five cache layers, so I learned to ask how stale each layer may be; for display a minute is fine, but buying always takes a live locked price.'
  },
  { // 2. Reading and writing with a cache
    items: [
      { p: 'kanzpay', k: 'used', h: 'Cache-aside with delete on write',
        x: '<code>loadWithCoalescedTtlCache</code> reads memory, then Redis, then loads from the source and fills both (SET with EX). On writes, for example creating or editing a store, the code calls <code>cacheDel(key)</code>, which deletes the key in memory and Redis. Classic cache-aside, with TTLs of 10 s to 10 minutes as a safety net.',
        code: "const stores = await sellerHomeCached(\n  sellerStoresCacheKey({ role: scope.role, who, search, category }),\n  SELLER_HOME_TTL.stores,\n  () => listSellerStores(scope, { search, category }),\n);\n// on store create/update/delete: cacheDel(sellerStoresCacheKey(...))",
        f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts', 'kanzPay_Backend/src/modules/seller/seller-home-cache.ts', 'kanzPay_Backend/src/modules/seller-stores/seller-stores.controller.ts'] },
      { p: 'food', k: 'fix', h: 'Menu drafts live only in Redis (write-back style)',
        x: 'Seller menu drafts are stored only in Redis for 14 days and written to Postgres once, at publish. The code says it: "Redis down, 503; there is no second copy". That is like write-back: fast, but data can be lost. Make Redis durable for this (AOF, <code>maxmemory-policy noeviction</code>) and add a version check, because <code>mutate()</code> is read-modify-write and two tabs can overwrite each other.',
        f: ['Food_app_APIs/src/modules/menu/services/menu-draft-cache.service.ts', 'Food_app_APIs/src/modules/menu/menu-draft.types.ts'] },
      { p: 'safegold', k: 'used', h: 'Stale-while-revalidate for rates',
        x: 'When the rates cache expires, SafeGold service returns the last good rates at once and refreshes in the background with one shared in-flight call. After a deploy it serves the latest DB snapshot so Home is not blocked by the 4 to 7 s vendor call.',
        f: ['safegold/apps/safegold-service/src/services/user.service.ts', 'safegold/apps/safegold-service/src/modules/market-data/trend.service.ts'] }
    ],
    say: 'KanzPay uses cache-aside: read memory, then Redis, then load and fill, and on writes we delete the key; in the Food app menu drafts are Redis-only, which I would treat like write-back and make durable.'
  },
  { // 3. Eviction
    items: [
      { p: 'kanzpay', k: 'fix', h: 'L1 cache evicts FIFO, not LRU',
        x: 'When the in-process map reaches 300 entries, <code>remember()</code> deletes <code>memory.keys().next().value</code>, the oldest inserted key. That is FIFO: a hot key inserted early gets thrown out first. An easy LRU: on every hit, delete the key and set it again, so the first key in the Map is always the least recently used.',
        code: "// on hit, move key to the end (most recent)\nmemory.delete(key);\nmemory.set(key, entry);",
        f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'One Redis holds caches and must-keep data',
        x: 'The Redis container runs with only <code>--appendonly yes</code>, no <code>maxmemory</code>. The same Redis holds throwaway caches and things that must not vanish (pending signup sessions, one-time SSO handoff tokens). If you set <code>allkeys-lru</code>, signups could be evicted. Use <code>volatile-lru</code> with TTLs on everything, or two Redis instances.',
        f: ['kanzPay_Backend/docker-compose.prod.yml', 'kanzPay_Backend/src/modules/auth/pending-registration-session.ts'] },
      { p: 'food', k: 'fix', h: 'Response cache grows until a 10-minute purge',
        x: 'The Food API in-memory response cache is a <code>Map</code> keyed by URL, purged every 10 minutes, with no size limit. Many different URLs (search params) can fill memory before the purge. Add a max size with LRU eviction.',
        f: ['Food_app_APIs/src/shared/middleware/cache.ts'] }
    ],
    say: 'Our in-process cache in KanzPay is bounded at 300 entries but evicts first-in-first-out; I would switch it to LRU by re-inserting keys on every hit.'
  },
  { // 4. A distributed cache as a system
    items: [
      { p: 'kanzpay', k: 'used', h: 'Two tiers plus single-flight against miss storms',
        x: 'L1 is a small per-process Map, L2 is Redis shared by all processes, and an in-flight Map makes concurrent identical requests share one load (<code>source: "coalesce"</code>). If Redis is down, <code>tryGetRedis()</code> returns null and the cache quietly falls back to memory. This cut about 10 duplicate SafeGold calls to 1 per burst.',
        flow: ['Request', 'L1 memory', 'In-flight promise', 'L2 Redis', 'SafeGold service / DB'],
        f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts', 'kanzPay_Backend/src/services/redis/client.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Redis reconnect never happens after a drop',
        x: 'In <code>getRedis()</code>, after a successful connect the resolved <code>connectPromise</code> is kept. Reconnect is off (<code>reconnectStrategy: false</code>), so if the connection drops, <code>client.isOpen</code> becomes false but the old promise still returns the closed client until restart. Caches survive (they fall back), but signup and handoff paths fail. Fix: reset <code>connectPromise</code> and <code>client</code> on the <code>end</code> event.',
        f: ['kanzPay_Backend/src/services/redis/client.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Other processes keep a stale L1 copy',
        x: '<code>cacheDel</code> clears this process\'s memory and Redis, but not the L1 copy in other instances, so they can serve old data until the TTL ends. Same for the 10 s device-session cache: a revoked device works for up to 10 s on another instance. Fix: Redis pub/sub invalidation messages, or keep L1 TTLs very short.',
        f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts', 'kanzPay_Backend/src/modules/auth/device-session/device-session.service.ts'] }
    ],
    say: 'I built KanzPay caching as two tiers, process memory then Redis, with single-flight so a burst makes one upstream call, and it degrades to memory when Redis is down; the next step is pub/sub invalidation for the L1 tier.'
  },
  { // 5. CDNs
    items: [
      { p: 'tripfolio', k: 'could', h: 'Public trip photos behind Cloudflare cache',
        x: 'ADR-0012 plans two buckets: private originals served by short-lived signed URLs after a permission check, and GPS-stripped public derivatives in a public bucket behind Cloudflare cache. Use versioned file names so you never purge; when a trip is unpublished, delete or purge its public files (BRD FR-296).',
        f: ['tripfolio/docs/adr/0012-media-limits-and-pipeline.md', 'tripfolio/docs/adr/0004-hosting.md'] },
      { p: 'kanzpay', k: 'could', h: 'Serve K-Tag QR images from storage + CDN',
        x: 'K-Tag QR PNGs are generated per terminal and sent inline as data URLs. They rarely change, so they could be saved once to Supabase Storage under a versioned name and served by URL through a CDN. The API would return a small link instead of hundreds of KB.',
        f: ['kanzPay_Backend/src/modules/seller/seller-buyer-app-qr.service.ts'] },
      { p: 'buyer', k: 'used', h: 'Static web assets from the Next.js build',
        x: 'The buyer web app is a Next.js build whose hashed static files are safe to cache for a long time; the config even mentions a CDN/nginx in front for Universal Links. Editorial content comes from Sanity (kanzpay_cms), which has its own CDN.',
        f: ['kanzPay_Buyer/next.config.ts'] }
    ],
    say: 'For TripFolio I designed media so public, GPS-stripped photos sit behind Cloudflare with versioned names, while private originals only go out as short-lived signed URLs after a permission check.'
  }
]);

U('sd-sharding', [
  { // 1. Replication vs partitioning
    items: [
      { p: 'kanzpay', k: 'used', h: 'Two databases split by feature (vertical partitioning)',
        x: 'KanzPay API opens two Postgres pools: <code>DATABASE_URL</code> for the app data (sellers, ledgers, payouts, loyalty) and <code>USERS_DATABASE_URL</code> for identity and KYC, which is shared with SafeGold service. That is vertical partitioning: split by feature. Each has its own migrations folder. The price: no single transaction can cover both, so consistency comes from idempotent writes, retries and recon.',
        f: ['kanzPay_Backend/src/db/client.ts', 'kanzPay_Backend/drizzle.config.ts', 'kanzPay_Backend/drizzle.users.config.ts'] },
      { p: 'kanzpay', k: 'could', h: 'No replicas yet: one primary per database',
        x: 'Neither database has a read replica, so heavy admin finance reports and seller statements run on the same primary as payment webhooks. A Supabase read replica for reports is the replication step; sharding is not needed at this volume.',
        f: ['kanzPay_Backend/docs/PROD.md'] },
      { p: 'tripfolio', k: 'used', h: 'One Postgres for everything, on purpose',
        x: 'TripFolio keeps users, sessions, rate limits, OTP events and (later) ledgers and jobs in one Neon database: a modular monolith. Partitioning only comes when a table really needs it, starting with append-only logs by time.',
        f: ['tripfolio/docs/adr/0003-fastify-drizzle-postgres.md', 'tripfolio/packages/db/src/index.ts'] }
    ],
    say: 'KanzPay already splits data by feature into an app database and an identity database, which taught me the main cost of partitioning: no transaction across them, so we rely on idempotent writes and reconciliation.'
  },
  { // 2. Ways to split the data
    items: [
      { p: 'kanzpay', k: 'could', h: 'Range partitioning by month for ledgers and audit logs',
        x: 'The internal schema review flags that <code>audit_logs</code>, the loyalty ledger and the custody ledger have no partitioning or retention. Postgres range partitions on <code>created_at</code> (one per month) are the simple first split: recent months stay hot, old ones can be archived. Watch the hot spot: all new writes land in the current month, which is fine at this size.',
        f: ['kanzPay_Backend/docs/DATABASE SCHEMA REVIEW.md', 'kanzPay_Backend/src/db/app/seller-custody-ledger.ts'] },
      { p: 'safegold', k: 'could', h: 'Directory sharding by app source',
        x: 'SafeGold service already tags users and transactions with <code>appSource</code> (KanzPay, Food app, others) and keeps one <code>webhook_consumers</code> row per app. That is the start of directory sharding: a lookup table could say "this app source lives on that database", so one very large partner can move to its own database.',
        f: ['safegold/apps/safegold-service/src/db/safegold/schema.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Time partitions for otp_events',
        x: '<code>otp_events</code> is append-only and only ever read for the last 24 hours (90 days for trust). Monthly range partitions let you drop old months in one cheap step instead of a big DELETE.',
        f: ['tripfolio/packages/db/src/schema/otp-events.ts'] }
    ],
    say: 'The first split I would do in KanzPay is range partitioning of the append-only ledgers and audit logs by month; directory sharding by app source is the natural later step for SafeGold.'
  },
  { // 3. Choosing the shard key
    items: [
      { p: 'kanzpay', k: 'could', h: 'seller_profile_id keeps a seller\'s money together',
        x: 'Commission ledgers, custody entries, invoices and payouts are all read per seller, the balance is <code>SUM(amount_aed)</code> per seller, and recovery locks the seller row. So <code>seller_profile_id</code> is the natural shard key: one seller\'s whole money story sits on one shard and needs no cross-shard transaction. Hot key risk: one mega-merchant; give it its own shard.',
        f: ['kanzPay_Backend/src/db/app/seller-commission-ledgers.ts', 'kanzPay_Backend/src/db/app/seller-custody-ledger.ts', 'kanzPay_Backend/src/modules/seller/seller-custody.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'trip_id: the organising unit',
        x: 'In TripFolio a trip owns expenses, ledger entries, media and reports. Sharding by <code>trip_id</code> keeps a settle-up (all balances of one trip) on one shard. Lists like "my trips" span shards, so keep a small membership table keyed by user that points to trips.',
        f: ['tripfolio/docs/adr/0010-personal-vs-group-expenses.md', 'tripfolio/.claude/rules/money-ledger.md'] },
      { p: 'food', k: 'could', h: 'Restaurant id vs buyer id: the master order problem',
        x: 'A Food checkout creates one master order plus one child order per restaurant. Sharding by restaurant keeps kitchen and settlement queries local, but a master order then spans shards. Sharding by buyer keeps the master together but scatters restaurant settlement. Pick by the hottest query and copy the other view.',
        f: ['Food_app_APIs/src/modules/orders/services/order-logic.ts', 'Food_app_APIs/src/modules/payments/services/settlement.service.ts'] }
    ],
    say: 'If KanzPay ever needed sharding I would shard by seller profile id, because every ledger, balance and payout is per seller, and I would give a very large merchant its own shard.'
  },
  { // 4. What gets hard after sharding
    items: [
      { p: 'safegold', k: 'fix', h: 'Reading another service\'s database directly',
        x: 'SafeGold service opens a second handle to the KanzPay database (<code>KANZPAY_DATABASE_URL</code>) to check seller MBME eligibility, and the Food admin backend reads KanzPay and Oxy databases directly. These are app-side joins across databases: they break when the other side changes its schema or splits its data. Better: an API call or an event that copies the needed fields.',
        f: ['safegold/apps/safegold-service/src/db/kanzpay-db.ts', 'Food_app_admin/server/kanzpay/kanzpaydb.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Deterministic ids that work anywhere',
        x: 'Ids are UUIDs, not auto-increment, so they stay unique across databases. For retries, the commission invoice key is a UUIDv5 of <code>sellerUserId-frequency-period</code>: any process computes the same id. The schema review suggests UUIDv7 for append-only tables, because random v4 ids hurt index locality.',
        f: ['kanzPay_Backend/src/common/uuid-v5.ts', 'kanzPay_Backend/src/modules/seller/seller-commission.cron.ts'] },
      { p: 'kanzpay', k: 'could', h: 'Unique keys only hold inside one shard',
        x: 'Idempotency relies on unique indexes like <code>origin_payment_request_id</code> and <code>custody:gross:&lt;pr&gt;</code>. After sharding, a unique index only protects one shard. Keep the key and its row on the same shard (include the seller id in the routing), or two shards could both accept the "same" webhook.',
        f: ['kanzPay_Backend/src/modules/seller/commission-accrual.service.ts'] }
    ],
    say: 'We already feel cross-database pain: SafeGold reads the KanzPay database directly, which is an app-side join I would replace with an API or an event, and after sharding I would keep idempotency keys on the same shard as their rows.'
  }
]);

U('sd-replication', [
  { // 1. Why copies, leader-follower
    items: [
      { p: 'kanzpay', k: 'fix', h: 'Redis is one container with no replica',
        x: 'The Redis container has AOF on (<code>--appendonly yes</code>), so it survives a restart, but there is no follower. If the box or container dies, signup sessions and SSO handoffs fail until it is back. A managed Redis with a replica and automatic failover removes this single point of failure.',
        f: ['kanzPay_Backend/docker-compose.prod.yml', 'kanzPay_Backend/src/services/redis/client.ts'] },
      { p: 'kanzpay', k: 'could', h: 'Read your own writes on money screens',
        x: 'If a Supabase read replica is added for reports, the payment status, custody balance and payout screens must still read the primary. Async replicas lag, and a seller who just got paid must not see the old balance.',
        f: ['kanzPay_Backend/src/db/client.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Neon primary now, read replica for reports later',
        x: 'TripFolio uses one Neon primary through the pooled URL and the direct URL for migrations. A Neon read replica fits PDF reports and analytics later; expense lists right after "add expense" stay on the primary.',
        f: ['tripfolio/packages/db/src/migrate.ts', 'tripfolio/docs/adr/0004-hosting.md'] }
    ],
    say: 'Our Postgres is managed with one primary, but KanzPay Redis is a single container without a replica, which I would replace with managed Redis with failover; and any read replica must not serve money screens right after a write.'
  },
  { // 2. Multi-leader and leaderless
    items: [
      { p: 'tripfolio', k: 'could', h: 'Offline expense entry makes each phone a leader',
        x: 'BRD NFR-010 wants expenses entered with bad network on a trip. Then each phone writes while offline, like multi-leader. The ledger design avoids conflicts: entries are append-only with an idempotency key, so offline adds simply merge; an edit is a reversing entry plus a new one, never an overwrite. Only editable fields like the expense note would need a rule such as last write wins.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md', 'tripfolio/.claude/rules/money-ledger.md'] },
      { p: 'food', k: 'fix', h: 'Two tabs editing a menu draft: last write wins silently',
        x: 'Menu draft <code>mutate()</code> reads the draft from Redis, changes it and writes it back, with no version. Two browser tabs act like two leaders, and the later save silently drops the other\'s changes. Fix: a version number checked on save (reject and reload if it changed), or Redis WATCH.',
        f: ['Food_app_APIs/src/modules/menu/services/menu-draft-cache.service.ts'] }
    ],
    say: 'TripFolio offline expense entry is effectively multi-leader, and I avoid conflicts by making the ledger append-only with idempotency keys, so offline writes merge instead of overwriting.'
  },
  { // 3. Consensus
    items: [
      { p: 'kanzpay', k: 'used', h: 'Postgres as the referee instead of running Raft',
        x: 'KanzPay does not run Raft. To agree on "which instance runs this cron now", it lets Postgres decide: <code>SELECT ... FOR UPDATE SKIP LOCKED</code> on <code>platform_cron_schedules</code>, then a new <code>lease_id</code> and a 20-minute <code>lease_until</code>. Only one transaction can win the row, so only one runner starts.',
        f: ['kanzPay_Backend/src/modules/cron/cron-schedule.service.ts', 'kanzPay_Backend/src/modules/cron/cron-lease.ts'] },
      { p: 'safegold', k: 'used', h: 'Exactly one process flips the breaker',
        x: 'Two SafeGold processes may see failures at the same time. The breaker update is one SQL statement with a <code>FOR UPDATE</code> CTE, so exactly one statement sees closed and writes open. The database is the single place where the decision is made.',
        f: ['safegold/apps/safegold-service/src/services/psp-health.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Consensus is inside the managed database',
        x: 'Neon\'s storage layer keeps WAL on several safekeepers and needs a majority to accept a commit, a Paxos-style protocol. So you get consensus without running it yourself; your job is to keep one writer per decision (locks, unique keys).',
        f: ['tripfolio/docs/adr/0004-hosting.md'] }
    ],
    say: 'I have not implemented Raft myself; in KanzPay and SafeGold I let Postgres row locks be the single referee, for example SKIP LOCKED claims for crons and a single-statement breaker flip.'
  },
  { // 4. Split brain
    items: [
      { p: 'kanzpay', k: 'used', h: 'lease_id works like a fencing token at finish',
        x: '<code>finishClaim</code> clears the lease only if the row still has the same <code>lease_id</code>. A slow old runner that finishes late cannot overwrite the status of a newer run. That is the fencing-token idea: the old leader\'s write is rejected.',
        f: ['kanzPay_Backend/src/modules/cron/cron-schedule.service.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'No lease heartbeat: a 20-minute job can run twice',
        x: 'A job running longer than 20 minutes looks crashed, so the next tick reclaims it and starts a second copy while the first is still working: two leaders. The payout cron is exposed. Fix: renew the lease every minute (<code>UPDATE ... SET lease_until = now() + interval WHERE lease_id = $1</code>), stop if the renewal fails, and check <code>lease_id</code> in the job\'s own writes.',
        f: ['kanzPay_Backend/src/modules/cron/cron-lease.ts', 'kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
      { p: 'food', k: 'fix', h: 'Settlement guard and advisory locks only work on one box',
        x: 'The Food daily settlement uses an in-process flag <code>settlementRunning</code>, so two replicas would both settle. Offer crons use a session-level <code>pg_try_advisory_lock</code> through a pool, so lock and unlock can run on different connections. Fix: <code>pg_try_advisory_xact_lock</code> inside one transaction, or a DB lease table like KanzPay\'s.',
        f: ['Food_app_APIs/src/shared/services/cron-service.ts', 'Food_app_APIs/src/modules/offers/services/offers.cron.ts'] },
      { p: 'tripfolio', k: 'fix', h: 'Migrations at boot with no lock',
        x: 'The container runs migrations every time it starts. Two instances booting together could both migrate at once. Wrap <code>runMigrations()</code> in <code>pg_advisory_lock</code>, or run migrations as a separate release step.',
        f: ['tripfolio/packages/db/src/migrate.ts', 'tripfolio/apps/api/Dockerfile'] }
    ],
    say: 'In KanzPay the cron lease id acts as a fencing token when a job finishes, but there is no heartbeat, so a job over 20 minutes can run twice; I would add lease renewal and check the lease id inside the job\'s writes.'
  }
]);

UL('estimate', { items: [
  { p: 'kanzpay', k: 'could', h: 'Try it: KanzPay store payments',
    x: 'Put in 1,000 sellers × 50 paid sales a day = 50,000 writes a day, about 0.5 per second, peak ×10 = 5 per second. Each sale writes about 3 custody rows plus one commission ledger row of a few hundred bytes. The calculator will say "small": the real design work is idempotency and locks, not throughput.',
    f: ['kanzPay_Backend/src/db/app/seller-custody-ledger.ts', 'kanzPay_Backend/src/db/app/seller-commission-ledgers.ts'] },
  { p: 'tripfolio', k: 'could', h: 'Try it: TripFolio photos',
    x: 'Put in 1,000 active travellers × 200 photos a month, about 1 MB stored each, plus thumb and preview. You get roughly 200 GB a month in R2, which is why bytes go straight to object storage and Postgres only keeps metadata (ADR-0012).',
    f: ['tripfolio/docs/adr/0012-media-limits-and-pipeline.md'] },
  { p: 'safegold', k: 'used', h: 'A real ceiling you can check: the outbox',
    x: 'Batch size 2, one tick a minute: at most 120 events an hour. Compare it with your estimated payments per hour to see when it falls behind.',
    f: ['safegold/ecosystem.config.cjs'] }
], say: 'When I estimate KanzPay payments the numbers come out small, a few writes a second at peak, so I say that out loud and spend the time on correctness; the one real ceiling I found was the SafeGold outbox at 120 events an hour.' });

UL('lb', { items: [
  { p: 'safegold', k: 'used', h: 'Round robin across PM2 cluster processes',
    x: 'nginx forwards to port 3001, and the PM2 master gives connections to the 2 API processes in turn. Identical processes, so round robin is right.',
    flow: ['Client', 'nginx', 'PM2 master', 'API 1 / API 2'],
    f: ['safegold/ecosystem.config.cjs', 'safegold/DEPLOY_EC2.md'] },
  { p: 'kanzpay', k: 'fix', h: 'Keep-alive must outlive the ALB idle timeout',
    x: 'KanzPay runs behind an ALB but leaves Node\'s <code>server.keepAliveTimeout</code> at the default 5 s. The ALB idle timeout is usually 60 s, so it can reuse a socket Node already closed and return a random 502. Set <code>keepAliveTimeout</code> (and <code>headersTimeout</code>) above the ALB idle timeout.',
    f: ['kanzPay_Backend/src/server.ts', 'kanzPay_Backend/src/app.ts'] },
  { p: 'food', k: 'could', h: 'Least connections or sticky for sockets',
    x: 'Long-lived Socket.IO connections make request counts uneven, so least connections fits better than round robin, and long-polling needs sticky sessions. Try both in the lab and think of the Food kitchen screens.',
    f: ['Food_app_APIs/src/shared/services/socket.ts'] }
], say: 'SafeGold uses round robin across identical PM2 processes; for the Food real-time sockets I would pick sticky sessions with least connections, and in KanzPay I would raise keep-alive above the ALB idle timeout to avoid random 502s.' });

UL('ring', { items: [
  { p: 'kanzpay', k: 'could', h: 'Sharding the seller caches without a miss storm',
    x: 'Put 3 Redis nodes on the ring and add a fourth: only about a quarter of keys like <code>kanzpay:home:dashboard:v1:&lt;userId&gt;</code> move. With hash mod N most keys would move and the seller home bursts would all hit SafeGold service at once.',
    f: ['kanzPay_Backend/src/modules/seller/seller-home-cache.ts'] },
  { p: 'food', k: 'could', h: 'Sticky sockets with nginx consistent hash',
    x: '<code>hash $remote_addr consistent;</code> puts Food API instances on a ring, so adding one only reconnects the riders in its arc.',
    f: ['Food_app_APIs/REALTIME_ORDERS_ARCHITECTURE.md'] }
], say: 'If I shard KanzPay Redis, a ring with virtual nodes means adding a node moves only its share of keys, instead of the 80 percent remap you get with hash mod N.' });

UL('cache', { items: [
  { p: 'kanzpay', k: 'fix', h: 'Our L1 cache is FIFO: see why LRU wins',
    x: 'The KanzPay in-process cache drops the oldest inserted key when it reaches 300 entries. Run the lab with a few hot keys inserted early: FIFO evicts them, LRU keeps them. The fix is two lines: on a hit, delete and re-set the key.',
    f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts'] },
  { p: 'kanzpay', k: 'could', h: 'Pick the Redis policy for mixed data',
    x: 'The Redis that holds caches also holds signup sessions and handoff tokens. <code>volatile-lru</code> only evicts keys with a TTL; <code>allkeys-lfu</code> suits a pure cache where the popular set is stable (like gold rate or plan lists).',
    f: ['kanzPay_Backend/docker-compose.prod.yml'] }
], say: 'Our KanzPay in-process cache evicts first-in-first-out; LRU keeps hot seller keys, so I would switch it, and for Redis I would choose volatile-lru because the same instance also holds signup sessions.' });

UL('shard', { items: [
  { p: 'kanzpay', k: 'could', h: 'Score seller_profile_id as a shard key',
    x: 'High cardinality (one per seller), used by every ledger, balance and payout query, keeps a seller\'s money together. Weak spot: one huge merchant is a hot shard. Compare it with <code>created_at</code>, which puts every new write on one shard.',
    f: ['kanzPay_Backend/src/db/app/seller-custody-ledger.ts'] },
  { p: 'tripfolio', k: 'could', h: 'Score trip_id',
    x: 'Every expense, ledger entry and photo belongs to a trip, and settle-up reads one trip. Good key. "My trips" across shards needs a membership index by user.',
    f: ['tripfolio/docs/adr/0010-personal-vs-group-expenses.md'] }
], say: 'For KanzPay I would shard by seller profile id because every money query is per seller, and for TripFolio by trip id because the trip is the organising unit.' });

UL('quorum', { items: [
  { p: 'kanzpay', k: 'could', h: 'Today N = 1 everywhere',
    x: 'KanzPay has one Postgres primary per database and one Redis container: N = 1, W = 1, R = 1. Nothing to vote on, but losing the one copy loses availability. Use the lab to see what adding copies buys you.',
    f: ['kanzPay_Backend/docker-compose.prod.yml', 'kanzPay_Backend/src/db/client.ts'] },
  { p: 'tripfolio', k: 'could', h: 'Neon: majority of WAL safekeepers',
    x: 'Neon stores each commit on several safekeepers and waits for a majority, for example W = 2 of N = 3. That is why one safekeeper failing does not lose a committed TripFolio expense. Postgres synchronous replication with <code>ANY 1 (...)</code> standbys is the same idea.',
    f: ['tripfolio/docs/adr/0004-hosting.md'] }
], say: 'Our services run with a single primary, N equals one; with managed Postgres like Neon the commit waits for a majority of safekeepers, which is the W plus R greater than N idea applied to durability.' });
