/* Backend: testing, observability, deployment, AWS and Kafka. */

L('be-testing', {
  track: 'be',
  title: 'Testing backend code properly',
  why: 'Senior interviews ask "how do you know it works?" and "how would you test this?". Payment and auth code without tests is a red flag, and saying exactly what you test and how is a strong signal.',
  topics: [
    {
      t: 'The kinds of tests, and the pyramid',
      k: 'Checking a car: test each part on a bench (unit), then test parts working together in the garage (integration), then take the whole car for a drive (end-to-end). Lots of quick bench tests, fewer drives.',
      simple: [
        'Unit tests check one function or class with no network or database. Fast: hundreds per second.',
        'Integration tests check your code with real neighbours: a real Postgres, a real Redis, your HTTP routes.',
        'End-to-end tests drive the whole system like a user. Slow and flaky, so keep only a few for the most important journeys.',
        'Contract tests check that two services still agree on the API shape (for example with Pact).',
        'The pyramid: many unit tests, a good number of integration tests, very few end-to-end tests.'
      ],
      say: 'I put pure business rules (money maths, state transitions, policies) under fast unit and property tests, test routes and SQL against a real Postgres in integration tests, and keep a handful of end-to-end tests for checkout and login.',
      trap: 'Mocking the database in every test. You end up testing your mocks; SQL bugs and constraint violations only show up against a real database.'
    },
    {
      t: 'Mocks, stubs and fakes',
      k: 'A stunt double (fake) can actually do the action in a simple way. A cardboard cut-out (stub) just stands there giving one fixed answer. A spy notes down everything that happened so you can check later.',
      simple: [
        'Stub: returns a fixed answer ("the gateway says SUCCESS").',
        'Spy: records calls so you can assert afterwards ("send was called once with this phone"). Mock: is told the expected calls in advance and fails if they do not happen. In Jest, jest.fn() does both.',
        'Fake: a small working version, like an in-memory repository or a fake SMS sender that stores messages.',
        'Prefer fakes at your own interfaces (ports); mock only things you don\'t own and can\'t run (a payment provider).',
        'Inject the clock and random generators so tests can control time and randomness.'
      ],
      code: `// A fake clock makes time-based rules testable
class FakeClock {
  constructor(private nowMs: number) {}
  now(): number { return this.nowMs; }
  advance(ms: number): void { this.nowMs += ms; }
}

test('OTP expires after 5 minutes', () => {
  const clock = new FakeClock(0);
  const otp = new OtpService(clock);
  const code = otp.issue('+919800000000');
  clock.advance(5 * 60 * 1000 + 1);
  expect(otp.verify('+919800000000', code)).toBe(false);
});`,
      say: 'I inject dependencies behind interfaces so tests can pass fakes, an in-memory repository, a fake SMS sender, a fake clock, and I use mocks only for third-party boundaries.',
      trap: 'Tests that sleep for real seconds to test timeouts. Inject a clock instead.'
    },
    {
      t: 'Testing with a real database',
      k: 'To test a recipe, cook it in a real kitchen, but a clean practice kitchen, not the restaurant\'s during dinner.',
      simple: [
        'Run Postgres in Docker (or Testcontainers) for tests; run migrations once at the start.',
        'Isolate tests: wrap each in a transaction that rolls back, or truncate tables between tests, or use unique ids per test.',
        'Test the things only a database can prove: unique constraints, foreign keys, row locks, isolation behaviour.',
        'Race tests: run two transactions at once (Promise.all) and check only one wins.',
        'Rollback-per-test cannot test code that opens its own transactions or races two of them; for those, truncate tables or use unique ids instead.',
        'Run the same suite in CI with a database service container.'
      ],
      say: 'Integration tests run against a real Postgres in Docker in CI, with migrations applied; they cover constraints and concurrency, for example firing two withdrawals with Promise.all and asserting only one succeeds.',
      trap: 'Sharing state between tests so they pass alone but fail together, or only in a certain order.'
    },
    {
      t: 'Property-based tests for money and rules',
      k: 'Instead of checking "₹100 split 3 ways" by hand, you ask a robot to try ten thousand random amounts and people and shout if the shares ever don\'t add up.',
      simple: [
        'You state a rule that must always be true (an invariant), and a library like fast-check generates many random inputs.',
        'Great invariants: splits always sum to the total; balances always sum to zero; applying the same webhook twice equals applying it once.',
        'When it finds a failing input, it shrinks it to the smallest example, which makes debugging easy.'
      ],
      code: `import fc from 'fast-check';

test('equal split always sums to the total', () => {
  fc.assert(
    fc.property(fc.integer({ min: 0, max: 10_000_000 }), fc.integer({ min: 1, max: 50 }), (total, people) => {
      const shares = splitEqual(total, people);
      const sum = shares.reduce((a, b) => a + b, 0);
      return sum === total;
    })
  );
});`,
      say: 'For money code I write property tests for invariants such as "splits sum exactly to the total" and "replaying an event is a no-op", which catch rounding and edge cases that example tests miss.',
      trap: 'Only testing round numbers like 100 and 3 people.'
    },
    {
      t: 'What to test first when time is short',
      k: 'Lock the front door and the safe first; the cupboard can wait.',
      simple: [
        'Money paths: amounts, rounding, refunds, idempotent replays.',
        'Security paths: authorisation ("can user A see user B\'s order?"), webhook signature checks.',
        'State machines: allowed and forbidden transitions.',
        'Bugs you fixed: write the failing test first, then fix (a regression test).',
        'Coverage is a hint, not a goal: 80% coverage with weak assertions proves little.'
      ],
      say: 'I prioritise tests by blast radius: money, auth and state transitions first, plus a regression test for every bug fixed. Coverage tells me what is untested, not what is well tested.',
      trap: 'Chasing 100% coverage on getters while the refund path has no test.'
    }
  ],
  qs: [
    ['Unit vs integration vs end-to-end tests?', 'Unit: one piece in isolation, fast. Integration: your code with real neighbours like the database. End-to-end: the whole system like a user, slow, few of them.'],
    ['Mock vs fake?', 'A mock records calls so you can assert on them; a fake is a lightweight working implementation, like an in-memory repository. Prefer fakes for your own interfaces.'],
    ['How do you test a race condition?', 'Fire the competing operations at once against a real database (Promise.all with two transactions) and assert the invariant, such as only one withdrawal succeeding.'],
    ['What is property-based testing?', 'Stating an invariant and letting a library generate many random inputs to try to break it, shrinking any failure to a minimal example.'],
    ['Is 90% coverage good?', 'It shows what is executed, not whether behaviour is checked. Strong assertions on money, auth and state transitions matter more than the percentage.']
  ],
  res: [['Martin Fowler: The Practical Test Pyramid', 'https://martinfowler.com/articles/practical-test-pyramid.html'], ['fast-check docs', 'https://fast-check.dev/']]
});

