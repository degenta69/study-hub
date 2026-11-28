/* System design track */

L('sd-method', {
  track: 'sd',
  title: 'How to run a system design round',
  why: 'Most candidates fail on structure, not knowledge: they start drawing before asking anything.',
  topics: [
    {
      t: 'The 8 steps',
      k: 'Before building a sandcastle: ask how big, where, and whether waves come. Then plan, then build, then check what happens when a wave hits.',
      simple: [
        '<b>1. Clarify</b> (3 min): "Before I draw, can I ask a few questions?" Who uses it, what exactly must it do, how much traffic, which regions.',
        '<b>2. Must-haves</b> (1 min): say the rules that must always be true, like "never charge twice".',
        '<b>3. Rough numbers</b> (2 min): requests per second and data size.',
        '<b>4. APIs</b> (3 min): 3 or 4 endpoints.',
        '<b>5. Data model</b> (3 min): main tables and unique keys.',
        '<b>6. Main flow</b> (10 min): draw the happy path left to right, talking while you draw.',
        '<b>7. Failures</b> (15 min): for each box, what if it is slow, down, duplicated, or crashes halfway?',
        '<b>8. Trade-offs and scale</b> (5 min): what you would change at 10× and what you rejected. Then: "Which part should I go deeper on?"'
      ],
      say: 'I will clarify requirements, state the must-haves, estimate load, define APIs and data, draw the main flow, then walk through failures and trade-offs.',
      trap: 'Drawing boxes in the first minute.'
    },
    {
      t: 'Estimating without a calculator',
      k: 'Round numbers you can multiply in your head.',
      simple: [
        'One day is about 86,400 seconds; call it <b>100,000</b>.',
        '1 million requests a day is about <b>12 per second</b>. 100 million a day is about 1,200 per second.',
        'Peak is usually 2 to 10 times the average.',
        'Storage: rows per day × bytes per row × days kept.',
        'Always say the conclusion: "This is small for one Postgres, so the hard part is correctness, not scale."'
      ],
      say: '100,000 events a day is about one per second; even 10× peak is easy for one database. So I will focus on correctness and failure handling.',
      trap: 'Doing the maths and not drawing a conclusion from it.'
    },
    {
      t: 'Drawing and talking',
      k: 'Few boxes, big and clear, and narrate like a cooking show.',
      simple: [
        'Draw while you talk; never go silent for more than a few seconds.',
        'Left to right in request order, number the arrows (1, 2, 3).',
        'Tables as a note next to the database, not as boxes.',
        'Start with the simplest version that works; add queues, caches and workers only when you reach a reason for them.'
      ],
      say: 'That is the main flow. Do you want me to go deeper on failures, data consistency or scaling?',
      trap: 'A 20-box diagram you cannot defend line by line.'
    }
  ],
  qs: [
    ['What do you do in the first five minutes of a design round?', 'Ask clarifying questions, repeat the scope back, state the must-haves, and estimate the load.'],
    ['Estimate requests per second for 50 million requests a day.', '50M divided by about 100,000 seconds is about 500 per second on average; plan for 1,000 to 5,000 at peak.']
  ],
  res: [['Hello Interview: Delivery framework', 'https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery']]
});

