/* "Go deeper" sections for earlier lessons: a real-life picture, how it really works,
   a worked example and the trade-offs. Attached to topics by lesson id and topic index. */
function D(lessonId, topicIndex, deep) {
  const lesson = S.lessons[lessonId];
  if (lesson && lesson.topics[topicIndex]) {
    lesson.topics[topicIndex].deep = deep;
  }
}

/* ---------- JavaScript ---------- */
D('js-scope', 0, {
  pic: 'A school building: a notice in the staff room (a function) is visible to everyone in the staff room, a sticky note inside one locker (a block) is only for that locker, and the main noticeboard at the gate (global) is visible to all. When a teacher looks for a notice, she checks her locker, then the staff room, then the gate.',
  how: ['Each function call creates a fresh scope; each <code>{ }</code> block creates one for let and const.', 'Lookups walk outward through parent scopes; they never look inward into child scopes.', 'Global variables are shared by every file in a browser page, which is why modules (each file its own scope) replaced them.'],
  ex: 'A variable named <code>total</code> inside two different functions: two separate variables, no clash, because each function has its own room.',
  trade: ['Narrow scopes prevent accidental sharing; too much global state makes bugs that depend on what ran earlier.']
});
D('js-scope', 1, {
  pic: 'A dabbawala picks up a lunchbox from a home. Even after he has left the house, he still carries the box with the family\'s food in it. The function is the dabbawala; the closure is the lunchbox he carries from the place he started.',
  how: ['When a function is created, it keeps a hidden link to the scope it was created in.', 'As long as the function is reachable, that scope stays in memory, even after the outer function returned.', 'Each call of the outer function creates a new scope, so each returned function gets its own private copy.'],
  ex: 'Debounce works because the returned function remembers <code>timerId</code> between calls. A React hook\'s event handler remembers the props from the render where it was created, which explains "stale closure" bugs.',
  trade: ['Closures give private state without classes; they can keep large objects alive longer than you expect.']
});
D('js-scope', 2, {
  pic: 'A wedding guest list read out before the ceremony: every name is announced (hoisted), but someone whose seat says "reserved until 7 pm" (let/const) cannot sit until then, even though their name is known.',
  how: ['JavaScript runs in two passes per scope: create bindings for all declarations, then execute line by line.', 'Function declarations get their full body in pass one; var gets undefined; let, const and class get "uninitialised" (the temporal dead zone).', 'Function expressions (<code>const f = () =&gt; {}</code>) follow const rules, so calling them early throws.'],
  ex: '<code>greet(); const greet = () =&gt; {}</code> throws a ReferenceError, while <code>greet(); function greet() {}</code> works.',
  trade: ['The temporal dead zone feels strict, but it turns silent undefined bugs into loud errors.']
});
D('js-scope', 3, {
  pic: '"This bus" means whichever bus you are standing on right now. An arrow function is a passenger who always means the bus they boarded first, even if you carry them onto another bus.',
  how: ['Regular functions: this = the object before the dot at call time; for <code>new</code>, the new object; for plain calls, undefined in strict mode.', 'Arrow functions capture this from where they were written, like a closure variable.', 'Passing <code>obj.method</code> as a callback loses the dot, so this is lost; fix with bind or an arrow wrapper.'],
  ex: '<code>setTimeout(user.greet, 100)</code> loses this; <code>setTimeout(() =&gt; user.greet(), 100)</code> keeps it.',
  trade: ['Arrows are great for callbacks; regular functions are needed when this must be the calling object.']
});
D('js-promises', 0, {
  pic: 'Ordering at a busy café: you get a buzzer (the Promise). You do not stand at the counter; you sit down and chat. When the buzzer flashes green you collect your coffee (fulfilled); if it flashes red, they ran out (rejected).',
  how: ['A Promise is created already running; then and catch only register what to do when it settles.', 'Callbacks registered with then always run asynchronously as microtasks, even if the promise is already settled.', 'An async function always returns a Promise; await pauses only that function, not the whole program.'],
  ex: '<code>async function f() { return 5; }</code> returns a Promise that resolves to 5. Inside, <code>await</code> lets other code run while waiting.',
  trade: ['Promises make async code composable; forgetting await or catch leaves errors unhandled.']
});
D('js-promises', 1, {
  pic: 'Sending four people to four shops for a party. "all": the party is cancelled the moment one says "sold out". "allSettled": everyone reports back and you work with what you got. "race": you take whoever returns first, good or bad. "any": you take the first person who actually found the item.',
  how: ['Promise.all keeps results in input order, not finish order.', 'Fail-fast means the error of the first rejection; others are ignored (but still run).', 'Promise.any rejects with an AggregateError only if all reject.'],
  ex: 'Loading a dashboard: <code>Promise.all</code> for user and permissions (need both), <code>allSettled</code> for optional widgets so one broken widget does not blank the page.',
  trade: ['all is simple and fast-failing; allSettled is resilient but you must inspect every result.']
});
D('js-promises', 2, {
  pic: 'A relay race where any runner who trips skips straight to the medical tent (catch). If the medic patches them up and sends them back (returns a value), the race continues from there.',
  how: ['then(onSuccess) only runs for success; catch(onError) is then(undefined, onError).', 'A throw inside any then becomes a rejection of the next promise in the chain.', 'Placement matters: a catch in the middle recovers and lets later then calls run; a catch at the end handles everything above it.'],
  ex: '<code>fetchUser().catch(() =&gt; GUEST_USER).then(render)</code> shows a guest page instead of an error.',
  trade: ['Recovering too early can hide real errors; recover only where you have a sensible fallback.']
});
D('js-promises', 3, {
  pic: 'A meeting where the chairperson speaks last. Whatever was decided earlier, if the chair announces a different decision at the end, that is what goes in the minutes.',
  how: ['The try block\'s return value is computed and parked; then finally runs.', 'If finally completes normally, the parked value is returned. If finally returns or throws, that replaces it.', 'Objects are returned by reference, so mutating a returned object inside finally does change what the caller sees.'],
  ex: '<code>try { return obj; } finally { obj.x = 2; }</code> returns the same object with x = 2, unlike a primitive variable reassigned in finally.',
  trade: ['finally is ideal for cleanup; using it for control flow hides bugs.']
});
D('js-loop', 1, {
  pic: 'An airport check-in counter with a special assistance queue. After every passenger, the agent first serves everyone waiting in special assistance, then calls one person from the general line.',
  how: ['After the main script and after each macrotask, the engine drains the microtask queue completely, including microtasks added while draining.', 'Rendering in browsers happens between macrotasks, so an endless microtask chain freezes the page.', 'await is sugar: code after await is queued as a microtask when the awaited promise settles.'],
  ex: '<code>async function a() { console.log(1); await null; console.log(3); } a(); console.log(2);</code> prints 1, 2, 3.',
  trade: ['Microtasks give promise callbacks fast, predictable timing; abusing them can starve timers and I/O.']
});
D('js-async-patterns', 3, {
  pic: 'Three billing counters at a supermarket and one queue. The person at the front goes to whichever counter frees up first. No counter waits idle while customers wait, and never more than three are being billed.',
  how: ['Each worker loops: take the next index, await that job, repeat.', 'Taking an index is synchronous (no await between reading and incrementing nextIndex), so no two workers grab the same job.', 'If a job throws, that worker\'s loop rejects and Promise.all rejects; wrap jobs in try/catch if you want to continue.'],
  ex: 'Calling a partner API that allows 3 parallel requests: 100 jobs finish in about 100/3 job-durations instead of 100.',
  trade: ['Higher limits finish faster but risk overloading the downstream; pick the limit from the downstream\'s capacity.']
});
D('js-async-patterns', 4, {
  pic: 'Calling a friend who does not pick up: you wait a little, call again, wait longer, call again, and give up after a few tries. A timeout is deciding "if nobody picks up in 30 seconds, I hang up".',
  how: ['Exponential backoff: delay = base × 2^attempt; add random jitter so many clients do not retry together.', 'Race-based timeouts stop waiting but the work continues; pair them with AbortController to actually cancel fetches.', 'Classify errors: retry network errors and 5xx, not 4xx validation errors.'],
  ex: 'Delays of 500 ms, 1 s, 2 s, 4 s: total wait about 7.5 s before giving up, without hammering the service.',
  trade: ['More retries improve success on flaky networks but delay failure reporting and add load during outages.']
});
D('js-objects', 0, {
  pic: 'Copying a house address book. A shallow copy is a new cover with the same pages clipped inside: write in one and it shows in the other. A deep copy retypes every page.',
  how: ['Primitives (numbers, strings) are copied by value; objects and arrays by reference.', 'Spread and Object.assign copy only the first level of properties.', 'structuredClone walks the whole structure and handles cycles, Maps, Sets, Dates and typed arrays.'],
  ex: 'React state updates need new objects at every level you change: <code>{ ...user, address: { ...user.address, city: "Pune" } }</code>.',
  trade: ['Deep copies cost time and memory for big objects; copy only what you change.']
});
D('js-objects', 1, {
  pic: 'A lift door that keeps reopening as each new person walks in, and closes only after nobody has arrived for a few seconds.',
  how: ['Every call clears the pending timer and starts a new one.', 'Leading-edge variants fire immediately on the first call, then ignore until quiet.', 'Cancel pending calls on unmount in React to avoid updates after the component is gone.'],
  ex: 'Typing "laptop" quickly sends one search request for "laptop", not six for "l", "la", "lap"...',
  trade: ['Longer delays mean fewer calls but a laggier feel; 200 to 400 ms is common for search.']
});