L('be-observability', {
  track: 'be',
  title: 'Logs, metrics and traces: knowing what production is doing',
  why: '"How would you debug a slow API in production?" and "what would you alert on?" are standard senior questions. Observability is how you answer with facts instead of guesses.',
  topics: [
    {
      t: 'The three pillars',
      k: 'A car has a diary of everything that happened (logs), a dashboard with speed and fuel gauges (metrics), and a GPS trail of one trip from start to end (a trace).',
      simple: [
        'Logs: one record per event, with details. Good for "what exactly happened to order 42?".',
        'Metrics: numbers over time, cheap to store: requests per second, error rate, latency, queue length.',
        'Traces: the path of one request through many services, with how long each step took.',
        'You alert on metrics, investigate with traces, and confirm details with logs.'
      ],
      say: 'Metrics tell me something is wrong, traces tell me where, and logs tell me why. I alert on metrics, then drill into a trace and the logs that share its request id.',
      trap: 'Trying to alert on log lines for everything. Metrics are cheaper and more reliable for alerts.'
    },
    {
      t: 'Structured logs and a request id',
      k: 'If every note in a big office has the same order number written at the top, you can pull out every note about that order in seconds.',
      simple: [
        'Log JSON objects, not free text: level, message, timestamp, requestId, userId, orderId.',
        'Create a request id at the edge (or accept one from the load balancer) and attach it to every log line and outgoing call.',
        'In Node, AsyncLocalStorage carries the request id through async calls without passing it everywhere.',
        'Never log secrets, tokens, full card numbers or OTP codes; use your logger\'s redaction.',
        'Use levels properly: error (someone must act), warn (odd but handled), info (business events), debug (off in production).'
      ],
      code: `import pino from 'pino';
import { AsyncLocalStorage } from 'node:async_hooks';

const context = new AsyncLocalStorage<{ requestId: string }>();
const baseLogger = pino({ redact: ['req.headers.authorization', 'card.number'] });

export function log() {
  const store = context.getStore();
  return store ? baseLogger.child({ requestId: store.requestId }) : baseLogger;
}

// middleware: run the rest of the request inside the context
app.use((req, res, next) => {
  const requestId = (req.headers['x-request-id'] as string) || crypto.randomUUID();
  res.setHeader('x-request-id', requestId);
  context.run({ requestId }, next);
});`,
      say: 'I use structured JSON logs with a request id propagated through AsyncLocalStorage and outgoing headers, with redaction for secrets, so one search shows a request\'s whole story across services.',
      trap: 'console.log of whole request bodies in payment code: it leaks personal and card data into log storage.'
    },
    {
      t: 'Metrics that matter: RED, USE and percentiles',
      k: 'An average hides the angry customers. If 99 people wait 1 second and one waits 60 seconds, the average looks fine but one person is furious.',
      simple: [
        'For services, RED: Rate (requests per second), Errors (error rate), Duration (latency).',
        'For resources, USE: Utilisation, Saturation (queueing), Errors. For example CPU, DB connections, queue depth.',
        'Latency percentiles: p50 is the typical request; p99 is the slow tail, the experience of 1 request in 100.',
        'Business metrics too: payments succeeded per minute, payout failures, webhook backlog.',
        'Watch out for high-cardinality labels (user id as a metric label) which explode storage.'
      ],
      say: 'Per endpoint I track rate, errors and p50/p95/p99 latency; per resource, utilisation and saturation such as pool wait time and queue depth; plus business metrics like payment success rate, because a 200 OK can still be a failed payment.',
      trap: 'Reporting average latency only.'
    },
    {
      t: 'Distributed tracing',
      k: 'A parcel with a tracking number: every depot scans it, so you can see it sat in one depot for two days.',
      simple: [
        'A trace is one request; spans are its steps (API handler, DB query, call to the payment service).',
        'The trace id travels in headers (W3C traceparent) between services.',
        'OpenTelemetry is the standard library to create spans and send them to Jaeger, Tempo, Datadog or Honeycomb.',
        'Auto-instrumentation covers HTTP, Postgres and Redis calls with little code.',
        'Sample traces to control cost. Head sampling (keep 10%, decided when the trace starts) is cheap but drops some error traces. To keep every error or slow trace, use tail sampling in the OpenTelemetry Collector, which decides after the trace finishes.'
      ],
      say: 'With OpenTelemetry auto-instrumentation each request becomes a trace across services, so a slow checkout shows directly whether time went to our SQL, Redis or the payment provider.',
      trap: 'Adding tracing in one service only. A trace needs the context passed along every hop.'
    },
    {
      t: 'SLOs, alerts and the incident routine',
      k: 'A promise ("99.9% of payments succeed within 2 seconds") and an alarm that rings only when the promise is really at risk.',
      simple: [
        'SLI: what you measure (share of successful requests under 2 s). SLO: the target (99.9% over 30 days). The error budget is the 0.1% you may fail.',
        'Alert on symptoms users feel (error rate, latency, payment success), not on every CPU spike.',
        'Every alert should need a human action; noisy alerts get ignored.',
        'Incident routine: stop the bleeding first (roll back, turn off a flag), then find the cause, then write a blameless postmortem with follow-up fixes.'
      ],
      say: 'I define SLOs on what users feel, alert when the error budget is burning fast, and in an incident I mitigate first, usually a rollback or feature flag, then investigate with traces and logs, and write a blameless postmortem.',
      trap: 'Debugging the root cause for an hour while users are still failing, when a rollback would have stopped it in two minutes.'
    }
  ],
  qs: [
    ['How would you debug an API that became slow in production?', 'Check metrics to see when and which endpoint (p99, error rate) and whether it lines up with a deploy; open slow traces to see which span grew (SQL, Redis, external call); read the logs for those request ids; then check resources such as DB connections, locks and CPU. Mitigate first if users are affected.'],
    ['Why percentiles instead of averages?', 'Averages hide the slow tail. p99 is the latency that 99% of requests beat, so 1 request in 100 is slower. A page that makes many calls hits that tail often, which is where timeouts live.'],
    ['What is a request id and why does it matter?', 'A unique id attached to every log line and downstream call for one request, so you can follow it across services and logs.'],
    ['What would you alert on for a payment service?', 'Payment success rate, error rate and p99 latency per provider, webhook processing backlog and age, payout failures, and reconciliation mismatches.'],
    ['SLI vs SLO?', 'An SLI is the measurement (share of successful fast requests); an SLO is the target for it (99.9% over 30 days).']
  ],
  res: [['OpenTelemetry for Node.js', 'https://opentelemetry.io/docs/languages/js/'], ['Google SRE book: Monitoring distributed systems', 'https://sre.google/sre-book/monitoring-distributed-systems/']]
});

