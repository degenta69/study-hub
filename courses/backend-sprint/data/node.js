/* Node.js track */

L('node-runtime', {
  track: 'node',
  title: 'How Node.js runs your code: V8, libuv and the six phases',
  why: '"Is Node single-threaded?", "what does libuv do?" and "explain all six phases" are standard questions.',
  topics: [
    {
      t: 'Is Node single-threaded?',
      k: 'One chef cooks every dish (your JavaScript). Kitchen helpers in the back (libuv and the operating system) fetch ingredients and wash pots, then ring a bell when something is ready.',
      simple: [
        'Node has two main parts. <b>V8</b> runs your JavaScript. <b>libuv</b> is a C library that handles waiting: timers, network, files.',
        'Your JavaScript runs on <b>one main thread</b>. Only one line of your code runs at any moment.',
        'Network calls do not use extra threads. The operating system can watch thousands of sockets at once and tells Node when data arrives.',
        'Some work cannot be done that way, like reading files, some crypto (pbkdf2, scrypt), compression and DNS lookups. For those, libuv has a small <b>thread pool</b>, 4 threads by default (change with <code>UV_THREADPOOL_SIZE</code>).',
        'So the honest answer: "your JavaScript is single-threaded, but Node itself uses extra threads in the background".'
      ],
      say: 'My JavaScript runs on a single main thread. libuv handles the waiting: network I/O goes through the operating system without extra threads, and a small thread pool, four by default, handles file system, some crypto, zlib and DNS lookups. Worker threads exist if I need parallel JavaScript.',
      trap: 'Saying every async call uses the thread pool, or that Node creates a thread per request.'
    },
    {
      t: 'The six phases of the event loop',
      k: 'A school day timetable that repeats: timers period, leftover homework period, staff-only period, waiting-for-mail period, quick-tasks period, packing-up period.',
      simple: [
        'Each turn of Node\'s event loop goes through phases in this order. Each phase has its own queue of callbacks.',
        '<b>1. Timers</b>: runs <code>setTimeout</code> and <code>setInterval</code> callbacks whose time is up.',
        '<b>2. Pending callbacks</b>: some system-level I/O callbacks that were deferred from the last turn (for example certain TCP errors).',
        '<b>3. Idle, prepare</b>: used internally by Node. You never write code for it.',
        '<b>4. Poll</b>: the most important one. It collects new I/O events (data arrived, file read done) and runs their callbacks. If nothing else is scheduled, Node waits here for new I/O.',
        '<b>5. Check</b>: runs <code>setImmediate</code> callbacks, right after poll.',
        '<b>6. Close callbacks</b>: runs things like <code>socket.on("close")</code>.',
        'Between every single callback, Node empties the <code>process.nextTick</code> queue and then the Promise microtask queue.'
      ],
      say: 'Six phases: timers, pending callbacks, idle/prepare, poll, check and close. Poll is where I/O callbacks run and where Node waits when idle; check runs setImmediate. Between every callback, Node drains nextTick and then Promise microtasks.',
      trap: 'Not knowing what poll and check are.'
    },
    {
      t: 'setTimeout vs setImmediate vs nextTick',
      k: 'nextTick is "do it before you even take a breath". A Promise is "do it right after this". setImmediate is "do it right after checking the mail". setTimeout 0 is "do it at the next timers period".',
      simple: [
        '<code>process.nextTick</code>: runs as soon as the current synchronous code finishes, before Promise callbacks queued by that same code (in a CommonJS file). A nextTick scheduled from inside a Promise callback waits until all Promise callbacks are done.',
        '<code>Promise.then</code>: runs right after nextTick callbacks.',
        '<code>setImmediate</code>: runs in the <b>check</b> phase, just after poll.',
        '<code>setTimeout(fn, 0)</code>: runs in the <b>timers</b> phase of a later turn (0 is really at least 1 ms).',
        'From the main script, the order of setTimeout 0 and setImmediate is <b>not guaranteed</b>. Inside an I/O callback, setImmediate always runs first, because check comes right after poll.'
      ],
      code: `const fs = require('fs');
fs.readFile(__filename, () => {
  setTimeout(() => console.log('timeout'), 0);
  setImmediate(() => console.log('immediate'));
});
// Always: immediate, then timeout (we are inside the poll phase)`,
      say: 'nextTick first, then promises, then setImmediate in the check phase, then timers on the next turn. From the main module the timeout/immediate order is not deterministic; inside an I/O callback setImmediate always wins.',
      trap: 'Claiming setTimeout 0 always runs before setImmediate.'
    },
    {
      t: 'Why Node is good at I/O (and bad at heavy CPU)',
      k: 'A waiter who takes orders from 50 tables because he never stands in the kitchen waiting for food. But if he sits down to carve a statue, every table waits.',
      simple: [
        'Most backend work is waiting: for the database, for another API, for disk. Node does not block while waiting, so one process can handle thousands of open requests.',
        'But while your JavaScript is busy calculating (a big loop, parsing a huge JSON, image work), nothing else can run. Every other request waits. This is called <b>blocking the event loop</b>.',
        'That is why one bad API that does heavy calculation can freeze the whole server.'
      ],
      code: `app.get('/bad-api', (req, res) => {
  const start = Date.now();
  while (Date.now() - start < 10000) {} // busy for 10 seconds
  res.send('Completed');
});
// While this runs, every other route on this process is frozen.`,
      say: 'Node is great for I/O-heavy APIs because waiting is cheap. CPU-heavy synchronous code blocks the single thread, so every other request waits; I move that work to worker threads or a separate service.',
      trap: 'Thinking async/await makes CPU work non-blocking.'
    }
  ],
  qs: [
    ['Is Node.js single-threaded or multi-threaded?', 'Your JavaScript runs on one main thread. Node itself uses the OS for network I/O and a libuv thread pool (4 by default) for files, some crypto, zlib and DNS. worker_threads let you run extra JavaScript threads.'],
    ['What does libuv do?', 'It implements the event loop and asynchronous I/O across operating systems, and owns the thread pool. V8 runs the JavaScript; libuv does the waiting and calls your callbacks back.'],
    ['How many phases does the event loop have? Explain them.', 'Six: timers (setTimeout/setInterval), pending callbacks (deferred system I/O callbacks), idle/prepare (internal), poll (new I/O events and their callbacks; waits here when idle), check (setImmediate), close callbacks (close events).'],
    ['What is the poll phase?', 'Where Node collects finished I/O events and runs their callbacks. If no timers or immediates are due, the loop waits in poll for new I/O.'],
    ['What is the check phase?', 'The phase right after poll that runs setImmediate callbacks.'],
    ['setTimeout vs setImmediate?', 'setTimeout runs in the timers phase after the delay; setImmediate runs in the check phase after poll. From the main script their order varies; inside an I/O callback setImmediate always runs first.'],
    ['How does Node handle async work without blocking the main thread?', 'It hands the waiting to the OS or the libuv thread pool and keeps running other code. When the work finishes, the callback is queued and the event loop runs it when the stack is free.'],
    ['Why can one bad API freeze the whole Node app?', 'If that API does long synchronous CPU work, the single main thread is busy and cannot run any other callback, so all other requests wait until it finishes.']
  ],
  res: [
    ['Node.js: The event loop, timers and nextTick', 'https://nodejs.org/en/learn/asynchronous-work/event-loop-timers-and-nexttick'],
    ['Node.js: Don\'t block the event loop', 'https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop']
  ]
});

