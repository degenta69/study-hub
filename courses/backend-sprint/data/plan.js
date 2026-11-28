/* 35-day schedule, track order, video companion, fast track, real interview sets, gap table */

S.weeks = [
  { name: 'Week 1', sub: 'Start from zero: the web, computers and core coding patterns' },
  { name: 'Week 2', sub: 'JavaScript, Node and SQL foundations' },
  { name: 'Week 3', sub: 'Data, APIs and reliable backends' },
  { name: 'Week 4', sub: 'Distributed systems fundamentals' },
  { name: 'Week 5', sub: 'Low-level design and machine coding' },
  { name: 'Week 6', sub: 'Full designs, payments and delivery' }
];

S.trackOrder = {
  base: ['base-web', 'base-net', 'base-os'],
  js: ['js-scope', 'js-loop', 'js-promises', 'js-async-patterns', 'js-objects'],
  node: ['node-runtime', 'node-scaling', 'node-streams', 'node-cancel'],
  db: ['db-sql', 'db-tx', 'db-locks', 'db-index', 'db-pool', 'db-internals', 'db-choose'],
  be: ['be-http', 'be-api-design', 'be-redis', 'be-queues', 'be-events', 'be-idem', 'be-outbox', 'be-failures', 'be-ratelimit', 'be-realtime', 'be-security', 'be-testing', 'be-observability', 'be-devops', 'be-aws', 'be-kafka'],
  sd: ['sd-method', 'sd-estimation', 'sd-scaling', 'sd-hashing', 'sd-caching', 'sd-sharding', 'sd-replication', 'sd-consistency', 'sd-spof', 'sd-microservices', 'sd-geo', 'sd-payments', 'sd-ledger', 'sd-payouts', 'sd-feed', 'sd-chat', 'sd-video', 'sd-dating', 'sd-telemetry', 'sd-more'],
  lld: ['lld-oop', 'sd-lld', 'lld-solid', 'lld-patterns-a', 'lld-patterns-b', 'lld-state', 'lld-cache', 'lld-parking', 'lld-splitwise', 'lld-booking', 'lld-payments', 'lld-concurrency', 'lld-more'],
  fe: ['fe-html', 'fe-rendering', 'fe-react-core', 'fe-hooks', 'fe-state'],
  code: ['code-hashing', 'code-subarray', 'code-strings', 'code-patterns', 'code-search-sort', 'code-stack-heap', 'code-trees-graphs', 'code-dp'],
  career: ['career-story', 'career-lead', 'career-ai']
};