L('sd-scaling', {
  track: 'sd',
  title: 'Scaling and load balancing: from 1,000 to 10,000 users and beyond',
  why: 'Asked: what breaks first at 10x users, horizontal vs vertical, how a load balancer works, round robin vs weighted, login flow behind a load balancer.',
  topics: [
    {
      t: 'Vertical vs horizontal scaling',
      k: 'Vertical: give your one worker a bigger desk and a faster computer. Horizontal: hire more workers.',
      simple: [
        '<b>Vertical scaling</b>: a bigger machine (more CPU, RAM). Easy, no code changes, but there is a ceiling, it costs more per step, and one machine is still a single point of failure.',
        '<b>Horizontal scaling</b>: more machines behind a load balancer. Almost no ceiling and survives one machine dying, but your app must be <b>stateless</b>: no sessions or files stored only on one server.',
        'Databases are usually scaled vertically first, then with read replicas, then by splitting data (sharding) only if really needed.'
      ],
      say: 'Vertical is a bigger box: simple but capped and a single point of failure. Horizontal is more boxes behind a load balancer: needs stateless app servers, with sessions in Redis or tokens.',
      trap: 'Jumping to sharding first.'
    },
    {
      t: 'Load balancers and their algorithms',
      k: 'A traffic officer sending cars to free roads, and not sending any to a road that is closed.',
      simple: [
        'A load balancer sits in front of your servers and spreads requests across them. It runs <b>health checks</b> and stops sending traffic to unhealthy servers.',
        '<b>Round robin</b>: server 1, 2, 3, 1, 2, 3. Simple; fine when servers and requests are similar.',
        '<b>Weighted round robin</b>: a bigger server gets more turns (weight 2 means twice as many). Use when machines differ, or to send 10% of traffic to a new version (canary).',
        '<b>Least connections</b>: send to the server with the fewest active requests. Better when some requests are slow.',
        '<b>IP hash / sticky sessions</b>: the same user always goes to the same server. Needed for apps that keep sessions in server memory, and for Socket.IO when it starts with long-polling. A plain WebSocket already stays on the server it connected to.',
        '<b>L4</b> load balancers route by IP and port (fast). <b>L7</b> understand HTTP: route by path or header, terminate TLS (AWS ALB is L7).'
      ],
      say: 'Round robin for identical servers, weighted round robin for different sizes or canary releases, least connections for uneven request times, sticky sessions only when connections are stateful. Health checks remove bad servers.',
      trap: 'Forgetting health checks.'
    },
    {
      t: 'A login request behind a load balancer, end to end',
      k: 'The guard at the gate checks you, sends you to any free counter, the counter checks your password, gives you a pass, and every counter in the building accepts that pass.',
      simple: [
        'Browser sends <code>POST /login</code> over HTTPS. DNS points to the load balancer.',
        'The load balancer ends TLS, picks a healthy app server (round robin or least connections), forwards the request.',
        'The app server validates input, rate-limits login attempts (Redis), loads the user from the database, compares the password hash with bcrypt.',
        'On success it creates a short-lived access token (JWT) and a refresh token, or a session id stored in Redis.',
        'Response returns, usually setting an <code>HttpOnly</code>, <code>Secure</code> cookie.',
        'The next request may hit a different server. That is fine because the token is self-contained or the session is in shared Redis. No sticky sessions needed.'
      ],
      say: 'LB terminates TLS and forwards to any healthy instance; the app rate-limits, verifies the bcrypt hash, issues a token or a Redis-backed session, and because state is shared, any instance can serve the next request.',
      trap: 'Storing the session in one server\'s memory.'
    },
    {
      t: 'What breaks first when you grow 10×',
      k: 'When ten times more guests arrive, the narrowest door jams first. Find that door before widening the others.',
      simple: [
        '10,000 monthly active users is not huge. Do the maths first: maybe a few hundred active at the same time and tens of requests per second.',
        'Usually first to break: <b>the database</b>. Slow queries without indexes, N+1 queries, connection pool limits, lock contention.',
        'Next: single-server setup (one instance, no redundancy), in-memory sessions or caches, heavy work inside requests, file uploads stored on local disk.',
        'Fix it in this order. First measure (APM tools, slow query log). Then add indexes and fix slow queries. Then size connection pools correctly and cache hot reads. Then move heavy work to queues. Then run 2 or more stateless servers behind a load balancer. Only then add read replicas and a CDN for static files.',
        'Keep it running while changing: deploy gradually, feature flags, alerts on latency and error rate.'
      ],
      say: 'First I measure. Typically the database breaks first: missing indexes, N+1, pool limits. I fix queries, cache hot reads, move slow work to queues, run multiple stateless instances behind a load balancer, add read replicas and a CDN, and roll out gradually with monitoring.',
      trap: 'Proposing Kubernetes and Kafka before measuring anything.'
    },
    {
      t: 'Replicas, sharding and CAP',
      k: 'Copies of the notebook for reading; splitting the notebook in two when it is too fat; and deciding what to do if the two shops cannot phone each other.',
      simple: [
        '<b>Read replicas</b> copy the main database for reading. They lag slightly, so read just-written or money data from the primary.',
        '<b>Sharding</b> splits data across databases by a key (like user id). Powerful, but cross-shard queries and transactions become hard. Last resort.',
        '<b>CAP</b>: when the network between parts of a system breaks, you choose between staying <b>consistent</b> (refuse some requests) or <b>available</b> (answer, maybe with old data). For moving money, choose consistency.'
      ],
      say: 'Replicas for read scale with care for lag; sharding by an access key as a last resort; for money writes I choose consistency during a partition.',
      trap: 'Checking a balance on a lagging replica before a debit.'
    }
  ],
  qs: [
    ['Horizontal vs vertical scaling?', 'Vertical adds resources to one machine (simple, capped, single point of failure). Horizontal adds machines behind a load balancer (needs stateless services, scales further, more resilient).'],
    ['What is load balancing and how does it work?', 'A component in front of servers that spreads requests by an algorithm, runs health checks, and stops routing to unhealthy servers.'],
    ['Explain round robin and weighted round robin.', 'Round robin sends requests to servers in turn. Weighted gives more turns to servers with higher weights, for bigger machines or canary releases.'],
    ['On what factors does a load balancer distribute requests?', 'Algorithm (round robin, weighted, least connections, hash), server health, sometimes response time, and stickiness rules.'],
    ['Explain a login request behind a load balancer.', 'TLS at the LB, forwarded to a healthy instance; rate limit, load user, compare bcrypt hash, issue token or Redis session, set secure cookie; any instance can serve later requests.'],
    ['App built for 1,000 users now has 10,000. What breaks first and what do you change?', 'Measure first; usually the DB (indexes, N+1, pool). Fix queries, cache, queue heavy work, run multiple stateless instances behind an LB, add replicas and CDN, deploy gradually with alerts.']
  ],
  res: [['System Design Primer', 'https://github.com/donnemartin/system-design-primer']]
});