L('be-devops', {
  track: 'be',
  title: 'Docker, Kubernetes and shipping code safely',
  why: 'You will be asked how your code gets to production, how it restarts without dropping requests, and how you roll back. You don\'t need to be a DevOps engineer, but you must speak the language.',
  topics: [
    {
      t: 'Docker: images and containers',
      k: 'A lunchbox packed at home: the food plus the exact spoon you need. Wherever you open it, everything is there and the same.',
      simple: [
        'An image is a packaged app: code, Node runtime, dependencies, config defaults. A container is a running copy of an image.',
        'Images are built in layers; put rarely-changing steps (npm ci) before often-changing ones (copy source) so builds reuse cache.',
        'Multi-stage builds: build with dev tools in one stage, copy only the output into a small runtime image.',
        'Run as a non-root user, and never bake secrets into images; pass them at runtime.',
        'Containers are disposable: anything written inside disappears on restart, so state lives in databases and object storage.'
      ],
      code: `# build stage
FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build && npm prune --omit=dev

# runtime stage: small, no dev tools, non-root
FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
USER node
EXPOSE 3000
CMD ["node", "dist/server.js"]`,
      say: 'I build multi-stage images so the runtime image has only production dependencies, order layers for cache reuse, run as non-root, and inject config and secrets at runtime, never at build time.',
      trap: 'Using npm start in the container CMD: the extra npm and shell processes between the platform and node make signal handling unreliable. Run node directly and handle SIGTERM yourself (as PID 1, node ignores SIGTERM unless you add a handler), or use docker run --init / tini.'
    },
    {
      t: 'Kubernetes in five words: pod, deployment, service, probes, autoscaling',
      k: 'A building manager who keeps exactly the number of shops open that you asked for, replaces any shop that closes, and puts up a single sign at the entrance that sends customers to any open shop.',
      simple: [
        'Pod: one or more containers running together. Deployment: "keep 3 copies of this pod running" and handles rolling updates.',
        'Service: a stable address that load-balances across the pods.',
        'Readiness probe: "send me traffic only when I\'m ready" (started up, pool created). Be careful making it depend on a shared database: a DB blip then pulls every pod out at once. Liveness probe: "restart me if I\'m stuck". Startup probe: gives slow-starting apps time before the others begin.',
        'Horizontal Pod Autoscaler: adds or removes pods based on CPU or custom metrics.',
        'Config via ConfigMaps, secrets via Secrets (ideally from a secret manager).'
      ],
      say: 'A Deployment keeps N replicas and rolls out new versions gradually; a Service load-balances to ready pods; readiness gates traffic and liveness restarts hung pods; an HPA scales replicas on load.',
      trap: 'Making the liveness probe check the database. If the database blips, Kubernetes restarts every pod, making the outage worse.'
    },
    {
      t: 'Graceful shutdown',
      k: 'At closing time a shop locks the door to new customers but still serves the people already inside, then turns off the lights.',
      simple: [
        'On deploy, the platform sends SIGTERM, waits a grace period (often 30 s), then kills the process.',
        'On SIGTERM: stop accepting new requests (fail readiness), finish in-flight requests, stop pulling new queue jobs, close DB pools, then exit.',
        'Without this, every deploy drops some requests and can leave half-processed jobs.',
        'Jobs must be safe to retry anyway (idempotent), because a crash can happen at any time.',
        'Kubernetes removes the pod from the Service when it starts terminating, but that takes a few seconds to spread, so wait briefly (or use a preStop sleep) before closing the server.',
        'Careful in Node: <code>server.close()</code> uses a callback, not a promise, so <code>await server.close()</code> does not wait. Wrap it in a Promise (Fastify\'s <code>app.close()</code> already returns one).'
      ],
      code: `// http.Server.close() takes a callback and returns no promise,
// so wrap it, otherwise "await" would not wait at all
function closeServer(server: http.Server): Promise<void> {
  return new Promise((resolve, reject) => {
    server.close(error => (error ? reject(error) : resolve()));
  });
}

async function shutdown(signal: string) {
  logger.info({ signal }, 'shutting down');
  isReady = false;                 // readiness probe now fails
  await sleep(5000);               // give load balancers a few seconds to stop sending us traffic
  await closeServer(server);       // stop accepting, wait for in-flight requests (Fastify: await app.close())
  await queueWorker.close();       // finish current job, take no new ones
  await pool.end();                // close database connections
  process.exit(0);
}
process.on('SIGTERM', () => void shutdown('SIGTERM'));`,
      say: 'On SIGTERM the service fails readiness, drains in-flight HTTP requests and the current queue job, closes pools and exits within the grace period; and all jobs are idempotent because a hard kill can still happen.',
      trap: 'Calling process.exit() immediately on SIGTERM.'
    },
    {
      t: 'CI/CD and safe releases',
      k: 'A factory line with quality checks at each station, and a way to put the old model back on the shelf in one click if the new one is faulty.',
      simple: [
        'CI on every push: install, lint, type-check, unit and integration tests, build the image.',
        'CD: deploy automatically to staging, then production after checks or an approval.',
        'Rolling deploy: replace pods a few at a time. Blue-green: run old and new side by side, then switch traffic. Canary: send 5% of traffic to the new version first and watch metrics.',
        'Feature flags let you ship code switched off and turn it on separately, and turn it off instantly.',
        'Database migrations must be backward compatible: expand first (add column), deploy code, contract later (drop old column).'
      ],
      say: 'Every push runs lint, types and tests and builds an image; production deploys are rolling or canary with automatic rollback on error-rate alerts; risky features ship behind flags; and migrations follow expand-then-contract so old and new code can run at the same time.',
      trap: 'Renaming a column in the same deploy as the code change. During the rollout, old pods break.'
    }
  ],
  qs: [
    ['Image vs container?', 'An image is the packaged, read-only app; a container is a running instance of it.'],
    ['Readiness vs liveness probe?', 'Readiness decides whether a pod receives traffic; liveness decides whether it should be restarted. Liveness should not depend on external systems.'],
    ['How do you deploy without dropping requests?', 'Rolling or blue-green deploys plus graceful shutdown: on SIGTERM fail readiness, drain in-flight requests, finish the current job, close pools, exit.'],
    ['How do you change a column safely on a live system?', 'Expand and contract: add the new column, write to both, backfill, switch reads, deploy, then drop the old column in a later release.'],
    ['Canary vs blue-green?', 'Canary sends a small share of traffic to the new version and grows it while watching metrics; blue-green runs a full second environment and switches all traffic at once, with instant switch-back.']
  ],
  res: [['Docker docs: Multi-stage builds', 'https://docs.docker.com/build/building/multi-stage/'], ['Kubernetes docs: Liveness, readiness and startup probes', 'https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/']]
});

