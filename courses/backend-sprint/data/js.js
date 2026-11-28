/* JavaScript track */

L('js-scope', {
  track: 'js',
  title: 'Scope, hoisting, closures and "this"',
  why: 'Asked in almost every first round. Interviewers want the difference between lexical scope and a closure, said simply.',
  topics: [
    {
      t: 'Scope: where a variable can be seen',
      k: 'Rooms in a house. Something kept in your bedroom can only be used in your bedroom. Something in the living room can be used by everyone in the house.',
      simple: [
        '<b>Scope</b> means "where in the code a variable is visible".',
        'There are three kinds you need: <b>global</b> (visible everywhere), <b>function</b> scope (visible inside that function), and <b>block</b> scope (visible only inside the <code>{ }</code> of an if, for or plain block).',
        '<code>let</code> and <code>const</code> are block-scoped. <code>var</code> ignores blocks and is function-scoped, which is why old code had strange bugs.',
        'When JavaScript looks for a variable, it checks the current scope, then the one outside it, then the one outside that, up to global. This chain is called the <b>scope chain</b>.'
      ],
      code: `function outer() {
  const city = 'Pune';
  if (true) {
    const area = 'Baner';
    console.log(city, area); // Pune Baner (inner block can see outer)
  }
  console.log(area); // ReferenceError: area only lives inside the if block
}`,
      say: 'Scope decides where a variable is visible. let and const are block-scoped, var is function-scoped, and lookup walks outward through the scope chain until it finds the name or reaches global.',
      trap: 'Using var inside loops and being surprised it leaks out of the block.'
    },
    {
      t: 'Lexical scope vs closure',
      k: 'A backpack. When a function is created inside another function, it packs the nearby variables into a backpack and carries them wherever it goes, even after it leaves home.',
      simple: [
        '<b>Lexical scope</b> is a rule: a function can see the variables from the place where it was <b>written</b> in the code. ("Lexical" just means "based on where the text sits".)',
        'Normally, when a function finishes, its local variables are thrown away.',
        'But if an inner function still uses them, JavaScript keeps them alive. The inner function together with the variables it remembers is a <b>closure</b>.',
        'So: lexical scope is the rule; a closure is the result of that rule when a function outlives the place it was created.',
        'In the example, each counter keeps its own private <code>count</code>. Nobody outside can change it directly.'
      ],
      code: `function makeCounter() {
  let count = 0;
  function increase() {
    count = count + 1;
    return count;
  }
  return increase;
}

const counterA = makeCounter();
counterA(); // 1
counterA(); // 2  (count was remembered)
const counterB = makeCounter();
counterB(); // 1  (separate backpack)`,
      say: 'Lexical scope is the rule that a function sees variables from where it was written. A closure is a function that keeps using those variables after the outer function has returned. We use closures for private state, callbacks, debounce and memoisation.',
      deeper: [
        'The classic output question: <code>for (var i = 0; i &lt; 3; i++) setTimeout(() =&gt; console.log(i))</code> prints 3, 3, 3 because there is one shared <code>i</code>. With <code>let</code> it prints 0, 1, 2 because each loop round gets its own <code>i</code>.',
        'Closures can cause memory leaks if a long-lived callback holds on to a big object it no longer needs.'
      ],
      trap: 'Saying "a closure is a function inside a function". The key word is <b>remembers</b>: it keeps access after the outer function has finished.'
    },
    {
      t: 'Hoisting and the temporal dead zone',
      k: 'Before class starts, the teacher reads the list of student names. She knows the names exist, but some students are not in their seats yet.',
      simple: [
        'Before running your code, JavaScript scans it and registers every declaration. This is called <b>hoisting</b>.',
        'Function declarations are hoisted fully, so you can call them before the line where they are written.',
        '<code>var</code> is hoisted and set to <code>undefined</code>, so reading it early gives <code>undefined</code>, not an error.',
        '<code>let</code> and <code>const</code> are hoisted too, but you cannot touch them until their line runs. That gap is called the <b>temporal dead zone</b>; touching them there throws a ReferenceError.'
      ],
      code: `console.log(a); // undefined (var is hoisted with undefined)
var a = 5;

console.log(b); // ReferenceError (temporal dead zone)
let b = 5;

sayHi(); // works: function declarations are fully hoisted
function sayHi() { console.log('hi'); }`,
      say: 'All declarations are hoisted, but differently: functions fully, var as undefined, and let and const stay in a temporal dead zone until their line runs, so early access throws.',
      trap: 'Saying let and const are not hoisted.'
    },
    {
      t: '"this" in one page',
      k: '"This" means "me", and who "me" is depends on who is speaking right now.',
      simple: [
        'For normal functions, <code>this</code> is decided by <b>how the function is called</b>, not where it is written.',
        'Called as <code>user.greet()</code>: <code>this</code> is <code>user</code>. Called as a plain <code>greet()</code>: it is <code>undefined</code> in strict mode.',
        '<b>Arrow functions</b> do not have their own <code>this</code>. They borrow it from the place they were written. That is why arrows are handy inside callbacks.',
        'You can force <code>this</code> with <code>call</code>, <code>apply</code> or <code>bind</code>.'
      ],
      say: 'For regular functions, this depends on the call site; arrow functions take this from the surrounding code; bind, call and apply set it explicitly.',
      trap: 'Using an arrow function as an object method and expecting this to be the object.'
    }
  ],
  qs: [
    ['What is lexical scope?', 'A function can see variables from the place it was written in the code, plus every scope around that place. It is decided when you write the code, not when you run it.'],
    ['What is a closure?', 'A function that remembers the variables from where it was created, even after that outer function has finished. Example: a counter function that keeps its own private count.'],
    ['Difference between lexical scope and closure?', 'Lexical scope is the rule about what a function can see. A closure is what you get when a function keeps using those variables after the outer function has returned.'],
    ['var vs let vs const?', 'var is function-scoped and hoisted as undefined. let and const are block-scoped and in the temporal dead zone until declared. const cannot be reassigned, but an object stored in it can still be changed.'],
    ['Why does a var loop with setTimeout print 3, 3, 3?', 'There is only one var i shared by all callbacks, and by the time they run the loop has finished and i is 3. let creates a new i for each iteration, so you get 0, 1, 2.']
  ],
  res: [['MDN: Closures', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures']]
});

L('js-promises', {
  track: 'js',
  title: 'Promises, async/await and error handling',
  why: 'Promise.all vs allSettled, chain output questions and try/finally returns come up again and again.',
  topics: [
    {
      t: 'What a Promise is',
      k: 'A token at a food counter. You do not have the food yet, but the token promises one of two things will happen: you get the food, or they tell you it ran out.',
      simple: [
        'A <b>Promise</b> is an object that stands for a value you will get later, for example the result of an HTTP call.',
        'It is in one of three states: <b>pending</b> (waiting), <b>fulfilled</b> (got a value) or <b>rejected</b> (got an error). Once it settles, it never changes again.',
        'You react to it with <code>.then()</code> for success and <code>.catch()</code> for errors, or with <code>await</code> inside an <code>async</code> function.',
        '<code>async/await</code> is not a different thing. It is a nicer way to write the same Promise code so it reads top to bottom.'
      ],
      code: `// Same logic, two styles
getUser(1)
  .then(user => getOrders(user.id))
  .then(orders => console.log(orders))
  .catch(error => console.error(error));

async function showOrders() {
  try {
    const user = await getUser(1);
    const orders = await getOrders(user.id);
    console.log(orders);
  } catch (error) {
    console.error(error);
  }
}`,
      say: 'A Promise represents a future value and is pending, fulfilled or rejected. async/await is syntax on top of Promises that lets me write asynchronous code that reads like synchronous code, with try/catch for errors.',
      trap: 'Saying async/await makes code run in parallel. Two awaits in a row run one after the other.'
    },
    {
      t: 'Promise.all, allSettled, race and any',
      k: 'Sending four friends to four shops. "all" waits for everyone and cancels the plan if one fails. "allSettled" waits for everyone and tells you who succeeded. "race" takes whoever comes back first. "any" takes the first one who succeeds.',
      simple: [
        '<code>Promise.all([...])</code> starts nothing by itself; the promises are already running. It waits for all of them and gives you an array of results <b>in the same order</b>. If <b>any one rejects</b>, the whole thing rejects immediately with that error. The others keep running, you just stop waiting for them.',
        '<code>Promise.allSettled([...])</code> always waits for everything and gives you a list like <code>{ status: "fulfilled", value }</code> or <code>{ status: "rejected", reason }</code>. Use it when partial success is fine, like sending 50 notifications.',
        '<code>Promise.race</code> settles with the first one to finish, success or failure. Useful for timeouts.',
        '<code>Promise.any</code> resolves with the first success and only fails if every one fails.'
      ],
      code: `// All three requests run at the same time
const [users, orders, products] = await Promise.all([
  getUsers(),
  getOrders(),
  getProducts()
]);

// Keep going even if some fail
const results = await Promise.allSettled(emails.map(sendEmail));
const failed = results.filter(r => r.status === 'rejected');`,
      say: 'Promise.all is for "I need all of these": it fails fast on the first error. allSettled is for "do all of these and tell me what happened". race returns the first to settle and any returns the first success.',
      trap: 'Thinking Promise.all cancels the other requests when one fails. It does not; they keep running.'
    },
    {
      t: 'How .catch recovers a chain (output questions)',
      k: 'A safety net under a tightrope. If someone falls, the net catches them and they can climb back up and keep walking.',
      simple: [
        'Each <code>.then</code> returns a <b>new</b> Promise. Whatever you return becomes the next value; whatever you throw becomes the next error.',
        'When an error is thrown, JavaScript skips all following <code>.then</code> callbacks until it finds a <code>.catch</code>.',
        'If the <code>.catch</code> returns a normal value, the chain is <b>recovered</b>: the next <code>.then</code> runs with that value.',
        'If the <code>.catch</code> throws again, the chain stays rejected.'
      ],
      code: `Promise.resolve(1)
  .then(x => { throw new Error('boom'); })
  .then(x => console.log('skipped'))
  .catch(err => { console.log('caught', err.message); return 42; })
  .then(x => console.log('after catch', x));

// Output:
// caught boom
// after catch 42`,
      say: 'An error skips every then until the nearest catch. If catch returns a value, the chain continues as fulfilled with that value; if it throws, it stays rejected.',
      trap: 'Forgetting that "skipped" never prints.'
    },
    {
      t: 'try, catch, finally and return',
      k: 'Finally is the last word. Whatever you said earlier, if you speak again in finally, that is what everyone remembers.',
      simple: [
        '<code>finally</code> always runs: after try, after catch, even after a <code>return</code>.',
        'If <code>try</code> returns 1 and <code>finally</code> also <b>returns</b> 2, the function returns <b>2</b>. The return in finally replaces the earlier one. It even swallows a thrown error.',
        'If <code>finally</code> just runs code without <code>return</code> (for example <code>value = 5</code> or a console.log), the original return value from try stays. The value was already decided before finally ran.',
        'So returning from finally is bad practice: it hides results and errors. Use finally only for cleanup, like closing a connection or releasing a lock.'
      ],
      code: `function test() {
  try {
    return 'from try';
  } finally {
    return 'from finally';
  }
}
test(); // 'from finally'

function test2() {
  let value = 'original';
  try {
    return value;
  } finally {
    value = 'changed'; // no return here
  }
}
test2(); // 'original'`,
      say: 'finally always runs. A return inside finally overrides the try or catch return and even swallows errors, so I never return from finally; I use it only for cleanup like releasing a DB client.',
      trap: 'Thinking changing a variable in finally changes what was already returned.'
    }
  ],
  qs: [
    ['Difference between Promise.all and Promise.allSettled?', 'all waits for every promise and rejects as soon as one fails. allSettled waits for every promise and never rejects; it gives you each result with a status. Use all when you need everything, allSettled when partial success is fine.'],
    ['What happens if one promise fails inside Promise.all?', 'Promise.all rejects immediately with that error. The other promises keep running in the background; you just stop waiting for their results.'],
    ['Promises vs async/await?', 'Same thing underneath. async/await is cleaner syntax for consuming Promises: you write code top to bottom and handle errors with try/catch instead of .then and .catch chains.'],
    ['What methods does Promise provide?', 'Instance methods: then, catch, finally. Static methods: Promise.resolve, Promise.reject, Promise.all, Promise.allSettled, Promise.race, Promise.any, and Promise.withResolvers in newer runtimes.'],
    ['What is returned if try returns one value and finally returns another?', 'The value from finally. A return in finally overrides the earlier return, and even swallows errors, which is why it is bad practice.'],
    ['If finally changes a variable but does not return, what is returned?', 'The original value from try, because the return value was already calculated before finally ran.']
  ],
  res: [['MDN: Using promises', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises']]
});

L('js-loop', {
  track: 'js',
  title: 'The event loop and output-prediction questions',
  why: 'Output questions with setTimeout, Promise and process.nextTick appear in most Node rounds. Learn the rule once and they become easy.',
  topics: [
    {
      t: 'The big picture',
      k: 'A single cashier serves one customer at a time. While a customer waits for their coffee to brew, the cashier serves the next person. When a coffee is ready, its owner gets back in line.',
      simple: [
        'JavaScript runs your code on <b>one thread</b>: one thing at a time, in order. The place where running code lives is the <b>call stack</b>.',
        'Slow work (timers, network, files) is handed to the browser or Node. Your code does not wait; it moves on.',
        'When slow work finishes, its callback is put in a <b>queue</b>.',
        'The <b>event loop</b> is a simple rule: whenever the call stack is empty, take the next callback from the queues and run it.'
      ],
      say: 'JavaScript runs one thing at a time on the call stack. Async work is handed off, its callback is queued when done, and the event loop runs queued callbacks whenever the stack is empty.',
      trap: 'Saying setTimeout(fn, 0) runs immediately. It runs after the current code and after all microtasks.'
    },
    {
      t: 'Microtasks vs macrotasks: the one rule to memorise',
      k: 'Two waiting lines: a VIP line and a normal line. Every time the cashier finishes a customer, she clears the whole VIP line before taking one person from the normal line.',
      simple: [
        '<b>Microtasks</b> (the VIP line): Promise callbacks (<code>.then</code>, code after <code>await</code>) and <code>queueMicrotask</code>. In Node, <code>process.nextTick</code> is an even higher priority line.',
        '<b>Macrotasks</b> (the normal line): <code>setTimeout</code>, <code>setInterval</code>, I/O callbacks, <code>setImmediate</code>.',
        'The rule: run all the normal code first. Then empty the <b>whole</b> microtask queue. Then take <b>one</b> macrotask. Then empty microtasks again. Repeat.',
        'In Node (a normal CommonJS file) the order inside the VIP area is: all <code>nextTick</code> callbacks first, then Promise callbacks. In an ES module the order flips (see below).'
      ],
      code: `console.log('1 sync');
setTimeout(() => console.log('5 timeout'), 0);
Promise.resolve().then(() => console.log('4 promise'));
process.nextTick(() => console.log('3 nextTick'));
console.log('2 sync');

// Output in Node for a CommonJS file.
// In an ES module (.mjs or "type": "module") you get 1, 2, 4 promise, 3 nextTick, 5 timeout,
// because the module body itself runs as a microtask.
// 1 sync
// 2 sync
// 3 nextTick
// 4 promise
// 5 timeout`,
      say: 'Synchronous code first, then all microtasks (in a CommonJS Node file, nextTick before promises), then one macrotask like a timer, then microtasks again.',
      deeper: [
        'If a Promise callback schedules a <code>process.nextTick</code>, that nextTick does <b>not</b> jump ahead of the other Promise callbacks. V8 empties the whole Promise queue first (including callbacks added meanwhile); only then does Node look at the nextTick queue again. Two <code>.then</code> callbacks where the first calls nextTick print: p1, p2, tick.',
        'Recursive nextTick or endless promise chains can starve the event loop: timers and I/O never get a turn.'
      ],
      trap: 'Putting setTimeout before Promise.then because it was written first.'
    },
    {
      t: 'Browser vs Node',
      k: 'Same game, two playgrounds. The rules about the VIP line are the same; Node just has a few extra lines.',
      simple: [
        'The microtask rule is the same in both.',
        'The browser also has a rendering step: after tasks and microtasks, it may paint the screen. Heavy loops freeze the page because painting cannot happen.',
        'Node organises macrotasks into <b>phases</b> (timers, I/O poll, setImmediate check, close). You will learn these in the Node track.'
      ],
      say: 'Microtask rules are the same in the browser and Node. Browsers add rendering between tasks; Node splits macrotasks into phases such as timers, poll and check.',
      trap: 'Mixing up process.nextTick (Node only) with browser APIs.'
    }
  ],
  qs: [
    ['What is the event loop?', 'The mechanism that lets single-threaded JavaScript handle async work: whenever the call stack is empty, it runs all pending microtasks, then the next macrotask, and repeats.'],
    ['Execution priority between process.nextTick and Promise microtasks?', 'From normal CommonJS code, nextTick runs first. Node empties the nextTick queue, then V8 empties the whole Promise queue, then Node checks nextTick again, and this repeats until both are empty. Inside a Promise callback (or at the top level of an ES module), Promise callbacks already queued run before a new nextTick.'],
    ['What happens when process.nextTick is scheduled inside a Promise callback?', 'It waits until every queued Promise callback has run, including ones added while draining. Node runs its nextTick queue, then lets V8 empty the whole microtask queue, and only then checks nextTick again.'],
    ['Why does setTimeout(fn, 0) run after Promise.then?', 'setTimeout is a macrotask. Promise callbacks are microtasks, and all microtasks run before the event loop picks the next macrotask.'],
    ['Where do microtasks run in the event loop?', 'After every macrotask callback finishes (and after the main script), before the loop moves on. In Node they also run between each callback within a phase.']
  ],
  res: [['javascript.info: Event loop, microtasks and macrotasks', 'https://javascript.info/event-loop']]
});

L('js-async-patterns', {
  track: 'js',
  title: 'Async patterns you will be asked to code',
  why: 'Real rounds asked: process jobs one at a time, stop on failure, continue on failure, max 3 at once, add retry and timeout, handle empty input.',
  topics: [
    {
      t: 'Sequential vs concurrent',
      k: 'Washing dishes one by one at a single sink is sequential. Three friends washing at three sinks at the same time is concurrent.',
      simple: [
        '<b>Sequential</b>: start job 2 only after job 1 has finished. Use a <code>for...of</code> loop with <code>await</code> inside.',
        '<b>Concurrent</b>: start all jobs, then wait for all of them. Use <code>Promise.all</code>.',
        'Choose sequential when order matters, when each step needs the previous result, or when the other side cannot handle many requests at once.',
        'Choose concurrent when jobs are independent and you want speed.',
        '<code>forEach</code> with an async callback does <b>not</b> wait. It fires everything and moves on. Never use it when you need order.'
      ],
      code: `// Sequential: total time = sum of all jobs
for (const item of items) {
  await processItem(item);
}

// Concurrent: total time = slowest job
await Promise.all(items.map(item => processItem(item)));`,
      say: 'for...of with await runs jobs one after another; Promise.all runs them at the same time. I pick sequential for ordered or dependent work and concurrent for independent work, with a limit if the downstream can be overloaded.',
      trap: 'Using items.forEach(async ...) and expecting it to wait.'
    },
    {
      t: 'Run jobs one at a time and stop on failure',
      k: 'A row of dominoes you push one by one. If one will not fall, you stop and report which one.',
      simple: [
        'First validate input: is it an array? Is every item a function? An empty array is valid and simply returns an empty result.',
        'Loop with <code>for...of</code> and <code>await</code> each job.',
        'If a job throws, stop immediately and report which job failed, keeping the original error so nothing is hidden.'
      ],
      code: `async function runJobsInOrder(jobs) {
  if (!Array.isArray(jobs)) {
    throw new TypeError('jobs must be an array');
  }

  const results = [];

  for (let index = 0; index < jobs.length; index++) {
    const job = jobs[index];

    if (typeof job !== 'function') {
      throw new TypeError('job at index ' + index + ' is not a function');
    }

    try {
      const result = await job();
      results.push(result);
    } catch (error) {
      throw new Error('job ' + index + ' failed', { cause: error });
    }
  }

  return results;
}`,
      say: 'I validate the input, loop with for...of and await so each job waits for the previous one, collect results, and on the first error stop and rethrow with the job index and the original error as cause. An empty array returns an empty result.',
      trap: 'Swallowing the error or losing which job failed.'
    },
    {
      t: 'Continue even if a job fails',
      k: 'Marking homework. If one sheet is unreadable, you write "unreadable" on it and keep marking the rest.',
      simple: [
        'Same loop, but catch each error and record it instead of stopping.',
        'Return a result per job in the same shape as <code>Promise.allSettled</code>, so the caller can see what passed and what failed.'
      ],
      code: `async function runAllInOrder(jobs) {
  const results = [];

  for (const job of jobs) {
    try {
      const value = await job();
      results.push({ status: 'fulfilled', value: value });
    } catch (error) {
      results.push({ status: 'rejected', reason: error });
    }
  }

  return results;
}`,
      say: 'I catch per job and record the outcome, returning an allSettled-style list so the caller sees successes and failures.',
      trap: 'Logging the error and returning nothing for that job, so results no longer line up with inputs.'
    },
    {
      t: 'Maximum 3 at a time (concurrency limit)',
      k: 'A shop with 3 billing counters and a long queue. As soon as one counter is free, the next customer goes there.',
      simple: [
        'Start 3 "workers". Each worker repeatedly picks the next job index that nobody has taken yet, runs it, then picks the next one.',
        'Because JavaScript is single-threaded, reading and increasing <code>nextIndex</code> cannot be interrupted, so two workers never take the same job.',
        'Store each result at its original index so the output order matches the input.',
        'Wait for all workers with <code>Promise.all</code>.'
      ],
      code: `async function runWithLimit(jobs, limit) {
  const results = new Array(jobs.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < jobs.length) {
      const myIndex = nextIndex;
      nextIndex = nextIndex + 1;
      results[myIndex] = await jobs[myIndex]();
    }
  }

  const workerCount = Math.min(limit, jobs.length);
  const workers = [];
  for (let i = 0; i < workerCount; i++) {
    workers.push(worker());
  }

  await Promise.all(workers);
  return results;
}`,
      say: 'I start N workers that each pull the next index from a shared counter. That keeps exactly N jobs in flight, preserves result order, and finishes when all workers finish. In production I might use a library like p-limit, but this is what it does inside.',
      trap: 'Splitting jobs into fixed batches of 3, which waits for the slowest job in each batch.'
    },
    {
      t: 'Retry and timeout',
      k: 'Retry: if the phone call does not connect, try again after waiting a little longer each time. Timeout: if nobody answers within 10 seconds, hang up.',
      simple: [
        '<b>Timeout</b>: race the real work against a timer that rejects. Whichever finishes first wins. Always clear the timer.',
        '<b>Retry</b>: try, and if it fails, wait and try again, up to a maximum. Wait longer each time (1s, 2s, 4s), called <b>exponential backoff</b>.',
        'Only retry errors that might go away (network blips, timeouts) and only for operations that are safe to repeat.',
        'A timeout stops <b>waiting</b>; it does not stop the work. To actually stop a fetch, use an <code>AbortController</code> (Node track).'
      ],
      code: `function withTimeout(promise, ms) {
  let timerId;
  const timeout = new Promise((resolve, reject) => {
    timerId = setTimeout(() => reject(new Error('timed out')), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timerId));
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function withRetry(job, maxAttempts) {
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await job();
    } catch (error) {
      lastError = error;
      if (attempt < maxAttempts) {
        const delay = 500 * 2 ** (attempt - 1);
        await wait(delay);
      }
    }
  }
  throw lastError;
}`,
      say: 'For a timeout I race the work against a rejecting timer and clear the timer afterwards. For retries I loop with exponential backoff, cap the attempts, and only retry transient errors on operations that are safe to repeat.',
      trap: 'Thinking Promise.race cancels the slow operation.'
    }
  ],
  qs: [
    ['Difference between Promise.all and for await...of (or for...of with await)?', 'Promise.all runs everything at the same time and waits for all; total time is the slowest job. A for loop with await runs one after another; total time is the sum. for await...of is mainly for async iterables like streams.'],
    ['How do you process jobs sequentially but stop when one fails?', 'for...of with await, no try/catch around the loop body (or catch and rethrow with context). The first error ends the loop.'],
    ['How do you process jobs sequentially but continue if one fails?', 'Wrap each await in try/catch, record success or failure for that job, and keep looping.'],
    ['How do you run jobs with a maximum concurrency of three?', 'Start three workers that each take the next unprocessed job from a shared index until none are left, then await all workers.'],
    ['How do you handle an empty job array and invalid jobs?', 'Check the input is an array and each item is a function before running. An empty array is valid and returns an empty result straight away.'],
    ['How do you implement a timeout for an async operation?', 'Promise.race between the operation and a timer that rejects, then clear the timer. To really stop the work, pass an AbortSignal to the operation.']
  ],
  res: [['MDN: Promise.race', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/race']]
});

L('js-objects', {
  track: 'js',
  title: 'Copying objects, debounce and throttle',
  why: 'Shallow vs deep copy, structuredClone, and debounce vs throttle are very common in full-stack rounds.',
  topics: [
    {
      t: 'Shallow copy vs deep copy',
      k: 'Photocopying a folder. A shallow copy copies the cover page but the inside papers are the same originals. A deep copy copies every paper inside too.',
      simple: [
        'Objects are stored by <b>reference</b>: the variable holds an address, not the object itself. <code>const b = a</code> gives you two names for the <b>same</b> object.',
        '<b>Shallow copy</b> (<code>{ ...a }</code> or <code>Object.assign</code>) creates a new outer object, but nested objects inside are still shared.',
        'So changing <code>copy.address.city</code> also changes the original. That surprises people.',
        '<b>Deep copy</b> copies every level. Use <code>structuredClone(a)</code> in modern browsers and Node.'
      ],
      code: `const user = { name: 'Asha', address: { city: 'Pune' } };

const shallow = { ...user };
shallow.address.city = 'Delhi';
console.log(user.address.city); // 'Delhi'  (shared!)

const deep = structuredClone(user);
deep.address.city = 'Mumbai';
console.log(user.address.city); // still 'Delhi'`,
      say: 'Spread makes a shallow copy: new outer object, shared nested objects. For a real deep copy I use structuredClone, which also handles Dates, Maps, Sets and circular references.',
      deeper: [
        'structuredClone cannot copy functions, DOM nodes or class methods; it throws on functions and drops the prototype of class instances.',
        'JSON.parse(JSON.stringify(x)) is the old trick but loses Dates (become strings), undefined, Infinity, Maps and Sets, and breaks on circular references.'
      ],
      trap: 'Saying spread makes a deep copy.'
    },
    {
      t: 'Debounce',
      k: 'An elevator door. Every time someone new walks in, the door waits again. It only closes once nobody has come for a few seconds.',
      simple: [
        'Debounce means: "run the function only after the user has <b>stopped</b> triggering it for X milliseconds".',
        'Classic use: a search box. Do not call the API on every keystroke; call it once the user pauses typing.',
        'How it works: each call cancels the previous timer and starts a new one. Only the last timer survives and fires.',
        'This works because of a closure: the returned function remembers <code>timerId</code>.'
      ],
      code: `function debounce(fn, delayMs) {
  let timerId = null;

  return function (...args) {
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      fn(...args);
    }, delayMs);
  };
}

const onSearchInput = debounce(query => fetchResults(query), 300);`,
      say: 'Debounce delays the call until events stop for a set time, by resetting a timer on every event. I use it for search inputs and resize handlers.',
      trap: 'Mixing it up with throttle.'
    },
    {
      t: 'Throttle',
      k: 'A water tap that drips at most once per second, no matter how hard you turn it.',
      simple: [
        'Throttle means: "run the function at most <b>once every</b> X milliseconds", even if events keep coming.',
        'Classic use: scroll or mouse-move handlers, or sending location updates.',
        'How it works: remember when it last ran; ignore calls until enough time has passed.',
        'Difference in one line: debounce waits for quiet, throttle keeps a steady rhythm.'
      ],
      code: `function throttle(fn, intervalMs) {
  let lastRunTime = 0;

  return function (...args) {
    const now = Date.now();
    if (now - lastRunTime >= intervalMs) {
      lastRunTime = now;
      fn(...args);
    }
  };
}`,
      say: 'Throttle guarantees at most one call per interval during continuous events, like scroll. Debounce waits until the events stop.',
      trap: 'Saying throttle delays the last call; this simple version runs the first call and drops the rest in each window.'
    }
  ],
  qs: [
    ['Shallow copy vs deep copy?', 'A shallow copy creates a new top-level object but shares nested objects with the original. A deep copy duplicates every level, so changes never leak back.'],
    ['What happens when you spread an object with nested objects?', 'The top level is copied, but nested objects are the same references, so editing a nested property changes the original too.'],
    ['What is structuredClone and how does it work?', 'A built-in function that deep-copies values using the structured clone algorithm. It supports Dates, Maps, Sets, typed arrays and circular references, but not functions or DOM nodes.'],
    ['Debouncing vs throttling?', 'Debounce runs once after events stop for a delay (search box). Throttle runs at most once per interval while events continue (scroll).']
  ],
  res: [['MDN: structuredClone()', 'https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone']]
});