L('sd-payments', {
  track: 'sd',
  title: 'How payments work: lifecycle, webhooks and gateway adapters',
  why: 'The domain you work in. Use the right words for every stage and explain webhooks and status mapping clearly.',
  topics: [
    {
      t: 'The money path and the words',
      k: 'Authorise is "hold this money". Capture is "now actually take it". Void is "never mind". Refund is "give it back". Chargeback is "the customer\'s bank forced it back".',
      simple: [
        'People involved: customer, merchant, payment gateway (PSP), and the banks and card networks behind it.',
        '<b>Authorisation</b>: the customer\'s bank approves and holds the money. <b>Capture</b>: the merchant actually collects it. <b>Void</b>: cancel before capture.',
        '<b>Settlement</b>: the provider later pays the platform. <b>Payout</b>: the platform pays the seller. These happen on different schedules.',
        '<b>Refund</b>: a new transaction returning money. <b>Chargeback</b>: the customer disputes with their bank, sometimes weeks later.',
        'Only money that is confirmed captured should count toward a seller\'s settlement.'
      ],
      say: 'Authorised is not captured, captured is not settled, settled is not paid out, and a chargeback can arrive after all of that.',
      trap: 'Treating an order status "PAID" as captured money.'
    },
    {
      t: 'Webhooks: the provider calls you back',
      k: 'Instead of phoning the bank every minute, the bank phones you. But you check the caller\'s voice, write down every call, and stay calm if they call twice.',
      simple: [
        'A <b>webhook</b> is an HTTP request the provider sends to your server when something happens ("payment succeeded").',
        '<b>Verify</b> the signature (an HMAC over the raw body, with a timestamp) so nobody can fake it.',
        '<b>Store</b> the event with a unique (provider, event id) and ignore duplicates.',
        '<b>Answer 200 quickly</b>, then process in the background.',
        'Webhooks can arrive late, twice or out of order, so status only moves forward and you may re-check status with the provider.',
        'Webhooks can also go missing, so a background job checks payments stuck in PENDING with the provider\'s status API.'
      ],
      say: 'Verify, store with dedupe, return 200 fast, process async with forward-only state changes; a poller checks stuck pending payments because webhooks can be lost.',
      trap: 'Trusting the browser redirect to the success page as proof of payment.'
    },
    {
      t: 'Payment request vs session, and the gateway adapter',
      k: 'The bill stays on the table even if your first card is declined. You just try again another way.',
      simple: [
        'A <b>payment request</b> is the bill: who pays whom and how much. A <b>payment session</b> is one attempt to pay it, with one method and one provider. A failed bank attempt can be followed by a card attempt without a new bill.',
        'Each provider has a different API. You define one interface (createPayment, getStatus, refund, parseWebhook) and write one <b>adapter</b> per provider that translates.',
        'A <b>resolver</b> picks the provider based on merchant settings, country, currency and method.',
        'Trade-off: more upfront work, but adding a provider no longer touches business logic.'
      ],
      say: 'Request is the bill, session is an attempt. Providers sit behind one interface with an adapter each, chosen by a resolver; the cost is upfront abstraction work, the benefit is that new providers do not touch core logic.',
      trap: 'Provider-specific if-statements all over the payment service.'
    },
    {
      t: 'Refund state machine',
      k: 'A refund is a little journey: requested, sent to the bank, then done or failed. It never jumps backwards.',
      simple: [
        'Refund states: <code>REQUESTED</code> → <code>PROCESSING</code> → <code>SUCCEEDED</code> or <code>FAILED</code>.',
        'Payment states move to <code>PARTIALLY_REFUNDED</code> or <code>REFUNDED</code> based on total succeeded refunds.',
        'Before creating a refund, lock the payment row and check captured minus already-refunded amount, so two refunds cannot exceed the payment.',
        'Call the provider after commit with an idempotency key; the webhook moves the refund forward.',
        'Side effects (loyalty points, notifications) are reversed through outbox events after success.'
      ],
      say: 'Refunds are their own records with a forward-only state machine; the payment state is derived from total succeeded refunds; follow-ups like points reversal run from outbox events.',
      trap: 'Editing the original payment amount.'
    }
  ],
  qs: [
    ['Authorisation vs capture vs settlement vs payout?', 'Authorisation holds funds, capture collects them, settlement is the provider paying the platform, payout is the platform paying the seller.'],
    ['Is a webhook the source of truth?', 'It is a notification. Verify and dedupe it, and confirm with the provider status API when unsure. Reconciliation compares provider records and your ledger.'],
    ['What if the webhook never arrives?', 'A scheduled job checks payments pending too long with the provider status API; daily reconciliation catches the rest.'],
    ['How do you handle a refund request?', 'Lock payment, check refundable amount, create refund record with idempotency key and outbox event, commit, call provider, finalise on webhook, then reverse side effects.']
  ],
  res: [['Stripe docs: Webhooks', 'https://docs.stripe.com/webhooks']]
});