L('be-aws', {
  track: 'be',
  title: 'AWS building blocks backend interviews expect',
  why: 'Many job descriptions say "AWS". Interviewers check that you know what each common service is for, its limits, and when you would pick it, not that you memorised the console.',
  topics: [
    {
      t: 'The map: which service for which job',
      k: 'A city: S3 is the warehouse, SQS is the post office queue, SNS is the loudspeaker, Lambda is a taxi you pay per ride, EC2 or ECS is a car you own, RDS and DynamoDB are two kinds of filing office.',
      simple: [
        'S3: store files (objects) cheaply and durably; serve them via CloudFront (CDN) with signed URLs.',
        'SQS: a queue between services; at-least-once delivery; FIFO queues for ordering per group.',
        'SNS: publish once, deliver to many subscribers (fan-out), often SNS → several SQS queues.',
        'EventBridge: an event bus with routing rules and schedules (cron).',
        'Lambda: run a function per event, pay per use, scales automatically.',
        'ECS/Fargate or EKS: long-running containers. RDS/Aurora: managed Postgres or MySQL. DynamoDB: managed key-value at huge scale.'
      ],
      say: 'Files in S3 behind CloudFront, async work through SQS with dead-letter queues, fan-out with SNS or EventBridge, request handling in containers on ECS or in Lambda for spiky or event-driven work, relational data in RDS or Aurora, and DynamoDB when the access pattern is simple key lookups at very high scale.',
      trap: 'Listing services without saying why you picked each.'
    },
    {
      t: 'SQS in practice',
      k: 'A ticket rail in a kitchen where a ticket is hidden while a cook works on it and reappears if the cook doesn\'t finish in time.',
      simple: [
        'A consumer receives a message; it becomes invisible for the visibility timeout; the consumer deletes it when done.',
        'If not deleted in time, it becomes visible again and is delivered again. So consumers must be idempotent.',
        'After it has been received maxReceiveCount times without being deleted (for example 5), it moves to a dead-letter queue (DLQ). A visibility timeout that is too short counts too. Alert on DLQ depth.',
        'Standard queues: almost unlimited throughput, occasional duplicates, no strict order. FIFO: ordered per message group id, deduplication window, lower throughput.',
        'Use long polling (wait up to 20 s) to cut empty receives and cost.'
      ],
      say: 'SQS is at-least-once, so consumers are idempotent; the visibility timeout is longer than processing time (or extended while working); failed messages land in a DLQ we alert on; FIFO with a group id when order per entity matters.',
      trap: 'Setting the visibility timeout shorter than the processing time, which causes duplicate processing.'
    },
    {
      t: 'Lambda: strengths and gotchas',
      k: 'A taxi: perfect for occasional trips, no parking costs; but for driving all day, every day, owning a car is cheaper, and taxis sometimes take a minute to arrive (cold start).',
      simple: [
        'Good for event-driven and spiky work: S3 uploads, queue consumers, webhooks, scheduled jobs.',
        'Cold starts add latency when a new instance starts; keep bundles small, use provisioned concurrency if needed.',
        'Max 15 minutes per run; limited memory and /tmp.',
        'A standard Lambda environment handles one request at a time, so a spike creates many instances and many DB connections; use RDS Proxy. (Lambda Managed Instances, a newer option, can run several requests per environment.)',
        'Retries happen automatically for async events, so handlers must be idempotent.'
      ],
      say: 'Lambda fits spiky, event-driven work; I watch cold starts, the 15-minute limit and database connection storms, which RDS Proxy solves, and make handlers idempotent because async invocations retry.',
      trap: 'Opening a new database connection inside the handler on every call.'
    },
    {
      t: 'DynamoDB in one page',
      k: 'A giant set of labelled drawers. Finding a drawer by its label is instant at any size, but you can\'t easily ask "show me all drawers with red folders" unless you planned an index for it.',
      simple: [
        'Every item has a partition key (decides which machine) and optionally a sort key (order within the partition).',
        'Design tables from access patterns first; there are no joins.',
        'GSIs (global secondary indexes) give other access patterns, eventually consistent.',
        'Conditional writes (attribute_not_exists, version checks) give idempotency and optimistic locking.',
        'Hot partitions happen when one key gets most traffic; spread keys out.'
      ],
      say: 'With DynamoDB I start from access patterns, pick partition and sort keys so each query hits one partition, add GSIs for other patterns, and use conditional writes for idempotency and optimistic locking.',
      trap: 'Using Scan for normal queries.'
    },
    {
      t: 'Security and cost basics',
      k: 'Give every worker only the keys for the rooms they need, and turn off the lights in empty rooms.',
      simple: [
        'IAM roles with least privilege; no long-lived access keys in code.',
        'Secrets in Secrets Manager or Parameter Store; data encrypted with KMS.',
        'Private subnets for databases; security groups allow only what\'s needed.',
        'Cost traps: NAT gateway data, idle large instances, unbounded log retention, data transfer out.'
      ],
      say: 'Services use IAM roles with least privilege, secrets come from Secrets Manager, databases sit in private subnets, and I set log retention and budgets so costs don\'t surprise us.',
      trap: 'An S3 bucket made public "just for testing".'
    }
  ],
  qs: [
    ['SQS vs SNS?', 'SQS is a queue: each message processed by one consumer, pulled. SNS is pub/sub: one message pushed to many subscribers. Often combined: SNS fans out to several SQS queues.'],
    ['How do you avoid duplicate processing with SQS?', 'You can\'t fully avoid duplicates with standard queues; make consumers idempotent (dedupe by message or business id), set a long enough visibility timeout, and use a DLQ.'],
    ['When would you not use Lambda?', 'Long-running or steady high-traffic services, very latency-sensitive paths where cold starts hurt, or workloads needing long-lived connections.'],
    ['How do you design a DynamoDB table?', 'List the access patterns first, then choose partition and sort keys so each pattern is a single-partition query, add GSIs for the rest, and avoid hot keys.'],
    ['Where do you keep secrets on AWS?', 'Secrets Manager or SSM Parameter Store, read at runtime by an IAM role, encrypted with KMS; never in code or images.']
  ],
  res: [['AWS: SQS best practices', 'https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-best-practices.html'], ['AWS: DynamoDB best practices', 'https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/best-practices.html']]
});