S.days = [
  { n: 1, w: 0, short: 'How the web works', title: 'What happens when you open a website: client, server, DNS, TCP, TLS, HTTP', lessons: ['base-web'], labs: ['url-journey'], warmup: ['Contains Duplicate'] },
  { n: 2, w: 0, short: 'Networking', title: 'TCP vs UDP, HTTP versions, latency and load balancers', lessons: ['base-net'], labs: ['cdn'], warmup: ['Valid Anagram'] },
  { n: 3, w: 0, short: 'How code runs', title: 'Processes, threads, concurrency vs parallelism, memory', lessons: ['base-os'], labs: ['block-loop'], warmup: ['Best Time to Buy and Sell Stock'] },
  { n: 4, w: 0, short: 'Search & sort', title: 'Binary search, sorting and intervals', lessons: ['code-search-sort'], labs: ['bsearch'], warmup: ['Binary Search', 'Merge Intervals'] },
  { n: 5, w: 0, short: 'Stacks & heaps', title: 'Stacks, queues, monotonic stacks and heaps', lessons: ['code-stack-heap'], warmup: ['Valid Parentheses', 'Daily Temperatures'] },
  { n: 6, w: 0, short: 'Trees & graphs', title: 'DFS, BFS, islands and topological sort', lessons: ['code-trees-graphs'], labs: ['bfs'], warmup: ['Maximum Depth of Binary Tree', 'Number of Islands'] },
  { n: 7, w: 0, short: 'Review', review: true, labs: ['url-journey', 'bsearch', 'bfs'], title: 'Week 1 review: explain the web end to end, and code from memory', lessons: [],
    tasks: [
      'Explain "what happens when I open a URL" aloud in 3 minutes, then go one layer deeper on whichever part felt weakest.',
      'Code from memory, no hints: binary search (lower bound), valid parentheses, number of islands. Say the complexity of each.',
      'Quiz me: 20 cards from the Start from zero and Coding tracks, in interview mode.',
      'With a partner: one asks "process vs thread", "TCP vs UDP", "BFS vs DFS"; the other answers in under a minute each.'
    ] },
  { n: 8, w: 1, short: 'HTTP & scope', title: 'How an API call works, and how JavaScript sees variables', lessons: ['be-http', 'js-scope', 'code-hashing'], warmup: ['Two Sum', 'Group Anagrams'] },
  { n: 9, w: 1, short: 'Event loop', title: 'The event loop in the browser and in Node', lessons: ['js-loop', 'node-runtime'], warmup: ['Valid Palindrome', '3Sum'] },
  { n: 10, w: 1, short: 'Promises', title: 'Promises and the async patterns you will code live', lessons: ['js-promises', 'js-async-patterns'], warmup: ['Longest Substring Without Repeating Characters'] },
  { n: 11, w: 1, short: 'Cores & streams', title: 'Using every CPU core and handling big files', lessons: ['node-scaling', 'node-streams'], warmup: ['Valid Parentheses', 'Daily Temperatures'] },
  { n: 12, w: 1, short: 'SQL & transactions', title: 'Joins from scratch, then transactions and ACID', lessons: ['db-sql', 'db-tx'], warmup: ['Search in Rotated Sorted Array'] },
  { n: 13, w: 1, short: 'Races & copies', title: 'Race conditions and locking, plus copying objects and debounce', lessons: ['db-locks', 'js-objects'], warmup: ['Reverse Linked List', 'LRU Cache'] },
  { n: 14, w: 1, short: 'Review', review: true, labs: ['event-loop', 'race', 'block-loop'], title: 'Week 2 review: say it without notes', lessons: ['code-subarray'],
    tasks: [
      'Practice → Question bank: filter JavaScript, Node and Databases, press "Random 10", answer each aloud in under 2 minutes, recorded.',
      'Write a one-page cheat sheet from memory: event loop order, Promise methods, cluster vs worker threads, ACID, locking options. Add gaps to your error log.',
      'Live-code without help: runJobsInOrder, runWithLimit(3), Two Sum, subarray sum K. Talk while you type.',
      'With your colleague: 45 minutes each way, pushing once on every answer with "what if two requests do that at once?"'
    ] },
  { n: 15, w: 2, short: 'Indexes & pools', title: 'Slow queries and connection pools', lessons: ['db-index', 'db-pool'], warmup: ['Maximum Depth of Binary Tree', 'Level Order Traversal'] },
  { n: 16, w: 2, short: 'DB internals', title: 'How databases store data and scale writes, and choosing the right one', lessons: ['db-internals', 'db-choose'], warmup: ['Validate Binary Search Tree'] },
  { n: 17, w: 2, short: 'Cancel & Redis', title: 'Request cancellation, Redis caching, and HTML/CSS basics', lessons: ['node-cancel', 'be-redis', 'fe-html'], warmup: ['Top K Frequent Elements'] },
  { n: 18, w: 2, short: 'APIs & queues', title: 'Designing APIs, then queues and background jobs', lessons: ['be-api-design', 'be-queues', 'be-testing'], warmup: ['Number of Islands'] },
  { n: 19, w: 2, short: 'Events & idempotency', title: 'Pub/sub and event-driven systems, then making "twice" safe', lessons: ['be-events', 'be-idem', 'be-kafka'], warmup: ['Course Schedule'] },
  { n: 20, w: 2, short: 'Outbox & failures', title: 'Outbox, timeouts and retries, plus how pages render', lessons: ['be-outbox', 'be-failures', 'fe-rendering'], warmup: ['Merge Intervals'] },
  { n: 21, w: 2, short: 'Review', review: true, labs: ['idem', 'queue', 'outbox'], title: 'Week 3 review: the failure drill', lessons: ['code-strings'],
    tasks: [
      'Question bank: filter Databases and Backend, two rounds of "Random 10", aloud and recorded.',
      'Failure drill (45 min): the slow task-submission design. Answer "what if X fails?" for API, queue, worker, S3 and DB.',
      'Failure drill (45 min): duplicate webhooks 3 seconds apart, then "payment succeeded but loyalty failed", then a refund. Draw it, then explain it.',
      'Design an API (20 min): endpoints, error format, pagination and idempotency for a payment-request feature.'
    ] },
  { n: 22, w: 3, short: 'Method & numbers', title: 'How to run a design round, and estimating like an engineer', lessons: ['sd-method', 'sd-estimation', 'code-patterns'], warmup: ['Climbing Stairs', 'House Robber'] },
  { n: 23, w: 3, short: 'Scaling & hashing', title: 'Scaling and load balancing, consistent hashing, and React internals', lessons: ['sd-scaling', 'sd-hashing', 'fe-react-core'], warmup: ['Coin Change'] },
  { n: 24, w: 3, short: 'Caching & sharding', title: 'Caching across a system, CDNs, and sharding a database', lessons: ['sd-caching', 'sd-sharding'], warmup: ['Subsets'] },
  { n: 25, w: 3, short: 'Replication & CAP', title: 'Copies that agree, and consistency trade-offs', lessons: ['sd-replication', 'sd-consistency'], warmup: ['Jump Game'] },
  { n: 26, w: 3, short: 'SPOF & services', title: 'Removing single points of failure, microservices, and hooks', lessons: ['sd-spof', 'sd-microservices', 'fe-hooks'], warmup: ['Rotting Oranges'] },
  { n: 27, w: 3, short: 'Limits & real-time', title: 'Rate limiting across servers, polling vs SSE vs WebSockets, and React state', lessons: ['be-ratelimit', 'be-realtime', 'fe-state'], warmup: ['Implement Trie'] },
  { n: 28, w: 3, short: 'Review', review: true, labs: ['ring', 'quorum', 'splitbrain'], title: 'Week 4 review: fundamentals out loud', lessons: ['code-dp'],
    tasks: [
      'Question bank: filter System design, "Random 10" twice. For each answer, give a real-life picture first, then the technical answer.',
      'Whiteboard from memory (10 min each): consistent hashing ring with virtual nodes; leader-follower replication with failover; cache layers from browser to database.',
      'Design a URL shortener (45 min) using the 8 steps: estimation, API, data model, hashing/ids, cache, sharding, failures.',
      'With your colleague: one asks "why not X instead?" after every choice you make. Practise the trade-off sentence.'
    ] },
  { n: 29, w: 4, short: 'Objects & the LLD round', title: 'Objects and classes from zero, and how an LLD round runs', lessons: ['lld-oop', 'sd-lld'], warmup: ['Design HashMap (LeetCode 706)'] },
  { n: 30, w: 4, short: 'SOLID & builders', title: 'SOLID with payment examples, and patterns that build and wrap objects', lessons: ['lld-solid', 'lld-patterns-a'], warmup: ['Min Stack'] },
  { n: 31, w: 4, short: 'Behaviour & states', title: 'Strategy, Observer, State and friends; vending machines and elevators', lessons: ['lld-patterns-b', 'lld-state'], warmup: ['Design Browser History'] },
  { n: 32, w: 4, short: 'LRU & parking lot', title: 'Machine coding: LRU cache and rate limiter, then a parking lot', lessons: ['lld-cache', 'lld-parking'], warmup: ['LRU Cache, timed: 20 minutes'] },
  { n: 33, w: 4, short: 'Splitwise & booking', title: 'Expense sharing with exact money, then seat booking with holds', lessons: ['lld-splitwise', 'lld-booking'], warmup: ['Design Underground System'] },
  { n: 34, w: 4, short: 'Payments & locks', title: 'Your payment module as an LLD, a notification service, and concurrency', lessons: ['lld-payments', 'lld-concurrency'], warmup: ['Time Based Key-Value Store'] },
  { n: 35, w: 4, short: 'Review', review: true, labs: ['vending', 'seat', 'payment-sm'], title: 'Week 5 review: a timed machine-coding round', lessons: ['lld-more'],
    tasks: [
      'Machine coding (90 min, timed): a parking lot in TypeScript, from requirements to running tests. Then add EV spots and weekend pricing without editing ParkingService.',
      'Live-code without help: LRU cache (Map version, then linked list), a token bucket limiter with a fake clock, and Splitwise simplifyDebts. Explain complexity aloud.',
      'Labs: Vending machine, Seat booking and Payment state machine. For each, draw the state diagram and explain it in 2 minutes.',
      'With your colleague: they add one twist every 10 minutes ("now two gates", "now refunds", "now a second provider"). Absorb each in one new class and say which principle it uses.'
    ] },
  { n: 36, w: 5, short: 'Payments & ledgers', title: 'How payments work, then ledgers and money maths', lessons: ['sd-payments', 'sd-ledger'], warmup: ['Network Delay Time'] },
  { n: 37, w: 5, short: 'Payouts & security', title: 'The payout design walkthrough, then backend security', lessons: ['sd-payouts', 'be-security', 'be-devops'], warmup: ['Two medium problems, timed'] },
  { n: 38, w: 5, short: 'Feed & chat', title: 'News feed and chat messenger designs', lessons: ['sd-feed', 'sd-chat', 'be-aws'], warmup: ['Longest Increasing Subsequence'] },
  { n: 39, w: 5, short: 'Video & location', title: 'Video pipelines, location search and AI features', lessons: ['sd-video', 'sd-geo', 'career-ai'], warmup: ['Combination Sum'] },
  { n: 40, w: 5, short: 'Dating & telemetry', title: 'A dating app as microservices, and the EV telemetry design', lessons: ['sd-dating', 'sd-telemetry', 'be-observability'], warmup: ['Gas Station'] },
  { n: 41, w: 5, short: 'Story & leadership', title: 'More designs, your project story and leadership', lessons: ['sd-more', 'career-story', 'career-lead'], warmup: ['One unseen medium, narrated'] },
  { n: 42, w: 5, short: 'Full mock', review: true, labs: ['estimate', 'spof', 'payment-sm'], title: 'Full mock loop: the dress rehearsal', lessons: [],
    tasks: [
      'Round 1 (45 min): 90-second intro, 10-minute project deep dive with interruptions, then 15 random questions from all tracks.',
      'Round 2 (60 min): an unseen design: ticket booking with seat holds, a ride-hailing dispatch, a notification system, or subscription billing. Run all 8 steps.',
      'Round 3 (45 min): the code review drill (or a new buggy snippet from your colleague), then a 30-minute LLD: design a notification service or a payment module in TypeScript.',
      'Score every round with the rubric. Anything below 3 goes in the error log; redo that lesson. Repeat one round the evening before every real interview.'
    ] }
];