/* ---------- Node.js ---------- */
D('node-runtime', 0, {
  pic: 'A restaurant with one head chef who never leaves the pass (your JavaScript), runners who wait at tables and the supplier\'s door (the operating system), and four kitchen porters for heavy chores like peeling sacks of onions (the libuv thread pool).',
  how: ['V8 compiles and runs JavaScript; it has no idea about files or sockets.', 'libuv registers sockets with the OS notification system (epoll on Linux) and is told when data is ready, so no thread waits per connection.', 'File system calls are blocking at the OS level on many platforms, so libuv runs them on pool threads and posts the result back.'],
  ex: 'Ten simultaneous <code>crypto.pbkdf2</code> calls with the default pool of 4 run in about three waves; raising UV_THREADPOOL_SIZE lets more run at once.',
  trade: ['One JavaScript thread means no locks and simple code, but CPU-heavy work must be moved elsewhere.']
});
D('node-runtime', 1, {
  pic: 'A school timetable that repeats every day: alarms that are due (timers), leftover messages from yesterday (pending), staff-only prep (idle), waiting at the gate for deliveries (poll), quick tasks promised for "right after the gate" (check), and closing doors (close). Between every single activity, the teacher clears urgent sticky notes (nextTick, then promises).',
  how: ['Poll calculates how long it may wait based on the nearest timer, so timers fire on time.', 'If setImmediate callbacks are queued, poll does not block; it moves on to check.', 'The loop exits when there is nothing left: no timers, no handles, no pending requests.'],
  ex: 'A server with no traffic sits in the poll phase almost all the time, waiting for the OS to report a new connection.',
  trade: ['Phases make ordering predictable; long callbacks in any phase delay all the others.']
});
D('node-runtime', 3, {
  pic: 'A toll booth worker who lifts the barrier for each car in a second. If he stops to repair one car\'s engine, the whole highway queues behind it.',
  how: ['Measure with <code>perf_hooks.monitorEventLoopDelay()</code>; healthy apps show single-digit millisecond delays.', 'Common hidden blockers: JSON.parse of multi-MB bodies, sync crypto, big sorts, regexes with nested quantifiers on user input.', 'Fixes: worker threads, streaming parsers, chunking work with setImmediate, or a separate service.'],
  ex: 'A report endpoint sorting 2 million rows in memory for 3 seconds makes every login on that instance wait 3 seconds.',
  trade: ['Moving work off-thread adds complexity and data copying; do it where profiling shows blocking.']
});
D('node-scaling', 1, {
  pic: 'A railway station with one ticket inspector at the entrance directing passengers to whichever of eight booking windows is next in turn. If a clerk faints, the inspector calls a replacement and the other windows keep working.',
  how: ['The primary process owns the listening socket and passes accepted connections to workers over IPC.', 'Workers are separate V8 instances: separate memory, separate garbage collection, crash isolation.', 'Sticky sessions are needed for in-memory session state or Socket.IO without a shared adapter.'],
  ex: '8-core machine, PM2 <code>-i max</code>: 8 processes, about 8× the CPU-bound throughput of one process, but 8× the DB connections too.',
  trade: ['More processes use more cores but multiply memory and connection counts.']
});
D('node-scaling', 2, {
  pic: 'A tailor at the front counter who hands heavy embroidery to an assistant in the back room, then keeps taking measurements. The assistant passes the finished piece back through a hatch (postMessage).',
  how: ['Each worker has its own V8 isolate and event loop; messages are copied (structured clone) unless you transfer or share buffers.', 'SharedArrayBuffer + Atomics allow true shared memory for advanced cases.', 'A worker pool (piscina) reuses workers to avoid start-up cost.'],
  ex: 'Generating PDFs: a pool of 4 workers handles CPU-heavy rendering while the main thread keeps answering health checks and other requests.',
  trade: ['Workers add memory per thread and message-copying overhead; tiny tasks may be slower than doing them inline.']
});
D('node-streams', 1, {
  pic: 'A water tanker filling a building\'s tank through a pipe. When the tank\'s float valve rises (buffer full), the inflow is paused; when people use water and the level drops, it opens again.',
  how: ['Writable streams have a buffer limit (highWaterMark); write() returns false when it is exceeded.', 'Readable streams in flowing mode push data; pipe and pipeline pause them automatically on backpressure.', 'pipeline also destroys all streams on error, avoiding leaked file descriptors.'],
  ex: 'Exporting a 5 GB CSV to S3: with pipeline, memory stays around a few MB; without backpressure, memory grows until the process crashes.',
  trade: ['Streams keep memory flat but make error handling and testing more involved than reading everything at once.']
});
D('node-cancel', 2, {
  pic: 'A football referee\'s whistle. The referee (controller) blows once, and every player listening (anything holding the signal) stops. Players wearing headphones (code that never checks the signal) keep running.',
  how: ['An AbortSignal is an EventTarget with an aborted flag, a reason, and an abort event.', 'APIs that support it (fetch, timers/promises, fs streams, many SDKs) reject with an AbortError (or a TimeoutError when the signal came from AbortSignal.timeout) and clean up their own resources.', 'Your own functions should accept a signal and call <code>signal.throwIfAborted()</code> between steps.'],
  ex: 'A search API that calls three upstreams: the user cancels, one abort stops all three in-flight fetches and frees their sockets.',
  trade: ['Cancellation saves resources but every layer must cooperate; partial work must leave data consistent.']
});

