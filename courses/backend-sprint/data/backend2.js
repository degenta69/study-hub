/* More backend and database fundamentals. Original explanations. */

L('be-api-design', {
  track: 'be',
  title: 'Designing APIs people can rely on',
  why: '"Design the API for this" appears inside every design round, and API quality is how other teams judge your work.',
  topics: [
    {
      t: 'An API is a contract',
      k: 'A restaurant menu. It tells you what you can order and what you will get, without showing you the kitchen. If the restaurant changes the menu overnight, regular customers get upset.',
      simple: [
        'An <b>API</b> is the agreed way one program asks another for something: what to send, what comes back, and what errors look like.',
        'The caller should not need to know how it works inside. That lets you change the inside freely.',
        'Once others depend on it, it is a <b>promise</b>. Breaking it breaks their apps.',
        'Good APIs are predictable: same naming style, same error shape, same pagination everywhere.'
      ],
      say: 'An API is a contract that hides implementation. I keep it consistent and backward compatible because other teams build on it.',
      deep: {
        pic: 'A plug socket standard. Any appliance from any brand works in any house because the shape never changes. If one city changed its sockets, every appliance would need an adapter.',
        how: [
          'Write the contract first (OpenAPI spec), review it with the client team, then build. Frontend and backend can then work in parallel with mocks.',
          'Contract tests check the server still matches the spec on every build.'
        ],
        ex: 'Agreeing <code>POST /payment-requests</code> and its JSON shape on day one let the mobile team build screens against a mock server while the backend was built.',
        trade: ['A stable contract slows down some changes; that is the price of not breaking clients.']
      },
      trap: 'Exposing database columns directly as the API.'
    },
    {
      t: 'Resources, methods and errors',
      k: 'Name things like nouns on shelves ("orders", "refunds") and use a small set of verbs for what you do with them.',
      simple: [
        'Use plural nouns for collections and ids for items: <code>GET /orders</code>, <code>GET /orders/42</code>, <code>POST /orders</code>, <code>PATCH /orders/42</code>.',
        'Nest for clear ownership, one level deep: <code>GET /orders/42/refunds</code>.',
        'Actions that are not simple CRUD can be sub-resources: <code>POST /orders/42/cancel</code> or <code>POST /refunds</code>.',
        'Use correct status codes, and one consistent error body everywhere, for example <code>{ "error": { "code": "INSUFFICIENT_BALANCE", "message": "...", "details": {...} } }</code>.',
        'Machine-readable <b>error codes</b> let clients react properly; messages are for humans.'
      ],
      code: `// A consistent error shape for every endpoint
HTTP/1.1 422 Unprocessable Content
{
  "error": {
    "code": "REFUND_EXCEEDS_CAPTURED",
    "message": "Refund amount is more than the remaining refundable amount.",
    "details": { "requested": 8000, "refundable": 5000 },
    "requestId": "req_7f3a"
  }
}`,
      say: 'Plural nouns, standard methods, shallow nesting, correct status codes, and one error format with a stable machine-readable code and a request id for support.',
      deep: {
        pic: 'A well-run hospital reception: every department uses the same token system and the same "come back later" slip. Visitors learn it once and use it everywhere.',
        how: [
          'Include a request id in every response and log so support can trace one call.',
          'Validate input at the edge (Zod, Joi) and return all field errors together, not one at a time.'
        ],
        ex: 'Mobile app checks <code>error.code === "KYC_REQUIRED"</code> and opens the KYC screen, regardless of how the message text is worded or translated.',
        trade: ['Pure REST can feel awkward for actions; pragmatic action endpoints are fine if consistent.']
      },
      trap: 'Verbs in URLs everywhere, like /getOrders and /createOrder.'
    },
    {
      t: 'Pagination, filtering and limits',
      k: 'A library does not hand you every book at once. It gives you one shelf, and a bookmark to get the next shelf.',
      simple: [
        'Never return unbounded lists. Always paginate with a default and a maximum page size.',
        '<b>Cursor pagination</b>: return <code>nextCursor</code>; the client sends it back for the next page. Stable and fast for large or changing data.',
        '<b>Offset pagination</b> (<code>?page=3</code>) is simple and allows jumping to page numbers, but is slow and shifts when new items arrive.',
        'Filters and sorting as query parameters: <code>GET /orders?status=PAID&amp;sort=-createdAt&amp;limit=50</code>.'
      ],
      say: 'Every list endpoint is paginated with a capped limit, preferably cursor-based, with filters and sort as query parameters.',
      deep: {
        pic: 'Scrolling a social feed: you never ask for "page 37", you just keep scrolling from where you are. That is cursor pagination.',
        how: [
          'An opaque cursor (base64 of the last item\'s sort key and id) lets you change the implementation without breaking clients.'
        ],
        ex: '<code>{ "data": [...50 orders], "nextCursor": "eyJjIjoiMjAyNi0xMS0yMCIsImlkIjo5OTF9" }</code>',
        trade: ['Cursor pagination cannot jump to an arbitrary page number; offer it only where users truly need numbered pages.']
      },
      trap: 'An endpoint that returns all records "because there are only a few for now".'
    },
    {
      t: 'Versioning and backward compatibility',
      k: 'When a bus route changes, you keep the old stops running for a while and put up signs, instead of moving them overnight.',
      simple: [
        '<b>Safe (additive) changes</b>: new endpoints, new optional fields, new optional parameters. Old clients ignore them.',
        '<b>Breaking changes</b>: removing or renaming fields, changing types or meanings, making optional things required. These need a new version.',
        'Versioning styles: in the path (<code>/v1/orders</code>), a header, or dated versions. Path versioning is the most common and easiest to see.',
        'Deprecate gradually: announce, add deprecation headers, measure who still calls the old version, then remove.',
        'Mobile apps make this critical: old app versions stay installed for months.'
      ],
      say: 'Prefer additive changes; breaking changes go to a new version; old versions are deprecated with notice and usage tracking, which matters a lot because old mobile app versions live for months.',
      deep: {
        pic: 'Electricity: a new appliance standard can be added, but the government does not change the voltage of every home overnight.',
        how: [
          'Clients should ignore unknown fields (tolerant reader), so additive changes are truly safe.',
          'Enum values are a trap: adding a new status can break clients that switch on every value; document that new values may appear.'
        ],
        ex: 'Renaming <code>amount</code> to <code>amountMinor</code>: add the new field, keep both for a release cycle, then remove the old one in v2.',
        trade: ['Running several versions costs maintenance; keep the number small.']
      },
      trap: 'Renaming a field in place.'
    },
    {
      t: 'Reliability built into the API',
      k: 'A good shop counter tells you "your token is 42, come back in 10 minutes", not "please wait here silently".',
      simple: [
        '<b>Idempotency keys</b> on POSTs that create money movements or orders.',
        '<b>202 Accepted</b> plus a status endpoint for slow work.',
        '<b>Rate limits</b> with 429 and Retry-After headers, documented.',
        '<b>Optimistic concurrency</b> for edits: return an <code>ETag</code> (version); the client sends <code>If-Match</code>; if someone else changed it first, reply 412 instead of silently overwriting.',
        '<b>Timeouts</b> documented: how long the server works on a request, and what clients should do if it times out.'
      ],
      say: 'Idempotency keys for writes, 202 with status for long work, documented rate limits, ETag and If-Match for safe concurrent edits.',
      deep: {
        pic: 'Two people editing the same shared document: the second save says "this changed since you opened it, review first" instead of erasing the first person\'s work.',
        how: [
          'ETag is often the row\'s version number; the update uses <code>WHERE id = $1 AND version = $2</code>.'
        ],
        ex: 'Merchant edits payout settings in two tabs. Tab 2 saves with If-Match: "7" but the row is now version 8: 412 Precondition Failed, reload and retry.',
        trade: ['These features add a little work for clients but prevent the hardest bugs to diagnose.']
      },
      trap: 'Lost updates in admin panels because the last save silently wins.'
    },
    {
      t: 'REST vs GraphQL vs gRPC',
      k: 'REST is a fixed menu. GraphQL is a buffet where you pick exactly what you want on one plate. gRPC is a fast internal kitchen intercom with a strict script.',
      simple: [
        '<b>REST</b> (JSON over HTTP): simple, cacheable, works everywhere. Default for public APIs.',
        '<b>GraphQL</b>: the client asks for exactly the fields it needs in one request. Great for many different screens and frontends; harder caching, rate limiting and N+1 issues on the server.',
        '<b>gRPC</b>: binary Protobuf over HTTP/2 with strict typed contracts, streaming and deadlines. Great between internal services; browsers cannot call it directly.'
      ],
      say: 'REST for public and simple APIs, GraphQL when many clients need flexible shapes, gRPC for fast, typed internal service-to-service calls.',
      deep: {
        pic: 'Ordering lunch: REST is a fixed thali (you get what is on it). GraphQL is assembling your own plate. gRPC is the kitchen staff\'s quick hand signals: fast, precise, and meaningless to customers.',
        how: ['GraphQL servers use batching (DataLoader) to avoid N+1 database queries per field.'],
        ex: 'Mobile home screen needing user, wallet balance and three recent orders: one GraphQL query instead of three REST calls.',
        trade: ['Each brings its own tooling and learning curve; mixing is common (REST outside, gRPC inside).']
      },
      trap: 'Choosing GraphQL for a simple internal CRUD service.'
    }
  ],
  qs: [
    ['What is an API and how do you design one?', 'A contract between programs. Start from use cases, name resources consistently, use correct methods and status codes, one error format, pagination, idempotency for writes, versioning, and document it (OpenAPI).'],
    ['How do you version an API?', 'Prefer additive changes; put breaking changes in a new version (often /v2); deprecate the old one with notice and usage tracking.'],
    ['Cursor vs offset pagination?', 'Cursor: stable and fast for large or changing data, no page jumps. Offset: simple and supports page numbers, slow on deep pages and shifts with inserts.'],
    ['How do you prevent lost updates in an edit API?', 'ETag with If-Match (optimistic concurrency): reject with 412 if the version changed.'],
    ['REST vs GraphQL vs gRPC?', 'REST for public/simple; GraphQL for flexible client-driven queries; gRPC for typed, fast internal calls and streaming.']
  ],
  res: [['Microsoft REST API guidelines', 'https://github.com/microsoft/api-guidelines'], ['Stripe API reference (a model of consistency)', 'https://docs.stripe.com/api']]
});