L('node-scaling', {
  track: 'node',
  title: 'Using all CPU cores: worker threads, cluster and PM2',
  why: 'Cluster vs worker threads, PM2, "how many instances can I create?" and "what if a worker crashes?" all came up in real rounds.',
  topics: [
    {
      t: 'Processes vs threads, in plain words',
      k: 'A process is a whole separate house with its own kitchen. A thread is another person working inside the same house, sharing the kitchen.',
      simple: [
        'A <b>process</b> is a running program with its own memory. Two processes cannot read each other\'s variables. If one crashes, the others keep going.',
        'A <b>thread</b> lives inside a process. Threads in the same process can share memory, which is faster but riskier.',
        'One Node process uses about one CPU core for your JavaScript. A machine with 8 cores is mostly idle if you run just one process.'
      ],
      say: 'Processes have separate memory and fail independently; threads share a process and can share memory. One Node process uses roughly one core for JavaScript, so to use more cores I run more processes or move CPU work to threads.',
      trap: 'Using "process" and "thread" as if they mean the same thing.'
    },
    {
      t: 'Cluster and PM2: more processes',
      k: 'Opening more identical shop counters, each with its own cashier, and a door manager who sends each new customer to the next counter.',
      simple: [
        'The built-in <code>cluster</code> module starts one <b>primary</b> process, which forks <b>worker</b> processes (usually one per CPU core).',
        'All workers share the same port. On Linux and macOS, the primary accepts new connections and hands them to workers in <b>round-robin</b> order (one, two, three, back to one).',
        'Each worker is a full Node process with its own memory and event loop. They share nothing in memory, so sessions, caches and counters must live in Redis or a database.',
        'If a worker crashes, the others keep serving. The primary gets an <code>exit</code> event and should fork a replacement. Node does not do that for you.',
        '<b>PM2</b> is a process manager that does all of this for you: <code>pm2 start app.js -i max</code> runs one process per core, restarts crashed ones, keeps logs, and can reload with zero downtime.'
      ],
      code: `import cluster from 'node:cluster';
import http from 'node:http';
import { availableParallelism } from 'node:os';

if (cluster.isPrimary) {
  const cpuCount = availableParallelism();
  for (let i = 0; i < cpuCount; i++) {
    cluster.fork();
  }
  cluster.on('exit', (worker) => {
    console.log('worker ' + worker.process.pid + ' died, starting a new one');
    cluster.fork();
  });
} else {
  http.createServer((req, res) => res.end('hello from ' + process.pid)).listen(3000);
}`,
      say: 'Cluster forks worker processes that share one port; the primary distributes connections round-robin on non-Windows systems. Each worker has its own memory, so shared state goes to Redis or the DB. PM2 cluster mode does the same plus auto-restart, logs and zero-downtime reloads.',
      deeper: [
        'Is there a limit to instances? No hard limit, but more processes than CPU cores just compete for CPU, and each one uses memory and database connections. One per core is the usual starting point.',
        'In Docker or Kubernetes, teams often run one Node process per container and scale containers instead of using cluster inside the container.'
      ],
      trap: 'Saying workers share memory or an in-memory cache.'
    },
    {
      t: 'Worker threads: more JavaScript threads in one process',
      k: 'Hiring a helper inside your shop to do the heavy lifting in the back room, so the cashier keeps serving customers.',
      simple: [
        '<code>worker_threads</code> runs a JavaScript file on a separate thread inside the same process.',
        'The main thread and the worker talk by sending messages (<code>postMessage</code>). They can also share raw memory with <code>SharedArrayBuffer</code>.',
        'Use them for <b>CPU-heavy</b> work: image resizing, PDF generation, big calculations, parsing a huge CSV.',
        'Do <b>not</b> use them for database or HTTP calls; those are already non-blocking.',
        'Creating a worker is not free, so for many small tasks use a pool of workers (for example the <code>piscina</code> library).'
      ],
      code: `// main.js
import { Worker } from 'node:worker_threads';

function runHeavyTask(input) {
  return new Promise((resolve, reject) => {
    const worker = new Worker('./heavy-worker.js', { workerData: input });
    worker.on('message', resolve);
    worker.on('error', reject);
  });
}

// heavy-worker.js
import { parentPort, workerData } from 'node:worker_threads';
let total = 0;
for (let i = 0; i < workerData.limit; i++) {
  total = total + i;
}
parentPort.postMessage(total);`,
      say: 'Worker threads are for CPU-heavy JavaScript inside one process, communicating by messages. Cluster or PM2 is for spreading request handling across cores with isolated processes. Different problems.',
      trap: 'Answering "use worker threads" for an I/O-bound slowdown.'
    },
    {
      t: 'When to use a separate background job service instead',
      k: 'If the heavy lifting is huge or takes hours, you do not hire a helper inside the shop. You send it to a factory.',
      simple: [
        'Worker threads still live inside your API process. If the job is long, uses lots of memory, must survive restarts, or needs retries, put it in a <b>queue</b> and process it in a <b>separate worker service</b>.',
        'The API saves the job, puts it on a queue (BullMQ on Redis, or SQS), and returns "accepted" with a job id.',
        'Workers can be scaled, restarted and deployed separately from the API.'
      ],
      say: 'Worker threads for short CPU bursts inside a request. A separate job service with a queue for long, heavy or retryable work that must survive restarts and scale independently.',
      trap: 'Running a 20-minute export inside the API request.'
    }
  ],
  qs: [
    ['Worker threads vs cluster?', 'Cluster runs several processes with separate memory to handle more requests across cores. Worker threads run extra JavaScript threads inside one process to do CPU-heavy work without blocking the main thread.'],
    ['How does cluster distribute incoming requests?', 'By default on Linux and macOS the primary accepts connections and hands them to workers round-robin. On Windows the OS distributes them.'],
    ['What happens if one worker process crashes?', 'Only that worker dies; the others keep serving. The primary receives an exit event and should fork a new worker. PM2 restarts it automatically.'],
    ['Can we create unlimited Node instances?', 'No practical benefit beyond the CPU core count for CPU work, and every instance costs memory and DB connections. Start with one per core and load test.'],
    ['What is PM2 for?', 'A process manager: runs your app in cluster mode, restarts it on crash, manages logs, monitors memory and supports zero-downtime reloads.'],
    ['When would you use PM2 cluster mode instead of writing cluster code?', 'Almost always on a VM: it gives restarts, logs and reloads without custom code. In containers you might skip both and scale containers instead.'],
    ['How would you process a large Excel or CSV file without blocking?', 'Stream it row by row instead of loading it all, process in batches, and move CPU-heavy parsing to a worker thread or a background job if it is big.']
  ],
  res: [
    ['Node.js API: Cluster', 'https://nodejs.org/api/cluster.html'],
    ['Node.js API: Worker threads', 'https://nodejs.org/api/worker_threads.html']
  ]
});

