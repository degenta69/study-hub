/* Practice data: clarifying-question drills and short focused paths. */

S.clarifyAlways = [
  ['Who uses it, and how many?', 'Daily users and peak traffic decide whether one database is enough.'],
  ['What are the 3 or 4 must-have features for today?', 'Keeps the design small enough to finish in 45 minutes.'],
  ['More reads or more writes?', 'Read-heavy systems lean on caches and replicas; write-heavy ones on queues and partitioning.'],
  ['How fresh must data be? Is a few seconds old okay?', 'Decides strong vs eventual consistency.'],
  ['What happens if it is down for 5 minutes?', 'Tells you how much redundancy and failover to design.'],
  ['One country or worldwide?', 'Regions, latency and data residency rules.'],
  ['What is out of scope?', 'Agreeing on this early stops you designing things nobody asked for.']
];

S.clarify = [
  {
    id: 'pay-market', title: 'Design a payment system for a marketplace',
    k: 'Buyers pay sellers through your platform, you keep a fee, and sellers get paid out later.',
    qs: [
      ['Do we hold the money ourselves, or does a payment provider (Stripe, Razorpay) move it?', 'Holding funds needs licences; most designs integrate a PSP.'],
      ['Which payment methods: cards, UPI, bank transfer, wallets?', 'Each has different confirmation timing (instant vs async).'],
      ['Which currencies and countries?', 'Multi-currency changes the ledger and settlement design.'],
      ['How many payments per day, and what is the peak (festival sale)?', 'Sizes the database and queues.'],
      ['When and how are sellers paid: per order, daily batch, weekly?', 'Decides the payout and settlement pipeline.'],
      ['Refunds and partial refunds? Who pays the fee on a refund?', 'Changes ledger entries and seller balances.'],
      ['Is exactly-once charging a hard requirement (no double charge, ever)?', 'Leads to idempotency keys and reconciliation.'],
      ['Do we need a full audit trail for finance and regulators?', 'Leads to an append-only, double-entry ledger.']
    ]
  },
  {
    id: 'payout', title: 'Design a seller payout and settlement system',
    k: 'Every night, add up what each seller earned, subtract fees and refunds, and send the money to their bank.',
    qs: [
      ['How often do payouts run, and is there a minimum amount?', 'Batch timing and thresholds.'],
      ['Which bank or payout provider, and does it support idempotency keys?', 'The heart of "never pay twice".'],
      ['What if a seller\'s balance is negative because of refunds?', 'Carry forward, recover, or block.'],
      ['Which time zone defines "a day"?', 'Cut-off rules decide which orders go into which payout.'],
      ['Do sellers need statements or invoices?', 'Reporting reads from the ledger.'],
      ['What happens when the bank rejects or times out?', 'Retry rules and the "unknown" state.']
    ]
  },
  {
    id: 'url', title: 'Design a URL shortener',
    k: 'Turn a long link into a short one and send people to the long link when they open it.',
    qs: [
      ['How many new links per day, and how many clicks?', 'Usually reads are 100x writes: cache heavily.'],
      ['Custom aliases allowed?', 'Uniqueness checks on user-chosen keys.'],
      ['Do links expire?', 'Clean-up jobs and storage size.'],
      ['Do we need click analytics?', 'Adds an async event pipeline.'],
      ['How short must the code be?', 'Length decides how many links fit (62^7 ≈ 3.5 trillion).']
    ]
  },
  {
    id: 'chat', title: 'Design a chat app like WhatsApp',
    k: 'People send messages to each other and to groups, and see when messages are delivered and read.',
    qs: [
      ['One-to-one only, or groups too? Maximum group size?', 'Group size limits fan-out.'],
      ['Read receipts, online status, last seen?', 'Each one is extra traffic; they can be dropped on peak days.'],
      ['Are messages stored on the server forever, or only until delivered?', 'Storage size and privacy.'],
      ['Media (images, video)?', 'Object storage and CDN.'],
      ['End-to-end encryption required?', 'Changes what the server can see and search.'],
      ['How many daily users and messages?', 'Connection servers and message storage sizing.']
    ]
  },
  {
    id: 'notify', title: 'Design a notification service',
    k: 'Other services ask "tell this user X"; you pick SMS, email or push, respect their settings, and retry if delivery fails.',
    qs: [
      ['Which channels: SMS, email, push, WhatsApp?', 'One adapter and queue per channel.'],
      ['Transactional (OTP, receipts) or marketing, or both?', 'Different priorities, opt-out rules and quiet hours.'],
      ['How fast must an OTP arrive?', 'Priority queues for urgent messages.'],
      ['Do users control preferences per channel and topic?', 'A preference store checked before sending.'],
      ['Do we need delivery status and retries?', 'Status table, provider callbacks, dead letter queue.'],
      ['Volume at peak (a sale announcement)?', 'Rate limits per provider and batching.']
    ]
  },
  {
    id: 'ratelimit', title: 'Design a rate limiter',
    k: 'Stop any one user or IP from sending too many requests, across all your servers.',
    qs: [
      ['Limit by what: user, API key, IP, endpoint?', 'Decides the key you count on.'],
      ['Hard limit, or allow short bursts?', 'Sliding window for a strict limit; token bucket for controlled bursts. (A fixed window can let 2x through at window edges.)'],
      ['One server or many? One region or several?', 'Shared state in Redis, and how exact it must be.'],
      ['What happens to rejected requests: 429, or queue them?', 'Client behaviour and Retry-After.'],
      ['If the limiter itself fails, do we allow or block traffic?', 'Fail open vs fail closed.']
    ]
  },
  {
    id: 'feed', title: 'Design a news feed',
    k: 'Show each user recent posts from the people they follow, newest or most relevant first.',
    qs: [
      ['How many people does a user follow, and how many followers can one account have?', 'Celebrities break push fan-out.'],
      ['Chronological or ranked?', 'Ranking adds a scoring service.'],
      ['How fresh must the feed be?', 'Precompute vs compute on read.'],
      ['Text only, or images and video?', 'Media storage and CDN.'],
      ['Daily active users?', 'Cache size for precomputed feeds.']
    ]
  },
  {
    id: 'nearby', title: 'Design "find drivers near me" (ride hailing)',
    k: 'Riders ask for a cab; you find free drivers close to them, fast, while drivers keep moving.',
    qs: [
      ['How often do drivers send their location?', 'Location updates are the main write load.'],
      ['How far is "near": 2 km, 5 km?', 'Decides grid or geohash cell size.'],
      ['How many drivers online at peak, in one city?', 'Sizes the in-memory index.'],
      ['Do we match one driver or broadcast to several?', 'Matching logic and locking a driver.'],
      ['Which cities: one or many?', 'Shard by city or region.']
    ]
  },
  {
    id: 'upload', title: 'Design photo upload and sharing',
    k: 'Users upload photos, see thumbnails quickly, and share them with friends.',
    qs: [
      ['Maximum file size and types?', 'Upload limits and validation.'],
      ['Private by default, or public?', 'Signed URLs vs public CDN.'],
      ['Which thumbnail sizes, and how fast after upload?', 'Async processing pipeline.'],
      ['How many uploads per day?', 'Storage growth per year.'],
      ['Do we strip location (EXIF) data?', 'Privacy.']
    ]
  },
  {
    id: 'parking', title: 'LLD: Design a parking lot',
    k: 'A low-level design round: classes and code for a car park with several floors and gates.',
    qs: [
      ['Which vehicle types and spot sizes? Can a bike use a car spot?', 'Allocation rules.'],
      ['How is pricing done: hourly, flat, different for weekends?', 'Pricing strategy.'],
      ['How many entry and exit gates?', 'Concurrency: two gates, one spot.'],
      ['Do we need reservations or EV charging?', 'Extra states and spot types.'],
      ['Should I write runnable code with tests, or classes and key methods?', 'Sets expectations for the round.']
    ]
  }
];