/* The 26 videos of Gaurav Sen's free System Design playlist, mapped to the lessons that cover the same topic.
   Lessons are written independently; watch the video for his explanation. */
S.playlist = 'https://www.youtube.com/playlist?list=PLMCXHnjXnTnvo6alSjVkgxV-VH6EPyvoX';
S.videos = [
  [1, 'System Design Primer: how to start with distributed systems', 'SqcXvc3ZmRU', ['sd-method']],
  [2, 'System Design Basics: horizontal vs vertical scaling', 'xpDnVSmNFX0', ['sd-scaling']],
  [3, 'What is load balancing? (the problem consistent hashing solves)', 'K0Ta65OqQkY', ['sd-scaling', 'sd-hashing']],
  [4, 'What is consistent hashing and where is it used?', 'zaRkONvyGr8', ['sd-hashing']],
  [5, 'What is a message queue and where is it used?', 'oUJbuFMyBDk', ['be-queues']],
  [6, 'What is a microservice architecture and its advantages?', 'qYhRvH9tJKw', ['sd-microservices']],
  [7, 'What is database sharding?', '5faMjKuB9bc', ['sd-sharding']],
  [8, 'Caching in distributed systems', 'zw7VwIlkPPc', ['sd-caching', 'be-redis']],
  [9, 'How to avoid a single point of failure', '-BOysyYErLY', ['sd-spof']],
  [10, 'What is a CDN?', 'b4_6thkYZXs', ['sd-caching']],
  [11, 'What is the publisher-subscriber model?', 'FMhbR_kQeHw', ['be-events']],
  [12, 'What is an event-driven system?', 'rJHTK2TfZ1I', ['be-events']],
  [13, 'Introduction to NoSQL databases', 'xQnIN9bW0og', ['db-internals', 'db-choose']],
  [14, 'What is an API and how do you design it?', '_YlYuNMTCc8', ['be-api-design']],
  [15, 'Tinder as a microservice architecture', 'tndzLznxq40', ['sd-dating', 'sd-microservices']],
  [16, 'Designing Instagram: news feed', 'QmX2NPkJTKg', ['sd-feed']],
  [17, 'WhatsApp system design: chat messaging', 'vvhC64hQZMk', ['sd-chat']],
  [18, 'How Netflix onboards new content: video processing', 'x9Hrn0oNmJM', ['sd-video']],
  [19, 'Capacity planning and estimation: video storage per day', '0myM0k1mjZw', ['sd-estimation']],
  [20, 'How databases scale writes: the power of the log', '_5vrfuwhvlQ', ['db-internals']],
  [21, 'Distributed consensus and data replication strategies', 'GeGxgmPTe4c', ['sd-replication']],
  [22, 'Designing a location database: quadtrees and Hilbert curves', 'OcUKFIjhKu0', ['sd-geo']],
  [23, 'Data consistency and trade-offs in distributed systems', 'm4q7VkgDWrM', ['sd-consistency']],
  [24, 'TikTok architecture (with sudoCODE)', '07BVxmVFDGY', ['sd-video']],
  [25, '5 tips for system design interviews', 'CtmBGH8MkX4', ['sd-method']],
  [26, 'Walkthrough of his paid course (promotional)', 'CC-AxHIgBSM', []]
];