L('sd-ledger', {
  track: 'sd',
  title: 'Ledgers, money maths, settlement and reconciliation',
  why: 'Refund after payout, negative seller balance, minor units and time zones came up in a fintech round.',
  topics: [
    {
      t: 'Double-entry, gently',
      k: 'Money never appears or disappears. It only moves from one jar to another, and every move is written twice: "out of this jar" and "into that jar".',
      simple: [
        'Instead of storing a balance and changing it, you write <b>entries</b>: each transaction has at least two lines that add up to zero (debits equal credits).',
        'Balances are calculated by adding up entries (often cached for speed).',
        'Entries are never edited or deleted. Mistakes and refunds are fixed with new <b>reversal</b> entries.',
        'Result: you can always answer "where did this money go?"'
      ],
      say: 'We never just update a balance. We post balanced, immutable entries and derive balances, so every amount is traceable and corrections are new reversing entries.',
      trap: 'A single transactions table with editable amounts.'
    },
    {
      t: 'Worked example: a sale, a payout, then a refund',
      k: 'The shop sells a cake for 100, keeps 10 as its fee, owes the baker 90, pays the baker, then the customer returns the cake.',
      simple: [
        'Sale (illustrative): money receivable from gateway +100; owed to seller +90; platform commission +10.',
        'Payout: owed to seller −90; cash −90 (money left the bank).',
        'Refund after payout: we return 100 to the customer. Commission is reversed (−10). The seller already has their 90, so now the seller <b>owes us 90</b>: a seller receivable.',
        'Next settlement: new earnings minus 90. If earnings are less than 90, the balance carries over negative or a recovery process starts. That is a contract decision; ask the interviewer.'
      ],
      say: 'A refund after payout posts reversal entries and turns the seller\'s share into a receivable that is netted off their next settlement.',
      trap: 'Editing or deleting the original sale entries.'
    },
    {
      t: 'Money and time rules',
      k: 'Count in the smallest coin, and agree what "today" means before you add things up.',
      simple: [
        'Store money as whole numbers in the smallest unit: AED 150.75 is 15075 fils; ₹100.50 is 10050 paise. Floats give rounding errors.',
        'Store the currency with every amount; some currencies have 0 or 3 decimals.',
        'Decide where rounding happens, and split leftovers on purpose: 100 split three ways is 34, 33, 33.',
        'Store times in UTC. Define the business day in the business time zone (for example Asia/Dubai) and use half-open windows: from start (inclusive) to end (exclusive).',
        'Settle on <b>captured_at</b>, not order created_at, and put late events into the next cycle as adjustments.'
      ],
      say: 'Integers in minor units with currency, explicit rounding, UTC timestamps, business-day windows in the business time zone, settled by capture time with late adjustments.',
      trap: 'parseFloat and toFixed(2) for money.'
    },
    {
      t: 'Reconciliation',
      k: 'Every evening, compare your notebook with the bank\'s statement line by line and circle anything that does not match.',
      simple: [
        'Match your records with the provider\'s report (and bank statements) by reference id.',
        'Mismatch types: missing on our side, missing on theirs, different amount, different status, duplicates.',
        'Fix safe ones automatically (a missed webhook: apply the provider\'s final status). Send the rest to a human queue with alerts.'
      ],
      say: 'Daily reconciliation against provider and bank reports is the last line of defence; safe breaks auto-heal, the rest go to an ops queue.',
      trap: 'Not mentioning reconciliation at all.'
    }
  ],
  qs: [
    ['A refund arrives after the seller was already paid. What does the next settlement look like?', 'Post reversal entries; the seller\'s share becomes a receivable. The next settlement nets new earnings against it; if smaller, carry a negative balance or start recovery per contract.'],
    ['Why not store money as float?', 'Floats cannot represent most decimals exactly, so totals drift. Use integer minor units with an explicit rounding rule.'],
    ['How do you prevent paying a seller twice if the settlement job runs twice?', 'Unique key on (seller, date, currency) with an atomic insert, atomic claim to PROCESSING, one stable payout id used as the provider idempotency key, status checks before retries, and reconciliation.']
  ],
  res: [['Modern Treasury: Accounting for developers', 'https://www.moderntreasury.com/journal/accounting-for-developers-part-i']]
});

