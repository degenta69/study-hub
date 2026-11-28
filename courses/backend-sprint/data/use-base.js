/* "In your projects" for the base, js and node lessons and their labs. */

U('base-web', [
  { // Client, server and the words people use
    items: [
      { p: 'kanzpay', k: 'used', h: 'KanzPay API is a server and also a client',
        x: 'The buyer app and the Flutter seller app are <b>clients</b>. The KanzPay API (Express, port 4000) is the <b>server</b> they call. But when it needs a payment request, the KanzPay API itself becomes a client of safegold-service. One program can be both. Its "menu" is written down: about 182 method + path pairs in <code>docs/api-endpoints.md</code>.',
        flow: ['Buyer app', 'KanzPay API :4000', 'safegold-service', 'Postgres (Supabase)'],
        f: ['kanzPay_Backend/src/app.ts', 'kanzPay_Backend/docs/api-endpoints.md', 'kanzPay_Backend/src/services/payment/payment-requests.client.ts'] },
      { p: 'tripfolio', k: 'used', h: 'TripFolio API has a tiny, clear menu today',
        x: 'The TripFolio server is a Fastify app. Its API today is small: <code>GET /healthz</code>, the Better Auth routes under <code>/api/auth/*</code> (send OTP, verify, Google sign-in) and <code>GET /v1/me</code>. The database is Postgres on Neon. The client (the Expo app) is planned but not built yet.',
        f: ['tripfolio/apps/api/src/app.ts', 'tripfolio/apps/api/src/http/auth-routes.ts'] }
    ],
    say: 'In KanzPay the buyer and seller apps are clients of our API, and our API is in turn a client of safegold-service for payments, so I think of every service as both a server and a client with a contract on each side.'
  },
  { // DNS
    items: [
      { p: 'kanzpay', k: 'used', h: 'A real DNS fix: prefer IPv4 for Postgres',
        x: 'Every time the KanzPay API connects to Postgres, it first asks DNS for the database host\'s IP. Supabase hosts return an IPv6 address first, and some networks cannot route IPv6, so connections failed. The fix is one line at the top of the DB client: <code>dns.setDefaultResultOrder("ipv4first")</code>. Senior detail: Node\'s <code>dns.lookup</code> runs on the libuv thread pool, so many slow lookups can also queue behind file and crypto work.',
        f: ['kanzPay_Backend/src/db/client.ts'],
        code: 'import dns from "node:dns";\ndns.setDefaultResultOrder("ipv4first");' },
      { p: 'buyer', k: 'used', h: 'One DNS name per environment',
        x: 'The buyer app never hardcodes an IP. It calls names from env vars like <code>NEXT_PUBLIC_AUTH_BASE_URL</code> and <code>NEXT_PUBLIC_GOLD_SERVICE_BASE_URL</code>, and each environment uses its own sub-domain (dev, staging, production). DNS turns that name into the load balancer\'s IP, so the servers behind it can change without a new app build.',
        f: ['kanzPay_Buyer/lib/api/services.ts', 'kanzPay_Buyer/next.config.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Plan app. and api. on one domain',
        x: 'TripFolio plans <code>app.&lt;domain&gt;</code> for the web app and <code>api.&lt;domain&gt;</code> for the API, with <code>COOKIE_DOMAIN</code> set so the session cookie is "same site" and browsers do not block it as a third-party cookie. That is a DNS design decision, made before the app exists.',
        f: ['tripfolio/apps/api/env.example', 'tripfolio/docs/adr/0013-better-auth.md'] }
    ],
    say: 'I have hit DNS in production: Supabase resolves IPv6 first and our network had no IPv6 route, so in KanzPay I set Node to prefer IPv4 for database lookups.'
  },
  { // TCP and TLS
    items: [
      { p: 'safegold', k: 'fix', h: 'mTLS to SafeGold with keep-alive turned off',
        x: 'safegold-service talks to SafeGold UAE over <b>mutual TLS</b>: we show a client certificate too (env names <code>SAFEGOLD_CLIENT_CERT</code>, <code>SAFEGOLD_CLIENT_KEY</code>). Keep-alive is switched off because SafeGold dropped idle connections and we saw <code>ECONNRESET</code>. The cost: every call pays a new TCP handshake plus a full TLS handshake. Better: keep-alive on with a short idle timeout below SafeGold\'s, plus one retry on <code>ECONNRESET</code> for safe calls only.',
        flow: ['safegold-service', 'TCP handshake', 'mTLS handshake', 'SafeGold UAE API'],
        f: ['safegold/packages/safegold-sdk/src/utils/mtlsAgent.ts'],
        code: 'keepAlive: false, // Disabled due to ECONNRESET from server dropping idle connections' },
      { p: 'kanzpay', k: 'used', h: 'TLS ends at the load balancer, not in Node',
        x: 'The KanzPay API does not handle certificates. HTTPS is terminated in front of it (an AWS load balancer), which then talks plain HTTP to the container on port 4000. That is why the app sets <code>trust proxy</code> to 1: the real client IP comes in the <code>X-Forwarded-For</code> header.',
        f: ['kanzPay_Backend/src/app.ts'] },
      { p: 'tripfolio', k: 'used', h: 'TripFolio refuses to boot without https in prod',
        x: 'Render terminates TLS at its edge. The API checks at startup that <code>AUTH_BASE_URL</code> is https when <code>NODE_ENV=production</code>, and cookies are marked Secure only in production. So a misconfigured deploy fails fast instead of sending session cookies over plain HTTP.',
        f: ['tripfolio/apps/api/src/config/env.ts', 'tripfolio/apps/api/src/auth/auth.ts'] }
    ],
    say: 'In safegold-service we call SafeGold over mutual TLS, and we had to disable keep-alive because they reset idle sockets, which means every call pays the TCP and TLS handshakes; I would rather keep connections warm with a shorter idle timeout and retry resets on read calls.'
  },
  { // The HTTP request and response
    items: [
      { p: 'kanzpay', k: 'used', h: 'Status codes chosen on purpose',
        x: 'KanzPay uses status codes as part of the contract: <b>202</b> when a SafeGold webhook is accepted, <b>409</b> for an idempotency conflict or "already settled", <b>499</b> when the client hung up, <b>502</b> when safegold-service failed and <b>503</b> when a dependency is down or not configured. Every response uses one envelope: <code>{ success, statusCode, message, data }</code>, where <code>message</code> is an i18n key translated to English or Arabic.',
        f: ['kanzPay_Backend/src/common/api-response.ts', 'kanzPay_Backend/src/common/middlewares/error.middleware.ts'] },
      { p: 'tripfolio', k: 'fix', h: 'Three error shapes in one small API',
        x: 'TripFolio returns standard <code>application/problem+json</code> for 401 and 403 (<code>requireSession</code>), Better Auth\'s own JSON for OTP errors (429 with a <code>Retry-After</code> header), and Fastify\'s default JSON for unknown routes. A client must handle three shapes. Fix: one <code>setErrorHandler</code> that maps everything to problem+json.',
        f: ['tripfolio/apps/api/src/http/session.ts', 'tripfolio/apps/api/src/auth/auth.ts'] }
    ],
    say: 'In KanzPay I treat status codes as part of the API contract: 202 for accepted webhooks, 409 for idempotency conflicts, 499 for client aborts and 502 versus 503 to tell an upstream failure from an unavailable dependency.'
  },
  { // The whole journey as one story
    items: [
      { p: 'kanzpay', k: 'used', h: 'One card payment, start to end',
        x: 'A buyer scans a K-Tag QR. The app resolves the API name with DNS, opens TCP and TLS to the load balancer, and sends <code>GET /api/v1/payments/payment-requests/:id</code> with a Bearer token. The KanzPay API checks the token, then calls safegold-service, which reads Postgres and returns the bill. Paying opens the card gateway\'s hosted page; the result comes back later as a webhook.',
        flow: ['Buyer app', 'DNS + TLS', 'Load balancer', 'KanzPay API', 'safegold-service', 'N-Genius / MBME'],
        f: ['kanzPay_Backend/src/modules/payments/payments.service.ts', 'kanzPay_Backend/src/services/payment/payment-requests.client.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Phone OTP login as a full journey',
        x: 'The client posts a phone number to <code>/api/auth/phone-number/send-otp</code>. Render\'s edge ends TLS and forwards to Fastify. The API normalises the number, takes a database lock, checks the abuse policy, stores a hashed code and asks MSG91 to send the SMS. The verify call then creates a session row and sets a cookie.',
        flow: ['Expo app (planned)', 'Render edge', 'Fastify API', 'Neon Postgres', 'MSG91'],
        f: ['tripfolio/apps/api/src/http/auth-routes.ts', 'tripfolio/apps/api/src/auth/otp-guard.ts'] }
    ],
    say: 'When I explain a request end to end I use a real KanzPay payment: DNS and TLS to the load balancer, our API authenticates and calls safegold-service, which talks to the database and the card gateway, and the final result arrives as a webhook.'
  }
]);

U('base-net', [
  { // TCP vs UDP
    items: [
      { p: 'kanzpay', k: 'used', h: 'Everything in KanzPay rides on TCP',
        x: 'All KanzPay traffic is TCP: HTTPS from the apps, Postgres through the Supabase pooler (port 6543), Redis (6379) and calls to safegold-service and oxy-auth. That is right: a payment or a ledger row must arrive complete and in order. Losing a packet is fine only because TCP resends it.',
        f: ['kanzPay_Backend/src/db/client.ts', 'kanzPay_Backend/docker-compose.prod.yml'] },
      { p: 'food', k: 'could', h: 'Driver GPS is the one "late data is useless" case',
        x: 'In the Food app, drivers send <code>location:update</code> events over Socket.IO, which runs on TCP (WebSocket). If one GPS point is lost, TCP waits and resends it, so newer points queue behind an old one. Live location is the classic UDP-style data. You would not switch protocols for this app, but you would send only the latest point and drop stale ones.',
        f: ['Food_app_APIs/src/shared/services/socket.ts'] }
    ],
    say: 'All our payment traffic is TCP because every byte matters; the only place I see UDP-style data is live driver location in the Food app, where an old GPS point is worthless, so there I would drop stale updates rather than queue them.'
  },
  { // HTTP/1.1, HTTP/2 and HTTP/3
    items: [
      { p: 'kanzpay', k: 'used', h: 'Node speaks HTTP/1.1; HTTP/2 lives at the edge',
        x: 'Express on Node\'s <code>http</code> module only speaks HTTP/1.1. Outbound calls use Node\'s built-in <code>fetch</code> (undici), also HTTP/1.1 with keep-alive. If the apps get HTTP/2, it is the load balancer that does it, then it talks HTTP/1.1 to the container. Your route code never changes.',
        f: ['kanzPay_Backend/src/app.ts', 'kanzPay_Backend/src/services/payment/payment-service-http.ts'] },
      { p: 'safegold', k: 'used', h: 'nginx forwards with HTTP/1.1',
        x: 'safegold-service runs behind nginx with <code>proxy_http_version 1.1</code>. That is needed for keep-alive to the upstream. But nginx has no upstream <code>keepalive</code> pool set, so every request still opens a new connection to Node. Small fix: add a keepalive pool and clear the <code>Connection</code> header.',
        f: ['safegold/DEPLOY_EC2.md'] }
    ],
    say: 'Our Node services speak HTTP/1.1 and the edge handles HTTP/2, so for me the version mostly matters at the load balancer and in how connections are reused between nginx and Node.'
  },
  { // Latency, bandwidth and distance
    items: [
      { p: 'kanzpay', k: 'used', h: 'Seller home went from 4 to 6 seconds to fast',
        x: 'The seller home screen took 4 to 6 seconds before the first byte. Causes: the Flutter app fired the same URL about 10 times at once, the POS list shipped 604 KB of QR images, and the API made extra round trips to safegold-service. Fixes: one shared in-flight request per key, a short cache, <code>fields=lean</code>, <code>includeQr=false</code>, filtering at safegold instead of after fetching. Mostly fewer round trips and fewer bytes, not more bandwidth.',
        f: ['kanzPay_Backend/docs/seller-api-latency.md', 'kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts'] },
      { p: 'safegold', k: 'fix', h: 'Gold quote = several slow calls in a row',
        x: 'A buy quote (<code>buyGoldVerify</code>) calls SafeGold three or four times one after another (price, fee, verify), each with a fresh TLS handshake because keep-alive is off. Round trips add up. Better: run independent calls together, reuse connections and give the whole request one time budget.',
        f: ['safegold/apps/safegold-service/src/services/gold-buy.service.ts'] },
      { p: 'tripfolio', k: 'used', h: 'One DB round trip per request, by choice',
        x: 'TripFolio turned off Better Auth\'s cookie cache, so every request looks up the session row in Postgres. That costs one indexed query (about a millisecond in the same region), but a revoked session dies instantly. Render is in Singapore, so put the Neon database in the same region or that round trip becomes tens of ms.',
        f: ['tripfolio/apps/api/src/auth/auth.ts', 'tripfolio/render.yaml'] }
    ],
    say: 'The KanzPay seller home was 4 to 6 seconds, and almost all of it was round trips and payload size, so I fixed it with request coalescing, short caches and lean responses rather than bigger machines.'
  },
  { // Load balancers L4 vs L7
    items: [
      { p: 'kanzpay', k: 'fix', h: 'Behind an L7 load balancer with default keep-alive',
        x: 'The KanzPay API sits behind an AWS load balancer that reads HTTP (layer 7) and passes <code>X-Forwarded-For</code>. Node\'s <code>server.keepAliveTimeout</code> is left at the default 5 s, while the balancer keeps idle connections for 60 s. The balancer can reuse a socket Node just closed, which shows up as random 502s. Fix: set Node\'s keep-alive timeout above the balancer\'s idle timeout. Also, there is only one instance, so the balancer cannot route around a bad deploy.',
        f: ['kanzPay_Backend/src/server.ts', 'kanzPay_Backend/src/app.ts'] },
      { p: 'safegold', k: 'used', h: 'nginx plus a health check that matters',
        x: 'safegold-service uses nginx as a layer-7 reverse proxy. Docker Compose runs a health check against <code>/health</code> every 15 s, and the route is mounted before the rate limiter, because a missing or limited health route made the proxy mark the app dead and return 502.',
        f: ['safegold/docker-compose.yml', 'safegold/apps/safegold-service/src/app.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Add a readiness check next to /healthz',
        x: 'Render calls <code>/healthz</code>, which only proves the process is alive. If Neon is down, Render still sends traffic. Add <code>/readyz</code> that runs <code>SELECT 1</code>, so the balancer only routes to instances that can actually serve.',
        f: ['tripfolio/apps/api/src/app.ts', 'tripfolio/render.yaml'] }
    ],
    say: 'Our KanzPay API is behind an L7 balancer, and one thing I would fix is that Node keeps the default 5-second keep-alive while the balancer keeps 60, which is a known source of intermittent 502s.'
  },
  { // Ports, NAT and proxies
    items: [
      { p: 'tripfolio', k: 'used', h: 'Client IP done carefully, with CGNAT in mind',
        x: 'Fastify trusts exactly <code>TRUST_PROXY_HOPS</code> proxies, so <code>request.ip</code> is the real client. Any client-sent copy of the internal IP header is deleted and rewritten. Indian mobile users share IPs through carrier-grade NAT, so IPv6 is grouped to /64 and the OTP limits key on phone plus network, not only IP.',
        f: ['tripfolio/apps/api/src/app.ts', 'tripfolio/apps/api/src/http/auth-routes.ts', 'tripfolio/packages/domain/src/auth/ip.ts'] },
      { p: 'auth', k: 'used', h: 'Behind a proxy, every request has the same IP',
        x: 'oxy-auth\'s OTP limiter is keyed by phone or email, not IP, because KanzPay forwards the OTP request. To oxy-auth, every user looks like the KanzPay server. A reverse proxy or BFF hides the real client.',
        f: ['oxy-auth/src/http/middleware/rate-limit.ts'] },
      { p: 'food', k: 'used', h: 'The rate-limit bug that put everyone in one bucket',
        x: 'After an express-rate-limit upgrade, the Food API passed the whole request object to <code>ipKeyGenerator</code> instead of <code>req.ip</code>. Every client got the same key, so login allowed 5 tries per minute for the whole service. Fixed by passing the IP string.',
        f: ['Food_app_APIs/src/shared/middleware/rateLimiter.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Redis port open on the host',
        x: 'KanzPay\'s compose file publishes Redis as <code>6379:6379</code> with no password in the file. The API reaches Redis over the internal Docker network anyway, so the host port is not needed. Remove the port mapping and add a password.',
        f: ['kanzPay_Backend/docker-compose.prod.yml'] }
    ],
    say: 'In TripFolio I trust an exact proxy hop count for client IPs and key OTP limits on phone plus network, because Indian users sit behind carrier-grade NAT and pure IP limits would block real people.'
  }
]);

U('base-os', [
  { // Process vs thread
    items: [
      { p: 'kanzpay', k: 'used', h: 'One Node process per environment',
        x: 'Each KanzPay environment runs <b>one</b> container with <b>one</b> Node process (<code>node dist/server.js</code>). No cluster, no PM2, no worker threads. So one process, with one main JavaScript thread, serves every HTTP request, every webhook and every cron job. Simple to run, but it is a single point of failure and uses one CPU core for JavaScript.',
        f: ['kanzPay_Backend/src/server.ts', 'kanzPay_Backend/Dockerfile'] },
      { p: 'safegold', k: 'used', h: 'Separate processes for API and background work',
        x: 'safegold-service runs under PM2: two <b>API processes</b> in cluster mode and one separate <b>worker process</b> for the outbox, crons and PSP probes (<code>PROCESS_ROLE=api</code> or <code>worker</code>). Because they are processes, a crash or a slow job in the worker cannot freeze the API. The trade-off: nothing in memory is shared, so rate-limit counters and caches exist once per process.',
        f: ['safegold/ecosystem.config.cjs', 'safegold/apps/safegold-service/src/config/process-role.ts'] },
      { p: 'tripfolio', k: 'used', h: 'One process now, a worker process later',
        x: 'TripFolio\'s API is one Node 22 process. The plan (ADR-0003) is to add a second process from the same Docker image for pg-boss jobs (media, PDFs) when load grows, instead of threads inside the API.',
        f: ['tripfolio/apps/api/src/server.ts', 'tripfolio/docs/adr/0003-fastify-drizzle-postgres.md'] }
    ],
    say: 'In safegold-service we split the API and the background worker into separate PM2 processes, so a stuck outbox job cannot freeze payment endpoints, and we accept that in-memory state is per process.'
  },
  { // Concurrency vs parallelism
    items: [
      { p: 'kanzpay', k: 'used', h: 'Lots of concurrency, zero parallelism',
        x: 'The KanzPay process handles many requests at once by switching between them while each waits on Postgres or safegold-service. That is <b>concurrency</b>. Even <code>Promise.all</code> over claimed cron jobs is concurrency: the jobs interleave on one thread. Nothing runs <b>in parallel</b> on two cores, because there is one process.',
        f: ['kanzPay_Backend/src/modules/cron/cron-schedule.service.ts'] },
      { p: 'safegold', k: 'used', h: 'Two API processes = real parallelism',
        x: 'With <code>PM2_API_INSTANCES</code> set to 2, two safegold API processes run on two cores at the same instant. PM2 shares the port and hands connections to each in turn. Each process is still concurrent inside.',
        f: ['safegold/ecosystem.config.cjs'] }
    ],
    say: 'KanzPay gets concurrency from one event loop; safegold-service gets real parallelism from two PM2 API processes, and the difference matters when a request is CPU-heavy.'
  },
  { // CPU-bound vs I/O-bound
    items: [
      { p: 'kanzpay', k: 'fix', h: 'PDFs and PIN hashing run on the main thread',
        x: 'Most KanzPay work is I/O: waiting for Postgres or safegold-service. But some is CPU: the seller statement PDF is laid out by pdfkit on the main thread, and PINs are hashed with <code>bcryptjs</code> at 12 rounds. bcryptjs is pure JavaScript, so each hash keeps the thread busy for a noticeable time (often hundreds of ms) and every other request waits. Fix: native <code>bcrypt</code> or <code>argon2</code> (runs off the main thread), and PDFs in a worker thread or a job.',
        f: ['kanzPay_Backend/src/utils/hash.ts', 'kanzPay_Backend/src/modules/payments/statement-pdf.service.ts'],
        code: 'import bcrypt from "bcryptjs";\nconst PIN_SALT_ROUNDS = 12;' },
      { p: 'kanzpay', k: 'used', h: 'sharp image work leaves the JS thread',
        x: 'The branded K-Tag QR PNG and KYB document stitching use <code>sharp</code>. sharp runs its work on libuv\'s thread pool, so the main thread stays free. That is CPU work done the right way.',
        f: ['kanzPay_Backend/src/modules/seller/seller-buyer-app-qr.service.ts', 'kanzPay_Backend/src/modules/seller-vaultspay/kyb.service.ts'] },
      { p: 'food', k: 'could', h: 'Menu scan: PDF to images is CPU-heavy',
        x: 'The Food API turns an uploaded menu PDF into images with pdfjs-dist before sending them to OpenAI. Rendering pages is pure CPU on the main thread, which also serves Socket.IO kitchen updates. This is a natural job for a worker thread or a background queue.',
        f: ['Food_app_APIs/src/shared/services/pdf-to-images.ts'] }
    ],
    say: 'Our APIs are mostly I/O-bound, but I found CPU hot spots in KanzPay, like pdfkit statements and pure-JS bcrypt for PINs, which block every request while they run, so I would move them to native code or a worker.'
  },
  { // Memory: stack, heap and GC
    items: [
      { p: 'kanzpay', k: 'used', h: 'A cache that cannot grow forever',
        x: 'The single-flight cache keeps an in-memory map in front of Redis, capped at 300 entries (<code>MEMORY_MAX</code>). When full, it deletes the oldest key first. A cap is what stops a cache from becoming a memory leak.',
        f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'A map that only grows, and big buffers',
        x: '<code>deviceSessionOkUntil</code> is a <code>Map</code> that remembers "this device session was OK" for 10 s, but expired keys are never removed, so it grows with users times devices until restart. Uploads also live fully in memory (multer <code>memoryStorage</code>, 15 MB) and JSON bodies up to 25 MB are kept twice (parsed plus <code>req.rawBody</code>). Fix: an LRU with a max size, and stream uploads straight to storage.',
        f: ['kanzPay_Backend/src/modules/auth/device-session/device-session.service.ts', 'kanzPay_Backend/src/modules/uploads/upload.router.ts'] },
      { p: 'tripfolio', k: 'fix', h: 'Staging keeps every OTP in an array',
        x: 'On staging, the console SMS sender stores each code in an in-memory <code>sent</code> array that is never trimmed, and because staging runs with <code>NODE_ENV=production</code> it does not even print them. Slow leak plus unusable staging OTP. Fix: print when <code>DEPLOY_ENV=staging</code> and cap the array.',
        f: ['tripfolio/apps/api/src/auth/sms/console.ts', 'tripfolio/apps/api/src/auth/sms/index.ts'] }
    ],
    say: 'Most JavaScript leaks I have seen are references that live too long: in KanzPay a device-session map never prunes expired keys, while our single-flight cache is capped at 300 entries, which is the pattern I would apply everywhere.'
  },
  { // Context switching
    items: [
      { p: 'food', k: 'used', h: 'More connections is not free either',
        x: 'The Food API set its Postgres pool to 10, not 20. The comment explains: the Supabase session pooler allows only 16 clients, and a rider opening the app fires several calls at once. With 20 the pooler refused the 17th, calls failed and riders got signed out. Each Postgres connection is a real server process, so more is not automatically faster.',
        f: ['Food_app_APIs/src/database/db.ts'] },
      { p: 'kanzpay', k: 'used', h: 'An event loop instead of a thread per request',
        x: 'One KanzPay process holds hundreds of open requests that wait on safegold-service without a thread each, so there is almost no context-switch cost. The hidden shared resource is libuv\'s 4-thread pool, which sharp, file reads, DNS lookups and some crypto all queue on.',
        f: ['kanzPay_Backend/src/server.ts'] }
    ],
    say: 'Node avoids thread-per-request switching costs, but the same lesson shows up in pools: in the Food app a larger Postgres pool actually caused failures against a 16-client pooler, so we went smaller.'
  }
]);

U('js-scope', [
  { // Scope
    items: [
      { p: 'tripfolio', k: 'used', h: 'Helpers kept private inside a factory',
        x: '<code>createOtpGuard(db)</code> defines small helpers like <code>since</code> and <code>requesterFailures</code> inside the function. They are in <b>function scope</b>: the rest of the app cannot see or misuse them. Only the four methods in the returned object are public.',
        f: ['tripfolio/apps/api/src/auth/otp-guard.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Declaring a variable in the outer scope on purpose',
        x: 'In the single-flight cache, <code>let settle</code> and <code>let fail</code> are declared outside the <code>new Promise(...)</code> callback, then assigned inside it. Because they live in the outer block, the async loader further down can call <code>settle(value)</code> later. Declared inside the callback, they would be invisible there.',
        f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts'],
        code: 'let settle!: (value: T) => void;\nlet fail!: (err: unknown) => void;\nconst run = new Promise<T>((resolve, reject) => {\n  settle = resolve;\n  fail = reject;\n});' },
      { p: 'food', k: 'used', h: 'State scoped to one socket connection',
        x: 'In the Food Socket.IO server, the <code>generation</code> and <code>joinedRooms</code> maps are created inside the connection handler. Each connected buyer gets their own copies, so one buyer\'s track/untrack bookkeeping never mixes with another\'s.',
        f: ['Food_app_APIs/src/shared/services/socket.ts'] }
    ],
    say: 'I use scope to keep things private: in TripFolio the OTP guard\'s helpers live inside its factory function, so only its public methods can be called from outside.'
  },
  { // Lexical scope vs closure
    items: [
      { p: 'tripfolio', k: 'used', h: 'Closures are the main style in TripFolio',
        x: '<code>createOtpHasher(secret)</code> derives an HMAC key once and returns a <code>hash</code> function that remembers that key. The key never leaves the closure. Same idea in <code>requireSession(auth)</code>: it returns a Fastify preHandler that remembers <code>auth</code>.',
        f: ['tripfolio/apps/api/src/auth/otp-hash.ts', 'tripfolio/apps/api/src/http/session.ts'],
        code: 'const key = createHmac("sha256", authSecret).update("tripfolio:otp-hash:v1").digest();\nconst hash = (phoneE164, code) =>\n  PREFIX + createHmac("sha256", key).update(phoneE164 + ":" + code).digest("base64url");' },
      { p: 'buyer', k: 'used', h: 'One shared refresh, remembered at module level',
        x: 'In the buyer app, <code>inFlightRefresh</code> is a module-level variable. When ten API calls get a 401 at once, the first one starts a token refresh and stores the promise there. The other nine see it through the closure and wait on the same promise, so the refresh endpoint is called once, not ten times.',
        f: ['kanzPay_Buyer/lib/auth/refresh-access-token.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'A closure helper that nobody uses any more',
        x: '<code>runCronExclusive(name, fn)</code> returns a function that remembers <code>name</code> and <code>fn</code> and uses a shared <code>running</code> Set to skip a tick if the previous run is still going. A nice closure, but the docs say every cron uses it and the code no longer does (the DB lease replaced it). Delete it or update the docs.',
        f: ['kanzPay_Backend/src/common/cron-guard.ts', 'kanzPay_Backend/docs/CRONS.md'] }
    ],
    say: 'I lean on closures for private state: TripFolio\'s OTP hasher keeps its derived key inside a closure, and the KanzPay buyer app keeps one in-flight refresh promise so parallel 401s share a single refresh.'
  },
  { // Hoisting and the TDZ
    items: [
      { p: 'kanzpay', k: 'used', h: 'Lazy imports to dodge circular-import TDZ errors',
        x: 'The webhook, seller and push modules import each other. With circular imports, one module can run before another has finished defining its <code>const</code>s, and you get "Cannot access X before initialization" (the temporal dead zone). KanzPay solves it with <code>await import(...)</code> inside functions (about 48 places), so the module is loaded only when called.',
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts'],
        code: 'const { clearDelinquencyAndRestore } =\n  await import("../seller/seller-enforcement.facade.js");' },
      { p: 'tripfolio', k: 'used', h: 'A let used before it gets its real value',
        x: 'In <code>server.ts</code>, auth needs a logger before Fastify exists. So <code>let appLog = console</code> is declared first, auth gets small arrow functions that read <code>appLog</code> when they run, and after <code>buildApp</code> the code sets <code>appLog = app.log</code>. Because the arrows read the variable at call time, later logs go to Fastify\'s logger.',
        f: ['tripfolio/apps/api/src/server.ts'] }
    ],
    say: 'Hoisting showed up for me as circular imports in KanzPay: a const read before its module finished loading throws a TDZ error, so we load those modules lazily with dynamic import inside the function.'
  },
  { // "this"
    items: [
      { p: 'auth', k: 'used', h: 'Arrow methods so Express keeps the right this',
        x: 'oxy-auth\'s <code>AuthController</code> is a class, and routes pass <code>controller.requestOtp</code> straight to Express. A normal method would lose <code>this</code> when Express calls it as a plain function. They are written as arrow properties (<code>requestOtp = async (req, res) =&gt; {...}</code>), so <code>this.services</code> still works.',
        f: ['oxy-auth/src/http/controllers/auth.controller.ts', 'oxy-auth/src/http/routes/auth.routes.ts'],
        code: 'export class AuthController {\n  requestOtp = async (req, res) => {\n    const result = await this.services.auth.requestOtp(...);\n  };\n}' },
      { p: 'tripfolio', k: 'used', h: 'Classes only where there are two implementations',
        x: 'TripFolio uses classes only for SMS senders: <code>Msg91OtpSender</code> and <code>ConsoleOtpSender</code> both implement <code>OtpSmsSender</code> and use private fields like <code>this.#cfg</code>. They are always called as <code>sms.sendOtp(...)</code>, so <code>this</code> is the sender. Everything else is factories and closures, where <code>this</code> never comes up.',
        f: ['tripfolio/apps/api/src/auth/sms/msg91.ts', 'tripfolio/apps/api/src/auth/sms/console.ts'] }
    ],
    say: 'In oxy-auth the controllers are classes passed to Express as callbacks, so they are defined as arrow properties; otherwise this would be undefined when Express calls them.'
  }
]);

U('js-promises', [
  { // What a Promise is
    items: [
      { p: 'safegold', k: 'used', h: 'An unclear result is not a failure',
        x: 'When safegold-service confirms a gold buy, the call to SafeGold returns a Promise. If it <b>rejects</b> because of a timeout or a network error, we do not know if the buy happened. So the catch block asks SafeGold for the final order status: success means finish the buy, failed means refund, still pending or status call failed means leave it <code>PENDING</code>. "Do not false-refund."',
        flow: ['buyGoldConfirm', 'SafeGold buy-confirm', 'timeout?', 'order status check', 'COMPLETED / refund / PENDING'],
        f: ['safegold/apps/safegold-service/src/services/gold-buy.service.ts', 'safegold/apps/safegold-service/src/services/safegold-confirm-status.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'A Promise that can stay pending forever',
        x: '<code>callPaymentService</code> calls safegold-service with <code>fetch</code> but passes no <code>signal</code>. If safegold hangs, the Promise stays <b>pending</b> and so does the Express request (and, in a cron, the whole loop of payouts). Fix: <code>AbortSignal.timeout(ms)</code> on every call, shorter for reads than for writes.',
        f: ['kanzPay_Backend/src/services/payment/payment-requests.client.ts', 'kanzPay_Backend/src/services/payment/payment-service-http.ts'] },
      { p: 'tripfolio', k: 'used', h: 'A deliberate fire-and-forget Promise',
        x: 'After the OTP is stored, <code>sms.sendOtp()</code> is started but not awaited: <code>void sms.sendOtp(...).catch(...)</code>. The response returns fast and its timing does not reveal whether the SMS worked. The <code>.catch</code> is essential: without it a failed SMS would be an unhandled rejection and could crash Node.',
        f: ['tripfolio/apps/api/src/auth/auth.ts'] }
    ],
    say: 'In safegold-service a rejected confirm Promise does not mean the buy failed, so we check SafeGold\'s order status before deciding to refund; unknown stays pending.'
  },
  { // all, allSettled, race, any
    items: [
      { p: 'kanzpay', k: 'used', h: 'allSettled for push to many devices',
        x: 'A user can have several phones. <code>fcm-sender.ts</code> sends to all device tokens with <code>Promise.allSettled</code>, then counts successes and failures and removes dead tokens. With <code>Promise.all</code>, one expired token would reject the whole send.',
        f: ['kanzPay_Backend/src/services/push/fcm-sender.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Promise.all for due cron jobs, race for a time budget',
        x: '<code>dispatchDueCronJobs</code> runs every claimed job with <code>Promise.all</code>, and each job has its own try/catch, so one failing job cannot reject the others. The gift-estimate preview uses <code>Promise.race</code> against a timer: after <code>budgetMs</code> the request moves on without estimates. Note: race stops waiting but the real work keeps running.',
        f: ['kanzPay_Backend/src/modules/cron/cron-schedule.service.ts', 'kanzPay_Backend/src/modules/payments/payments.service.ts'] },
      { p: 'safegold', k: 'fix', h: 'race-based timeout around a refund',
        x: 'The outbox worker wraps each event in <code>withTimeout</code>, a <code>Promise.race</code>. After 20 s the row is marked FAILED, but a refund call that was slow keeps running. Next minute the row is picked again and can call the refund a second time. Fix: pass an AbortSignal into the work, and never auto-retry a money call whose result is unknown; check status first.',
        f: ['safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] }
    ],
    say: 'I pick the combinator by failure semantics: allSettled for KanzPay push fan-out so one bad token does not fail the batch, all with per-item catch for cron jobs, and I remember that race only stops waiting, it does not cancel.'
  },
  { // How .catch recovers a chain
    items: [
      { p: 'kanzpay', k: 'used', h: 'Catch to recover, rethrow to keep it failed',
        x: 'In the <code>payment.success</code> webhook, push notifications run first with <code>.catch(log)</code>. The catch returns nothing, so the chain is <b>recovered</b> and the code goes on to the commission logic. That logic is in a try/catch that logs and then <b>throws again</b>, so the webhook fails, returns non-2xx, and SafeGold retries. Same tool, two opposite choices.',
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts'],
        code: 'await notifyPaymentCompletedParties(payload).catch((err) => {\n  console.error("notifications failed:", err);\n});\ntry {\n  await handlePaymentSuccessBusinessLogic(payload);\n} catch (err) {\n  console.error("business logic failed:", err);\n  throw err;\n}' },
      { p: 'safegold', k: 'used', h: 'Background balance sync that can fail quietly',
        x: 'After a gold buy completes, <code>userService.syncUserBalance(appUserId).catch(...)</code> runs without await. If it fails, the catch logs it and the buy still succeeds. The balance is refreshed again later, so swallowing this error is safe.',
        f: ['safegold/apps/safegold-service/src/services/gold-buy.service.ts'] }
    ],
    say: 'In the KanzPay webhook I recover from push failures with catch so they never block the money logic, but I rethrow business-logic errors so the webhook returns non-2xx and SafeGold redelivers.'
  },
  { // try, catch, finally and return
    items: [
      { p: 'kanzpay', k: 'used', h: 'finally to clean up a timer and a map',
        x: 'The oxy-auth client starts a 5-second timer with <code>setTimeout</code> and clears it in every path. The single-flight cache does <code>finally { inflight.delete(key) }</code>, so the "in progress" entry is removed whether the load worked or threw. No return inside finally, so results are not overwritten.',
        f: ['kanzPay_Backend/src/services/oxy-auth-client.ts', 'kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Always close the pool, even if a migration fails',
        x: '<code>runMigrations</code> opens a pool with one connection, runs the migrations in <code>try</code> and closes the pool in <code>finally</code>. If a migration throws, the error still reaches the caller, and the connection is not left open.',
        f: ['tripfolio/packages/db/src/migrate.ts'],
        code: 'const { db, pool } = createDb(connectionString, { max: 1 });\ntry {\n  await migrate(db, { migrationsFolder: MIGRATIONS_DIR });\n} finally {\n  await pool.end();\n}' },
      { p: 'safegold', k: 'used', h: 'Reset a running flag in finally',
        x: 'The outbox worker sets <code>outboxRunning = true</code> at the start of a tick and resets it in <code>finally</code>. If any event throws, the flag still resets, so the next tick is not blocked forever.',
        f: ['safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] }
    ],
    say: 'I use finally only for cleanup: TripFolio\'s migration runner closes its pool there, and KanzPay\'s cache removes the in-flight entry there, so a thrown error never leaves resources or stale state behind.'
  }
]);

U('js-loop', [
  { // The big picture
    items: [
      { p: 'safegold', k: 'used', h: 'Measuring how busy the event loop is',
        x: 'safegold-service has an event-loop lag probe. Every second it notes the time and schedules a callback with <code>setImmediate</code>. If that callback runs 50 ms or more late, the call stack was busy and every request was waiting, so it logs <code>event-loop lag=Nms</code>. It was added while chasing nginx 502/504 errors under load.',
        f: ['safegold/apps/safegold-service/src/utils/request-debug.ts', 'safegold/apps/safegold-service/docs/ops-pinpoint-504.md'],
        code: 'setInterval(() => {\n  const scheduled = Date.now();\n  setImmediate(() => {\n    const lag = Date.now() - scheduled;\n    if (lag >= 50) console.warn("event-loop lag=" + lag + "ms");\n  });\n}, 1000).unref();' },
      { p: 'kanzpay', k: 'used', h: 'Crons, webhooks and HTTP share one loop',
        x: 'In the KanzPay API, <code>node-cron</code> fires every minute and calls <code>void dispatchDueCronJobs()</code>. That callback joins the same queue as HTTP requests and webhooks. While a cron is waiting on the database, requests still run; but any synchronous heavy step in a cron delays everyone.',
        f: ['kanzPay_Backend/src/modules/cron/cron-schedule.service.ts', 'kanzPay_Backend/src/server.ts'] }
    ],
    say: 'In safegold-service we added an event-loop lag probe, a setImmediate scheduled every second that logs when it runs late, which told us whether 504s came from a busy loop or from a slow upstream.'
  },
  { // Microtasks vs macrotasks
    items: [
      { p: 'kanzpay', k: 'used', h: 'Register the in-flight promise before the first await',
        x: 'In <code>loadWithCoalescedTtlCache</code>, the code creates the promise and calls <code>inflight.set(key, run)</code> <b>synchronously</b>, before any <code>await</code>. Code after an <code>await</code> runs later as a microtask, and by then other requests may already be running. Because the map is filled in the synchronous part, the next request for the same key always finds it and shares the same load.',
        f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts'] },
      { p: 'food', k: 'used', h: 'Async results that finish in the wrong order',
        x: 'A Food buyer screen can send track, untrack, track quickly. Each one awaits a DB lookup, and the lookups can finish in any order. The socket handler keeps a <code>generation</code> number per order: untrack increases it, and a track whose generation changed while it was awaiting is ignored. That stops a late callback from undoing a newer action.',
        f: ['Food_app_APIs/src/shared/services/socket.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Tests wait for a fire-and-forget SMS',
        x: 'Because <code>sendOTP</code> starts the SMS without awaiting, the code is not in the fake sender yet when the HTTP response arrives. The test helper <code>waitForCode</code> loops, each time awaiting a 10 ms <code>setTimeout</code> (a macrotask), until the code appears.',
        f: ['tripfolio/apps/api/test/helpers.ts'] }
    ],
    say: 'Ordering matters in real code: in KanzPay\'s single-flight cache the in-flight promise is registered synchronously before any await, so concurrent requests are guaranteed to find it and share one upstream call.'
  },
  { // Browser vs Node
    items: [
      { p: 'buyer', k: 'used', h: 'Too much main-thread work crashed the iOS WebView',
        x: 'The buyer app runs inside a Capacitor WebView. A <code>MutationObserver</code> called the native StatusBar on every DOM change during React hydration. That flooded the bridge, the main thread hung for about a second, and iOS killed the WebView in a loop. The fix was a 200 ms debounce. In the browser the main thread also paints, so busy JavaScript freezes the screen.',
        f: ['kanzPay_Buyer/components/providers/status-bar-sync.tsx'] },
      { p: 'kanzpay', k: 'used', h: 'Node side: phases, not painting',
        x: 'On the server there is no rendering step. KanzPay\'s work runs in Node\'s phases: timers (cron ticks, timeouts), poll (HTTP and DB results), check (<code>setImmediate</code>). The microtask rule is the same as in the browser.',
        f: ['kanzPay_Backend/src/server.ts'] }
    ],
    say: 'I have seen the browser side too: in the KanzPay buyer app, unthrottled StatusBar calls on every DOM mutation hung the WebView main thread on iOS, and a 200 ms debounce fixed it.'
  }
]);

U('js-async-patterns', [
  { // Sequential vs concurrent
    items: [
      { p: 'kanzpay', k: 'fix', h: 'Billing every seller one by one',
        x: 'The daily commission cron <code>runSellerCommissionBilling</code> loads all seller profiles and loops with <code>for...of</code> + <code>await</code>. For each seller it reads ledgers, mints a token and calls safegold-service. Sequential is safe and gentle on safegold, but the run grows with every new seller and can pass the 20-minute cron lease. Better: page through sellers and process a few at a time (a concurrency limit).',
        f: ['kanzPay_Backend/src/modules/seller/seller-commission.cron.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Sequential on purpose inside a transaction',
        x: 'In <code>reserveSend</code> the queries run one after another, with the comment "Sequential: a transaction holds one connection". A Postgres transaction lives on one connection, which runs one query at a time, so <code>Promise.all</code> would not be faster and the order matters (locks first, then reads, then insert).',
        f: ['tripfolio/apps/api/src/auth/otp-guard.ts'] },
      { p: 'safegold', k: 'could', h: 'Run the independent parts of a quote together',
        x: '<code>buyGoldVerify</code> waits for the live price, then the fee, then SafeGold\'s verify. Verify needs the price, so that order is fixed. But any lookups that do not depend on each other (rail fee config, user checks) can start together with <code>Promise.all</code> to cut a few round trips.',
        f: ['safegold/apps/safegold-service/src/services/gold-buy.service.ts'] }
    ],
    say: 'I choose sequential when steps depend on each other or share one connection, like TripFolio\'s OTP transaction, and I would make KanzPay\'s seller billing cron concurrent with a small limit because it currently grows linearly with sellers.'
  },
  { // One at a time, stop on failure
    items: [
      { p: 'tripfolio', k: 'used', h: 'Migrations: in order, stop at the first error',
        x: 'At container start, <code>runMigrations</code> applies the SQL files 0000 to 0003 in order. If one fails, it stops and the error is thrown, so the app does not start on a half-migrated database. That is the "run one at a time and stop on failure" pattern, done by Drizzle\'s migrator.',
        f: ['tripfolio/packages/db/src/migrate.ts', 'tripfolio/apps/api/Dockerfile'] },
      { p: 'kanzpay', k: 'used', h: 'All DB steps first, HTTP after',
        x: 'Overdue-commission recovery runs as two phases. Phase 1 does every balance write in one database transaction: if any step fails, everything rolls back. Only after commit does Phase 2 call safegold-service to reissue the invoice, which is safe to retry. No network call while holding row locks.',
        f: ['kanzPay_Backend/src/modules/seller/seller-commission-recovery.service.ts'] }
    ],
    say: 'For must-all-succeed steps I stop on the first failure: in KanzPay\'s commission recovery all balance writes happen in one transaction that rolls back on any error, and the HTTP reissue runs only after commit.'
  },
  { // Continue even if a job fails
    items: [
      { p: 'kanzpay', k: 'used', h: 'One seller\'s failure does not stop billing',
        x: 'Inside the billing loop, each seller is wrapped in its own <code>try/catch</code>. A failure is logged with the seller id and the loop goes on, so one bad seller cannot block invoices for everyone else. The custody payout cron does the same per ledger.',
        f: ['kanzPay_Backend/src/modules/seller/seller-commission.cron.ts', 'kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
      { p: 'kanzpay', k: 'could', h: 'Return a report, not only logs',
        x: 'Today failures are only in log lines, and the cron row just says <code>ok</code>. Collecting an allSettled-style list (<code>{ sellerId, status, reason }</code>) and saving the counts to <code>last_error</code> would let the admin cron screen show "48 billed, 2 failed".',
        f: ['kanzPay_Backend/src/modules/cron/cron-schedule.service.ts'] }
    ],
    say: 'Our KanzPay billing cron isolates each seller in its own try/catch so one failure does not block the rest; next I would return per-seller outcomes so failures are visible, not only logged.'
  },
  { // Max 3 at a time
    items: [
      { p: 'safegold', k: 'could', h: 'The outbox is limited to 2 events a minute',
        x: 'The safegold worker claims a batch of <code>OUTBOX_BATCH_SIZE</code> (2 in production) every minute and processes them one by one. That is about 120 events per hour, which can back up during a burst of payments. A worker pool of 3 pulling from the claimed list (the pattern in this lesson), and looping until the queue is empty, would clear it much faster while still not flooding KanzPay.',
        f: ['safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts', 'safegold/ecosystem.config.cjs'] },
      { p: 'kanzpay', k: 'could', h: 'Billing with a limit of 3 to 5 sellers',
        x: 'The seller billing and payout crons call safegold-service per seller. With a limit of 3 to 5 in flight, the run is several times shorter but safegold never sees more than 5 extra calls at once.',
        code: 'let next = 0;\nasync function worker() {\n  while (next < sellers.length) {\n    const seller = sellers[next];\n    next = next + 1;\n    await billOneSeller(seller);\n  }\n}\nawait Promise.all([worker(), worker(), worker()]);' },
      { p: 'tripfolio', k: 'could', h: 'Media worker concurrency',
        x: 'ADR-0012 plans a pg-boss worker that makes thumbnails with sharp. Each job is CPU and memory heavy, so it should run with a fixed small concurrency (around the number of cores), not "as many as arrive".',
        f: ['tripfolio/docs/adr/0012-media-limits-and-pipeline.md'] }
    ],
    say: 'safegold-service\'s outbox processes two events a minute sequentially, so I would use a small worker pool with a concurrency of three and loop until empty, which raises throughput without overloading the consumers.'
  },
  { // Retry and timeout
    items: [
      { p: 'kanzpay', k: 'used', h: 'Zoho: retry with backoff and jitter',
        x: 'The Zoho Desk client retries up to 2 times only on 429, 502, 503 and 504, waiting <code>300 * 2 ** attempt</code> ms plus a little random jitter. Support tickets are safe to retry, and only errors that may go away are retried.',
        f: ['kanzPay_Backend/src/services/zoho/zoho-desk.client.ts'],
        code: 'if (isRetryableStatus(response.status) && attempt < MAX_RETRIES) {\n  await sleep(300 * 2 ** attempt + Math.floor(Math.random() * 100));\n  continue;\n}' },
      { p: 'kanzpay', k: 'fix', h: 'A payout retry with a new key can pay twice',
        x: 'If a Lean payout call through safegold fails or times out, the payout is marked FAILED and the next cron run retries with a <b>new</b> idempotency key: <code>cron:ledger:&lt;id&gt;:&lt;Date.now()&gt;</code>. But a timeout does not mean Lean did not pay. With a new key nobody can dedupe it. Fix: treat timeouts as UNKNOWN, check status by <code>clientReferenceId</code>, and reuse the same key.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'SMS errors know they are retryable, nothing retries',
        x: 'The MSG91 adapter has a 5 s timeout (<code>AbortSignal.timeout</code>) and throws <code>SmsDeliveryError</code> with <code>retryable: true</code> for network errors and 5xx. But the send is fire-and-forget, so nothing retries. Planned fix: a pg-boss job with 2 to 3 retries and backoff, then a second provider.',
        f: ['tripfolio/apps/api/src/auth/sms/msg91.ts', 'tripfolio/apps/api/src/auth/sms/types.ts'] }
    ],
    say: 'I only retry transient errors on safe operations, like KanzPay\'s Zoho client with exponential backoff and jitter; for money I learned that a timeout is unknown, so a payout retry must reuse the same idempotency key after a status check.'
  }
]);

U('js-objects', [
  { // Shallow copy vs deep copy
    items: [
      { p: 'tripfolio', k: 'used', h: 'Copy every level you change',
        x: 'In Better Auth\'s before-hook, TripFolio replaces the phone with its normalised E.164 form. It does not mutate the request. It builds a new object and also a new <code>body</code>: <code>{ ...ctx, body: { ...ctx.body, phoneNumber: phone } }</code>. A shallow <code>{ ...ctx }</code> alone would still share the old <code>body</code> object, so changing it would change the original too.',
        f: ['tripfolio/apps/api/src/auth/auth.ts'],
        code: 'return { context: { ...ctx, body: { ...ctx.body, phoneNumber: phone } } };' },
      { p: 'auth', k: 'used', h: 'Spread order decides who wins',
        x: 'oxy-auth\'s <code>TokenService.sign</code> builds the JWT payload as <code>{ ...customClaims, ...payload }</code>. Later keys overwrite earlier ones, so a caller\'s custom claim can never replace the real <code>sub</code> or <code>role</code>. Note this is still a shallow copy: nested objects are shared.',
        f: ['oxy-auth/src/services/token-service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Freeze a copy of the config on every ledger row',
        x: 'When a sale earns commission, KanzPay stores a <code>config_snapshot</code> (plan tier, rate tier, buy rate, gold share and rounding band ids) plus every rate on the <code>seller_commission_ledgers</code> row. It is a copy, not a reference to the live config, so an admin changing rates later never rewrites history.',
        f: ['kanzPay_Backend/src/db/app/seller-commission-ledgers.ts', 'kanzPay_Backend/src/modules/seller/commission-accrual.service.ts'] }
    ],
    say: 'In TripFolio\'s auth hooks I copy each nested level I change instead of mutating the request, and in KanzPay we store a frozen copy of the commission config on every ledger row so later edits never change past numbers.'
  },
  { // Debounce
    items: [
      { p: 'buyer', k: 'used', h: 'Debounced fee and search calls',
        x: 'The buyer app has a <code>useDebouncedValue</code> hook: every change clears the old timer and starts a new one, so the value updates only after typing stops. The gold service-fee lookup waits 400 ms after the user stops typing an amount; transaction history search waits 300 ms. Without it, every keystroke would be an API call to safegold-service.',
        f: ['kanzPay_Buyer/lib/hooks/use-debounced-value.ts', 'kanzPay_Buyer/components/features/gold/use-service-fee.ts', 'kanzPay_Buyer/components/features/payments/transaction-history-panel.tsx'],
        code: 'useEffect(() => {\n  const id = window.setTimeout(() => setDebounced(value), delayMs);\n  return () => window.clearTimeout(id);\n}, [value, delayMs]);' },
      { p: 'food', k: 'used', h: 'Admin order search waits for a pause',
        x: 'The Food admin orders page gets every keystroke from the table filter and debounces it before it becomes a request, so the orders API is called once per pause, not once per letter.',
        f: ['Food_app_admin/client/src/pages/orders.tsx'] }
    ],
    say: 'In the KanzPay buyer app we debounce the gold fee lookup by 400 ms and search by 300 ms through one small hook, which cut keystroke-driven calls to the gold service to one per pause.'
  },
  { // Throttle
    items: [
      { p: 'buyer', k: 'used', h: 'Push token sync at most once a minute',
        x: 'When the app resumes, the OS fires focus and visibility events in bursts, and each would re-send the FCM token. <code>syncPushRegistration</code> remembers <code>lastSyncAt</code> and skips calls within <code>SYNC_MIN_INTERVAL_MS</code> (60 s), and shares one in-flight promise. That is a throttle: a steady maximum rate, no matter how many events.',
        f: ['kanzPay_Buyer/lib/push/sync-push-registration.ts'],
        code: 'if (syncInFlight) return syncInFlight;\nif (lastSyncAt && Date.now() - lastSyncAt < SYNC_MIN_INTERVAL_MS) return;' },
      { p: 'food', k: 'could', h: 'Throttle driver location broadcasts',
        x: 'Every <code>location:update</code> from a driver is relayed straight to the buyer room. A phone can send many GPS points per second. Throttling to one broadcast every 2 to 3 seconds per order (keep the latest point) would cut socket traffic a lot with no visible loss on the map.',
        f: ['Food_app_APIs/src/shared/services/socket.ts'] }
    ],
    say: 'In the buyer app we throttle FCM token re-sync to once a minute because resume events come in bursts; in the Food app I would throttle driver location broadcasts to one every couple of seconds per order.'
  }
]);

U('node-runtime', [
  { // Is Node single-threaded?
    items: [
      { p: 'kanzpay', k: 'used', h: 'One JS thread, plus a 4-thread helper pool',
        x: 'All KanzPay route code runs on one main thread. Calls to safegold-service, oxy-auth and Postgres are network I/O: the OS watches the sockets, no extra threads. But <code>sharp</code> (QR PNGs, KYB images), file reads, <code>dns.lookup</code> and some crypto share libuv\'s thread pool of 4. <code>UV_THREADPOOL_SIZE</code> is not set, so a burst of image work can make DNS lookups and file reads wait. Note <code>bcryptjs</code> does not use the pool at all: it is plain JS on the main thread.',
        f: ['kanzPay_Backend/src/modules/seller/seller-buyer-app-qr.service.ts', 'kanzPay_Backend/src/utils/hash.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Node 22 running TypeScript directly',
        x: 'TripFolio\'s API runs as <code>node apps/api/src/server.ts</code>: Node 22 strips the types at load time, no build step. Still one process, one main thread, one event loop. <code>erasableSyntaxOnly</code> in tsconfig bans TypeScript features (enums, namespaces) that would need real compiling.',
        f: ['tripfolio/apps/api/Dockerfile', 'tripfolio/apps/api/package.json'] }
    ],
    say: 'Node runs my JavaScript on one thread; in KanzPay network calls cost no threads, but sharp, file and DNS work share libuv\'s four-thread pool, and pure-JS bcrypt runs on the main thread, which is where our real contention is.'
  },
  { // The six phases
    items: [
      { p: 'kanzpay', k: 'used', h: 'Where KanzPay\'s work lands in the loop',
        x: 'Timers phase: <code>node-cron</code>\'s minute tick and every <code>setTimeout</code> (like the 5 s oxy-auth timeout). Poll phase: incoming HTTP requests, webhook bodies, Postgres and safegold responses. Close phase: sockets closing during <code>server.close()</code> on SIGTERM. Microtasks (code after <code>await</code>) run between every one of these callbacks.',
        f: ['kanzPay_Backend/src/server.ts', 'kanzPay_Backend/src/modules/cron/cron-schedule.service.ts'] },
      { p: 'food', k: 'fix', h: 'Driver offer expiry lives only in a timer',
        x: 'When the Food app offers an order to a driver, the expiry is an in-memory <code>setTimeout(...).unref()</code>. It runs in the timers phase of <b>this</b> process. If the process restarts, the timer is gone. Sweep crons are the backstop. Better: store <code>expires_at</code> in the database and let one sweep (or a delayed job) own it.',
        f: ['Food_app_APIs/src/modules/orders/services/dispatch.service.ts'] }
    ],
    say: 'In KanzPay the cron tick and our timeouts run in the timers phase while requests and DB results run in poll; in the Food app we learned that a setTimeout is not durable, so dispatch expiry needs a database-backed sweep.'
  },
  { // setTimeout vs setImmediate vs nextTick
    items: [
      { p: 'safegold', k: 'used', h: 'setImmediate inside a timer as a lag meter',
        x: 'The lag probe calls <code>setImmediate</code> from inside a <code>setInterval</code> callback. From the timers phase, the immediate runs in the check phase of the same loop turn, so on a healthy process the gap is near 0 ms. A large gap means something blocked the loop in between.',
        f: ['safegold/apps/safegold-service/src/utils/request-debug.ts'] },
      { p: 'kanzpay', k: 'used', h: 'unref so a timer does not keep Node alive',
        x: 'On SIGTERM, KanzPay calls <code>server.close()</code> and sets a 30 s "force exit" timer with <code>.unref()</code>. Unref means "do not keep the process alive just for this timer": if everything else finishes first, Node exits normally without waiting 30 s.',
        f: ['kanzPay_Backend/src/server.ts'],
        code: 'setTimeout(() => {\n  process.exit(1);\n}, 30_000).unref();' }
    ],
    say: 'I used setImmediate from a timer callback in safegold-service as a cheap event-loop lag meter, and unref on our shutdown force-exit timer so it never delays a clean exit.'
  },
  { // Why Node is good at I/O and bad at CPU
    items: [
      { p: 'safegold', k: 'used', h: 'The 502/504 incident and the API/worker split',
        x: 'Under load, KanzPay saw nginx 504 HTML pages from safegold-service. Outbox jobs, crons and slow SafeGold calls shared the API process\'s event loop and DB pool with user requests, plus one unscoped query did a full scan. Fixes: a separate worker process (<code>PROCESS_ROLE</code>), a 30 s <code>statement_timeout</code>, per-event outbox timeouts, the lag probe and a runbook.',
        flow: ['KanzPay API', 'nginx', 'safegold API (busy loop)', 'outbox + crons', 'Postgres pool'],
        f: ['safegold/DEPLOY_EC2.md', 'safegold/apps/safegold-service/docs/ops-pinpoint-504.md', 'safegold/ecosystem.config.cjs'] },
      { p: 'kanzpay', k: 'fix', h: 'Statement PDFs on the request thread',
        x: 'The seller statement PDF is laid out by pdfkit inside the request, on the main thread. A long statement keeps the CPU busy and every payment request waits. Fix: a worker thread, or generate it in a job and send a link.',
        f: ['kanzPay_Backend/src/modules/payments/statement-pdf.service.ts'] },
      { p: 'tripfolio', k: 'used', h: 'A rule written before the problem exists',
        x: 'TripFolio\'s API rules say long work (media processing, PDF, AI) must go to a pg-boss job queue, never inline in a request. The API stays an I/O-only service, which is what Node is best at.',
        f: ['tripfolio/.claude/rules/api.md'] }
    ],
    say: 'We had a real incident in safegold-service where outbox and cron work on the API event loop contributed to nginx 504s; splitting API and worker processes and adding statement timeouts fixed it, and that is why TripFolio\'s rules ban heavy work inside requests.'
  }
]);

U('node-scaling', [
  { // Processes vs threads
    items: [
      { p: 'kanzpay', k: 'fix', h: 'State in process memory blocks a second instance',
        x: 'KanzPay runs one process, so it uses roughly one core for JavaScript. Adding a second process sounds easy, but some state lives in process memory: OTP and PIN rate-limit counters (<code>express-rate-limit</code> MemoryStore), the 10-second device-session cache and the L1 cache. With two processes, each gets its own budget and its own stale copies. The docs say it plainly: "Multi-replica shared Redis limits are not wired yet."',
        f: ['kanzPay_Backend/docs/otp-send-rate-limits.md', 'kanzPay_Backend/src/common/otp-send-rate-limit.ts', 'kanzPay_Backend/src/modules/auth/device-session/device-session.service.ts'] },
      { p: 'safegold', k: 'used', h: 'Separate processes, separate memory',
        x: 'safegold\'s two API processes each have their own rates cache, PSP health snapshot (refreshed every 5 s) and rate-limit counters. That is acceptable for caches, but it means the global rate limit is effectively doubled. Shared truth (breaker state, cron leases, outbox) is kept in Postgres instead.',
        f: ['safegold/ecosystem.config.cjs', 'safegold/apps/safegold-service/src/services/psp-health.service.ts'] }
    ],
    say: 'Before scaling KanzPay to more processes, I would move rate limits and session caches to Redis, because each Node process has its own memory and today\'s limits would silently multiply.'
  },
  { // Cluster and PM2
    items: [
      { p: 'safegold', k: 'used', h: 'PM2 cluster for the API, fork for the worker',
        x: '<code>ecosystem.config.cjs</code> starts <code>safegold-api</code> in cluster mode with <code>PM2_API_INSTANCES</code> processes (default 2) sharing port 3001, and one <code>safegold-worker</code> in fork mode. Each has <code>max_memory_restart: 512M</code>, so a leaking process is restarted, and a <code>kill_timeout</code> to finish requests on shutdown. Each API process gets its own small DB pool (8) so the total stays under the pooler limit.',
        f: ['safegold/ecosystem.config.cjs', 'safegold/Dockerfile'] },
      { p: 'food', k: 'fix', h: 'Two Food API copies would break sockets and settlement',
        x: 'The Food API is one process with Socket.IO and 13 crons. Socket.IO has no Redis adapter, so with two processes an <code>order:new</code> emitted on one would not reach a kitchen connected to the other. And the daily settlement guard is an in-process flag (<code>settlementRunning</code>), so every copy would run settlement. Fix before clustering: <code>@socket.io/redis-adapter</code> with sticky sessions, and a DB lease for crons.',
        f: ['Food_app_APIs/src/shared/services/socket.ts', 'Food_app_APIs/src/shared/services/cron-service.ts'] }
    ],
    say: 'safegold-service runs a PM2 cluster of API processes plus a single forked worker with memory-based restarts; in the Food app I would not cluster until sockets use a Redis adapter and crons use a database lease.'
  },
  { // Worker threads
    items: [
      { p: 'kanzpay', k: 'could', h: 'A small thread pool for PDFs and QR codes',
        x: 'Statement and receipt PDFs (pdfkit) and QR generation run on the main thread. A pool of worker threads (for example with piscina) would take the PDF data, build the file on another thread and post back the Buffer. The API thread keeps answering payment calls meanwhile. DB and HTTP calls stay on the main thread: they are not CPU work.',
        f: ['kanzPay_Backend/src/modules/payments/statement-pdf.service.ts', 'kanzPay_Backend/src/modules/payments/receipt-pdf.service.ts'] },
      { p: 'food', k: 'could', h: 'Menu PDF rendering in a worker thread',
        x: 'The Food menu-scan path renders PDF pages to images with pdfjs-dist on the main thread, the same thread that pushes live order events. Moving that one function to a worker thread is a small change with a big effect on socket latency during a scan.',
        f: ['Food_app_APIs/src/shared/services/pdf-to-images.ts'] }
    ],
    say: 'For short CPU bursts like KanzPay\'s statement PDFs I would use a worker-thread pool, so the request still returns the file but the main thread keeps serving payments.'
  },
  { // A separate background job service
    items: [
      { p: 'safegold', k: 'used', h: 'The worker process is the job service',
        x: 'safegold-service already moved its background work out of the API: the worker process runs the outbox (refunds, webhook fan-out to KanzPay), crons and PSP probes. A Postgres table is the queue: rows are claimed with <code>FOR UPDATE SKIP LOCKED</code>, so even two workers would not take the same row.',
        f: ['safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts', 'safegold/apps/safegold-service/src/repositories/outbox-events.repository.ts'] },
      { p: 'kanzpay', k: 'could', h: 'Crons and webhook work out of the API process',
        x: 'All KanzPay crons (billing, payouts, data purge) run inside the API process. The internal review proposes a BullMQ worker on the existing Redis. Simplest first step: the same Docker image started with a different command that only runs the cron dispatcher, plus a lease heartbeat for long jobs.',
        f: ['kanzPay_Backend/docs/CRITICS IMPLEMENTATION SUGGECTION.md', 'kanzPay_Backend/src/modules/cron/cron-schedule.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'pg-boss worker on the same Postgres',
        x: 'ADR-0003 picks pg-boss (a job queue stored in Postgres) so TripFolio does not need Redis yet. First jobs: SMS sending with retries, media thumbnails, PDF trip reports, daily FX fetch. They run in a second Render service from the same image.',
        f: ['tripfolio/docs/adr/0003-fastify-drizzle-postgres.md', 'tripfolio/docs/adr/0012-media-limits-and-pipeline.md'] }
    ],
    say: 'safegold-service already runs background work in a separate worker process with a Postgres-backed outbox claimed by SKIP LOCKED; for KanzPay I would move crons to the same kind of worker so long jobs never touch API latency.'
  }
]);

U('node-streams', [
  { // What a stream is
    items: [
      { p: 'food', k: 'used', h: 'Seller statement PDF streamed straight to the response',
        x: 'The Food API\'s seller finance PDF creates a pdfkit document and calls <code>doc.pipe(res)</code>. pdfkit is a Readable stream, the HTTP response is a Writable stream, so each page goes to the client as it is produced. Memory stays flat no matter how many orders the statement has.',
        f: ['Food_app_APIs/src/modules/sellers/services/seller-finance-pdf.service.ts'],
        code: 'const doc = new PDFDocument({ size: "A4", margin: 48 });\nres.setHeader("Content-Type", "application/pdf");\ndoc.pipe(res);' },
      { p: 'kanzpay', k: 'fix', h: 'KanzPay collects the whole PDF in memory first',
        x: 'KanzPay\'s receipt and seller statement PDFs use the same pdfkit stream, but collect every chunk into an array and send <code>Buffer.concat(chunks)</code> at the end with a <code>Content-Length</code>. Fine for a one-page receipt, wasteful for a long statement: the whole file sits in memory and the first byte waits for the last page. Streaming like the Food app is the easy fix (you lose the exact Content-Length, which is acceptable).',
        f: ['kanzPay_Backend/src/modules/payments/statement-pdf.service.ts', 'kanzPay_Backend/src/modules/payments/receipt-pdf.service.ts'],
        code: 'doc.on("data", (chunk) => chunks.push(chunk));\ndoc.on("end", () => resolve(Buffer.concat(chunks)));' },
      { p: 'safegold', k: 'used', h: 'The SDK reads SafeGold responses chunk by chunk',
        x: 'The SafeGold SDK uses raw <code>https.request</code> (needed for the mTLS agent). The response is a stream: it pushes each <code>data</code> chunk into an array and joins them on <code>end</code> before decrypting. Buffering is right here because responses are small JSON and must be decrypted whole.',
        f: ['safegold/packages/safegold-sdk/src/http/SafeGoldHttpClient.ts'] }
    ],
    say: 'Our Food app streams seller statement PDFs with doc.pipe(res), while KanzPay buffers the whole PDF before sending, so switching KanzPay to streaming is a cheap memory and first-byte win for long statements.'
  },
  { // Backpressure
    items: [
      { p: 'kanzpay', k: 'could', h: 'Use pipeline for PDFs and KYC file previews',
        x: 'If KanzPay streams PDFs, use <code>stream.pipeline(doc, res)</code> instead of handling chunks by hand. When a slow mobile client cannot keep up, <code>res.write()</code> returns false and pipeline pauses pdfkit until <code>drain</code>. If the client disconnects, pipeline destroys the PDF stream too, so nothing keeps running for nobody. Same for the authenticated KYC document preview, which should stream bytes from storage to the seller app.',
        f: ['kanzPay_Backend/src/modules/payments/statement-pdf.service.ts', 'kanzPay_Backend/docs/seller-kyc-secure-document-view.md'],
        code: 'import { pipeline } from "node:stream/promises";\nawait pipeline(doc, res);' },
      { p: 'tripfolio', k: 'could', h: 'No brake on SMS sends',
        x: 'TripFolio starts each SMS with a fire-and-forget promise. If MSG91 slows down, promises pile up in memory with nothing pushing back on the senders. That is the same backpressure problem without streams. The planned pg-boss SMS job gives a natural brake: a fixed number of sends in flight, the rest wait in the table.',
        f: ['tripfolio/apps/api/src/auth/auth.ts'] }
    ],
    say: 'Backpressure is the reason I would use pipeline when streaming KanzPay PDFs: a slow phone pauses the producer, and a disconnect tears the whole chain down instead of leaking work.'
  },
  { // Processing a huge CSV upload
    items: [
      { p: 'food', k: 'fix', h: 'CSV export builds the whole file in memory',
        x: 'The Food admin finance routes answer <code>?format=csv</code> by loading all rows, building one big string with <code>toCsv</code> and calling <code>res.send</code>. Fine for a month of one seller, risky for a year of all sellers. Better: a cursor or paged query, write each row to the response with backpressure, or generate it as a background job and give a download link.',
        f: ['Food_app_admin/server/routes/fooyum-finance.ts', 'Food_app_admin/server/kanzpay/finance/query.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Uploads go through API memory',
        x: 'KYC files reach KanzPay as multer <code>memoryStorage</code> (15 MB) or base64 inside JSON (up to 25 MB), then are uploaded to Supabase Storage. Every byte sits in Node memory, sometimes twice. For big files the better path is a presigned upload straight to storage, then the API only checks the result.',
        f: ['kanzPay_Backend/src/modules/uploads/upload.router.ts', 'kanzPay_Backend/src/services/supabase/storage.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Bytes never touch the API (designed)',
        x: 'ADR-0012 designs media uploads so the app PUTs directly to Cloudflare R2 with a presigned URL. The API only creates the upload record and, later, a worker checks size and magic bytes and makes thumbnails. A future "import expenses from a bank CSV" would follow the same idea: upload to R2, then a job streams and parses it in batches.',
        f: ['tripfolio/docs/adr/0012-media-limits-and-pipeline.md'] }
    ],
    say: 'For big files I avoid passing bytes through the API: KanzPay today buffers KYC uploads in memory, and the TripFolio design uploads straight to R2 with presigned URLs and processes files in a background job.'
  }
]);

U('node-cancel', [
  { // What happens when the client disconnects
    items: [
      { p: 'safegold', k: 'used', h: 'Abort storms: the caller left, Node kept working',
        x: 'During the 504 investigation, safegold logs showed many requests "aborted" at about 20 s (KanzPay\'s caller gave up) and about 60 s (nginx\'s <code>proxy_read_timeout</code>). The handlers kept running anyway: zombie requests holding DB connections. The runbook warns that <code>statusCode: 200</code> on an aborted request "is a lie": Express sets 200 by default before the handler finishes.',
        flow: ['KanzPay API (gives up ~20s)', 'nginx (gives up ~60s)', 'safegold handler still running', 'DB pool slot held'],
        f: ['safegold/apps/safegold-service/docs/ops-pinpoint-504.md'] },
      { p: 'kanzpay', k: 'used', h: 'Client aborts reported as 499, not 500',
        x: 'KanzPay\'s error middleware recognises errors like "request aborted", <code>ECONNRESET</code> and <code>EPIPE</code> and reports them as <b>499</b> (client closed request) with code <code>CLIENT_ABORTED</code>. So a user closing the app does not page anyone as a server bug. It does not stop the work, it only labels it.',
        f: ['kanzPay_Backend/src/common/middlewares/error.middleware.ts'] }
    ],
    say: 'We saw zombie requests in safegold-service: KanzPay gave up at 20 seconds and nginx at 60, but our handlers kept running and holding pool connections, which is why I now treat a disconnect as a signal to stop read-only work.'
  },
  { // Detecting it in Express
    items: [
      { p: 'safegold', k: 'fix', h: 'Detects the disconnect, but only logs it',
        x: 'safegold\'s request-debug middleware listens to <code>res.on("close")</code> and checks <code>res.writableEnded</code>. If the response was not finished, it logs "response-closed-early". Detection is right. Next step: create an <code>AbortController</code> per request in that same listener, put its signal on <code>req</code>, and pass it to SafeGold and DB calls in read-only routes like balance and rates.',
        f: ['safegold/apps/safegold-service/src/middlewares/request-debug.middleware.ts'],
        code: 'res.on("close", () => {\n  if (res.writableEnded) return;\n  debugWarn(req.debugReqId, "response-closed-early", { path });\n  // next step: req.abortController.abort();\n});' },
      { p: 'kanzpay', k: 'could', h: 'Cancel the safegold call when the seller leaves',
        x: 'The seller home screen fires several list calls to safegold-service. If the Flutter app navigates away, those calls still run to the end. A middleware that aborts on early close, plus passing <code>req.signal</code> into <code>paymentServiceFetch</code> (it already accepts a <code>signal</code>), would free that work for GET routes only.',
        f: ['kanzPay_Backend/src/services/payment/payment-service-http.ts'] }
    ],
    say: 'safegold-service already detects early close with res.on close and writableEnded; the improvement I would make is to abort a per-request controller there and pass its signal to upstream reads.'
  },
  { // AbortController and AbortSignal
    items: [
      { p: 'kanzpay', k: 'used', h: 'Two styles of timeout in one codebase',
        x: 'Older code builds a timeout by hand: <code>new AbortController()</code>, <code>setTimeout(() =&gt; controller.abort(), 5000)</code>, pass <code>controller.signal</code> to fetch, <code>clearTimeout</code> afterwards, and turn an <code>AbortError</code> into a 503 "timed out" (oxy-auth client). Newer code uses one line: <code>AbortSignal.timeout(15_000)</code> (AML screening, partner document fetch).',
        f: ['kanzPay_Backend/src/services/oxy-auth-client.ts', 'kanzPay_Backend/src/services/aml/screen-person.ts', 'kanzPay_Backend/src/modules/partner-seller/partner-seller.service.ts'],
        code: 'const controller = new AbortController();\nconst timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);\nconst response = await fetch(url, { signal: controller.signal });\n// catch: err.name === "AbortError" -> 503 timed out' },
      { p: 'safegold', k: 'used', h: 'Hard 10 s limit per webhook delivery',
        x: 'When safegold-service delivers events to consumer apps (including KanzPay), each <code>fetch</code> has <code>signal: AbortSignal.timeout(10_000)</code>. A slow consumer cannot hold the worker forever; the attempt fails and is retried later.',
        f: ['safegold/apps/safegold-service/src/webhooks/gold.event.dispatcher.ts'] },
      { p: 'tripfolio', k: 'used', h: 'MSG91 call with a 5 s signal',
        x: 'The MSG91 adapter passes <code>AbortSignal.timeout(this.#cfg.timeoutMs)</code> (5 s by default) and turns a network or timeout error into a retryable <code>SmsDeliveryError</code>. The timeout is a constructor option so tests can change it.',
        f: ['tripfolio/apps/api/src/auth/sms/msg91.ts'] }
    ],
    say: 'In KanzPay we moved from hand-rolled AbortController plus setTimeout to AbortSignal.timeout for outbound calls, and the same pattern guards safegold\'s webhook deliveries at 10 seconds.'
  },
  { // Does it cancel DB queries?
    items: [
      { p: 'safegold', k: 'used', h: 'statement_timeout lets Postgres kill slow SQL',
        x: 'An AbortSignal cannot stop a running Postgres query. So safegold-service sets <code>statement_timeout</code> on its connections from <code>DATABASE_STATEMENT_TIMEOUT_MS</code> (30 s). Postgres itself cancels a runaway query and frees the pool slot, instead of holding it until nginx gives up at 60 s. It came from the incident where an unscoped guest query full-scanned.',
        f: ['safegold/apps/safegold-service/src/db/index.ts', 'safegold/CHANGELOG.md'] },
      { p: 'kanzpay', k: 'fix', h: 'KanzPay pools have no statement_timeout',
        x: 'KanzPay\'s two <code>pg</code> pools set <code>connectionTimeoutMillis</code> (10 s) but no <code>statement_timeout</code>. A slow query holds one of the 20 connections as long as it likes, and an aborted request does not stop it. Fix: set <code>statement_timeout</code> per pool (for example 10 to 15 s, longer for cron reports) and pass a signal down to stop further steps after a disconnect.',
        f: ['kanzPay_Backend/src/db/client.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Set a statement timeout before the ledger arrives',
        x: 'TripFolio\'s pool (<code>createDb</code>, max 10) has no statement timeout either. Today queries are tiny OTP and session lookups; once reports and balances are added, a <code>statement_timeout</code> on the pooled connection is cheap insurance.',
        f: ['tripfolio/packages/db/src/index.ts'] }
    ],
    say: 'AbortController does not stop a Postgres query, so in safegold-service we rely on a 30-second statement_timeout; KanzPay\'s pools still lack one, and adding it is on my list.'
  },
  { // Cancelled payment that already went through
    items: [
      { p: 'buyer', k: 'used', h: 'Same idempotency key on retry, recover after return',
        x: 'The buyer checkout keeps one idempotency key per pay attempt in <code>payAttemptIdempotencyKeyRef</code> and sends it as <code>x-idempotency-key</code>. If the app loses the response and the buyer taps again, safegold sees the same key and returns the same session, not a second one. The pending card checkout is saved locally, so after the PSP page or an app restart the app polls the session to learn the true result.',
        flow: ['Buyer taps Pay', 'same x-idempotency-key', 'KanzPay API', 'safegold session', 'poll session on return'],
        f: ['kanzPay_Buyer/components/features/payments/payment-checkout-screen.tsx', 'kanzPay_Buyer/lib/payments/pending-card-checkout.ts', 'kanzPay_Buyer/lib/payments/fetch-payment-session.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Payouts stay INITIATED until the bank confirms',
        x: 'When KanzPay asks Lean (via safegold) to pay a seller, it does not trust the immediate response. The payout stays <code>INITIATED</code> with <code>awaitingLeanWebhook</code> until a <code>merchant.payout.success</code> or <code>failed</code> webhook arrives. The weak spot is the retry path: on a timeout it marks FAILED and retries with a new key; it should stay UNKNOWN and check first.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts', 'kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts'] },
      { p: 'safegold', k: 'used', h: 'Paid after the gold quote expired: refund, do not ignore',
        x: 'A buyer can pay on the card page after the 7-minute window. When the PSP webhook arrives, <code>assertConfirmableBuy</code> sees the SafeGold quote has expired, so the money is real but the gold cannot be bought. The transaction moves to <code>SAFEGOLD_TIMEOUT</code> and a refund is queued in the outbox in the same DB transaction.',
        f: ['safegold/apps/safegold-service/src/services/gold-buy.service.ts', 'safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] }
    ],
    say: 'A cancel on the client is not a cancel at the PSP: the KanzPay buyer app reuses the same idempotency key and polls the session after return, and our payouts stay pending until the bank webhook confirms.'
  }
]);

UL('url-journey', {
  items: [
    { p: 'kanzpay', k: 'used', h: 'Step through a real KanzPay request',
      x: 'Use the lab with a buyer opening a payment link. DNS gives the load balancer\'s IP; TCP and TLS end at the balancer; it forwards plain HTTP to the KanzPay API on port 4000 (<code>trust proxy</code> 1); the API checks the JWT and device session, calls safegold-service (no timeout set on that call today) and Postgres, and returns the bill. Add up: each hop to safegold and the database is another round trip.',
      flow: ['Buyer app', 'DNS', 'Load balancer (TLS)', 'KanzPay API :4000', 'safegold-service', 'Postgres'],
      f: ['kanzPay_Backend/src/app.ts', 'kanzPay_Backend/src/common/middlewares/auth.middleware.ts', 'kanzPay_Backend/src/services/payment/payment-requests.client.ts'] },
    { p: 'safegold', k: 'used', h: 'Where the milliseconds went in the 504 incident',
      x: 'The safegold runbook reads timings like this lab: if nginx gives up at 60 s while the app is still mid-request, the time is inside Node or the DB, not the network. Each SafeGold call also pays a fresh mTLS handshake because keep-alive is off.',
      f: ['safegold/apps/safegold-service/docs/ops-pinpoint-504.md', 'safegold/packages/safegold-sdk/src/utils/mtlsAgent.ts'] },
    { p: 'tripfolio', k: 'used', h: 'TripFolio: edge, Fastify, one DB lookup',
      x: 'For <code>GET /v1/me</code>: Render\'s edge ends TLS, Fastify takes the real IP from exactly one proxy hop, <code>requireSession</code> looks up the session row in Neon (no cookie cache), and the API returns its own user shape.',
      flow: ['Client', 'Render edge (TLS)', 'Fastify API', 'Neon Postgres'],
      f: ['tripfolio/apps/api/src/app.ts', 'tripfolio/apps/api/src/http/session.ts'] }
  ],
  say: 'I can walk a real KanzPay payment link through every layer, DNS, TLS at the balancer, our API, safegold-service and Postgres, and point to where each round trip and timeout lives.'
});

UL('event-loop', {
  items: [
    { p: 'kanzpay', k: 'used', h: 'Predict the order in the single-flight cache',
      x: 'Trace <code>loadWithCoalescedTtlCache</code> in the lab: the synchronous part checks memory, creates the promise and stores it in <code>inflight</code>; the async IIFE then awaits Redis (a later callback); a second request arriving meanwhile finds the stored promise and awaits it; when the load settles, both continue as microtasks, and the <code>finally</code> removes the key.',
      f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts'] },
    { p: 'safegold', k: 'used', h: 'Timers phase, then check phase',
      x: 'The lag probe is a live example of the lab\'s queues: a <code>setInterval</code> callback (timer) schedules a <code>setImmediate</code> (check phase). On an idle loop the gap is ~0 ms; if the gap is 50 ms or more, something blocked the stack.',
      f: ['safegold/apps/safegold-service/src/utils/request-debug.ts'] }
  ],
  say: 'I relate event-loop puzzles to real code: in KanzPay\'s single-flight cache, registering the promise before the first await is what makes concurrent requests share one call.'
});

UL('block-loop', {
  items: [
    { p: 'kanzpay', k: 'fix', h: 'The KanzPay calls that would freeze this lab',
      x: 'In KanzPay the "slow CPU task" of the lab is real: pdfkit laying out a long seller statement, and <code>bcryptjs</code> hashing a PIN at 12 rounds in pure JS. While either runs, every payment request and webhook on that single process waits. Fix: native bcrypt or argon2, and a worker-thread pool or job for PDFs.',
      f: ['kanzPay_Backend/src/modules/payments/statement-pdf.service.ts', 'kanzPay_Backend/src/utils/hash.ts'] },
    { p: 'safegold', k: 'used', h: 'Moving work off the API loop fixed 504s',
      x: 'safegold-service split API and worker into separate PM2 processes after outbox and cron work on the API loop contributed to nginx 502/504s, and added a lag probe to see blocking directly.',
      f: ['safegold/ecosystem.config.cjs', 'safegold/DEPLOY_EC2.md'] },
    { p: 'food', k: 'could', h: 'Menu PDF scan in a worker thread',
      x: 'Rendering menu PDF pages with pdfjs-dist on the Food API thread delays live kitchen socket events. Exactly the lab\'s fix: run it in a worker thread.',
      f: ['Food_app_APIs/src/shared/services/pdf-to-images.ts'] }
  ],
  say: 'I have seen the lab\'s effect for real: in safegold-service background work on the API event loop contributed to 504s, and in KanzPay pure-JS bcrypt and PDF layout are the remaining blockers I would move off the main thread.'
});

UL('backpressure', {
  items: [
    { p: 'food', k: 'used', h: 'A stream that respects the slow consumer',
      x: 'The Food seller statement uses <code>doc.pipe(res)</code>. pipe pauses pdfkit when the response buffer is full and resumes on <code>drain</code>, exactly the tap-and-bucket of this lab.',
      f: ['Food_app_APIs/src/modules/sellers/services/seller-finance-pdf.service.ts'] },
    { p: 'kanzpay', k: 'fix', h: 'Buffering instead of streaming',
      x: 'KanzPay collects the whole PDF into memory (<code>Buffer.concat</code>) and holds uploads in memory with multer. No backpressure problem, because there is no stream, but memory grows with file size. <code>pipeline(doc, res)</code> and direct-to-storage uploads fix both.',
      f: ['kanzPay_Backend/src/modules/payments/receipt-pdf.service.ts', 'kanzPay_Backend/src/modules/uploads/upload.router.ts'] },
    { p: 'safegold', k: 'could', h: 'The outbox as a producer-consumer pair',
      x: 'Payments produce outbox rows faster than the worker consumes them during a burst (2 events per minute). The table is the buffer, so nothing is lost, but delay grows. Raising batch size or looping until empty is turning up the drain.',
      f: ['safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] }
  ],
  say: 'The Food app streams statement PDFs with pipe so a slow phone pauses the producer, while KanzPay buffers whole files in memory; I would switch KanzPay to pipeline and direct-to-storage uploads.'
});
