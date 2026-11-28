/* Track: Start from zero. For people with no computer-science background, and as a refresher. */

S.tracks.unshift({ id: 'base', name: 'Start from zero', blurb: 'How the web, networks and computers work, in plain words. Start here if words like "server", "TCP" or "thread" feel fuzzy.' });

L('base-web', {
  track: 'base',
  title: 'How the web works: what happens when you open a website',
  why: '"What happens when you type a URL and press Enter?" is a classic opening question. It also gives you the map that every other lesson hangs on.',
  topics: [
    {
      t: 'Client, server and the words people use',
      k: 'A restaurant. You (the client) ask the waiter for food; the kitchen (the server) cooks it and sends it back. The menu is the API: the list of things you are allowed to ask for.',
      simple: [
        'A client is the program asking for something: a browser, a mobile app, or even another server.',
        'A server is a program that waits for requests and answers them. "Server" also means the computer it runs on.',
        'An API is the list of requests a server accepts and what it sends back, like a menu.',
        'A database is where the server keeps data safely so it survives restarts, like the kitchen store room.',
        'Frontend means the part users see (the app or web page). Backend means the servers and databases behind it.'
      ],
      say: 'A client sends a request over the network to a server, the server runs some logic, usually reads or writes a database, and returns a response. The API is the contract for which requests are allowed and what they return.',
      trap: 'Using "server" for both the program and the machine without noticing. In interviews, say "the API process" or "the machine" when it matters.'
    },
    {
      t: 'Step 1: finding the server (DNS)',
      k: 'You know your friend\'s name but not their phone number, so you look them up in your phone\'s contacts. DNS is the internet\'s contact list: it turns a name like example.com into a number (an IP address).',
      simple: [
        'Computers find each other by IP address, a number like 93.184.216.34 (IPv4) or a longer IPv6 address.',
        'People remember names, so DNS translates the name into the IP address.',
        'Your device first checks its own cache, then asks a DNS resolver (usually your internet provider or 8.8.8.8).',
        'The resolver asks the root servers, then the ".com" servers, then the site\'s own name servers, and caches the answer for a while (the TTL).',
        'Big sites return different IPs to different people, which is one way they spread load and send you to a nearby server.'
      ],
      say: 'The browser resolves the hostname through DNS: local cache, then a recursive resolver, which walks root, top-level-domain and authoritative name servers and caches the result for the record\'s TTL.',
      trap: 'Forgetting caching: DNS changes take time to spread because old answers are cached until their TTL runs out.'
    },
    {
      t: 'Step 2: opening a connection (TCP and TLS)',
      k: 'Before talking on the phone, you dial, the other side picks up, and you both say "hello?" to check the line works. Then, for a secret conversation, you agree on a code language that only you two know.',
      simple: [
        'TCP sets up a reliable connection with a three-step "handshake": SYN, SYN-ACK, ACK. That costs one round trip.',
        'TCP makes sure data arrives complete and in order, resending lost pieces.',
        'For https, TLS runs on top: the server proves who it is with a certificate, and both sides agree on encryption keys (one more round trip with TLS 1.3).',
        'After that, everything is encrypted, so people on the same Wi-Fi can\'t read it.',
        'Connections are kept open and reused (keep-alive), because setting them up is slow.'
      ],
      say: 'The browser opens a TCP connection with a three-way handshake, then a TLS handshake that authenticates the server by its certificate and agrees on session keys; connections are reused with keep-alive because each handshake costs round trips.',
      trap: 'Saying TLS "hides which site you visit". The site name is usually still visible to the network (SNI), only the content is encrypted.'
    },
    {
      t: 'Step 3: the HTTP request and response',
      k: 'You hand the waiter a note: "GET me the menu" or "POST this order". The waiter comes back with a status ("here you go", "we\'re out of that") and the food.',
      simple: [
        'The request has a method (GET to read, POST to create, PUT/PATCH to change, DELETE to remove), a path like /orders/42, headers, and sometimes a body.',
        'The response has a status code (200 OK, 201 Created, 400 bad input, 401 not logged in, 403 not allowed, 404 not found, 500 server bug), headers and a body.',
        'Usually it passes through a CDN or load balancer first, which forwards it to one of many app servers.',
        'The app server checks who you are, runs the logic, talks to the database and cache, and builds the response.',
        'The browser then reads the HTML, downloads CSS, JavaScript and images (more requests), and draws the page.'
      ],
      code: `GET /api/orders/42 HTTP/1.1
Host: shop.example.com
Authorization: Bearer eyJhbGciOi...
Accept: application/json

HTTP/1.1 200 OK
Content-Type: application/json
Cache-Control: no-store

{"id": 42, "status": "SHIPPED", "totalInPaise": 49900}`,
      say: 'The request goes through DNS, TCP and TLS, often a CDN and a load balancer, to an app server that authenticates it, runs the business logic against the cache and database, and returns a status code, headers and body; the browser then fetches the page\'s other assets and renders.',
      trap: 'Mixing up 401 and 403: 401 means "we don\'t know who you are", 403 means "we know, and you\'re not allowed".'
    },
    {
      t: 'The whole journey as one story',
      k: 'Look up the address, drive there, knock, say what you want, get it, carry it home and unpack it.',
      simple: [
        'Type the URL → browser cache → DNS lookup → IP address.',
        'TCP handshake → TLS handshake → send the HTTP request.',
        'CDN (cached files) or load balancer → app server → cache / database → response.',
        'Browser parses HTML → fetches CSS, JS, images → builds the page → runs JavaScript.',
        'Try the "What happens when you open a URL" lab to step through it.'
      ],
      say: 'I usually answer this in layers and ask which layer they want to go deep on: DNS, transport and TLS, the server side with load balancing and caching, or browser rendering.',
      trap: 'Spending ten minutes on DNS. Give the whole path first, then let the interviewer pick a layer.'
    }
  ],
  qs: [
    ['What happens when you type a URL and press Enter?', 'DNS turns the name into an IP; the browser opens a TCP connection and a TLS session; it sends an HTTP request, which a CDN or load balancer forwards to an app server; the server authenticates, runs logic against cache and database, and returns a response; the browser parses the HTML, loads CSS, JS and images, and renders the page.'],
    ['What is DNS and why is it cached?', 'The system that turns names into IP addresses. Answers are cached at every level for the record\'s TTL so lookups are fast and DNS servers are not overloaded; the cost is that changes take time to spread.'],
    ['What does TLS give you?', 'Encryption (nobody in between can read it), integrity (nobody can change it unnoticed) and server authentication through a certificate signed by a trusted authority.'],
    ['Difference between 401 and 403?', '401: not authenticated (no or invalid credentials). 403: authenticated but not allowed to do this.'],
    ['Why do browsers reuse connections?', 'Each new connection costs a TCP handshake and a TLS handshake, extra round trips. Keep-alive and HTTP/2 multiplexing reuse one connection for many requests.']
  ],
  res: [['MDN: An overview of HTTP', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview'], ['GitHub: what happens when you type google.com', 'https://github.com/alex/what-happens-when']]
});

L('base-net', {
  track: 'base',
  title: 'Networking you need for backend interviews',
  why: 'Interviewers ask about TCP vs UDP, HTTP versions, latency and load balancers to see whether you understand what sits between your code and the user.',
  topics: [
    {
      t: 'TCP vs UDP',
      k: 'TCP is registered post: it arrives, in order, and you get a receipt. UDP is shouting across a field: fast, but some words may get lost and nobody resends them.',
      simple: [
        'TCP: connection, ordered delivery, resends lost packets, slows down when the network is congested.',
        'UDP: no connection, no ordering, no resending. Just send.',
        'Use TCP for web pages, APIs, databases: anything that must be complete and correct.',
        'Use UDP when late data is useless: live video calls, games, DNS lookups. Or when you build your own reliability on top (QUIC, used by HTTP/3, runs on UDP).',
        'Head-of-line blocking: in TCP one lost packet makes everything behind it wait.'
      ],
      say: 'TCP gives a reliable, ordered byte stream with congestion control at the cost of handshakes and head-of-line blocking; UDP is fire-and-forget datagrams, used where low latency beats completeness or where the protocol adds its own reliability, like QUIC.',
      trap: 'Saying "UDP is faster" without saying why: no handshake and no waiting for resends. The wire is the same speed.'
    },
    {
      t: 'HTTP/1.1, HTTP/2 and HTTP/3',
      k: 'HTTP/1.1 is a single-lane road: one car at a time per lane, so browsers open several lanes. HTTP/2 lets many cars share one lane in an interleaved way. HTTP/3 moves to a new road (QUIC over UDP) where one crashed car doesn\'t block the others.',
      simple: [
        'HTTP/1.1: one request at a time per connection; browsers open about 6 connections per site.',
        'HTTP/2: many requests at once over one connection (multiplexing), compressed headers. But it still runs on TCP, so one lost packet stalls all of them.',
        'HTTP/3: runs on QUIC (UDP), so streams don\'t block each other, and setup is faster.',
        'For your API code nothing changes: methods, headers and status codes are the same.',
        'gRPC uses HTTP/2 for fast service-to-service calls with binary messages.'
      ],
      say: 'HTTP/2 multiplexes many streams over one TCP connection with header compression, which removes HTTP/1.1\'s one-request-per-connection limit, but TCP head-of-line blocking remains; HTTP/3 fixes that by running over QUIC on UDP.',
      trap: 'Thinking you must change API code for HTTP/2. It is a transport change; semantics stay the same.'
    },
    {
      t: 'Latency, bandwidth and why distance matters',
      k: 'Latency is how long the trip takes; bandwidth is how wide the road is. A wider road doesn\'t make a long trip shorter.',
      simple: [
        'Latency: time for a small message to go there and back (a round trip, RTT). Mumbai to Virginia is roughly 200 ms.',
        'Bandwidth: how much data per second can flow.',
        'Each handshake and each sequential call adds round trips, so chatty APIs feel slow from far away.',
        'Rough numbers worth remembering: memory read ~100 ns, SSD read ~100 µs, same-datacentre round trip ~0.5 ms, cross-continent ~150 ms.',
        'Fixes for distance: CDNs, servers in more regions, fewer round trips (batch calls, reuse connections).'
      ],
      say: 'Most user-facing slowness is round trips, not bandwidth: I cut sequential calls, reuse connections, cache near users with a CDN, and keep chatty service calls inside one data centre.',
      trap: 'Adding bandwidth to fix a latency problem.'
    },
    {
      t: 'Load balancers: layer 4 vs layer 7',
      k: 'A layer-4 balancer is a traffic cop who only looks at the car\'s number plate and waves it to a lane. A layer-7 balancer opens the parcel and reads the label, so it can send "/payments" to one team and "/images" to another.',
      simple: [
        'Layer 4 (TCP level): forwards connections by IP and port. Very fast, doesn\'t understand HTTP.',
        'Layer 7 (HTTP level): reads paths, headers and cookies; can route by URL, terminate TLS, add headers, retry, rate limit.',
        'Both run health checks and stop sending traffic to dead servers.',
        'Examples: AWS NLB is layer 4; AWS ALB is layer 7; Nginx, HAProxy and Envoy can do both.',
        'The balancer itself must not be a single point of failure: run more than one.'
      ],
      say: 'An L4 balancer routes TCP connections by address and port with very low overhead; an L7 balancer understands HTTP, so it can route by path or header, terminate TLS and do retries; both health-check backends.',
      trap: 'Forgetting that behind a balancer the client IP arrives in a header (X-Forwarded-For), which you must only trust from your own proxy.'
    },
    {
      t: 'Ports, NAT and proxies in one minute',
      k: 'An IP address is a building; a port is a flat number in that building. NAT is a reception desk that lets many flats share one street address.',
      simple: [
        'A port picks which program on a machine gets the traffic: 443 for https, 5432 for Postgres, 6379 for Redis.',
        'NAT lets many devices share one public IP; mobile networks put thousands of phones behind one (carrier-grade NAT). That is why rate-limiting by IP can block innocent users.',
        'A forward proxy sits in front of clients (company proxy); a reverse proxy sits in front of servers (Nginx, a load balancer, a CDN).',
        'Firewalls and security groups decide which ports are open to whom.'
      ],
      say: 'Rate limits keyed only on IP can hurt real users behind carrier-grade NAT, so I combine IP with user or device identity where possible.',
      trap: 'Exposing a database port to the internet. Databases should only be reachable from inside your private network.'
    }
  ],
  qs: [
    ['TCP or UDP for a video call, and why?', 'UDP (or WebRTC/QUIC on top of it): a resent packet from 300 ms ago is useless in a live call, so it is better to skip it than wait.'],
    ['What problem did HTTP/2 solve, and what did HTTP/3 solve?', 'HTTP/2: many requests over one connection without waiting (multiplexing) plus header compression. HTTP/3: removes TCP head-of-line blocking by using QUIC over UDP, and sets up faster.'],
    ['Latency vs bandwidth?', 'Latency is the time for one round trip; bandwidth is data per second. Many small sequential calls are latency-bound; big downloads are bandwidth-bound.'],
    ['L4 vs L7 load balancer?', 'L4 forwards TCP connections by IP and port, fast and protocol-agnostic. L7 understands HTTP: route by path or header, TLS termination, retries.'],
    ['Why can rate limiting by IP be unfair?', 'Many users can share one public IP through NAT, especially on mobile networks, so one busy IP may be thousands of people.']
  ],
  res: [['High Performance Browser Networking (free book)', 'https://hpbn.co/'], ['Cloudflare: What is HTTP/3', 'https://www.cloudflare.com/learning/performance/what-is-http3/']]
});

L('base-os', {
  track: 'base',
  title: 'How a computer runs your code: processes, threads, memory',
  why: '"Process vs thread", "concurrency vs parallelism" and "CPU-bound vs I/O-bound" come up in every Node interview, because Node\'s design only makes sense once these are clear.',
  topics: [
    {
      t: 'Process vs thread',
      k: 'A process is a whole house with its own kitchen and furniture. Threads are people living in the same house: they share the kitchen, which is handy, but they can bump into each other.',
      simple: [
        'A process is a running program with its own private memory. One crashing does not crash the others.',
        'A thread is a line of work inside a process. Threads of one process share its memory.',
        'Sharing memory is fast but risky: two threads changing the same variable at once causes race conditions, so you need locks.',
        'Starting a process is heavier than starting a thread.',
        'Node runs your JavaScript on one main thread; it uses extra threads internally (libuv\'s pool) for some I/O, and you can start your own with worker_threads.'
      ],
      say: 'A process has its own address space and is isolated; threads share their process\'s memory, which makes communication cheap but needs synchronisation. Node runs JavaScript on a single thread per process and scales with more processes, or worker threads for CPU work.',
      trap: 'Saying "Node is single-threaded" without the nuance: JavaScript runs on one thread, but Node uses a thread pool for file system, DNS and crypto work.'
    },
    {
      t: 'Concurrency vs parallelism',
      k: 'One cook juggling three dishes (stir one, check the oven, chop for the next) is concurrency. Three cooks each making one dish at the same moment is parallelism.',
      simple: [
        'Concurrency: making progress on many tasks by switching between them. Possible with one CPU core.',
        'Parallelism: literally doing many things at the same instant on several cores.',
        'Node is very good at concurrency: while one request waits for the database, it serves others.',
        'For parallel CPU work in Node, use several processes (cluster, multiple containers) or worker_threads.'
      ],
      say: 'Concurrency is about structure, dealing with many things at once by interleaving; parallelism is execution, doing many things at the same time on multiple cores. Node gives you concurrency on one thread and parallelism through processes or worker threads.',
      trap: 'Using the two words as synonyms.'
    },
    {
      t: 'CPU-bound vs I/O-bound',
      k: 'Waiting for a pizza delivery (I/O-bound): you can do other things while you wait. Doing a 1000-piece jigsaw (CPU-bound): your hands are busy the whole time.',
      simple: [
        'I/O-bound work mostly waits: database queries, HTTP calls, reading files. Node shines here.',
        'CPU-bound work keeps the processor busy: image resizing, big JSON parsing, encryption, compression, heavy loops.',
        'In Node, CPU-bound work on the main thread blocks every other request. Try the "Blocking the event loop" lab.',
        'Fixes: worker_threads, a separate service, a job queue, or splitting work into chunks.'
      ],
      say: 'Node fits I/O-bound workloads because waiting doesn\'t block the thread; CPU-bound work blocks the event loop, so I move it to worker threads or a separate worker service.',
      trap: 'Thinking async/await makes CPU work non-blocking. It doesn\'t: a long loop inside an async function still blocks.'
    },
    {
      t: 'Memory: stack, heap and garbage collection',
      k: 'The stack is a pile of sticky notes for the task you are doing right now; you throw each note away when that step is done. The heap is a big storeroom for things that need to stay around; a cleaner (the garbage collector) removes boxes nobody points to any more.',
      simple: [
        'Stack: function calls and their small local values; cleaned up automatically when a function returns. Too deep recursion causes "Maximum call stack size exceeded".',
        'Heap: objects, arrays, closures. Freed by the garbage collector when nothing references them.',
        'A memory leak in JavaScript means something still references data you no longer need: a growing global array, a cache with no limit, event listeners never removed, timers never cleared.',
        'Node\'s heap has a size limit (configurable with --max-old-space-size); hitting it crashes the process.',
        'GC pauses can cause latency spikes, so keep allocations reasonable in hot paths.'
      ],
      say: 'In Node, leaks come from references that live too long: unbounded caches, listeners never removed, closures holding big objects. I find them by comparing heap snapshots over time and fix them with bounded caches (LRU) and cleanup.',
      trap: 'Calling it a leak when memory grows during load and then drops after GC. A leak is memory that keeps climbing across GC cycles.'
    },
    {
      t: 'Context switching and why "more threads" isn\'t free',
      k: 'If you switch between ten tasks every minute, you waste time remembering where you were on each one.',
      simple: [
        'The OS switches the CPU between threads many times a second; each switch costs time and cache warm-up.',
        'Thousands of threads (one per connection, the old way) waste memory and time on switching.',
        'Event loops (Node, Nginx) handle thousands of connections on a few threads, which is why they are efficient for I/O.',
        'Rule of thumb: CPU work → about one worker per core. I/O work → an event loop or a bounded pool.'
      ],
      say: 'One-thread-per-connection servers spend memory and CPU on context switches at high concurrency; event-loop servers multiplex many connections on few threads, which is why Node handles many idle connections cheaply.',
      trap: 'Answering "make it faster" with "add more threads" for CPU work beyond the core count.'
    }
  ],
  qs: [
    ['Process vs thread?', 'A process has its own memory and is isolated from others; threads live inside a process and share its memory, so they are lighter but need locks to avoid races.'],
    ['Is Node.js single-threaded?', 'Your JavaScript runs on one main thread per process, but Node uses a libuv thread pool for file system, DNS lookup and crypto, and you can add worker_threads or more processes.'],
    ['Concurrency vs parallelism?', 'Concurrency is interleaving many tasks (possible on one core); parallelism is running tasks at the same instant on multiple cores.'],
    ['What makes a task CPU-bound, and what do you do about it in Node?', 'It keeps the CPU busy (hashing, image work, big parsing). Move it off the event loop: worker_threads, a separate service via a queue, or chunk it.'],
    ['How would you find a memory leak in a Node service?', 'Watch heap usage over time; take heap snapshots a few minutes apart and compare which objects grow; usual suspects are unbounded caches, listeners and timers never cleared, and closures holding large objects.']
  ],
  res: [['Node.js docs: Don\'t block the event loop', 'https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop'], ['Node.js docs: worker_threads', 'https://nodejs.org/api/worker_threads.html']]
});