/* Focused short paths for when an interview is close. */
S.paths = [
  {
    id: 'payments5', title: 'Payments system design round in 5 days',
    blurb: 'For a backend or system design round about payments (like a fintech "design a payment system" interview). About 3 hours a day.',
    days: [
      { title: 'Money basics and never charging twice', lessons: ['be-idem', 'sd-payments'], labs: ['idem', 'payment-sm'], tasks: ['Explain aloud: why a timeout means "unknown", not "failed".', 'Clarify drill: "Design a payment system for a marketplace".'] },
      { title: 'Ledgers, transactions and locks', lessons: ['sd-ledger', 'db-tx', 'db-locks'], labs: ['race', 'outbox'], tasks: ['Draw a double-entry ledger for: buyer pays ₹1000, platform fee ₹50, seller gets ₹950.'] },
      { title: 'Webhooks, queues and failures', lessons: ['be-outbox', 'be-queues', 'be-failures'], labs: ['queue', 'circuit', 'saga'], tasks: ['Say the five lines: idempotency key, webhook dedupe, timeout means unknown, outbox, reconciliation.'] },
      { title: 'Payouts, reconciliation and scale', lessons: ['sd-payouts', 'sd-estimation', 'sd-method'], labs: ['estimate', 'twopc'], tasks: ['Clarify drill: "Design a seller payout and settlement system".', 'Estimate: 1 million payments a day. Writes per second at peak? Ledger rows per day?'] },
      { title: 'Mock day', lessons: [], labs: [], tasks: ['Full 45-minute mock on "Design a payment system" with a friend or a timer. Score yourself with the mock rubric.', 'Read your project stories (TripFolio money core, KanzPay webhooks and payouts) and say each in 60 seconds.', 'Night before: rest. Morning: the 30-minute routine on the Practice page.'] }
    ]
  },
  {
    id: 'fundamentals7', title: 'Backend fundamentals in 7 days',
    blurb: 'If a round is a week away and fundamentals are the weak spot. The questions interviewers ask most, in order.',
    days: [
      { title: 'JavaScript and the event loop', lessons: ['js-promises', 'js-loop'], labs: ['event-loop'], tasks: [] },
      { title: 'Node under load', lessons: ['node-runtime', 'node-scaling'], labs: ['block-loop'], tasks: [] },
      { title: 'SQL and transactions', lessons: ['db-sql', 'db-tx', 'db-locks'], labs: ['race'], tasks: [] },
      { title: 'Indexes and pools', lessons: ['db-index', 'db-pool'], labs: ['index', 'pool'], tasks: [] },
      { title: 'HTTP, caching and Redis', lessons: ['be-http', 'be-redis'], labs: ['cache'], tasks: [] },
      { title: 'Reliability', lessons: ['be-idem', 'be-queues', 'be-failures'], labs: ['idem', 'queue'], tasks: [] },
      { title: 'Mock day', lessons: [], labs: [], tasks: ['Quiz mode: 40 cards, spoken answers, 2-minute timer.', 'One full mock round with the rubric.'] }
    ]
  }
];