L('sd-payouts', {
  track: 'sd',
  title: 'Design walkthrough: pay out to workers or sellers',
  why: 'The most likely payments design prompt. Practise it until you can run it in 45 minutes.',
  topics: [
    {
      t: 'Clarify and set the rules',
      k: 'Ask who gets paid, how, how often and how many, before drawing anything.',
      simple: [
        'Questions: Who are we paying, by UPI or bank? Instantly on request, or daily batches? How many per day? Minimum amount? One provider or several? KYC needed? What if bank details are wrong?',
        'Repeat back: "About 100,000 workers, paid by UPI through one provider, from a wallet balance."',
        'Must-haves: never pay twice, never lose a payout, always know the final status.'
      ],
      say: 'Before drawing: who, how, how often, how many, which providers, and what happens with bad bank details. Must-haves: never pay twice, never lose a payout, always know the status.',
      trap: 'Skipping clarifying questions.'
    },
    {
      t: 'APIs, tables and the main flow',
      k: 'Take the coins out of the piggy bank into an "on the way" envelope first, then send the envelope, then mark it delivered.',
      simple: [
        'APIs: <code>POST /payouts</code> with <code>Idempotency-Key</code>; <code>GET /payouts/:id</code>; <code>POST /webhooks/:provider</code>.',
        'Tables: payouts (unique idempotency key, status, provider_ref), ledger_entries, outbox_events, webhook_events (unique provider + event id).',
        '1. In one transaction: check balance, create payout CREATED, move money from wallet to "in transit" in the ledger, add an outbox row.',
        '2. A worker claims the outbox row (SKIP LOCKED), marks PROCESSING, calls the provider using our payout id as reference and idempotency key.',
        '3. Webhook says SUCCESS: move in-transit to paid. FAILED: reverse back into the wallet and tell the worker.',
        '4. A poller checks payouts stuck PENDING; daily reconciliation compares with the provider report.'
      ],
      say: 'Reserve the money in the ledger at request time, call the provider after commit with our payout id as the idempotency key, and finalise from the webhook or poller.',
      trap: 'Deducting the wallet only after the provider confirms, which lets two withdrawals both pass.'
    },
    {
      t: 'The failure walk',
      k: 'Point at each box and ask "what if this breaks?"',
      simple: [
        'Double tap: same idempotency key returns the first payout.',
        'Provider timeout: keep PENDING, check status before retrying.',
        'Webhook lost: poller. Webhook twice: unique event id, status only moves forward.',
        'Worker crash mid-job: row lease expires, another worker retries; handlers are idempotent.',
        'Wrong bank details: provider FAILED, reverse to wallet, ask user to fix; verify accounts at onboarding.',
        'Provider down: events wait in the outbox with backoff; switch provider only for payouts never sent.',
        'At scale: more workers (SKIP LOCKED), a shared rate limiter for the provider, batching to save fees.'
      ],
      say: 'Every failure maps to a mechanism: idempotency key, pending plus status check, poller, event dedupe, lease expiry, ledger reversal, outbox retry and reconciliation.',
      trap: 'Answering "we have retries" to every failure.'
    }
  ],
  qs: [
    ['Walk me through a payout from request to bank.', 'Idempotent POST; one transaction reserves funds in the ledger, creates the payout and an outbox row; worker calls the provider with our payout id; webhook or poller finalises; reconciliation checks daily.'],
    ['Where is the wallet balance reduced?', 'At request time in the same transaction that creates the payout, by moving funds to an in-transit account.']
  ],
  res: [['Hello Interview: Delivery framework', 'https://www.hellointerview.com/learn/system-design/in-a-hurry/delivery']]
});