/* ---------- Databases ---------- */
D('db-sql', 1, {
  pic: 'A class photo list and a sports-team list. INNER JOIN: only students who appear in both lists. LEFT JOIN: every student in the class, with their team written next to them, or a blank if they are in no team.',
  how: ['The database matches rows using the ON condition, usually a foreign key equals a primary key.', 'One-to-many joins repeat the "one" side for every match (one customer appears once per order).', 'Conditions on the right table belong in ON for LEFT JOIN, or rows with no match get filtered away.'],
  ex: 'Customers with no orders: LEFT JOIN orders and keep <code>WHERE orders.id IS NULL</code>, the classic "find the missing" query.',
  trade: ['Joins keep data normalised; very wide joins on huge tables may need indexes on the join keys or denormalised read tables.']
});
D('db-tx', 0, {
  pic: 'A railway ticket with a reserved seat: the payment and the seat assignment happen together. If payment fails, the seat is released; if the seat is gone, you are not charged. You never end up with one without the other.',
  how: ['Until COMMIT, other sessions do not see your changes (in Postgres).', 'The database logs changes so ROLLBACK can undo them and a crash before COMMIT discards them.', 'Long transactions hold locks and block cleanup, so keep them short and never wait on users or networks inside them.'],
  ex: 'Creating an order: insert order, insert order items, decrement stock, all in one transaction; a failure on the third step undoes the first two.',
  trade: ['Bigger transactions are simpler to reason about but hold locks longer and increase contention.']
});
D('db-tx', 3, {
  pic: 'Reading a shared Google Sheet while others edit it. Read Committed: every time you look, you see the latest saved version. Repeatable Read: you work from a downloaded copy made when you started. Serializable: the system checks that the final result is as if everyone took turns, and if not, asks someone to redo their work.',
  how: ['Postgres uses snapshots (MVCC): Read Committed takes a new snapshot per statement, Repeatable Read one per transaction.', 'Serializable tracks read and write dependencies and aborts a transaction that would create an impossible ordering.', 'Applications must catch serialization failures (40001) and retry the whole transaction.'],
  ex: 'Two doctors each check "at least one other doctor is on call" and both go off call: Read Committed and Repeatable Read both allow it (write skew); only Serializable aborts one.',
  trade: ['Higher isolation prevents more anomalies but causes more aborts and retries under contention.']
});
D('db-locks', 1, {
  pic: 'Instead of looking at the cookie jar and then reaching in, you ask the jar itself: "give me one if you have any". The jar answers and hands it over in one motion, so two hands can never both grab the last cookie.',
  how: ['The UPDATE takes a row lock on the matching row; a concurrent UPDATE on the same row waits.', 'When the first commits, the waiting UPDATE re-checks the WHERE condition against the new value (under Read Committed).', 'So the second request sees stock = 0 and updates nothing.'],
  ex: 'Flash sale, 1 item, 1,000 buyers: exactly one UPDATE affects a row; 999 get rowCount 0 and see "sold out".',
  trade: ['Simple and fast; only works when the rule fits into one statement\'s WHERE clause.']
});
D('db-locks', 2, {
  pic: 'A single bathroom key on a hook. Take the key, use the bathroom, return the key. Others queue for the key; nobody walks in on you.',
  how: ['Row locks live until the transaction ends; holding them across slow calls blocks everyone else.', 'lock_timeout or NOWAIT stops a request from waiting forever.', 'Locks are only taken on rows that match, so lock the "parent" row (the payment) to serialise work on its children (refunds).'],
  ex: 'Refund requests for payment 55 lock the payment row; requests for payment 56 proceed in parallel, unaffected.',
  trade: ['Pessimistic locking is easy to reason about but reduces throughput on hot rows.']
});
D('db-index', 0, {
  pic: 'A railway timetable book with an index of station names at the back. Without it, you flip through every page to find trains from Pune; with it, you jump to page 214.',
  how: ['B-tree indexes keep keys sorted in pages; a lookup touches a few pages (logarithmic).', 'The planner decides whether to use an index based on statistics; for queries returning a large share of rows, a full scan can be faster.', 'Every INSERT and UPDATE must also update every index on the table.'],
  ex: 'A table with 10 indexes makes each insert do 11 writes; dropping unused indexes speeds up writes noticeably.',
  trade: ['Indexes make reads faster and writes slower; find unused ones with pg_stat_user_indexes.']
});
D('db-pool', 0, {
  pic: 'An auto-rickshaw stand outside a station. Rickshaws wait in a line; each passenger takes the next one and it returns after the trip. Building a new rickshaw for every passenger would be absurdly slow.',
  how: ['A Postgres connection is a backend process with its own memory; creating one involves TCP, TLS and authentication.', 'The pool keeps idle connections open, hands them out, and queues requests when all are busy.', 'Connection timeout in the pool decides how long a request waits in that queue before failing.'],
  ex: 'Connecting fresh can take tens of milliseconds; borrowing from a pool takes microseconds.',
  trade: ['Pools save latency but cap concurrency; that cap protects the database.']
});
D('db-pool', 4, {
  pic: 'A clinic where the doctor is relaxed, yet patients wait for hours. The doctor is not the bottleneck; the single receptionist registering patients is.',
  how: ['Use metrics: pool total, idle, waiting counts; DB active connections; lock waits; p99 of each downstream call.', 'A trace shows time split into "waiting for connection", "query", "HTTP to provider".', 'Common causes: a leak, a slow query holding connections, a lock held by a long transaction, a slow external API without timeout.'],
  ex: 'Latency doubles at noon, CPU 15%. pool.waitingCount is 40. pg_stat_activity shows 10 connections all waiting on a lock held by a stuck migration. Kill it and latency drops.',
  trade: ['Adding instances or pool size hides the symptom and often makes the database worse.']
});