/* If an interview is days away: the highest-yield lessons, in order */
S.fast = ['js-loop', 'node-runtime', 'js-async-patterns', 'db-tx', 'db-locks', 'db-pool', 'be-idem', 'be-outbox', 'be-failures', 'be-ratelimit', 'lld-cache', 'sd-method', 'sd-scaling', 'sd-caching', 'lld-payments', 'career-story'];

/* Real interview sets. Each item: [question, lesson id that teaches it] */
S.sets = [
  {
    name: 'Node.js backend round: limits, jobs, transactions, pools, cancellation',
    items: [
      ['How would you implement rate limiting in a Node.js API running on multiple instances?', 'be-ratelimit'],
      ['Why use Redis for distributed rate limiting instead of an in-memory counter?', 'be-ratelimit'],
      ['Explain the token bucket algorithm. How is it different from sliding window?', 'be-ratelimit'],
      ['How do you handle rate limiting when Redis becomes unavailable?', 'be-ratelimit'],
      ['What is the difference between rate limiting and concurrency limiting?', 'be-ratelimit'],
      ['What are Worker Threads, and when would you use them?', 'node-scaling'],
      ['When would you use a separate background job service instead of Worker Threads?', 'node-scaling'],
      ['How would you design a background job system using Node.js and Redis?', 'be-queues'],
      ['How do you handle job retries, failures and duplicate job execution?', 'be-queues'],
      ['What is a database transaction, and when should you use one in Node.js?', 'db-tx'],
      ['Explain ACID properties with a practical example.', 'db-tx'],
      ['How do you ensure multiple database operations succeed or fail together?', 'db-tx'],
      ['How would you prevent two concurrent requests from updating the same account balance?', 'db-locks'],
      ['What is the difference between optimistic and pessimistic locking?', 'db-locks'],
      ['What is transaction isolation, and what are the isolation levels?', 'db-tx'],
      ['Why should you avoid calling third-party APIs inside a database transaction?', 'db-tx'],
      ['What is the transactional outbox pattern?', 'be-outbox'],
      ['How would you prevent duplicate payment transactions?', 'be-idem'],
      ['What is a database connection pool, and why do we need it?', 'db-pool'],
      ['What happens if the pool size is too small? Too large?', 'db-pool'],
      ['How can database connections leak in Node.js, and how do you release them safely?', 'db-pool'],
      ['How would you calculate pool size across multiple Node.js instances?', 'db-pool'],
      ['How do you debug rising API response time while Node CPU stays low?', 'db-pool'],
      ['What happens when a client disconnects while the server is still processing?', 'node-cancel'],
      ['How do you detect client disconnection in Express?', 'node-cancel'],
      ['What is AbortController, and how does AbortSignal work?', 'node-cancel'],
      ['How do you cancel an outgoing HTTP request with AbortController?', 'node-cancel'],
      ['Does AbortController automatically cancel database queries?', 'node-cancel'],
      ['What if a payment is cancelled by the client after the provider already processed it?', 'node-cancel'],
      ['How do you propagate cancellation across multiple async operations?', 'node-cancel'],
      ['Write an async function that processes jobs sequentially and stops if one fails.', 'js-async-patterns'],
      ['Promise.all vs Promise.allSettled vs sequential execution?', 'js-async-patterns'],
      ['Add retry logic to a failed job.', 'js-async-patterns'],
      ['Process jobs sequentially but continue even if one fails.', 'js-async-patterns'],
      ['Process jobs with a maximum concurrency of three.', 'js-async-patterns'],
      ['Implement a timeout for an async operation.', 'js-async-patterns'],
      ['Handle an empty job array and invalid job functions.', 'js-async-patterns']
    ]
  },
  {
    name: 'Short screening round: 6 questions',
    items: [
      ['What is returned when try returns one value and finally returns another?', 'js-promises'],
      ['Is returning from finally good practice? What if finally sets a value without return?', 'js-promises'],
      ['Find all pairs in an array whose sum equals K.', 'code-hashing'],
      ['Find all contiguous subarrays whose sum equals K.', 'code-subarray'],
      ['What is the event loop?', 'js-loop'],
      ['Explain the internal workings of the event loop.', 'node-runtime']
    ]
  },
  {
    name: 'MERN developer, 4–5 years',
    items: [
      ['How do you create multiple Node.js server instances? Is there a limit?', 'node-scaling'],
      ['How does the Cluster module work? Primary vs worker processes?', 'node-scaling'],
      ['How does Node distribute incoming requests across workers?', 'node-scaling'],
      ['What is the role of PM2? What happens if a worker crashes?', 'node-scaling'],
      ['How do you use multiple CPU cores in Node.js?', 'node-scaling'],
      ['What is the event loop? Explain all six phases and their importance.', 'node-runtime'],
      ['What are the poll and check phases?', 'node-runtime'],
      ['setTimeout vs setImmediate? process.nextTick vs Promises?', 'node-runtime'],
      ['Where do microtasks run in the event loop?', 'js-loop'],
      ['CSR vs SSR vs SSG vs ISR, when to use each, and which is best for SEO?', 'fe-rendering'],
      ['Can one Next.js app use multiple rendering strategies?', 'fe-rendering'],
      ['What are React Hooks? Why is useEffect important?', 'fe-hooks'],
      ['useEffect with no array, with [], and with [userId]?', 'fe-hooks'],
      ['How does React compare dependency values? What is the cleanup function for?', 'fe-hooks'],
      ['How do you prevent unnecessary API calls with hooks? useEffect vs useMemo vs useCallback?', 'fe-hooks'],
      ['Have you led a team? How do you distribute tasks and handle technical challenges?', 'career-lead'],
      ['How do you review code, coordinate with frontend, backend and QA, and track delivery?', 'career-lead'],
      ['Have you taken ownership of technical decisions?', 'career-lead'],
      ['Two Sum on [2, 5, 8, 9, 5, 3, 2, 6, 8] with target 5: nested loops, then Set/Map, complexity, duplicates, no pair found.', 'code-hashing'],
      ['SQL: delivered orders with order id, item, amount, first and last name across Customers, Orders and Shippings.', 'db-sql'],
      ['INNER JOIN vs LEFT JOIN? Why foreign keys? Shipping status on customer id or order id?', 'db-sql'],
      ['How do you prevent duplicate rows when joining multiple tables?', 'db-sql']
    ]
  },
  {
    name: 'Async JavaScript, Redis and Node scaling round',
    items: [
      ['Promise.all vs for await...of? When to use each? Concurrent vs sequential?', 'js-async-patterns'],
      ['What happens if one promise fails inside Promise.all? What is Promise.allSettled for?', 'js-promises'],
      ['When should we use Redis, and when should we avoid it? Why might a small app not need it?', 'be-redis'],
      ['What problems can caching create when data changes often?', 'be-redis'],
      ['Why should PostgreSQL be the source of truth for financial transactions?', 'db-choose'],
      ['Alternatives to Redis? In-memory vs distributed caching?', 'be-redis'],
      ['When would you use Elasticsearch or OpenSearch instead of Redis?', 'db-choose'],
      ['Why can one bad API freeze the whole Node app? What happens to other requests?', 'node-runtime'],
      ['Blocking vs non-blocking? How do you keep CPU work off the main thread?', 'node-scaling'],
      ['How would you monitor event loop performance in production?', 'node-runtime'],
      ['Worker Threads vs Cluster: what each is, when to use each, processes vs threads.', 'node-scaling'],
      ['How would you process a large Excel or CSV file without blocking?', 'node-streams'],
      ['PM2 cluster mode vs manual Cluster? How do you scale Node in production?', 'node-scaling']
    ]
  },
  {
    name: 'Second technical round: payments, real-time, scaling, telemetry',
    items: [
      ['The same payment_succeeded webhook arrives 2–3 times, 3 seconds apart. How do you prevent duplicate processing?', 'be-idem'],
      ['A user requests payment twice. How are both treated as one transaction?', 'be-idem'],
      ['Payment succeeds but creating loyalty points fails. What happens to each?', 'be-outbox'],
      ['The user later requests a refund. What happens to the payment and the points?', 'be-outbox'],
      ['Real-time refund status: polling, WebSockets or SSE? Why?', 'be-realtime'],
      ['SSE vs polling, if both are HTTP requests? What is the actual difference?', 'be-realtime'],
      ['What happens when an SSE or WebSocket connection drops? How exactly does SSE reconnect?', 'be-realtime'],
      ['Your app was built for 1,000 users and now has 10,000 MAU. What breaks first and what do you change?', 'sd-scaling'],
      ['How would you reduce hallucinations in an AI-powered application?', 'career-ai'],
      ['Horizontal vs vertical scaling?', 'sd-scaling'],
      ['What is load balancing? Round robin vs weighted round robin? What factors decide routing?', 'sd-scaling'],
      ['Explain the full flow of a login request behind a load balancer.', 'sd-scaling'],
      ['Draw the complete request flow of a feature you built.', 'sd-more'],
      ['Telemetry: the same event arrives twice. How do you store it once?', 'sd-telemetry'],
      ['A 9:00 reading arrives at 9:05 after a 9:02 reading. What goes wrong and how do you fix it?', 'sd-telemetry'],
      ['Device and server timestamps differ. How do you detect clock drift?', 'sd-telemetry'],
      ['One million rows; the latest reading for one vehicle takes 5 seconds. Optimise it.', 'db-index'],
      ['Design monitoring for 20,000 financed EVs, from device to lender dashboard.', 'sd-telemetry'],
      ['How do you handle duplicate, faulty and out-of-order readings?', 'sd-telemetry'],
      ['How would you identify at-risk vehicles?', 'sd-telemetry'],
      ['How do you scale from 200 to 20,000 vehicles and keep the dashboard accurate?', 'sd-telemetry']
    ]
  },
  {
    name: 'Full-stack L1 round: HTML/CSS, React, JavaScript, Redis, coding',
    items: [
      ['What are semantic HTML tags and why do they help SEO and accessibility?', 'fe-html'],
      ['How do you improve SEO?', 'fe-html'],
      ['CSR vs SSR? What is hydration?', 'fe-rendering'],
      ['position: absolute vs fixed vs sticky?', 'fe-html'],
      ['Responsive design with Tailwind; what are the breakpoints?', 'fe-html'],
      ['What is reconciliation? What is React Fiber? How does Fiber prioritise updates?', 'fe-react-core'],
      ['Which hooks control update priority? useTransition vs useDeferredValue?', 'fe-react-core'],
      ['Context API vs Zustand; when to prefer each; why Context re-renders; can React.memo help?', 'fe-state'],
      ['How do you optimise unnecessary re-renders?', 'fe-state'],
      ['Lexical scope vs closure?', 'js-scope'],
      ['Promises vs async/await? Promise methods? Promise.all vs allSettled?', 'js-promises'],
      ['Debouncing vs throttling?', 'js-objects'],
      ['Event loop and the phases of the Node.js event loop?', 'node-runtime'],
      ['What is Redis, how does it help performance, how do you invalidate and avoid stale data?', 'be-redis'],
      ['Many users buy the same product; inventory is 1. How do you prevent overselling?', 'db-locks'],
      ['First non-repeating character in "swiss".', 'code-strings'],
      ['Shallow vs deep copy? Spread with nested objects? structuredClone?', 'js-objects'],
      ['Predict the output of a .then/.catch chain where an error is thrown.', 'js-promises'],
      ['Predict output with process.nextTick and Promises; nextTick inside a Promise callback.', 'js-loop']
    ]
  },
  {
    name: 'Fintech SDE-2 rounds (earlier interviews)',
    items: [
      ['Is Node single-threaded? What does libuv do? PM2 vs worker threads?', 'node-runtime'],
      ['Which protocol is WebSocket built on? Is it stateful?', 'be-realtime'],
      ['Users wait too long for task verification. Redesign it.', 'sd-more'],
      ['SQS duplicates, DLQ, Lambda batch with one failure.', 'be-queues'],
      ['Gateway rate limits across many servers; users must not see 429.', 'be-ratelimit'],
      ['SELECT FOR UPDATE, and money transfer between two accounts.', 'db-locks'],
      ['Two concurrent refunds exceeding the payment amount.', 'db-locks'],
      ['How does an idempotency key work, where is it stored, and same key at the same moment?', 'be-idem'],
      ['Guarantee a seller is not paid twice if the settlement job crashes or runs twice.', 'sd-ledger'],
      ['Refund after the seller was paid; negative seller balance.', 'sd-ledger'],
      ['Card payment from checkout to seller payout, with webhook and ledger.', 'sd-payments'],
      ['Review a buggy daily settlement cron.', 'sd-lld'],
      ['Biggest technical decision you made, what you rejected, what it cost.', 'career-story']
    ]
  }
];