L('sd-telemetry', {
  track: 'sd',
  title: 'Design walkthrough: vehicle telemetry for a lender',
  why: 'A real round: 200 growing to 20,000 financed EVs sending readings every 30 seconds, with duplicates, late readings, clock drift, slow queries and risk scoring.',
  topics: [
    {
      t: 'Numbers first',
      k: 'Count the letters arriving each second before designing the post office.',
      simple: [
        '20,000 vehicles × 1 reading per 30 seconds = about <b>670 readings per second</b>.',
        'Per day: 670 × 86,400 ≈ <b>58 million rows</b>. At about 200 bytes each, that is roughly 12 GB a day before compression.',
        'At 200 vehicles it is only about 7 per second: one Postgres table is plenty. At 20,000 it is still manageable, but you need partitioning, retention and a smarter "latest state".',
        'Conclusion to say: the hard parts are correctness (duplicates, ordering, clocks) and storage growth, not raw throughput.'
      ],
      say: '20,000 vehicles every 30 seconds is about 670 writes a second and roughly 58 million rows a day, so I need batching, time partitioning and retention, while correctness is the real challenge.',
      trap: 'Skipping the numbers.'
    },
    {
      t: 'Duplicates: store each event once',
      k: 'Each reading has a ticket number. If the same ticket shows up again, file it in the bin.',
      simple: [
        'Devices resend when they do not get an acknowledgement, so duplicates are normal.',
        'Each reading has an <b>event id</b> (or use vehicle id plus device timestamp plus sequence number).',
        'Put a unique constraint on <code>(vehicle_id, event_id)</code> and insert with <code>ON CONFLICT DO NOTHING</code>. Duplicates simply insert nothing.',
        'With a queue in front, consumers are at-least-once anyway, so this constraint is what makes it safe.'
      ],
      code: `INSERT INTO telemetry (vehicle_id, event_id, recorded_at, battery_pct, lat, lng, speed)
VALUES ($1, $2, $3, $4, $5, $6, $7)
ON CONFLICT (vehicle_id, event_id) DO NOTHING;`,
      say: 'A unique key on vehicle id and event id with ON CONFLICT DO NOTHING stores each reading exactly once, no matter how many times it arrives.',
      trap: 'Deduplicating in memory on one server.'
    },
    {
      t: 'Late readings: event time vs arrival time',
      k: 'A postcard written at 9:00 arrives at 9:05, after a postcard written at 9:02. You should not believe the 9:00 card is the latest news just because it arrived last.',
      simple: [
        '<b>Event time</b> is when the vehicle recorded the reading. <b>Processing (arrival) time</b> is when your server received it.',
        'If you set "current state" to whatever arrived last, the 9:00 reading (arriving at 9:05) overwrites the newer 9:02 one. The dashboard now shows an old location and battery.',
        'Fix: always store the reading in history, but only update the current state if its event time is <b>newer</b> than what is stored.',
        'For aggregates like "km driven per hour", group by event time and allow late data to update past buckets for a while.'
      ],
      code: `INSERT INTO vehicle_latest_state (vehicle_id, recorded_at, battery_pct, lat, lng)
VALUES ($1, $2, $3, $4, $5)
ON CONFLICT (vehicle_id) DO UPDATE
SET recorded_at = EXCLUDED.recorded_at,
    battery_pct = EXCLUDED.battery_pct,
    lat = EXCLUDED.lat,
    lng = EXCLUDED.lng
WHERE vehicle_latest_state.recorded_at < EXCLUDED.recorded_at;`,
      say: 'I keep both event time and arrival time. History stores everything; the latest-state row only updates when the incoming event time is newer, so a late reading never overwrites fresher data.',
      trap: 'Using "last arrived wins" for current state.'
    },
    {
      t: 'Clock differences between devices and servers',
      k: 'Some watches run fast, some slow. You compare each watch to the school bell to know how wrong it is.',
      simple: [
        'Device clocks drift or reset (a dead battery can send it back to 1970).',
        'Store <b>both</b> the device timestamp and the server receive timestamp.',
        'Detect drift: compare them. A gap that is consistently large for one device (say, readings "from the future" or hours behind while online) means its clock is off.',
        'Have devices sync with NTP or GPS time; the server can send its time in each acknowledgement so the device can correct.',
        'Reject or flag clearly impossible times (future or far past), and use a per-device sequence number to order readings when timestamps are unreliable.'
      ],
      say: 'Store device and server timestamps, measure their difference per device to detect skew, flag impossible values, sync clocks via NTP or GPS, and use per-device sequence numbers as a fallback for ordering.',
      trap: 'Trusting only the server time, which loses the true order of offline readings.'
    },
    {
      t: 'The architecture, device to dashboard',
      k: 'Mailboxes collect letters, sorters check and file them, a librarian keeps the history, and a manager reads a one-page summary every morning.',
      simple: [
        '<b>Ingest</b>: devices send over MQTT (good for unstable mobile networks) or HTTPS to an ingestion service (or AWS IoT Core). It authenticates each device and validates the payload.',
        '<b>Buffer</b>: put readings on Kafka (or Kinesis/SQS), keyed by vehicle id so each vehicle\'s readings stay in order.',
        '<b>Process</b>: consumers dedupe, validate (battery 0 to 100, plausible GPS jumps, temperature range), flag faulty readings, write history in batches, and update latest state.',
        '<b>Store</b>: history in TimescaleDB or time-partitioned Postgres with compression and retention (for example raw for 90 days, hourly rollups for years); latest state in a small table (and Redis for the live map).',
        '<b>Risk engine</b>: scheduled and event-driven jobs compute risk per vehicle; results in a risk table.',
        '<b>Dashboard</b>: lender UI reads latest state, risk scores and alerts; live updates via SSE or WebSockets.'
      ],
      say: 'Devices to an authenticated ingestion layer, into Kafka keyed by vehicle, consumers that dedupe, validate and batch-write to time-series storage and a latest-state table, a risk engine, and a lender dashboard with live updates.',
      trap: 'Writing every reading straight from the API into one giant table and querying it for the dashboard.'
    },
    {
      t: 'Spotting at-risk vehicles and keeping the dashboard accurate',
      k: 'Warning lights on a car dashboard: battery getting worse, car not being used, payments missed, or the tracker going silent.',
      simple: [
        'Combine signals into a simple, explainable score first (rules), not a black box:',
        '<b>Battery health</b>: capacity dropping over weeks, repeated high temperatures, deep discharges.',
        '<b>Utilisation</b>: daily km falling sharply versus the vehicle\'s own normal (may mean it is not earning money).',
        '<b>Missed loan payments</b>: from the loan system (days past due).',
        '<b>Device failures</b>: no data for hours while it should be active, GPS stuck, impossible values, possible tampering.',
        'Each rule adds points; above a threshold, raise an alert with the reasons shown. Later, a machine learning model can learn from past defaults.',
        'Dashboard accuracy: show "last updated" per vehicle, mark stale data clearly, compute scores from deduplicated event-time data, and reconcile payment data with the loan system daily.'
      ],
      say: 'A transparent rule-based risk score combining battery health trends, utilisation versus the vehicle\'s baseline, days past due and device silence or anomalies, with reasons shown; the dashboard shows freshness and flags stale data.',
      trap: 'An opaque score the lender cannot explain to a borrower.'
    },
    {
      t: 'From 200 to 20,000 vehicles',
      k: 'Start with a small post office; add sorting machines and more counters as the letters grow.',
      simple: [
        'At 200: one service, one Postgres table with a composite index and a latest-state table. Keep it simple.',
        'Growing toward 20,000: put a queue or stream in front of the database so spikes do not hit it directly. Insert in batches. Split history tables by time, compress old data and delete what you no longer need. Add more consumers (up to the partition count). Keep the live map in Redis.',
        'The data model and the dedupe and event-time rules stay the same, so growth is mostly infrastructure.'
      ],
      say: 'Start simple, design the dedupe and event-time rules correctly from day one, then add a stream, batching, partitioning, retention and more consumers as volume grows.',
      trap: 'Building the 20,000-vehicle architecture for 200 vehicles on day one without saying why.'
    }
  ],
  qs: [
    ['The same telemetry event arrives twice. How do you store it once?', 'Unique key on (vehicle_id, event_id) and insert with ON CONFLICT DO NOTHING.'],
    ['A 9:00 reading arrives at 9:05 after a 9:02 reading. What goes wrong and how do you fix it?', 'Using latest arrival would overwrite fresh state with old data. Keep history, but update current state only if the incoming event time is newer.'],
    ['Device and server timestamps differ. What happens to current state?', 'If you trust the wrong clock, state can go backwards or jump ahead. Store both, order by device time with sanity checks, and use sequence numbers when clocks are unreliable.'],
    ['How do you detect device clock drift?', 'Compare device time with server receive time per device; a consistent large gap, future times or resets show skew. Sync with NTP or GPS.'],
    ['Design monitoring for 20,000 financed EVs.', 'Authenticated ingestion (MQTT/HTTPS), Kafka keyed by vehicle, consumers that dedupe and validate, time-series history plus latest state, a risk engine and a lender dashboard with live updates and freshness.'],
    ['How do you handle duplicate, faulty and out-of-order readings?', 'Duplicates: unique event key. Faulty: validation ranges and plausibility checks, flagged not deleted. Out of order: event time ordering with "only newer updates state".'],
    ['How do you identify at-risk vehicles?', 'An explainable score from battery health trends, utilisation drop, missed payments and device silence or anomalies, with alerts that show reasons.'],
    ['How do you keep the lender dashboard accurate and up to date?', 'Compute from deduplicated event-time data, show last-updated per vehicle and flag stale ones, push live updates, and reconcile loan data daily.']
  ],
  res: [['TimescaleDB docs', 'https://docs.timescale.com/'], ['Apache Flink: Timely stream processing (event time)', 'https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/']]
});