/* ---------- Backend ---------- */
D('be-http', 0, {
  pic: 'Posting a parcel: look up the PIN code (DNS), hand it at the counter and get a receipt (TCP handshake), seal it in a tamper-proof bag (TLS), the sorting centre picks a delivery van (load balancer), and the recipient signs (response).',
  how: ['DNS answers are cached by browsers, OS and resolvers for their TTL.', 'TLS 1.3 adds about one round trip on a new connection; reusing connections avoids it.', 'Load balancers can terminate TLS and forward plain HTTP inside a private network.'],
  ex: 'From Bengaluru to a server in Mumbai, a round trip might be around 20 to 30 ms; a cold connection can need three round trips before the first byte of the request.',
  trade: ['Every layer adds features (security, routing) and a bit of latency.']
});
D('be-redis', 1, {
  pic: 'A chai stall owner keeps a pot of the most popular tea ready. Most customers get it instantly; only for an unusual order does he boil fresh.',
  how: ['Hit: one network round trip to Redis, typically well under a millisecond inside a data centre.', 'Miss: Redis round trip + database query + Redis write.', 'TTL guarantees staleness is bounded even if invalidation is missed.'],
  ex: 'With a 95% hit rate on a 20 ms query, average latency drops to about 0.95 × 0.5 ms + 0.05 × 21 ms ≈ 1.5 ms.',
  trade: ['Caching shines for read-heavy, rarely changing data and adds risk of stale reads.']
});
D('be-redis', 2, {
  pic: 'The shop updates its price list, then tears down the old price sticker on the shelf. The next customer who asks gets the new price from the list.',
  how: ['Why delete instead of update: two writers save v1 then v2 to the DB, but their cache writes land as v2 then v1, so "update the cache" leaves the old v1 there until the TTL. A delete has no order to get wrong.', 'A small race remains even with delete: a reader misses, reads the old value from the DB, a writer updates the DB and deletes the key, then the reader puts the old value into the cache. Short TTLs bound it; for strict needs use versioned keys or a second delete shortly after the write.', 'For strict needs, versioned keys (<code>product:42:v7</code>) make old values unreachable.'],
  ex: 'Price change at 10:00:00, cache deleted at 10:00:00.010, next read at 10:00:01 loads fresh data from the database.',
  trade: ['Delete-on-write is simple and safe; it causes one extra miss after each change.']
});
D('be-queues', 0, {
  pic: 'Mumbai\'s dabbawalas: lunchboxes are collected from homes, sorted at stations, and delivered by different people at their own pace. The family does not travel to the office; the system carries the work.',
  how: ['Producer writes the job; the queue stores it durably; consumers pull at their own speed.', 'Spikes become longer queues instead of overloaded servers.', 'Queue depth and age of the oldest message are the key health metrics.'],
  ex: 'Payday at 6 pm: 100,000 payout jobs arrive in a minute; 20 workers drain them over 10 minutes while the API stays fast.',
  trade: ['Queues add latency and eventual consistency; users need a status to look at.']
});
D('be-queues', 4, {
  pic: 'A train with numbered coaches (partitions). Passengers with the same family name always board the same coach (key), so they stay together and in order. Each ticket checker (consumer) handles certain coaches.',
  how: ['Each partition is an ordered log stored on several brokers for safety.', 'Consumer groups track their own offsets, so many applications can read the same topic independently.', 'Adding partitions later changes which partition a key maps to, so plan partition counts up front.'],
  ex: 'Telemetry topic with 48 partitions keyed by vehicle id: up to 48 consumers in a group read in parallel, each vehicle\'s readings in order.',
  trade: ['Kafka handles huge volume and replay; it is more to operate than a managed queue.']
});
D('be-idem', 2, {
  pic: 'A temple token machine: two people press for token 57 at the same instant, but the machine can only print 57 once. The second person is shown the already-printed token.',
  how: ['The database enforces uniqueness with an index; concurrent inserts with the same key serialise on it, one succeeds and one gets a unique-violation error.', 'The losing request reads the winner\'s row; if it is still IN_PROGRESS, respond 409 or wait briefly and re-read.', 'A lease (locked_until) lets you recover requests whose process crashed mid-way.'],
  ex: 'Client retries after 2 seconds while the first request is still talking to the bank: it gets 409 "in progress"; a retry 5 seconds later gets the final stored response.',
  trade: ['Storing responses costs space; keys can be pruned after the retry window.']
});
D('be-idem', 3, {
  pic: 'A bank that calls to confirm a deposit, sometimes twice. Your accountant writes the bank\'s reference number in a register; if the same reference is already there, she says "noted, thanks" and does nothing more.',
  how: ['The unique (provider, event_id) row and the business change commit together, so a crash cannot leave one without the other.', 'Conditional updates (status = PENDING) also protect against two different events for the same payment.', 'Respond 200 for duplicates so the provider stops retrying.'],
  ex: 'Event evt_9 arrives at 10:00:00 and 10:00:03 on two servers. The first commits; the second\'s insert does nothing; both return 200; points are awarded once.',
  trade: ['Storing every raw event costs space but gives an audit trail and replay ability.']
});
D('be-outbox', 1, {
  pic: 'A shop writes "deliver to Mrs. Rao tomorrow" in the same order book as the sale. The delivery boy reads the book each morning. If he is sick one day, the note is still there the next.',
  how: ['Relay loop: SELECT pending rows FOR UPDATE SKIP LOCKED LIMIT 100, process, mark done, commit.', 'Retries use attempts and a next-attempt time; rows past max attempts are marked FAILED and alerted.', 'Change data capture (reading the database log) is an alternative relay with lower latency.'],
  ex: 'Payment marked succeeded and outbox row inserted at 14:05:00; relay picks it up at 14:05:01; loyalty points appear a second later.',
  trade: ['Polling adds a little latency and database load; it removes a whole class of lost-event bugs.']
});
D('be-failures', 0, {
  pic: 'Sending money via a bank counter and the power goes out as the clerk presses "submit". You do not hand over the money again immediately; you ask the bank to check whether the first transfer went through.',
  how: ['Timeouts, connection resets after the request was sent, and 502/504 responses are all ambiguous.', 'Resolve ambiguity with a status lookup by your own reference, or by waiting for a webhook.', 'If the provider supports idempotency keys, a retry with the same key is safe because it returns the original result.'],
  ex: 'Payout call times out at 10 s. Status lookup at 30 s shows SUCCESS: mark paid, no retry. Lookup shows NOT_FOUND: retry with the same key.',
  trade: ['Verification adds delay to resolving failures, but it is the price of never paying twice.']
});
D('be-ratelimit', 1, {
  pic: 'Token bucket: a gumball machine refilled with one gumball per second, holding at most 10; a kid can grab several at once if they are there. Sliding window: a guard counting how many people entered in the last 60 seconds, constantly.',
  how: ['Token bucket stores two numbers per key: tokens and last refill time; refill on each request by elapsed time × rate.', 'Sliding window log stores timestamps in a sorted set; remove old ones, count, add new.', 'Sliding window counter estimates: current window count + previous window count × fraction of overlap.'],
  ex: 'Limit 10/minute, bucket size 10: a user can send 10 at once, then 1 every 6 seconds. Fixed window would allow 10 at 12:00:59 and 10 more at 12:01:00.',
  trade: ['Exact sliding logs cost memory per request; counters and buckets are cheap approximations.']
});
D('be-realtime', 1, {
  pic: 'Polling is texting a friend "reached yet?" every two minutes. SSE is calling once and keeping the phone at your ear while they tell you each landmark as they pass it.',
  how: ['SSE response headers say <code>Content-Type: text/event-stream</code>; the server writes <code>data: ...</code> blocks separated by blank lines and never ends the response.', 'With HTTP/2, many SSE streams share one connection, removing the old per-domain connection limit.', 'Polling cost grows with users × frequency even when nothing changes.'],
  ex: '10,000 users polling every 5 seconds = 2,000 requests a second, mostly answered "no change". With SSE: 10,000 open streams and a few messages when refunds actually change.',
  trade: ['SSE needs long-lived connections and proxy configuration; polling is stateless and trivially scalable.']
});

