/* "In your projects" sections: system design part 2 (consistency, SPOF, microservices, geo, feed, chat, video, dating) + labs. */

U('sd-consistency', [
  { // A ladder of consistency
    items: [
      { p: 'kanzpay', k: 'used', h: 'Strong where money moves: loyalty balance under a row lock',
        x: 'When a buyer redeems loyalty points, KanzPay reads the balance row with <code>SELECT … FOR UPDATE</code> inside a transaction. Nobody else can change that row until the redeem commits. That is the top of the ladder: one copy, every reader sees the latest value. It is used only here, the commission recovery and the cron claim, not everywhere.',
        flow: ['Buyer app', 'KanzPay API', 'Postgres: lock buyer_loyalty_balances row', 'Reserve / redeem', 'Commit'],
        f: ['kanzPay_Backend/src/modules/seller-loyalty/seller-loyalty-redeem.service.ts', 'kanzPay_Backend/src/db/app/seller-loyalty.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Bounded staleness: two-level cache with a 10 to 30 s TTL',
        x: 'Seller home lists (payment requests, POS, stores) go through <code>loadWithCoalescedTtlCache</code>: an in-process <code>Map</code> first, then Redis, then the real load. A write calls <code>cacheDel(key)</code>, so the seller who edited a store sees it at once on that process (read-your-writes). Another API process keeps its own L1 copy until the TTL ends. So the honest label is "eventual, at most 15 to 30 seconds old".',
        f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts', 'kanzPay_Backend/docs/seller-api-latency.md'] },
      { p: 'safegold', k: 'used', h: 'Display prices can be stale, buy prices never',
        x: 'The gold rate shown on Home is cached for about 30 seconds and served stale while it refreshes in the background. But <code>buyGoldVerify</code> always calls the live <code>getBuyPrice()</code> and SafeGold locks that rate. So the same data has two consistency levels: eventual for looking, strong for paying. Stale fallback rows even have <code>rate_id</code> blanked so they cannot be used to transact.',
        f: ['safegold/apps/safegold-service/src/services/user.service.ts', 'safegold/apps/safegold-service/src/services/gold-buy.service.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Session read from the database on every request',
        x: 'In TripFolio I turned off Better Auth\'s cookie cache (<code>session.cookieCache.enabled: false</code>). Every request looks up the session row. Cost: one indexed query. Gain: strong consistency for auth, so a just-verified phone or a revoked session takes effect on the very next request.',
        f: ['tripfolio/apps/api/src/auth/auth.ts', 'tripfolio/docs/adr/0013-better-auth.md'] }
    ],
    say: 'In KanzPay I used different rungs of the ladder on purpose: row locks for loyalty balances, a 15 to 30 second cache for seller dashboards, and in SafeGold stale-while-revalidate for displayed gold rates but a live, locked price for the actual buy.'
  },
  { // CAP and PACELC
    items: [
      { p: 'kanzpay', k: 'used', h: 'Redis down: caches choose A, OTP and handoff choose C',
        x: 'If Redis cannot be reached, <code>tryGetRedis()</code> returns nothing and the cache falls back to memory: the seller still gets an answer, maybe a bit stale. That is the "stay available" choice. Pending registration and seller-to-buyer handoff tokens use <code>getRedis()</code> and return 503 instead: better to refuse than to accept a login step we cannot check. Same failure, two deliberate answers.',
        f: ['kanzPay_Backend/src/services/redis/client.ts', 'kanzPay_Backend/src/modules/auth/pending-registration-session.ts'] },
      { p: 'safegold', k: 'used', h: 'PACELC "else": routing reads a 5-second-old health snapshot',
        x: 'On the payment path, SafeGold does not query <code>psp_health</code> for every checkout. Each process keeps a snapshot refreshed every 5 seconds. That is the "E, choose L" side of PACELC: no partition, but we accept up to 5 s of staleness to keep checkout fast. Flipping the breaker itself is one atomic <code>UPDATE … RETURNING</code>, so the write side stays consistent.',
        f: ['safegold/apps/safegold-service/src/services/psp-health.service.ts', 'safegold/apps/safegold-service/drizzle/0042_psp_health.sql'] },
      { p: 'food', k: 'used', h: 'Menu drafts: refuse rather than guess',
        x: 'Restaurant menu drafts live only in Redis. When Redis is down the API returns 503. There is no second copy to serve, so answering would mean inventing data. A clear CP choice: the seller waits, nothing is silently lost.',
        f: ['Food_app_APIs/src/modules/menu/services/menu-draft-cache.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Offline expense entry is the AP case to design',
        x: 'Travellers lose network in the mountains. The BRD wants expenses added offline (Journey B). That is choosing availability: save on the phone with an idempotency key, sync later, and let the server merge. The balance screen should then say "last synced 10 min ago" rather than pretend it is exact.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md', 'tripfolio/docs/adr/0010-personal-vs-group-expenses.md'] }
    ],
    say: 'In KanzPay the same Redis outage gets two answers: dashboards degrade to memory caches and stay available, while login steps return 503 because accepting them unchecked is worse. In SafeGold the PSP router trades 5 seconds of staleness for latency, which is PACELC\'s else-branch in practice.'
  },
  { // 2PC vs sagas
    items: [
      { p: 'safegold', k: 'used', h: 'Gold buy is a saga with a refund as compensation',
        x: 'A retail gold buy crosses three systems: SafeGold UAE (price lock), a card or bank PSP (money), and our DB. There is no global transaction. Step 1: <code>buy-gold-verify</code> locks the price. Step 2: the buyer pays. Step 3: <code>buyConfirm</code>. If the lock expired before payment, the code moves the row to <code>SAFEGOLD_TIMEOUT</code> and writes a refund event to the outbox in the same DB transaction (<code>enqueuePrepaidBuyRefund</code>). The refund is the compensating action.',
        flow: ['Verify: lock price', 'PSP payment', 'Confirm at SafeGold', 'Failed? outbox REFUND_REQUESTED'],
        f: ['safegold/apps/safegold-service/src/services/gold-buy.service.ts', 'safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] },
      { p: 'safegold', k: 'used', h: 'Unknown is not failed: check status before compensating',
        x: 'If <code>buyConfirm</code> times out, we do not know if SafeGold bought the gold. The code calls the order-status API: 1 means success, 2 means refund, 0 or no answer means stay <code>PENDING</code>. A saga that refunds on every timeout would refund gold that was actually bought.',
        f: ['safegold/apps/safegold-service/src/services/safegold-confirm-status.ts', 'safegold/apps/safegold-service/src/services/gold-buy.service.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Payout timeout retried with a new key',
        x: 'Custody payouts to a seller via Lean are a saga step too. Today any error from <code>createMerchantPayoutClient</code>, even a timeout after Lean accepted, marks the payout FAILED, and the cron retries with a new key <code>cron:ledger:&lt;id&gt;:&lt;timestamp&gt;</code>. Lean cannot dedupe, so a seller could be paid twice. Better: an UNKNOWN state, reconcile by <code>clientReferenceId</code>, and reuse the same key on retry.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Modular monolith: one local transaction is enough',
        x: 'TripFolio keeps trips, expenses and the ledger in one Postgres (ADR-0003). So "add expense + write ledger entries + outbox row" is one normal transaction, no 2PC and no saga. A saga only appears at the edge, for example a UPI payment the payee must confirm (ADR-0005).',
        f: ['tripfolio/docs/adr/0003-fastify-drizzle-postgres.md', 'tripfolio/docs/adr/0005-non-custodial-upi.md'] }
    ],
    say: 'SafeGold\'s gold buy is a saga: lock price, take payment, confirm, and refund through the outbox if confirm fails, but only after a status check, because a timeout is unknown, not failed. I would fix our Lean payout retry the same way: keep one idempotency key and reconcile before retrying.'
  },
  { // Choosing per feature
    items: [
      { p: 'kanzpay', k: 'used', h: 'A per-feature table you can say out loud',
        x: 'Strong: loyalty reserve/redeem (row lock), commission recovery (seller row lock), cron claims (<code>FOR UPDATE SKIP LOCKED</code>), ledger idempotency (unique <code>origin_payment_request_id</code>). Eventual: ledgers built from SafeGold webhooks plus the recon cron, seller home caches, push inbox. Pending-until-confirmed: a payout stays INITIATED until Lean\'s webhook.',
        f: ['kanzPay_Backend/src/modules/seller/commission-accrual.service.ts', 'kanzPay_Backend/src/modules/webhook/payment-success-recon.service.ts', 'kanzPay_Backend/src/modules/cron/cron-schedule.service.ts'] },
      { p: 'food', k: 'used', h: 'Offer caps strong, payment status eventual',
        x: 'In the Food app, an offer\'s usage cap is checked under <code>SELECT … FROM offers FOR UPDATE</code> plus a conditional upsert, so a flash sale never over-redeems. Order payment status, in contrast, arrives later by webhook, client polling and sweeps. Settlement runs once a day as a batch.',
        f: ['Food_app_APIs/src/modules/offers/offers.usage.repository.ts', 'Food_app_APIs/src/modules/payments/services/PaymentCompletion.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Planned: strong ledger, eventual feed',
        x: 'TripFolio\'s rules already split it: the expense ledger is append-only with idempotency keys and derived balances (strong). Public trip pages, like counts and the social feed (BRD M13, M22) can be eventual, as long as revoked content disappears within the cache window (FR-296).',
        f: ['tripfolio/.claude/rules/money-ledger.md', 'tripfolio/docs/brd/BRD_TripFolio.md'] }
    ],
    say: 'I choose per feature: in KanzPay balances and ledger keys are strongly consistent with row locks and unique keys, seller dashboards are cached for 15 to 30 seconds, and payment state across services is eventual through idempotent webhooks plus a reconciliation cron.'
  }
]);

U('sd-spof', [
  { // Finding single points of failure
    items: [
      { p: 'kanzpay', k: 'fix', h: 'One EC2 box runs the API, the crons and Redis',
        x: 'Each KanzPay environment is one EC2 instance running <code>docker compose</code> with two containers: <code>kanzpay-backend</code> and <code>redis:7-alpine</code>. That one box is a SPOF: if it dies, payments, crons and sessions stop together. Every deploy recreates the single container, so even a normal release is a short outage. Fix: two instances in different availability zones behind the ALB, managed Redis, rolling deploys.',
        flow: ['Buyer / seller app', 'ALB', 'One EC2: API + crons', 'Redis on same box'],
        f: ['kanzPay_Backend/docker-compose.prod.yml', 'kanzPay_Backend/.github/workflows/development.yml'] },
      { p: 'kanzpay', k: 'used', h: 'The hidden SPOFs: services and one shared secret',
        x: 'Walk the chain box by box. oxy-auth down: nobody can log in (KanzPay waits 5 s, then 503). safegold-service down: no payment and no gold. And one HS256 <code>JWT_SECRET</code> is shared by KanzPay, oxy-auth and safegold, so one leaked secret is a single point of failure for security. Naming these is what interviewers want after the obvious "one server".',
        f: ['kanzPay_Backend/src/services/oxy-auth-client.ts', 'kanzPay_Backend/src/modules/payments/payments-proxy-options.ts'] },
      { p: 'safegold', k: 'used', h: 'The upstream that has no spare: SafeGold UAE itself',
        x: 'Gold rates have a fallback (last DB snapshot), but a buy cannot be faked: if SafeGold UAE is down, buys stop. Its mTLS client certificate (env names <code>SAFEGOLD_CLIENT_CERT</code>, <code>SAFEGOLD_CLIENT_KEY</code>) is another hidden SPOF: when it expires, every call fails. An expiry alert is cheap insurance.',
        f: ['safegold/packages/safegold-sdk/src/utils/mtlsAgent.ts', 'safegold/apps/safegold-service/src/services/user.service.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Listed honestly in TripFolio too',
        x: 'TripFolio today: one Neon database that also stores sessions and rate limits (DB down means nobody logs in), one Render instance on the free plan that sleeps, and MSG91 as the only SMS provider. Fine for a bootstrap, and written down so I know what to fix first.',
        f: ['tripfolio/render.yaml', 'tripfolio/apps/api/src/auth/sms/index.ts'] }
    ],
    say: 'When I walk KanzPay box by box, the obvious SPOF is one EC2 instance running the API, the crons and Redis; the hidden ones are oxy-auth for every login, safegold-service for every payment, and one JWT secret shared by three services.'
  },
  { // Redundancy patterns
    items: [
      { p: 'safegold', k: 'used', h: 'Two PSPs per rail with automatic failover',
        x: 'For card payments SafeGold has two gateways, MBME and N-Genius; for bank, Lean and TrySpare. <code>chooseProvider</code> tries the admin primary, then the other one, if it is healthy and the seller is eligible. That is active-passive at the provider level. It runs in shadow mode until <code>CARD_FAILOVER_ENABLED=true</code>, so we can watch decisions before trusting them.',
        f: ['safegold/apps/safegold-service/src/services/checkout-routing.service.ts', 'kanzPay_Backend/docs/seller-gateway-failover.md'] },
      { p: 'safegold', k: 'fix', h: 'Two API processes, but on the same host',
        x: 'PM2 runs <code>safegold-api</code> as a cluster of 2 plus one worker (<code>ecosystem.config.cjs</code>). That protects against one process crashing, not against the machine dying: both share one EC2 host and one zone. The trap "two servers in the same zone is HA" applies. Next step: a second host in another zone behind the load balancer; DB leases already make crons safe across hosts.',
        f: ['safegold/ecosystem.config.cjs'] },
      { p: 'auth', k: 'used', h: 'SMS falls back from Twilio SMS to WhatsApp',
        x: 'In oxy-auth, <code>RoutingSmsProvider</code> sends the OTP by Twilio SMS and, on error, retries through WhatsApp. One small adapter removes a single provider as the reason a user cannot log in.',
        f: ['oxy-auth/src/adapters/sms/routing-sms-provider.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Add a second SMS provider behind OtpSmsSender',
        x: 'TripFolio already has the port: <code>OtpSmsSender</code> with MSG91 and console adapters, and a comment for adding 2Factor. A routing sender (MSG91 first, 2Factor on <code>SmsDeliveryError.retryable</code>) would copy the oxy-auth idea.',
        f: ['tripfolio/apps/api/src/auth/sms/types.ts', 'tripfolio/apps/api/src/auth/sms/index.ts'] }
    ],
    say: 'In SafeGold we have redundancy at the provider level: two card gateways and two bank rails with health-based failover in shadow mode first. What we still lack is host redundancy, since both API processes run on one machine.'
  },
  { // Health checks, heartbeats and failover
    items: [
      { p: 'safegold', k: 'used', h: 'A circuit breaker with careful thresholds',
        x: 'SafeGold\'s <code>psp_health</code> breaker opens after 3 transport failures in a row within 3 minutes and closes only after 3 good probes about 60 s apart. A 4xx answer resets the count, because the PSP did answer. That is exactly the "too sensitive flaps, too slow hurts users" balance. The probe loop takes a 50 s lease so only one worker probes each PSP per minute.',
        flow: ['Checkout call fails x3', 'Breaker OPEN', 'Probe every 60 s', '3 good probes', 'Breaker CLOSED'],
        f: ['safegold/apps/safegold-service/src/services/psp-health.service.ts', 'safegold/apps/safegold-service/src/jobs/psp-probe.job.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Liveness only, and deploys do not wait for it',
        x: 'KanzPay\'s <code>/health</code> returns ok without touching Postgres or Redis. Shallow is right for liveness. But there is no readiness check, no Docker <code>HEALTHCHECK</code>, and CI just runs <code>sleep 15</code> after deploy, so a broken release can show green. Fix: <code>/ready</code> that pings DB and Redis, and make the deploy wait on it.',
        f: ['kanzPay_Backend/src/app.ts', 'kanzPay_Backend/Dockerfile', 'kanzPay_Backend/.github/workflows/development.yml'] },
      { p: 'food', k: 'used', h: 'Socket.IO heartbeats for live orders',
        x: 'The Food API sets <code>pingInterval: 25000</code> and <code>pingTimeout: 20000</code> on Socket.IO. If a rider\'s phone stops answering, the server drops the socket within about 45 s. On reconnect the app rejoins its order rooms and gets <code>order:state_sync</code>.',
        f: ['Food_app_APIs/src/shared/services/socket.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Split /healthz from a /readyz',
        x: 'Render calls TripFolio\'s <code>/healthz</code>, which does not touch the DB (good: a Neon blip should not restart the app). A separate <code>/readyz</code> with <code>SELECT 1</code> would tell Render "do not send traffic yet" during cold starts.',
        f: ['tripfolio/apps/api/src/app.ts', 'tripfolio/render.yaml'] }
    ],
    say: 'Our best failure detector is SafeGold\'s PSP breaker: three transport failures in three minutes open it, three probes a minute apart close it, and business 4xx errors do not count. On KanzPay I would add a real readiness check so deploys wait for it instead of sleeping 15 seconds.'
  },
  { // Backups are not replicas
    items: [
      { p: 'kanzpay', k: 'could', h: 'Write down RPO and RTO for the ledgers',
        x: 'KanzPay\'s two databases are managed Supabase Postgres, but nothing in the repo states backup frequency, point-in-time recovery, or a tested restore. For <code>seller_custody_ledger_entries</code> and <code>payouts</code> the business answer is probably "lose at most minutes" (RPO) and "back within an hour" (RTO). Turn on PITR, and rehearse restoring into a separate database.',
        f: ['kanzPay_Backend/docs/PROD.md'] },
      { p: 'kanzpay', k: 'used', h: 'Append-only custody book helps recovery',
        x: 'The custody ledger never updates rows: credits and debits are new rows with idempotency keys like <code>custody:gross:&lt;pr&gt;</code>. After a bad deploy you can see exactly which rows were added and replay or reverse them. Mutable balances would just be overwritten.',
        f: ['kanzPay_Backend/src/db/app/seller-custody-ledger.ts', 'kanzPay_Backend/src/modules/seller/seller-custody.service.ts'] },
      { p: 'food', k: 'fix', h: 'Redis AOF is persistence, not a backup',
        x: 'Menu drafts live only in Redis ("there is no second copy"). AOF saves them across restarts, but an accidental delete or eviction is copied there too. If drafts matter, snapshot Redis off the box or set <code>noeviction</code>.',
        f: ['Food_app_APIs/src/modules/menu/services/menu-draft-cache.service.ts', 'Food_app_APIs/docker-compose.yml'] },
      { p: 'tripfolio', k: 'could', h: 'Neon branches and instant restore',
        x: 'TripFolio is on Neon (ADR-0004). A Neon branch from a past point is a fast way to test a migration or recover a deleted trip without touching production. A real restore drill before launch turns it from hope into a backup.',
        f: ['tripfolio/docs/adr/0004-hosting.md', 'tripfolio/docs/setup/EXTERNAL_CONFIG.md'] }
    ],
    say: 'A replica would copy a bad DELETE on our payout table instantly, so for KanzPay I would set an RPO of minutes with point-in-time recovery and rehearse restores; the append-only custody ledger also makes it easy to see and reverse exactly what a bad release wrote.'
  }
]);

U('sd-microservices', [
  { // What each one is
    items: [
      { p: 'kanzpay', k: 'used', h: 'KanzPay is a small set of real services',
        x: 'The KanzPay platform is split into three main services, each deployed on its own: <b>kanzPay_Backend</b> (sellers, commission, custody, loyalty, push; a BFF for the apps), <b>safegold-service</b> (payment requests, sessions, PSP adapters, gold) and <b>oxy-auth</b> (OTP, Google sign-in, sessions). They talk over HTTPS JSON and signed webhooks.',
        flow: ['Buyer / seller app', 'kanzPay_Backend (BFF)', 'oxy-auth', 'safegold-service', 'PSPs + SafeGold UAE'],
        f: ['kanzPay_Backend/README.md', 'kanzPay_Backend/src/services/oxy-auth-client.ts', 'kanzPay_Backend/src/services/payment/payment-requests.client.ts'] },
      { p: 'safegold', k: 'fix', h: 'Shared databases make it partly a distributed monolith',
        x: 'The rule is "each service owns its data". Here the identity DB (<code>USERS_DATABASE_URL</code>) is shared by KanzPay and safegold, safegold reads a KanzPay table directly for routing eligibility (<code>db/kanzpay-db.ts</code>), and the Food admin reads KanzPay and oxy databases directly. A schema change in one repo can break another. Better: expose that data through an API or an event the owner publishes.',
        f: ['safegold/apps/safegold-service/src/db/kanzpay-db.ts', 'Food_app_admin/server/kanzpay/kanzpaydb.ts', 'kanzPay_Backend/src/db/client.ts'] },
      { p: 'auth', k: 'used', h: 'oxy-auth was extracted and made reusable',
        x: 'oxy-auth started inside the Food app and became its own service with ports and adapters (<code>SessionStore</code>, <code>OtpStore</code>, <code>SmsProvider</code>) wired in <code>container.ts</code>. KanzPay and Food both log in through it. That is the textbook reason to split: one capability, many consumers.',
        f: ['oxy-auth/src/container.ts', 'oxy-auth/README.md'] },
      { p: 'tripfolio', k: 'used', h: 'TripFolio chose a modular monolith on purpose',
        x: 'For my own project I wrote ADR-0003: one Fastify API, one Postgres, code split into modules (<code>apps/api/src/modules/*</code>, planned) with pure rules in <code>packages/domain</code>. One developer, early product, unclear boundaries: microservices would only add cost.',
        f: ['tripfolio/docs/adr/0003-fastify-drizzle-postgres.md', 'tripfolio/CLAUDE.md'] }
    ],
    say: 'At work KanzPay runs as three services, a BFF, a payment service and an auth service, but they still share an identity database, so I describe it honestly as partly a distributed monolith; for my own TripFolio I chose a modular monolith in an ADR.'
  },
  { // Benefits and real costs
    items: [
      { p: 'safegold', k: 'used', h: 'Benefit: one payment service for many apps',
        x: 'In May 2026 the Lean gold payment flow was moved out of <code>Food_app_APIs</code> into safegold-service (CHANGELOG 2026-05-01). Now Food, KanzPay and partners all use one app-agnostic payment service, tagged by <code>appSource</code>, with per-app <code>webhook_consumers</code>. PSP fixes happen once, not per app.',
        f: ['safegold/CHANGELOG.md', 'safegold/apps/safegold-service/src/webhooks/gold.event.dispatcher.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Cost: network calls made the seller home slow',
        x: 'Seller home took 4 to 6 seconds: KanzPay paged through many safegold payment requests over HTTP and then looked up buyer names in oxy-auth. The fixes were service-boundary fixes: forward the <code>storeId</code> filter, <code>fields=lean</code>, batch <code>ids=</code>, a batch user lookup, plus a single-flight cache.',
        f: ['kanzPay_Backend/docs/seller-api-latency.md', 'kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Cost: no timeouts and no trace id between services',
        x: '<code>callPaymentService</code> uses <code>fetch</code> with no timeout, so a hung safegold call holds the request. And no <code>x-request-id</code> is passed between KanzPay, safegold and oxy-auth, so tracing one payment means grepping three logs for a payment request id. Fix: <code>AbortSignal.timeout</code> per call class and an id created at the edge and forwarded.',
        f: ['kanzPay_Backend/src/services/payment/payment-service-http.ts', 'kanzPay_Backend/src/services/payment/payment-requests.client.ts'] },
      { p: 'food', k: 'fix', h: 'Same gap from the Food side',
        x: 'About 20 calls from the Food API to safegold-service use plain <code>fetch</code> without an <code>AbortSignal</code>. Splitting services means every call needs a timeout and a plan for "it did not answer".',
        f: ['Food_app_APIs/src/modules/safegold/services/safegold-integration.service.ts'] }
    ],
    say: 'Extracting payments into safegold-service let Food, KanzPay and partners share one payment platform, but it also cost us: the seller home spent seconds on cross-service calls until we batched and cached them, and we still need timeouts and a trace id on every hop.'
  },
  { // How to split, and how services talk
    items: [
      { p: 'kanzpay', k: 'used', h: 'Split by business capability, sync for answers',
        x: 'Auth, payments and the merchant side are split by what the business does, not by layers. When the seller creates a bill, KanzPay needs the answer now, so it calls safegold synchronously: <code>POST /api/v1/payments/payment-requests</code>, with an idempotency key. Service addresses come from env (<code>PAYMENT_SERVICE_BASE_URL</code>, <code>OXY_AUTH_BASE_URL</code>): simple service discovery.',
        f: ['kanzPay_Backend/src/services/payment/payment-requests.client.ts', 'kanzPay_Backend/src/modules/payments/payments.service.ts'] },
      { p: 'safegold', k: 'used', h: 'Async events through an outbox and signed webhooks',
        x: 'When a payment succeeds, safegold writes an outbox row, and a worker POSTs it to every registered consumer with <code>X-Webhook-Signature</code> (HMAC) and <code>X-SafeGold-Event</code>. KanzPay verifies it in <code>processOxyWebhook</code> and runs commission, custody, loyalty and push. If KanzPay answers non-2xx, the outbox retries. That is "something happened, whoever cares reacts".',
        flow: ['PSP webhook', 'safegold: complete session', 'outbox_events', 'POST /api/webhooks/oxy', 'KanzPay ledgers + push'],
        f: ['safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts', 'kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'KanzPay is the gateway (BFF) for the mobile apps',
        x: 'The Flutter seller app and the buyer app talk mostly to KanzPay, which checks the JWT and device session, applies roles and rate limits, enriches safegold rows with store names and translates errors. That is the API-gateway role. The exception is gold balance and rates, which the buyer app reads straight from safegold.',
        f: ['kanzPay_Backend/src/app.ts', 'kanzPay_Backend/src/common/middlewares/auth.middleware.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Seams ready if a worker must split out',
        x: 'TripFolio\'s first split, per ADR-0003, is a worker process (pg-boss) on the same image for media and PDFs. Modules talk through <code>packages/domain</code> functions and an outbox table, so moving one out later is a strangler step, not a rewrite.',
        f: ['tripfolio/docs/adr/0003-fastify-drizzle-postgres.md', 'tripfolio/docs/adr/0012-media-limits-and-pipeline.md'] }
    ],
    say: 'KanzPay calls safegold synchronously only when it needs the answer, like creating a payment request, and everything that happens after a payment comes back as HMAC-signed outbox webhooks that KanzPay processes idempotently; KanzPay itself is the gateway for our mobile apps.'
  }
]);

U('sd-geo', [
  { // Why "nearby" is hard
    items: [
      { p: 'food', k: 'fix', h: 'Restaurants near me: haversine over every row',
        x: 'The Food app\'s <code>findNearby</code> computes <code>haversineSQL(lat, lng)</code> for every active outlet, filters by radius and sorts by it. <code>latitude</code> and <code>longitude</code> are plain <code>decimal</code> columns with no spatial index, so Postgres must scan the whole table. Fine for a few hundred outlets in one city; slow at many thousands. Fix: an index narrows the candidates first, then haversine runs only on those.',
        flow: ['Buyer app (lat, lng)', 'GET /outlets/nearby', 'Postgres: haversine on ALL outlets', 'Sort + limit 20'],
        f: ['Food_app_APIs/src/modules/outlets/outlets.repository.ts', 'Food_app_APIs/src/shared/utils/geo.ts'] },
      { p: 'food', k: 'fix', h: 'Paging first and filtering by distance after',
        x: 'In <code>outletsService.filter</code> the database returns one page, then the code removes rows that are too far "in memory for joined queries". A page of 20 can come back with 3 results while nearer outlets sit on page 5. The distance condition must be inside the query, before <code>LIMIT</code>.',
        f: ['Food_app_APIs/src/modules/outlets/services/outlets.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Hazards near my route need a real geo index',
        x: 'TripFolio\'s BRD wants hazard reports near a trip itinerary (FR-269, FR-274). The database rule already says <code>geography(Point,4326)</code> + GiST index, and CI runs a PostGIS image, but no migration creates the extension yet. This is planned, not built.',
        f: ['tripfolio/.claude/rules/database.md', 'tripfolio/docs/brd/BRD_TripFolio.md'] }
    ],
    say: 'In the Food app the nearby-restaurants query computes haversine for every outlet with no spatial index, and one filter even pages before checking distance; I would move to an indexed geo key or PostGIS with ST_DWithin so the exact distance runs only on a few hundred candidates.'
  },
  { // Geohash
    items: [
      { p: 'food', k: 'could', h: 'Geohash column for outlets',
        x: 'Add <code>outlets.geohash</code> (6 characters, about a kilometre square) with a normal B-tree index. For a buyer, compute their cell and its 8 neighbours, query <code>WHERE geohash LIKE \'abc123%\'</code> for those 9 cells, then run the existing haversine on the few hundred results. No extension needed.',
        f: ['Food_app_APIs/src/database/schema.ts', 'Food_app_APIs/src/modules/outlets/outlets.repository.ts'],
        code: 'const cells = [cell].concat(neighbours(cell)); // 9 cells\nconst rows = await db.select().from(outlets)\n  .where(inArray(sql\'left(geohash, 6)\', cells));\nreturn rows.filter(r => km(r) <= radius).sort(byKm);' },
      { p: 'food', k: 'could', h: 'Redis GEO for rider locations',
        x: 'Riders send <code>location:update</code> over the socket; today it is only relayed to the buyer\'s order room, never stored. If dispatch ever goes beyond one mall, <code>GEOADD riders:dubai lng lat riderId</code> and <code>GEOSEARCH … BYRADIUS 2 km</code> on the existing Redis answers "riders near this outlet" from a geohash-based sorted set, without writing the DB on every ping.',
        f: ['Food_app_APIs/src/shared/services/socket.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Cache hazard lookups per cell',
        x: 'For TripFolio hazard warnings, many trips go to the same places. Keying a short cache by the geohash of each itinerary stop (plus its neighbours) lets many trips share one lookup.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md'] }
    ],
    say: 'For Food\'s restaurant search I would add a 6-character geohash column with a normal index, query the buyer\'s cell plus its 8 neighbours, and only then compute exact distance; for moving riders, Redis GEO avoids touching Postgres on every location ping.'
  },
  { // Quadtrees
    items: [
      { p: 'food', k: 'used', h: 'Dispatch uses venues as cells, not a radius',
        x: 'Food delivery happens inside a mall: a runner carries food from an outlet to a buyer in the same building. So dispatch never searches by distance. <code>findAvailableDrivers(groupId)</code> joins <code>driver_venues</code>: every online partner in that venue gets the offer and the first to accept wins. This is the "fixed cells, move an id between sets" idea at the scale of one building.',
        f: ['Food_app_APIs/src/modules/drivers/repositories/driver-order.repository.ts', 'Food_app_APIs/src/modules/orders/services/dispatch.service.ts'] },
      { p: 'food', k: 'could', h: 'Quadtree in memory if delivery leaves the mall',
        x: 'If riders delivered across a city, density would be very uneven: Dubai Mall crowded, the suburbs empty. An in-memory quadtree per city (split a square when it holds more than about 50 riders) adapts to that. Rebuild it from the latest pings after a restart.',
        f: ['Food_app_APIs/src/modules/orders/services/dispatch.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'PostGIS GiST is a tree that splits space',
        x: 'TripFolio\'s planned GiST index on <code>geography</code> is an R-tree: like a quadtree, it groups nearby points into boxes, so <code>ST_DWithin</code> skips far boxes. I get the tree without writing one.',
        f: ['tripfolio/.claude/rules/database.md'] }
    ],
    say: 'Food dispatch does not need geometry: deliveries stay inside one mall, so riders are grouped by venue and every online rider in the venue gets the offer. If we went city-wide, I would keep riders in an in-memory quadtree or cell map per city instead of updating a database row on every ping.'
  },
  { // Space-filling curves
    items: [
      { p: 'food', k: 'used', h: 'PostGIS polygons for mall geofences',
        x: 'Food already uses PostGIS where it counts: each venue group has a <code>boundary</code> polygon, and <code>getGroupsContaining</code> runs <code>ST_Contains(boundary, point)</code> to know if a buyer walked into a mall (for a welcome push). Regions get a GiST index on <code>boundary</code> in migration 0073.',
        f: ['Food_app_APIs/src/modules/groups/services/geofence.service.ts', 'Food_app_APIs/migrations/0073_regions.sql'] },
      { p: 'food', k: 'could', h: 'H3 hexagons for delivery zones and pricing',
        x: 'If Food adds city delivery fees or surge zones, H3 cells are neat: every hexagon\'s six neighbours are the same distance away, so "zone plus one ring" is a clean query and a cell id is a normal indexed integer.',
        f: ['Food_app_APIs/src/modules/search/services/search.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'S2 or H3 cells for a hazard corridor',
        x: 'FR-274 asks for hazards "within a geographic corridor" of a route. Cover the route with H3 or S2 cells, store each hazard\'s cell id, and the corridor becomes a short list of cell ids or ranges on a B-tree. PostGIS <code>ST_DWithin</code> on a line is the simpler first version.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md'] }
    ],
    say: 'In Food we use PostGIS polygons to detect when a buyer enters a mall; for something like TripFolio\'s hazard warnings along a route, I would start with ST_DWithin and move to H3 cell ids if we needed a plain indexed key or fair-sized zones.'
  }
]);

U('sd-feed', [
  { // Scope, numbers and the data model
    items: [
      { p: 'tripfolio', k: 'could', h: 'TripFolio\'s social feed is the real case (planned)',
        x: 'BRD M13 and M22 describe exactly this design: public trips, photos and videos from people you follow, likes, comments, saves, a ranked or chronological feed (FR-286 to FR-294). None of it is built. The data model would be <code>follows (follower_id, followee_id)</code>, <code>posts (id, author_id, trip_id, media_key, created_at)</code>, <code>likes</code>, <code>comments</code>, with media in R2 behind a CDN (ADR-0012).',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md', 'tripfolio/docs/adr/0012-media-limits-and-pipeline.md'] },
      { p: 'tripfolio', k: 'could', h: 'No numbers yet, so I would assume them out loud',
        x: 'The BRD leaves user and media volumes open (§17.12 Q68). In an interview I would say: 100k daily users, 5 feed opens each = 500k reads a day, about 6 per second on average and maybe 60 at peak; 5k posts a day. Read-heavy, but small enough for one Postgres plus a cache at first.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md'] },
      { p: 'kanzpay', k: 'used', h: 'The nearest built thing: the push inbox',
        x: 'KanzPay\'s <code>notifications</code> table is a per-user list of items, newest first: one row per recipient, with a unique <code>dedupe_key</code>, <code>opened_at</code> and <code>cleared_at</code>. It is both the inbox the app reads and the outbox for FCM delivery. Same data-model ideas as a feed: per-user rows, ordered by time, read far more than written.',
        f: ['kanzPay_Backend/src/db/app/notifications.ts', 'kanzPay_Backend/docs/push-inbox.md'] }
    ],
    say: 'The closest thing I have shipped to a feed is KanzPay\'s push inbox, one row per recipient ordered by time; for TripFolio\'s planned social feed I would state assumptions first, since the BRD has no volumes yet, and keep media in R2 behind a CDN with only keys in Postgres.'
  },
  { // Push, pull, or both
    items: [
      { p: 'kanzpay', k: 'used', h: 'Fan-out on write: one inbox row per party',
        x: 'On <code>payment.success</code>, KanzPay writes one notification row for the buyer and one for the seller, then delivers each by FCM. That is push (fan-out on write) with a tiny fan-out of 2. The write is cheap and the read is one indexed query per user.',
        flow: ['safegold webhook', 'processOxyWebhook', 'insert row: buyer', 'insert row: seller', 'FCM send'],
        f: ['kanzPay_Backend/src/services/push/payment-completion-notification.service.ts', 'kanzPay_Backend/src/services/push/notification-outbox.ts'] },
      { p: 'safegold', k: 'used', h: 'Event fan-out to every consumer app',
        x: 'SafeGold pushes each event to every registered consumer in <code>webhook_consumers</code> (KanzPay backend, Food, partners), each with its own HMAC secret. Push works here because the number of consumers is small and known.',
        f: ['safegold/apps/safegold-service/src/webhooks/gold.event.dispatcher.ts', 'safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Pull first, because privacy is checked at read time',
        x: 'FR-295 says the feed must apply the same trip, group and media access rules as everywhere else, at the moment you read it. Fan-out on read makes that easy: fetch recent posts from people you follow, run the policy check, merge. If one creator becomes huge, add push for normal accounts and keep pull for the big ones (hybrid).',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md', 'tripfolio/.claude/rules/security-privacy.md'] }
    ],
    say: 'KanzPay already does fan-out on write in a small way: each payment writes one inbox row for the buyer and one for the seller. For TripFolio\'s feed I would start with fan-out on read, because the BRD requires privacy checks at read time, and add push for normal accounts only when reads get expensive.'
  },
  { // Reading, ranking and counters
    items: [
      { p: 'kanzpay', k: 'fix', h: 'Inbox uses offset paging and COUNT(*) on each call',
        x: '<code>GET /api/push/notifications?page&amp;limit</code> runs <code>OFFSET</code> plus a <code>count(*)</code>, and the unread badge is another <code>count(*)</code>, cached for 10 s on the seller home. On a long inbox, page 50 makes Postgres skip thousands of rows. Better: a cursor on <code>(created_at, id)</code> with an index on <code>(user_id, created_at)</code>, and an unread counter kept per user.',
        f: ['kanzPay_Backend/src/services/push/notification-outbox.ts', 'kanzPay_Backend/src/modules/push/push.controller.ts'] },
      { p: 'food', k: 'used', h: 'Hot counters: offer redemptions under a row lock',
        x: 'Food counts offer redemptions exactly, because a cap is money: one <code>FOR UPDATE</code> on the offer row, then counts. During a flash sale that single row becomes the hot spot, which is the like-count problem in a stricter form. For likes, where exact is not needed, I would count in Redis and flush every few seconds, or use sharded counters.',
        f: ['Food_app_APIs/src/modules/offers/offers.usage.repository.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Cursor pagination is already a rule',
        x: 'TripFolio\'s API rule says cursor-based <code>?cursor=&amp;limit=</code>, max 100, no offset on growing tables. The feed and comments would follow it from day one.',
        f: ['tripfolio/.claude/rules/api.md'] }
    ],
    say: 'Our KanzPay inbox still pages with OFFSET and counts unread with COUNT(*), which is fine today but I would move it to a cursor on created_at and a stored counter; for counters where exactness matters, like Food\'s offer caps, we lock the row, and for likes I would accept eventual counts in Redis.'
  },
  { // Failure and scale walk-through
    items: [
      { p: 'kanzpay', k: 'fix', h: 'Push delivery has no periodic retry',
        x: 'The notification row is written first, then <code>scheduleImmediateDelivery</code> sends it without waiting. <code>MAX_ATTEMPTS = 1</code>, and there is no poller in this copy: a send that crashes mid-way waits for the next trigger (for example a device registering a token). The row is durable, so nothing is lost, but it can be late forever. Fix: a small worker that picks rows with <code>next_attempt_at &lt;= now()</code>.',
        f: ['kanzPay_Backend/src/services/push/notification-outbox.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Durable first, then send',
        x: 'Because the inbox row is inserted (with a unique <code>dedupe_key</code>) before any FCM call, a crash or FCM outage never loses the notification: the app still shows it in the inbox. A conditional UPDATE claim stops two callers sending the same push twice.',
        f: ['kanzPay_Backend/src/services/push/notification-outbox.ts', 'kanzPay_Backend/src/services/push/notification-claim.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Cache invalidation is a stated requirement',
        x: 'FR-296: deleted or unpublished content must leave feed caches within a set time. So a feed cache needs either a short TTL or an "unpublished" event that removes the post id from cached lists. Media degrades gracefully: show the 320 px thumb if the preview fails.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md', 'tripfolio/docs/adr/0012-media-limits-and-pipeline.md'] }
    ],
    say: 'KanzPay writes each notification durably before sending, so nothing is lost, but delivery retries only on the next trigger; I would add a small poller on next_attempt_at, which is the same "async and durable, alert on lag" story a feed\'s fan-out workers need.'
  }
]);

U('sd-chat', [
  { // Scope and the connection layer
    items: [
      { p: 'food', k: 'used', h: 'Socket.IO gateway with namespaces and rooms',
        x: 'The Food API runs Socket.IO on the same HTTP server, with three namespaces: <code>/buyer</code>, <code>/seller</code>, <code>/delivery</code>. Each connection is checked with a JWT, then joins rooms like <code>order:{orderId}</code>, <code>buyer:{userId}</code>, <code>driver:{userId}</code>. On reconnect it rejoins its active orders and gets <code>order:state_sync</code>. Heartbeats: <code>pingInterval</code> 25 s, <code>pingTimeout</code> 20 s.',
        flow: ['Rider / buyer app', 'WebSocket /delivery or /buyer', 'Socket.IO rooms', 'order-chat service', 'Postgres'],
        f: ['Food_app_APIs/src/shared/services/socket.ts', 'Food_app_APIs/REALTIME_ORDERS_ARCHITECTURE.md'] },
      { p: 'food', k: 'fix', h: 'No session store across processes',
        x: 'Rooms live in the memory of one process; there is no <code>@socket.io/redis-adapter</code>. With one container that works. With two, a message emitted on process A never reaches a rider connected to process B. The chat-design answer is a session store or pub/sub between gateways: the Redis adapter plus sticky sessions (long-polling needs them).',
        f: ['Food_app_APIs/src/shared/services/socket.ts'] },
      { p: 'kanzpay', k: 'used', h: 'KanzPay chose polling plus push instead',
        x: 'KanzPay has no WebSockets. After the PSP page returns, the buyer app polls the payment session (<code>fetch-payment-session.ts</code>), and FCM push tells the seller it was paid. For one status change per payment that is simpler than keeping millions of sockets open.',
        f: ['kanzPay_Buyer/lib/payments/fetch-payment-session.ts', 'kanzPay_Backend/src/services/push/fcm-sender.ts'] }
    ],
    say: 'Our Food app has a real chat between rider and buyer on Socket.IO: JWT-checked namespaces, rooms per order and per user, 25-second heartbeats and state sync on reconnect. Its scaling gap is that rooms live in one process, so a second instance would need the Redis adapter.'
  },
  { // Sending a message and the ticks
    items: [
      { p: 'food', k: 'used', h: 'Store first, then push; ticks as timestamps',
        x: '<code>orderChatService.send</code> checks the sender is the assigned rider or the buyer, inserts into <code>order_messages</code>, and only then emits <code>chat:message</code> and sends a push. "Delivered" is <code>delivered_at</code>, set when the other app acknowledges, not when FCM accepted it. "Read" sets <code>read_at</code> (and delivered if missing). Both updates use <code>WHERE … IS NULL</code>, so a double acknowledgement changes nothing.',
        flow: ['Rider sends', 'INSERT order_messages', 'emit chat:message + push', 'Buyer app acks: delivered_at', 'Opens thread: read_at'],
        f: ['Food_app_APIs/src/modules/orders/services/order-chat.service.ts', 'Food_app_APIs/src/database/schema.ts'] },
      { p: 'food', k: 'fix', h: 'No client message id, so a retry duplicates',
        x: 'If a rider\'s network drops after the server saved the message but before the reply arrived, the app retries and a second row is inserted. Fix: the app creates a <code>client_message_id</code>, and a unique index on <code>(order_id, client_message_id)</code> turns the retry into a replay of the first answer.',
        f: ['Food_app_APIs/src/modules/orders/services/order-chat.service.ts'],
        code: 'insert into order_messages (order_id, client_message_id, ...)\nvalues ($1, $2, ...)\non conflict (order_id, client_message_id) do nothing\nreturning *;' },
      { p: 'food', k: 'used', h: 'Offline recipients get a push with a preview',
        x: 'Because a rider is often outside the order room, the message also goes to their personal room and as a push with the first 120 characters (<code>PREVIEW_CHARS</code>). When the app opens, <code>history</code> loads the newest messages from the database. The socket is a fast path, never the only one.',
        f: ['Food_app_APIs/src/modules/orders/services/order-chat-notifications.service.ts'] }
    ],
    say: 'In the Food app the rider-buyer chat stores every message before pushing it, and the ticks are delivered_at and read_at set only when the other app acknowledges, idempotently. The one thing I would add is a client message id with a unique index so a retry on a flaky network cannot create a duplicate.'
  },
  { // Groups, ordering and media
    items: [
      { p: 'food', k: 'fix', h: 'Order by created_at, not a sequence number',
        x: 'Messages are ordered by <code>created_at</code> with an index on <code>(order_id, created_at)</code>. Two messages in the same millisecond, or clock differences between servers, can swap order, and "give me everything after X" is fuzzy. A per-order sequence number (or a sortable id) gives one clear order and an easy sync cursor.',
        f: ['Food_app_APIs/src/database/schema.ts', 'Food_app_APIs/src/modules/orders/services/order-chat.service.ts'] },
      { p: 'food', k: 'used', h: 'An order room is a small group with fan-out',
        x: 'Order events go to <code>order:{orderId}</code> in every namespace, so buyer, seller and rider all see <code>order:status_changed</code>. Chat messages go to both the order room and each person\'s own room, so their other devices agree. A tiny group, fanned out synchronously.',
        f: ['Food_app_APIs/src/shared/services/socket.ts'] },
      { p: 'food', k: 'fix', h: 'Room joins must check membership',
        x: 'Chat access is strict (only the assigned rider and the buyer). But the seller <code>order:track</code> joins any <code>order:{orderId}</code> room without checking ownership, and a rider\'s <code>location:update</code> is relayed for any order id it names. Both should check the order row first, the same way <code>assertParticipant</code> does for chat.',
        f: ['Food_app_APIs/src/shared/services/socket.ts', 'Food_app_APIs/src/modules/orders/services/order-chat.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Trip group updates, not open messaging',
        x: 'TripFolio\'s BRD keeps "full public messaging" out of scope. A trip group\'s live updates (expense added, itinerary changed) are the closer fit: one sequence per trip, media sent as an R2 key, not bytes.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md', 'tripfolio/docs/adr/0012-media-limits-and-pipeline.md'] }
    ],
    say: 'Food chat orders messages by created_at, which works for two people but I would switch to a per-order sequence number for a clean sync cursor; and while chat access is checked strictly, two socket room joins still need the same ownership check.'
  },
  { // Presence
    items: [
      { p: 'food', k: 'used', h: 'Typing goes only to people looking at the thread',
        x: '<code>emitChatTyping</code> sends <code>chat:typing</code> to the order room only, not to personal rooms: "worth nothing to someone who is not" looking, and it would wake every screen. And <code>from</code> is set by the namespace, not the payload, so a buyer cannot fake "rider is typing". Same rule as presence: tell only interested viewers.',
        f: ['Food_app_APIs/src/shared/services/socket.ts'] },
      { p: 'food', k: 'could', h: 'Rider "online" as a Redis key with a TTL',
        x: 'Rider duty is changed by a schedule sweep (<code>runDutySweep</code>), and <code>device_sessions.last_seen_at</code> is written at login, not on activity. Real presence would be <code>SET presence:driver:42 1 EX 60</code> refreshed on each socket ping; when it expires the rider is offline and the expiry time is "last seen". Dispatch could then skip riders whose app died.',
        f: ['Food_app_APIs/src/shared/services/cron-service.ts', 'Food_app_APIs/src/modules/auth/services/device-session.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Presence is deliberately limited',
        x: 'BRD §5.3 rules out continuous location tracking of members by default, and SOS sharing is time-boxed. So "who is online in my trip" would be coarse and opt-in, not a live map.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md'] }
    ],
    say: 'Food already follows the presence rule for typing: it goes only to the order room, and the sender is taken from the connection, not the payload. For rider availability I would add a heartbeat-refreshed Redis key with a 60-second TTL so expiry means offline and gives last seen.'
  }
]);

U('sd-video', [
  { // From upload to "ready to watch"
    items: [
      { p: 'tripfolio', k: 'could', h: 'TripFolio\'s media pipeline is this design, smaller',
        x: 'ADR-0012 plans it step by step: the phone compresses and hashes the file, asks the API for a presigned R2 PUT (multipart above 10 MB), uploads straight to R2, then calls <code>/complete</code>. A pg-boss worker checks size and magic bytes, reads EXIF into <code>media_metadata</code>, makes a 320 px thumb and a 1080 px preview with GPS stripped, takes a video poster frame with ffmpeg, and sets <code>status=ready</code>. Not built yet.',
        flow: ['Expo app: compress + hash', 'API: presigned PUT', 'R2 (private)', 'Worker: verify, thumbs, poster', 'status = ready'],
        f: ['tripfolio/docs/adr/0012-media-limits-and-pipeline.md', 'tripfolio/.claude/rules/media.md'] },
      { p: 'food', k: 'used', h: 'A real processing pipeline: menu PDF to items',
        x: 'Food\'s menu scan is a small pipeline: validate the uploads and the daily quota, turn PDF pages into images (<code>pdf-to-images.ts</code>, pdfjs), send them to the OpenAI vision model, normalise the result into a draft. Both scan routes share <code>menu-scan.service.ts</code> so they cannot drift.',
        f: ['Food_app_APIs/src/modules/menu/services/menu-scan.service.ts', 'Food_app_APIs/src/shared/services/pdf-to-images.ts'] },
      { p: 'food', k: 'fix', h: 'But it runs inside the request, on the API process',
        x: 'PDF rendering and the vision call happen during the HTTP request on the one process that also serves sockets and crons. A big PDF slows everyone. The video-pipeline lesson applies: accept the upload, return a job id, process in a worker with retries per page, report progress.',
        f: ['Food_app_APIs/src/shared/services/pdf-to-images.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'KYC files pass through the API\'s memory',
        x: 'KanzPay uploads go through the API: multer <code>memoryStorage</code> (15 MB) or base64 inside JSON (25 MB body limit), then to Supabase Storage. Every byte sits in Node\'s heap first. Presigned direct uploads (as TripFolio plans) keep big files off the API.',
        f: ['kanzPay_Backend/src/modules/uploads/upload.router.ts', 'kanzPay_Backend/src/services/supabase/storage.service.ts'] }
    ],
    say: 'TripFolio\'s planned media flow is the video pipeline in miniature: presigned upload straight to R2, then a worker that validates, makes derivatives and marks the asset ready. At work, Food\'s menu scan is a real PDF-to-vision pipeline, and the lesson I took is to move it off the request path into a job.'
  },
  { // Adaptive bitrate streaming
    items: [
      { p: 'tripfolio', k: 'could', h: 'Decided: no transcoding, so one rendition',
        x: 'ADR-0012 says transcoding is the real cost driver, so videos are compressed on the phone (H.264, at most 60 s, 1080p, 100 MB) and stored as one file. No HLS ladder, so a slow connection buffers instead of dropping quality. That is fine for 60-second trip clips; if long videos come, add HLS renditions in the worker.',
        f: ['tripfolio/docs/adr/0012-media-limits-and-pipeline.md'] },
      { p: 'tripfolio', k: 'could', h: 'Images get a mini ladder already',
        x: 'The thumb (320 px) and preview (1080 px) are the image version of adaptive bitrate: a feed loads the small one, the viewer loads the big one. The app can pick by screen and network.',
        f: ['tripfolio/.claude/rules/media.md'] },
      { p: 'kanzpay', k: 'could', h: 'No video in KanzPay, but the same idea for PDFs',
        x: 'KanzPay has no video. The closest "send in pieces" case is the seller statement PDF, built fully in memory with pdfkit and sent at once. Piping it to the response (<code>doc.pipe(res)</code>) streams it in chunks like segments.',
        f: ['kanzPay_Backend/src/modules/payments/statement-pdf.service.ts'] }
    ],
    say: 'For TripFolio I deliberately skipped adaptive streaming: ADR-0012 limits clips to 60 seconds at 1080p and compresses on the device, so a single rendition is enough, and I would add an HLS ladder in the worker only if longer videos appear.'
  },
  { // Short-video feeds
    items: [
      { p: 'tripfolio', k: 'could', h: 'Discovery feed with trip videos',
        x: 'FR-287 lets feed items be photos, videos and stories, and FR-288 allows relevance ranking. A TikTok-style trip feed would generate candidates (destinations you follow, trending public trips), rank them, filter what you already saw, and the app prefetches the poster frame and first seconds of the next 2 clips.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md'] },
      { p: 'tripfolio', k: 'could', h: 'Watch events, with privacy rules',
        x: 'Watch time and skips would stream back as events to improve ranking. FR-288 also says ranking must never override access rules, so the permission check runs after ranking, on every item.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md', 'tripfolio/.claude/rules/security-privacy.md'] },
      { p: 'buyer', k: 'could', h: 'Prefetching with the buyer app\'s data layer',
        x: 'The KanzPay buyer app already uses TanStack Query with a 1-minute <code>staleTime</code> and central query keys, but no screen calls <code>prefetchQuery</code> yet. Prefetching the next likely screen (for example the payment request details from a QR scan list) is the same trick a video feed uses for the next clip.',
        f: ['kanzPay_Buyer/lib/api/query-client.ts'] }
    ],
    say: 'TripFolio\'s BRD allows video in a ranked discovery feed; I would design it as candidate generation, ranking, then a privacy filter on every item, with the app prefetching the poster and first seconds of the next two clips.'
  },
  { // Numbers and failure points
    items: [
      { p: 'tripfolio', k: 'could', h: 'The storage maths from plan_limits',
        x: 'With the ADR-0012 caps: 5 GB per account. 10,000 active users using 20% each = 10 TB in R2. R2 has no egress fee, which is why it was chosen: bandwidth, the biggest video cost, is mostly free behind Cloudflare cache. 30 videos per trip at up to 100 MB caps one trip near 3 GB.',
        f: ['tripfolio/docs/adr/0012-media-limits-and-pipeline.md', 'tripfolio/docs/adr/0004-hosting.md'] },
      { p: 'tripfolio', k: 'could', h: 'Failure points planned for',
        x: 'Upload drops: a persistent resumable queue on the phone. Worker dies mid-job: pg-boss retries the job, which must be idempotent. Abandoned uploads: a sweep after 24 h; incomplete multipart uploads aborted after 1 day by an R2 lifecycle rule. Bad file: rejected by magic-byte check, never trusted from client MIME.',
        f: ['tripfolio/docs/adr/0012-media-limits-and-pipeline.md', 'tripfolio/docs/setup/EXTERNAL_CONFIG.md'] },
      { p: 'safegold', k: 'used', h: 'Fail early on a bad upload',
        x: 'SafeGold checks Emirates ID image quality before sending it to OCR and to SafeGold (<code>emirates-id-extract-quality.ts</code>). Same principle as validating a video early: tell the user now, not after expensive processing.',
        f: ['safegold/apps/safegold-service/src/modules/identity/kyc/emirates-id-extract-quality.ts'] }
    ],
    say: 'For TripFolio I sized media from the plan limits, about 10 TB for 10,000 active users, and picked R2 because egress is the cost that kills media apps; the failure plan is resumable uploads, idempotent worker retries and lifecycle sweeps.'
  }
]);

U('sd-dating', [
  { // Scope and services
    items: [
      { p: 'kanzpay', k: 'used', h: 'Same service map, different domain',
        x: 'A dating app\'s service list maps onto what KanzPay already runs: <b>gateway</b> = kanzPay_Backend (JWT, device session, rate limits, routing), <b>auth</b> = oxy-auth, <b>payments</b> = safegold-service, <b>notification</b> = KanzPay\'s push inbox plus FCM. Events between them are HMAC-signed outbox webhooks, the same role SwipeRecorded or MatchCreated would play.',
        flow: ['Mobile app', 'Gateway: kanzPay_Backend', 'oxy-auth', 'safegold-service', 'Push / FCM'],
        f: ['kanzPay_Backend/src/app.ts', 'kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Gateway trust is a shared secret, not a service identity',
        x: 'In the walkthrough, internal services trust a user id forwarded by the gateway, with service-to-service auth. KanzPay instead mints a 15-minute user JWT with the shared <code>JWT_SECRET</code> to call safegold "as" a seller. Any holder of that secret can act as any user. Better: a separate service credential with an audience claim (or mTLS), and the user id as a claim inside it.',
        f: ['kanzPay_Backend/src/modules/payments/payments-proxy-options.ts', 'safegold/apps/safegold-service/src/middlewares/userAuthMiddleware.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Dating is out of scope; groups are the closest',
        x: 'TripFolio\'s BRD explicitly excludes "full public messaging or dating". The nearest feature is event and group discovery (FR-201 to FR-207): find groups by destination and dates, then join. In a modular monolith these would be modules, not services.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md', 'tripfolio/docs/adr/0003-fastify-drizzle-postgres.md'] }
    ],
    say: 'The dating-app service split maps onto KanzPay: a gateway BFF, an auth service, a payment service and push notifications, linked by signed events. The part I would do better than we do today is internal trust: a service identity with an audience instead of minting user tokens with a shared secret.'
  },
  { // Photos: files vs database blobs
    items: [
      { p: 'kanzpay', k: 'used', h: 'KYC images in private storage, paths in the database',
        x: 'Emirates ID, passport and selfie images go to a private Supabase Storage bucket (<code>SUPABASE_STORAGE_BUCKET</code>); the database keeps only the path. The seller app gets paths, not URLs, and must call an authenticated endpoint to see a document; elsewhere short-lived signed URLs are issued. Files in object storage, metadata in Postgres: exactly the lesson.',
        f: ['kanzPay_Backend/src/services/supabase/storage.service.ts', 'kanzPay_Backend/docs/seller-kyc-secure-document-view.md'] },
      { p: 'kanzpay', k: 'fix', h: 'Base64 images inside JSON bodies',
        x: 'Some KYC uploads arrive as base64 inside JSON, which is why <code>express.json</code> allows 25 MB and keeps a raw copy for HMAC. Base64 is about 33% bigger and is parsed on the event loop. Presigned direct uploads, with a background resize, are the better path.',
        f: ['kanzPay_Backend/src/app.ts', 'kanzPay_Backend/src/services/supabase/storage.service.ts'] },
      { p: 'food', k: 'used', h: 'Restaurant logos resized with sharp, stored as files',
        x: 'Food processes logos with <code>sharp</code> and uploads them to Supabase Storage through <code>object-storage.service.ts</code>; tables store the URL. Resizing still runs in the API process, which a worker would take over at scale.',
        f: ['Food_app_APIs/src/modules/logos/services/logos.service.ts', 'Food_app_APIs/src/shared/services/object-storage.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Presigned R2 uploads, moderation before public',
        x: 'TripFolio plans the full version: presigned R2 PUT, worker-made derivatives with GPS stripped, private by default, and published copies in a separate public bucket behind Cloudflare. A photo only becomes public when its owner publishes it.',
        f: ['tripfolio/docs/adr/0012-media-limits-and-pipeline.md', 'tripfolio/.claude/rules/media.md'] }
    ],
    say: 'In KanzPay KYC images live in a private storage bucket and the database holds only paths, with documents served through an authenticated endpoint or short-lived signed URLs; what I would change is uploading them as base64 JSON through the API instead of presigned direct uploads.'
  },
  { // Recommendations near you
    items: [
      { p: 'food', k: 'used', h: 'Search bounded around the buyer',
        x: 'Food search answers "what can I order near me": results are limited to an admin-editable radius (<code>search.radius_km</code>, default 25 km) using <code>haversineSQL</code>, because "a buyer in Dubai was offered restaurants in Delhi". Inside a mall, the mall is the scope instead. That is the location filter step of recommendations.',
        f: ['Food_app_APIs/src/modules/search/services/search.service.ts', 'Food_app_APIs/src/shared/utils/geo.ts'] },
      { p: 'food', k: 'could', h: 'Precompute a per-buyer suggestion list',
        x: 'Home could show "picked for you" from a Redis list per active buyer, refilled in the background: nearby outlets that are open, minus ones the buyer rated badly, ranked by past orders and rating. The app reads 20 ids in one call instead of running the geo query on every open.',
        f: ['Food_app_APIs/src/modules/home/home.repository.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Group and trip discovery by destination',
        x: 'FR-204 and FR-291 ask to discover groups and creators by destination, dates and interests. Filter by place (PostGIS, planned) and dates, remove groups already joined or blocked users (FR-284), rank by recency and member count.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md'] }
    ],
    say: 'Food search already does the first step of "recommendations near you": an admin-tunable radius around the buyer, or the mall as scope. I would add a precomputed per-buyer suggestion list in Redis so the home screen never waits on a geo query.'
  },
  { // Swipes and matches
    items: [
      { p: 'food', k: 'used', h: 'One atomic upsert that returns the answer',
        x: 'The per-user offer cap in Food is the swipe trick: <code>INSERT … ON CONFLICT (offer_id, buyer_id) DO UPDATE SET total_count = total_count + 1 WHERE total_count &lt; cap RETURNING</code>. One statement both writes and tells you the result; no row back means "capped". Two parallel checkouts cannot both slip through, just as two right swipes cannot both miss the match.',
        f: ['Food_app_APIs/src/modules/offers/offers.usage.repository.ts'],
        code: 'insert into offer_usages (offer_id, buyer_id, total_count)\nvalues ($1, $2, 1)\non conflict (offer_id, buyer_id) do update\n  set total_count = offer_usages.total_count + 1\n  where offer_usages.total_count < $3\nreturning total_count;' },
      { p: 'food', k: 'used', h: 'First accept wins: compare-and-set',
        x: 'When a rider accepts an order, <code>assignDriver</code> runs <code>UPDATE orders SET driver_id = … WHERE id = … AND (driver_status = \'UNASSIGNED\' OR driver_status IS NULL) RETURNING id</code>. Exactly one rider gets a row back; the rest get <code>order:already_taken</code>. Same atomic "check and write in one step".',
        f: ['Food_app_APIs/src/modules/orders/orders.repository.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Exactly-once side effect from a unique key',
        x: 'KanzPay\'s commission accrual inserts with <code>ON CONFLICT (origin_payment_request_id) DO NOTHING RETURNING id</code>. If a redelivered webhook arrives, nothing is returned and the code takes the duplicate path. That is "MatchCreated exactly once": let the database\'s uniqueness decide.',
        f: ['kanzPay_Backend/src/modules/seller/commission-accrual.service.ts', 'kanzPay_Backend/src/db/app/seller-commission-ledgers.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Mutual follow or follow approval',
        x: 'If TripFolio adds private accounts with follow approval (FR-283), "both sides agree" is the match pattern: one row per ordered pair <code>(min(a,b), max(a,b))</code> with two flags, updated by one upsert that returns both.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md'] }
    ],
    say: 'I have used the swipe-match pattern for real: Food\'s offer cap is one conditional upsert that writes and returns the count, and rider assignment is a compare-and-set UPDATE where exactly one rider gets a row back, so two people acting in the same millisecond can never both win or both lose.'
  }
]);

UL('splitbrain', {
  items: [
    { p: 'kanzpay', k: 'used', h: 'Cron leases with a fencing id stop two leaders',
      x: 'Several KanzPay instances may tick every minute. Each claims a job with <code>SELECT … FOR UPDATE SKIP LOCKED</code> on <code>platform_cron_schedules</code> and writes a new <code>lease_id</code>. When it finishes, it clears the lease only <code>WHERE lease_id = mine</code>. A stale run that wakes up late cannot overwrite the newer run: that is a fencing token, the cure for split brain.',
      flow: ['Instance A tick', 'Instance B tick', 'Postgres row lock', 'one wins: lease_id', 'finish only if lease_id matches'],
      f: ['kanzPay_Backend/src/modules/cron/cron-schedule.service.ts', 'kanzPay_Backend/src/modules/cron/cron-lease.ts'] },
    { p: 'kanzpay', k: 'fix', h: 'But the job itself is not fenced',
      x: 'Leases last 20 minutes with no heartbeat. A payout run that takes longer is reclaimed and a second copy starts while the first is still sending money. Fix: renew the lease every minute, and have handlers check their <code>lease_id</code> before each payout.',
      f: ['kanzPay_Backend/src/modules/cron/cron-lease.ts', 'kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
    { p: 'safegold', k: 'used', h: 'One statement decides the breaker flip',
      x: 'Two SafeGold processes can see failures at the same time. The breaker flips with a single <code>WITH prev AS (SELECT … FOR UPDATE) UPDATE … RETURNING</code>, so exactly one statement sees "closed to open". Postgres is the single source of truth, the majority in this lab.',
      f: ['safegold/apps/safegold-service/src/services/psp-health.service.ts'] },
    { p: 'tripfolio', k: 'used', h: 'Advisory locks keep one decision per phone',
      x: 'TripFolio\'s <code>reserveSend</code> takes <code>pg_advisory_xact_lock</code> on the phone, then the IP, inside one transaction, so two API instances cannot both decide "send an OTP". The lock lives in the one Neon primary.',
      f: ['tripfolio/apps/api/src/auth/otp-guard.ts'] }
  ],
  say: 'We avoid split brain by letting one Postgres arbitrate: KanzPay\'s cron dispatcher claims jobs with SKIP LOCKED and fences completion with a lease id, and SafeGold\'s breaker flips in one atomic statement. The gap I would close is a lease heartbeat so a long payout run is never started twice.'
});

UL('twopc', {
  items: [
    { p: 'safegold', k: 'used', h: 'SafeGold buy looks like prepare and commit',
      x: '<code>buy-gold-verify</code> is like "prepare": SafeGold locks a price and returns a <code>tx_id</code> valid for about 10 minutes. <code>buyConfirm</code> is "commit". The difference from 2PC: the lock expires on its own, so SafeGold never waits forever for us. If we time out on confirm, we are in the "in doubt" state, and we ask the status API instead of guessing.',
      flow: ['verify: lock price (prepare)', 'buyer pays', 'confirm (commit)', 'timeout? status check', 'success / refund / pending'],
      f: ['safegold/apps/safegold-service/src/services/gold-buy.service.ts', 'safegold/apps/safegold-service/src/services/safegold-confirm-status.ts'] },
    { p: 'kanzpay', k: 'used', h: 'No 2PC across our two databases',
      x: 'KanzPay has an app DB and an identity DB (<code>DATABASE_URL</code>, <code>USERS_DATABASE_URL</code>) and calls safegold over HTTP. There is no distributed transaction. Consistency comes from idempotent writes, retries from SafeGold\'s outbox, and a recon cron.',
      f: ['kanzPay_Backend/src/db/client.ts', 'kanzPay_Backend/src/modules/webhook/payment-success-recon.service.ts'] },
    { p: 'kanzpay', k: 'used', h: 'Never hold locks across a network call',
      x: 'Overdue commission recovery does "Phase 1: atomic DB writes under row locks, no HTTP", commits, then "Phase 2: HTTP reissue", which is safe to retry. That avoids the 2PC failure the lab shows: participants stuck holding locks while waiting for someone far away.',
      f: ['kanzPay_Backend/src/modules/seller/seller-commission-recovery.service.ts'] }
  ],
  say: 'SafeGold\'s buy is the closest thing to 2PC I work with: verify locks a price like prepare, confirm commits, but the lock expires on its own so nobody blocks forever, and a confirm timeout is treated as in doubt and resolved by a status check rather than a refund.'
});

UL('spof', {
  items: [
    { p: 'kanzpay', k: 'used', h: 'A serial chain for every card payment',
      x: 'A store payment passes buyer app, KanzPay API, safegold-service, the PSP, and back by webhook. All must be up. If each were 99.9% available, the chain is about 99.6%: roughly 3 hours down a month. Today several boxes are single instances on one host each, so the real number is lower.',
      flow: ['Buyer app', 'KanzPay (1 EC2)', 'safegold (1 host)', 'PSP: MBME or N-Genius'],
      f: ['kanzPay_Backend/docker-compose.prod.yml', 'safegold/ecosystem.config.cjs'] },
    { p: 'safegold', k: 'used', h: 'Parallel PSPs raise availability',
      x: 'Two card PSPs where either one is enough: if each is 99% up and failures are independent, both are down only 0.01% of the time. That is why the failover router exists, and why it checks seller eligibility, because N-Genius only works for sellers with a Lean payout destination.',
      f: ['safegold/apps/safegold-service/src/services/checkout-routing.service.ts'] },
    { p: 'tripfolio', k: 'could', h: 'Free plan means one sleeping instance',
      x: '<code>render.yaml</code> says it plainly: the free plan sleeps when idle. Before real users: starter plan, at least two instances, and a second SMS provider.',
      f: ['tripfolio/render.yaml'] }
  ],
  say: 'I can do the availability maths on our own stack: a card payment goes through KanzPay, safegold and a PSP in series, so every box multiplies downtime, while SafeGold\'s two card PSPs in parallel are what bring it back up.'
});

UL('fanout', {
  items: [
    { p: 'kanzpay', k: 'used', h: 'Small push fan-out on payment success',
      x: 'One <code>payment.success</code> writes one inbox row for the buyer and one for the seller, then sends FCM to each of their devices with <code>Promise.allSettled</code>, so one bad token does not fail the rest. Fan-out on write is right when the fan-out is tiny.',
      f: ['kanzPay_Backend/src/services/push/payment-completion-notification.service.ts', 'kanzPay_Backend/src/services/push/fcm-sender.ts'] },
    { p: 'food', k: 'used', h: 'Kitchen alerts pushed to a seller room',
      x: 'A paid order emits <code>order:new</code> to <code>seller:{sellerId}</code>, so every tablet in that kitchen gets it. Push works because a restaurant has a handful of devices, not millions of followers.',
      f: ['Food_app_APIs/src/shared/services/socket.ts', 'Food_app_APIs/src/modules/payments/services/PaymentCompletion.service.ts'] },
    { p: 'tripfolio', k: 'could', h: 'Feed: pull first, hybrid later',
      x: 'For TripFolio\'s planned social feed (BRD M22) I would start with pull, because access rules must be checked at read time (FR-295), and push only for normal accounts if read cost grows.',
      f: ['tripfolio/docs/brd/BRD_TripFolio.md'] }
  ],
  say: 'All our fan-outs today are small pushes, two inbox rows per payment in KanzPay or one kitchen room in Food; for TripFolio\'s feed, where a creator could have many followers and privacy is checked at read time, I would start with pull and go hybrid when needed.'
});

UL('geo', {
  items: [
    { p: 'food', k: 'fix', h: 'Nearby outlets scan every row today',
      x: 'Food\'s <code>findNearby</code> computes haversine for every outlet with no spatial index. A quadtree, geohash column or PostGIS GiST index would cut the candidates to the buyer\'s area before computing distance.',
      f: ['Food_app_APIs/src/modules/outlets/outlets.repository.ts', 'Food_app_APIs/src/shared/utils/geo.ts'] },
    { p: 'food', k: 'used', h: 'Polygons for "is the buyer in this mall?"',
      x: '<code>ST_Contains(boundary, point)</code> decides which venue a buyer is in; regions have a GiST index on <code>boundary</code>. GiST is a tree that splits space, like the lab\'s quadtree.',
      f: ['Food_app_APIs/src/modules/groups/services/geofence.service.ts', 'Food_app_APIs/migrations/0073_regions.sql'] },
    { p: 'tripfolio', k: 'could', h: 'Hazards near a trip with PostGIS',
      x: 'Planned: <code>geography(Point,4326)</code> + GiST and <code>ST_DWithin</code> for hazard reports near itinerary stops (FR-274); a Hilbert-style cell id (S2/H3) if a plain B-tree key is needed later.',
      f: ['tripfolio/.claude/rules/database.md', 'tripfolio/docs/brd/BRD_TripFolio.md'] }
  ],
  say: 'In Food the venue geofence already uses PostGIS with a GiST index, but nearby-restaurant search still computes haversine on every row; the fix is to index space first, with geohash, a quadtree-like GiST or S2 cells, and compute exact distance only on the candidates.'
});

UL('cdn', {
  items: [
    { p: 'tripfolio', k: 'could', h: 'Public trip media behind Cloudflare',
      x: 'ADR-0012: published derivatives go to a public R2 prefix behind Cloudflare cache, so a traveller in Goa loads a photo from a nearby edge, not from the bucket. Private media never goes to the CDN: short-lived signed URLs after a policy check. Unpublishing must purge or expire cached copies (FR-296).',
      flow: ['Viewer', 'Cloudflare edge', 'cache miss: R2 public bucket', 'cached for next viewer'],
      f: ['tripfolio/docs/adr/0012-media-limits-and-pipeline.md', 'tripfolio/docs/adr/0007-headless-cms.md'] },
    { p: 'kanzpay', k: 'could', h: 'K-Tag QR images could be CDN files',
      x: 'KanzPay builds a 1024 px branded QR PNG with sharp and caches it in Redis for 7 days; the POS list once shipped 604 KB of these. Stored once in object storage with a versioned key and served through a CDN, they would never touch the API again.',
      f: ['kanzPay_Backend/src/modules/seller/seller-buyer-app-qr.service.ts', 'kanzPay_Backend/docs/seller-api-latency.md'] },
    { p: 'kanzpay', k: 'used', h: 'KYC documents deliberately stay off any CDN',
      x: 'Identity documents are private: authenticated byte streaming or short-lived signed URLs, never a cacheable public URL. Knowing what must not be cached is part of the CDN answer.',
      f: ['kanzPay_Backend/docs/seller-kyc-secure-document-view.md', 'kanzPay_Backend/src/services/supabase/storage.service.ts'] }
  ],
  say: 'For TripFolio I planned a CDN only for published media, with private photos behind signed URLs; in KanzPay the K-Tag QR images are a good CDN candidate, while KYC documents must never be cached publicly.'
});
