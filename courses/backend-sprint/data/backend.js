/* Backend track */

L('be-http', {
  track: 'be',
  title: 'HTTP, REST and what happens when you call an API',
  why: 'The base layer for everything else: request path, methods, status codes, TLS and TCP.',
  topics: [
    {
      t: 'The full journey of one request',
      k: 'Visiting a friend: look up the address (DNS), drive there (TCP), show ID at the gate (TLS), knock and ask (HTTP), the guard sends you to the right flat (load balancer).',
      simple: [
        '<b>DNS</b> turns <code>api.shop.com</code> into an IP address.',
        '<b>TCP</b> opens a reliable connection (a quick three-step hello).',
        '<b>TLS</b> checks the server\'s certificate and sets up encryption. That is the S in HTTPS.',
        'The browser sends the <b>HTTP request</b>: method, path, headers, maybe a body.',
        'A <b>load balancer</b> picks a healthy server. Your app checks auth, validates input, reads the cache or database, maybe calls other APIs, and sends a response.',
        'Every step can be slow or fail, which is why each hop has a timeout.'
      ],
      say: 'DNS, TCP, TLS, HTTP request, load balancer, app logic with cache, DB and downstream calls, then the response. Each hop gets a timeout and monitoring.',
      trap: 'Describing the path with no mention of failure or timeouts.'
    },
    {
      t: 'Methods, idempotency and status codes',
      k: 'Some buttons are safe to press twice, like a light switch set to ON. Some are not, like "pay now".',
      simple: [
        '<code>GET</code> reads. <code>POST</code> creates. <code>PUT</code> replaces. <code>PATCH</code> changes part. <code>DELETE</code> removes.',
        '<b>Idempotent</b> means doing it twice has the same effect as doing it once. GET, PUT and DELETE are; POST is not. That is why payment POSTs need an <code>Idempotency-Key</code> header.',
        'Codes to know. Success: 200 OK, 201 Created, <b>202 Accepted</b> (we got it, still working), 204 No Content. Your mistake (4xx): 400 bad input, 401 not logged in, 403 logged in but not allowed, 404 not found, 409 conflict, 422 validation failed, 429 too many requests. Our mistake (5xx): 500 server bug, 502/504 a server behind us failed, 503 temporarily unavailable.',
        '<b>Stateless</b> REST means each request carries everything needed (like a token), so any server can handle it.'
      ],
      say: 'GET, PUT and DELETE are idempotent, POST is not, so money POSTs take an idempotency key. For long work I return 202 with an id and a status endpoint.',
      trap: 'Returning 200 "success" before the payment is actually confirmed.'
    },
    {
      t: 'TCP vs UDP and HTTP versions',
      k: 'TCP is a phone call: every word arrives, in order. UDP is throwing postcards: fast, but some get lost.',
      simple: [
        '<b>TCP</b> guarantees order and delivery by resending lost data. Cost: a handshake and, if one packet is lost, everything behind it waits (head-of-line blocking).',
        '<b>UDP</b> just sends. Used for video calls, games, DNS.',
        '<b>HTTP/1.1</b>: one request at a time per connection. <b>HTTP/2</b>: many requests share one connection. <b>HTTP/3</b>: runs on QUIC over UDP so one lost packet does not block everything.',
        'For backend calls, reuse connections (keep-alive) so you do not pay the TCP and TLS setup every time.'
      ],
      say: 'HTTP/1.1 and 2 run on TCP, HTTP/3 on QUIC over UDP. For outbound calls I reuse keep-alive connections to avoid handshake latency.',
      trap: 'Saying WebSockets use UDP.'
    }
  ],
  qs: [
    ['What happens when you hit an API endpoint?', 'DNS lookup, TCP connection, TLS handshake, HTTP request, load balancer picks a server, app authenticates, validates, reads cache/DB or other services, and returns a response.'],
    ['What does 202 mean?', 'Accepted for processing but not finished. Return an id and a way to check status.'],
    ['401 vs 403?', '401: not authenticated. 403: authenticated but not allowed.'],
    ['Which HTTP methods are idempotent?', 'GET, PUT, DELETE (and HEAD, OPTIONS). POST and usually PATCH are not.']
  ],
  res: [['MDN: An overview of HTTP', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview']]
});

L('be-redis', {
  track: 'be',
  title: 'Redis and caching: when, when not, and stale data',
  why: 'Asked in four of the rounds: what Redis is, how it speeds up APIs, invalidation, stale data, when to avoid it, alternatives.',
  topics: [
    {
      t: 'What Redis is',
      k: 'A super-fast whiteboard in memory. Very quick to read and write, but if the power goes off, what was written recently might be gone.',
      simple: [
        'Redis is an in-memory key-value store. Reads and writes take well under a millisecond.',
        'It has useful data types: strings, hashes (small objects), lists, sets, sorted sets (leaderboards), streams.',
        'Keys can expire automatically with a <b>TTL</b> (time to live).',
        'Redis runs commands one at a time, so each single command is atomic. Two servers doing <code>INCR</code> on the same key never lose a count.',
        'Common uses: cache, sessions, rate limiting, OTPs with expiry, short locks, job queues (BullMQ), pub/sub for WebSockets.'
      ],
      say: 'Redis is an in-memory key-value store with TTLs and rich types. I use it for caching, sessions, OTPs, rate limits, queues and pub/sub, never as the only copy of important data.',
      trap: 'Calling Redis a database replacement for money data.'
    },
    {
      t: 'Cache-aside: how caching speeds up an API',
      k: 'Keep a sticky note with the answer to a popular question. Check the note first. If there is no note, work out the answer and write a new note.',
      simple: [
        'On a read: check Redis. If the key exists (a <b>hit</b>), return it. If not (a <b>miss</b>), read the database, save the result in Redis with a TTL, return it.',
        'This is called <b>cache-aside</b>. It saves database work and time for data that is read often and changes rarely (product catalogue, config, profile pages).',
        'Always set a TTL, so wrong data cannot live forever.'
      ],
      code: `async function getProduct(productId) {
  const cacheKey = 'product:' + productId;

  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  const product = await db.findProduct(productId);
  await redis.set(cacheKey, JSON.stringify(product), 'EX', 300); // 5 minutes
  return product;
}`,
      say: 'Cache-aside: read from Redis, on a miss load from the DB and store with a TTL. It cuts latency and DB load for read-heavy data.',
      trap: 'Caching without a TTL.'
    },
    {
      t: 'Invalidation: avoiding stale data',
      k: 'When the real answer changes, tear up the old sticky note so nobody reads it.',
      simple: [
        'When data changes, the cached copy is now wrong (stale).',
        'Safe pattern: <b>update the database first, then delete the cache key</b>. The next read will load fresh data.',
        'Delete, do not update the cache: two writes racing to update the cache can leave the older value in it.',
        'TTL is your safety net: even if a delete is missed, the stale value expires.',
        'For data that changes constantly (stock levels, balances), caching may cause more harm than good. Either skip it, use a very short TTL, or read from the database when correctness matters.',
        'For bigger systems, publish an event on change and let a listener delete affected keys.'
      ],
      say: 'Write to the DB, then delete the cache key; TTL as a safety net. I do not cache values used for decisions like balances or stock at checkout.',
      deeper: [
        '<b>Cache stampede</b>: a popular key expires and hundreds of requests hit the DB at once. Fix with a short lock so one request rebuilds (<code>SET lock NX PX 2000</code>), serving stale data briefly, and random jitter on TTLs.'
      ],
      trap: 'Updating the cache value on write instead of deleting it.'
    },
    {
      t: 'When not to use Redis, and alternatives',
      k: 'You do not need a forklift to carry one box.',
      simple: [
        'Small app, low traffic, database is fast: Redis is one more server to run, monitor, secure and pay for. Skip it until you measure a need.',
        'Data that must be exactly right and durable (payments, balances): keep it in the database.',
        'Data that changes every second and is read once: caching gives little benefit.',
        'Alternatives: an <b>in-memory cache</b> inside the Node process (like <code>lru-cache</code>), HTTP caching or a <b>CDN</b> for public responses, database read replicas or materialised views, Postgres itself for simple queues (<code>SKIP LOCKED</code>).',
        '<b>In-memory vs distributed cache</b>: in-memory is fastest but each server has its own copy (they disagree, lost on restart). Redis is shared by all servers.'
      ],
      say: 'I add Redis when measurements show the need. For small apps an in-process LRU cache or HTTP caching is enough; in-process caches are per instance, Redis is shared across instances.',
      trap: 'Adding Redis to a 100-user app "for scalability".'
    }
  ],
  qs: [
    ['What is Redis and how does it improve API performance?', 'An in-memory key-value store. Serving hot data from memory avoids slow DB queries, cutting latency and database load.'],
    ['How do you invalidate the cache when data changes?', 'Update the DB, then delete the cache key; rely on TTLs as a safety net; for complex cases publish change events that delete affected keys.'],
    ['How do you prevent users from getting stale data from Redis?', 'Delete on write, short TTLs for fast-changing data, versioned keys, and read critical values like balances from the DB.'],
    ['When should you avoid Redis?', 'Small apps without a measured need, data that must be strictly correct and durable, and data that changes constantly and is rarely re-read.'],
    ['In-memory vs distributed caching?', 'In-memory lives in each process: fastest, but not shared and lost on restart. Distributed (Redis) is shared by all instances and survives app restarts.'],
    ['What problems can caching cause when data changes often?', 'Users see stale values, invalidation gets complex, and you may serve wrong prices or stock levels.']
  ],
  res: [['Redis docs: Data types', 'https://redis.io/docs/latest/develop/data-types/'], ['AWS: Caching best practices', 'https://aws.amazon.com/caching/best-practices/']]
});

L('be-queues', {
  track: 'be',
  title: 'Queues and background jobs',
  why: '"Design a job system with Node and Redis", "handle retries, failures and duplicate execution", SQS duplicates, Lambda batches.',
  topics: [
    {
      t: 'Why put work in a queue',
      k: 'A restaurant hands you a token instead of making you stand at the stove. Cooks work through order slips at their own pace.',
      simple: [
        'Some work is slow (sending email, processing audio, generating reports) or depends on flaky services.',
        'Instead of doing it inside the API request, the API saves a record, puts a <b>job</b> on a queue, and immediately returns <code>202</code> with a job id.',
        'Separate <b>worker</b> processes pick jobs from the queue and do the work, with retries.',
        'Benefits: fast responses, spikes get buffered, failures get retried, workers scale separately.',
        'The client checks progress with a status endpoint, or gets a push via WebSocket or SSE.'
      ],
      say: 'The API accepts and records the work, enqueues a job and returns 202; workers process it with retries, and the client polls or gets pushed the status.',
      trap: 'Adding a queue but giving the user no way to see the result.'
    },
    {
      t: 'A job system with Node and Redis (BullMQ)',
      k: 'A to-do list on the fast whiteboard, with helpers who take one task each and retry if it fails.',
      simple: [
        '<b>Producer</b> (your API) adds jobs: <code>queue.add("send-invoice", { invoiceId })</code>. Put only an id in the job, not big data.',
        '<b>Worker</b> process takes jobs and runs your function, with a <code>concurrency</code> setting (how many at once).',
        'Retries: <code>attempts: 5</code> with <code>backoff: exponential</code>.',
        'Failures after all attempts go to the <b>failed</b> list. That is your dead-letter list: alert on it, inspect, fix, retry.',
        'Keep the real business data in the database. The job is just a pointer to it.'
      ],
      code: `import { Queue, Worker } from 'bullmq';

const invoiceQueue = new Queue('invoices', { connection });

await invoiceQueue.add(
  'send-invoice',
  { invoiceId: 'inv_123' },
  { jobId: 'send-invoice:inv_123', attempts: 5, backoff: { type: 'exponential', delay: 1000 } }
);

new Worker('invoices', async (job) => {
  await sendInvoice(job.data.invoiceId); // must be safe to run twice
}, { connection, concurrency: 5 });`,
      say: 'BullMQ on Redis: the API adds jobs with an id, workers process them with concurrency limits, retries with exponential backoff, and failed jobs land in a failed list we alert on. Business state stays in Postgres.',
      trap: 'Putting the only copy of important data inside the Redis job.'
    },
    {
      t: 'Duplicates: why jobs run twice and how to make it harmless',
      k: 'The postman might deliver the same letter twice. Before acting, check your "already done" list.',
      simple: [
        'Almost every queue is <b>at-least-once</b>: a job can be delivered more than once. Example: the worker finishes the work but crashes before telling the queue it is done, so the queue gives it to someone else.',
        'You cannot fully prevent duplicates, so make running twice <b>harmless</b>. This is called being <b>idempotent</b>.',
        'Three ways to do it. One: give each job a unique id so it can\'t be added twice (BullMQ <code>jobId</code>, SQS FIFO dedupe id). Two: keep a "processed" table with a unique key and insert into it first. Three: check the status while you change it, like <code>UPDATE invoices SET status = \'SENT\' WHERE id = $1 AND status = \'PENDING\'</code>. If 0 rows changed, someone already did it.'
      ],
      say: 'Queues are at-least-once, so I make workers idempotent: unique job ids to avoid double enqueue, a unique processed-key or a conditional status update so a second run changes nothing.',
      trap: 'Saying "we use FIFO, so no duplicates".'
    },
    {
      t: 'SQS, visibility timeout, DLQ and Lambda batches',
      k: 'When a worker picks up a letter it becomes invisible for a while. If the worker does not say "done" in time, it reappears for someone else. After too many tries it goes to the "problem letters" box.',
      simple: [
        '<b>SQS Standard</b>: huge throughput, at-least-once, order not guaranteed. <b>FIFO</b>: order per group and duplicate removal within 5 minutes, lower throughput. Workers must still be idempotent.',
        '<b>Visibility timeout</b>: after a worker receives a message, it is hidden for this long. Delete it after success; otherwise it comes back.',
        'After <code>maxReceiveCount</code> failures, a <b>dead-letter queue (DLQ)</b> catches it. Alert on DLQ size, fix, then send messages back.',
        '<b>Lambda + SQS batches</b>: by default, if one message in a batch fails, the whole batch is retried, including the successful ones. Turn on <code>ReportBatchItemFailures</code> and return only the failed message ids.'
      ],
      code: `export const handler = async (event) => {
  const batchItemFailures = [];
  for (const record of event.Records) {
    try {
      await processOnce(record);
    } catch (error) {
      batchItemFailures.push({ itemIdentifier: record.messageId });
    }
  }
  return { batchItemFailures };
};`,
      say: 'SQS is at-least-once; visibility timeout and maxReceiveCount give retries, and the DLQ catches poison messages. With Lambda I enable ReportBatchItemFailures so only failed records are retried.',
      trap: 'Treating the DLQ as a place where messages are safely "handled".'
    },
    {
      t: 'Kafka in plain words',
      k: 'A notebook where you only add lines at the bottom. Many readers each keep their own bookmark and can go back to re-read.',
      simple: [
        'A <b>topic</b> is split into <b>partitions</b>. Each partition is an ordered list of messages.',
        'The message <b>key</b> decides the partition, so all messages with the same key (like a vehicle id) stay in order.',
        'A <b>consumer group</b> shares the work: each partition is read by one consumer in the group. More partitions means more parallel consumers.',
        'Consumers save an <b>offset</b> (their bookmark). Saving it after processing gives at-least-once, so consumers still dedupe.',
        'Messages are kept for days, so you can replay. Use Kafka for high-volume event streams; SQS or BullMQ for simple job queues.'
      ],
      say: 'Kafka is a partitioned, replayable log. I key messages by entity id for per-entity order, scale with consumer groups up to the partition count, and commit offsets after processing with idempotent consumers.',
      trap: 'Expecting ordering across different partitions.'
    }
  ],
  qs: [
    ['How would you design a background job system with Node and Redis?', 'API saves the record and adds a job (id only) to a BullMQ queue, returns 202. Workers process with a concurrency limit, retries with backoff, idempotent handlers; failed jobs are alerted and retried manually. Status is read from the DB.'],
    ['How do you handle job retries, failures and duplicate execution?', 'Retries with exponential backoff and a max; failures go to a dead-letter list with alerts; duplicates made harmless with unique job ids, processed-keys or conditional status updates.'],
    ['Can SQS Standard deliver a message twice?', 'Yes, it is at-least-once, so consumers must be idempotent.'],
    ['Lambda gets 10 SQS messages and 1 fails. What happens?', 'By default the whole batch can be retried. With ReportBatchItemFailures, return only the failed messageId so the others are deleted.'],
    ['Should a queue replace the database for task status?', 'No. The queue delivers work; the database stores the task, its status and history.'],
    ['What are Kafka partitions, consumer groups and offsets?', 'Partitions split a topic into ordered logs; a consumer group divides partitions among its consumers; offsets are each group\'s saved reading position.']
  ],
  res: [['BullMQ docs', 'https://docs.bullmq.io/'], ['AWS: SQS error handling with Lambda', 'https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html'], ['Apache Kafka: Introduction', 'https://kafka.apache.org/intro']]
});

L('be-idem', {
  track: 'be',
  title: 'Idempotency: making "twice" safe',
  why: 'Duplicate payments, duplicate webhooks 3 seconds apart, "treat two payment requests as one" — asked in nearly every payments round.',
  topics: [
    {
      t: 'Why duplicates happen',
      k: 'You press "Pay", the screen freezes, you press again. Did it go through once or twice?',
      simple: [
        'Networks fail <b>after</b> the server did the work but <b>before</b> the client got the answer. The client cannot tell, so it retries.',
        'Users double-click, mobile apps retry on bad networks, queues redeliver, payment providers resend webhooks.',
        'You cannot stop duplicates from arriving. You make the <b>effect</b> happen only once. That is <b>idempotency</b>.'
      ],
      say: 'Duplicates are normal: retries, double clicks, redeliveries. I design every money operation so the second identical request has no extra effect.',
      trap: 'Promising "exactly-once delivery".'
    },
    {
      t: 'The idempotency key',
      k: 'Each request carries a ticket number. The shop keeps a ticket book: if it sees the same ticket again, it hands back the same receipt instead of making a new cake.',
      simple: [
        'The client creates a unique key (a UUID) for each <b>logical action</b>, like "pay order 55", and sends it in an <code>Idempotency-Key</code> header. Retries reuse the <b>same</b> key.',
        'The server stores the key in a table with a <b>unique constraint</b>, plus the request details and the result.',
        'First request: inserts the key, does the work, saves the result.',
        'Later request with the same key: finds the key and returns the saved result. No second charge.'
      ],
      code: `CREATE TABLE idempotency_keys (
  merchant_id   text NOT NULL,
  key           text NOT NULL,
  request_hash  text NOT NULL,
  status        text NOT NULL,      -- IN_PROGRESS, DONE
  response_body jsonb,
  created_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (merchant_id, key)
);`,
      say: 'The client sends a unique key per logical operation and reuses it on retries. I store it with a unique constraint and the result; a repeat returns the stored result instead of charging again.',
      trap: 'Generating a new key on every retry.'
    },
    {
      t: 'Two identical requests at the exact same moment',
      k: 'Two copies of the same ticket reach two counters at once. Only one counter can stamp it first; the other sees the stamp.',
      simple: [
        'Do <b>not</b> check "does the key exist?" and then insert. Both requests could see "no".',
        'Instead, both try to <b>insert</b>. The unique constraint lets exactly one succeed. That one does the work.',
        'The second request finds the row already there and checks it. If it says IN_PROGRESS, reply 409 "try again shortly". If it says DONE, return the saved response. If the key is the same but the request body is different, reject it: the client reused a key by mistake.',
        'How long to keep keys: long enough to cover client retries, often 24 hours or more. Permanent protection comes from unique business ids (like <code>payment_id</code>) in your main tables.'
      ],
      say: 'Both requests try to insert the key; the unique constraint picks one winner. The loser returns the stored result, or 409 if it is still running, and never repeats the side effect.',
      trap: 'SELECT first, then INSERT.'
    },
    {
      t: 'Duplicate webhooks (the 3-second-gap question)',
      k: 'The bank calls you three times to say "payment succeeded". You write down the call number the first time, and ignore repeats.',
      simple: [
        'Providers resend webhooks if they did not get a quick 200, or just because. Each event has an <b>event id</b>.',
        'Step 1: verify the signature (it really is from the provider).',
        'Step 2: insert the event into <code>webhook_events</code> with a unique key on <code>(provider, event_id)</code> using <code>ON CONFLICT DO NOTHING</code>. If nothing was inserted, it is a duplicate: return 200 and stop.',
        'Step 3: update the payment with a <b>conditional</b> status change: <code>UPDATE payments SET status = \'SUCCEEDED\' WHERE id = $1 AND status = \'PENDING\'</code>. A second attempt changes 0 rows.',
        'Steps 2 and 3, plus any follow-up record (like an outbox event for loyalty points), go in <b>one transaction</b>.',
        'This works whether the duplicate arrives 3 seconds or 3 days later, and even if two arrive at the same instant on two servers.',
        'Careful: if the status update changes 0 rows because the payment is not ready yet (the webhook beat your own API call), roll back instead of committing. Otherwise the event id is saved as handled and every retry is ignored, so the payment is lost.'
      ],
      code: `BEGIN;
INSERT INTO webhook_events (provider, event_id, payload)
VALUES ($1, $2, $3)
ON CONFLICT (provider, event_id) DO NOTHING;
-- if rowCount = 0: duplicate, COMMIT and return 200

UPDATE payments SET status = 'SUCCEEDED'
WHERE provider_ref = $4 AND status = 'PENDING';
-- if rowCount = 0, look at the payment:
--   already SUCCEEDED -> nothing to do, COMMIT and return 200
--   not found or still CREATED (webhook arrived early) -> ROLLBACK and return 500,
--   so the event id is NOT marked handled and the provider retries later

-- only when 1 row changed:
INSERT INTO outbox_events (type, payload) VALUES ('payment.succeeded', $5);
COMMIT;`,
      say: 'Verify the signature, insert the event with a unique (provider, event_id) and ON CONFLICT DO NOTHING, then a conditional status update and an outbox row in the same transaction. A repeat inserts nothing and changes nothing.',
      trap: 'Checking a Redis flag with a short TTL as the only protection.'
    }
  ],
  qs: [
    ['The provider sends the same payment_succeeded webhook 3 times, 3 seconds apart. How does your code prevent duplicate processing?', 'Unique (provider, event_id) insert with ON CONFLICT DO NOTHING, plus a conditional status update (only PENDING to SUCCEEDED), in one transaction with the follow-up outbox event. Repeats insert nothing and return 200.'],
    ['If a user requests payment twice, how are both treated as one transaction?', 'Same idempotency key from the client for that payment action. The unique constraint lets the first create the payment; the second returns the same payment and result.'],
    ['How would you prevent duplicate payment transactions?', 'Idempotency keys with a unique constraint, unique business references, conditional status transitions, and the same key passed to the payment provider on retries.'],
    ['Where do you store idempotency keys and for how long?', 'In the main database next to the payment, with a unique constraint, kept at least for the client retry window (often 24h+). Redis alone can lose keys.']
  ],
  res: [['Stripe: Designing robust APIs with idempotency', 'https://stripe.com/blog/idempotency'], ['Brandur: Idempotency keys in Postgres', 'https://brandur.org/idempotency-keys']]
});

L('be-outbox', {
  track: 'be',
  title: 'Outbox, eventual consistency and "payment worked but loyalty failed"',
  why: 'Asked directly: payment succeeds but creating loyalty points fails — what happens? And the outbox pattern by name.',
  topics: [
    {
      t: 'The dual-write problem',
      k: 'You write in your diary and also text a friend. If your phone dies after the diary, your friend never hears. If you text first and forget the diary, your friend hears about something that never happened.',
      simple: [
        'Often one action must change two systems: save a payment in the database AND send a message to a queue (or call another service).',
        'There is no transaction that covers both. One can succeed while the other fails.',
        'Retrying only one side does not solve it, because the process can crash between the two.'
      ],
      say: 'Writing to the DB and publishing to a queue are two systems with no shared transaction, so one can succeed without the other.',
      trap: '"We publish right after commit, it is fine." The process can die in between.'
    },
    {
      t: 'The transactional outbox',
      k: 'Instead of texting your friend directly, you write "tell my friend X" on a page of the same diary. A helper reads the diary and sends texts, ticking each one off.',
      simple: [
        'In the <b>same database transaction</b> as your business change, insert a row into an <code>outbox_events</code> table, like "payment.succeeded for payment 55".',
        'Either both are saved or neither is. Nothing is lost.',
        'A separate background worker reads pending outbox rows, does the follow-up work (or publishes to a queue), and marks them done.',
        'Workers claim rows with <code>SELECT ... FOR UPDATE SKIP LOCKED</code>, so several workers never grab the same row.',
        'The worker might do something twice (crash after doing it, before marking done), so the follow-up must be idempotent.'
      ],
      say: 'The event is saved in an outbox table in the same transaction as the business change; a worker processes or publishes it later with SKIP LOCKED and marks it done. At-least-once, so consumers are idempotent.',
      trap: 'Claiming the outbox gives exactly-once.'
    },
    {
      t: 'Payment succeeded, loyalty points failed',
      k: 'The customer paid. The sticker machine for reward points is jammed. You do not refund the customer; you write "owes 50 points" and fix the machine.',
      simple: [
        'The payment is the important, real-world fact. It stays <b>SUCCEEDED</b>. You never roll back a real payment because a side feature failed.',
        'Loyalty points are a follow-up. When the payment was marked succeeded, an outbox row "award points for payment 55" was saved in the same transaction.',
        'The outbox worker tries to create points. If it fails, it retries with backoff. The award is keyed by payment id, so retries never double the points.',
        'If it keeps failing, it lands in the failed list with an alert, and someone fixes and replays it. A daily reconciliation job can also find "payments without points".',
        'Meanwhile the user may briefly see the payment without the points. That short delay is called <b>eventual consistency</b>.'
      ],
      say: 'The payment stays succeeded; loyalty is a follow-up driven by an outbox event in the same transaction. The worker retries idempotently, keyed by payment id, alerts after max attempts, and reconciliation catches gaps. Points are eventually consistent.',
      trap: 'Rolling back or refunding the payment because loyalty failed.'
    },
    {
      t: 'Refunds and reversing loyalty points',
      k: 'If the customer returns the toy, you give the money back and take back the reward stickers you gave for it.',
      simple: [
        'A refund is a <b>new</b> record, not an edit of the payment. The payment moves to REFUNDED or PARTIALLY_REFUNDED; the original stays in history.',
        'Steps: lock the payment row, check the refundable amount, create a refund record (REQUESTED) with an idempotency key, add an outbox event, commit, then call the provider. Webhook confirms SUCCEEDED or FAILED.',
        'Loyalty: when the refund succeeds, an outbox event creates a <b>reversal</b> entry that takes back the points (for a partial refund, proportionally).',
        'If the user already spent those points, the balance may go negative or you follow a business rule (deduct from future points). Ask the interviewer: it is a product decision.'
      ],
      say: 'A refund is a new transaction linked to the payment, processed with idempotency and confirmed by webhook. On success, an outbox event posts a points reversal; if points were already spent, a business rule decides between a negative balance or future deduction.',
      trap: 'Deleting the original payment or points rows.'
    },
    {
      t: 'Sagas: multi-step flows across services',
      k: 'Booking a trip: hotel, then flight, then car. If the car fails, you cancel the hotel and flight bookings. Cancelling is a new action, not a magic undo.',
      simple: [
        'When one action spans several services, each step is its own local transaction.',
        'If a later step fails, run <b>compensating actions</b> for earlier steps (refund, release stock, cancel booking).',
        '<b>Orchestration</b>: one coordinator tells each service what to do and tracks progress. Easier to follow. <b>Choreography</b>: services react to each other\'s events. Fewer central pieces, harder to trace.',
        'Two-phase commit across services is avoided because it blocks and external APIs do not support it.'
      ],
      say: 'Across services I use a saga: local transactions plus idempotent compensations, usually orchestrated so the state is visible in one place.',
      trap: 'Calling a refund a rollback.'
    }
  ],
  qs: [
    ['What is the transactional outbox pattern?', 'Save the event in an outbox table in the same DB transaction as the business change; a worker later processes or publishes it and marks it done. Nothing is lost between DB and queue.'],
    ['Payment succeeds but creating loyalty points fails. What happens to each?', 'The payment stays succeeded. The loyalty award comes from an outbox event saved with the payment update; the worker retries idempotently (keyed by payment id), alerts after max attempts, and reconciliation catches gaps.'],
    ['The user later requests a refund. What happens to the payment and points?', 'Create a separate refund record with idempotency; the payment becomes refunded or partially refunded. After the provider confirms, an outbox event reverses the points; if already spent, a business rule decides.'],
    ['What is eventual consistency?', 'Different parts of the system may be briefly out of sync but will match once background work completes, like points appearing a few seconds after payment.']
  ],
  res: [['microservices.io: Transactional outbox', 'https://microservices.io/patterns/data/transactional-outbox.html'], ['microservices.io: Saga', 'https://microservices.io/patterns/data/saga.html']]
});

L('be-failures', {
  track: 'be',
  title: 'Timeouts, retries and "we don\'t know if it worked"',
  why: 'The interviewers\' main feedback: think about failure at every layer. This lesson is that habit.',
  topics: [
    {
      t: 'Three outcomes, not two',
      k: 'You post a letter. You get "received", or "returned to sender", or silence. Silence does not mean it was not delivered.',
      simple: [
        'Every call to another system ends in <b>success</b>, <b>definite failure</b> (like "card declined"), or <b>unknown</b> (timeout, connection dropped).',
        'Unknown is the dangerous one. The payment provider may have charged the card even though you did not hear back.',
        'For unknown: mark it PENDING, ask the provider for the status using your reference, or wait for the webhook. Only retry once you know it did not happen, and with the same idempotency key.'
      ],
      say: 'A timeout is an unknown outcome, not a failure. I keep it pending and check with the provider by our reference before any retry.',
      trap: '"It timed out, so retry" or "switch to another gateway".'
    },
    {
      t: 'Timeouts everywhere',
      k: 'If you wait forever for a friend who is not coming, you miss everything else. Set an alarm.',
      simple: [
        'Every network call needs a timeout. Browser fetch has none, and Node\'s built-in fetch only gives up after about 5 minutes, so always pass <code>AbortSignal.timeout(ms)</code>.',
        'Without timeouts, a slow service makes your requests pile up, connections and memory run out, and your service goes down too.',
        'Pick the timeout from data: a little above the other service\'s normal slowest time (its p99).'
      ],
      say: 'Every outbound call has a timeout based on the dependency\'s p99, so one slow service cannot exhaust our connections.',
      trap: 'Relying on defaults.'
    },
    {
      t: 'Retries done right',
      k: 'If the shop is crowded, do not knock every second along with everyone else. Wait a bit longer each time, each person a slightly random amount.',
      simple: [
        'Retry only errors that can go away: timeouts (on safe operations), 429, 502, 503, 504, connection resets. Never retry 400 or 422; the request itself is wrong.',
        'Wait longer each time: 1s, 2s, 4s (<b>exponential backoff</b>), plus randomness (<b>jitter</b>) so thousands of clients do not retry together.',
        'Limit attempts. Retry in one layer only; if three layers each retry three times, one failure becomes 27 calls.'
      ],
      say: 'Retries only for transient errors on idempotent operations, exponential backoff with jitter, capped attempts, and only at one layer.',
      trap: 'Retrying immediately in a tight loop.'
    },
    {
      t: 'Circuit breakers and graceful degradation',
      k: 'A fuse that trips so a broken toaster does not burn the house. Later you try switching it back on carefully.',
      simple: [
        'A <b>circuit breaker</b> counts failures to a service. Too many: it <b>opens</b> and fails fast for a while, without even calling. Then it lets a test call through (<b>half-open</b>); if that works, it closes again.',
        'This protects you and gives the struggling service room to recover.',
        '<b>Graceful degradation</b>: show cached recommendations or hide a widget instead of failing the whole page.',
        'In Node, the <code>opossum</code> library implements a breaker.'
      ],
      say: 'A breaker per dependency fails fast during an outage and probes recovery with half-open calls; meanwhile we degrade gracefully instead of failing the whole request.',
      trap: 'Using a breaker as a reason to resend an unknown payment to another provider.'
    }
  ],
  qs: [
    ['The payout API call times out. What do you do?', 'Treat it as unknown: keep it pending, check status with the provider using our reference or wait for the webhook, and only retry with the same idempotency key once confirmed not processed.'],
    ['Which errors should you retry?', 'Transient ones on safe operations: timeouts, connection resets, 429 (respect Retry-After), 502, 503, 504. Not 4xx validation errors.'],
    ['What is exponential backoff with jitter?', 'Waiting longer after each failed attempt, with a random spread so many clients do not retry at the same moment.'],
    ['What is a circuit breaker?', 'A wrapper that stops calling a failing service for a while after too many errors, then tests it with a few calls before resuming.']
  ],
  res: [['AWS Builders\' Library: Timeouts, retries and backoff with jitter', 'https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/']]
});

L('be-ratelimit', {
  track: 'be',
  title: 'Rate limiting and concurrency limiting across servers',
  why: 'Asked as: rate limit on multiple instances, why Redis not memory, token bucket vs sliding window, Redis down, rate vs concurrency limit.',
  topics: [
    {
      t: 'Why not an in-memory counter',
      k: 'Five shop counters each keep their own tally of how many sweets a kid took. The kid visits all five and gets five times the limit.',
      simple: [
        'A counter in Node memory is per process. With 4 instances behind a load balancer, a user gets roughly 4× the limit.',
        'It also resets when the process restarts.',
        'So the counter must live somewhere shared by all instances: <b>Redis</b>. Every instance asks the same Redis key.'
      ],
      say: 'In-memory counters are per instance and reset on restart, so with several instances the real limit multiplies. A shared Redis key gives one global count.',
      trap: 'Dividing the limit by the number of servers.'
    },
    {
      t: 'Token bucket vs sliding window',
      k: 'Token bucket: a jar that refills one token per second, holding at most 10. Each request takes a token; empty jar means wait. Sliding window: count how many requests happened in the last 60 seconds, always looking back from now.',
      simple: [
        '<b>Fixed window</b> ("100 per minute", counter resets at :00) is simplest, but allows 200 in two seconds around the minute boundary.',
        '<b>Sliding window</b> looks at the last 60 seconds from right now, so no boundary burst. Exact version stores timestamps in a Redis sorted set; a cheaper version blends the current and previous window counts.',
        '<b>Token bucket</b> allows short bursts (up to the jar size) but keeps a steady average rate. Most APIs use this.',
        'In one line: sliding window caps "how many in the last N seconds"; token bucket caps "average rate, with some burst allowed".'
      ],
      say: 'Token bucket allows controlled bursts with a steady refill rate; sliding window strictly limits the count in the trailing window and avoids fixed-window boundary bursts.',
      trap: 'Only knowing fixed window.'
    },
    {
      t: 'Doing it safely in Redis',
      k: 'Reading the jar and taking a token must be one single move, so nobody sneaks in between.',
      simple: [
        'If you <code>GET</code> the count in Node, compare, then <code>INCR</code>, two servers can both read 99 and both allow. That is a race.',
        'Make it atomic. Simple fixed window: <code>INCR key</code> and <code>EXPIRE key 60</code>. They are two commands, so send them together in <code>MULTI</code> (or a Lua script); then a crash cannot leave a key without a TTL.',
        'For token bucket or sliding window, put the read-check-write in a <b>Lua script</b>; Redis runs the whole script without interruption.',
        'Key it by what you are limiting: user id, API key, IP, or for outbound calls the payment provider account.',
        'Return <code>429</code> with a <code>Retry-After</code> header when limited.'
      ],
      code: `// Simple fixed-window limiter (ioredis)
async function isAllowed(userId) {
  const windowKey = 'rate:' + userId + ':' + Math.floor(Date.now() / 60000);
  // INCR and EXPIRE go together, so the key can never be left without a TTL
  const results = await redis.multi().incr(windowKey).expire(windowKey, 60).exec();
  const count = results[0][1]; // ioredis returns [error, value] pairs
  return count <= 100;
}`,
      say: 'All instances use one Redis key per limited identity. The check-and-consume must be atomic: INCR for fixed windows, a Lua script for token bucket or sliding window. Blocked requests get 429 with Retry-After.',
      trap: 'GET, compare in JavaScript, then INCR.'
    },
    {
      t: 'What if Redis goes down?',
      k: 'The person holding the shared tally sheet goes home. Do you let everyone in, or close the door?',
      simple: [
        'You must choose: <b>fail open</b> (allow traffic without limits) or <b>fail closed</b> (block or delay).',
        'For a normal public API, fail open is often better so a Redis blip does not take your whole product down. Add a backup: a rough per-instance in-memory limit.',
        'For protecting something costly or strict (a payment provider quota, OTP sends, login attempts), fail closed or queue the work until Redis is back.',
        'Either way: short Redis timeouts, alerts, and a decision written down in advance.'
      ],
      say: 'It is a choice: fail open with a local fallback limit for normal APIs, fail closed or queue for sensitive paths like OTPs or payment provider quotas. Timeouts on Redis calls and alerts either way.',
      trap: 'Having no answer, or letting the API hang waiting for Redis.'
    },
    {
      t: 'Rate limiting vs concurrency limiting',
      k: 'Rate limit: "at most 10 people may enter per minute". Concurrency limit: "at most 3 people inside at the same time".',
      simple: [
        '<b>Rate limit</b> counts requests over time (100 per minute).',
        '<b>Concurrency limit</b> counts requests in progress right now (max 3 running at once). When one finishes, another may start.',
        'Use concurrency limits for slow or heavy work: report generation, calls to a fragile service, database-heavy endpoints. Use rate limits for fairness and abuse protection.',
        'Your "max 3 jobs at a time" code in the JavaScript track is a concurrency limiter.'
      ],
      say: 'Rate limiting caps requests per time window; concurrency limiting caps how many run at the same moment. I use both: rate for abuse and fairness, concurrency for heavy endpoints and fragile dependencies.',
      trap: 'Using the two terms interchangeably.'
    },
    {
      t: 'Provider quotas: users should never see the provider\'s 429',
      k: 'The bank accepts only 100 letters a minute. You accept every customer\'s letter, put them in a tray, and send them at the bank\'s pace.',
      simple: [
        'When your payment provider limits you, accept and save the user\'s payment request, return "processing" with an id, and put it in a durable queue.',
        'Workers send to the provider only when a shared Redis limiter (keyed by the provider account) gives them a token.',
        'Users see "processing", then "succeeded" via webhook. They never see the provider\'s 429.',
        'Round-robin between servers does not enforce a provider quota; only a shared counter does.'
      ],
      say: 'For outbound quotas: persist, queue, and dispatch through one shared limiter keyed by the provider account, returning pending status to users.',
      trap: 'Passing the provider 429 straight back to the user.'
    }
  ],
  qs: [
    ['How would you implement rate limiting in a Node API running on multiple instances?', 'A shared Redis counter keyed by user, API key or IP, updated atomically (INCR or a Lua script), applied in middleware; return 429 with Retry-After.'],
    ['Why Redis instead of an in-memory counter?', 'In-memory counters are per process and reset on restart, so with N instances users get about N times the limit. Redis is shared and atomic.'],
    ['Token bucket vs sliding window?', 'Token bucket refills tokens at a steady rate and allows bursts up to the bucket size. Sliding window limits requests in the trailing time window and avoids fixed-window boundary bursts.'],
    ['How do you handle rate limiting when Redis is unavailable?', 'Decide in advance: fail open with a local fallback for normal APIs, fail closed or queue for sensitive paths. Short Redis timeouts and alerts.'],
    ['Rate limiting vs concurrency limiting?', 'Rate limits count requests per time period; concurrency limits cap how many are running at once.']
  ],
  res: [['Stripe: Scaling your API with rate limiters', 'https://stripe.com/blog/rate-limiters']]
});

L('be-realtime', {
  track: 'be',
  title: 'Polling, SSE and WebSockets',
  why: 'A real round pushed hard: polling vs SSE vs WebSockets for refund status, what is actually different, what happens when connections drop, how SSE reconnects.',
  topics: [
    {
      t: 'Three ways to get updates',
      k: 'Polling: a kid asking "are we there yet?" every minute. SSE: the driver promising to shout updates through one open window. WebSocket: a walkie-talkie both sides can talk on.',
      simple: [
        '<b>Polling</b>: the client sends a new HTTP request every few seconds: "any news?". Each request gets a response and the connection is done. Simple, works everywhere, but wasteful and updates are delayed by the interval.',
        '<b>Long polling</b>: the server holds the request open until there is news or a timeout, then the client asks again.',
        '<b>Server-Sent Events (SSE)</b>: the client makes <b>one</b> HTTP request and the server keeps the response open, sending events down it whenever something happens. One direction only: server to client.',
        '<b>WebSocket</b>: starts as HTTP, upgrades, then both sides can send messages any time over one connection.'
      ],
      say: 'Polling repeats requests on an interval; SSE keeps one HTTP response open and streams server-to-client events; WebSockets give a two-way channel after an HTTP upgrade.',
      trap: 'Saying SSE is just polling.'
    },
    {
      t: '"Both are HTTP requests, so what is the real difference?"',
      k: 'Polling is phoning the shop every minute and hanging up. SSE is phoning once and the shopkeeper keeps the line open and tells you the moment your order is ready.',
      simple: [
        'With polling, each request gets <b>one</b> response and closes. You ask again and again. Most answers are "nothing new".',
        'With SSE, there is <b>one</b> request, and its response <b>never finishes</b>. It is a stream (content type <code>text/event-stream</code>), and the server writes a new event to it whenever there is news.',
        'So SSE gives instant updates, no repeated request overhead, and no empty answers.',
        'Cost: the server holds an open connection per user, which uses memory, and needs proxies configured not to buffer or cut long responses.'
      ],
      say: 'Polling is many short request-response cycles; SSE is one long-lived response that the server keeps writing events into, so updates arrive immediately without repeated requests.',
      trap: 'Not being able to explain the difference once the interviewer points out both use HTTP.'
    },
    {
      t: 'Which one for refund status?',
      k: 'Refund updates come rarely and only from the server. You do not need a two-way walkie-talkie for that.',
      simple: [
        'Refund status changes a few times over minutes or days, and only the server sends updates.',
        'Good choices: simple <b>polling</b> with a sensible interval (and backoff) while the user is on the page, or <b>SSE</b> for instant updates.',
        'WebSockets are more than needed here: they shine for two-way, frequent messages (chat, live collaboration, multiplayer).',
        'For updates when the user is not on the page: push notification or email.',
        'Whatever you choose, the database is the source of truth; the stream is just a notification.'
      ],
      say: 'For refund status I would pick SSE, or plain polling if simplicity matters more: it is server-to-client and infrequent. WebSockets are for frequent two-way traffic like chat. Out-of-app updates go by push notification.',
      trap: 'Choosing WebSockets by default for everything.'
    },
    {
      t: 'When the connection drops',
      k: 'The phone line cuts. You call back and say "the last thing I heard was message 41", and the shop repeats everything after that.',
      simple: [
        'Connections <b>do</b> drop: mobile networks, sleeping laptops, server deploys, proxies that close idle connections.',
        '<b>SSE reconnects automatically.</b> The browser\'s <code>EventSource</code> waits a few seconds and connects again. The server can set the wait with a <code>retry:</code> line.',
        'If the server gives each event an <code>id:</code>, the browser remembers the last one and sends it back on reconnect in the <code>Last-Event-ID</code> header.',
        'The server then sends every event after that id from storage, so nothing is missed. This only works if the server stores events (or can recompute the current state).',
        'Simplest robust approach: on reconnect, always send the <b>current status</b> first, then new events.',
        '<b>WebSockets do not reconnect by themselves.</b> You write reconnect logic with backoff, plus heartbeats (ping/pong) to detect dead connections, and resend missed messages using a sequence number.'
      ],
      code: `// Server (Express): resume from Last-Event-ID
app.get('/refunds/:id/stream', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.write('retry: 5000\\n\\n');

  const lastId = Number(req.get('Last-Event-ID') || 0);
  const missed = await loadRefundEventsAfter(req.params.id, lastId);
  for (const event of missed) {
    res.write('id: ' + event.id + '\\n');
    res.write('data: ' + JSON.stringify(event) + '\\n\\n');
  }
  // ...then subscribe to new events and write them the same way
});

// Browser
const source = new EventSource('/refunds/r_1/stream');
source.onmessage = (event) => showStatus(JSON.parse(event.data));`,
      say: 'SSE auto-reconnects; with event ids the browser sends Last-Event-ID and the server replays missed events from storage, or simply sends current state first. WebSockets need my own reconnect with backoff, heartbeats and sequence numbers.',
      trap: 'Claiming SSE or WebSocket connections never drop.'
    },
    {
      t: 'Scaling WebSockets and SSE',
      k: 'If a customer is on the phone with counter 2, but the news arrives at counter 5, counter 5 must pass the message to counter 2.',
      simple: [
        'Each open connection lives on one server. A user connected to server A will not hear an event that happened on server B.',
        'Fix: when something changes, publish it to <b>Redis pub/sub</b> (or Kafka). Every server subscribes and forwards it to its own connected users. Socket.IO\'s Redis adapter does this.',
        'Load balancers need long idle timeouts. A plain WebSocket already stays on the server it connected to; sticky sessions matter only for Socket.IO\'s long-polling start or in-memory sessions. What you really need is a backplane (Redis pub/sub) to reach users connected to other servers.'
      ],
      say: 'Connections are pinned to one server, so changes are broadcast through Redis pub/sub and each server forwards them to its own clients.',
      trap: 'Forgetting that a multi-server setup needs a backplane.'
    }
  ],
  qs: [
    ['For real-time refund status, polling, WebSockets or SSE? Why?', 'SSE (or simple polling): updates are infrequent and only server-to-client. WebSockets are for frequent two-way messaging. The DB stays the source of truth.'],
    ['Difference between SSE and polling, if both are HTTP?', 'Polling makes a new request each interval and gets one response each time. SSE makes one request whose response stays open; the server streams events into it as they happen.'],
    ['What happens if an SSE or WebSocket connection drops?', 'Updates stop until reconnect. EventSource reconnects automatically and can resume with Last-Event-ID; WebSockets need custom reconnect, heartbeats and replay of missed messages.'],
    ['What exact mechanism does SSE use to reconnect?', 'EventSource retries after a delay (server can set it with retry:). It sends the last received id: value in the Last-Event-ID header so the server can replay missed events.'],
    ['Which protocol is a WebSocket built on? Stateful or stateless?', 'HTTP upgrade (101 Switching Protocols), then frames over the same TCP connection. Stateful: the server holds each open connection.']
  ],
  res: [['MDN: Using server-sent events', 'https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events'], ['javascript.info: Server-sent events', 'https://javascript.info/server-sent-events']]
});

L('be-security', {
  track: 'be',
  title: 'Security and observability basics',
  why: 'JWT, auth vs authorisation, OWASP basics and "what would you monitor?" show up in senior rounds.',
  topics: [
    {
      t: 'Authentication vs authorisation, JWT',
      k: 'Authentication is the guard checking your ID at the gate. Authorisation is checking whether your ID lets you into this particular room.',
      simple: [
        '<b>Authentication</b>: who are you? (login, OTP, token). <b>Authorisation</b>: are you allowed to do this? (roles, ownership).',
        'A <b>JWT</b> is a signed token: header, payload (like user id and role), signature. The signature proves it was not changed. It is <b>not encrypted</b>: anyone can read the payload, so never put secrets in it.',
        'Keep access tokens short-lived (minutes), with a refresh token to get new ones. To log someone out instantly, keep a server-side session or a deny-list in Redis.',
        'OTPs: short expiry, limited attempts, rate limit per phone number and IP.'
      ],
      say: 'Authentication is identity, authorisation is permission. JWTs are signed, not encrypted, so short expiry, refresh rotation and a server-side check when instant revocation matters.',
      trap: '"JWTs are encrypted."'
    },
    {
      t: 'The OWASP basics you should name',
      k: 'Lock the doors that burglars actually try first.',
      simple: [
        '<b>Injection</b>: never build SQL with string concatenation; use parameters (<code>$1</code>).',
        '<b>Broken access control / IDOR</b>: a user changes <code>/orders/101</code> to <code>/orders/102</code> and sees someone else\'s order. Always check ownership on the server.',
        '<b>Input validation</b>: validate every request body with a schema (Zod, Joi).',
        '<b>Secrets</b>: in a secrets manager, never in code or logs. Never log card numbers, passwords, full bank details.',
        '<b>SSRF</b>: if users give you a URL to fetch, restrict where it can go.',
        'Passwords hashed with bcrypt or argon2; HTTPS everywhere; webhooks verified with HMAC signatures.'
      ],
      say: 'Parameterised queries, ownership checks on every resource, schema validation, secrets in a manager, masked logs, hashed passwords, verified webhooks.',
      trap: 'Checking only that the user is logged in, not that they own the resource.'
    },
    {
      t: 'Observability: logs, metrics, traces',
      k: 'Logs are a diary, metrics are a heart-rate monitor, traces are a map of one trip through every room in the house.',
      simple: [
        '<b>Logs</b>: structured JSON lines with a request id so you can follow one request.',
        '<b>Metrics</b>: numbers over time: requests per second, error rate, latency at p50, p95, p99 (p99 = the time 99% of requests finish within; only the slowest 1% are slower).',
        '<b>Traces</b>: show how long each step of one request took across services (OpenTelemetry).',
        'Alert on what users feel: error rate up, latency up, payments stuck pending, queue or DLQ growing, webhook lag.'
      ],
      say: 'Structured logs with request ids, RED metrics with p95/p99 latency, OpenTelemetry traces, and alerts on user-facing symptoms like stuck payments or a growing DLQ.',
      trap: 'Only mentioning console.log.'
    }
  ],
  qs: [
    ['Are JWTs encrypted?', 'Usually no, they are signed. Anyone can decode the payload; the signature only proves it was not altered.'],
    ['What is IDOR and how do you prevent it?', 'A user accesses another user\'s resource by changing an id. Check ownership or permission on the server for every resource.'],
    ['What would you monitor for a payments API?', 'Success and error rates per provider, p95/p99 latency, payments pending too long, webhook lag, queue and DLQ depth, reconciliation mismatches.']
  ],
  res: [['OWASP Top 10', 'https://owasp.org/www-project-top-ten/'], ['OpenTelemetry docs', 'https://opentelemetry.io/docs/']]
});