L('node-streams', {
  track: 'node',
  title: 'Streams, backpressure and big files',
  why: 'Large CSV/Excel uploads and exports are a classic follow-up to "how do you avoid blocking?"',
  topics: [
    {
      t: 'What a stream is',
      k: 'Drinking water through a straw instead of trying to swallow the whole bottle at once.',
      simple: [
        'Reading a 2 GB file with <code>readFile</code> loads all 2 GB into memory. The server may crash.',
        'A <b>stream</b> gives you the data in small pieces (chunks) as they arrive.',
        'Four kinds: <b>Readable</b> (you read from it, like a file), <b>Writable</b> (you write to it, like an HTTP response), <b>Duplex</b> (both, like a socket) and <b>Transform</b> (changes data on the way, like gzip).'
      ],
      say: 'Streams process data in chunks so memory stays flat no matter how big the file is.',
      trap: 'Reading the whole file into memory "because it is async".'
    },
    {
      t: 'Backpressure',
      k: 'Pouring juice from a big jug into a small glass. If you pour faster than the glass drains, it overflows. Backpressure is the glass saying "wait".',
      simple: [
        'Sometimes the reader is faster than the writer, for example reading a file fast but uploading slowly.',
        'If you ignore that, chunks pile up in memory.',
        'A writable stream tells you: when <code>write()</code> returns <code>false</code>, stop and wait for the <code>drain</code> event.',
        'Easiest fix: use <code>stream.pipeline()</code>, which handles backpressure and closes everything if an error happens.'
      ],
      code: `import { pipeline } from 'node:stream/promises';
import fs from 'node:fs';
import zlib from 'node:zlib';

await pipeline(
  fs.createReadStream('big.csv'),
  zlib.createGzip(),
  fs.createWriteStream('big.csv.gz')
);`,
      say: 'Backpressure means the producer pauses when the consumer is slow. pipeline handles it and cleans up on errors.',
      trap: 'Using .pipe() without error handling, which can leak file handles.'
    },
    {
      t: 'Processing a huge CSV upload',
      k: 'Sorting a mountain of letters: take a small handful, sort it, put it away, take the next handful.',
      simple: [
        'Stream the upload (or upload straight to S3 with a pre-signed URL and process from there).',
        'Parse rows with a streaming parser (for example <code>csv-parse</code>).',
        'Collect rows into batches of a few hundred and insert each batch in one query.',
        'For very large files, do it in a background job and show progress; for heavy per-row calculation, use a worker thread.'
      ],
      say: 'I stream the file, parse row by row, insert in batches, and run it as a background job for big files, so memory stays flat and the API stays responsive.',
      trap: 'Inserting rows one by one with a query each.'
    }
  ],
  qs: [
    ['What is a stream in Node?', 'A way to read or write data in chunks over time instead of all at once, keeping memory usage small.'],
    ['What is backpressure?', 'When the consumer is slower than the producer. The writable signals it by write() returning false; the producer should pause until drain. pipeline handles this automatically.'],
    ['How would you handle a 1 GB CSV upload?', 'Stream it (or upload to S3 directly), parse row by row, insert in batches, and process in a background job with progress tracking.']
  ],
  res: [['Node.js: Backpressuring in streams', 'https://nodejs.org/en/learn/modules/backpressuring-in-streams']]
});