L('be-kafka', {
  track: 'be',
  title: 'Kafka properly: partitions, consumer groups and delivery',
  why: 'Kafka is the default answer for event streaming in system design. Interviewers dig into partitions, ordering, consumer groups and "exactly once", and quickly spot people who only know the name.',
  topics: [
    {
      t: 'Topics, partitions and offsets',
      k: 'A topic is a notebook of events. It is split into several smaller notebooks (partitions) so many people can write and read at once. Each line has a page and line number (the offset).',
      simple: [
        'A topic is split into partitions; each partition is an append-only log stored on disk and replicated to other brokers.',
        'Messages with the same key go to the same partition (hash of the key mod the partition count), so they stay in order. Adding partitions later moves keys, so pick the count up front; you can add partitions but never remove them.',
        'Order is guaranteed only within a partition, never across the whole topic.',
        'Messages are not deleted when read; they stay for the retention period (for example 7 days), so new consumers can replay history.',
        'Each consumer tracks its position as an offset per partition.'
      ],
      say: 'A Kafka topic is a set of partitioned, replicated append-only logs; producers key messages so all events for one entity land in one partition and stay ordered; consumers track offsets and can replay because messages are retained, not deleted on read.',
      trap: 'Promising global ordering across a topic with many partitions.'
    },
    {
      t: 'Consumer groups and scaling',
      k: 'A team splitting a stack of notebooks: each notebook is read by exactly one person on the team, but a different team can read the same notebooks separately.',
      simple: [
        'Consumers with the same group id share the work: each partition goes to exactly one consumer in the group.',
        'So the number of partitions caps how many consumers in a group can work in parallel.',
        'Different groups (billing, analytics) each get every message independently.',
        'When consumers join or leave, partitions are reassigned (a rebalance). With the old protocol everyone pauses; with cooperative rebalancing (and Kafka 4\'s new consumer protocol) only the partitions that move pause.',
        'Lag = latest offset minus committed offset: the key metric for "are we keeping up?". Try the Kafka lab.'
      ],
      say: 'Within a consumer group each partition is owned by one consumer, so parallelism is bounded by partition count; separate groups each read the full stream; I monitor consumer lag and size partitions for the peak consumer count.',
      trap: 'Adding a tenth consumer to a group reading a topic with six partitions and expecting more speed.'
    },
    {
      t: 'Delivery: at most once, at least once, "exactly once"',
      k: 'Ticking the job done before or after doing it. Tick first and crash: the job is lost. Do first and crash before ticking: the job is done twice.',
      simple: [
        'Commit the offset before processing → at most once (may lose messages).',
        'Commit after processing → at least once (may process twice). This is the normal choice.',
        'Kafka offers idempotent producers and transactions for exactly-once within Kafka (read from a topic, write to a topic, commit offsets atomically).',
        'Once you write to an outside system (a database, a payment API), you are back to at-least-once: make the consumer idempotent with a processed-ids table or upserts.',
        'acks=all and enable.idempotence=true (the defaults since Kafka 3.0) stop duplicates caused by the producer\'s own retries. They do not stop your code sending the same event twice. Transactional pipelines also need consumers with isolation.level=read_committed.'
      ],
      say: 'I use at-least-once: commit offsets after processing, with idempotent consumers keyed by event id. Kafka\'s exactly-once covers Kafka-to-Kafka pipelines; for side effects in a database I dedupe in the same database transaction.',
      trap: 'Saying "Kafka gives exactly-once" about a consumer that charges cards.'
    },
    {
      t: 'Kafka vs SQS vs RabbitMQ',
      k: 'Kafka is a recorded TV channel you can rewind; SQS and RabbitMQ are a to-do list where items disappear when done.',
      simple: [
        'Kafka: a durable log, very high throughput, replay, many independent readers, ordering per key. More to operate (or use a managed service like MSK or Confluent).',
        'SQS: a simple managed queue: work distribution, retries, DLQ, almost no operations.',
        'RabbitMQ: flexible routing (exchanges, topics), per-message acks, priorities; messages leave once consumed.',
        'Pick Kafka for event streams many teams consume and replay (order events, analytics, CDC). Pick SQS or RabbitMQ for job queues.'
      ],
      say: 'For background jobs I prefer a queue like SQS; for a stream of business events that several services consume independently and may replay, Kafka, keyed by entity id for ordering.',
      trap: 'Using classic Kafka as a job queue that needs per-message retries and delays: it is awkward. Newer Kafka (4.2+) has share groups ("queues for Kafka") with per-message acks and redelivery, but for simple job queues SQS is still less to run.'
    },
    {
      t: 'Compaction, retries and poison messages',
      k: 'A compacted notebook keeps only the latest line for each name, like a contacts list that keeps the newest phone number.',
      simple: [
        'Log compaction keeps the latest message per key: good for "current state" topics such as user profiles.',
        'One bad message can block a partition because order matters; send it to a retry topic or a dead-letter topic after a few attempts.',
        'Retry topics with delays (retry-1m, retry-10m) avoid blocking the main flow.',
        'Schema registry (Avro or Protobuf) keeps producers and consumers compatible as events evolve.'
      ],
      say: 'Poison messages go to retry topics with backoff and then a dead-letter topic, so one bad event doesn\'t stall a partition; event schemas are versioned in a registry with backward-compatible changes.',
      trap: 'Retrying a failing message forever in place, blocking every later message in that partition.'
    }
  ],
  qs: [
    ['How does Kafka guarantee order?', 'Only within a partition. Messages with the same key go to the same partition, so all events for one order or user stay ordered.'],
    ['What limits consumer parallelism in Kafka?', 'The number of partitions: in one consumer group each partition is read by only one consumer.'],
    ['What is consumer lag?', 'How far a consumer group is behind the newest messages: latest offset minus committed offset. Rising lag means consumers can\'t keep up.'],
    ['Does Kafka give exactly-once delivery?', 'Exactly-once applies within Kafka (idempotent producers and transactions for read-process-write between topics). With external side effects you need idempotent consumers.'],
    ['Kafka or SQS for sending emails after orders?', 'SQS is simpler for a job queue with retries and a DLQ. Kafka makes sense if order events are a stream many services consume and may replay.']
  ],
  res: [['Apache Kafka documentation: design', 'https://kafka.apache.org/documentation/#design'], ['Confluent: Kafka delivery semantics', 'https://docs.confluent.io/kafka/design/delivery-semantics.html']]
});