/* ---------- System design ---------- */
D('sd-scaling', 0, {
  pic: 'A restaurant getting busy. Vertical: buy a bigger stove and hire a faster chef; easy, but there is a biggest stove and one chef falling ill closes the kitchen. Horizontal: open more identical kitchens and a host who seats customers at whichever is free.',
  how: ['Vertical scaling is limited by the largest machine and usually needs a restart.', 'Horizontal scaling requires that any server can handle any request: sessions in a shared store, files in object storage, no local caches that must be consistent.', 'Databases scale reads horizontally with replicas early, writes horizontally only with partitioning.'],
  ex: 'API: 2 to 20 stateless pods behind a load balancer with autoscaling on CPU. Database: one larger instance plus two read replicas.',
  trade: ['Horizontal scale needs more design discipline; vertical scale hits a ceiling and keeps a single point of failure.']
});
D('sd-scaling', 1, {
  pic: 'A toll plaza manager directing cars to lanes. Round robin: lane 1, 2, 3, repeat. Weighted: the wide lane gets two cars for every one in a narrow lane. Least connections: send the next car to the shortest queue. A closed lane gets a red light (health check).',
  how: ['Health checks remove unhealthy servers; connection draining lets in-flight requests finish before removal.', 'Least connections handles uneven request durations better than round robin.', 'DNS-based and anycast load balancing spread traffic across regions; L4/L7 balancers spread it inside a region.'],
  ex: 'Canary release: new version on 1 of 10 servers with weight 1 versus 9 on the old; watch error rates, then shift weights gradually.',
  trade: ['Smarter algorithms need more state and coordination; round robin is simplest and often enough.']
});
D('sd-payments', 1, {
  pic: 'A courier who promises to phone you when your parcel is delivered. Sometimes he phones twice, sometimes late, and once in a while forgets. So you also check the tracking page if you have not heard by evening.',
  how: ['HMAC signature: provider computes a hash of the raw body with a shared secret; you recompute and compare in constant time.', 'Timestamp in the signed payload limits replay of old captured requests.', 'Fast 200 then async processing prevents the provider timing out and retrying.'],
  ex: 'Webhook processing takes 8 s due to a slow downstream; the provider times out at 5 s and retries, doubling load. Moving work async fixes both.',
  trade: ['Async processing means a short delay before state updates, in exchange for reliability.']
});
D('sd-ledger', 0, {
  pic: 'A passbook where every line shows money leaving one place and arriving in another, and the columns always balance. You never erase a line; mistakes are corrected with a new opposite line.',
  how: ['Posting function validates that debits equal credits per currency before inserting entries in one transaction.', 'Balances are cached per account with a version, updated in the same transaction as the entries.', 'Reconciliation recomputes balances from entries and compares with the cache.'],
  ex: 'Sale: Gateway receivable +10000, Seller payable +9000, Commission revenue +1000 (amounts in fils, one transaction, sums balance).',
  trade: ['More rows and stricter discipline than a balance column, but full traceability.']
});
D('sd-telemetry', 4, {
  pic: 'A national postal network: letters (readings) are collected by local post boxes (ingestion), sorted by PIN code into bags (Kafka partitions by vehicle), processed at sorting centres (consumers), filed in archives (time-series history), with a quick-reference card per address showing the latest letter (latest-state table).',
  how: ['MQTT keeps a lightweight connection over flaky mobile networks and supports at-least-once delivery from devices.', 'Batch inserts of hundreds of rows per statement cut database overhead dramatically.', 'Retention: raw data for weeks or months, hourly rollups for years, via scheduled jobs or continuous aggregates.'],
  ex: '670 readings/s grouped into batches of 500 every ~0.75 s per consumer: a handful of inserts per second instead of hundreds.',
  trade: ['A streaming layer adds operational cost but decouples devices from database hiccups.']
});