L('sd-more', {
  track: 'sd',
  title: 'More designs: job pipeline, notifications, chat and your own feature',
  why: 'Range beyond payments, plus "draw the full request flow of a feature you built".',
  topics: [
    {
      t: 'Slow task submission (audio verification)',
      k: 'Kids hand in drawings; checking each takes ages, so a long line forms. Give them a ticket and let them leave.',
      simple: [
        'The app uploads audio directly to S3 with a pre-signed URL (the file never passes through your API).',
        '<code>POST /tasks</code> saves the task as PENDING with the file key, plus an outbox row, and returns 202 with a task id.',
        'Workers (containers with a concurrency limit) process: validate, transcode, quality checks, rating, then mark VERIFIED or FAILED.',
        'The app polls <code>GET /tasks/:id</code> or gets a push.',
        'Failure answers: worker crash (job redelivered, stages idempotent), bad file (fails, goes to failed list), retries with backoff, database as the source of truth.'
      ],
      say: 'Upload to S3 directly, accept fast with 202, process in workers via a queue, store status in the DB, notify the client.',
      trap: 'Putting audio bytes in the queue message.'
    },
    {
      t: 'Notification system',
      k: 'A post office for your app that sends email, SMS and phone pings, never twice, and never at 3 am for marketing.',
      simple: [
        'Services publish events; the notification service looks up templates and user preferences (channels, quiet hours, opt-outs).',
        'Dedupe by event id + user + channel.',
        'Separate queues by priority: OTPs and security first, marketing last, so a big campaign never delays an OTP.',
        'Channel workers call providers with retries, rate limits and a backup provider for critical messages; record delivery status.'
      ],
      say: 'Preferences and templates, dedupe per event and channel, priority queues per channel, provider retries and failover, delivery tracking.',
      trap: 'OTPs in the same queue as a million marketing emails.'
    },
    {
      t: 'Draw the full request flow of a feature you built',
      k: 'Tell the story of one button press, from the finger to the database and back to the screen.',
      simple: [
        'Pick one feature you know deeply (for example "create payment request" or "place food order").',
        'Walk it step by step: the user taps → the app calls the API with a login token → the load balancer picks a server → the controller checks the input → the service applies business rules → the database saves it in a transaction → any external call or queue job → the response → the screen updates → later, a webhook or real-time update arrives.',
        'For each hop say one thing that could go wrong and how you handled it.',
        'End with what you would improve now.'
      ],
      say: 'Here is the flow of one action, end to end, with the failure handling at each step and what I would improve.',
      trap: 'Describing the tech stack instead of a request flowing through it.'
    }
  ],
  qs: [
    ['Draw the complete request flow of a feature you built.', 'User action, API with auth, load balancer, validation, business logic, DB transaction, external call or queue, response, UI update, async confirmation; name a failure and its handling at each hop.'],
    ['How do you prioritise OTPs over marketing messages?', 'Separate queues and worker pools by priority, and reserve provider capacity for high-priority messages.']
  ],
  res: [['Hello Interview: Question breakdowns', 'https://www.hellointerview.com/learn/system-design/in-a-hurry/problem-breakdowns']]
});