L('be-events', {
  track: 'be',
  title: 'Publish/subscribe and event-driven systems',
  why: 'Interviewers ask what pub/sub is, when to go event-driven, and what event sourcing means.',
  topics: [
    {
      t: 'Queue vs publish/subscribe',
      k: 'A queue is a ticket counter: each customer is served by exactly one clerk. Pub/sub is a newspaper: every subscriber gets their own copy of each edition.',
      simple: [
        'In a <b>queue</b>, each message is processed by <b>one</b> worker. It is for distributing <b>work</b>.',
        'In <b>pub/sub</b>, a publisher sends a message to a <b>topic</b>, and <b>every</b> subscriber gets a copy. It is for broadcasting <b>news</b>.',
        'Common combination: publish to a topic, and give each subscribing service its own queue, so each can process at its own pace and retry independently (for example SNS to several SQS queues, or Kafka consumer groups).'
      ],
      say: 'Queues give each message to one worker to share work; pub/sub delivers each message to every subscriber. Often each subscriber gets its own durable queue behind the topic.',
      deep: {
        pic: 'A school announcement: the principal speaks once on the loudspeaker (publish), and every classroom hears it (subscribers). Homework collection is a queue: each notebook is checked by exactly one teacher.',
        how: [
          'Publishers do not know who listens, so adding a new subscriber needs no change to the publisher.',
          'Redis pub/sub is fire-and-forget: if a subscriber is offline, it misses messages. Kafka and SNS+SQS keep messages so subscribers can catch up.'
        ],
        ex: 'PaymentSucceeded published once; the order service marks the order paid, the loyalty service awards points, the email service sends a receipt, each from its own queue.',
        trade: ['Broadcasting is easy to add to, but harder to trace when something goes wrong in one subscriber.']
      },
      trap: 'Using Redis pub/sub for messages that must not be lost.'
    },
    {
      t: 'Event-driven architecture',
      k: 'Instead of the bride\'s family phoning the caterer, the decorator and the band one by one, they post "wedding date fixed: 12 Feb" on a family group, and each vendor acts on it.',
      simple: [
        'Services announce <b>facts that happened</b> ("OrderPlaced", "PaymentFailed") instead of calling each other with commands.',
        'Other services react on their own: inventory reserves, email sends, analytics records.',
        'Benefits: loose coupling (services do not wait for each other), easy to add new reactions, natural buffering of spikes.',
        'Costs: the overall flow is harder to follow, data across services is eventually consistent, and you must handle duplicates, ordering and failures in every consumer.'
      ],
      say: 'In an event-driven design, services publish facts and others react asynchronously. It decouples services and absorbs load, at the cost of eventual consistency, harder tracing and idempotent-consumer work.',
      deep: {
        pic: 'A cricket stadium scoreboard operator does not phone every broadcaster after each ball. He updates the official feed, and TV, radio and apps all read it.',
        how: [
          'Choreography (everyone reacts to events) works for simple flows; for long multi-step business processes, an orchestrator that listens to and emits events keeps the process visible.',
          'Use the transactional outbox so an event is never lost between the database write and the publish.'
        ],
        ex: 'A new "fraud check" team subscribes to OrderPlaced without any change to the order service.',
        trade: ['When a business process spans many events, a missing or failed event can leave things half done; you need monitoring and reconciliation.']
      },
      trap: 'Making a synchronous request-response flow event-driven just because it is fashionable.'
    },
    {
      t: 'Designing good events',
      k: 'A good message on the family group says who, what, when, clearly, so nobody has to call back and ask.',
      simple: [
        'Name events in the <b>past tense</b>: PaymentSucceeded, not ProcessPayment.',
        'Include an <b>event id</b> (for dedupe), the <b>entity id</b>, a <b>timestamp</b>, a <b>version</b> of the event schema, and the key data consumers need.',
        '<b>Thin events</b> carry just ids (consumers fetch details); <b>fat events</b> carry the data (no extra calls, but bigger and more coupling).',
        'Evolve schemas additively, just like APIs; old consumers must keep working.'
      ],
      code: `{
  "eventId": "evt_01HZX9",
  "type": "payment.succeeded",
  "version": 2,
  "occurredAt": "2026-11-20T14:05:11Z",
  "data": {
    "paymentId": "pay_812",
    "orderId": "ord_77",
    "amountMinor": 15075,
    "currency": "AED"
  }
}`,
      say: 'Past-tense names, a unique event id for idempotency, entity id, timestamp, schema version, and enough data that consumers rarely need to call back.',
      deep: {
        pic: 'A courier receipt: tracking number (event id), parcel id, time, and what happened. Anyone in the chain can act on it without phoning the sender.',
        how: ['A schema registry (with Avro or Protobuf) can block incompatible event changes before they ship.'],
        ex: 'Version 2 added <code>currency</code>; version 1 consumers ignore it and keep working.',
        trade: ['Fat events reduce chatter but leak more internal data to other teams.']
      },
      trap: 'Events without ids, which makes dedupe impossible.'
    },
    {
      t: 'Event sourcing and CQRS',
      k: 'A bank passbook does not just say "balance 5,000". It lists every deposit and withdrawal, and the balance is just the sum. You can always recompute it.',
      simple: [
        '<b>Event sourcing</b>: store every change as an event in an append-only log, and treat that log as the source of truth. Current state is computed by replaying events.',
        'Benefits: full history and audit, rebuild state after bugs, answer "what did this look like last Tuesday?".',
        'Costs: replaying long histories needs <b>snapshots</b>; schema changes to old events are tricky; queries need separate read models.',
        '<b>CQRS</b> (command query responsibility segregation): use one model to handle writes and separate, query-friendly models (tables, search indexes, caches) for reads, kept up to date from events.',
        'A double-entry ledger is a close cousin of event sourcing.'
      ],
      say: 'Event sourcing stores changes as an append-only log and derives state by replay, giving audit and time travel at the cost of snapshots and schema care. CQRS separates the write model from read models built from events.',
      deep: {
        pic: 'A chess game recorded as moves (e4, e5, Nf3...). From the move list you can recreate the board at any point, which a photo of the final board cannot do.',
        how: [
          'Snapshots: store state every N events so replay starts from the latest snapshot.',
          'Read models are eventually consistent: the dashboard may lag the write by a moment.'
        ],
        ex: 'Wallet: WalletCredited and WalletDebited events; balance = sum. A read model table keeps the current balance for fast display, rebuilt from events if ever wrong.',
        trade: ['Powerful for money, audit and complex domains; overkill for simple CRUD.']
      },
      trap: 'Proposing event sourcing for a simple profile page.'
    },
    {
      t: 'Delivery guarantees and ordering',
      k: 'The postman may deliver a letter twice or late, and letters may arrive out of order. Your house rules must cope.',
      simple: [
        'Most systems give <b>at-least-once</b> delivery: duplicates happen, so consumers are idempotent (dedupe on event id).',
        '<b>Ordering</b> is usually guaranteed only per key or partition (Kafka partition, SQS FIFO message group). Choose the key so events that must stay in order share it, like the order id.',
        'Out-of-order events are handled with versions or timestamps and forward-only state changes.',
        'Poison events go to a dead-letter queue with alerts and a replay tool.'
      ],
      say: 'Assume at-least-once and per-key ordering: dedupe by event id, partition by the entity id that needs order, apply forward-only transitions, and send poison events to a DLQ.',
      deep: {
        pic: 'Instructions for a recipe sent on separate postcards. If "bake" arrives before "mix", you hold it until "mix" arrives, using the step numbers.',
        how: ['Exactly-once processing in Kafka exists within Kafka (transactions), but side effects outside Kafka still need idempotency.'],
        ex: 'OrderShipped arrives before OrderPaid: the consumer stores it, but only applies it after the paid state exists, or rechecks the source of truth.',
        trade: ['Strict global ordering kills parallelism; per-key ordering is the practical middle ground.']
      },
      trap: 'Assuming global ordering across a whole topic.'
    }
  ],
  qs: [
    ['What is the publisher-subscriber model?', 'Publishers send messages to a topic without knowing receivers; every subscriber gets its own copy. Unlike a queue, where each message goes to one worker.'],
    ['What is an event-driven system and its trade-offs?', 'Services publish facts and others react asynchronously. Pros: loose coupling, extensibility, buffering. Cons: eventual consistency, harder tracing, idempotency and ordering work.'],
    ['What is event sourcing?', 'Storing every change as an immutable event and deriving current state by replaying them, often with snapshots and separate read models.'],
    ['How do you handle duplicate and out-of-order events?', 'Dedupe by event id, partition by entity for per-key order, and apply forward-only, versioned state changes.']
  ],
  res: [['Martin Fowler: What do you mean by "Event-Driven"?', 'https://martinfowler.com/articles/201701-event-driven.html'], ['microservices.io: Event sourcing', 'https://microservices.io/patterns/data/event-sourcing.html']]
});