/* ---------- Frontend ---------- */
D('fe-rendering', 0, {
  pic: 'A furniture shop. CSR: flat-pack, you assemble it at home. SSR: they assemble it fresh in the shop for each customer. SSG: assembled pieces already on display, take one. ISR: displayed pieces that staff quietly rebuild every few hours with the latest design.',
  how: ['CSR: HTML shell + JS bundle; data fetched in the browser after load.', 'SSR: server runs components, fetches data and sends HTML; then hydration attaches interactivity.', 'SSG/ISR: HTML generated ahead of time and served from a CDN; ISR regenerates after a revalidation period or on demand.'],
  ex: 'An e-commerce site: home and category pages ISR every 5 minutes, product search SSR, cart and account CSR.',
  trade: ['More server rendering improves first paint and SEO but costs server time per request.']
});
D('fe-react-core', 1, {
  pic: 'A painter repainting a big wall in small squares. Between squares, she looks around: if a customer needs urgent help, she helps, then returns. If the customer changes the colour, she throws away the half-done squares and starts with the new colour.',
  how: ['Each fiber is a node for one component with links to child, sibling and parent, so React can pause and resume walking the tree.', 'Updates are assigned priority lanes; urgent ones interrupt transition work.', 'Commit applies all DOM changes at once so the user never sees a half-updated screen.'],
  ex: 'Typing in a filter box over a 5,000-row table: keystrokes are urgent, re-filtering is a transition; typing stays smooth.',
  trade: ['Interruptible rendering means render functions may run more than once, so they must be pure.']
});
D('fe-hooks', 1, {
  pic: 'A night watchman with a checklist. No checklist: he patrols after every event. Empty checklist: he patrols once on his first night. A checklist with "gate, back door": he patrols again only if one of those changed.',
  how: ['After each render, React compares each dependency with the previous value using Object.is.', 'If any changed (or on first render), it runs the previous cleanup, then the effect.', 'Strict Mode in development mounts, unmounts and remounts once to reveal missing cleanup.'],
  ex: 'Deps <code>[filters]</code> where filters is <code>{ status: "open" }</code> created during render: a new object every render, so the fetch runs every render. Use primitive deps like <code>[filters.status]</code>.',
  trade: ['Fewer dependencies mean fewer runs but risk stale values; the lint rule keeps them honest.']
});
D('fe-state', 1, {
  pic: 'A building intercom that rings every flat whenever anyone presses any button. Splitting into separate intercoms per floor means only the right floor hears it.',
  how: ['Every useContext consumer subscribes to the whole context value.', 'A new object value (same contents) still counts as a change because comparison is by reference.', 'useMemo on the provider value and splitting contexts by update frequency reduce wasted renders.'],
  ex: 'Theme and cart in one context: adding to cart re-renders every themed component. Separate contexts: only cart consumers re-render.',
  trade: ['More contexts mean more providers; a selector-based store can be simpler for busy state.']
});