L('node-cancel', {
  track: 'node',
  title: 'Client disconnects, AbortController and cancellation',
  why: 'A whole real round was about this: what happens when the user leaves, how to detect it, and what can and cannot be cancelled.',
  topics: [
    {
      t: 'What happens when the client disconnects',
      k: 'A customer orders food and walks out. The kitchen keeps cooking anyway unless someone tells the chef.',
      simple: [
        'When the browser tab closes or the user cancels, the TCP connection closes.',
        'Your Express handler does <b>not</b> stop by itself. It keeps running: database queries, API calls, everything. This is sometimes called a "zombie request".',
        'When it finally calls <code>res.send()</code>, there is nobody to receive it. The work was wasted, and if it was heavy, it was wasting server capacity.',
        'For read-only work, stopping early saves resources. For work that changes data (like a payment), you usually should <b>not</b> stop halfway; you finish or roll back safely.'
      ],
      say: 'Node does not stop the handler when the client leaves; it keeps working and the response goes nowhere. I detect the disconnect and cancel read-only work, but for writes I let the operation finish safely or roll back.',
      trap: 'Assuming Express cancels the handler automatically.'
    },
    {
      t: 'Detecting it in Express',
      k: 'Putting a bell on the shop door that rings when the customer leaves.',
      simple: [
        'Listen for the <code>close</code> event on the response (<code>res.on("close")</code>).',
        '<code>close</code> fires in both cases: when you finished normally and when the client left early.',
        'To tell them apart, check <code>res.writableFinished</code>. If it is <code>false</code> when close fires, the client left before you finished.'
      ],
      code: `app.get('/report', async (req, res, next) => {
  const controller = new AbortController();

  res.on('close', () => {
    if (!res.writableFinished) {
      controller.abort(); // client left early
    }
  });

  try {
    const data = await buildReport({ signal: controller.signal });
    res.json(data);
  } catch (error) {
    if (error.name === 'AbortError' || error.name === 'TimeoutError') return; // nobody to answer
    next(error); // Express 4 needs next(error); Express 5 also catches a thrown error
  }
});`,
      say: 'I listen to res close and check writableFinished; if the response did not finish, the client disconnected, so I abort an AbortController and pass its signal down to the work.',
      trap: 'Treating every close event as a disconnect.'
    },
    {
      t: 'AbortController and AbortSignal',
      k: 'A walkie-talkie. The controller is the talking end you hold. The signal is the receiver you hand to everyone working on the task. Press the button and they all hear "stop".',
      simple: [
        '<code>AbortController</code> is a built-in object with one method: <code>abort()</code>.',
        'It has a <code>signal</code> property, an <code>AbortSignal</code>. You pass the signal to anything that supports it: <code>fetch</code>, timers in <code>node:timers/promises</code>, many file APIs, AWS SDK calls.',
        'When you call <code>abort()</code>, the signal\'s <code>aborted</code> becomes true, an <code>abort</code> event fires, and supported operations stop and reject with an <code>AbortError</code>. A signal made by <code>AbortSignal.timeout()</code> rejects with a <code>TimeoutError</code> instead, so check for both.',
        'Shortcuts: <code>AbortSignal.timeout(5000)</code> gives a signal that aborts after 5 seconds. <code>AbortSignal.any([a, b])</code> aborts when either one does.'
      ],
      code: `// Cancel an outgoing HTTP request after 3 seconds
const response = await fetch('https://api.example.com/rates', {
  signal: AbortSignal.timeout(3000)
});

// Combine: stop on client disconnect OR after 5 seconds
const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]);`,
      say: 'AbortController creates a signal I pass to async operations. Calling abort makes supported APIs like fetch stop and reject with AbortError. AbortSignal.timeout and AbortSignal.any make timeouts and combined cancellation easy.',
      trap: 'Thinking abort() magically stops code that never checks the signal.'
    },
    {
      t: 'Does it cancel database queries? Passing cancellation down',
      k: 'The walkie-talkie only works for people who are carrying a receiver and listening.',
      simple: [
        'AbortController does <b>not</b> automatically stop a PostgreSQL query. The <code>pg</code> driver does not take a signal for queries.',
        'For databases, set timeouts instead: <code>statement_timeout</code> makes PostgreSQL itself cancel a slow query. The driver\'s <code>query_timeout</code> only stops your code from waiting; the database may keep running the query.',
        'To pass cancellation through your own code, give every async function a <code>signal</code> parameter, pass it to fetch and other calls, and check <code>signal.aborted</code> (or call <code>signal.throwIfAborted()</code>) between steps.'
      ],
      code: `async function buildReport({ signal }) {
  const users = await fetchUsers({ signal });
  signal.throwIfAborted();          // stop between steps
  const orders = await fetchOrders(users, { signal });
  signal.throwIfAborted();
  return summarise(users, orders);
}`,
      say: 'Abort only stops what listens to the signal. I pass the signal through every layer and check it between steps. For Postgres I rely on statement_timeout, because the driver timeout alone leaves the query running on the server.',
      trap: 'Saying "I abort the controller, so the query stops".'
    },
    {
      t: 'Cancelled payment that already went through',
      k: 'You shout "cancel my order!" but the shop has already charged your card. Shouting does not un-charge it; they need to do a refund.',
      simple: [
        'Cancelling the HTTP request does <b>not</b> cancel what already happened at the payment provider.',
        'The payment may have succeeded even though the user never saw the answer.',
        'So the server must not treat a disconnect as "payment failed". It keeps the payment as pending, waits for the provider webhook or checks status, and records the true result.',
        'The client, when it comes back, asks for the status using the payment id, or retries with the same idempotency key and gets the original result.',
        'If the user really wants to undo it, that is a refund, a new operation.'
      ],
      say: 'A client cancel is not a payment cancel. The provider may already have charged, so I keep the payment pending, confirm via webhook or status check, and let the client fetch the result by id or retry with the same idempotency key. Undoing it is a refund.',
      trap: 'Marking the payment failed because the client disconnected.'
    }
  ],
  qs: [
    ['What happens when a client disconnects while the server is processing?', 'The handler keeps running and its response goes nowhere. Detect the disconnect and stop read-only work; let writes finish safely or roll back.'],
    ['How do you detect a client disconnect in Express?', 'res.on("close") and check res.writableFinished; if it is false, the client left before the response finished.'],
    ['What are AbortController and AbortSignal?', 'AbortController has abort(); its signal is passed to async operations. When aborted, the signal fires an abort event and supported APIs like fetch reject with AbortError.'],
    ['How do you cancel an outgoing HTTP request?', 'Pass a signal to fetch: fetch(url, { signal }). Call controller.abort(), or use AbortSignal.timeout(ms) for a timeout.'],
    ['Does AbortController cancel database queries automatically?', 'No. Most drivers, including pg, do not accept a signal for queries. Use statement_timeout on the database, or cancel with pg_cancel_backend.'],
    ['What if a payment request is cancelled by the client after the provider processed it?', 'The payment still happened. Keep it pending, confirm with the webhook or a status call, and let the client fetch the final status or retry with the same idempotency key.'],
    ['How do you propagate cancellation across many async steps?', 'Pass one signal through every function, give it to every supported API call, check signal.aborted or throwIfAborted between steps, and combine signals with AbortSignal.any.']
  ],
  res: [
    ['MDN: AbortController', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController'],
    ['MDN: AbortSignal.any()', 'https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal/any_static']
  ]
});