L('db-internals', {
  track: 'db',
  title: 'How databases store data and scale writes: logs, B-trees and LSM trees',
  why: 'Explains why some databases are write-champions (Cassandra) and others read-champions (Postgres), and what "the log" has to do with it.',
  topics: [
    {
      t: 'The write-ahead log',
      k: 'A shop cashier first writes every sale on a receipt roll, quickly, one after another. Updating the neat stock register can happen later. If the power goes off, the receipt roll tells you exactly what happened.',
      simple: [
        'Before changing the actual data files, a database first appends a description of the change to a <b>log</b> on disk: the <b>write-ahead log</b> (WAL).',
        'Appending to the end of a file is fast: no searching, no jumping around the disk.',
        'Once the log entry is safely on disk, the database can say "committed". The real data pages are updated in memory and written out later.',
        'After a crash, the database replays the log to restore every committed change. That is how durability works.',
        'The same log is streamed to replicas (replication) and to change-data-capture tools.'
      ],
      say: 'Databases append every change to a write-ahead log before touching data files. Sequential appends are fast, the log makes commits durable, enables crash recovery and also feeds replication.',
      deep: {
        pic: 'A teacher marking attendance: she ticks names quickly in a daily register (log). Updating each student\'s yearly report card (data pages) happens on Friday. If the report cards get lost, the daily register can rebuild them.',
        how: [
          'Sequential disk writes are far faster than random ones, especially on spinning disks, and still faster on SSDs.',
          'Group commit: many transactions\' log entries are flushed together, raising throughput.',
          'Kafka is essentially a distributed, replicated log offered as a product.'
        ],
        ex: 'Postgres crashes mid-day. On restart it finds the last checkpoint and replays WAL entries after it; every committed transaction is back, every uncommitted one is discarded.',
        trade: ['Turning off WAL flushing (synchronous_commit off) makes commits faster but risks losing the last moments of commits on a crash.']
      },
      trap: 'Thinking a commit means data pages were written to disk.'
    },
    {
      t: 'B-trees: update in place, great for reads',
      k: 'A library with labelled shelves. To add a new book you walk to its exact shelf and slot it in, so finding any book later is quick.',
      simple: [
        'Relational databases keep their indexes in <b>B-trees</b> (really B+ trees): wide, shallow trees of fixed-size pages. MySQL InnoDB also stores the table itself in a B+ tree ordered by primary key; Postgres stores rows in an unordered heap and its indexes point into it.',
        'Finding a key takes only a few page reads, even for billions of rows, because each page points to hundreds of children.',
        'Writing means finding the right page and changing it, which is a random write. (Postgres writes a new row version instead of overwriting, and VACUUM cleans up the old one.)',
        'Strength: fast, predictable reads and range scans. Weakness: heavy random-write workloads.'
      ],
      say: 'B-tree indexes keep keys sorted in pages: excellent, predictable reads and range queries; writes cost random I/O to the right pages.',
      deep: {
        pic: 'A phone directory with tabs: A to F, G to M, and so on, then sub-tabs. Three flips and you are on the right page.',
        how: [
          'A B-tree with ~500 keys per page reaches 125 million entries in 3 levels (500³).',
          'Page splits happen when a page fills; random inserts (like random UUIDs as primary keys) cause more splits and fragmentation than time-ordered keys.'
        ],
        ex: 'Switching a primary key from random UUIDv4 to time-ordered UUIDv7 often makes inserts faster because new rows land on the same "right edge" pages.',
        trade: ['Great all-rounder; under very high write rates, random page updates become the bottleneck.']
      },
      trap: 'Using random UUIDs as clustered keys without knowing the cost.'
    },
    {
      t: 'LSM trees: append now, tidy later',
      k: 'Instead of shelving each returned book immediately, the librarian piles them on a sorted trolley. When the trolley is full, it becomes a new sorted mini-shelf. At night, mini-shelves are merged into bigger ones.',
      simple: [
        'An <b>LSM tree</b> (log-structured merge tree) first writes new data to an in-memory sorted structure (the <b>memtable</b>), plus the WAL for safety.',
        'When the memtable is full, it is written to disk as an immutable sorted file (an <b>SSTable</b>) in one sequential write.',
        'Over time there are many SSTables; background <b>compaction</b> merges them, dropping overwritten and deleted values.',
        'Reads check the memtable, then the newest files down to the oldest. <b>Bloom filters</b> (tiny "is this key definitely not here?" checks) skip files that cannot contain the key.',
        'Used by Cassandra, ScyllaDB, RocksDB, LevelDB and many time-series and key-value stores.'
      ],
      say: 'LSM trees buffer writes in memory, flush them as sorted immutable files, and compact in the background. Writes are sequential and very fast; reads may check several files, helped by bloom filters.',
      deep: {
        pic: 'Sorting a huge pile of exam papers: instead of inserting each paper into one giant sorted stack, you sort small bundles as they come in, then merge bundles together later, like merge sort.',
        how: [
          'A delete is a "tombstone" marker; data is truly removed only during compaction.',
          'Compaction uses disk bandwidth and CPU in the background; badly tuned, it can cause latency spikes.',
          'Bloom filters can say "definitely not present" or "maybe present"; they never give false negatives.'
        ],
        ex: 'Telemetry from 20,000 vehicles every 30 seconds: an LSM-based store absorbs the steady write stream with sequential I/O; queries by vehicle and time range read a few SSTables.',
        trade: ['LSM: high write throughput, more read and compaction work. B-tree: steady reads, more expensive random writes.']
      },
      trap: 'Saying NoSQL is "faster" without explaining it is the storage engine trade-off.'
    },
    {
      t: 'Amplification: the hidden costs',
      k: 'Writing one line in a notebook sometimes means rewriting the whole page neatly. That extra writing is "amplification".',
      simple: [
        '<b>Write amplification</b>: bytes actually written to disk ÷ bytes your app wrote. B-trees rewrite whole pages; LSM trees rewrite data during compaction.',
        '<b>Read amplification</b>: how many places must be checked to find a value. LSM trees may check several files.',
        '<b>Space amplification</b>: extra disk used by old versions and not-yet-compacted data.',
        'Every storage engine picks a balance among the three. Choosing a database for a workload is really choosing this balance.'
      ],
      say: 'Storage engines trade write, read and space amplification. B-trees favour reads; LSM trees favour writes. I match the engine to the workload.',
      deep: {
        pic: 'Packing a suitcase: folding everything neatly takes longer now (write cost) but finding things is quick (read). Throwing everything in is quick now, but you dig later.',
        how: ['Postgres MVCC adds its own space amplification (dead tuples until VACUUM).'],
        ex: 'Append-heavy logs and metrics favour LSM; an OLTP orders table with many lookups favours B-tree.',
        trade: ['There is no free engine; there is only the right trade-off for your reads and writes.']
      },
      trap: 'Choosing a database by popularity.'
    },
    {
      t: 'NoSQL families and what each is for',
      k: 'Different containers for different things: a key ring, a filing folder, a giant spreadsheet with flexible columns, a family-tree chart, a search catalogue.',
      simple: [
        '<b>Key-value</b> (Redis, DynamoDB): get and put by key, extremely fast. Sessions, caches, carts.',
        '<b>Document</b> (MongoDB): JSON-like documents, flexible shape, read and write whole objects. Catalogues, content, user profiles.',
        '<b>Wide-column</b> (Cassandra, ScyllaDB): rows grouped by a partition key, sorted by a clustering key; massive write throughput. Messages, telemetry, activity feeds.',
        '<b>Graph</b> (Neo4j): relationships as first-class citizens. Social graphs, fraud rings, recommendations.',
        '<b>Search</b> (Elasticsearch, OpenSearch): inverted indexes for full-text search and log analytics.',
        '<b>Time-series</b> (TimescaleDB, InfluxDB): time-ordered data with retention and rollups.',
        'In Cassandra-style stores you design tables <b>from your queries</b>: one table per access pattern, duplicating data on purpose.'
      ],
      say: 'Key-value for lookups by key, documents for flexible aggregates, wide-column for huge write volumes with known queries, graph for relationship-heavy queries, search engines for text, time-series for metrics. Relational stays the default for transactional data.',
      deep: {
        pic: 'A kitchen does not store everything in one kind of container: spices in jars, rice in sacks, milk in the fridge. Each container fits what goes in it and how often you reach for it.',
        how: [
          'Cassandra example: table <code>messages_by_conversation</code> with partition key <code>conversation_id</code> and clustering key <code>sent_at DESC</code>: "latest 50 messages in this chat" is one partition read.',
          'An inverted index maps each word to the list of documents containing it, which is why search engines find text fast.'
        ],
        ex: 'A food app: Postgres for orders and payments, Redis for sessions and rate limits, Elasticsearch for restaurant search, a time-series store for delivery-partner GPS history.',
        trade: ['Each extra database adds operations, backups and consistency work; add one only for a clear need.']
      },
      trap: 'Designing Cassandra tables like normalised SQL tables.'
    }
  ],
  qs: [
    ['How do databases scale writes?', 'Append changes to a log sequentially (WAL); LSM-based engines buffer in memory and flush sorted files, compacting later, which turns random writes into sequential ones; plus partitioning across machines.'],
    ['B-tree vs LSM tree?', 'B-tree updates sorted pages in place: fast, predictable reads, costlier random writes. LSM appends and compacts: very fast writes, reads may check several files (bloom filters help).'],
    ['What is a bloom filter?', 'A compact structure that answers "definitely not present" or "maybe present", used to skip files that cannot contain a key.'],
    ['Name NoSQL families and a use for each.', 'Key-value (sessions), document (catalogue), wide-column (messages/telemetry), graph (social/fraud), search (full text), time-series (metrics).']
  ],
  res: [['PostgreSQL docs: Write-Ahead Logging', 'https://www.postgresql.org/docs/current/wal-intro.html'], ['RocksDB wiki: overview', 'https://github.com/facebook/rocksdb/wiki/RocksDB-Overview']]
});
