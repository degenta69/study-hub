/* "In your projects" for: be-testing, be-observability, be-devops, be-aws, be-kafka, sd-payments, sd-ledger, sd-payouts, lab kafka. */

U('be-testing', [
  { // The kinds of tests, and the pyramid
    items: [
      { p: 'tripfolio', k: 'used', h: 'A real pyramid: domain unit tests, API integration tests',
        x: 'The bottom layer is 37 fast tests on pure functions in <code>packages/domain</code> (money, split, settle-up, OTP policy). The middle layer is 29 API tests: 20 of them hit a <b>real Postgres</b> through Fastify <code>app.inject()</code> (no network, but real routes, real SQL, real Better Auth). There is no end-to-end layer yet because the Expo app is not built. CI runs typecheck and all tests on every push.',
        flow: ['Domain unit + property tests', 'API integration (real Postgres)', 'CI on every push'],
        f: ['tripfolio/packages/domain/src/money/money.test.ts', 'tripfolio/apps/api/test/auth.phone.integration.test.ts', 'tripfolio/.github/workflows/ci.yml'] },
      { p: 'safegold', k: 'used', h: 'Unit tests in CI, a separate integration tier',
        x: 'SafeGold service has 44 Jest test files plus 46 small <code>*.selfcheck.ts</code> scripts. A second Jest config runs integration flows (self-buy, sell payout, Lean webhook) against a Docker Postgres on port 5433 and the SafeGold sandbox: KYC → rate lock → buy → webhook → status. CI runs the unit suite before every deploy. The integration tier is run by hand, not in CI.',
        f: ['safegold/apps/safegold-service/jest.config.js', 'safegold/apps/safegold-service/jest.integration.config.js', 'safegold/apps/safegold-service/docker-compose.test.yml', 'safegold/.github/workflows/main.yml'] },
      { p: 'kanzpay', k: 'fix', h: 'Only 11 unit tests, and CI runs none of them',
        x: 'kanzPay_Backend has 11 Jest files (commission engine, accrual, recovery, billing cron) and about 90 selfcheck scripts run by hand with <code>npx tsx</code>. The deploy workflow builds and ships the image without running a single test, lint or typecheck. Better: run <code>npm test</code> and the selfchecks as a CI step that must pass before the Docker build.',
        f: ['kanzPay_Backend/jest.config.js', 'kanzPay_Backend/.github/workflows/development.yml', 'kanzPay_Backend/src/modules/seller/__tests__/commission-engine.service.test.ts'] },
      { p: 'kanzpay', k: 'could', h: 'Contract test for the SafeGold → KanzPay webhook',
        x: 'KanzPay trusts the shape of <code>payment.success</code> events sent by SafeGold service. A contract test would put one Zod schema for that payload in a shared place, and both repos test against it: SafeGold checks it produces it, KanzPay checks it can parse it. Then a renamed field fails CI instead of silently skipping commission accrual.',
        flow: ['SafeGold outbox', 'payment.success JSON', 'shared Zod schema', 'processOxyWebhook'],
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts'] }
    ],
    say: 'In TripFolio I kept a proper pyramid: pure money and OTP rules under fast unit and property tests, and the auth routes tested against a real Postgres in CI. At KanzPay the gap I would close first is that CI ships images without running the tests we have.'
  },
  { // Mocks, stubs and fakes
    items: [
      { p: 'auth', k: 'used', h: 'Oxy Auth swaps real adapters for in-memory fakes',
        x: 'Oxy Auth is built as ports and adapters: <code>SessionStore</code>, <code>OtpStore</code>, <code>SmsProvider</code>, <code>UserRepository</code> are interfaces. Production wires Redis and Postgres adapters in <code>container.ts</code>; tests wire memory adapters in a test app helper. So the 19 Vitest files test real login logic with no Redis, no Postgres and no SMS bill.',
        f: ['oxy-auth/src/container.ts', 'oxy-auth/tests/helpers/test-app.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Fake SMS sender, stubbed fetch, injected clock',
        x: '<b>Fake:</b> <code>ConsoleOtpSender</code> implements the same <code>OtpSmsSender</code> port as MSG91 and keeps sent codes in memory, so tests read the code with <code>lastCodeFor</code>. <b>Stub:</b> the MSG91 adapter takes a <code>fetchImpl</code>, so its test passes a fake fetch with fixed answers. <b>Clock:</b> <code>decideOtpSend</code> takes <code>now</code> as an argument, so cooldown tests need no fake timers.',
        f: ['tripfolio/apps/api/src/auth/sms/console.ts', 'tripfolio/apps/api/test/msg91.test.ts', 'tripfolio/packages/domain/src/auth/otp-policy.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Mocking the DB client hides SQL bugs',
        x: 'KanzPay tests call <code>jest.mock("../../../db/client.js")</code>. The accrual test "is idempotent" makes the mocked insert return no rows to pretend <code>ON CONFLICT DO NOTHING</code> fired. That proves the code handles an empty result, but not that the unique index on <code>origin_payment_request_id</code> exists. Keep the mocks for third parties (SafeGold service, Lean) and move DB behaviour to integration tests.',
        f: ['kanzPay_Backend/src/modules/seller/__tests__/commission-accrual.service.test.ts', 'kanzPay_Backend/src/modules/seller/commission-accrual.service.ts'] },
      { p: 'safegold', k: 'used', h: 'Mocks only at the SafeGold SDK boundary',
        x: 'SafeGold service mocks the vendor SDK (<code>sdk.mock.ts</code>) in unit tests: SafeGold UAE is a third party you cannot run locally, which is exactly where a mock belongs. The PSP error wrapper also exposes an observer hook (<code>observePspCalls</code>) so health tracking can be tested without a database.',
        f: ['safegold/apps/safegold-service/src/__tests__/mocks/sdk.mock.ts', 'safegold/apps/safegold-service/src/payment-gateways/psp-errors.ts'] }
    ],
    say: 'I put dependencies behind interfaces so tests pass fakes: in Oxy Auth memory adapters for Redis and Postgres, in TripFolio a fake SMS sender and an injected clock. I mock only third parties like the SafeGold SDK, and I have seen how mocking our own DB client in KanzPay tests hid whether the unique index really exists.'
  },
  { // Testing with a real database
    items: [
      { p: 'tripfolio', k: 'used', h: 'Disposable PostGIS container, schema reset per suite',
        x: '<code>scripts/test-db.sh</code> starts a throwaway <code>postgis/postgis</code> container and prints <code>TEST_DATABASE_URL</code>; CI uses the same image as a service container. The test helper drops the schema and runs the real migrations. Rollback-per-test would not work here because Better Auth opens its own transactions, so suites reset the schema and run one file at a time (<code>fileParallelism: false</code>). Tests seed attacker history with <code>generate_series</code>.',
        f: ['tripfolio/scripts/test-db.sh', 'tripfolio/apps/api/test/helpers.ts', 'tripfolio/apps/api/vitest.config.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Race test for the OTP advisory lock',
        x: '<code>reserveSend</code> uses <code>pg_advisory_xact_lock</code> so two parallel "send OTP" calls cannot both pass the cooldown. That is argued, not tested. A race test fires two sends at once and asserts exactly one <code>send</code> row.',
        code: 'const [a, b] = await Promise.all([\n  guard.reserveSend(phone, ip),\n  guard.reserveSend(phone, ip)\n]);\nexpect([a.allowed, b.allowed].filter(Boolean)).toHaveLength(1);',
        f: ['tripfolio/apps/api/src/auth/otp-guard.ts'] },
      { p: 'kanzpay', k: 'could', h: 'Testcontainers for the payout claim race',
        x: 'The riskiest KanzPay code, <code>settleCommissionLedgerPayout</code>, depends on a conditional UPDATE claim and a unique <code>payouts.idempotency_key</code>. Only a real Postgres can prove that two concurrent calls (cron + admin) create one payout row. Same for <code>FOR UPDATE SKIP LOCKED</code> in the cron dispatcher.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts', 'kanzPay_Backend/src/modules/cron/cron-schedule.service.ts'] },
      { p: 'food', k: 'used', h: 'Integration tests on a shared DB, pools closed properly',
        x: 'The Food API runs suites like <code>offers.integration.test.ts</code> against a real database. A custom Jest environment closes the pg pools in <code>teardown()</code>, after every suite hook, because <code>afterAll</code> in a setup file ran too early and <code>--forceExit</code> could cut cleanup mid-delete.',
        f: ['Food_app_APIs/server/__tests__/helpers/pgTestEnvironment.js', 'Food_app_APIs/server/__tests__/offers.integration.test.ts'] }
    ],
    say: 'In TripFolio the auth tests run on a real Postgres container in CI with real migrations, because constraints and advisory locks only exist in the database. Next I would add a Promise.all race test for the OTP lock, and at KanzPay the same style of test for the payout claim.'
  },
  { // Property-based tests for money and rules
    items: [
      { p: 'tripfolio', k: 'used', h: 'fast-check proves splits always add up',
        x: 'The <code>allocate</code> property test throws random totals up to ±10<sup>12</sup> paise, 1 to 20 weights and five currencies at the largest-remainder split. It checks: parts sum exactly to the total, each part is within one unit of the exact share, zero weight gets zero, and the result is deterministic. Settle-up and OTP policy have properties too.',
        code: 'fc.assert(fc.property(arb, ({ total, weights, currency }) => {\n  const parts = allocate(total, weights);\n  return parts.reduce((s, p) => s + p, 0n) === total;\n}));',
        f: ['tripfolio/packages/domain/src/money/money.test.ts', 'tripfolio/packages/domain/src/money/settle.test.ts', 'tripfolio/packages/domain/src/auth/otp-policy.test.ts'] },
      { p: 'tripfolio', k: 'fix', h: 'Settle-up property checks less than the rule claims',
        x: 'The money rule says settle-up should minimise transfers, but the property only checks "at most n−1 transfers". Greedy is not minimal: balances +8, +6, +4, −11, −4, −3 give 5 transfers where 4 is possible. Either add an exact search for small groups and a property "never worse than brute force for n ≤ 8", or change the rule to what the code guarantees.',
        f: ['tripfolio/packages/domain/src/money/settle.ts', 'tripfolio/.claude/rules/money-ledger.md'] },
      { p: 'kanzpay', k: 'could', h: 'Property tests would catch the float commission bug',
        x: 'The commission engine does <code>Number(((amount * mdr) / 100).toFixed(2))</code> on floats, and <code>(1.005).toFixed(2)</code> is <code>"1.00"</code>. A property like "commission + seller net = gross, to the fil, for any amount" over random amounts would find failing inputs quickly and shrink them to a tiny example. A second property: replaying the same <code>payment.success</code> twice leaves the custody SUM unchanged.',
        f: ['kanzPay_Backend/src/modules/seller/commission-engine.service.ts', 'kanzPay_Backend/src/modules/seller/seller-custody.service.ts'] },
      { p: 'safegold', k: 'could', h: 'Property-test the gold rounding rules',
        x: 'SafeGold rounding helpers floor grams to 4 decimals, round buy AED up and sell AED down using a string-exponent trick. Properties: <code>roundBuyAedUp(x) &gt;= x</code> and less than x + 0.01. A generator of tiny numbers would expose that a value JS prints as <code>1e-7</code> turns into NaN.',
        f: ['safegold/packages/safegold-sdk/src/utils/rounding.ts'] }
    ],
    say: 'In TripFolio I property-test money with fast-check, for example that a largest-remainder split always sums exactly to the total for any amount and weights. The same approach would have caught the float rounding issue in KanzPay commission maths, which is why I would move it to integer fils with property tests.'
  },
  { // What to test first when time is short
    items: [
      { p: 'kanzpay', k: 'fix', h: 'The riskiest code has no tests yet',
        x: 'KanzPay tests cover commission maths well, but the money-moving and security paths have none: custody payouts (<code>settleCommissionLedgerPayout</code>, where a timeout can lead to a double payout), webhook routing in <code>processOxyWebhook</code>, and the auth middleware. By blast radius, those come first: a payout race test, a webhook redelivery test, and "seller A cannot read seller B".',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts', 'kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'A regression test for the double-skim bug',
        x: 'Overdue commission recovery once risked skimming twice when the SafeGold reissue failed. The fix moved balance writes into one transaction before the HTTP call, and a test now proves "does not double-skim when payment-service reissue fails on the first card payment".',
        f: ['kanzPay_Backend/src/modules/seller/__tests__/seller-commission-recovery.test.ts', 'kanzPay_Backend/src/modules/seller/seller-commission-recovery.service.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Every security review finding got a regression test',
        x: 'A security-reviewer agent found six real issues (victim lockout, cookie leak to the custom app scheme, plaintext OTPs, reachable password endpoints...). Each was fixed test-first, for example "never stores OTP codes in plain text" and "locks only the requester that made repeated wrong guesses, not the phone\'s owner". The project rule is: write the failing test first for domain logic and bug fixes.',
        f: ['tripfolio/apps/api/test/auth.phone.integration.test.ts', 'tripfolio/docs/HANDOFF.md'] },
      { p: 'food', k: 'used', h: 'Authorisation tests: 404 for another seller\'s offer',
        x: 'The Food offers suite has a "cross-seller isolation" block: another seller\'s offer is hidden behind a 404 (not 403, so it does not even leak that it exists), and targeting an outlet or menu item you do not own is rejected.',
        f: ['Food_app_APIs/server/__tests__/offers.integration.test.ts'] }
    ],
    say: 'I prioritise by blast radius: money, auth and state transitions first, plus a regression test for every bug I fix, like the double-skim test in KanzPay recovery or the security fixes in TripFolio. If I had one week at KanzPay I would spend it on payout and webhook tests, not on coverage numbers.'
  }
]);

U('be-observability', [
  { // The three pillars
    items: [
      { p: 'kanzpay', k: 'fix', h: 'Logs and error reports, but no metrics or traces',
        x: 'KanzPay has <code>console.*</code> logs with prefixes like <code>[OxyWebhook]</code>, a morgan access log and Sentry for errors. Sentry runs with <code>tracesSampleRate: 0</code>, so no traces, and there are no metrics at all. So you learn something is wrong when a seller complains, not from a dashboard. The plan: RED metrics per route and per upstream, then traces.',
        f: ['kanzPay_Backend/src/instrument.ts', 'kanzPay_Backend/src/app.ts'] },
      { p: 'safegold', k: 'used', h: 'Logs plus a few metric-like signals',
        x: 'SafeGold service has pino logs and Sentry (errors only), plus things that act like metrics: an event-loop lag probe, a request-debug middleware that logs slow and client-aborted requests, and the <code>psp_health_events</code> table that records every circuit-breaker flip per gateway.',
        f: ['safegold/apps/safegold-service/src/utils/request-debug.ts', 'safegold/apps/safegold-service/src/services/psp-health.service.ts', 'safegold/apps/safegold-service/src/instrument.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Add the two missing pillars while it is small',
        x: 'TripFolio has structured logs only. Cheapest next steps: a metric counter for OTP denials by reason and SMS failures by provider (to tune the CGNAT IP caps and spot a MSG91 outage), and OpenTelemetry auto-instrumentation for Fastify and pg.',
        f: ['tripfolio/apps/api/src/app.ts'] }
    ],
    say: 'Metrics tell me something is wrong, traces tell me where, logs tell me why. At KanzPay we had logs and Sentry errors but no metrics or traces, so the first thing I would add is RED metrics per route and per upstream like SafeGold service.'
  },
  { // Structured logs and a request id
    items: [
      { p: 'food', k: 'used', h: 'JSON logs with a correlation id via AsyncLocalStorage',
        x: 'The Food API uses winston with JSON output and stores a correlation id per request in <code>AsyncLocalStorage</code>, so every log line of that request carries it without passing it through every function. Missing piece: it is not sent on to SafeGold service, so the trail stops at the service boundary.',
        f: ['Food_app_APIs/src/shared/utils/logger.ts', 'Food_app_APIs/src/app.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'No request id, and webhook payloads logged in full',
        x: 'KanzPay logs are free text with no request id, so following one payment across buyer app → KanzPay API → SafeGold service means grepping for a payment request id. <code>processOxyWebhook</code> also prints every payload with <code>JSON.stringify(payload, null, 2)</code> (names, phones, amounts). Better: pino with redaction, an <code>x-request-id</code> created at the edge and forwarded by <code>paymentServiceFetch</code>.',
        flow: ['Buyer app', 'KanzPay API (x-request-id)', 'SafeGold service', 'logs joined by id'],
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts', 'kanzPay_Backend/src/services/payment/payment-service-http.ts'] },
      { p: 'tripfolio', k: 'used', h: 'pino with redaction and a masked phone',
        x: 'TripFolio uses Fastify\'s pino logger with <code>redact</code> on cookie, authorization and set-cookie headers. Logs put the object first: <code>{ provider, phone: maskPhone(to), err }</code>, so a failed SMS shows <code>+91******3210</code>, never the code. Fastify gives each request a <code>reqId</code>, but it is not yet echoed as <code>x-request-id</code>.',
        f: ['tripfolio/apps/api/src/app.ts', 'tripfolio/apps/api/src/auth/sms/types.ts'] },
      { p: 'safegold', k: 'fix', h: 'pino mixed with console.log of sensitive bodies',
        x: 'SafeGold service has a pino logger with token redaction, but many <code>console.log</code> calls bypass it, including the full N-Genius webhook body and a saved-card object. Route everything through the logger with a redact list and remove body dumps.',
        f: ['safegold/apps/safegold-service/src/utils/logger.ts', 'safegold/apps/safegold-service/src/webhooks/payment-webhook-routes/ngenius.webhook.routes.ts'] }
    ],
    say: 'In the Food API we already had JSON logs with a correlation id in AsyncLocalStorage; in KanzPay I would add the same, forward it to SafeGold service as x-request-id, and replace raw payload dumps with redacted structured fields.'
  },
  { // Metrics that matter: RED, USE and percentiles
    items: [
      { p: 'kanzpay', k: 'could', h: 'The seller home slowness was a p95 problem',
        x: 'Seller home took 4 to 6 seconds, found with DevTools, and the Flutter app fired the same URL about 10 times in parallel. A per-route latency histogram (p50/p95/p99) and a "calls to SafeGold per request" counter would have shown it on day one. USE metrics to add: pg pool waiting count (two pools of 20), event-loop lag. Business metrics: <code>payment.success</code> webhooks per minute, payouts FAILED, recon errors.',
        f: ['kanzPay_Backend/docs/seller-api-latency.md', 'kanzPay_Backend/src/db/client.ts'] },
      { p: 'safegold', k: 'used', h: 'Reading 504s from abort timings',
        x: 'The 504 runbook teaches how to read "abort storms": client aborts at about 20 s are KanzPay giving up, at about 60 s it is nginx. That is reading the latency tail by hand. A histogram per upstream (SafeGold UAE buy/verify, each PSP) plus outbox lag as a gauge would turn that runbook into an alert.',
        f: ['safegold/apps/safegold-service/docs/ops-pinpoint-504.md', 'safegold/apps/safegold-service/src/middlewares/request-debug.middleware.ts'] },
      { p: 'food', k: 'could', h: 'Pool saturation would have explained rider sign-outs',
        x: 'Riders were signed out because the app fired six calls at once and the Supabase session pooler (16 clients) refused some. A USE metric "pool waiting clients" and "pooler errors" would have pointed straight at it. Now the pool max is 10.',
        f: ['Food_app_APIs/src/database/db.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Low-cardinality OTP metrics',
        x: 'Count OTP denials with a label for the reason (<code>OTP_COOLDOWN</code>, IP cap, lockout) and SMS failures by provider. Never use the phone number or IP as a label: that explodes the number of series.',
        f: ['tripfolio/packages/domain/src/auth/otp-policy.ts'] }
    ],
    say: 'I track rate, errors and p95/p99 per endpoint and per upstream, plus saturation like pool waits. At KanzPay the seller home slowness and at Fooyum the pooler exhaustion were both things a latency histogram and a pool-wait metric would have shown before users did.'
  },
  { // Distributed tracing
    items: [
      { p: 'kanzpay', k: 'used', h: 'Manual timing logs as a poor man\'s trace',
        x: 'Creating a payment request logs <code>[PR-CREATE] +Nms</code> timings with <code>console.warn</code> on purpose, so Sentry\'s console integration captures them. That is how the team found <code>enrichPayload</code> taking about 7 s in production and skipped it on create. A real trace would show the same thing per span without hand-written timers.',
        f: ['kanzPay_Backend/src/services/payment/payment-requests.client.ts'] },
      { p: 'kanzpay', k: 'could', h: 'One trace across the payment path',
        x: 'With OpenTelemetry (or Sentry tracing with a sample rate above 0), auto-instrumentation covers Express, pg and undici fetch, and the <code>traceparent</code> header flows to SafeGold service. A slow checkout then shows whether time went to KanzPay SQL, the oxy-auth token mint, SafeGold service or the PSP.',
        flow: ['Buyer app', 'KanzPay API', 'oxy-auth', 'SafeGold service', 'N-Genius / MBME'],
        f: ['kanzPay_Backend/src/instrument.ts'] },
      { p: 'safegold', k: 'could', h: 'Tail sampling for slow gold buys',
        x: '<code>buyGoldVerify</code> makes 3 to 4 sequential SafeGold UAE calls (price, fee, verify). Keep every trace that is slow or failed with tail sampling in a collector, and sample 5% of normal ones. Then a 504 has a trace that shows which vendor call ate the time.',
        f: ['safegold/apps/safegold-service/src/services/gold-buy.service.ts'] }
    ],
    say: 'At KanzPay we found a 7-second step in payment-request creation with hand-written timing logs; distributed tracing would give that for every request, across KanzPay, oxy-auth and SafeGold service, which is the first thing I would switch on.'
  },
  { // SLOs, alerts and the incident routine
    items: [
      { p: 'safegold', k: 'used', h: 'The 502/504 incident: mitigate, find cause, guardrails',
        x: 'KanzPay users saw nginx 504s. Mitigation and fixes: split API and worker into separate PM2 processes (<code>PROCESS_ROLE</code>), add a DB statement timeout, a per-event outbox timeout and a kill-switch <code>OUTBOX_WORKER_ENABLED</code>, and scope an unscoped guest query that was full-scanning. Then a runbook and an event-loop lag probe so it is faster next time.',
        flow: ['nginx 504s', 'stop the bleeding', 'root cause: shared loop + full scan', 'runbook + guardrails'],
        f: ['safegold/CHANGELOG.md', 'safegold/ecosystem.config.cjs', 'safegold/apps/safegold-service/docs/ops-pinpoint-504.md'] },
      { p: 'kanzpay', k: 'fix', h: 'Kill switches exist, alerts do not',
        x: 'KanzPay has good incident levers: <code>PAUSE_CRON</code>, <code>SELLER_CUSTODY_PAYOUT_ENABLED</code>, admin-editable cron schedules. But nothing alerts: a failed cron only sets <code>last_status=\'error\'</code> in <code>platform_cron_schedules</code>. A sensible SLO: 99.5% of <code>payment.success</code> webhooks processed within 5 minutes; alert on fast error-budget burn, cron errors and payouts stuck INITIATED.',
        f: ['kanzPay_Backend/src/modules/cron/cron-schedule.service.ts', 'kanzPay_Backend/docs/CRONS.md'] },
      { p: 'food', k: 'used', h: 'Root causes written down in the code',
        x: 'The Food API keeps short postmortems next to the fix. Example: the Supabase pooler reaped idle connections, <code>pg</code> emitted <code>error</code> on the pool, nobody listened, and the API crashed. The fix classifies transient errors as non-fatal, and the comment explains why.',
        f: ['Food_app_APIs/src/database/pool-resilience.ts'] },
      { p: 'tripfolio', k: 'could', h: 'An SLO on "OTP delivered", not on CPU',
        x: 'Users feel login, so the SLI is "verified within 2 minutes of asking for an OTP". Alert when the SMS failure rate jumps (MSG91 down) rather than on CPU. Render already restarts on <code>/healthz</code>.',
        f: ['tripfolio/render.yaml'] }
    ],
    say: 'On SafeGold service I worked through a 504 incident: we stopped the bleeding by splitting API and worker processes and adding timeouts and a kill switch, then fixed a full-scan query and wrote a runbook. At KanzPay the next step is alerts on what users feel, like webhook processing and payouts stuck pending.'
  }
]);

U('be-devops', [
  { // Docker: images and containers
    items: [
      { p: 'tripfolio', k: 'used', h: 'Slim, cached, non-root API image',
        x: 'The TripFolio API image uses <code>node:22-slim</code>, copies the package manifests first so the install layer is cached, installs with <code>pnpm install --frozen-lockfile --prod</code> for only the API and its workspace packages, runs as <code>USER node</code> and starts with <code>exec node ...</code> so Node receives SIGTERM. Secrets come from Render at runtime, never at build time.',
        f: ['tripfolio/apps/api/Dockerfile', 'tripfolio/render.yaml'] },
      { p: 'kanzpay', k: 'fix', h: 'Single-stage image with dev deps, running as root',
        x: 'kanzPay_Backend builds with <code>npm i</code> (not <code>npm ci</code>, so the lockfile is not enforced), copies all source, compiles, and ships TypeScript and dev dependencies in the runtime image as root, with no HEALTHCHECK and <code>npm start</code> as PID 1. Better: a multi-stage build.',
        code: 'FROM node:20-alpine AS build\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\nFROM node:20-alpine\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY --from=build /app/dist ./dist\nUSER node\nCMD ["node", "dist/server.js"]',
        f: ['kanzPay_Backend/Dockerfile'] },
      { p: 'safegold', k: 'used', h: 'Layer cache and build-at-image-time, but a fat base',
        x: 'SafeGold service copies manifests first, runs <code>npm ci</code> with <code>HUSKY=0</code>, and builds at image time (a comment explains that building at start failed with "tsc: not found" because production installs omit TypeScript). Compose adds a healthcheck. Still on full <code>node:22</code> with dev deps: slim base plus multi-stage would cut size and attack surface.',
        f: ['safegold/Dockerfile', 'safegold/docker-compose.yml'] },
      { p: 'food', k: 'fix', h: 'The Food API container runs the dev server',
        x: 'The Food API Dockerfile runs <code>npm install --force</code> and <code>CMD npm run dev</code> (tsx, development mode), and compose bind-mounts the repo into the container. So the "image" is not a fixed artifact: what runs depends on the files on the server. Fix: compiled build, <code>npm ci</code>, <code>NODE_ENV=production</code>, no bind mount.',
        f: ['Food_app_APIs/Dockerfile', 'Food_app_APIs/docker-compose.yml'] }
    ],
    say: 'In TripFolio the API image is slim, cache-ordered, production-only and non-root, with secrets injected at runtime. At KanzPay I would move the single-stage root image with dev dependencies to the same multi-stage pattern.'
  },
  { // Kubernetes in five words
    items: [
      { p: 'safegold', k: 'could', h: 'PM2 roles map neatly onto two Deployments',
        x: 'No project runs Kubernetes. But SafeGold service is already shaped for it: PM2 runs 2 API processes and 1 worker from the same image, chosen by <code>PROCESS_ROLE</code>. In Kubernetes that is two Deployments (api with 2+ replicas behind a Service, worker with 1), the compose healthcheck becomes a probe, and <code>max_memory_restart 512M</code> becomes a memory limit.',
        flow: ['Same image', 'Deployment api (PROCESS_ROLE=api)', 'Deployment worker (PROCESS_ROLE=worker)'],
        f: ['safegold/ecosystem.config.cjs', 'safegold/apps/safegold-service/src/config/process-role.ts'] },
      { p: 'kanzpay', k: 'could', h: 'What KanzPay needs before it can have replicas',
        x: 'Today one EC2 box runs one container. Crons are already safe on many replicas (DB leases with SKIP LOCKED). What breaks with 3 pods: rate limits and L1 caches live in process memory, and <code>/health</code> is liveness only. Add a readiness probe (DB <code>SELECT 1</code>), move limits to Redis, then an HPA can add pods.',
        f: ['kanzPay_Backend/docker-compose.prod.yml', 'kanzPay_Backend/src/app.ts'] },
      { p: 'food', k: 'could', h: 'Sockets need sticky sessions and a Redis adapter',
        x: 'The Food API health check does <code>SELECT 1</code>, a real readiness check, but careful: if a DB blip fails readiness on every pod, all are pulled at once. Scaling past one pod also needs the Socket.IO Redis adapter (emits only reach sockets on the same process today) and session affinity for long-polling.',
        f: ['Food_app_APIs/src/shared/services/socket.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Render instead of Kubernetes, on purpose',
        x: 'TripFolio uses Render: health check path, auto-deploy after checks, horizontal instances. At bootstrap that covers what a Deployment, Service and probes would give, without running a cluster (BRD asks to avoid unnecessary infra).',
        f: ['tripfolio/render.yaml', 'tripfolio/docs/adr/0004-hosting.md'] }
    ],
    say: 'I have not run Kubernetes in production, but our SafeGold service already splits API and worker roles from one image, which maps directly to two Deployments with probes; for KanzPay the blockers to replicas are in-memory rate limits and a liveness-only health check.'
  },
  { // Graceful shutdown
    items: [
      { p: 'tripfolio', k: 'used', h: 'Await app.close(), then end the pool',
        x: 'On SIGTERM/SIGINT TripFolio logs, awaits Fastify <code>app.close()</code> (it returns a promise, unlike Node <code>server.close()</code>), then <code>pool.end()</code>, then exits. Gaps: no force-exit timer, and fire-and-forget SMS sends can be dropped.',
        code: 'const shutdown = async (signal) => {\n  app.log.info({ signal }, "shutting down");\n  await app.close();\n  await pool.end();\n  process.exit(0);\n};',
        f: ['tripfolio/apps/api/src/server.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Drain window longer than Docker waits',
        x: 'KanzPay calls <code>server.close()</code> with a 30 s forced exit, but <code>docker stop</code> only waits 10 s before SIGKILL. It does not stop the node-cron dispatcher, wait for a running payout job, or close the two pg pools and Redis. A payout cut mid-run waits 20 minutes for its lease to expire. Fix: <code>stop_grace_period: 35s</code>, stop cron first, await the running job, <code>closeIdleConnections()</code>, end pools.',
        f: ['kanzPay_Backend/src/server.ts', 'kanzPay_Backend/docker-compose.prod.yml'] },
      { p: 'safegold', k: 'fix', h: 'Worker shutdown does not wait for the outbox tick',
        x: 'The SafeGold API exits after at most 8 s (PM2 <code>kill_timeout</code> 10 s). The worker just waits 18 s: it does not stop cron or await the outbox tick, and no role closes the postgres pool. An event cut mid-refund is later marked FAILED by <code>failStaleProcessing</code>.',
        f: ['safegold/apps/safegold-service/src/server.ts', 'safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] },
      { p: 'food', k: 'used', h: 'Close HTTP, authz, pool, with a 10 s cap',
        x: 'The Food API closes the HTTP server, shuts down the authz cache, ends the pg pool and exits, with a forced exit after 10 s. A boot failure exits with code 1 instead of leaving a live process that serves nothing.',
        f: ['Food_app_APIs/src/server.ts'] }
    ],
    say: 'In TripFolio shutdown awaits Fastify close, then the pool; at KanzPay I found the drain timer was 30 seconds while Docker kills after 10, and running crons were not stopped, so I would align the grace period and stop the scheduler first, while keeping jobs idempotent for hard kills.'
  },
  { // CI/CD and safe releases
    items: [
      { p: 'kanzpay', k: 'used', h: 'From SSH + git pull to OIDC, ECR and SSM',
        x: 'Old deploy scripts SSH into boxes and <code>git pull</code>. The current GitHub Actions workflow assumes an AWS role via OIDC (no static keys), builds an image tagged with the commit SHA, pushes to ECR, and runs <code>docker compose pull/up</code> on the EC2 instance through SSM. Branches <code>development</code>, <code>staging</code>, <code>main</code> map to the three environments.',
        flow: ['git push', 'GitHub Actions (OIDC)', 'ECR image :sha', 'SSM send-command', 'EC2 compose up'],
        f: ['kanzPay_Backend/.github/workflows/development.yml', 'kanzPay_Backend/deploy/deploy-dev.sh'] },
      { p: 'kanzpay', k: 'fix', h: 'No gates, sleep 15, and downtime on every deploy',
        x: 'The workflow runs no tests, lint or typecheck, then ends with <code>sleep 15</code> without checking the SSM result or health, so a broken deploy can show green. Recreating the single container causes a short outage. The secrets loader runs with <code>bash -x</code>, which can echo secret values into SSM logs. Fix: test gates, wait for a readiness check, roll back to the previous SHA tag, remove <code>-x</code>.',
        f: ['kanzPay_Backend/.github/workflows/development.yml'] },
      { p: 'tripfolio', k: 'used', h: 'Checks must pass before Render deploys',
        x: 'TripFolio CI enforces promotion order (PRs to staging only from development, to main only from staging), builds the Docker image, typechecks and runs tests against PostGIS. Render deploys only with <code>autoDeployTrigger: checksPass</code>, and the owner merges to main by hand. Migrations are forward-only with expand-then-contract rules.',
        f: ['tripfolio/.github/workflows/ci.yml', 'tripfolio/render.yaml', 'tripfolio/.claude/rules/database.md'] },
      { p: 'safegold', k: 'used', h: 'Ship dark with a flag, migrations before code',
        x: 'Card gateway failover shipped in shadow mode: with <code>CARD_FAILOVER_ENABLED=false</code> the breaker state is computed and recorded but traffic stays on the primary PSP. Migrations are written to deploy before the code that uses them (for example sell idempotency). Prod deploy waits on <code>/health</code>.',
        f: ['safegold/apps/safegold-service/src/services/checkout-routing.service.ts', 'safegold/CHANGELOG.md'] }
    ],
    say: 'At KanzPay the deploy moved from SSH and git pull to OIDC, SHA-tagged ECR images and SSM, which I can explain end to end; the next steps are test gates, a readiness wait instead of sleep 15, and zero-downtime rollout. On SafeGold service we shipped gateway failover dark behind a flag first.'
  }
]);

U('be-aws', [
  { // The map
    items: [
      { p: 'kanzpay', k: 'used', h: 'EC2, ECR, SSM, IAM OIDC, SES and SNS',
        x: 'KanzPay runs on one EC2 instance per environment (region ap-south-1), images in ECR, deploys through SSM Run Command, CI authenticates with an IAM role via OIDC. Email OTPs go through SES and SMS through SNS (AWS SDK v3). Not AWS: Postgres is on Supabase (not RDS) and files are in Supabase Storage through its S3-compatible API (not S3).',
        f: ['kanzPay_Backend/src/services/aws/ses.service.ts', 'kanzPay_Backend/src/services/aws/sns.service.ts', 'kanzPay_Backend/.github/workflows/development.yml'] },
      { p: 'safegold', k: 'used', h: 'S3 for KYC documents with short-lived URLs',
        x: 'SafeGold service stores KYC documents (Emirates ID, selfie) in S3 with the AWS SDK and regenerates short-lived presigned GET URLs when someone views them, so a leaked link expires. Prod images live in ECR.',
        f: ['safegold/apps/safegold-service/src/modules/identity/kyc/storage.ts', 'safegold/apps/safegold-service/src/utils/fresh-signed-url.ts'] },
      { p: 'tripfolio', k: 'could', h: 'A deliberate non-AWS choice: R2 and Render',
        x: 'TripFolio plans Cloudflare R2 instead of S3 (zero egress fees matter for a photo-heavy app) and Render instead of ECS. Same building blocks, picked on cost: object storage with presigned PUTs, a managed container host, managed Postgres (Neon).',
        f: ['tripfolio/docs/adr/0004-hosting.md', 'tripfolio/docs/adr/0012-media-limits-and-pipeline.md'] }
    ],
    say: 'At KanzPay I work with EC2, ECR, SSM, IAM roles via OIDC, SES and SNS; at Vivo I built async ingestion on Lambda, SQS and EventBridge with SAM. In TripFolio I chose R2 and Render over S3 and ECS for cost at bootstrap.'
  },
  { // SQS in practice
    items: [
      { p: 'safegold', k: 'fix', h: 'The outbox is a hand-made SQS, missing backoff and DLQ',
        x: 'SafeGold\'s <code>outbox_events</code> works like a queue: claim with <code>FOR UPDATE SKIP LOCKED</code> (like receive), PROCESSING older than 2 min fails (like a visibility timeout), <code>max_attempts</code> 3 (like maxReceiveCount). But a FAILED row is retried on the very next minute with no backoff, then stays FAILED with no alert (no DLQ), and unknown event types are marked COMPLETED. It also processes only 2 events per minute.',
        flow: ['outbox_events PENDING', 'claim (SKIP LOCKED)', 'process with timeout', 'COMPLETED or FAILED'],
        f: ['safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts', 'safegold/apps/safegold-service/src/repositories/outbox-events.repository.ts'] },
      { p: 'kanzpay', k: 'could', h: 'Ack the webhook fast, process from SQS',
        x: 'KanzPay processes <code>/api/webhooks/oxy</code> inline: commission, custody, loyalty and pushes all before answering. With SQS: verify HMAC, store the raw event, enqueue, return 202. A worker does the work with a visibility timeout longer than processing and a DLQ we alert on. The side effects are already idempotent (unique keys), which SQS at-least-once needs.',
        flow: ['SafeGold outbox', 'KanzPay webhook (verify, store)', 'SQS', 'worker', 'DLQ + alert'],
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts'] },
      { p: 'food', k: 'could', h: 'Push notifications and settlement payouts off the request',
        x: 'The Food API sends push, OneSignal and emails inline, and settlement payouts run from an in-process cron. An SQS queue per job type with retries and a DLQ would stop a slow notification provider from slowing order handling.',
        f: ['Food_app_APIs/src/shared/services/cron-service.ts'] }
    ],
    say: 'At Vivo I used SQS with dead-letter queues for ingestion. At SafeGold service our Postgres outbox behaves like SQS, and comparing them showed what was missing: backoff, a DLQ with alerts, and not silently completing unknown events.'
  },
  { // Lambda
    items: [
      { p: 'kanzpay', k: 'could', h: 'Seller statement PDFs as an async function',
        x: 'Seller statements are laid out with pdfkit on the API event loop, so a long statement blocks other requests. A Lambda triggered by a job (or a worker thread) could build the PDF, store it, and return a signed link. Gotcha: each Lambda opens its own DB connections, so it must use the Supabase pooler (the RDS Proxy idea).',
        f: ['kanzPay_Backend/src/modules/payments/statement-pdf.service.ts'] },
      { p: 'safegold', k: 'could', h: 'Every-minute jobs fit a scheduler, with care',
        x: 'The rates snapshot runs every minute. EventBridge Scheduler plus Lambda would fit, but each run needs mTLS certs and a DB connection, and SafeGold calls take 4 to 7 s, so a long-running worker (what exists now) is simpler and cheaper here.',
        f: ['safegold/apps/safegold-service/src/jobs/rates-snapshot.job.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Why the media pipeline is a worker, not Lambda',
        x: 'TripFolio plans sharp thumbnails and EXIF stripping in a pg-boss worker on the same image (ADR-0003). That keeps one codebase and one database, with no per-invocation connection storms, at bootstrap scale.',
        f: ['tripfolio/docs/adr/0003-fastify-drizzle-postgres.md'] }
    ],
    say: 'At Vivo I ran ingestion on Lambda, so I know the trade-offs: cold starts, the 15-minute limit, retries needing idempotent handlers and connection storms. That is why for TripFolio I picked a pg-boss worker on the same image instead.'
  },
  { // DynamoDB
    items: [
      { p: 'kanzpay', k: 'could', h: 'Idempotency keys: conditional write vs unique index',
        x: 'I have not used DynamoDB. The closest pattern is idempotency: KanzPay relies on a unique index (<code>payouts_idempotency_key_uidx</code>) and treats a unique violation as a replay. In DynamoDB the same is <code>PutItem</code> with <code>attribute_not_exists(pk)</code>. Postgres is the right home here because the payout row must commit with ledger changes in one transaction.',
        f: ['kanzPay_Backend/src/db/app/payouts.ts'] },
      { p: 'auth', k: 'could', h: 'Sessions are a natural key-value access pattern',
        x: 'Oxy Auth keeps sessions in Redis (<code>auth:session:{id}</code> plus a per-user set for "sign out everywhere"). In DynamoDB: partition key = user id, sort key = session id, a TTL attribute for expiry. "Get session by id" and "list my sessions" both hit one partition.',
        f: ['oxy-auth/src/adapters/redis/session-store.redis.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Relational access patterns, so Postgres',
        x: 'TripFolio data is trips → members → expenses → splits, with permission checks and reports across them. That needs joins and transactions, so ADR-0003 chose one Postgres. DynamoDB would fit only a narrow, huge, key-lookup table.',
        f: ['tripfolio/docs/adr/0003-fastify-drizzle-postgres.md'] }
    ],
    say: 'I have not run DynamoDB in production; I would model from access patterns, for example sessions with user id as partition key and session id as sort key with TTL, and use conditional writes for idempotency, which is what our Postgres unique index does at KanzPay.'
  },
  { // Security and cost basics
    items: [
      { p: 'kanzpay', k: 'used', h: 'No static AWS keys in CI',
        x: 'The deploy job uses <code>aws-actions/configure-aws-credentials</code> with an OIDC role (<code>id-token: write</code>), so GitHub gets short-lived credentials and no long-lived access keys sit in repo secrets.',
        f: ['kanzPay_Backend/.github/workflows/development.yml'] },
      { p: 'kanzpay', k: 'fix', h: 'Redis published on the host without a password',
        x: 'Compose maps Redis <code>6379:6379</code> on the EC2 host with no password; safety depends only on the security group. Containers already share a compose network, so drop the host port mapping and add <code>requirepass</code>/ACLs. Also stop serving Swagger "Try it out" in production.',
        f: ['kanzPay_Backend/docker-compose.prod.yml', 'kanzPay_Backend/src/app.ts'] },
      { p: 'safegold', k: 'fix', h: 'Dev/staging deploys disable SSH host-key checks',
        x: 'SafeGold dev and staging deploys still SSH with host-key checking turned off, so a spoofed host would not be noticed. Production already uses ECR images; moving dev/staging to the same OIDC + SSM path removes SSH keys entirely.',
        f: ['safegold/.github/workflows/main.yml'] },
      { p: 'tripfolio', k: 'used', h: 'Secrets never in images or logs, costs bounded',
        x: 'Render secrets are <code>sync: false</code> (entered in the dashboard), env validation reports only which key is wrong, never its value (there is a test for that). Cost levers: free Google sign-in as the main button vs paid SMS, OTP caps that bound SMS spend, 30-day sessions.',
        f: ['tripfolio/render.yaml', 'tripfolio/apps/api/src/config/env.ts', 'tripfolio/apps/api/test/env.test.ts'] }
    ],
    say: 'At KanzPay CI uses an OIDC role with no static AWS keys; one thing I flagged is Redis published on the host without a password, which should be internal to the compose network. In TripFolio secrets never touch the image, and OTP caps double as a cost control on SMS.'
  }
]);

U('be-kafka', [
  { // Topics, partitions and offsets
    items: [
      { p: 'safegold', k: 'could', h: 'The outbox as one partition with no replay',
        x: 'No project uses Kafka. The closest thing is SafeGold\'s <code>outbox_events</code> table: an append-only list of events (<code>payment.success</code>, <code>merchant.payout.success</code>, <code>commission.accrue</code>...). Differences from a Kafka topic: rows are claimed and marked COMPLETED instead of read by offset, there is no retention to replay from, and no partitions. As a topic <code>payments</code> keyed by payment request id, all events for one bill would stay in order in one partition.',
        flow: ['SafeGold completes session', 'event keyed by paymentRequestId', 'partition = hash(key) % N', 'consumers read by offset'],
        f: ['safegold/apps/safegold-service/src/repositories/outbox-events.repository.ts'] },
      { p: 'kanzpay', k: 'could', h: 'Replay would repair lost custody entries',
        x: 'A known KanzPay gap: if custody posting fails after the commission ledger insert, a redelivered webhook takes the "duplicate" path and the custody entries are never written. With retained events, a fixed consumer could re-read the last 7 days of <code>payment.success</code> from an old offset and re-post the idempotent custody entries (<code>custody:gross:&lt;pr&gt;</code>).',
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts', 'kanzPay_Backend/src/modules/seller/seller-custody.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Trip events keyed by trip id, but not yet',
        x: 'If TripFolio ever needs a stream, events like <code>expense.added</code> and <code>member.joined</code> keyed by <code>trip_id</code> keep each trip ordered. At bootstrap ADR-0003 picks pg-boss on Postgres instead: one less system to run.',
        f: ['tripfolio/docs/adr/0003-fastify-drizzle-postgres.md'] }
    ],
    say: 'I have not run Kafka in production. Our SafeGold service uses a Postgres outbox, which is like a single-partition topic without replay; as Kafka I would key payment events by payment request id for per-bill ordering, and retention would let us replay events to repair a consumer, like re-posting missing custody entries in KanzPay.'
  },
  { // Consumer groups and scaling
    items: [
      { p: 'safegold', k: 'could', h: 'Each webhook consumer would be its own group',
        x: 'SafeGold service delivers events to consumer apps listed in <code>webhook_consumers</code> (KanzPay backend, Fooyum, others), with all callback URLs of a consumer attempted together. If one URL keeps failing, the outbox row is retried and the others can receive it again. In Kafka, KanzPay, Fooyum and analytics would each be a separate consumer group with its own offset and its own lag, so one slow consumer never holds back another.',
        flow: ['topic payments', 'group kanzpay', 'group fooyum', 'group analytics'],
        f: ['safegold/apps/safegold-service/src/webhooks/gold.event.dispatcher.ts', 'safegold/apps/safegold-service/src/repositories/webhookConsumer.repository.ts'] },
      { p: 'safegold', k: 'could', h: 'Lag is already the real problem',
        x: 'The worker processes 2 events per minute (<code>OUTBOX_BATCH_SIZE</code> 2, tick every minute), about 120 per hour. A burst of payments builds a backlog nobody sees. Kafka would show this as consumer lag; even without Kafka, a gauge "oldest PENDING outbox age" gives the same signal.',
        f: ['safegold/ecosystem.config.cjs', 'safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] },
      { p: 'kanzpay', k: 'could', h: 'Many KanzPay instances, one owner per partition',
        x: 'KanzPay already solved "every instance runs every cron" with DB leases and <code>SKIP LOCKED</code>. A consumer group gives the same guarantee for events: run 3 KanzPay workers in one group and each partition is processed by exactly one of them.',
        f: ['kanzPay_Backend/src/modules/cron/cron-schedule.service.ts'] }
    ],
    say: 'Within a consumer group each partition has one owner, so partitions cap parallelism; separate groups each read everything. At SafeGold service the consumer apps would map to separate groups, which fixes the case where one failing consumer causes redelivery to the others, and lag would expose our 2-events-per-minute outbox bottleneck.'
  },
  { // Delivery semantics
    items: [
      { p: 'kanzpay', k: 'used', h: 'At-least-once with idempotent side effects',
        x: 'KanzPay\'s webhook handler is "commit after processing": if commission accrual fails it rethrows, returns non-2xx, and SafeGold redelivers (comment <code>KZ-FLOW-001</code>). Duplicates are safe because each side effect has a unique key: <code>ON CONFLICT (origin_payment_request_id) DO NOTHING</code> on the ledger, deterministic custody keys, loyalty <code>(payment_request_id, entry_type)</code>.',
        code: 'insert(sellerCommissionLedgers)\n  .values(row)\n  .onConflictDoNothing({ target: sellerCommissionLedgers.originPaymentRequestId })\n  .returning({ id: sellerCommissionLedgers.id });',
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts', 'kanzPay_Backend/src/modules/seller/commission-accrual.service.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'One handler is not idempotent',
        x: '<code>applySellerCommissionPayment</code> reads the invoice state and writes a computed total with no row lock and no dedupe on the payment request id. A redelivered <code>SELLER_COMMISSION</code> event can add the same payment twice. Fix: a unique "payment applied" row per payment request in the same transaction, or <code>SET paid = paid + x</code> guarded by that dedupe row.',
        f: ['kanzPay_Backend/src/modules/seller/seller-commission-invoice.service.ts'] },
      { p: 'safegold', k: 'fix', h: 'The SafeGold callback acks before storing: at-most-once',
        x: 'The SafeGold UAE callback returns 202 and then processes in an un-awaited block. If the process dies in between, the event is gone (SafeGold will not retry a 202). That is "commit before processing". Fix: persist the raw event first, then ack, then process. Dedupe on the decrypted <code>(event, tx_id, status)</code>, not on ciphertext bytes, because a re-encrypted retry has a new IV.',
        f: ['safegold/apps/safegold-service/src/webhooks/safegold.webhook.route.ts'] },
      { p: 'food', k: 'used', h: 'Offer redemption replays are no-ops',
        x: 'Recording an offer redemption uses <code>ON CONFLICT (offer_id, order_id) DO NOTHING</code>, and if the row already existed the usage counter increment is undone. So a retried payment webhook cannot use an offer twice.',
        f: ['Food_app_APIs/src/modules/offers/offers.usage.repository.ts'] }
    ],
    say: 'Our SafeGold-to-KanzPay webhooks are at-least-once: KanzPay rethrows so SafeGold retries, and every side effect is deduped by a unique key in the same database. I also found the opposite case, a callback that acks before storing, which is at-most-once and can lose events.'
  },
  { // Kafka vs SQS vs RabbitMQ
    items: [
      { p: 'safegold', k: 'could', h: 'Jobs and events are mixed in one outbox',
        x: 'The SafeGold outbox carries two kinds of work. <b>Jobs</b> (<code>REFUND_REQUESTED</code>, <code>PROCESS_PENDING_GOLD</code>) need one worker, retries and a DLQ: a queue like SQS or BullMQ. <b>Events</b> (<code>payment.success</code> fanned out to KanzPay, Fooyum and others) are read by many independent consumers: SNS → SQS per consumer, or Kafka if replay and analytics matter.',
        f: ['safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] },
      { p: 'kanzpay', k: 'could', h: 'HTTP outbox is fine today, a log later',
        x: 'With two or three consumers, an HTTP outbox with HMAC webhooks is enough and easy to debug. When more consumers join (buyer, seller, Fooyum, admin, analytics) a log gives each its own retries, offsets and replay, instead of SafeGold tracking every consumer\'s delivery.',
        f: ['kanzPay_Backend/scripts/register-safegold-webhook-consumer.mjs'] },
      { p: 'tripfolio', k: 'used', h: 'Chose the simplest queue: pg-boss on Postgres',
        x: 'For TripFolio, ADR-0003 picks pg-boss (a job queue inside Postgres) instead of Redis, SQS or Kafka: jobs like media processing and FX fetch are a job queue, the scale is small, and it avoids running more infrastructure. It is chosen, not yet installed.',
        f: ['tripfolio/docs/adr/0003-fastify-drizzle-postgres.md'] }
    ],
    say: 'For background jobs I prefer a queue; for business events several services consume and may replay, a log like Kafka. At SafeGold service the outbox mixes both, so I would split refunds and gold jobs onto a queue and fan out payment events per consumer, while for TripFolio I chose pg-boss to avoid extra infrastructure.'
  },
  { // Compaction, retries and poison messages
    items: [
      { p: 'safegold', k: 'fix', h: 'Poison events: no backoff, no DLQ, unknown types dropped',
        x: 'A failing outbox row is retried every minute 3 times and then stays FAILED forever with no alert. An event type the worker does not know is silently marked COMPLETED, so a routing bug loses events (this happened with payout routes, fixed with a routing self-check). Better: <code>next_attempt_at</code> with exponential backoff and jitter, a DEAD status with an alert, and unknown types sent to dead, not completed.',
        f: ['safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts', 'safegold/apps/safegold-service/src/jobs/outbox-worker-routing.selfcheck.ts'] },
      { p: 'food', k: 'could', h: 'A compacted "seller profile" topic instead of polling',
        x: 'The Food API runs a cron to sync KanzPay partner sellers. A compacted topic keyed by seller id keeps only the latest profile per seller: a new consumer reads it once to get current state, then follows updates, with no polling.',
        f: ['Food_app_APIs/src/shared/services/cron-service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Versioned event schemas from shared contracts',
        x: 'The planned <code>packages/contracts</code> (Zod) would play the schema registry role: events evolve only by adding optional fields, and consumers validate before processing, sending invalid ones to a dead-letter table.',
        f: ['tripfolio/docs/adr/0003-fastify-drizzle-postgres.md'] }
    ],
    say: 'At SafeGold service I saw what poison handling looks like when missing: fixed-interval retries, failures that sit unnoticed, and unknown event types silently completed. I would add backoff, a dead-letter status with an alert, and versioned schemas, which in Kafka become retry topics, a DLT and a schema registry.'
  }
]);

UL('kafka', {
  items: [
    { p: 'safegold', k: 'could', h: 'Belts per payment request, one team per consumer app',
      x: 'Picture SafeGold payment events as a topic keyed by payment request id: <code>payment.success</code> and a later <code>payment.refunded</code> for the same bill land on the same belt, in order. KanzPay backend and Fooyum are two teams (consumer groups), each reading every event at its own pace.',
      flow: ['SafeGold service', 'topic payments (key = PR id)', 'group kanzpay', 'group fooyum'],
      f: ['safegold/apps/safegold-service/src/webhooks/gold.event.dispatcher.ts'] },
    { p: 'safegold', k: 'could', h: 'Press "Burst 30" and you see the outbox backlog',
      x: 'With slow consumers, the lab\'s lag grows on a burst. That is the SafeGold outbox today: 2 events per minute per worker, so 30 payments at lunch take 15 minutes to fan out. Adding consumers up to the partition count is the Kafka fix; processing until empty within a tick is the outbox fix.',
      f: ['safegold/ecosystem.config.cjs'] },
    { p: 'kanzpay', k: 'could', h: 'Killing a consumer is like a KanzPay instance dying',
      x: 'When a consumer dies its partitions move to others, like KanzPay\'s cron leases being reclaimed after a crash. In both cases the work restarts from the last commit, so handlers must be idempotent, which KanzPay webhook side effects already are via unique keys.',
      f: ['kanzPay_Backend/src/modules/cron/cron-lease.ts'] }
  ],
  say: 'I would key SafeGold payment events by payment request id so each bill stays ordered, give KanzPay and Fooyum their own consumer groups, and watch lag, which would expose the backlog our outbox builds today during bursts.'
});

U('sd-payments', [
  { // The money path and the words
    items: [
      { p: 'safegold', k: 'used', h: 'Gold buy: lock price, capture, then confirm',
        x: 'Buying gold has the classic steps with a twist. <code>buy-gold-verify</code> locks the SafeGold UAE price for about 10 minutes (like a hold). The buyer pays on the PSP page (card capture via N-Genius or MBME, or bank via Lean/TrySpare). Only after the PSP webhook says paid does <code>buyGoldConfirm</code> run, and the final word is SafeGold\'s order-status API. Card money held by the platform is marked for ops settlement to SafeGold (<code>PENDING_OPS</code>).',
        flow: ['Buyer app', 'SafeGold service (verify = price lock)', 'PSP capture', 'webhook → confirm', 'status check = final'],
        f: ['safegold/apps/safegold-service/src/services/gold-buy.service.ts', 'safegold/apps/safegold-service/src/config/safegold-settlement.config.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Settlement and payout are different hops',
        x: 'KanzPay\'s collection modes make the words concrete. <code>DEDUCTED_AT_SOURCE</code>: card money settles into the platform\'s N-Genius outlet, and KanzPay later pays the seller\'s net by a Lean payout. <code>SELLER_BILLED</code>: the buyer paid the seller directly by bank (Lean/TrySpare), so KanzPay invoices commission later. <code>PSP_MANAGED</code>: MBME splits at source. Only confirmed <code>payment.success</code> creates custody credit.',
        f: ['kanzPay_Backend/src/modules/seller/commission-collection.config.ts', 'kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Refunds and chargebacks do not reach the commission side',
        x: 'Refunds live in SafeGold service; KanzPay only filters lists by refunded status. There is no reversing commission or custody entry when a sale is refunded, so a refunded card sale can still be paid out to the seller. Add a <code>payment.refunded</code> event handler posting reversals.',
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Non-custodial on purpose: no capture at all',
        x: 'TripFolio never holds money (ADR-0005), which avoids payment-aggregator licensing. Settle-up builds a <code>upi://pay</code> intent link; the payer marks it paid and the payee confirms. So the "money path" is a ledger plus two human confirmations, no gateway.',
        f: ['tripfolio/docs/adr/0005-non-custodial-upi.md'] }
    ],
    say: 'In SafeGold the gold buy separates a price lock, the PSP capture and a final status check; in KanzPay card money settles to the platform outlet and only later becomes a Lean payout to the seller. Authorised is not captured, captured is not settled, settled is not paid out.'
  },
  { // Webhooks
    items: [
      { p: 'safegold', k: 'used', h: 'Verify per provider, store raw, complete under a lock',
        x: 'Each PSP webhook is verified its own way: Lean HMAC-SHA512 over the raw bytes with <code>timingSafeEqual</code>, MBME signature (401 on mismatch), TrySpare JWT via JWKS, VaultsPay with our own token in the callback URL. The raw event is stored with a unique <code>(provider, event_id)</code>, then <code>completeSession</code> takes <code>SELECT ... FOR UPDATE</code> and a <code>completedNow</code> flag so a webhook and a status poll cannot both run side effects.',
        flow: ['PSP', 'verify signature', 'webhook_events_raw (unique)', 'completeSession FOR UPDATE', 'outbox → apps'],
        f: ['safegold/apps/safegold-service/src/payment-gateways/lean/lean-adapter.ts', 'safegold/apps/safegold-service/src/repositories/webhook-events-raw.repository.ts', 'safegold/apps/safegold-service/src/services/payment-session-lifecycle.service.ts'] },
      { p: 'safegold', k: 'fix', h: 'N-Genius webhooks are not authenticated yet',
        x: 'The N-Genius route still carries a "sandbox, add auth before going live" comment and logs the full body, and the success resolver does not compare the paid amount and currency with the session. Fix: authenticate the call (shared secret or signed token like VaultsPay) and re-fetch the order status and amount from N-Genius before completing.',
        f: ['safegold/apps/safegold-service/src/webhooks/payment-webhook-routes/ngenius.webhook.routes.ts', 'safegold/apps/safegold-service/src/services/webhook-payment-resolver.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Fail-closed HMAC on the raw body, retries by status code',
        x: '<code>POST /api/webhooks/oxy</code> keeps the exact raw body (<code>express.json({ verify })</code>), checks HMAC-SHA256 with <code>timingSafeEqual</code>, returns 500 if the secret is missing and 401 on a bad signature. Business failures throw so SafeGold retries. Gap: no timestamp in the signed string, so a captured delivery could be replayed; add a timestamp window and a seen-event store.',
        f: ['kanzPay_Backend/src/common/hmac-sha256.ts', 'kanzPay_Backend/src/modules/webhook/webhook.controller.ts'] },
      { p: 'buyer', k: 'used', h: 'The app also polls, because webhooks can be late',
        x: 'After the buyer returns from the hosted card page, the buyer app recovers a gold purchase by polling the payment session instead of trusting the redirect, so a slow webhook does not leave the screen stuck.',
        f: ['kanzPay_Buyer/lib/buy-gold/recover-safegold-purchase-from-session.ts'] }
    ],
    say: 'In SafeGold service each PSP webhook is verified on the raw body, stored with a unique provider event id, and completion happens under a row lock so webhook and poll cannot both win. The gap I would close first is the unauthenticated N-Genius webhook, plus re-checking the amount with the provider.'
  },
  { // Request vs session, gateway adapter
    items: [
      { p: 'safegold', k: 'used', h: 'Payment request = bill, session = one attempt',
        x: 'SafeGold service has <code>payment_requests</code> (who pays whom, how much, purpose like <code>GOLD_BUY</code>) and <code>payment_sessions</code> (one checkout on one PSP, unique <code>idempotency_key</code>). A failed bank attempt can be retried by card without a new bill. Providers sit behind ports by capability: <code>CheckoutGatewayPort</code>, <code>RefundGatewayPort</code>, <code>PayoutGatewayPort</code>, with one adapter each.',
        flow: ['payment request (bill)', 'session 1: Lean (failed)', 'session 2: card via MBME', 'PAID'],
        f: ['safegold/apps/safegold-service/src/payment-gateways/contracts.ts', 'safegold/apps/safegold-service/src/services/payment-session.service.ts'] },
      { p: 'safegold', k: 'used', h: 'Routing with a circuit breaker; resolver still if-chains',
        x: '<code>chooseProvider</code> is pure: try the admin primary, then the other PSP, each must be healthy and eligible for this seller (MBME needs an approved split, N-Genius a payout destination). A failed eligibility read is "unknown, never no". The <code>GatewayResolver</code> itself is a chain of ifs; a <code>Map&lt;provider, factory&gt;</code> registry would make adding a PSP one entry.',
        f: ['safegold/apps/safegold-service/src/services/checkout-routing.service.ts', 'safegold/apps/safegold-service/src/payment-gateways/gateway-resolver.ts'] },
      { p: 'kanzpay', k: 'used', h: 'The client owns the session idempotency key',
        x: 'Creating a session through KanzPay requires an <code>x-idempotency-key</code> UUID from the client; the BFF must never mint one, or a retry would look like a new attempt. The buyer app keeps one key per pay attempt across retries. Open design point: SafeGold hashes the request including the chosen provider, so failover to another PSP with the same key would 409.',
        f: ['kanzPay_Backend/src/modules/payments/payments.validation.ts', 'kanzPay_Backend/docs/seller-gateway-failover.md'] },
      { p: 'tripfolio', k: 'could', h: 'Same adapter idea for FX and transaction sources',
        x: 'TripFolio plans an FX provider adapter (Frankfurter first) and a pluggable "transaction source" to import payments later, both behind interfaces like the built <code>OtpSmsSender</code> port.',
        f: ['tripfolio/docs/adr/0011-multi-currency.md', 'tripfolio/apps/api/src/auth/sms/types.ts'] }
    ],
    say: 'In SafeGold service the payment request is the bill and each session is one attempt on one PSP behind a capability port, chosen by a pure routing function with a circuit breaker. Adding a PSP touches an adapter and the resolver, not business logic; I would still replace the resolver if-chain with a registry.'
  },
  { // Refund state machine
    items: [
      { p: 'safegold', k: 'used', h: 'Refund records with their own states and outbox events',
        x: 'The central refund service stores a refund as PENDING, a worker moves it to PROCESSING, calls the gateway\'s refund port with our refund id, then COMPLETED or FAILED. The status change and a <code>REFUND_COMPLETED</code>/<code>REFUND_FAILED</code> outbox event are written in one transaction. A provider that reviews by hand (VaultsPay) stays PENDING until its webhook. Errors retry up to 5 attempts.',
        flow: ['PENDING', 'PROCESSING', 'COMPLETED + outbox', 'or FAILED + outbox'],
        f: ['safegold/apps/safegold-service/src/services/central-refund.service.ts'] },
      { p: 'safegold', k: 'fix', h: 'Refund processing is not guarded against two workers',
        x: '<code>processRefund</code> reads the row, then updates to PROCESSING without a lock or status condition, so two workers (or an outbox timeout retry) can both call the gateway. And nothing checks "captured minus already refunded" before creating a refund. Fix: a guarded claim, and a locked amount check on create.',
        code: 'UPDATE refund_requests SET status = \'PROCESSING\', attempt_count = attempt_count + 1\nWHERE id = $1 AND status = \'PENDING\'\nRETURNING *;  -- no row back: someone else has it',
        f: ['safegold/apps/safegold-service/src/services/central-refund.service.ts', 'safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] },
      { p: 'safegold', k: 'used', h: 'Unknown is not failed: no false refunds',
        x: 'If <code>buyConfirm</code> times out, the code asks SafeGold for the final order status: success → finalize, failed → refund via outbox, unknown → stay PENDING. If the buyer paid after the price lock expired, the transaction becomes <code>SAFEGOLD_TIMEOUT</code> and the refund intent is written in the same transaction as the status change.',
        f: ['safegold/apps/safegold-service/src/services/gold-buy.service.ts', 'safegold/apps/safegold-service/src/services/safegold-confirm-status.ts'] },
      { p: 'food', k: 'used', h: 'Food refunds: auto-approve rules, review queue, ledger',
        x: 'A Food refund request starts SUBMITTED, is auto-APPROVED for cancelled or rejected orders (or reasons like <code>DUPLICATE_CHARGE</code>), otherwise goes UNDER_REVIEW for an admin, and only one active request per order is allowed. Approved refunds get a <code>refund_ledger</code> row that the daily settlement deducts from the seller.',
        f: ['Food_app_APIs/src/modules/payments/services/refund-orchestrator.service.ts', 'Food_app_APIs/src/modules/payments/services/settlement.service.ts'] }
    ],
    say: 'SafeGold refunds are separate records with a forward-only state machine and outbox events written in the same transaction; the improvement I would make is a guarded claim so two workers can never send the same refund, and an amount check against what was captured.'
  }
]);

U('sd-ledger', [
  { // Double-entry, gently
    items: [
      { p: 'kanzpay', k: 'used', h: 'An append-only custody book with idempotent entries',
        x: '<code>seller_custody_ledger_entries</code> never updates rows: each card sale posts <code>CARD_GROSS_IN</code> (+), <code>MDR_WITHHOLD</code> (−), maybe <code>OVERDUE_COMMISSION_RECOVERY</code> (−), and the payout posts <code>PAYOUT</code> (−). Each has a deterministic unique key (<code>custody:gross:&lt;pr&gt;</code>), and the seller balance is <code>SUM(amount_aed)</code>.',
        f: ['kanzPay_Backend/src/db/app/seller-custody-ledger.ts', 'kanzPay_Backend/src/modules/seller/seller-custody.service.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'It is single-entry, so it cannot balance against the bank',
        x: 'Each custody line has one side only: there is no "PSP clearing" or "platform revenue" account on the other side, so there is no "every transaction sums to zero" check. <code>seller_commission_ledgers</code> is a status record updated in place, not a ledger. Double-entry version: post each sale as balanced lines.',
        code: 'psp_clearing:ngenius     +100.00\nseller_payable:S1          -97.75\nplatform_revenue:mdr        -2.25\n-- sum = 0, per transaction',
        f: ['kanzPay_Backend/src/db/app/seller-commission-ledgers.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Settle-up refuses balances that do not sum to zero',
        x: 'TripFolio\'s <code>settleUp</code> checks that all member balances are in one currency and sum to exactly zero, and throws "off by" otherwise. That is the double-entry invariant in code. The planned ledger is append-only with reversing entries carrying a reason and actor.',
        f: ['tripfolio/packages/domain/src/money/settle.ts', 'tripfolio/.claude/rules/money-ledger.md'] }
    ],
    say: 'At KanzPay the seller custody book is append-only with deterministic idempotency keys and balances derived by SUM, but it is single-entry; I would move it to balanced double-entry lines with PSP clearing and revenue accounts, which is the invariant TripFolio already enforces in settle-up.'
  },
  { // Worked example: sale, payout, refund
    items: [
      { p: 'kanzpay', k: 'used', h: 'A real KanzPay card sale, then the payout',
        x: 'Buyer pays 100 AED by card (N-Genius, platform custody). <code>payment.success</code> → <code>CARD_GROSS_IN +100</code>, <code>MDR_WITHHOLD -2.25</code> (Premium MDR 2.25%). Payable = 97.75. The payout cron sends 97.75 by Lean; on <code>merchant.payout.success</code> it posts <code>PAYOUT -97.75</code>, balance 0, ledger PAID.',
        flow: ['card sale 100', 'gross +100, MDR -2.25', 'Lean payout 97.75', 'PAYOUT -97.75 → 0'],
        f: ['kanzPay_Backend/src/modules/seller/seller-custody.service.ts', 'kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Netting a seller debt from the next sale',
        x: 'The "refund after payout" shape already exists for commission: if a seller does not pay a commission invoice, they become delinquent and the overdue amount is skimmed from their next card custody money (<code>OVERDUE_COMMISSION_RECOVERY</code>) under a per-seller row lock. A refund-after-payout would reuse this: reverse the sale, and the seller\'s 97.75 becomes a receivable recovered from later sales.',
        f: ['kanzPay_Backend/src/modules/seller/seller-commission-recovery.service.ts'] },
      { p: 'food', k: 'used', h: 'Liens: when the seller got the money directly',
        x: 'In Fooyum, if the buyer paid the seller directly, Fooyum\'s commission becomes a lien (a seller receivable), recovered from later settlements; overdue liens block the seller. Daily settlement = gross − commission − tax on commission − refunds − lien recovery, written with its order links in one transaction.',
        f: ['Food_app_APIs/src/modules/payments/services/settlement.service.ts', 'Food_app_APIs/src/modules/payments/services/PaymentCompletion.service.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Refunds split symmetrically',
        x: '<code>allocate</code> works on the magnitude of the amount, so a −₹100 refund split three ways gives exactly the negatives of the original shares. A refund expense reverses each member\'s share to the paisa.',
        f: ['tripfolio/packages/domain/src/money/split.ts'] }
    ],
    say: 'A KanzPay card sale of 100 AED posts gross in and MDR withheld, the payout debits the net when Lean confirms, and an unpaid seller debt is netted from the next sale; a refund after payout would reuse that recovery path as a seller receivable.'
  },
  { // Money and time rules
    items: [
      { p: 'kanzpay', k: 'fix', h: 'AED decimals and JS floats',
        x: 'KanzPay stores AED as <code>numeric(12,2)</code> major units and computes with floats and <code>toFixed</code>; SafeGold sends fils as integers that are divided by 100. <code>(1.005).toFixed(2)</code> is <code>"1.00"</code>, so rounding is not reliably half-up. Better: integer fils as <code>bigint</code>, rates in basis points, one explicit rounding step. (My resume says minor-unit ledgers; the code today is not, and I say so.)',
        f: ['kanzPay_Backend/src/modules/seller/commission-engine.service.ts', 'kanzPay_Backend/src/modules/seller/seller-commission.cron.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Business day is Dubai, with one leftover bug',
        x: 'Billing uses Asia/Dubai dates (<code>dubaiBillingDateString</code>, <code>CRON_TIMEZONE</code>) and settles PENDING ledgers after T+N days per plan. But <code>getPeriodString</code> uses the server\'s local zone (UTC in the container), so a sale near midnight Dubai can land in the wrong period.',
        f: ['kanzPay_Backend/src/modules/seller/seller-commission-schedule.ts', 'kanzPay_Backend/src/modules/seller/seller-commission.cron.ts'] },
      { p: 'safegold', k: 'used', h: 'Mostly fils, and rounding always in the platform\'s favour',
        x: 'SafeGold amounts are mostly integer fils (<code>amount_minor</code>), with a few <code>numeric</code> major-unit columns left. Rounding rules are explicit: grams floor 4 decimals, buy AED rounded up, sell AED rounded down. Reconcile windows use Dubai dates (+04:00).',
        f: ['safegold/packages/safegold-sdk/src/utils/rounding.ts', 'safegold/apps/safegold-service/src/utils/reconcile.ts'] },
      { p: 'tripfolio', k: 'used', h: 'bigint paise, string FX rate, round once',
        x: 'TripFolio money is <code>{ minor: bigint, currency }</code>; mixing currencies throws. FX conversion takes the rate as a string (up to 10 decimals), scales it to a bigint and rounds once, half away from zero. Splits use largest remainder: ₹100 / 3 = 33.33, 33.33, 33.34. One fix: currency decimals come from <code>Intl</code>, which says 0 for IDR and PKR where ISO 4217 says 2; pin an ISO table.',
        f: ['tripfolio/packages/domain/src/money/money.ts', 'tripfolio/packages/domain/src/money/split.ts'] }
    ],
    say: 'In TripFolio money is bigint paise with currency, FX rates are strings rounded once, and splits use largest remainder; at KanzPay the code still uses AED decimals with JS floats, and I would be upfront that it should move to integer fils and basis points.'
  },
  { // Reconciliation
    items: [
      { p: 'safegold', k: 'used', h: 'Both sides can match every gold transaction',
        x: 'Every SafeGold confirm sends <code>client_reference_id</code> and <code>partner_recon_date</code>, and SafeGold pulls our transactions from a reconcile API (filtered by Dubai date window, type and status, protected by a hashed key plus HMAC). After confirm, the order-status API is the source of truth. Gap: no scheduled job of ours diffs <code>sg_transactions</code> against SafeGold and alerts.',
        f: ['safegold/apps/safegold-service/src/controllers/reconcile.controller.ts', 'safegold/docs/RECONCILIATION_API_DOCUMENTATION.md'] },
      { p: 'kanzpay', k: 'fix', h: 'The recon cron repairs metadata, not money',
        x: '<code>runPaymentSuccessReconCron</code> re-fetches the last 48 hours of PRs and re-applies loyalty and gift metadata (safe, idempotent). It does not check custody entries against ledgers, so a DEDUCTED ledger with no custody money stays broken. There is also no PSP settlement-file reconciliation. Add: "every DEDUCTED ledger has gross and MDR entries" and a daily N-Genius report match by reference.',
        f: ['kanzPay_Backend/src/modules/webhook/payment-success-recon.service.ts'] },
      { p: 'food', k: 'used', h: 'Checked the formula against real ledger rows',
        x: 'Before trusting the commission fallback formula, it was compared with 12 real settlement ledger rows; it matched none, so it is now used only for orders with no stored commission. That is reconciliation of code against history.',
        f: ['Food_app_APIs/src/modules/payments/services/commission-math.ts'] }
    ],
    say: 'In SafeGold every confirm carries our reference and recon date and SafeGold pulls our transactions through a signed reconcile API; at KanzPay our recon job only repairs metadata, so I would add a daily money check of ledgers against custody entries and the PSP report.'
  }
]);

U('sd-payouts', [
  { // Clarify and set the rules
    items: [
      { p: 'kanzpay', k: 'used', h: 'The payout rules KanzPay had to pin down',
        x: 'Who: sellers whose card money sits in platform custody. How: Lean bank payout, to a dedicated PAYOUT destination (a PAY destination is rejected). When: daily cron 04:00 Dubai after T+N settlement days, gated by <code>SELLER_CUSTODY_PAYOUT_ENABLED</code>. Limits: minimum <code>SELLER_CUSTODY_PAYOUT_MIN_AED</code>, maximum 50,000 AED per payout (UAE Open Finance single-payment ceiling).',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts', 'kanzPay_Backend/docs/CRONS.md'] },
      { p: 'safegold', k: 'used', h: 'Selling gold pays the user out to a verified bank',
        x: 'A gold sell pays the user through Lean to their verified bank destination, and needs an <code>x-idempotency-key</code>. Bank verification happens before, so "wrong bank details" is caught at onboarding.',
        f: ['safegold/apps/safegold-service/src/services/gold-sell.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'The best clarify answer: we do not pay out',
        x: 'TripFolio\'s product rule is that it never holds funds, so there are no payouts: members settle each other through UPI intents. In an interview this is the "clarify" step done right: the requirement decides whether you need a payout system at all.',
        f: ['tripfolio/docs/adr/0005-non-custodial-upi.md'] }
    ],
    say: 'For KanzPay seller payouts we had to settle who is paid, by which Lean destination type, on which schedule and within which limits, like the 50,000 AED ceiling; must-haves were never pay twice and always know the final status.'
  },
  { // APIs, tables and the main flow
    items: [
      { p: 'kanzpay', k: 'used', h: 'KanzPay custody payout, step by step',
        x: 'One function serves cron and admin: claim the ledger with a conditional UPDATE, insert a <code>payouts</code> row with a unique <code>idempotency_key</code> (unique violation = replay), call SafeGold service <code>/merchant-payouts</code> with <code>clientReferenceId = payouts.id</code>, and stay INITIATED. The Lean webhook <code>merchant.payout.success</code> posts the PAYOUT debit and marks the ledger PAID; failed marks it FAILED for retry.',
        flow: ['cron / admin', 'claim ledger + insert payout', 'SafeGold /merchant-payouts', 'Lean', 'webhook → PAYOUT debit'],
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts', 'kanzPay_Backend/src/db/app/payouts.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'No "in transit" reservation and no outbox',
        x: 'Two differences from the textbook flow. The money is debited only when the success webhook arrives, so an INITIATED payout does not reduce "available", and a second payout can pass the balance check. And the Lean call happens inline instead of from an outbox after commit. Fix: post a reserve entry (custody → in transit) in the same transaction as the payout row, then let a worker call the provider.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts', 'kanzPay_Backend/src/modules/seller/seller-custody.service.ts'] },
      { p: 'safegold', k: 'used', h: 'Sell payout keyed by the transaction id',
        x: 'The sell row has a unique idempotency key (Postgres 23505 → re-read and replay, or 409 <code>SELL_IN_PROGRESS</code>), and the Lean payout key is stable: <code>sell-payout:{transaction id}</code>, so a retry can never create a second payout at Lean.',
        f: ['safegold/apps/safegold-service/src/services/sell/sell-payout-idempotency.ts', 'safegold/apps/safegold-service/src/services/gold-sell.service.ts'] }
    ],
    say: 'At KanzPay a payout claims the ledger, inserts a payout row with a unique key, calls SafeGold service with our payout id as the reference and waits for the Lean webhook; I would add an in-transit reservation and an outbox so the balance check sees money already on its way.'
  },
  { // The failure walk
    items: [
      { p: 'kanzpay', k: 'fix', h: 'A timeout can become a double payout',
        x: 'The payout call has no timeout, and any error marks the payout and ledger FAILED. The next cron retries with a new key, <code>cron:ledger:&lt;id&gt;:Date.now()</code>, so if Lean had accepted the first one, the provider cannot dedupe and the seller is paid twice. Fix: treat timeouts and 5xx as UNKNOWN, check status by <code>clientReferenceId</code> before retrying, and keep one stable key per ledger.',
        code: 'catch (err) {\n  if (isTimeoutOr5xx(err)) {\n    await markPayout(id, \'UNKNOWN\');   // reconcile, do not retry blindly\n    return;\n  }\n  await markPayout(id, \'FAILED\');\n}\nconst key = \'custody-payout:ledger:\' + ledgerId; // stable',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Final status from the webhook, finalize is idempotent',
        x: 'The synchronous Lean answer is not trusted as final: the payout stays INITIATED until the webhook. Finalizers return early if already SUCCESS and ignore a late failure after success. The real incident: payouts failed with "destination not found" because the PAY destination from bank verification was used; the fix created a dedicated PAYOUT destination.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts', 'kanzPay_Backend/docs/CRONS.md'] },
      { p: 'safegold', k: 'fix', h: 'A missing route made payout events look delivered',
        x: 'If the immediate <code>merchant.payout.success</code> delivery to KanzPay failed, the outbox worker later claimed the row, had no branch for that type, and marked it COMPLETED. KanzPay payouts looked stuck INITIATED with no error anywhere. Fixed by adding the routes and a routing self-check; the lasting lesson is that unknown types must fail loudly.',
        f: ['safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts', 'safegold/apps/safegold-service/src/jobs/outbox-worker-routing.selfcheck.ts'] },
      { p: 'food', k: 'fix', h: 'Settlement could run twice with two replicas',
        x: 'Fooyum daily settlement guards itself only with an in-process flag, and <code>settlement_ledger_orders.order_id</code> is indexed but not unique. With two instances, both could settle the same orders. Fix: a unique constraint on <code>order_id</code> and a DB lease for the job, like KanzPay\'s cron dispatcher.',
        f: ['Food_app_APIs/src/modules/payments/services/settlement.service.ts', 'Food_app_APIs/src/shared/services/cron-service.ts'] }
    ],
    say: 'Walking KanzPay payouts box by box, the dangerous one is a timeout: today it becomes FAILED and is retried with a fresh key, which can pay twice, so I would model UNKNOWN, reconcile by our reference and keep one stable key. The webhook-confirmed final status and the PAYOUT destination fix are the parts that already work.'
  }
]);