S.gaps = [
  ['Node runtime: threads, libuv, six phases, cluster vs workers', 'JS on one thread, libuv pool for selected work, six phases in order, processes vs threads', 'node-runtime'],
  ['Async coding under pressure: sequential, limit 3, retry, timeout', 'Readable code with validation, error context and the right loop', 'js-async-patterns'],
  ['Transactions and isolation explained with an example', 'ACID through a transfer, isolation levels and what each prevents', 'db-tx'],
  ['Race conditions: balances, inventory of one, concurrent refunds', 'Atomic conditional UPDATE, row locks, constraints, check after lock', 'db-locks'],
  ['Connection pools: sizing, leaks, slow-but-idle debugging', 'Instances × pool size vs max_connections, release in finally, measure waiting', 'db-pool'],
  ['Client disconnects and cancellation', 'res close + writableFinished, AbortSignal through every layer, DB timeouts', 'node-cancel'],
  ['Idempotency: keys, storage, same-moment duplicates, webhooks', 'Unique insert decides the winner; dedupe events; conditional status updates', 'be-idem'],
  ['Payment worked but a follow-up failed; refunds and reversals', 'Outbox in the same transaction, idempotent retries, reversal entries', 'be-outbox'],
  ['Timeouts treated as failures', 'Unknown outcome: check status by reference before any retry', 'be-failures'],
  ['Rate limits across servers; Redis down; rate vs concurrency', 'Shared atomic Redis limiter, fail-open vs fail-closed decision', 'be-ratelimit'],
  ['Polling vs SSE vs WebSockets and reconnection', 'One long-lived response vs repeated requests; Last-Event-ID replay', 'be-realtime'],
  ['Adding servers, splitting data, keeping copies in sync', 'Consistent hashing, shard keys, replication lag, quorums, consensus', 'sd-hashing'],
  ['Event time vs arrival time, duplicates and clock drift in IoT data', 'Unique event ids, newer-only state updates, store both timestamps', 'sd-telemetry'],
  ['Scaling 10×, load balancing algorithms, login flow', 'Measure first, DB first to break, stateless instances, weighted round robin', 'sd-scaling'],
  ['React internals and re-renders', 'Reconciliation, Fiber priorities, Context re-render behaviour, selectors', 'fe-state'],
  ['Answers stayed on the happy path', 'Direct answer, invariant, mechanism, failure, recovery', 'guide']
];
