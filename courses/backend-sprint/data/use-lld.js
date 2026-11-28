/* "In your projects" for the LLD lessons and labs. Format: notes/use-spec.md */

U('sd-lld', [
  { // 1. Reviewing code in the right order
    items: [
      { p: 'kanzpay', k: 'fix', h: 'Money first: the payout retry uses a new key each time',
        x: 'Read the seller custody payout code in the right order and the first question (is the money right?) finds a real bug. If the call to SafeGold for a Lean payout times out, the payout is marked FAILED, and the cron later retries with a <b>new</b> idempotency key built from <code>Date.now()</code>. If Lean had actually accepted the first call, the seller is paid twice. Better: treat a timeout as UNKNOWN, check status by <code>clientReferenceId</code> first, and reuse the same key on retry.',
        flow: ['Custody payout cron', 'KanzPay API', 'safegold-service', 'Lean payout'],
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'],
        code: "// today, on each cron retry\nconst idempotencyKey = 'cron:ledger:' + c.ledgerId + ':' + Date.now();\n// better: one stable key per ledger payout\nconst idempotencyKey = 'cron:ledger:' + c.ledgerId;" },
      { p: 'kanzpay', k: 'used', h: 'Transaction boundary done right in commission recovery',
        x: 'The fourth check is "is a network call inside a transaction?". The overdue commission recovery passes it. Phase 1 locks the seller row with <code>SELECT ... FOR UPDATE</code> and writes all balance changes in one DB transaction with no HTTP. Phase 2 calls SafeGold to reissue the invoice after commit, and is safe to retry. A Jest test proves it does not skim twice if the reissue fails.',
        f: ['kanzPay_Backend/src/modules/seller/seller-commission-recovery.service.ts', 'kanzPay_Backend/src/modules/seller/__tests__/seller-commission-recovery.test.ts'] },
      { p: 'safegold', k: 'fix', h: 'A write outside the lock in completeSession',
        x: '<code>completeSession</code> locks the payment session row and is mostly correct. But inside that transaction it calls <code>paymentRequestService.markPaid</code>, which uses the global <code>db</code>, not <code>tx</code>. So marking the bill PAID is not part of the same commit. The same mistake once caused a self-deadlock (card capture waited on its own row lock until statement timeout), which was fixed by moving it after commit. Fix: pass <code>tx</code> down to every write that must be atomic.',
        f: ['safegold/apps/safegold-service/src/services/payment-session-lifecycle.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Written reviews ranked by severity',
        x: 'He wrote staff-level review documents for KanzPay: a 27-item issue registry with priorities and a phased plan, and a database schema review with scores. Many items are now fixed in code (cron leases, locked recovery, timing-safe HMAC, IBAN encryption, ledger indexes). This is the same order the lesson teaches: correctness and data rules first, style last.',
        f: ['kanzPay_Backend/docs/CRITICS IMPLEMENTATION SUGGECTION.md', 'kanzPay_Backend/docs/DATABASE SCHEMA REVIEW.md'] }
    ],
    say: 'When I review payment code I go money first, then database rules, then concurrency, then transaction boundaries. On KanzPay that order found that our payout retry minted a new idempotency key each time, which could double-pay a seller on a timeout, and I proposed an UNKNOWN state plus a stable key.'
  },
  { // 2. Running a low-level design round
    items: [
      { p: 'safegold', k: 'used', h: 'Interfaces first: one port per gateway capability',
        x: 'In safegold-service the payment gateways were designed interface-first. <code>contracts.ts</code> defines small ports: <code>CheckoutGatewayPort</code>, <code>RefundGatewayPort</code>, <code>PayoutGatewayPort</code>, <code>VerificationGatewayPort</code>. Each PSP (N-Genius, MBME, Lean, TrySpare, VaultsPay) is a class that implements only what it supports, and <code>GatewayResolver</code> picks one. This is exactly the LLD round recipe: nouns, interfaces, then classes.',
        flow: ['Payment session', 'GatewayResolver', 'CheckoutGatewayPort', 'MBME / N-Genius adapter'],
        f: ['safegold/apps/safegold-service/src/payment-gateways/contracts.ts', 'safegold/apps/safegold-service/src/payment-gateways/gateway-resolver.ts'] },
      { p: 'auth', k: 'used', h: 'Ports, adapters and one composition root',
        x: 'Oxy Auth lists its parts as interfaces in <code>src/ports</code> (<code>SessionStore</code>, <code>OtpStore</code>, <code>SmsProvider</code>, <code>UserRepository</code>), implements them in <code>src/adapters</code> (Redis, Postgres, Twilio, MSG91, memory), and wires everything in <code>container.ts</code>. Tests swap in memory adapters, so the suite needs no Redis or Postgres.',
        f: ['oxy-auth/src/container.ts', 'oxy-auth/src/ports/session-store.ts', 'oxy-auth/tests/helpers/test-app.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Requirements in ADRs, then a port, then adapters',
        x: 'For SMS login in TripFolio he first wrote the decision (ADR-0013), then the interface <code>OtpSmsSender</code> with one method <code>sendOtp</code>, then two classes: <code>Msg91OtpSender</code> and <code>ConsoleOtpSender</code>. The tricky parts (abuse limits, races) went into a pure policy function and an advisory-lock guard, each with tests.',
        f: ['tripfolio/apps/api/src/auth/sms/types.ts', 'tripfolio/apps/api/src/auth/sms/index.ts', 'tripfolio/docs/adr/0013-better-auth.md'] },
      { p: 'tripfolio', k: 'could', h: 'Practise the round on the planned expense module',
        x: 'Trips and expenses are not built yet, which makes them a perfect practice LLD. Requirements are in ADR-0010: personal vs shared expenses, roles owner / organiser / member / viewer. Nouns: Trip, Member, Expense, Split, LedgerEntry. Verbs: addExpense, settle. Tricky parts: integer paise, idempotency key on every write, and personal expenses visible only to the owner.',
        f: ['tripfolio/docs/adr/0010-personal-vs-group-expenses.md', 'tripfolio/docs/adr/0011-multi-currency.md'] }
    ],
    say: 'In an LLD round I do what I did for the SafeGold payment gateways: write the requirements, name the interfaces, then the classes. We split gateways into small ports like CheckoutGatewayPort and RefundGatewayPort, so each PSP adapter implements only what it really supports.'
  }
]);

U('lld-oop', [
  { // 1. Class, object and encapsulation
    items: [
      { p: 'tripfolio', k: 'used', h: 'Private fields in the SMS sender classes',
        x: '<code>Msg91OtpSender</code> keeps its config in an ES private field <code>#cfg</code>, so no other code can read the auth key or change the template id after construction. The only thing you can do is call <code>sendOtp</code>. <code>SmsDeliveryError</code> has <code>readonly provider</code> and <code>readonly retryable</code>: data and behaviour packed together, and nobody can flip them later.',
        f: ['tripfolio/apps/api/src/auth/sms/msg91.ts', 'tripfolio/apps/api/src/auth/sms/types.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Money as a protected value',
        x: 'TripFolio money is a value object: <code>{ readonly minor: bigint; readonly currency: string }</code>. You cannot edit it in place. <code>add</code> and <code>subtract</code> refuse to mix currencies and throw a <code>TypeError</code>. The rule (never add INR to USD) lives with the data, not in every caller.',
        f: ['tripfolio/packages/domain/src/money/money.ts'],
        code: "function add(a, b) {\n  assertSameCurrency(a, b);\n  return { minor: a.minor + b.minor, currency: a.currency };\n}" },
      { p: 'kanzpay', k: 'fix', h: 'Invoice balance has no single owner',
        x: 'In KanzPay the open commission invoice row (<code>seller_commission_invoice_state</code>) is changed from more than one place. <code>applySellerCommissionPayment</code> reads it and writes a computed value back with no lock, while card recovery changes the same row under a lock. Because no one object owns the rules, one update can overwrite the other. Better: one invoice module that is the only writer, applying every change inside a locked transaction or as <code>SET paid = paid + x</code>.',
        f: ['kanzPay_Backend/src/modules/seller/seller-commission-invoice.service.ts'] },
      { p: 'auth', k: 'used', h: 'Secrets kept out of the session object',
        x: 'In Oxy Auth the refresh-token hash is stored in its own Redis keyspace, not on the <code>AuthSession</code> object. The comment says why: so it can never ride along when a controller returns a session to a client. That is encapsulation for safety: hide what callers should not touch.',
        f: ['oxy-auth/src/ports/session-store.ts', 'oxy-auth/src/adapters/redis/session-store.redis.ts'] }
    ],
    say: 'In TripFolio Money is an immutable value object that refuses to mix currencies, so the rule lives with the data. In KanzPay I can show the opposite: the invoice balance is written from two places without one owner, which is how a lost update can happen, and I would fix it by giving the row a single locked writer.'
  },
  { // 2. Abstraction and interfaces
    items: [
      { p: 'safegold', k: 'used', h: 'CheckoutGatewayPort hides five PSPs',
        x: 'The payment session code in safegold-service only knows two methods: create a checkout session and get the payment status. Whether that is an N-Genius hosted page, an MBME page or a Lean bank intent is hidden behind the interface. Each adapter also maps the PSP raw status into our own <code>PAYMENT_STATUS</code> values.',
        f: ['safegold/apps/safegold-service/src/payment-gateways/contracts.ts', 'safegold/apps/safegold-service/src/payment-gateways/payment-status.ts'],
        code: "interface CheckoutGatewayPort {\n  createCheckoutSession(dto): Promise<CheckoutSessionResult>;\n  getPaymentStatus(providerOrderRef): Promise<NormalizedPaymentStatus>;\n}" },
      { p: 'auth', k: 'used', h: 'SessionStore: Redis in prod, memory in tests',
        x: 'Oxy Auth services depend on <code>SessionStore</code>, an interface named after its role. Production uses <code>RedisSessionStore</code>; tests use the in-memory one. The session service never imports Redis.',
        f: ['oxy-auth/src/ports/session-store.ts', 'oxy-auth/src/adapters/memory/session-store.memory.ts'] },
      { p: 'tripfolio', k: 'used', h: 'OtpGuard: four methods, details hidden',
        x: 'Better Auth hooks call an <code>OtpGuard</code> with four methods: <code>reserveSend</code>, <code>checkVerify</code>, <code>recordVerifyFailure</code>, <code>recordVerifySuccess</code>. Advisory locks, SQL and trusted networks are hidden inside <code>createOtpGuard(db)</code>.',
        f: ['tripfolio/apps/api/src/auth/otp-guard.ts'] }
    ],
    say: 'In safegold-service the payment code talks to a CheckoutGatewayPort, not to N-Genius or MBME, so adding a PSP means one new adapter and the session logic never changes.'
  },
  { // 3. Inheritance vs composition
    items: [
      { p: 'safegold', k: 'used', h: 'SafeGold SDK built from parts',
        x: 'The SafeGold SDK is composition all the way down. <code>SafeGoldHttpClient</code> holds a crypto helper and an auth client; resource clients such as <code>SafeGoldTransactionClient</code> receive the HTTP client in their constructor. To change encryption or token logic you swap one part; no parent class to break.',
        flow: ['SafeGoldTransactionClient', 'SafeGoldHttpClient', 'SafeGoldAuthClient + SafeGoldCrypto', 'SafeGold UAE'],
        f: ['safegold/packages/safegold-sdk/src/http/SafeGoldHttpClient.ts', 'safegold/packages/safegold-sdk/src/clients/SafeGoldTransactionClient.ts'] },
      { p: 'safegold', k: 'used', h: 'Inheritance kept for errors only',
        x: 'The one place inheritance fits is the error family: <code>SafeGoldError</code> is the base, with <code>SafeGoldApiError</code>, <code>SafeGoldAuthError</code>, <code>SafeGoldCryptoError</code>, <code>SafeGoldWithdrawalError</code>. A true "is a" relation, shallow, and callers can catch the base.',
        f: ['safegold/packages/safegold-sdk/src/errors/SafeGoldErrors.ts'] },
      { p: 'auth', k: 'used', h: 'SMS fallback by wrapping, not subclassing',
        x: '<code>RoutingSmsProvider</code> holds two providers (Twilio SMS and WhatsApp) and falls back from one to the other on error. It is a "has a" design: any <code>SmsProvider</code> can be plugged in, and no provider class inherits from another.',
        f: ['oxy-auth/src/adapters/sms/routing-sms-provider.ts'] }
    ],
    say: 'I prefer composition: the SafeGold SDK client is built from a transport, an auth client and a crypto helper passed in through constructors. The only inheritance we keep is a shallow error hierarchy, where "is a" is genuinely true.'
  },
  { // 4. Polymorphism
    items: [
      { p: 'food', k: 'used', h: 'One calculate() call, six discount types',
        x: 'In the Food app each discount type (percentage, flat, BOGO, combo, free item, free delivery) is an object with the same <code>calculate(ctx)</code> method. A <code>Map</code> from type to strategy picks the right one. The caller just calls <code>calculate</code>; no switch on type.',
        f: ['Food_app_APIs/src/modules/offers/strategies/index.ts', 'Food_app_APIs/src/modules/offers/offers.types.ts'] },
      { p: 'safegold', k: 'used', h: 'Side effects per payment purpose',
        x: 'When a payment succeeds, safegold-service looks up the payment request <code>purpose</code> (GOLD_BUY, GOLD_DELIVERY, SELLER_AUTO_GOLD) in <code>SideEffectRegistry</code> and calls <code>handler.execute(context)</code>. Each handler is its own class.',
        f: ['safegold/apps/safegold-service/src/services/webhook-side-effects/side-effect.registry.ts', 'safegold/apps/safegold-service/src/services/webhook-side-effects/index.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Webhook dispatch is a long if-chain',
        x: '<code>processOxyWebhook</code> in KanzPay checks <code>eventName === ...</code> one branch after another (commission.accrue, payment.success, gold.buy.confirmed, merchant.payout.*, split.*). Every new SafeGold event edits this 780-line file. Better: a <code>Map&lt;eventName, handler&gt;</code> like the SafeGold side-effect registry, one small handler per event.',
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts'] }
    ],
    say: 'Our Food offers engine uses polymorphism: six discount strategies share one calculate method and a map picks one. In KanzPay the webhook dispatcher is still an if-chain on event name, and I would move it to a handler registry like the one we already have in safegold-service.'
  },
  { // 5. Reading and drawing a class diagram
    items: [
      { p: 'safegold', k: 'could', h: 'Draw the gateway layer as a diagram',
        x: 'A great whiteboard exercise from real code: boxes for the four port interfaces; <code>NGeniusCheckoutAdapter</code> and <code>MbmeCheckoutAdapter</code> with hollow-triangle arrows to <code>CheckoutGatewayPort</code>; <code>LeanGatewayAdapter</code> with arrows to Checkout, Payout and Refund ports; <code>GatewayResolver</code> with dashed "uses" arrows to the ports.',
        f: ['safegold/apps/safegold-service/src/payment-gateways/contracts.ts', 'safegold/apps/safegold-service/src/payment-gateways/gateway-resolver.ts'] },
      { p: 'auth', k: 'could', h: 'Oxy Auth: composition diamonds',
        x: 'Draw <code>SessionService</code> with a filled-diamond "has a" to <code>SessionStore</code> and <code>TokenService</code>; <code>RedisSessionStore</code> and the memory store implement <code>SessionStore</code>; <code>container.ts</code> is the one box that creates them all.',
        f: ['oxy-auth/src/services/session-service.ts', 'oxy-auth/src/container.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Diagram the planned expense model',
        x: 'From ADR-0010: Trip has many Members (with a role) and many Expenses; an Expense has a visibility (personal or shared) and, only if shared, many Splits; LedgerEntry is append-only. Drawing it before coding shows the rule "personal expenses have no splits" at a glance.',
        f: ['tripfolio/docs/adr/0010-personal-vs-group-expenses.md'] }
    ],
    say: 'I can draw the safegold-service gateway layer from memory: four small port interfaces, one adapter per PSP implementing only the ports it supports, and a resolver that depends on the ports, not the classes.'
  }
]);

U('lld-solid', [
  { // 1. S: Single responsibility
    items: [
      { p: 'tripfolio', k: 'used', h: 'Decide in one place, do I/O in another',
        x: 'TripFolio splits the OTP abuse logic into two pieces with one job each. <code>decideOtpSend</code> in <code>packages/domain</code> only decides (it takes history and <code>now</code>, returns allowed or a reason). <code>otp-guard.ts</code> only loads rows, takes locks and writes the result. Change a limit: edit the policy. Change SQL: edit the guard.',
        f: ['tripfolio/packages/domain/src/auth/otp-policy.ts', 'tripfolio/apps/api/src/auth/otp-guard.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'payments.service.ts does too many jobs',
        x: 'KanzPay <code>payments.service.ts</code> is about 1,800 lines. It lists payment requests, enriches them with store and buyer names, checks access scope, builds gift estimates, handles cancel/expire/reject and creates payment requests. That is many reasons to change in one file. Better split: <code>PaymentRequestQuery</code> (list + enrich), <code>PaymentRequestAccess</code> (scope rules, already partly in <code>payments-scope.ts</code>), <code>GiftEstimator</code>, <code>PaymentRequestCommands</code>.',
        f: ['kanzPay_Backend/src/modules/payments/payments.service.ts', 'kanzPay_Backend/src/modules/payments/payments-scope.ts'] },
      { p: 'safegold', k: 'fix', h: 'God services in safegold-service',
        x: '<code>user.service.ts</code> (about 2,100 lines) mixes balances, rates cache, portfolio and KYC sync; <code>payment-request.service.ts</code> is about 2,000 lines. The rates cache with stale-while-revalidate is a good piece that deserves its own small module (<code>GoldRatesProvider</code>).',
        f: ['safegold/apps/safegold-service/src/services/user.service.ts', 'safegold/apps/safegold-service/src/services/payment-request.service.ts'] },
      { p: 'food', k: 'fix', h: 'storage.ts is a 3,900-line god object',
        x: 'Food <code>src/shared/services/storage.ts</code> holds data access for many domains. The offers module shows the better way already: <code>offers.repository.ts</code>, <code>offers.usage.repository.ts</code>, strategies and rules each have one job.',
        f: ['Food_app_APIs/src/shared/services/storage.ts', 'Food_app_APIs/src/modules/offers/offers.usage.repository.ts'] }
    ],
    say: 'In TripFolio I kept a pure policy function that only decides and a guard that only does I/O, so each has one reason to change. In KanzPay our payments service grew to 1,800 lines with listing, enrichment, access and gift logic, and I would split it along those lines.'
  },
  { // 2. O: Open for extension, closed for modification
    items: [
      { p: 'food', k: 'used', h: 'Add an offer rule without touching old ones',
        x: 'The Food offer eligibility chain is a frozen array <code>RULE_REGISTRY</code> of small rule objects (status, date window, min order, usage limit...). The file comment says it: registering a rule there is the only step needed, no existing file changes. Discount strategies work the same way.',
        f: ['Food_app_APIs/src/modules/offers/rules/index.ts', 'Food_app_APIs/src/modules/offers/strategies/index.ts'] },
      { p: 'kanzpay', k: 'used', h: 'New cron = one entry in CRON_JOBS',
        x: 'KanzPay crons are a catalog: each <code>CronJobDef</code> has a <code>jobKey</code>, env expression, fallback and <code>run</code>. The DB-leased dispatcher reads the list. Adding a job means adding one entry; the dispatcher code does not change.',
        f: ['kanzPay_Backend/src/modules/cron/cron-catalog.ts', 'kanzPay_Backend/src/modules/cron/cron-schedule.service.ts'] },
      { p: 'safegold', k: 'fix', h: 'GatewayResolver: an if-chain per capability',
        x: '<code>resolveCheckout</code>, <code>resolveRefund</code> and others are <code>if (provider === ...)</code> chains, so a new PSP means editing several methods. A registry fixes it: <code>Map&lt;PaymentProvider, () =&gt; CheckoutGatewayPort&gt;</code> filled once, with the lazy creation kept.',
        f: ['safegold/apps/safegold-service/src/payment-gateways/gateway-resolver.ts'],
        code: "const checkout = new Map([\n  ['ngenius', () => new NGeniusCheckoutAdapter()],\n  ['mbme', () => new MbmeCheckoutAdapter()],\n]);\nfunction resolveCheckout(p) {\n  const make = checkout.get(p);\n  if (!make) throw new NotSupportedError('checkout', p);\n  return make();\n}" }
    ],
    say: 'Our Food offers engine is open-closed by design: each eligibility rule and discount type is its own file registered in one array. In safegold-service the gateway resolver is still an if-chain, which I would turn into a provider registry.'
  },
  { // 3. L: Liskov substitution
    items: [
      { p: 'safegold', k: 'used', h: 'Refuse at resolve time, not inside the adapter',
        x: 'A PSP that cannot refund does not implement a fake <code>createRefund</code> that throws. Instead <code>GatewayResolver.resolveRefund</code> throws <code>NotSupportedError</code> before any adapter is returned. So every object you get back as a <code>RefundGatewayPort</code> really can refund: callers are never surprised.',
        f: ['safegold/apps/safegold-service/src/payment-gateways/gateway-resolver.ts', 'safegold/apps/safegold-service/src/payment-gateways/contracts.ts'] },
      { p: 'safegold', k: 'fix', h: 'A cast that skips the substitution check',
        x: '<code>resolveVerification</code> returns <code>this.tryspareCheckout as unknown as VerificationGatewayPort</code>. The compiler no longer proves that the TrySpare adapter fulfils the contract. Fix: declare <code>implements CheckoutGatewayPort, VerificationGatewayPort</code> on the class and drop the cast.',
        f: ['safegold/apps/safegold-service/src/payment-gateways/gateway-resolver.ts', 'safegold/apps/safegold-service/src/payment-gateways/tryspare/tryspare-checkout.adapter.ts'] },
      { p: 'tripfolio', k: 'fix', h: 'A sender that silently sends nowhere',
        x: 'On TripFolio staging, <code>createOtpSender</code> builds <code>ConsoleOtpSender({ print: NODE_ENV === "development" })</code>. Staging runs with <code>NODE_ENV=production</code>, so codes are neither sent nor printed. It obeys the interface but breaks what callers expect from an <code>OtpSmsSender</code> (the code reaches someone). Fix: print when <code>DEPLOY_ENV=staging</code>, or use MSG91 there.',
        f: ['tripfolio/apps/api/src/auth/sms/index.ts', 'tripfolio/apps/api/src/auth/sms/console.ts'] }
    ],
    say: 'In safegold-service a PSP that cannot refund is rejected when the refund port is resolved, so every RefundGatewayPort we hand out really refunds; I would also remove one unsafe cast where the TrySpare adapter is treated as a verification port.'
  },
  { // 4. I: Interface segregation
    items: [
      { p: 'safegold', k: 'used', h: 'Small ports per capability',
        x: 'Card PSPs like N-Genius and MBME implement only <code>CheckoutGatewayPort</code> (and a separate refund adapter). They do not have to stub payout or bank verification methods they cannot do.',
        f: ['safegold/apps/safegold-service/src/payment-gateways/contracts.ts', 'safegold/apps/safegold-service/src/payment-gateways/ngenius/ngenius-checkout.adapter.ts'] },
      { p: 'safegold', k: 'fix', h: 'The legacy fat PaymentGatewayPort is still there',
        x: '<code>PaymentGatewayPort</code> has about ten methods (tokens, customers, destinations, bank verification, intents, payouts, webhook parsing, Lean sessions). <code>LeanGatewayAdapter</code> still implements it next to the new small ports. New code should depend only on the small ports; then the fat one can be deleted.',
        f: ['safegold/apps/safegold-service/src/payment-gateways/lean/lean-adapter.ts'] },
      { p: 'auth', k: 'used', h: 'SessionStore and OtpStore stay separate',
        x: 'Oxy Auth does not have one "RedisStore" interface for everything. <code>SessionStore</code> and <code>OtpStore</code> are separate ports, so the OTP service fake in tests needs only OTP methods.',
        f: ['oxy-auth/src/ports/otp-store.ts', 'oxy-auth/src/ports/session-store.ts'] }
    ],
    say: 'We split the safegold-service gateway contract into checkout, refund, payout and verification ports, so card PSPs implement only checkout. A legacy ten-method port still exists for Lean, and the next step is to move callers off it and delete it.'
  },
  { // 5. D: Dependency inversion
    items: [
      { p: 'tripfolio', k: 'used', h: 'Everything wired by hand in server.ts',
        x: 'TripFolio <code>server.ts</code> is the composition root: <code>loadEnv()</code>, <code>createDb</code>, <code>createOtpSender(env)</code>, <code>createAuth({ env, db, sms, otpGuard, log })</code>, <code>buildApp</code>. Auth code depends on the <code>OtpSmsSender</code> interface, and tests pass a fake. Even <code>Msg91OtpSender</code> takes an injectable <code>fetchImpl</code>.',
        flow: ['server.ts', 'createAuth(deps)', 'OtpSmsSender port', 'MSG91 or console'],
        f: ['tripfolio/apps/api/src/server.ts', 'tripfolio/apps/api/test/helpers.ts', 'tripfolio/apps/api/src/auth/sms/msg91.ts'] },
      { p: 'auth', k: 'used', h: 'container.ts picks real adapters',
        x: 'Oxy Auth services receive their stores and providers as constructor arguments. <code>container.ts</code> chooses Redis, Postgres, Twilio or MSG91 from env; tests build the same services with memory adapters.',
        f: ['oxy-auth/src/container.ts', 'oxy-auth/tests/helpers/test-app.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Modules import db and env directly',
        x: 'Most KanzPay services <code>import { db } from "db/client"</code> and read env themselves. That is why Jest tests use <code>jest.mock("../../../db/client.js")</code>. A small step towards DIP already exists: <code>postCustodyEntry(input, client = globalDb)</code> accepts a DB client, so it can join a transaction. Doing the same for the SafeGold client would allow fakes for payout tests.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody.service.ts', 'kanzPay_Backend/src/db/client.ts'] }
    ],
    say: 'In TripFolio and Oxy Auth all dependencies are passed in from one composition root, so tests run with fakes and no network. KanzPay uses module singletons for the database, which forces module mocking, and I would inject the SafeGold client the way postCustodyEntry already accepts a DB client.'
  }
]);

U('lld-patterns-a', [
  { // 1. Factory
    items: [
      { p: 'tripfolio', k: 'used', h: 'createOtpSender picks the SMS class',
        x: '<code>createOtpSender(env)</code> switches on <code>SMS_PROVIDER</code> and returns an <code>OtpSmsSender</code>: MSG91 or console. Callers never write <code>new Msg91OtpSender</code>. The comment says how to extend: add a 2Factor class and one case.',
        f: ['tripfolio/apps/api/src/auth/sms/index.ts'] },
      { p: 'safegold', k: 'used', h: 'GatewayResolver creates adapters lazily',
        x: 'The resolver builds each PSP adapter on first use with a lazy getter. The code comment explains a real bug it avoids: in ESM, imports run before <code>dotenv</code> loads, so an adapter created at import time read empty env keys like <code>NGENIUS_API_KEY</code>.',
        f: ['safegold/apps/safegold-service/src/payment-gateways/gateway-resolver.ts'] },
      { p: 'auth', k: 'used', h: 'SMS provider chosen in the container',
        x: 'Oxy Auth decides in <code>container.ts</code> whether the <code>SmsProvider</code> is AWS SNS, Twilio, MSG91, the routing provider or the mock, and fails at boot with a clear message if config is missing (<code>requireTwilio</code>, <code>requireMsg91</code>).',
        f: ['oxy-auth/src/container.ts'] }
    ],
    say: 'TripFolio has a tiny factory, createOtpSender, that returns MSG91 or a console sender from env, and safegold-service creates PSP adapters lazily in a resolver, which also fixed a real bug where adapters read env before dotenv had loaded.'
  },
  { // 2. Builder
    items: [
      { p: 'tripfolio', k: 'used', h: 'Env is built and validated once',
        x: 'TripFolio does the "check the whole object once" part of a builder with Zod: <code>loadEnv()</code> parses every variable, applies cross-field rules in <code>superRefine</code> (Google id and secret together, https in production, <code>TRUST_PROXY_HOPS</code> required in prod) and returns one typed <code>Env</code>. Invalid combinations never reach the app, and errors never print secret values.',
        f: ['tripfolio/apps/api/src/config/env.ts', 'tripfolio/apps/api/test/env.test.ts'] },
      { p: 'kanzpay', k: 'could', h: 'A builder for payment request metadata',
        x: 'Before KanzPay creates a payment request on safegold-service it adds pieces step by step: acceptance metadata, gift estimates (<code>stamp-gift-estimates.ts</code>), plan tier, expiry, VAT and POS checks. Today these are scattered function calls in <code>createPaymentRequest</code>. A <code>PaymentRequestDraft</code> builder with <code>withGiftEstimates()</code>, <code>withExpiry()</code> and a final <code>build()</code> that checks the whole payload would make the order and the rules visible.',
        f: ['kanzPay_Backend/src/modules/payments/payments.service.ts', 'kanzPay_Backend/src/modules/payments/stamp-gift-estimates.ts'] },
      { p: 'safegold', k: 'used', h: 'Options object instead of a builder',
        x: 'For checkout, safegold-service passes one <code>CreateCheckoutSessionDTO</code> object with optional fields (<code>merchantUserId</code>, <code>isSaveCard</code>, <code>savedCard</code>, <code>channel</code>). In TypeScript an options object is often enough; a builder pays off only when invalid combinations need checking.',
        f: ['safegold/apps/safegold-service/src/payment-gateways/contracts.ts'] }
    ],
    say: 'In TripFolio the env config is validated as a whole once at boot with Zod, which is the useful core of the builder idea. In KanzPay I would use a real builder for payment-request metadata, because gift estimates, expiry and plan checks are added step by step today.'
  },
  { // 3. Singleton
    items: [
      { p: 'kanzpay', k: 'fix', h: 'Redis singleton that never reconnects',
        x: 'KanzPay keeps one Redis client per process in module scope with a shared <code>connectPromise</code> (connect once, everyone awaits the same promise). Good idea, one gap: <code>reconnectStrategy</code> is off, and after a connection drops <code>connectPromise</code> still holds the old resolved promise, so <code>getRedis()</code> keeps returning a closed client until restart. Fix: reset <code>connectPromise</code> on <code>end</code>/<code>error</code>, or allow reconnects.',
        f: ['kanzPay_Backend/src/services/redis/client.ts'] },
      { p: 'safegold', k: 'used', h: 'getSafeGoldStack: one SDK per process',
        x: '<code>getSafeGoldStack()</code> creates the SafeGold SDK stack (crypto, auth, HTTP, resource clients) on first call and returns the same one after. Remember it is one per process: PM2 runs two API processes and one worker, so there are three stacks and three token caches.',
        f: ['safegold/apps/safegold-service/src/utils/safegold.client.ts', 'safegold/ecosystem.config.cjs'] },
      { p: 'tripfolio', k: 'used', h: 'No hidden singletons, one root',
        x: 'TripFolio avoids global singletons: the pool, auth and SMS sender are created once in <code>server.ts</code> and passed down. Only one tiny module cache exists (<code>exponentCache</code> for currency digits).',
        f: ['tripfolio/apps/api/src/server.ts', 'tripfolio/packages/domain/src/money/money.ts'] }
    ],
    say: 'Node modules are already singletons per process; KanzPay uses that for its Redis client, and I found it keeps a closed client forever after a drop because the cached connect promise is never reset.'
  },
  { // 4. Adapter
    items: [
      { p: 'kanzpay', k: 'used', h: 'oxy-auth-client: HTTP adapter with error mapping',
        x: 'KanzPay never calls Oxy Auth with raw fetch in handlers. <code>oxy-auth-client.ts</code> wraps every call: 5 s timeout with <code>AbortController</code>, an AbortError becomes 503 "timed out", other failures become our <code>HttpError</code> with an i18n key, and the upstream envelope is unwrapped.',
        flow: ['Buyer app', 'KanzPay API', 'oxy-auth-client adapter', 'Oxy Auth'],
        f: ['kanzPay_Backend/src/services/oxy-auth-client.ts', 'kanzPay_Backend/src/common/http-error.ts'] },
      { p: 'safegold', k: 'used', h: 'PSP statuses translated at the edge',
        x: 'Each PSP has its own words (N-Genius CAPTURED, PURCHASED; Lean ACCEPTED_BY_BANK). <code>payment-status.ts</code> maps them into one internal <code>PAYMENT_STATUS</code> set, and the file says all service code must branch on these, never on raw PSP strings.',
        f: ['safegold/apps/safegold-service/src/payment-gateways/payment-status.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Fastify to Fetch adapter for Better Auth',
        x: 'Better Auth expects a standard Fetch <code>Request</code>. <code>toFetchRequest()</code> converts the Fastify request, and also deletes any client-sent <code>x-tripfolio-client-ip</code> and sets it from the trusted <code>request.ip</code>. The response is copied back, including multiple <code>Set-Cookie</code> headers.',
        f: ['tripfolio/apps/api/src/http/auth-routes.ts'] }
    ],
    say: 'Vendor quirks stay inside adapters: in safegold-service every PSP status is mapped to one internal status set, and in KanzPay the Oxy Auth client turns timeouts and upstream errors into our own HttpError codes.'
  },
  { // 5. Decorator
    items: [
      { p: 'kanzpay', k: 'used', h: 'Middleware factories wrap routes',
        x: '<code>requireRole([...])</code>, <code>requireAmr(["pin"])</code> and <code>validate(schema)</code> return configured middleware that runs before the handler and can stop it. Same idea as a decorator: add behaviour around the route without editing it.',
        f: ['kanzPay_Backend/src/common/middlewares/auth.middleware.ts', 'kanzPay_Backend/src/common/middlewares/validate.middleware.ts'] },
      { p: 'safegold', k: 'used', h: 'pspCall wraps every PSP request',
        x: '<code>pspCall(provider, axiosPromise)</code> wraps each PSP call: it classifies "PSP did not answer" (timeout, no response, 5xx) as <code>PspTransportError</code> and tells observers (<code>observePspCalls</code>) so the circuit breaker can count failures. The adapters stay simple.',
        f: ['safegold/apps/safegold-service/src/payment-gateways/psp-errors.ts'] },
      { p: 'kanzpay', k: 'could', h: 'Add a timeout decorator to the SafeGold client',
        x: '<code>callPaymentService</code> in KanzPay has no timeout. A wrapper <code>withTimeout(withRetryForGets(callPaymentService))</code> would add an <code>AbortSignal.timeout</code> per call class and retry only safe GETs, without touching each of the many client functions.',
        f: ['kanzPay_Backend/src/services/payment/payment-requests.client.ts', 'kanzPay_Backend/src/services/payment/payment-service-http.ts'] },
      { p: 'tripfolio', k: 'used', h: 'OTP hashing as a transparent wrapper',
        x: 'TripFolio hashes OTP codes without changing Better Auth: a <code>databaseHooks.verification.create.before</code> hook replaces the code with an HMAC, and the verify hook hashes the submitted code. The library works as before; storage is wrapped.',
        f: ['tripfolio/apps/api/src/auth/auth.ts', 'tripfolio/apps/api/src/auth/otp-hash.ts'] }
    ],
    say: 'In safegold-service every PSP call goes through a pspCall wrapper that classifies transport failures and feeds the circuit breaker; in KanzPay I would add the same kind of wrapper for timeouts on calls to the payment service, which today have none.'
  },
  { // 6. Facade
    items: [
      { p: 'kanzpay', k: 'used', h: 'Seller enforcement facade',
        x: 'Webhook code calls <code>clearDelinquencyAndRestore(sellerProfileId)</code> from <code>seller-enforcement.facade.ts</code>. Behind it, the enforcement service restores the plan, then a push template is built and queued. The webhook does not know those steps.',
        f: ['kanzPay_Backend/src/modules/seller/seller-enforcement.facade.ts', 'kanzPay_Backend/src/modules/seller/seller-enforcement.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'KanzPay API as a facade for the apps',
        x: 'The buyer app and the Flutter seller app call one API. KanzPay talks to safegold-service and Oxy Auth for them, adds store names and gift data, and translates errors. That backend-for-frontend is a facade over several services.',
        flow: ['Seller app', 'KanzPay API', 'safegold-service + Oxy Auth'],
        f: ['kanzPay_Backend/src/modules/payments/payments.service.ts', 'kanzPay_Backend/src/services/payment/payment-requests.client.ts'] },
      { p: 'safegold', k: 'used', h: 'One entry point to the SafeGold SDK',
        x: '<code>getSafeGoldStack()</code> hides the crypto, token, transport and resource clients behind one call. Services just use <code>stack.transactions.buyConfirm(...)</code>.',
        f: ['safegold/apps/safegold-service/src/utils/safegold.client.ts'] }
    ],
    say: 'KanzPay is a facade for our mobile apps over safegold-service and Oxy Auth, and inside it the seller-enforcement facade gives webhook code one call to restore a seller. The risk is that a facade grows business rules, which is happening in our payments service.'
  }
]);

U('lld-patterns-b', [
  { // 1. Strategy
    items: [
      { p: 'kanzpay', k: 'used', h: 'Commission collection mode chosen per payment',
        x: 'How KanzPay collects its commission depends on how the money moved. <code>commission-collection.config.ts</code> maps the gateway and SafeGold\'s <code>fundsRouting</code> hint to one of three modes: <code>SELLER_BILLED</code> (bank A2A, invoice the seller later), <code>DEDUCTED_AT_SOURCE</code> (card money in platform custody), <code>PSP_MANAGED</code> (MBME splits at source). The accrual code asks for the mode and follows it.',
        flow: ['payment.success webhook', 'resolveCollectionModeFromPayment', 'SELLER_BILLED / DEDUCTED / PSP_MANAGED', 'commission ledger row'],
        f: ['kanzPay_Backend/src/modules/seller/commission-collection.config.ts', 'kanzPay_Backend/src/modules/seller/commission-accrual.service.ts'] },
      { p: 'safegold', k: 'used', h: 'PSP routing with injected rules',
        x: '<code>chooseProvider</code> in safegold-service picks the PSP for a rail (card: MBME or N-Genius; bank: Lean or TrySpare). It is pure: <code>isAvailable</code> (circuit breaker) and eligibility checks are passed in as functions, so the choosing algorithm can be tested without a database.',
        f: ['safegold/apps/safegold-service/src/services/checkout-routing.service.ts'] },
      { p: 'safegold', k: 'used', h: 'Gold price trend strategies',
        x: 'The gold trend chart can compare against the period open, the previous close or a rolling 24 hours. Each is a small <code>TrendResolver</code> object (<code>periodOpenStrategy</code>, <code>prevCloseStrategy</code>, <code>rolling24hStrategy</code>) chosen by config.',
        f: ['safegold/apps/safegold-service/src/modules/market-data/trend-strategy.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Split methods as strategies over one allocate()',
        x: 'BRD lists equal, exact, percentage and shares splits. Each can be a tiny strategy that only turns user input into weights, then calls the built <code>allocate(total, weights)</code>. The rounding rule stays in one place.',
        f: ['tripfolio/packages/domain/src/money/split.ts'] }
    ],
    say: 'In KanzPay the commission collection mode is a strategy chosen per payment from the gateway and SafeGold funds-routing hint: billed later, deducted at source, or managed by the PSP. The accrual code does not care which one it gets.'
  },
  { // 2. Observer
    items: [
      { p: 'safegold', k: 'used', h: 'Outbox fan-out to every consumer app',
        x: 'When something happens in safegold-service (payment.success, gold.buy.confirmed, merchant.payout.success), it writes an outbox row. The worker sends it to every subscriber listed in <code>webhook_consumers</code> (KanzPay API, Food app...) with an HMAC <code>X-Webhook-Signature</code>. The payment code does not know who listens.',
        flow: ['PSP webhook', 'safegold-service', 'outbox_events', 'KanzPay API + Food API'],
        f: ['safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts', 'safegold/apps/safegold-service/src/webhooks/gold.event.dispatcher.ts'] },
      { p: 'safegold', k: 'used', h: 'observePspCalls feeds the breaker',
        x: '<code>psp-errors.ts</code> lets other code subscribe with <code>observePspCalls(fn)</code>. The PSP health service listens and counts failures, so the error file never imports the database.',
        f: ['safegold/apps/safegold-service/src/payment-gateways/psp-errors.ts', 'safegold/apps/safegold-service/src/services/psp-health.service.ts'] },
      { p: 'food', k: 'used', h: 'Socket.IO rooms per order',
        x: 'Food sends <code>order:status_changed</code> to the room <code>order:{orderId}</code>. Buyer, seller and driver sockets that joined that room all get it. Gap: no Redis adapter, so this only reaches sockets on the same process.',
        f: ['Food_app_APIs/src/shared/services/socket.ts', 'Food_app_APIs/REALTIME_ORDERS_ARCHITECTURE.md'] },
      { p: 'kanzpay', k: 'could', h: 'Emit KanzPay\'s own domain events',
        x: 'KanzPay listens to SafeGold events but does not publish its own. A <code>commission.accrued</code> or <code>custody.entry.posted</code> event written to an outbox in the same transaction as the ledger insert would let push, analytics and reconciliation subscribe instead of being called inline from <code>processOxyWebhook</code>.',
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts'] }
    ],
    say: 'safegold-service is an observer system across services: it writes events to an outbox and fans them out with HMAC to every registered consumer, so KanzPay and the Food app subscribe without the payment code knowing about them.'
  },
  { // 3. State
    items: [
      { p: 'kanzpay', k: 'used', h: 'Ledger settlement state guarded in SQL',
        x: 'A commission ledger row moves <code>settlement_status</code>: null → CLAIMED → PAID, or FAILED and back to CLAIMED for a retry. The claim is one conditional <code>UPDATE ... WHERE status = DEDUCTED AND (settlement_status IS NULL OR = FAILED ...) RETURNING id</code>. If no row comes back, the transition is not allowed.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts', 'kanzPay_Backend/src/db/app/seller-commission-ledgers.ts'] },
      { p: 'safegold', k: 'fix', h: 'Gold transaction states without a guard',
        x: '<code>sg_transactions</code> has 13 statuses (PENDING, COMPLETED, SAFEGOLD_TIMEOUT, REFUND_PENDING...). They change through scattered <code>updateTransaction</code> calls with no "from" check, so a late event could move COMPLETED back. Fix: a transition table and <code>UPDATE ... WHERE status = ANY(:allowedFrom)</code>.',
        f: ['safegold/apps/safegold-service/src/db/safegold/schema.ts', 'safegold/apps/safegold-service/src/services/gold-buy.service.ts'] },
      { p: 'food', k: 'fix', h: 'Order moves to PREPARING without checking the old state',
        x: 'In the Food seller app, <code>routeOrderToKitchen</code> calls <code>storage.updateOrder(order.id, { status: PREPARING })</code> with no <code>WHERE status = ORDER_CONFIRMED</code>. Two taps or a cancel at the same moment can still flip a cancelled order to preparing. It does log <code>fromStatus</code> and <code>toStatus</code> as an order event, which is good.',
        f: ['Food_app_APIs/src/modules/sellers/controllers/seller-orders.controller.ts', 'Food_app_APIs/src/shared/utils/constants.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Trip lifecycle as a state machine',
        x: 'BRD lists trip states Draft → Planned → Scheduled → Active → Completed → Archived, and the database rule says CHECK constraints for state machines. A transition map in <code>packages/domain</code> plus a guarded UPDATE would be the planned design.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md', 'tripfolio/.claude/rules/database.md'] }
    ],
    say: 'In KanzPay the payout claim is a state transition guarded in SQL, a conditional UPDATE that returns no row if the ledger is not in an allowed state. Where we did not do that, like the Food kitchen status and SafeGold gold transactions, a late or double event can move a record backwards.'
  },
  { // 4. Command
    items: [
      { p: 'safegold', k: 'used', h: 'Outbox rows are commands',
        x: 'A refund in safegold-service is not called directly. A row <code>REFUND_REQUESTED</code> with its payload is written to <code>outbox_events</code> in the same transaction as the status change. The worker claims it, runs it, and records attempts. The request became an object that can wait, be retried and be inspected.',
        f: ['safegold/apps/safegold-service/src/repositories/outbox-events.repository.ts', 'safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Push notification as a stored command',
        x: 'KanzPay writes a <code>notifications</code> row first (with a unique <code>dedupe_key</code>), then delivers it. Delivery is claimed with a conditional update on <code>attempt_count</code>, so two callers cannot send it twice. The id makes executing it twice safe.',
        f: ['kanzPay_Backend/src/services/push/notification-outbox.ts', 'kanzPay_Backend/src/db/app/notifications.ts'] },
      { p: 'tripfolio', k: 'could', h: 'pg-boss jobs for media and reports',
        x: 'ADR-0003 picks pg-boss: "process media upload", "build PDF report", "fetch daily FX" become job objects in Postgres, each with an id for safe retries. Not built yet.',
        f: ['tripfolio/docs/adr/0003-fastify-drizzle-postgres.md', 'tripfolio/docs/adr/0012-media-limits-and-pipeline.md'] }
    ],
    say: 'In safegold-service a refund is a command row in the outbox written with the status change, so it survives crashes and can be retried; the weakness is that a timed-out refund is retried without first checking the outcome.'
  },
  { // 5. Chain of responsibility
    items: [
      { p: 'kanzpay', k: 'used', h: 'The Express pipeline in app.ts',
        x: 'Every KanzPay request walks a fixed chain: health → CORS → helmet → access log → cookies → i18n → JSON with raw body (for HMAC) → payload decryption → sanitize → partner app-source → rate limits → router → 404 → error handler. Each step can stop the request.',
        f: ['kanzPay_Backend/src/app.ts'] },
      { p: 'food', k: 'used', h: 'Offer rules ordered cheapest first',
        x: 'Food checks offer eligibility through an ordered chain of 15 rules. The comment explains the order: cheap field checks first, the cart walk later, usage caps (which need counters) last. It also notes that reordering changes which rejection message a buyer sees.',
        f: ['Food_app_APIs/src/modules/offers/rules/index.ts'] },
      { p: 'tripfolio', k: 'used', h: 'preHandler chain on feature routes',
        x: 'TripFolio routes declare <code>preHandler: [requireSession(auth), requireVerifiedPhone]</code>: 401 if no session, 403 <code>phone_verification_required</code> if the phone is not verified, then the handler.',
        f: ['tripfolio/apps/api/src/http/session.ts', 'tripfolio/apps/api/src/app.ts'] }
    ],
    say: 'Our Food offers engine is a chain of fifteen small rules ordered cheapest first, and KanzPay requests pass through an explicit middleware chain where raw-body capture and decryption sit before validation and routing.'
  }
]);

U('lld-parking', [
  { // 1. Requirements first
    items: [
      { p: 'kanzpay', k: 'used', h: 'Design doc before the card failover build',
        x: 'Before building card gateway failover, the requirements were written in <code>seller-gateway-failover.md</code>: when a PSP counts as down (3 transport failures in 3 minutes), when it recovers, what is out of scope (business 4xx errors do not trip it), admin override, and a shadow mode. Same habit as the 3-minute requirements step in a parking-lot round.',
        f: ['kanzPay_Backend/docs/seller-gateway-failover.md'] },
      { p: 'tripfolio', k: 'used', h: 'MVP scope written down',
        x: 'TripFolio has a BRD and ADR-0006 that list what is in the MVP and what is not (no continuous location tracking, SOS best-effort). Asking "what happens when it is full?" in an interview is the same skill as writing those limits down.',
        f: ['tripfolio/docs/adr/0006-mvp-scope.md', 'tripfolio/docs/brd/BRD_TripFolio.md'] }
    ],
    say: 'I always start with requirements and non-goals; for KanzPay card failover I wrote exactly when a PSP counts as down, what does not count, and how admins override it, before any code.'
  },
  { // 2. Entities and the class diagram
    items: [
      { p: 'kanzpay', k: 'used', h: 'Seller → store → POS, like lot → floor → spot',
        x: 'KanzPay has a containment tree very like a parking lot: a seller profile has stores (<code>seller_stores</code>), a store has POS terminals (<code>seller_store_pos</code>, each with a K-Tag QR), and a payment request is created for one POS. Spot ≈ POS, ticket ≈ payment request.',
        f: ['kanzPay_Backend/src/db/app/seller-stores.ts', 'kanzPay_Backend/src/db/app/seller-store-pos.ts'] },
      { p: 'food', k: 'used', h: 'One master order, one child per restaurant',
        x: '<code>OrderLogic.aggregateOrders</code> splits a Food cart into a master order (one payment) and a child order per restaurant (each kitchen sees its own). Finding the right aggregate is the core of an entity diagram.',
        f: ['Food_app_APIs/src/modules/orders/services/order-logic.ts'] }
    ],
    say: 'In KanzPay the model is seller, store, POS terminal and payment request, which maps almost one to one onto lot, floor, spot and ticket.'
  },
  { // 3. The core code
    items: [
      { p: 'tripfolio', k: 'used', h: 'Integer money, rounding in one place',
        x: 'The lesson says "keep money in paise". TripFolio does: amounts are <code>bigint</code> minor units and FX conversion rounds once with <code>divRound</code>. A parking fee would be computed the same way.',
        f: ['tripfolio/packages/domain/src/money/money.ts'] },
      { p: 'safegold', k: 'used', h: 'Rounding rules written as code',
        x: 'safegold-service follows SafeGold\'s rule, always in the platform\'s favour: grams round down to 4 decimals, buy AED rounds up, sell AED rounds down (<code>roundGoldDown</code>, <code>roundBuyAedUp</code>, <code>roundSellAedDown</code>), with checks like 2.07 staying 2.07. Like "round up to whole hours" in parking pricing.',
        f: ['safegold/packages/safegold-sdk/src/utils/rounding.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Commission maths in floats',
        x: 'KanzPay computes commission as <code>Number(((amountAed * sellerMdrPercent) / 100).toFixed(2))</code>. Floats plus <code>toFixed</code> are not reliable half-up (<code>(1.005).toFixed(2)</code> is "1.00"). Better: integer fils and rates in basis points, round once.',
        f: ['kanzPay_Backend/src/modules/seller/commission-engine.service.ts'] }
    ],
    say: 'For any fee logic I keep money in integer minor units like TripFolio does with bigint paise; in KanzPay our commission engine still uses floats with toFixed, which I would move to integer fils and basis points.'
  },
  { // 4. Two gates, one free spot: concurrency
    items: [
      { p: 'food', k: 'used', h: 'First driver to accept wins',
        x: 'Two Food drivers tapping "accept" on the same order is the two-gates problem. <code>assignDriver</code> is one conditional update: set the driver only <code>WHERE driver_status = UNASSIGNED OR IS NULL RETURNING id</code>. No row back means someone else won, and the loser gets <code>order:already_taken</code>.',
        f: ['Food_app_APIs/src/modules/orders/orders.repository.ts', 'Food_app_APIs/src/modules/orders/services/dispatch.service.ts'],
        code: "UPDATE orders\nSET driver_id = $1, driver_status = 'ACCEPTED'\nWHERE id = $2\n  AND (driver_status = 'UNASSIGNED' OR driver_status IS NULL)\nRETURNING id" },
      { p: 'kanzpay', k: 'fix', h: 'Payout claim can be taken twice',
        x: 'The KanzPay ledger claim also uses a conditional UPDATE, but it accepts <code>settlement_status = CLAIMED AND settlement_payout_id IS NULL</code> with no age limit. Between one caller\'s claim and its next write, the admin API or the cron can claim the same ledger again. Fix: add <code>settlement_claimed_at &lt; now() - interval</code>, or claim and insert the payout in one transaction.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Advisory lock as the referee',
        x: 'TripFolio serialises OTP sends for the same phone with <code>pg_advisory_xact_lock</code> inside one transaction, then checks and inserts. With many API instances, the database is the referee, as the lesson says.',
        f: ['tripfolio/apps/api/src/auth/otp-guard.ts'] }
    ],
    say: 'Our Food driver assignment is the two-gates problem solved with one conditional UPDATE that returns a row only for the winner. I have also found the opposite in KanzPay, where the payout claim condition lets a second caller re-claim an in-flight row.'
  },
  { // 5. Extensions
    items: [
      { p: 'safegold', k: 'used', h: 'Failover added as new classes',
        x: 'Card failover in safegold-service came as new parts, not edits all over: a <code>psp_health</code> table and service (circuit breaker), a probe job, and routing that consults them. Behind <code>CARD_FAILOVER_ENABLED=false</code> it runs in shadow mode, which is a safe way to ship an extension.',
        f: ['safegold/apps/safegold-service/src/services/psp-health.service.ts', 'safegold/apps/safegold-service/src/jobs/psp-probe.job.ts', 'safegold/apps/safegold-service/drizzle/0042_psp_health.sql'] },
      { p: 'kanzpay', k: 'used', h: 'A hold with expiry already exists',
        x: 'The lesson\'s "reservations: a HELD state with expiry" twist exists in KanzPay: when a buyer opens a payment request, safegold-service moves it to PAYMENT_INITIATED for 30 minutes.',
        f: ['kanzPay_Backend/src/services/payment/payment-requests.client.ts'] },
      { p: 'food', k: 'used', h: 'Free delivery as one more strategy',
        x: 'When Food needed free-delivery offers, it became one new strategy file registered in the map. That is how a good design absorbs "weekend pricing" or "EV spots" in a parking round.',
        f: ['Food_app_APIs/src/modules/offers/strategies/free-delivery.strategy.ts'] }
    ],
    say: 'Card failover in safegold-service is a good extension story: health tracking, probes and routing were added as new parts and first shipped in shadow mode, so behaviour did not change until we flipped a flag.'
  }
]);

U('lld-cache', [
  { // 1. LRU cache with a Map
    items: [
      { p: 'kanzpay', k: 'fix', h: 'The L1 cache evicts the oldest insert, not the least used',
        x: 'KanzPay\'s two-level cache keeps up to 300 entries in a <code>Map</code> (<code>MEMORY_MAX</code>). When full it deletes <code>memory.keys().next().value</code>, the first inserted key. Reads never move a key to the end, so a hot key (seller home for a busy seller) can be evicted before a cold one. That is FIFO. Two lines make it LRU: on a hit, delete and re-insert the key.',
        flow: ['Seller app', 'KanzPay API', 'L1 Map (300)', 'L2 Redis', 'safegold-service'],
        f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts'],
        code: "const mem = memory.get(key);\nif (mem && mem.expiresAt > Date.now()) {\n  memory.delete(key);   // move to newest\n  memory.set(key, mem);\n  return { value: mem.value, source: 'memory' };\n}" },
      { p: 'kanzpay', k: 'fix', h: 'Unbounded maps that should be LRUs',
        x: '<code>deviceSessionOkUntil</code> (10-second "device session is fine" cache per user and device) is a plain <code>Map</code> that is never pruned, so it grows with every user and device the process ever saw. A small LRU with a capacity (or deleting expired keys on read) bounds the memory.',
        f: ['kanzPay_Backend/src/modules/auth/device-session/device-session.service.ts'] },
      { p: 'food', k: 'fix', h: 'Response cache with no size limit',
        x: 'Food <code>cache.ts</code> caches public GET responses in a <code>Map</code> keyed by URL and only clears it on a 10-minute timer. Many different query strings can fill memory before the purge. An LRU with a max size, plus the TTL, fixes it.',
        f: ['Food_app_APIs/src/shared/middleware/cache.ts'] }
    ],
    say: 'I found that our KanzPay in-memory cache layer was FIFO, not LRU: it evicts the first inserted key even if it is the hottest. Using the Map trick of deleting and re-inserting on every hit makes it a true LRU with O(1) operations.'
  },
  { // 2. The linked-list version
    items: [
      { p: 'kanzpay', k: 'could', h: 'When the Map trick is not enough',
        x: 'If the KanzPay L1 cache needed "move to front" without delete and re-insert (for example to also keep a per-seller index), a doubly linked list with dummy head and tail plus a <code>Map&lt;key, node&gt;</code> gives O(1) get, put and evict. In production you would usually use the <code>lru-cache</code> package, which is built exactly this way.',
        f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts'] },
      { p: 'food', k: 'could', h: 'Menu response cache as a linked-list LRU',
        x: 'For the Food public menu cache, a linked-list LRU sized to, say, 1,000 entries would keep popular restaurants hot and drop the long tail, instead of wiping everything every 10 minutes.',
        f: ['Food_app_APIs/src/shared/middleware/cache.ts'] }
    ],
    say: 'In JavaScript a Map is enough for an LRU, but I can build the linked-list version, and I would reach for lru-cache in production, for example for the Food menu response cache that today has no size limit.'
  },
  { // 3. Token bucket rate limiter class
    items: [
      { p: 'kanzpay', k: 'used', h: 'A sliding-window limiter with an injected clock',
        x: 'KanzPay\'s forgot-PIN OTP cap is a small hand-written limiter: per phone it keeps send timestamps, filters those inside 10 minutes and allows 2. It takes <code>now</code> as a parameter, so tests control time, and it has a rollback if the SMS fails. It is a sliding-window log, not a token bucket.',
        f: ['kanzPay_Backend/src/modules/auth/forgot-pin-otp-cap.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Limits live in each process\'s memory',
        x: 'KanzPay uses <code>express-rate-limit</code> with the default memory store (login 10/min, PIN 20/min) and the forgot-PIN map is in memory too. With two instances each gets its own budget, and a deploy resets them. Fix: keep bucket state in Redis with a Lua script (read tokens, refill, take one, write back, atomically).',
        f: ['kanzPay_Backend/src/app.ts', 'kanzPay_Backend/src/common/otp-send-rate-limit.ts'] },
      { p: 'safegold', k: 'could', h: 'Token bucket in front of SafeGold API calls',
        x: 'SafeGold rate endpoints can be rate-limited, and today safegold-service protects them only with caching and request coalescing. A token bucket per upstream (for example 5 per second, burst 10) in front of the SDK would smooth bursts before SafeGold starts refusing.',
        f: ['safegold/packages/safegold-sdk/src/http/SafeGoldHttpClient.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Rate limit counters in Postgres',
        x: 'TripFolio uses Better Auth\'s database rate limiter (<code>rate_limit</code> table, send-otp 3 per minute) so limits are shared by every instance, plus its own cooldown policy (30 → 60 → 120 → 300 s). Trade-off: every auth request writes to the only database.',
        f: ['tripfolio/apps/api/src/auth/auth.ts', 'tripfolio/packages/domain/src/auth/otp-policy.ts'] }
    ],
    say: 'Our KanzPay OTP limits are in process memory, so with two instances the real limit doubles and resets on deploy; I would move the bucket into Redis with a Lua script. TripFolio keeps limits in Postgres so they are shared across instances.'
  },
  { // 4. Testing and talking through it
    items: [
      { p: 'tripfolio', k: 'used', h: 'Injected clock, no fake timers',
        x: 'TripFolio\'s OTP policy takes <code>now</code> as input, so tests just pass a date. Property tests check rules like "a denied request is allowed again once retryAfter has passed". That is the "inject the clock" advice from the lesson.',
        f: ['tripfolio/packages/domain/src/auth/otp-policy.test.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Self-check for the coalescing cache',
        x: 'The KanzPay coalescing cache has a self-check script that fires concurrent loads for the same key and asserts the loader ran once. It is run by hand with <code>npx tsx</code>, not in CI, which is the gap to mention.',
        f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.selfcheck.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Name the memory growth out loud',
        x: 'The lesson says mention that the limiter map grows with users. KanzPay\'s <code>sendsByPhone</code> map keeps an entry for every phone that ever asked; old timestamps are filtered on read but the key is never removed. Say it, then fix it with a periodic sweep or an LRU of buckets.',
        f: ['kanzPay_Backend/src/modules/auth/forgot-pin-otp-cap.ts'] }
    ],
    say: 'When I present a limiter I say the complexity, test the edges with an injected clock like in our TripFolio OTP policy, and call out memory growth, which I have seen for real in a KanzPay per-phone map that never forgets keys.'
  }
]);

U('lld-splitwise', [
  { // 1. Requirements and entities
    items: [
      { p: 'tripfolio', k: 'used', h: 'TripFolio is Splitwise for trips',
        x: 'Group money is the heart of TripFolio. The built domain already has the core types: <code>Money</code>, <code>Balance { memberId, net }</code> and <code>Transfer { from, to, amount }</code>. Planned in ADR-0010: personal expenses (owner only, never split) vs shared ones, and roles owner / organiser / member / viewer.',
        f: ['tripfolio/packages/domain/src/money/settle.ts', 'tripfolio/docs/adr/0010-personal-vs-group-expenses.md'] },
      { p: 'safegold', k: 'used', h: 'Split bill in the payment service',
        x: 'safegold-service has split payment groups: one origin payment request split into member payment requests (EQUAL or PERCENTAGE). KanzPay gets <code>split.created</code> events and sends pushes. Entities: origin request, group, member shares.',
        flow: ['Buyer app', 'KanzPay API', 'safegold-service split group', 'member payment requests'],
        f: ['safegold/apps/safegold-service/src/services/split-payment-group.service.ts', 'kanzPay_Backend/src/services/push/split-notification.service.ts'] }
    ],
    say: 'TripFolio is essentially Splitwise for trips: I built the money domain first, with Money, Balance and Transfer types, and the expense entities are designed in an ADR with personal versus shared expenses.'
  },
  { // 2. Splitting money without losing a paisa
    items: [
      { p: 'tripfolio', k: 'used', h: 'Largest remainder, property-tested',
        x: '<code>allocate(total, weights)</code> floors each share in <code>bigint</code>, then hands the leftover paise one by one to the shares that lost the most. ₹100 / 3 gives 3333, 3333, 3334 paise. fast-check proves on random inputs that the parts always add up to the total and each is within one paisa of exact.',
        f: ['tripfolio/packages/domain/src/money/split.ts', 'tripfolio/packages/domain/src/money/money.test.ts'] },
      { p: 'tripfolio', k: 'fix', h: 'Ties go by array index, not member id',
        x: 'When remainders tie, <code>allocate</code> gives the extra paisa to the lower index. The money rule says "stable by member id". If callers pass members in a different order, the same expense can split differently. Fix: sort members by id before calling, or tie-break on id inside.',
        f: ['tripfolio/packages/domain/src/money/split.ts', 'tripfolio/.claude/rules/money-ledger.md'] },
      { p: 'safegold', k: 'fix', h: 'Split bill uses floats and dumps the remainder',
        x: 'safegold-service splits EQUAL bills with <code>Math.floor(originAmount / numMembers * 100) / 100</code> in AED floats and adds the whole difference to the first member. The PERCENTAGE branch rounds each share with <code>toFixed(2)</code>, so shares may not add up to the bill. Better: work in integer fils and use largest remainder, like TripFolio\'s <code>allocate</code>.',
        f: ['safegold/apps/safegold-service/src/services/split-payment-group.service.ts'],
        code: "// today (AED floats)\nconst shareAmount = Math.floor(originAmount / numMembers * 100) / 100;\n// better: integer fils + largest remainder\nconst shares = allocate(totalFils, members.map(() => 1n));" }
    ],
    say: 'In TripFolio I split money with largest remainder in bigint paise and property-test that the parts always sum to the total. Our SafeGold split bill still uses floats and gives the whole rounding difference to the first member, and I would port the same allocate function there.'
  },
  { // 3. Balances and simplifying debts
    items: [
      { p: 'tripfolio', k: 'used', h: 'Greedy settle-up, at most n − 1 payments',
        x: '<code>settleUp</code> first checks every balance is in one currency and that they sum to zero. Then the largest debtor pays the largest creditor the smaller amount, repeat. Ties break on member id, so results are deterministic. A property test checks every balance ends at zero with at most n − 1 transfers.',
        f: ['tripfolio/packages/domain/src/money/settle.ts', 'tripfolio/packages/domain/src/money/settle.test.ts'] },
      { p: 'tripfolio', k: 'fix', h: 'Greedy is not minimal, and it re-sorts every loop',
        x: 'The money rule says "minimise transfers", but greedy only guarantees n − 1. Example: A +8, B +6, C +4, D −11, E −4, F −3: greedy makes 5 payments, the best is 4 (E pays C 4; D pays A 8 and B 3; F pays B 3). It also sorts both lists every iteration (O(n² log n)); two max-heaps give O(n log n). For a trip of up to ~15 people, an exact bitmask search over zero-sum subgroups is affordable.',
        f: ['tripfolio/packages/domain/src/money/settle.ts'] }
    ],
    say: 'Our TripFolio settle-up is greedy: deterministic and at most n minus one payments, but I found a six-person case where it makes five transfers and four is possible, so for small groups I would add an exact subset search and keep greedy as the fallback.'
  },
  { // 4. Storage and concurrency
    items: [
      { p: 'kanzpay', k: 'used', h: 'Append-only book with idempotency keys',
        x: 'KanzPay\'s seller custody book is the same storage idea as a group ledger: <code>seller_custody_ledger_entries</code> holds signed amounts (gross +, MDR −, payout −), balance = <code>SUM(amount_aed)</code>, and each entry has a unique deterministic key such as <code>custody:gross:&lt;pr&gt;</code>, inserted with <code>onConflictDoNothing</code>. A retried webhook cannot add money twice.',
        f: ['kanzPay_Backend/src/db/app/seller-custody-ledger.ts', 'kanzPay_Backend/src/modules/seller/seller-custody.service.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Atomic increment, but not in the same transaction',
        x: 'Commission accrual inserts the ledger row and then, as a separate statement, runs <code>lifetime_gross_sales_aed = lifetime_gross_sales_aed + x</code>. The increment itself is safe (no read-modify-write), but a crash between the two writes under-counts the VAT threshold. Put both in one transaction.',
        f: ['kanzPay_Backend/src/modules/seller/commission-accrual.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Planned: expense + splits + ledger in one transaction',
        x: 'The money-ledger rule plans: insert expense and splits and ledger entries in one transaction, an <code>Idempotency-Key</code> stored with a unique constraint for double taps, corrections as reversing entries, balances derived from the ledger. To serialise writes per trip, the same <code>pg_advisory_xact_lock</code> pattern used for OTP sends would work with the trip id.',
        f: ['tripfolio/.claude/rules/money-ledger.md', 'tripfolio/docs/adr/0011-multi-currency.md'] }
    ],
    say: 'For storage I would copy what works in KanzPay\'s custody book: append-only signed entries, balance as a sum, and a unique deterministic key per entry so retries are harmless, and in TripFolio every expense write will also carry a client idempotency key.'
  }
]);

U('lld-booking', [
  { // 1. Requirements and entities
    items: [
      { p: 'safegold', k: 'used', h: 'The bill and the attempt are different entities',
        x: 'safegold-service separates a <b>payment request</b> (the bill, like a booking) from a <b>payment session</b> (one checkout attempt on one PSP, like one payment try). A buyer whose card fails can retry on another rail without a second bill. Booking systems need the same split: Booking vs PaymentAttempt.',
        f: ['safegold/apps/safegold-service/src/services/payment-request.service.ts', 'safegold/apps/safegold-service/src/services/payment-session-lifecycle.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Payment request lifecycle like a booking',
        x: 'A KanzPay payment request goes CREATED → NOTIFIED → PAYMENT_INITIATED (buyer opened it) → PAID, FAILED, EXPIRED or SPLITTED. Sellers can cancel, expire or reject it. That is the same shape as a booking: created, held, confirmed or released.',
        f: ['kanzPay_Backend/src/db/app/enums.ts', 'kanzPay_Backend/src/services/payment/payment-requests.client.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Participant registration is a booking problem',
        x: 'The TripFolio BRD describes registration for organised trips with participant states and limited places. When built, it is BookMyShow in small: limited capacity, a hold while paying, confirm or release.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md'] }
    ],
    say: 'Our payment service already separates the bill from each payment attempt, which is exactly the Booking versus PaymentAttempt split I would use for a ticket booking design.'
  },
  { // 2. Holding seats safely
    items: [
      { p: 'food', k: 'used', h: 'Offer capacity held under a row lock',
        x: 'Food offers with limited uses are like limited seats. <code>recordRedemption</code> locks the offer row with <code>SELECT ... FOR UPDATE</code>, counts total, daily and hourly uses, and bumps the per-buyer counter with a conditional upsert <code>... DO UPDATE SET total_count = total_count + 1 WHERE total_count &lt; cap RETURNING</code>. No row back means "sold out" for that buyer.',
        f: ['Food_app_APIs/src/modules/offers/offers.usage.repository.ts'] },
      { p: 'food', k: 'used', h: 'Unpaid orders released by a sweep',
        x: 'The Food payment-window sweep closes orders that were not paid in time. It locks all child orders of the master <code>FOR UPDATE</code> and closes only those still ORDER_RECEIVED and unpaid, so it cannot cancel an order that was paid a moment ago.',
        f: ['Food_app_APIs/src/modules/orders/services/order-payment-window.service.ts'] },
      { p: 'food', k: 'fix', h: 'Holds left behind when order creation crashes',
        x: 'Offer redemptions are RESERVED during checkout in their own transaction, while the orders are a sequence of separate inserts. A crash in between leaves a reservation with no order, eating capacity. Fix: one transaction for orders and reservation, or a sweep that releases RESERVED rows older than the payment window, like an expiring seat hold.',
        f: ['Food_app_APIs/src/modules/offers/offers.usage.repository.ts', 'Food_app_APIs/src/modules/orders/services/order-logic.ts'] },
      { p: 'kanzpay', k: 'used', h: 'A 30-minute hold on open',
        x: 'When a buyer opens a KanzPay payment request, safegold-service marks it PAYMENT_INITIATED for 30 minutes (the hold tag), then it can lapse. Same idea as <code>held_until</code> on a seat.',
        f: ['kanzPay_Backend/src/services/payment/payment-requests.client.ts'] }
    ],
    say: 'Limited-use offers in our Food app are the seat-hold problem: we lock the offer row and use a conditional upsert so the cap can never be exceeded, and I found that a crash during order creation can leave a reservation behind, which needs an expiring sweep.'
  },
  { // 3. Payment and confirmation
    items: [
      { p: 'safegold', k: 'used', h: 'Gold price lock, then pay, then confirm only if still valid',
        x: 'Buying gold is a booking with a hold. <code>buy-gold-verify</code> locks the SafeGold price and returns a <code>tx_id</code> with a validity time; our payment request expires in 7 minutes (<code>SAFEGOLD_BUY_EXPIRY_MINUTES</code>). After the PSP webhook, <code>buyGoldConfirm</code> first checks the lock is still valid. If the buyer paid too late, the transaction becomes SAFEGOLD_TIMEOUT and a refund is queued.',
        flow: ['Buyer app', 'safegold-service verify (price lock)', 'PSP checkout', 'webhook', 'confirm or refund'],
        f: ['safegold/apps/safegold-service/src/services/gold-buy.service.ts'] },
      { p: 'food', k: 'used', h: 'Paid after cancel: keep the money record, refund',
        x: 'If a Food payment lands after the buyer cancelled, <code>handleFoodPaymentSuccess</code> records the payment and files a refund instead of reviving the order or notifying the seller. That is "the tag fell off while you were paying, you get your money back".',
        f: ['Food_app_APIs/src/modules/payments/services/PaymentCompletion.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Client idempotency key on every checkout',
        x: 'Creating a payment session through KanzPay requires an <code>x-idempotency-key</code> UUID from the app, and the buyer app reuses it across retries. The backend never invents one, so a retried tap cannot start two charges.',
        f: ['kanzPay_Backend/src/modules/payments/payments.controller.ts', 'kanzPay_Backend/src/modules/payments/payments.validation.ts'] }
    ],
    say: 'Our gold buy is a hold-pay-confirm flow: SafeGold locks the price, the buyer pays, and we confirm only if the lock is still valid, otherwise we refund automatically. That is the same rule as confirming a seat only while the hold is yours.'
  },
  { // 4. Scale and fairness for big releases
    items: [
      { p: 'kanzpay', k: 'used', h: 'Collapse the stampede on reads',
        x: 'The Flutter seller app fired the same URL about 10 times at once and seller home took 4 to 6 seconds. KanzPay added single-flight (one in-flight load per key) plus a 15-second memory and Redis cache, so a burst became one call to safegold-service. Same tool as caching the seat map for a second or two.',
        f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts', 'kanzPay_Backend/docs/seller-api-latency.md'] },
      { p: 'safegold', k: 'used', h: 'Rates served stale-while-revalidate',
        x: 'Gold rates are read by every home screen. safegold-service caches them per process (30 s, capped by the vendor validity), returns the last good value while one background refresh runs, and serves a DB snapshot on cold start. Buying always uses a live price, never the cached one.',
        f: ['safegold/apps/safegold-service/src/services/user.service.ts'] },
      { p: 'food', k: 'could', h: 'Hot offers need a waiting room or sharded counters',
        x: 'A flash-sale offer in Food serialises every checkout on one row lock (<code>offers ... FOR UPDATE</code>). For a big launch, pre-allocated or sharded counters, or a virtual queue in front of checkout, would keep it fair without one hot row.',
        f: ['Food_app_APIs/src/modules/offers/offers.usage.repository.ts'] }
    ],
    say: 'For big bursts I separate reads from holds: in KanzPay single-flight plus a short cache turned ten identical seller-home calls into one, while anything that holds capacity, like a Food flash-sale offer, still goes through the database lock.'
  }
]);

U('lld-state', [
  { // 1. Vending machine with the State pattern
    items: [
      { p: 'kanzpay', k: 'used', h: 'Seller onboarding status as a small state machine',
        x: 'A KanzPay seller is DRAFT → PENDING_KYC → PENDING_VERIFICATION → APPROVED or REJECTED. <code>nextStatusAfterMutation</code> keeps terminal states fixed and moves a draft to PENDING_VERIFICATION only when every onboarding step is done. It is a function, not one class per state, which is fine when states differ only in transitions.',
        f: ['kanzPay_Backend/src/modules/seller/seller.service.ts'] },
      { p: 'safegold', k: 'could', h: 'Gold buy states as classes',
        x: 'The gold buy has real per-state behaviour: PENDING can confirm, SAFEGOLD_TIMEOUT must refund, REFUND_PENDING may only move to REFUNDED or REFUND_FAILED. One small class per state with <code>onPaymentSuccess()</code>, <code>onConfirmTimeout()</code> would stop invalid moves now spread across <code>updateTransaction</code> calls.',
        f: ['safegold/apps/safegold-service/src/services/gold-buy.service.ts', 'safegold/apps/safegold-service/src/db/safegold/schema.ts'] }
    ],
    say: 'In KanzPay the seller onboarding status is a small state machine where terminal states never move; for the SafeGold gold buy, which has real behaviour per state like confirm or refund, I would use one class per state.'
  },
  { // 2. Transition tables
    items: [
      { p: 'kanzpay', k: 'used', h: 'Cron lease logic as pure state rules',
        x: 'KanzPay\'s cron dispatcher keeps its state logic pure in <code>cron-lease.ts</code>: <code>claimKind(row, now)</code> returns <code>due</code>, <code>reclaim</code> (lease expired and finish missing) or null. "Reclaim wins so a crash does not skip the occurrence." Easy to test by looping over cases.',
        f: ['kanzPay_Backend/src/modules/cron/cron-lease.ts'] },
      { p: 'safegold', k: 'used', h: 'Status maps and a CHECK on breaker state',
        x: '<code>payment-status.ts</code> is a set of lookup tables from PSP status to our status. The PSP breaker table enforces <code>state IN (closed, open)</code> and <code>mode IN (auto, forced_down, forced_up)</code> with CHECK constraints, and flips state with a single conditional UPDATE so only one process sees closed → open.',
        f: ['safegold/apps/safegold-service/src/payment-gateways/payment-status.ts', 'safegold/apps/safegold-service/drizzle/0042_psp_health.sql'] },
      { p: 'food', k: 'fix', h: 'Order statuses are constants without a table',
        x: 'Food order statuses (ORDER_RECEIVED → ORDER_CONFIRMED → PREPARING → READY_FOR_PICKUP → OUT_FOR_DELIVERY → DELIVERED, or CANCELLED) are just constants. A <code>TRANSITIONS</code> map plus <code>UPDATE orders SET status = $to WHERE id = $id AND status = ANY($allowedFrom)</code> would reject a late "preparing" after a cancel.',
        f: ['Food_app_APIs/src/shared/utils/constants.ts'],
        code: "const TRANSITIONS = {\n  ORDER_RECEIVED: ['ORDER_CONFIRMED', 'ORDER_REJECTED', 'CANCELLED'],\n  ORDER_CONFIRMED: ['PREPARING', 'CANCELLED'],\n  PREPARING: ['READY_FOR_PICKUP'],\n  // ...\n};" }
    ],
    say: 'Where states mostly differ by allowed moves I use a transition table checked in SQL; our safegold-service breaker flips with one conditional UPDATE and CHECK constraints, and I would add the same table to the Food order statuses, which today are plain constants.'
  },
  { // 3. Elevator design
    items: [
      { p: 'food', k: 'used', h: 'Dispatcher assigns orders to drivers',
        x: 'The Food delivery dispatcher is the multi-lift part of the elevator problem: it offers an order to drivers in rounds, each offer expires, and the first accept wins with a conditional update. Choosing which driver to offer to is a scheduling strategy.',
        f: ['Food_app_APIs/src/modules/orders/services/dispatch.service.ts', 'Food_app_APIs/src/modules/orders/orders.repository.ts'] },
      { p: 'food', k: 'fix', h: 'Offer timers live in memory',
        x: 'Dispatch offer expiry uses an in-process <code>setTimeout</code>, so a restart forgets the timers. Sweep crons are the backstop. A durable "next action at" column on the order (polled by one worker) would survive restarts, like an elevator controller that keeps its stop list in persistent state.',
        f: ['Food_app_APIs/src/modules/orders/services/dispatch.service.ts', 'Food_app_APIs/src/shared/services/cron-service.ts'] },
      { p: 'safegold', k: 'used', h: 'Routing picks the next PSP',
        x: 'PSP routing in safegold-service works like a lift dispatcher choosing a car: try the admin primary, skip it if the breaker is open or the seller is not eligible, then take the other one, and record the reason (<code>default</code>, <code>failover</code>, <code>seller_ineligible</code>).',
        f: ['safegold/apps/safegold-service/src/services/checkout-routing.service.ts'] }
    ],
    say: 'The closest thing I have built to an elevator controller is the Food driver dispatcher: offers go out in rounds, the first accept wins atomically, and I would move its in-memory offer timers to a durable next-action column so restarts do not lose them.'
  }
]);

U('lld-payments', [
  { // 1. The payment module's classes
    items: [
      { p: 'safegold', k: 'used', h: 'The real payment module in safegold-service',
        x: 'safegold-service has nearly every class the lesson lists: payment request and session services, small gateway ports with one adapter per PSP, <code>GatewayResolver</code>, a routing service with a circuit breaker, <code>webhook_events_raw</code> for processed events, a side-effect registry, and an <code>outbox_events</code> table for <code>payment.success</code> and refunds.',
        flow: ['KanzPay API', 'PaymentRequest + Session', 'GatewayResolver', 'PSP adapter', 'outbox'],
        f: ['safegold/apps/safegold-service/src/payment-gateways/contracts.ts', 'safegold/apps/safegold-service/src/services/webhook-side-effects/index.ts', 'safegold/apps/safegold-service/src/repositories/outbox-events.repository.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Merchant side: router, controller, service, client',
        x: 'In KanzPay a payment request goes <code>payments.router.ts</code> (auth, role, Zod) → controller → <code>payments.service.ts</code> (seller gates: document expiry, VAT, POS lock) → <code>payment-requests.client.ts</code> → safegold-service. KanzPay owns commission and custody, not the PSP calls.',
        f: ['kanzPay_Backend/src/modules/payments/payments.router.ts', 'kanzPay_Backend/src/services/payment/payment-requests.client.ts'] },
      { p: 'safegold', k: 'fix', h: 'Seller bills are not idempotent in the DB',
        x: '<code>payment_requests.idempotency_key</code> has only a normal index, not a unique one, and the key is optional on create from KanzPay. A seller double tap without a key can create two bills. Fix: unique index on (merchant, key) and make the key required.',
        f: ['safegold/apps/safegold-service/src/db/safegold/schema.ts', 'kanzPay_Backend/src/modules/payments/payments.validation.ts'] },
      { p: 'tripfolio', k: 'could', h: 'A non-custodial payment module',
        x: 'ADR-0005 designs TripFolio payments without holding money: settle-up transfers become UPI intent links, the payer marks "claimed", the payee "confirms". The classes would be Settlement, a small state machine, and a "transaction source" port for future automatic capture.',
        f: ['tripfolio/docs/adr/0005-non-custodial-upi.md'] }
    ],
    say: 'I have worked on a real payment module: safegold-service has payment requests and sessions, one adapter per PSP behind small ports, a raw webhook inbox and an outbox, while KanzPay sits on top as the merchant side with commission and custody ledgers.'
  },
  { // 2. Handling a webhook, line by line
    items: [
      { p: 'safegold', k: 'used', h: 'Verify, dedupe, lock, then side effects',
        x: 'For Lean, safegold-service verifies the HMAC on the raw bytes with <code>timingSafeEqual</code>, stores the event in <code>webhook_events_raw</code> with a unique (provider, event_id), then <code>completeSession</code> locks the session row. If it is already COMPLETED, <code>completedNow</code> is false and side effects are skipped, so a webhook and a status poll cannot both run them.',
        flow: ['Lean webhook', 'verify HMAC', 'webhook_events_raw', 'completeSession FOR UPDATE', 'side effects + outbox'],
        f: ['safegold/apps/safegold-service/src/payment-gateways/lean/lean-adapter.ts', 'safegold/apps/safegold-service/src/services/payment-session-lifecycle.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'KanzPay receiver: fail closed, 202, rethrow to retry',
        x: '<code>POST /api/webhooks/oxy</code> keeps the raw body, checks the HMAC with a timing-safe compare (missing secret → 500, bad signature → 401), dispatches by event, and returns 202. If the core commission step fails it rethrows on purpose so SafeGold\'s outbox redelivers; idempotency comes from unique keys like <code>origin_payment_request_id</code>.',
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts', 'kanzPay_Backend/src/common/hmac-sha256.ts', 'kanzPay_Backend/src/modules/seller/commission-accrual.service.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'No replay window and no event-id table',
        x: 'The SafeGold → KanzPay signature has no timestamp, and processed event ids are not stored. Most side effects are protected by unique keys, but applying a seller\'s commission payment is not, so a replayed event could count it twice. Fix: sign a timestamp, accept ±5 minutes, and keep a processed-event table (or Redis <code>SET NX</code>).',
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts', 'kanzPay_Backend/src/modules/seller/seller-commission-invoice.service.ts'] },
      { p: 'safegold', k: 'fix', h: 'One PSP webhook still unauthenticated, no amount check',
        x: 'The N-Genius webhook route has no signature check yet (a code comment says to add it before go-live), and success is applied without comparing the PSP amount and currency to the session. Fix: authenticate it, and re-fetch the order status and amount from N-Genius before completing.',
        f: ['safegold/apps/safegold-service/src/webhooks/payment-webhook-routes/ngenius.webhook.routes.ts', 'safegold/apps/safegold-service/src/services/webhook-payment-resolver.service.ts'] }
    ],
    say: 'Our webhook path in safegold-service verifies the signature on raw bytes, stores the event with a unique provider event id, and completes the session under a row lock so side effects run exactly once. On the KanzPay side I would add a signed timestamp and a processed-event table, because one handler is not idempotent.'
  },
  { // 3. Retries, timeouts and unknown outcomes
    items: [
      { p: 'safegold', k: 'used', h: 'Unknown is not failed: check before refunding',
        x: 'If SafeGold\'s <code>buyConfirm</code> times out, safegold-service asks the order status API. Status 1 → finalize success. Status 2 → fail and refund. Status 0 or the status call fails → stay PENDING, with the code comment "do not false-refund".',
        f: ['safegold/apps/safegold-service/src/services/gold-buy.service.ts', 'safegold/apps/safegold-service/src/services/safegold-confirm-status.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Payout timeout is treated as failure',
        x: 'The KanzPay custody payout does the opposite: any error from the payout call (and there is no client timeout) marks it FAILED, and the retry uses a new key. The fix is to copy the gold-buy rule: UNKNOWN state, reconcile by <code>clientReferenceId</code>, retry only with the same key.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
      { p: 'safegold', k: 'fix', h: 'Outbox timeout does not cancel the refund',
        x: 'The outbox worker wraps each event in <code>withTimeout</code> (<code>Promise.race</code>, 20 s). The refund call keeps running after the timeout, the row is marked FAILED and picked up again a minute later, so a second refund call is possible. Fix: pass an <code>AbortSignal</code>, never auto-retry an unknown money call, and use exponential backoff with jitter.',
        f: ['safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Backoff with jitter for Zoho',
        x: 'The Zoho Desk client retries only on 429, 502, 503 and 504, up to 2 times, waiting <code>300 * 2 ** attempt</code> ms plus random jitter. Permanent 4xx errors are not retried.',
        f: ['kanzPay_Backend/src/services/zoho/zoho-desk.client.ts'] }
    ],
    say: 'In safegold-service a timed-out gold confirm is treated as unknown: we check SafeGold order status first and stay pending rather than false-refund. I would apply the same rule to KanzPay seller payouts, where a timeout is currently treated as a failure and retried with a new key.'
  },
  { // 4. Notification service design
    items: [
      { p: 'kanzpay', k: 'used', h: 'Notifications table as inbox and outbox',
        x: 'KanzPay writes each push to a <code>notifications</code> row (unique <code>dedupe_key</code>, category, template), then delivers with FCM. The same row is the user\'s inbox (unread count, opened, clicked). Text is translated at list time from <code>Accept-Language</code>. Multi-device sends use <code>Promise.allSettled</code> so one bad token does not fail the rest. Email and SMS go through AWS SES and SNS.',
        flow: ['payment.success webhook', 'notifications row', 'FCM / SES / SNS', 'buyer + seller apps'],
        f: ['kanzPay_Backend/src/services/push/notification-outbox.ts', 'kanzPay_Backend/src/services/push/fcm-sender.ts', 'kanzPay_Backend/src/services/push/notification-templates.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'One attempt and no poller',
        x: '<code>MAX_ATTEMPTS = 1</code> and delivery is only triggered immediately or when a device registers a token. A send that crashes mid-flight waits for the next trigger. Fix: a small periodic worker that picks rows where <code>next_attempt_at &lt;= now</code>, with a few attempts and backoff.',
        f: ['kanzPay_Backend/src/services/push/notification-outbox.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Planned notifications with privacy rules',
        x: 'BRD M08 asks for notifications on invites, expenses, settlements and budgets, per-channel preferences, no duplicates, and no sensitive money details on the lock screen. Planned channel: Expo push. A <code>notify(userId, templateId, data, idempotencyKey)</code> API with an outbox fits it.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md', 'tripfolio/docs/adr/0006-mvp-scope.md'] }
    ],
    say: 'KanzPay notifications are an inbox plus outbox in one table with a dedupe key, templates translated at read time and allSettled multi-device sends; the gap is a single delivery attempt with no poller, which I would fix with a small retry worker.'
  }
]);

U('lld-concurrency', [
  { // 1. Why single-threaded Node still has races
    items: [
      { p: 'auth', k: 'fix', h: 'OTP attempt counter: read, await, write',
        x: 'In Oxy Auth, <code>incrementAttempts</code> does <code>GET</code> and <code>TTL</code>, then later <code>SET</code> with the new count. Every <code>await</code> is a gap: ten parallel wrong guesses can all read "attempts = 1" and each write 2, so the max-attempts limit is passed. Fix: one atomic command (<code>HINCRBY</code> or <code>INCR</code> on a counter key) or a Lua script.',
        f: ['oxy-auth/src/adapters/redis/otp-store.redis.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'One-time handoff token read then deleted',
        x: 'The seller → buyer SSO handoff token is redeemed with Redis <code>GET</code> and then <code>DEL</code>: two commands. Two exchanges at the same moment can both read it before either deletes it. <code>GETDEL</code> makes "read and burn" one atomic step.',
        f: ['kanzPay_Backend/src/modules/seller/seller-buyer-handoff.service.ts'] },
      { p: 'food', k: 'fix', h: 'Payment success gate is check-then-act',
        x: 'Food\'s <code>handleFoodPaymentSuccess</code> checks <code>if (masterOrder.paymentStatus !== SUCCESS)</code> and then does the work. Two duplicate webhooks can both pass the check across an await. Fix: make the gate one statement, <code>UPDATE master_orders SET payment_status = SUCCESS WHERE id = $1 AND payment_status &lt;&gt; SUCCESS RETURNING id</code>, and continue only if a row came back.',
        f: ['Food_app_APIs/src/modules/payments/services/PaymentCompletion.service.ts'] }
    ],
    say: 'Node is single-threaded but every await is a gap; I found this in Oxy Auth, where the OTP attempt counter is a Redis read then write, so parallel guesses can exceed the limit, and the fix is one atomic INCR.'
  },
  { // 2. An async mutex for in-process work
    items: [
      { p: 'safegold', k: 'used', h: 'Single-flight token refresh in the SDK',
        x: '<code>SafeGoldAuthClient</code> keeps one <code>refreshPromise</code>. If a token refresh is already running, every other caller awaits the same promise; <code>.finally()</code> clears it. Only one refresh per process even when many requests notice the token is old.',
        f: ['safegold/packages/safegold-sdk/src/auth/SafeGoldAuthClient.ts'] },
      { p: 'buyer', k: 'used', h: 'One refresh for every 401 in the buyer app',
        x: 'In the buyer app, all 401 responses share one module-level <code>inFlightRefresh</code> promise, with a 10 s reuse window after success and a cooldown after failure. Without it, five parallel API calls would rotate the refresh token five times.',
        f: ['kanzPay_Buyer/lib/auth/refresh-access-token.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'runCronExclusive exists but nothing uses it',
        x: '<code>cron-guard.ts</code> has an in-process overlap guard (a <code>Set</code> of running job names) and the cron doc says every cron uses it, but no job calls it today. Safety now comes from the DB lease. Either wire it in or delete it and fix the doc, so readers are not misled.',
        f: ['kanzPay_Backend/src/common/cron-guard.ts', 'kanzPay_Backend/docs/CRONS.md'] }
    ],
    say: 'For in-process work we use promise-based single flight: one token refresh promise shared by all callers in the SafeGold SDK and in the buyer app, which is the lightest kind of async mutex.'
  },
  { // 3. Across processes: database locks, Redis locks and fencing
    items: [
      { p: 'kanzpay', k: 'used', h: 'DB-leased cron with SKIP LOCKED and a lease id',
        x: 'Every KanzPay instance ticks every minute, but jobs are claimed in Postgres: <code>SELECT ... FROM platform_cron_schedules ... FOR UPDATE SKIP LOCKED</code>, then set <code>lease_id</code> and <code>lease_until</code> (20 min). <code>finishClaim</code> clears the lease only if <code>lease_id</code> still matches, so an old worker cannot overwrite a newer run. This fixed "every instance runs every cron".',
        flow: ['node-cron tick (each instance)', 'claimDueJobs SKIP LOCKED', 'run job', 'finishClaim WHERE lease_id matches'],
        f: ['kanzPay_Backend/src/modules/cron/cron-schedule.service.ts', 'kanzPay_Backend/src/modules/cron/cron-lease.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'No heartbeat: a 20-minute job can run twice',
        x: 'The lease is never renewed. If billing or payouts run longer than 20 minutes, the next tick reclaims the job and a second copy starts. Handlers are not checked against the lease id. Fix: renew <code>lease_until</code> every minute while running, and have money handlers check the lease id (a fencing token) before each write.',
        f: ['kanzPay_Backend/src/modules/cron/cron-lease.ts', 'kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
      { p: 'food', k: 'fix', h: 'Session advisory lock across a pool',
        x: 'Food offer crons take <code>pg_try_advisory_lock</code> and later <code>pg_advisory_unlock</code> through the pool. Those can run on different connections, so the unlock may miss and the lock can stay held by an idle connection. Fix: <code>pg_try_advisory_xact_lock</code> inside one transaction, or pin one client for lock, job and unlock.',
        f: ['Food_app_APIs/src/modules/offers/services/offers.cron.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Transaction-scoped advisory locks',
        x: 'TripFolio uses <code>pg_advisory_xact_lock</code> (phone, then IP, always in that order) inside one transaction. The lock is released at commit, so it is safe behind Neon\'s PgBouncer transaction pooling, and the fixed order avoids deadlocks.',
        f: ['tripfolio/apps/api/src/auth/otp-guard.ts'] }
    ],
    say: 'Across processes I let Postgres be the lock: KanzPay crons are claimed with SKIP LOCKED and a lease id that fences the finish, and TripFolio uses transaction-scoped advisory locks that are safe with PgBouncer. The KanzPay gap is that leases are not renewed, so a job longer than twenty minutes can run twice.'
  },
  { // 4. Idempotency is your best concurrency tool
    items: [
      { p: 'kanzpay', k: 'used', h: 'One ledger row per payment, by constraint',
        x: 'Commission accrual is <code>INSERT ... ON CONFLICT (origin_payment_request_id) DO NOTHING RETURNING id</code>. A redelivered webhook gets "already exists" and continues to the later steps. Cron-created invoices use a deterministic UUIDv5 of seller + frequency + period, so a rerun produces the same key.',
        f: ['kanzPay_Backend/src/modules/seller/commission-accrual.service.ts', 'kanzPay_Backend/src/common/uuid-v5.ts', 'kanzPay_Backend/src/modules/seller/seller-commission.cron.ts'] },
      { p: 'safegold', k: 'used', h: 'Sell gold: unique key, replay on conflict',
        x: 'Selling gold requires an <code>x-idempotency-key</code>. The row is inserted with a unique key; on a unique violation (23505) the service re-reads and replays, or returns 409 SELL_IN_PROGRESS. The Lean payout key is stable: <code>sell-payout:{transactionId}</code>.',
        f: ['safegold/apps/safegold-service/src/services/gold-sell.service.ts', 'safegold/apps/safegold-service/src/services/sell/sell-payout-idempotency.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Unique index stops the sign-in race',
        x: 'Two Google sign-ins for the same account racing could create two links. Migration 0001 adds <code>UNIQUE (provider_id, account_id)</code>; the comment says Better Auth checks in code, but the database enforces it against races.',
        f: ['tripfolio/packages/db/migrations/0001_auth_constraints.sql'] },
      { p: 'food', k: 'fix', h: 'Settlement junction is not unique',
        x: 'Food settlement writes <code>settlement_ledger_orders</code> to stop an order being settled twice, but <code>order_id</code> only has an index, not a unique constraint, and the daily job guards only with an in-process flag. With two replicas an order could be settled twice. Fix: unique index on <code>order_id</code>.',
        f: ['Food_app_APIs/src/database/schema.ts', 'Food_app_APIs/src/modules/payments/services/settlement.service.ts'] }
    ],
    say: 'My favourite concurrency tool is a unique key: in KanzPay one commission ledger row per payment request is enforced with ON CONFLICT DO NOTHING, so a redelivered webhook is harmless without any lock.'
  }
]);

U('lld-more', [
  { // 1. Library management system
    items: [
      { p: 'kanzpay', k: 'used', h: 'Balance vs lots, like book vs copy',
        x: 'KanzPay loyalty has the same "title vs copy" split. <code>buyer_loyalty_balances</code> is the total per buyer and seller; <code>buyer_loyalty_lots</code> are individual earns, each with its own <code>expires_at</code> (like copies with due dates), consumed soonest-expiring first. Every move is a ledger row unique per (payment request, entry type).',
        f: ['kanzPay_Backend/src/db/app/seller-loyalty.ts', 'kanzPay_Backend/src/modules/seller-loyalty/seller-loyalty-materialize.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Frozen rules per record, like a fine policy',
        x: 'A library fine policy can change; old loans keep the old rule. KanzPay does this for commission: each ledger row stores a <code>config_snapshot</code> and the rates used, so later admin edits never rewrite history.',
        f: ['kanzPay_Backend/src/db/app/seller-commission-ledgers.ts', 'kanzPay_Backend/src/modules/seller/commission-engine.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Media asset vs its derivatives',
        x: 'ADR-0012 plans one <code>media_assets</code> row with several derivatives (thumb 320 px, preview 1080 px, GPS stripped). Same modelling choice as Book and BookCopy: one logical thing, many physical files with their own status.',
        f: ['tripfolio/docs/adr/0012-media-limits-and-pipeline.md'] }
    ],
    say: 'Book versus copy shows up in KanzPay loyalty: a balance per buyer and seller, and individual earn lots with their own expiry that are redeemed soonest-expiring first.'
  },
  { // 2. Tic-tac-toe with an O(1) win check
    items: [
      { p: 'kanzpay', k: 'used', h: 'Running total instead of re-summing',
        x: 'The tic-tac-toe trick is "keep a running score instead of rescanning". KanzPay does it for the VAT threshold: on each sale it runs <code>lifetime_gross_sales_aed = lifetime_gross_sales_aed + x</code>, so the eligibility check reads one number instead of summing every past sale.',
        f: ['kanzPay_Backend/src/modules/seller/commission-accrual.service.ts', 'kanzPay_Backend/src/db/app/seller-profiles.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Payout scan sums each ledger separately',
        x: '<code>listUnsettledCustodyLedgers</code> runs one <code>SUM</code> query per candidate ledger (N+1). A maintained per-ledger or per-seller balance (updated in the same transaction as each custody entry) or one grouped query would make it O(1) per lookup.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
      { p: 'food', k: 'used', h: 'Per-buyer offer counter',
        x: 'Food keeps <code>offer_usages.total_count</code> per (offer, buyer) and bumps it atomically, so "has this buyer used it 3 times?" is one row read, not a count over all redemptions.',
        f: ['Food_app_APIs/src/modules/offers/offers.usage.repository.ts'] }
    ],
    say: 'The O(1) win check is just a running counter; in KanzPay we keep each seller lifetime gross sales as an atomic increment, so the VAT threshold check is one read instead of summing every sale.'
  },
  { // 3. ATM: states plus a chain for cash
    items: [
      { p: 'buyer', k: 'used', h: 'App lock and PIN states in the buyer app',
        x: 'Like an ATM asking for the PIN again, the buyer app locks after 60 seconds in the background (<code>APP_LOCK_MIN_BACKGROUND_MS</code>) and needs PIN or biometric unlock, with special rules while a card checkout is open. On the server, sensitive actions require a PIN-verified token (<code>requireAmr(["pin"])</code>).',
        f: ['kanzPay_Buyer/lib/security/app-lock-suppression.ts', 'kanzPay_Buyer/lib/security/pin-unlock-session.ts', 'kanzPay_Backend/src/common/middlewares/auth.middleware.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Recovery from several sources in order',
        x: 'Collecting a delinquent seller\'s overdue commission works like the cash chain: first skim from card money in custody (<code>recoverOverdueCommissionFromCard</code>), or from MBME withholds (<code>recoverOverdueCommissionFromMbme</code>); anything above the debt goes to <code>seller_credit_aed</code> for manual refund. A pure planner (<code>planOverdueRecovery</code>) decides the split.',
        f: ['kanzPay_Backend/src/modules/seller/seller-commission-recovery.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'A hard cap like an ATM limit',
        x: 'Custody payouts refuse more than 50,000 AED in one payment (<code>MAX_CUSTODY_PAYOUT_AED</code>, the UAE Open Finance single-payment ceiling), like an ATM per-withdrawal limit.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] }
    ],
    say: 'The ATM pattern of states plus a chain appears in KanzPay as PIN step-up and app lock on the buyer side, and on the backend as overdue commission recovered from card custody or MBME withholds in order, with any excess parked as seller credit.'
  },
  { // 4. Logger library
    items: [
      { p: 'food', k: 'used', h: 'JSON logs with a correlation id',
        x: 'Food uses winston with JSON output and an <code>AsyncLocalStorage</code> store, so every log line in one request carries the same <code>correlationId</code> without passing it around.',
        f: ['Food_app_APIs/src/shared/utils/logger.ts', 'Food_app_APIs/src/app.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Structured logs with redaction',
        x: 'TripFolio uses Fastify\'s pino logger, level by environment, with <code>redact</code> for cookies, authorization and set-cookie headers. Phones are logged through <code>maskPhone</code> (+91******3210), and OTP codes are never logged.',
        f: ['tripfolio/apps/api/src/app.ts', 'tripfolio/apps/api/src/auth/sms/types.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'console.* and full payloads',
        x: 'KanzPay logs with <code>console.*</code> and bracket prefixes, no request id, and <code>processOxyWebhook</code> prints every webhook payload with <code>JSON.stringify(payload, null, 2)</code> (names, phones, amounts). Better: a pino logger with levels and redaction, and an <code>x-request-id</code> passed to safegold-service and Oxy Auth.',
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts', 'kanzPay_Backend/src/common/request-log.ts'] }
    ],
    say: 'A good logger is structured, levelled, redacted and carries a request id; our Food API does that with winston and AsyncLocalStorage, while KanzPay still uses console logs that print full webhook payloads, which I would replace with pino and redaction.'
  },
  { // 5. How to run any machine-coding round
    items: [
      { p: 'tripfolio', k: 'used', h: 'Pure core first, failing test first',
        x: 'TripFolio\'s rule is "write the failing test first for domain logic". The money and OTP code are pure functions with injected <code>now</code>, unit tests plus fast-check properties (sum is preserved, all balances reach zero). That is the machine-coding recipe: core flow, then rules, then tests for edges.',
        f: ['tripfolio/packages/domain/src/money/settle.test.ts', 'tripfolio/.claude/rules/testing.md'] },
      { p: 'kanzpay', k: 'used', h: 'Functional core with self-checks',
        x: 'In KanzPay the tricky decisions are pulled into small pure modules (<code>cron-lease.ts</code>, <code>planOverdueRecovery</code>) and checked by small assert scripts. In an interview, keep the same shape: a pure function you can test in two minutes.',
        f: ['kanzPay_Backend/src/modules/cron/cron-lease.ts', 'kanzPay_Backend/src/modules/seller/seller-commission-recovery.selfcheck.ts'] },
      { p: 'tripfolio', k: 'used', h: 'AI-assisted, but every line explained',
        x: 'TripFolio was built with AI agents (architect, backend, security reviewer) under written rules, and the security reviewer found 6 real issues that were fixed with tests. In a live round you code alone, so practise explaining <code>split.ts</code>, <code>settle.ts</code> and <code>otp-guard.ts</code> line by line.',
        f: ['tripfolio/docs/HANDOFF.md', 'tripfolio/packages/domain/src/money/split.ts'] }
    ],
    say: 'In machine-coding rounds I follow the same rhythm as my TripFolio domain code: clarify, get the core flow working as pure functions, then add rules and test the edges with an injected clock and a couple of property-style checks.'
  }
]);

UL('vending', {
  items: [
    { p: 'kanzpay', k: 'used', h: 'Seller onboarding: states refuse wrong actions',
      x: 'Like Idle refusing "select", a KanzPay seller in a terminal state (APPROVED or REJECTED) never moves back to DRAFT: <code>nextStatusAfterMutation</code> returns terminal states unchanged and only promotes a draft when every onboarding step is complete.',
      f: ['kanzPay_Backend/src/modules/seller/seller.service.ts', 'kanzPay_Backend/src/db/app/enums.ts'] },
    { p: 'safegold', k: 'could', h: 'Gold buy as State classes',
      x: 'Press buttons in the wrong order in the lab, then think of a gold buy: a late confirm on a SAFEGOLD_TIMEOUT transaction should refund, not complete. One class per state (Pending, TimedOut, RefundPending, Completed) would make that refusal explicit instead of relying on scattered status updates.',
      f: ['safegold/apps/safegold-service/src/services/gold-buy.service.ts'] },
    { p: 'food', k: 'fix', h: 'Kitchen status accepts any order state',
      x: 'Moving a Food order to PREPARING today does not check the current state. In lab terms: the machine dispenses even if it was cancelled. Guard it with a transition table and a conditional UPDATE.',
      f: ['Food_app_APIs/src/modules/sellers/controllers/seller-orders.controller.ts'] }
  ],
  say: 'The vending lab is the same idea as our KanzPay seller onboarding, where terminal states never move; in the Food kitchen flow we were missing that guard, and a transition table fixes it.'
});

UL('seat', {
  items: [
    { p: 'food', k: 'used', h: 'Offer caps are seat holds done right',
      x: 'The lab\'s "check, then book" failure is what Food avoids for limited offers: the offer row is locked <code>FOR UPDATE</code> and the per-buyer counter is a conditional upsert that returns nothing when the cap is reached.',
      f: ['Food_app_APIs/src/modules/offers/offers.usage.repository.ts'] },
    { p: 'food', k: 'used', h: 'First accept wins, atomically',
      x: 'Driver assignment is one conditional UPDATE on <code>driver_status</code>; the loser sees <code>order:already_taken</code>, like the second person seeing the seat is taken.',
      f: ['Food_app_APIs/src/modules/orders/orders.repository.ts'] },
    { p: 'kanzpay', k: 'used', h: 'Holds that expire',
      x: 'A KanzPay payment request opened by a buyer is PAYMENT_INITIATED for 30 minutes, and safegold-service gold buys expire after <code>SAFEGOLD_BUY_EXPIRY_MINUTES</code>; paying after the lock lapsed triggers a refund, like a seat hold that fell off.',
      f: ['kanzPay_Backend/src/services/payment/payment-requests.client.ts', 'safegold/apps/safegold-service/src/services/gold-buy.service.ts'] }
  ],
  say: 'Our Food app uses the lab\'s safe mode for real: limited offers are claimed under a row lock with a conditional upsert, and driver assignment is a single conditional update where only the winner gets a row back.'
});

UL('payment-sm', {
  items: [
    { p: 'safegold', k: 'used', h: 'Duplicate webhooks: only one completes',
      x: '<code>completeSession</code> locks the session row; if it is already COMPLETED it returns <code>completedNow: false</code> and skips side effects. Raw events are also de-duplicated by a unique (provider, event_id).',
      f: ['safegold/apps/safegold-service/src/services/payment-session-lifecycle.service.ts'] },
    { p: 'kanzpay', k: 'used', h: 'Late failure after success is ignored',
      x: 'For seller payouts, <code>finalizeCustodyPayoutSuccess</code> returns early if the payout is already SUCCESS, and <code>finalizeCustodyPayoutFailed</code> also ignores a failure that arrives after success. That is the guarded mode in the lab: SUCCESS is final.',
      f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
    { p: 'safegold', k: 'fix', h: 'Naive mode still exists for gold transactions',
      x: 'Gold transaction statuses are updated without a "from" check, which is the lab\'s naive "status = event" mode. A late event could move a COMPLETED buy backwards. Fix: <code>UPDATE ... WHERE status = ANY(:allowedFrom)</code>.',
      f: ['safegold/apps/safegold-service/src/db/safegold/schema.ts'] }
  ],
  say: 'KanzPay payout finalization is the lab\'s guarded mode: success is final and a late failure is ignored. SafeGold gold transactions still update status directly, which is the naive mode, and I would add guarded transitions there.'
});

UL('elevator', {
  items: [
    { p: 'food', k: 'used', h: 'A dispatcher with a pluggable rule',
      x: 'The lab separates the lift from its scheduling strategy. Food dispatch does the same at a small scale: the dispatcher sends offers to drivers in rounds and the assignment itself is atomic; who gets asked first is the strategy part.',
      f: ['Food_app_APIs/src/modules/orders/services/dispatch.service.ts'] },
    { p: 'safegold', k: 'used', h: 'Routing: primary, then failover',
      x: 'safegold-service <code>chooseProvider</code> is a scheduler with an injected rule: try the primary PSP, skip it if its breaker is open or the seller is ineligible, then try the other, and record why.',
      f: ['safegold/apps/safegold-service/src/services/checkout-routing.service.ts'] },
    { p: 'food', k: 'could', h: 'Batch nearby drops like SCAN',
      x: 'SCAN keeps moving one way and picks everyone up. For Food express delivery, grouping orders along one direction of travel for a driver (instead of first-come order) would cut distance the same way.',
      f: ['Food_app_APIs/src/modules/orders/services/dispatch.service.ts'] }
  ],
  say: 'The elevator lab maps to our PSP routing in safegold-service and the Food driver dispatcher: the scheduling rule is a swappable strategy, and the shared state change is always atomic.'
});