L('sd-lld', {
  track: 'sd',
  title: 'Low-level design and code review',
  why: 'Machine-coding and code-review rounds: design small classes cleanly and find the expensive bugs first.',
  topics: [
    {
      t: 'Reviewing code in the right order',
      k: 'Check the dangerous things first: is the money right, can two helpers do it at once, what if it breaks halfway. Spelling comes last.',
      simple: [
        '1. Business correctness: are the right records included (only captured payments, refunds counted)?',
        '2. Rules the database should enforce: unique keys, no negatives.',
        '3. Concurrency: can two requests, crons or workers run this at once?',
        '4. Transaction boundaries: is an external call inside a transaction?',
        '5. Retries and idempotency: is a retry safe?',
        '6. Money and time: floats, time zones, date windows.',
        '7. Performance: N+1, loops.',
        '8. Security and logging: secrets in logs, missing alerts.',
        'Practise on the code review drill further down this page.'
      ],
      say: 'I start with business rules and concurrency, then transaction boundaries and retries, then money and time, and leave performance and style for last.',
      trap: 'Spending five minutes on naming while the job pays sellers twice.'
    },
    {
      t: 'Running a low-level design round',
      k: 'List what the toy must do, then its parts, then how the parts talk, then build it.',
      simple: [
        'Requirements and what is out of scope (3 minutes).',
        'Main objects (nouns) and actions (verbs).',
        'Interfaces first, then classes.',
        'Then the tricky parts: errors, concurrency, extension points, and a test.',
        'Use patterns only when they solve a real problem: Adapter (wrap a provider API), Strategy (swap algorithms), Factory/resolver (pick an implementation), Repository (hide storage).'
      ],
      code: `interface PaymentGateway {
  createPayment(input: CreatePaymentInput): Promise<PaymentResult>;
  getStatus(providerRef: string): Promise<PaymentStatus>;
  refund(input: RefundInput): Promise<RefundResult>;
}

class GatewayResolver {
  constructor(private gateways: Map<string, PaymentGateway>) {}

  resolve(providerName: string): PaymentGateway {
    const gateway = this.gateways.get(providerName);
    if (!gateway) {
      throw new Error('Unsupported provider: ' + providerName);
    }
    return gateway;
  }
}`,
      say: 'Requirements, entities, interfaces, then implementation of the core path, edge cases and one test. The core depends on interfaces, which keeps it testable.',
      trap: 'A huge UML diagram and no code.'
    }
  ],
  qs: [
    ['What do you look at first when reviewing a payments batch job?', 'Business eligibility, invariants and concurrency, then transaction boundaries and external calls, then retries, money and time, then performance and logging.'],
    ['Strategy vs Adapter?', 'Adapter makes a different external API fit your interface. Strategy swaps interchangeable algorithms behind one interface.']
  ],
  res: [['Refactoring.Guru: Design patterns', 'https://refactoring.guru/design-patterns']]
});
