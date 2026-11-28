/* Distributed systems fundamentals (System design track).
   All explanations, metaphors and examples here are original. */

L('sd-estimation', {
  track: 'sd',
  title: 'Capacity planning: estimating like an engineer',
  why: 'Interviewers ask "how much storage per day?" or "how many servers?" to see if your design is grounded in numbers, not guesses.',
  topics: [
    {
      t: 'The handful of numbers worth memorising',
      k: 'A cook does not weigh every grain of rice. She knows one cup feeds two people. Engineers keep a few "cup sizes" in their head.',
      simple: [
        'Sizes go up by a thousand each step: <b>KB</b> (10³), <b>MB</b> (10⁶), <b>GB</b> (10⁹), <b>TB</b> (10¹²), <b>PB</b> (10¹⁵).',
        'A day has 86,400 seconds. Round it to <b>100,000</b> (10⁵). A month is about 2.5 million seconds; a year about 30 million.',
        'Typical sizes (rough): a chat message or a database row is around 100 bytes to 1 KB; a compressed photo 200 KB to 2 MB; one minute of HD streaming video tens of MB.',
        'Typical capacity (very rough, always measure): one simple app server handles hundreds to a few thousand requests a second; one Redis node around 100,000 simple operations a second; one well-tuned Postgres primary thousands of simple writes a second.'
      ],
      say: 'I round a day to 10⁵ seconds and use powers of ten so I can estimate in my head, then I sanity-check against rough per-machine capacities.',
      deep: {
        pic: 'Think of a wedding caterer. She does not count guests one by one; she knows roughly how many plates a table needs and how many tables a hall holds. Estimation is the same: a few reference numbers, multiplied quickly, are enough to decide "one kitchen or three?"',
        how: [
          'Write numbers in powers of ten: 3 million = 3 × 10⁶. Multiplying becomes adding exponents.',
          'Divide per-day numbers by 10⁵ to get per-second numbers.',
          'Peak traffic is usually 2 to 10 times the average; say which multiplier you assume.',
          'Always state assumptions out loud; the interviewer cares about the method more than the exact number.'
        ],
        ex: '10 million daily users, each doing 20 reads a day: 2 × 10⁸ reads/day ÷ 10⁵ = <b>2,000 reads/second</b> average, maybe 10,000 at peak. That needs a few app servers and a cache, not a hundred servers.',
        trade: ['Over-precision wastes interview time; under-estimation hides the real bottleneck. Aim for "right order of magnitude".']
      },
      trap: 'Spending five minutes on exact arithmetic.'
    },
    {
      t: 'Traffic: from users to requests per second',
      k: 'Count how many people walk into the shop each day and what each one does; then you know how many cashiers you need per hour.',
      simple: [
        'Start with <b>daily active users (DAU)</b>.',
        'Multiply by actions per user per day, split into <b>reads</b> and <b>writes</b>. Most apps read far more than they write (often 10 to 100 reads per write).',
        'Divide by 10⁵ for average per second, then multiply by a peak factor.',
        'Reads and writes scale differently: reads with caches and replicas, writes with partitioning and queues. So always estimate them separately.'
      ],
      say: 'DAU times actions per user, split into reads and writes, divided by 10⁵, times a peak factor. The read-to-write ratio tells me whether caching or write scaling matters more.',
      deep: {
        pic: 'A railway station plans for the 9 am rush, not the daily average. The number of platforms is decided by the busiest 15 minutes.',
        how: [
          'Read-heavy (social feed, catalogue): caching and read replicas give the biggest wins.',
          'Write-heavy (telemetry, logs, chat): batching, append-only storage and partitioning matter more.',
          'Bursty (sales, payday payouts): queues absorb spikes so downstream systems see a smooth rate.'
        ],
        ex: 'Chat app, 50 million DAU, 40 messages sent per user per day: 2 × 10⁹ messages/day ÷ 10⁵ = <b>20,000 writes/second</b> average, maybe 100,000 at peak. Each message is delivered to at least one person, so reads (deliveries) are at least as many.',
        trade: ['Designing for the peak costs money every quiet hour; queues and autoscaling let you design for "average plus buffer".']
      },
      trap: 'Giving one combined number for reads and writes.'
    },
    {
      t: 'Storage: how much data per day and per year',
      k: 'If 100 people each drop a 1 kg bag into a room every day, how big a room do you need for a year?',
      simple: [
        'Storage per day = new items per day × size of each item.',
        'Multiply by how many copies you keep (replicas, backups, extra video resolutions).',
        'Multiply by how long you keep it (retention), and you know whether one disk, one database, or object storage is right.',
        'Big files (images, video) go to <b>object storage</b> such as S3; the database keeps only small metadata and the file\'s key.'
      ],
      say: 'Items per day times size times copies times retention. Large files live in object storage; the database keeps metadata.',
      deep: {
        pic: 'A library does not keep books in the card catalogue. The catalogue (database) holds small cards that say which shelf (object storage) the book is on.',
        how: [
          'Metadata per item is usually under 1 KB; the blob (photo, video) is the expensive part.',
          'Video is stored in several resolutions and formats, so the stored size can be a few times the upload size.',
          'Hot data (recent) stays on fast storage; cold data moves to cheaper tiers.'
        ],
        ex: 'Video platform, using the widely quoted figure of about <b>500 hours uploaded per minute</b> as an assumption: 500 × 1,440 minutes = 720,000 hours a day. If all stored renditions together take about 1 GB per hour of video (an assumption you state), that is roughly <b>720 TB a day</b>, or about a quarter of an exabyte a year before replication. The conclusion matters more than the digits: this needs object storage and a CDN, never a database.',
        trade: ['Keeping more renditions improves playback for slow networks but multiplies storage; many platforms create rare resolutions only for popular videos.']
      },
      trap: 'Storing images or video inside the database.'
    },
    {
      t: 'Memory and bandwidth: sizing a cache and the network',
      k: 'You cannot keep every book on your desk, but the 20 you use most fit easily.',
      simple: [
        'A common rule of thumb: about 20% of items get about 80% of the reads. Cache that hot 20%.',
        'Cache memory = number of hot items × item size.',
        'Bandwidth = requests per second × response size. Video and images dominate bandwidth, which is why CDNs exist.'
      ],
      say: 'I size the cache from the hot set: the number of distinct items that get most of the reads, times the item size, plus headroom; and bandwidth from requests per second times payload size.',
      deep: {
        pic: 'A sweet shop keeps the five best-selling sweets at the counter and the rest in the back room.',
        how: [
          'If the hot set fits in one machine\'s memory, one cache node plus a replica is enough.',
          'If not, shard the cache with consistent hashing (see that lesson).'
        ],
        ex: 'A catalogue of 10 million products at 2 KB each; about 20% of them (2 million) get most of the reads: 2 × 10⁶ × 2 KB = <b>4 GB</b>. That fits easily on one Redis node, with a replica for safety. Note it is distinct items that matter, not reads: 50 million reads of the same 100,000 products need only 200 MB.',
        trade: ['A bigger cache raises hit rate but costs memory; past the hot set, each extra GB buys less.']
      },
      trap: 'Caching everything "just in case".'
    }
  ],
  qs: [
    ['How much video does a large video platform store per day?', 'State assumptions: about 500 hours uploaded per minute, so about 720,000 hours a day; times the size of all stored renditions per hour (say 1 GB) gives hundreds of TB a day. Conclusion: object storage plus CDN.'],
    ['How do you go from daily users to requests per second?', 'DAU times actions per user per day, split reads and writes, divide by about 10⁵, multiply by a peak factor.'],
    ['How big should the cache be?', 'Roughly the hot set: about 20% of the items that get most reads, times item size, with headroom.']
  ],
  res: [['System Design Primer: back-of-the-envelope', 'https://github.com/donnemartin/system-design-primer#back-of-the-envelope-calculations']]
});

L('sd-hashing', {
  track: 'sd',
  title: 'Consistent hashing: adding servers without chaos',
  why: 'Explains how caches and databases spread data over many machines, and why adding one machine should not reshuffle everything.',
  topics: [
    {
      t: 'The problem with "hash mod N"',
      k: 'Twenty students are seated by "roll number divided by 4, take the remainder". A fifth table arrives, the rule becomes "divide by 5", and almost everyone has to change tables.',
      simple: [
        'To spread keys over N servers, a simple rule is <code>server = hash(key) % N</code>.',
        'It spreads load well, until N changes.',
        'Going from 4 servers to 5, a key stays on the same server only if its hash gives the same remainder for both 4 and 5. That is true for about 1 in 5 keys. So about <b>80% of keys move</b>.',
        'For a cache, that means 80% misses at once, and the database behind it gets hammered. For a database, it means moving most of the data.'
      ],
      say: 'Modulo hashing remaps almost every key when the server count changes. Going from 4 to 5 servers moves about 80% of keys, which empties caches and floods the database.',
      deep: {
        pic: 'A post office sorts letters into bins by "last digit of PIN code mod number of bins". Add one bin and nearly every letter goes to a different bin, so every postman\'s route changes overnight.',
        how: [
          'With hash mod N, the server for a key depends on N itself, so changing N changes almost every answer.',
          'What we want: when one server is added, only the keys that should move to it move (about 1/N of them).'
        ],
        ex: 'Key with hash 22: 22 % 4 = 2, 22 % 5 = 2 (stays). Hash 23: 23 % 4 = 3, 23 % 5 = 3 (stays). Hash 24: 24 % 4 = 0, 24 % 5 = 4 (moves). Try hashes 0 to 19 and you will find only 4 of the 20 stay put.',
        trade: ['Modulo is perfectly fine when N never changes, for example a fixed number of partitions decided up front.']
      },
      trap: 'Not explaining why the number of servers changing is the problem.'
    },
    {
      t: 'The ring',
      k: 'Seats arranged in a circle. Each person walks clockwise and sits with the first teacher they meet. When a new teacher joins the circle, only the students just before her move to her.',
      simple: [
        'Imagine a circle of numbers, for example 0 to 2³² − 1, wrapping around.',
        'Hash each <b>server</b> to a point on the circle.',
        'Hash each <b>key</b> to a point too. The key belongs to the first server found going <b>clockwise</b>.',
        'Add a server: it lands somewhere on the circle and takes over only the keys between it and the previous server. Everything else stays.',
        'Remove a server: only its keys move, to the next server clockwise.'
      ],
      code: `// A tiny consistent-hash ring (sorted positions + binary search)
class HashRing {
  constructor(hashFn) {
    this.hashFn = hashFn;      // returns a number, e.g. from a 32-bit hash
    this.positions = [];       // sorted ring positions
    this.serverAt = new Map(); // position -> server name
  }

  addServer(name, virtualNodes) {
    for (let i = 0; i < virtualNodes; i++) {
      const position = this.hashFn(name + '#' + i);
      this.serverAt.set(position, name);
      this.positions.push(position);
    }
    this.positions.sort((a, b) => a - b);
  }

  serverFor(key) {
    const keyPosition = this.hashFn(key);
    let low = 0;
    let high = this.positions.length;
    while (low < high) {                 // first position >= keyPosition
      const middle = Math.floor((low + high) / 2);
      if (this.positions[middle] < keyPosition) {
        low = middle + 1;
      } else {
        high = middle;
      }
    }
    const index = low === this.positions.length ? 0 : low; // wrap around
    return this.serverAt.get(this.positions[index]);
  }
}`,
      say: 'Servers and keys are hashed onto a ring; each key goes to the next server clockwise. Adding or removing a server only moves the keys in its arc, about 1/N of them.',
      deep: {
        pic: 'Bus stops on a circular route. Each house uses the next stop in the direction of travel. Build a new stop and only the houses on the stretch just before it change stops; the rest of the city is untouched.',
        how: [
          'Lookup is a binary search over sorted positions: O(log number of positions).',
          'Because a server owns "the arc before it", a new server steals keys from exactly one neighbour (without virtual nodes).',
          'Replication on a ring: store each key on the next 2 or 3 distinct servers clockwise. Cassandra and DynamoDB-style systems do this.'
        ],
        ex: 'Servers at positions 100, 400, 800 on a 0 to 999 ring. Key at 450 goes to 800. Add a server at 600: only keys between 401 and 600 move from 800 to the new server.',
        trade: ['With only a few points per server, arcs can be very uneven, so one server gets far more keys. Virtual nodes fix that.']
      },
      trap: 'Forgetting the wrap-around past the largest position.'
    },
    {
      t: 'Virtual nodes and uneven load',
      k: 'Instead of each teacher standing in one spot, each stands in 100 spots around the circle. Now every teacher gets about the same number of students, and when one leaves, her students spread across everyone instead of piling onto one neighbour.',
      simple: [
        'With one point per server, random placement leaves some arcs huge and some tiny: unfair load.',
        'Give each server many points (<b>virtual nodes</b>), often 100 or more.',
        'Load evens out, and when a server dies its keys scatter across many servers instead of overloading one neighbour.',
        'A more powerful server can get more virtual nodes, so it takes a bigger share. That is weighted consistent hashing.'
      ],
      say: 'Each physical server gets many virtual positions on the ring, which evens out load, spreads a failed server\'s keys across many servers, and lets bigger machines take more keys.',
      deep: {
        pic: 'Instead of one big pizza slice per friend, cut the pizza into 100 thin slices and deal them out. Everyone ends up with about the same amount, and if one friend leaves, their thin slices go to many people.',
        how: [
          'More virtual nodes means smoother distribution but a bigger lookup table (still tiny: thousands of numbers).',
          'Hot keys are a separate problem: one extremely popular key still lives on one server. Fix with replication of that key or a local cache in front.'
        ],
        ex: '3 servers × 150 virtual nodes = 450 points. Removing server B moves its third of the keys, spread roughly evenly between A and C, instead of all to one neighbour.',
        trade: ['Alternatives with similar goals: rendezvous (highest-random-weight) hashing and jump consistent hash; same idea of minimal movement.']
      },
      trap: 'Thinking virtual nodes solve hot keys.'
    },
    {
      t: 'Where you meet consistent hashing',
      k: 'Wherever lots of things must be spread over a group of machines that grows and shrinks.',
      simple: [
        '<b>Distributed caches</b>: clients decide which cache node holds a key.',
        '<b>Partitioned databases</b> such as Cassandra and Dynamo-style stores place data and replicas on a ring.',
        '<b>Load balancers</b> use it for stickiness: the same user or session goes to the same backend, and adding a backend disturbs few users.',
        '<b>CDNs</b> route requests for the same file to the same cache server so it is fetched once.'
      ],
      say: 'It shows up in distributed caches, Dynamo-style databases, sticky load balancing and CDN routing: anywhere keys map to a changing set of machines.',
      deep: {
        pic: 'A city that adds a new branch of a library: only the neighbourhoods nearest it switch branches; members elsewhere keep their usual library.',
        how: [
          'Many databases avoid moving data during scaling by creating many small fixed partitions up front (say 1,024) and moving whole partitions between machines; that is the same idea in a different form.'
        ],
        ex: 'Adding a 5th cache node with consistent hashing moves about 20% of keys instead of 80%, so the database sees a small dip in hit rate instead of a flood.',
        trade: ['Consistent hashing alone does not rebalance hot spots or replicate data; real systems add replication, health checks and rebalancing logic around it.']
      },
      trap: 'Using it where a simple fixed partition count would do.'
    }
  ],
  qs: [
    ['Why not just use hash(key) % N?', 'Changing N remaps most keys (about 80% when going from 4 to 5 servers), causing a cache miss storm or massive data movement.'],
    ['How does consistent hashing work?', 'Servers and keys are hashed onto a ring; a key belongs to the next server clockwise; adding or removing a server only moves keys in its arc.'],
    ['What are virtual nodes for?', 'Many positions per physical server to balance load, spread a failed server\'s keys widely, and weight bigger servers.'],
    ['Where is consistent hashing used?', 'Distributed caches, Dynamo-style databases like Cassandra, sticky load balancing, CDN request routing.']
  ],
  res: [['Tom White: Consistent hashing', 'https://tom-e-white.com/2007/11/consistent-hashing.html']]
});

L('sd-caching', {
  track: 'sd',
  title: 'Caching in distributed systems, and CDNs',
  why: 'Caching is in almost every design answer. Interviewers want where caches sit, how writes are handled, what gets evicted, and how CDNs help.',
  topics: [
    {
      t: 'Caches are everywhere on the path',
      k: 'Your kitchen: salt on the counter (fastest), spices in the cupboard, groceries in the fridge, and the supermarket down the road (slowest). You go as far as you must, and keep what you use often close by.',
      simple: [
        'A cache keeps a copy of data closer to where it is used, so you skip slow work.',
        'Layers from the user inward: <b>browser cache</b>, <b>CDN</b> at the network edge, <b>reverse proxy</b> (like Nginx), <b>in-process memory</b> in each app server, a <b>distributed cache</b> like Redis shared by all servers, and the <b>database\'s own memory</b> (buffer pool).',
        'Each layer is faster but smaller than the next one.',
        'Every cache trades <b>freshness</b> for <b>speed</b>. The key question is always: how stale can this data be?'
      ],
      say: 'Caches exist at every layer: browser, CDN, proxy, in-process, distributed cache and the database buffer pool. I pick layers based on how often data changes and how stale it may be.',
      deep: {
        pic: 'A school library keeps popular textbooks on a trolley by the door. Students rarely walk to the back shelves. When the syllabus changes, the librarian must remember to swap the trolley books, or students read the old edition.',
        how: [
          'Hit rate = hits ÷ total reads. A 90% hit rate means the database sees only 10% of reads.',
          'Latency comparison (rough): in-process memory well under a microsecond to a few microseconds; Redis on the same network well under a millisecond; a database query one to many milliseconds; a cross-continent call 100+ ms.',
          'In-process caches are fastest but each server has its own copy, and they disagree after updates. A distributed cache is shared, so all servers see the same value.'
        ],
        ex: 'A product page read 1,000 times a second, changed twice a day: cache it for 5 minutes and the database sees about 1 query per 5 minutes per product instead of 300,000.',
        trade: ['More layers mean more places for stale data and more invalidation work.']
      },
      trap: 'Caching data where staleness causes real harm, like balances used for approvals.'
    },
    {
      t: 'Reading and writing with a cache',
      k: 'Write-through: whenever you change your diary, you also update the copy on your desk immediately. Write-back: you scribble on the desk copy and update the diary later. Write-around: you change the diary only and throw the desk copy away.',
      simple: [
        '<b>Cache-aside</b> (most common): the app reads the cache; on a miss it reads the database and fills the cache. On writes it updates the DB and deletes the cache key.',
        '<b>Read-through</b>: same idea, but the cache library itself loads from the database on a miss.',
        '<b>Write-through</b>: every write goes to cache and DB together. Reads right after a write are usually warm and fresh, but if one of the two writes fails or two writers race, the cache can still be wrong, so keep a TTL. Writes are slower.',
        '<b>Write-back (write-behind)</b>: write to cache only, flush to the DB later in batches. Very fast writes, but if the cache dies before flushing, data is lost.',
        '<b>Write-around</b>: write to the DB only; the cache fills on the next read. Good when written data is rarely read soon.'
      ],
      say: 'Cache-aside for most reads; write-through when reads must be fresh right after writes; write-back only for data I can afford to lose or rebuild, like counters; write-around for write-heavy data that is rarely re-read.',
      deep: {
        pic: 'A restaurant\'s specials board. Write-through: the chef updates the board the moment the recipe changes. Write-back: the chef tells the waiter, who updates the official menu at closing time (if the waiter goes home sick, the change is lost). Write-around: the chef updates the official menu and wipes the board; it is rewritten when a customer asks.',
        how: [
          'Write-back is how view counters and "likes" are often handled: increment in Redis, flush totals to the database every few seconds.',
          'With cache-aside, delete (do not update) the key on write: two concurrent writers can update the cache in the wrong order, but a delete has no order to get wrong. A reader can still race a writer and refill an old value, so keep a TTL.'
        ],
        ex: 'Video view counts: INCR in Redis per view, a job writes totals to Postgres every 10 seconds. One write per video per 10 seconds instead of thousands.',
        trade: ['Write-back trades durability for speed. Never use it for money or anything you cannot rebuild.']
      },
      trap: 'Using write-back for orders or payments.'
    },
    {
      t: 'Eviction: what gets thrown out when the cache is full',
      k: 'Your school bag can only hold eight books. When you need a ninth, which one comes out? The one you have not touched for the longest time is a good guess.',
      simple: [
        'Caches have limited memory, so they must <b>evict</b> something to make room.',
        '<b>LRU</b> (least recently used): remove what was used longest ago. A great default because recent use predicts future use.',
        '<b>LFU</b> (least frequently used): remove what is used least often. Better when the popular set is stable (top products), worse when popularity shifts fast.',
        '<b>FIFO</b>: remove the oldest inserted. Simple, rarely the best.',
        '<b>TTL</b> (time to live): items expire after a set time anyway, keeping data fresh.',
        'In Redis, set <code>maxmemory</code> and a policy like <code>allkeys-lru</code> or <code>allkeys-lfu</code>.'
      ],
      say: 'LRU by default, LFU when popularity is stable, plus TTLs for freshness. In Redis I configure maxmemory with an LRU or LFU policy.',
      deep: {
        pic: 'A fridge with limited space. LRU: throw out what nobody has opened for weeks. LFU: throw out what the family rarely eats, even if someone opened it yesterday. TTL: anything past its expiry date goes, however popular.',
        how: [
          'LRU can be implemented with a hash map plus a doubly linked list (or a JavaScript Map), giving O(1) get and put. That is the "LRU Cache" coding problem.',
          'A large one-off scan (like a report reading every product once) can flush an LRU cache of genuinely hot items; LFU resists that.'
        ],
        ex: 'A news site: yesterday\'s top story stops being read today. LFU would keep it (high total count) while LRU drops it quickly. LRU fits better here.',
        trade: ['Smarter policies use more memory per item to track usage.']
      },
      trap: 'Not knowing what happens when the cache is full.'
    },
    {
      t: 'A distributed cache as a system',
      k: 'One shared notice board is great until it gets too crowded, so you split it into several boards and keep a photocopy of each in case one falls down.',
      simple: [
        'When the hot data no longer fits one machine, <b>shard</b> the cache across nodes, usually with consistent hashing.',
        'Add a <b>replica</b> per shard so a node failure does not cause a sudden flood of misses.',
        '<b>Hot keys</b> (one celebrity profile read 100,000 times a second) can overload one node: copy that key to several nodes, or add a tiny in-process cache in front for a few seconds.',
        '<b>Two-tier caching</b>: a small in-process cache (milliseconds old) in front of Redis cuts network trips for the very hottest keys.'
      ],
      say: 'I shard the cache with consistent hashing, replicate each shard, handle hot keys with replication or a short in-process tier, and protect the database from miss storms.',
      deep: {
        pic: 'A city keeps water in several neighbourhood tanks (shards), each with a backup tank (replica). A stadium on match day (hot key) gets extra tankers so one neighbourhood tank does not run dry.',
        how: [
          'A cold start after a failure (empty cache) can overload the database; warm critical keys or bring nodes back gradually.',
          'Stampede protection (one request rebuilds a missing key while others wait or get stale data) is covered in the Redis lesson.'
        ],
        ex: '200 GB hot set, 64 GB nodes: about 4 shards with headroom, each with one replica, routed by consistent hashing.',
        trade: ['Replication doubles memory cost; skipping it risks a miss storm when a node dies.']
      },
      trap: 'One giant cache node with no replica on the critical path.'
    },
    {
      t: 'CDNs: caches near the user',
      k: 'Instead of every customer travelling to the factory in another country, the company keeps stock in a shop in every city.',
      simple: [
        'A <b>CDN</b> (content delivery network) is many cache servers spread around the world, called <b>edge</b> locations.',
        'A user\'s request goes to the nearest edge. If the edge has the file, it returns it quickly; if not, it fetches it once from your <b>origin</b> server and keeps it.',
        'Best for static files: images, videos, JavaScript and CSS. Also absorbs traffic spikes and attacks before they reach you.',
        '<b>Pull CDN</b>: edges fetch on first request (simple, most common). <b>Push CDN</b>: you upload content to the CDN ahead of time (good for big, predictable files like new movie releases).',
        'Updating files: use versioned file names (<code>app.3f9a1.js</code>) so new versions are new URLs, or purge (invalidate) cached copies.'
      ],
      say: 'A CDN caches static and media content at edge locations near users, cutting latency and origin load. I use pull for most content, push for big planned releases, and versioned file names instead of frequent purges.',
      deep: {
        pic: 'A soft-drink company does not ship every bottle from its main factory to your house. It stocks the corner shop. The first customer who asks for a new flavour waits while the shop orders it; everyone after gets it instantly.',
        how: [
          'Latency is mostly distance: a round trip from India to a US server can be around 200 to 300 ms, while a nearby edge is often 10 to 30 ms. Media-heavy pages make many requests, so this adds up.',
          'Cache-Control headers tell the CDN how long to keep each file.',
          'Video streaming uses CDNs heavily: the same video segments are served to millions of viewers from edges near them.'
        ],
        ex: 'A sale page with a 300 KB banner viewed 5 million times: 1.5 TB of traffic. With a CDN, your origin serves the banner a handful of times; the edges serve the rest.',
        trade: ['Personalised or rapidly changing responses do not cache well at the edge; the CDN helps most with content that is the same for many users.']
      },
      trap: 'Serving images from your app servers at scale.'
    }
  ],
  qs: [
    ['Write-through vs write-back vs write-around?', 'Write-through updates cache and DB together (fresh, slower writes). Write-back updates cache and flushes later (fast, risk of loss). Write-around writes only the DB and fills the cache on the next read.'],
    ['LRU vs LFU?', 'LRU evicts what was used longest ago (good default). LFU evicts what is used least often (good for stable popularity, slow to adapt).'],
    ['What is a CDN and when do you use it?', 'Edge caches near users for static and media content; reduces latency and origin load. Pull for most content, push for large planned releases.'],
    ['How do you handle a hot key in a distributed cache?', 'Replicate it to several nodes or put a short-lived in-process cache in front so one node is not overloaded.']
  ],
  res: [['AWS: Caching best practices', 'https://aws.amazon.com/caching/best-practices/'], ['Redis docs: Key eviction', 'https://redis.io/docs/latest/develop/reference/eviction/']]
});

L('sd-sharding', {
  track: 'sd',
  title: 'Database sharding and partitioning',
  why: 'When one database is not enough, how do you split data, choose a key, and live with the consequences?',
  topics: [
    {
      t: 'Replication vs partitioning',
      k: 'Replication is photocopying the whole notebook so several people can read it. Partitioning is tearing the notebook into sections and giving each section to a different person.',
      simple: [
        '<b>Replication</b>: full copies of the same data on several machines. Helps reads and survival, but every copy still takes every write.',
        '<b>Partitioning (sharding)</b>: each machine holds only part of the data. Helps when writes or total data size are too much for one machine.',
        '<b>Vertical partitioning</b>: split by feature (users in one database, orders in another). <b>Horizontal partitioning</b>: split the rows of one table (users A to M on shard 1, N to Z on shard 2).',
        'Real systems usually do both: shard the data, then replicate each shard.'
      ],
      say: 'Replication copies all data for read scale and availability; sharding splits data so writes and storage scale. Usually each shard is also replicated.',
      deep: {
        pic: 'A school with too many students. Replication: several photocopies of the attendance register so more teachers can read it. Sharding: Class 6 register with one teacher, Class 7 with another, because one register has become too big to carry and update.',
        how: [
          'Postgres can partition a big table inside one server (for example by month); that is not sharding but often solves the problem first.',
          'Sharding across servers needs routing: something must know which shard holds a given key.'
        ],
        ex: 'A messages table growing by 50 GB a day: first monthly partitions on one server; when writes outgrow one machine, shard by conversation id across several servers.',
        trade: ['Sharding is the most expensive scaling step to undo. Exhaust indexing, caching, replicas and vertical scaling first.']
      },
      trap: 'Using "sharding" and "replication" interchangeably.'
    },
    {
      t: 'Ways to split the data',
      k: 'Sorting library books: by first letter of the title (range), by a random-looking code (hash), or by checking a list that says where each book goes (directory).',
      simple: [
        '<b>Range sharding</b>: by key ranges, like user id 1 to 1 million on shard 1. Range queries are easy, but new data often piles onto the last shard (hot spot).',
        '<b>Hash sharding</b>: shard = hash(key). Spreads evenly; range queries must ask every shard.',
        '<b>Directory (lookup) sharding</b>: a table maps each key or tenant to a shard. Very flexible (move one big customer to its own shard) but the lookup service must be fast and highly available.',
        '<b>Geo sharding</b>: by region, which keeps data close to users and can satisfy data-residency laws.'
      ],
      say: 'Range for range queries but watch hot spots, hash for even spread, directory for flexibility with an extra lookup, geo for latency and residency.',
      deep: {
        pic: 'A bank with many branches. Range: accounts 1 to 10,000 at branch A. Hash: a formula picks the branch. Directory: a central register lists every customer\'s branch. Geo: you bank at the branch in your city.',
        how: [
          'Range sharding by timestamp sends every new write to the newest shard, so one machine is hot while others idle.',
          'Hash sharding with many fixed logical shards (say 1,024) mapped onto fewer physical servers makes later rebalancing a matter of moving whole logical shards.'
        ],
        ex: 'A multi-tenant SaaS: directory sharding lets the one huge enterprise customer live on its own shard while small customers share.',
        trade: ['Hash spreads load but scatters ranges; range keeps order but invites hot spots; directory adds a dependency.']
      },
      trap: 'Sharding by created_at.'
    },
    {
      t: 'Choosing the shard key',
      k: 'Pick the way of splitting that keeps each person\'s stuff together and gives every shelf about the same amount.',
      simple: [
        'A good shard key has many distinct values, spreads load evenly, and appears in your most common queries.',
        'Keep data that is used together on the same shard: a user\'s orders with the user, a conversation\'s messages with the conversation, a payment with its ledger entries.',
        'Watch for <b>hot keys</b>: a celebrity user or a mega-merchant can overload one shard. Options: split that key further (add a suffix like <code>merchant_42#3</code>), or give it a dedicated shard.'
      ],
      say: 'I choose a high-cardinality key that appears in the hottest queries and keeps related data together, like user id or conversation id, and plan for hot keys.',
      deep: {
        pic: 'Organising a wedding seating chart by family: everyone who needs to talk to each other sits at the same table. But the groom\'s family is huge, so they get two tables.',
        how: [
          'If most queries are "orders of user X", shard by user id so one query hits one shard.',
          'If you also need "all orders of merchant Y", keep a second copy indexed by merchant (a read model) instead of scatter-gather queries.'
        ],
        ex: 'Chat: shard messages by conversation id. Loading a chat touches one shard. Group with a million members? Its messages still fit one shard, but fan-out of notifications is handled separately.',
        trade: ['No key is perfect for every query; secondary access patterns need extra indexes or copies.']
      },
      trap: 'Picking a key with few values, like country, so a few shards take all the load.'
    },
    {
      t: 'What gets hard after sharding',
      k: 'Once the notebook is split among friends, any question that needs pages from everyone means phoning everyone.',
      simple: [
        '<b>Cross-shard queries</b>: questions that need all shards become "scatter-gather": ask every shard, combine answers. Slower and fragile.',
        '<b>Joins</b> across shards are not done by the database; you join in the application or keep denormalised copies.',
        '<b>Transactions</b> across shards are hard; avoid them by keeping related data on one shard, or use sagas.',
        '<b>Resharding</b>: when a shard fills up, data must move while the system is live. Many logical shards and consistent hashing make this easier.',
        '<b>Unique ids</b>: auto-increment per shard collides, so use UUIDs or time-ordered ids (Snowflake-style: timestamp + machine id + counter).'
      ],
      say: 'After sharding, cross-shard queries become scatter-gather, joins move to the app, cross-shard transactions need sagas, resharding needs planning, and ids must be globally unique.',
      deep: {
        pic: 'A company that split into regional offices. Asking "total sales this year" now means emailing every office and adding up replies; moving a customer between offices means paperwork and a moment where both offices must agree.',
        how: [
          'Online resharding usually: copy data to the new shard, keep copying new writes (double-write or change stream), switch reads, then switch writes, then clean up.',
          'Managed options exist (for Postgres, Citus; many NoSQL stores shard automatically), but the shard-key decision is still yours.'
        ],
        ex: 'Analytics across all shards: stream changes into a separate analytics store (data warehouse) instead of running heavy queries on every shard.',
        trade: ['Sharding buys write scale at the cost of query flexibility and operational complexity.']
      },
      trap: 'Not mentioning cross-shard queries or resharding when proposing sharding.'
    }
  ],
  qs: [
    ['What is database sharding?', 'Splitting data across multiple databases so each holds a subset, to scale writes and storage beyond one machine.'],
    ['Range vs hash vs directory sharding?', 'Range keeps ranges together but risks hot spots; hash spreads evenly but scatters ranges; directory maps keys to shards flexibly at the cost of a lookup service.'],
    ['How do you choose a shard key?', 'High cardinality, even spread, present in the hottest queries, keeps related data together; plan for hot keys.'],
    ['What problems does sharding introduce?', 'Cross-shard queries and joins, cross-shard transactions, resharding, global unique ids, more operations work.']
  ],
  res: [['PostgreSQL docs: Table partitioning', 'https://www.postgresql.org/docs/current/ddl-partitioning.html']]
});

L('sd-replication', {
  track: 'sd',
  title: 'Replication and consensus: copies that agree',
  why: 'How databases keep copies, what happens when the leader dies, and how a group of machines agrees on one answer.',
  topics: [
    {
      t: 'Why keep copies, and leader-follower',
      k: 'The head teacher writes the timetable; class teachers copy it onto their own boards. If the head teacher is absent, one of them takes over.',
      simple: [
        'Copies (replicas) give: <b>survival</b> if a machine dies, <b>more read capacity</b>, and <b>lower latency</b> if copies sit near users.',
        'The most common setup is <b>leader-follower</b> (primary-replica): all writes go to the leader; it sends a log of changes to followers, which apply them in order.',
        '<b>Synchronous</b> replication: the leader waits until a follower confirms before saying "done". Safer, slower.',
        '<b>Asynchronous</b>: the leader says "done" immediately; followers catch up shortly after. Faster, but followers lag and a crash can lose the last few writes.',
        'Many systems use one synchronous follower and the rest asynchronous.'
      ],
      say: 'Leader-follower replication: writes to the leader, a change log streamed to followers. Synchronous is safer and slower; asynchronous is faster but followers lag and recent writes can be lost on failover.',
      deep: {
        pic: 'A newsroom: the editor (leader) approves every story; branch offices (followers) receive copies by courier. If the editor waits for one branch to confirm receipt before publishing, nothing is lost if the editor\'s office burns down. If not, the last few stories might exist only in the editor\'s office.',
        how: [
          '<b>Replication lag</b>: a user writes, then reads from a follower and sees old data. Fix: read your own recent writes from the leader.',
          '<b>Failover</b>: detect the leader is dead (missed heartbeats), promote the most up-to-date follower, repoint clients. Done badly, two nodes think they are leader (split brain).',
          'Postgres streams its write-ahead log to replicas; MySQL uses its binlog.'
        ],
        ex: 'You change your display name and refresh. With async replicas, the page might show the old name for a second. Routing your reads to the leader for a few seconds after a write hides this.',
        trade: ['Synchronous waits add latency to every write; asynchronous risks losing recent writes during failover.']
      },
      trap: 'Saying replicas are always exactly up to date.'
    },
    {
      t: 'Multi-leader and leaderless replication',
      k: 'Several teachers are allowed to edit the timetable at once. Sometimes two edit the same period differently, and someone has to decide which edit wins.',
      simple: [
        '<b>Multi-leader</b>: several nodes accept writes (often one per region) and sync with each other. Good for multiple data centres or offline apps, but two leaders can change the same thing differently: a <b>conflict</b>.',
        'Conflict handling options: last write wins (simple, can silently lose data), merge rules per field, or special data types (CRDTs) designed to merge automatically.',
        '<b>Leaderless</b> (Dynamo style, used by Cassandra): the client writes to several replicas and reads from several.',
        'With N copies, wait for W to confirm a write and read from R. If <b>W + R &gt; N</b>, the copies you read and the copies that took the write overlap, so a read normally sees the latest acknowledged write. It is not a hard guarantee (sloppy quorums, partly failed writes, clock-based conflict resolution), so these stores are still not strongly consistent.'
      ],
      say: 'Multi-leader allows writes in several places but needs conflict resolution. Leaderless replication uses quorums: with W + R greater than N, reads normally overlap the latest write, though it is not a strict guarantee.',
      deep: {
        pic: 'Three friends keep copies of a shared shopping list (N = 3). When adding an item, you tell at least two of them (W = 2). When checking the list, you ask at least two (R = 2). Since 2 + 2 &gt; 3, at least one of the two you ask has the latest item.',
        how: [
          'Typical: N = 3, W = 2, R = 2. Tolerates one replica being down for both reads and writes.',
          'W = 1 gives fast writes but weaker guarantees; R = 1 gives fast reads but may return stale data.',
          'Background repair (read repair, anti-entropy) brings lagging replicas up to date.'
        ],
        ex: 'Google Docs-style collaborative editing is multi-leader in spirit: every client edits locally and changes are merged.',
        trade: ['Leaderless and multi-leader buy availability and write locality at the cost of conflicts and weaker consistency.']
      },
      trap: 'Using last-write-wins for money balances.'
    },
    {
      t: 'Consensus: getting machines to agree',
      k: 'A class elects a monitor. Anyone can stand, but you need more than half the votes to win. Since two people cannot both get more than half, there is only ever one monitor.',
      simple: [
        '<b>Consensus</b> means several machines agree on one value, such as "who is the leader" or "what is the next entry in the log", even if some machines crash or messages are delayed.',
        '<b>Raft</b> is the popular, understandable consensus algorithm. Nodes are followers, candidates or the leader.',
        'If followers stop hearing the leader\'s heartbeat, one becomes a candidate and asks for votes. With votes from a <b>majority</b>, it becomes leader for a new <b>term</b>.',
        'The leader appends entries to its log and sends them to followers; an entry is <b>committed</b> once a majority has stored it.',
        'Majority is the key: two different majorities always share at least one node, so two leaders can never both be confirmed in the same term.'
      ],
      say: 'Consensus algorithms like Raft elect a leader by majority vote and commit log entries once a majority stores them. Majorities always overlap, so there is never more than one confirmed leader per term.',
      deep: {
        pic: 'A housing society committee of five. Any decision needs three signatures. Even if two members are travelling, decisions still happen. And because any two groups of three share at least one person, two contradictory decisions can never both get three signatures.',
        how: [
          'Cluster sizes are odd: 3 nodes tolerate 1 failure, 5 tolerate 2. Four nodes tolerate only 1, the same as three, so even sizes add cost without safety.',
          'Used inside etcd (Kubernetes\' brain), Consul, ZooKeeper (ZAB, similar idea), Kafka\'s KRaft mode, CockroachDB and many more.',
          'You rarely implement consensus yourself; you use a system built on it for leader election, locks and configuration.'
        ],
        ex: '5-node etcd cluster in three availability zones (2, 2, 1). One whole zone can fail and the remaining 3 nodes still form a majority.',
        trade: ['Every committed write needs a majority round trip, so consensus systems are for small, critical data (config, leadership), not bulk data.']
      },
      trap: 'Suggesting a 2-node or 4-node consensus cluster.'
    },
    {
      t: 'Split brain and how systems avoid it',
      k: 'Two class monitors both think they are in charge and give opposite instructions. Chaos.',
      simple: [
        '<b>Split brain</b>: after a network problem, two nodes both believe they are the leader and both accept writes. Data diverges.',
        'Prevention: require a majority (quorum) to be leader, so the minority side cannot elect one.',
        '<b>Fencing tokens</b>: each new leader gets a higher number; storage rejects writes carrying an older number, so a stale leader that wakes up cannot do damage.',
        'Leases: a leader holds a time-limited lease and stops acting if it cannot renew it.'
      ],
      say: 'Split brain is two active leaders after a partition. Majority quorums, leases and fencing tokens make sure only one leader\'s writes are accepted.',
      deep: {
        pic: 'A shop with a single cash-drawer key. If a manager is suspected lost, the owner issues a new key with a higher serial number, and the drawer is changed to accept only the newest serial. The old manager, if they return, cannot open it.',
        how: [
          'A paused process (long garbage collection, frozen VM) is the classic case: it wakes up still believing it is leader.',
          'This is why "a Redis lock with a TTL" is not enough for correctness: the holder can be paused past expiry.'
        ],
        ex: 'Database failover tools isolate (fence) the old primary, for example by cutting it off from storage or network, before promoting a new one.',
        trade: ['Stricter fencing can briefly reduce availability during failover, which is the right trade for money.']
      },
      trap: 'Ignoring what happens to the old leader after failover.'
    }
  ],
  qs: [
    ['Synchronous vs asynchronous replication?', 'Synchronous waits for a replica to confirm before acknowledging (safer, slower). Asynchronous acknowledges immediately (faster, replicas lag, possible loss on failover).'],
    ['What is replication lag and how do you handle it?', 'Followers trail the leader. Read critical or just-written data from the leader, or route a user to the leader briefly after their write.'],
    ['Explain quorum reads and writes.', 'With N replicas, write to W and read from R; if W + R > N, read and write sets overlap, so reads normally see the latest acknowledged write. Not a hard guarantee: sloppy quorums and partly failed writes can still return old data.'],
    ['How does Raft elect a leader?', 'On heartbeat timeout a follower becomes a candidate for a new term and requests votes; a majority of votes makes it leader. Entries commit once a majority stores them.'],
    ['Why use an odd number of nodes?', '3 tolerate 1 failure, 5 tolerate 2; an even number adds a node without increasing fault tolerance.'],
    ['What is split brain?', 'Two nodes acting as leader after a partition. Prevent with majority quorums, leases and fencing tokens.']
  ],
  res: [['The Raft consensus algorithm (visual guide)', 'https://raft.github.io/'], ['Martin Kleppmann: How to do distributed locking', 'https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html']]
});

L('sd-consistency', {
  track: 'sd',
  title: 'Consistency and trade-offs in distributed systems',
  why: 'CAP, eventual consistency, "strong vs eventual for this feature", and distributed transactions come up in almost every senior design round.',
  topics: [
    {
      t: 'A ladder of consistency',
      k: 'How up to date is the scoreboard you are looking at? Live on TV, a few seconds behind on an app, or tomorrow\'s newspaper.',
      simple: [
        '<b>Strong (linearisable)</b>: once a write is confirmed, every reader everywhere sees it. Like one single copy.',
        '<b>Read-your-writes</b>: you always see your own changes, others may see them a bit later.',
        '<b>Monotonic reads</b>: you never see data go backwards in time (no "liked" then "not liked" on refresh).',
        '<b>Causal</b>: if B happened because of A, everyone sees A before B (a reply never appears before the comment it answers).',
        '<b>Eventual</b>: if writes stop, all copies become equal eventually. Fast and available, but readers may see old data for a while.'
      ],
      say: 'Consistency is a spectrum: strong, then read-your-writes, monotonic and causal guarantees, then eventual. I pick the weakest level that keeps each feature correct for users.',
      deep: {
        pic: 'Cricket score: the stadium scoreboard is strongly consistent (it is the source). A TV broadcast is a few seconds behind but never goes backwards. A friend texting you scores is eventually consistent; sometimes you hear about a wicket after the next over.',
        how: [
          'Stronger levels need more coordination between machines (more round trips, more waiting), so they cost latency and availability.',
          'Session guarantees (read-your-writes, monotonic reads) are often achieved simply by keeping a user\'s reads on one replica or the leader.'
        ],
        ex: 'Like counts: eventual is fine. Your own profile edits: read-your-writes. Account balance before a debit: strong.',
        trade: ['Every step up the ladder costs latency or availability; every step down needs the product to tolerate oddities.']
      },
      trap: 'Saying "eventual consistency" without saying how long or what the user sees meanwhile.'
    },
    {
      t: 'CAP and PACELC, said properly',
      k: 'Two shop branches share one stock register by phone. If the phone line breaks, each branch must choose: stop selling (stay correct) or keep selling and fix the register later (stay open).',
      simple: [
        'CAP is about what happens during a <b>network partition</b> (machines cannot talk to each other).',
        'During a partition, a system must choose: <b>Consistency</b> (refuse or delay some requests so nobody sees wrong data) or <b>Availability</b> (answer every request, maybe with stale or conflicting data).',
        'Partitions will happen, so "CA" is not a real choice for distributed systems.',
        '<b>PACELC</b> adds the everyday case: <b>E</b>lse, when there is no partition, you still trade <b>L</b>atency against <b>C</b>onsistency, because waiting for other copies takes time.'
      ],
      say: 'CAP: during a partition, choose consistency or availability. PACELC: even without partitions, stronger consistency costs latency. For money I choose consistency; for feeds and counters, availability and low latency.',
      deep: {
        pic: 'An ATM network during a network cut. A "C" choice: the ATM refuses withdrawals it cannot verify. An "A" choice: it allows small withdrawals offline and reconciles later, accepting some risk. Real banks often do exactly that with offline limits.',
        how: [
          'CP-leaning systems: consensus-based stores like etcd and ZooKeeper; relational databases with synchronous failover.',
          'AP-leaning systems: Dynamo-style stores like Cassandra (tunable per query with quorum settings).',
          'Many systems are tunable per operation: strong reads for checkout, eventual for browsing.'
        ],
        ex: 'Ticket booking: seat allocation should be CP (never sell one seat twice); showing "seats left: about 20" can be AP.',
        trade: ['Choosing C means some users see errors during a partition; choosing A means some users see wrong data that must be fixed later.']
      },
      trap: '"We choose CA."'
    },
    {
      t: 'Distributed transactions: 2PC vs sagas',
      k: 'Planning a group trip. Two-phase commit: everyone must say "I can come" before anyone books, and the organiser then says "book now". Saga: book step by step, and cancel earlier bookings if a later one fails.',
      simple: [
        'Sometimes one action changes data in several services or databases.',
        '<b>Two-phase commit (2PC)</b>: a coordinator asks all participants to <b>prepare</b> (lock and promise). If all say yes, it tells everyone to <b>commit</b>. If the coordinator dies after prepare, participants are stuck holding locks, waiting.',
        '<b>Saga</b>: a series of local transactions; if a later step fails, run <b>compensating</b> actions for earlier ones (refund, release stock). No global locks, but intermediate states are visible.',
        'Microservices and external APIs almost always use sagas, plus the outbox pattern for reliable events.'
      ],
      say: '2PC gives atomicity across participants but blocks on coordinator failure and needs everyone to support it. Sagas use local transactions and compensations, which fits microservices and external providers.',
      deep: {
        pic: '2PC is a wedding where the priest asks both people "do you?" and only pronounces them married after both say yes; if the priest faints mid-ceremony, everyone stands frozen. A saga is booking a holiday: flight, then hotel, then car; if the car fails, you cancel the hotel and flight with new actions.',
        how: [
          'Within one database, normal transactions do the job; the problem only appears across systems.',
          'Saga steps and compensations must be idempotent because they will be retried.',
          'Orchestrated sagas keep a state record of progress, which makes support and debugging easier.'
        ],
        ex: 'Order: reserve stock, charge payment, create shipment. Payment fails: release stock. Shipment fails after payment: refund (a new action) and release stock.',
        trade: ['Sagas give up isolation: other users may briefly see "stock reserved" for an order that later fails.']
      },
      trap: 'Proposing 2PC across a payment provider.'
    },
    {
      t: 'Choosing per feature',
      k: 'You do not lock every cupboard in the house the same way. The safe gets a strong lock; the biscuit tin does not.',
      simple: [
        'List the features and ask: what goes wrong if a user sees stale data here?',
        'Money movement, inventory at checkout, unique usernames: strong consistency (database constraints, single leader, transactions).',
        'Profile edits: read-your-writes.',
        'Feeds, like counts, view counts, recommendations, analytics: eventual consistency.',
        'Say this out loud in a design: it shows you are making deliberate trade-offs, not using one rule everywhere.'
      ],
      say: 'Strong consistency where wrong data costs money or trust; read-your-writes for a user\'s own edits; eventual for counters and feeds.',
      deep: {
        pic: 'A hospital: medication records must be exact at the bedside; the cafeteria menu on the website can be a day old.',
        how: ['Mixing levels is normal: one Postgres for orders and payments, Redis counters and a search index updated asynchronously for browsing.'],
        ex: 'E-commerce: product catalogue cached and eventually consistent; cart read-your-writes; checkout strongly consistent with a conditional stock update.',
        trade: ['Each additional consistency level is another thing to explain, test and monitor.']
      },
      trap: 'Choosing strong consistency for everything and then struggling to scale.'
    }
  ],
  qs: [
    ['Explain the CAP theorem.', 'During a network partition, a distributed system must choose between consistency (refuse or delay requests) and availability (answer, possibly with stale data).'],
    ['What is PACELC?', 'If Partition, choose Availability or Consistency; Else, choose Latency or Consistency.'],
    ['Strong vs eventual consistency, with examples?', 'Strong: every read sees the latest confirmed write (balances, seat booking). Eventual: copies converge over time (likes, feeds).'],
    ['2PC vs saga?', '2PC: prepare then commit across participants, atomic but blocking and needs support from all. Saga: local transactions plus compensations, non-blocking but not isolated.']
  ],
  res: [['Martin Kleppmann: Please stop calling databases CP or AP', 'https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html']]
});

L('sd-spof', {
  track: 'sd',
  title: 'Removing single points of failure',
  why: 'Interviewers point at a box and ask "what if this dies?" This lesson is the checklist for answering.',
  topics: [
    {
      t: 'Finding single points of failure',
      k: 'A house with one door. If the door jams, nobody gets in or out. That door is a single point of failure.',
      simple: [
        'A <b>single point of failure (SPOF)</b> is any one component whose failure stops the whole system.',
        'Find them by walking your diagram box by box and asking: "if exactly this dies, does the user notice?"',
        'Obvious ones: one app server, one database, one load balancer, one cache with no replica.',
        'Hidden ones: one DNS provider, one payment provider, one cron machine, one region, one config server, one TLS certificate about to expire, one person who knows how to deploy.'
      ],
      say: 'I walk every component and ask what happens if only it fails; anything whose failure takes the system down gets redundancy or a fallback.',
      deep: {
        pic: 'A wedding where only one person has the hall keys, the caterer\'s phone number and the playlist. If that person is stuck in traffic, the whole event waits.',
        how: [
          'Redundancy must be independent: two servers on the same power supply or in the same data centre fail together.',
          'Cloud regions contain several availability zones (separate buildings, power and networks); spreading across zones protects against one building failing.'
        ],
        ex: 'Cron that sends daily payouts runs on one VM. VM dies at 11 pm: nobody gets paid. Fix: run schedules from a highly available scheduler or a leased job across instances, plus an alert if the job did not run.',
        trade: ['Removing every SPOF is expensive; prioritise by impact and likelihood.']
      },
      trap: 'Forgetting the load balancer and DNS themselves.'
    },
    {
      t: 'Redundancy patterns',
      k: 'A spare tyre in the car, a second key with your neighbour, two routes to the office.',
      simple: [
        '<b>Stateless app servers</b>: run at least two behind a load balancer; health checks remove a dead one automatically.',
        '<b>Load balancers</b>: managed cloud load balancers are themselves redundant; self-hosted ones run as an active-passive pair with a floating IP.',
        '<b>Databases</b>: a primary with a standby replica in another zone and automatic failover.',
        '<b>Active-passive</b>: a standby takes over on failure (simpler, the standby is idle). <b>Active-active</b>: all copies serve traffic (better use of capacity, harder for writes).',
        '<b>Multi-region</b> for the highest availability, at significant cost and complexity.'
      ],
      say: 'Two or more stateless instances per tier across zones, redundant load balancers, a standby database with automatic failover, and multi-region only where the business needs it.',
      deep: {
        pic: 'Hospitals have backup generators (active-passive) and several operating theatres all in use at once (active-active). The generator sits idle most days, which is the price of being ready.',
        how: [
          'Availability arithmetic: two independent components each up 99% of the time, where either one is enough, are both down only 1% × 1% = 0.01% of the time (99.99% available).',
          'The same two components in series, where both are needed, are up only 99% × 99% ≈ 98%. Every serial dependency lowers availability.'
        ],
        ex: 'One app server at 99.5%: about 3.6 hours down a month. Two behind a health-checked load balancer: in theory minutes a month, if their failures are independent.',
        trade: ['Each nine of availability roughly multiplies cost and complexity.']
      },
      trap: 'Two servers in the same availability zone presented as "highly available".'
    },
    {
      t: 'Health checks, heartbeats and failover',
      k: 'A teacher takes attendance every few minutes. If a student does not answer three times in a row, the teacher assumes they have left and reassigns their duty.',
      simple: [
        '<b>Health checks</b>: the load balancer calls something like <code>/health</code> every few seconds and stops sending traffic after a few failures.',
        '<b>Heartbeats</b>: nodes in a cluster send "I am alive" messages; missing several means the node is considered dead.',
        'Thresholds matter: too sensitive and healthy nodes flap in and out; too slow and users suffer longer.',
        'Separate <b>liveness</b> (restart me, I am stuck) from <b>readiness</b> (do not send me traffic right now).'
      ],
      say: 'Health checks and heartbeats detect failure; thresholds balance fast detection against flapping; readiness takes a node out of traffic without killing it.',
      deep: {
        pic: 'A lifeguard who whistles at swimmers every minute. One missed wave could just be a swimmer looking away; three missed waves means it is time to dive in.',
        how: [
          'A health check that queries the database can take every app server out of rotation when the database blips, causing a full outage; keep liveness checks shallow.',
          'Failover takes time: detection (seconds) plus promotion plus clients reconnecting. Clients need retries with backoff to ride through it.'
        ],
        ex: 'Check every 5 seconds, unhealthy after 3 failures: about 15 seconds to remove a dead server, during which some requests fail and are retried.',
        trade: ['Faster detection means more false alarms.']
      },
      trap: 'Liveness checks that depend on the database.'
    },
    {
      t: 'Backups are not replicas',
      k: 'A photocopy machine that copies every page instantly will also copy the page you accidentally scribbled over. A backup is a photo of the notebook taken last night, kept somewhere else.',
      simple: [
        'Replicas copy every change, including mistakes: an accidental <code>DELETE</code> is deleted everywhere within milliseconds.',
        '<b>Backups</b> are snapshots from the past that let you go back. Point-in-time recovery uses a base backup plus the write-ahead log to restore to any second.',
        'Two numbers to know: <b>RPO</b> (recovery point objective: how much data you can afford to lose, e.g. 5 minutes) and <b>RTO</b> (recovery time objective: how long you can be down, e.g. 1 hour).',
        'Store backups in another region or account, and <b>test restores</b> regularly. An untested backup is a hope, not a backup.'
      ],
      say: 'Replicas protect against machine failure; backups protect against mistakes and corruption. I set RPO and RTO, keep backups off-site, use point-in-time recovery, and rehearse restores.',
      deep: {
        pic: 'Wedding photos saved only on the phone that also syncs deletions to the cloud: delete one by accident and it disappears everywhere. A separate hard disk copy from last month is what saves you.',
        how: [
          'Ransomware and bad deploys corrupt data that then replicates; immutable backups that even admins cannot delete protect against that.',
          'Backups of object storage use versioning and cross-region copies.'
        ],
        ex: 'A migration bug corrupts a column at 14:05. Point-in-time restore to 14:04 into a separate database, then copy back the correct values.',
        trade: ['Lower RPO and RTO need more frequent backups, standby systems and practice, which cost money.']
      },
      trap: '"We have a replica, so we don\'t need backups."'
    }
  ],
  qs: [
    ['How do you avoid single points of failure?', 'Find them by asking "what if only this dies?", then add independent redundancy (multiple instances across zones, redundant LBs, standby DB with failover), health checks, backups, and fallbacks for external dependencies.'],
    ['Active-active vs active-passive?', 'Active-active: all copies serve traffic. Active-passive: a standby takes over on failure. Active-active uses capacity better but is harder for writes.'],
    ['Why are replicas not backups?', 'Replicas copy every change, including accidental deletes and corruption. Backups let you restore to an earlier point.'],
    ['What are RPO and RTO?', 'RPO: maximum acceptable data loss measured in time. RTO: maximum acceptable downtime.']
  ],
  res: [['AWS Well-Architected: Reliability pillar', 'https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html']]
});

L('sd-microservices', {
  track: 'sd',
  title: 'Monolith vs microservices',
  why: '"Should this be microservices?" is a judgment question. Good answers show the costs, not just the benefits.',
  topics: [
    {
      t: 'What each one is',
      k: 'A monolith is one big kitchen where one team cooks everything. Microservices are a food court: separate stalls for dosa, biryani and juice, each with its own staff and fridge.',
      simple: [
        'A <b>monolith</b> is one application, deployed as one unit, usually with one database.',
        '<b>Microservices</b> are several small applications, each owning one business area and <b>its own data</b>, talking over the network.',
        'In between is the <b>modular monolith</b>: one deployable, but code split into clear modules with strict boundaries. It is often the best starting point.'
      ],
      say: 'A monolith deploys as one unit; microservices are independently deployable services that each own their data; a modular monolith keeps one deployable with strong internal boundaries.',
      deep: {
        pic: 'A food court lets the dosa stall close for cleaning without shutting the biryani stall, and each stall can hire more cooks at lunch. But now customers walk between counters, pay separately, and someone must make sure the order arrives together.',
        how: [
          'The defining rule: each service owns its data. Other services do not read its tables directly; they call its API or listen to its events.',
          'If services share one database and must be deployed together, you have a "distributed monolith": the costs of both and the benefits of neither.'
        ],
        ex: 'Payments, auth and notifications as separate services; product catalogue and orders still together in the main app.',
        trade: ['Independence comes with network calls, partial failures and harder debugging.']
      },
      trap: 'Several services sharing one database and calling it microservices.'
    },
    {
      t: 'Benefits and real costs',
      k: 'More stalls mean more freedom, but also more cash counters, more rent, and more walking for the customer.',
      simple: [
        '<b>Benefits</b>: deploy one part without redeploying everything; scale hot parts separately; failures stay contained; teams own their area end to end; each service can choose fitting technology.',
        '<b>Costs</b>: every call between services goes over the network, so it can be slow or fail. Keeping data consistent across services needs events and sagas. Debugging needs tracing across services. And you run more pipelines, monitoring and servers, and must version APIs between teams.',
        'A useful rule: microservices solve <b>organisation</b> and <b>scale</b> problems. If you do not have those problems, they mostly add cost.'
      ],
      say: 'Microservices give independent deployment, scaling, fault isolation and team ownership; they cost network failure modes, distributed data consistency, tracing and operational overhead. I adopt them when team or scale pressure justifies it.',
      deep: {
        pic: 'Moving from a joint family to separate flats. Everyone gets privacy and freedom, but now there are five electricity bills, five kitchens, and family dinners need planning.',
        how: [
          'A function call takes nanoseconds; a network call takes milliseconds and can fail. A request touching six services in a chain multiplies latency and failure probability.',
          'You need: timeouts and retries, circuit breakers, distributed tracing (a trace id across services), centralised logs, service discovery, and contract tests.'
        ],
        ex: 'A checkout calling cart, pricing, inventory, payment and notification services in sequence: if each is 99.9% available, the chain is about 99.5%. That is why non-critical calls become async events.',
        trade: ['Split too fine and every feature touches five services; too coarse and you are back to a monolith.']
      },
      trap: 'Listing only benefits.'
    },
    {
      t: 'How to split, and how services talk',
      k: 'Divide the food court by what customers order (dosa, biryani), not by kitchen tasks (chopping, frying).',
      simple: [
        'Split by <b>business capability</b>: users, payments, catalogue, orders, notifications. Not by technical layer (a "database service" is a smell).',
        '<b>Synchronous</b> calls (REST or gRPC) when the caller needs the answer now. Keep these chains short.',
        '<b>Asynchronous</b> events (queue or Kafka) for "something happened, whoever cares can react", like OrderPlaced triggering email and analytics.',
        'An <b>API gateway</b> gives clients one entry point and handles auth, rate limits and routing.',
        '<b>Service discovery</b> lets services find each other\'s current addresses (DNS in Kubernetes, Consul, cloud load balancers).'
      ],
      say: 'Split by business capability with each service owning its data; synchronous calls only where the answer is needed now, events for everything else; an API gateway at the edge and service discovery inside.',
      deep: {
        pic: 'In a hotel, reception (gateway) takes your request and routes it: housekeeping, room service, laundry. Departments do not walk into each other\'s storerooms; they ask, or they post a note on the board ("Room 204 checked out") that whoever cares acts on.',
        how: [
          'Strangler pattern: carve services out of a monolith one route at a time behind a proxy, instead of a big-bang rewrite.',
          'Each service gets its own CI/CD, dashboards and on-call owner.'
        ],
        ex: 'A dating app: profile, image, recommendation, swipe/match and chat services. Swipes write to the swipe service; a mutual like emits MatchCreated; chat and notifications react to it.',
        trade: ['Events decouple services but make "what happens when a user does X?" harder to see; keep diagrams and tracing.']
      },
      trap: 'Splitting by technical layer.'
    }
  ],
  qs: [
    ['What is a microservice architecture and its advantages?', 'Independently deployable services that each own a business area and its data. Advantages: independent deploys and scaling, fault isolation, team ownership, technology choice.'],
    ['What are the disadvantages?', 'Network latency and failures, distributed data consistency, harder debugging and testing, more infrastructure and operations work.'],
    ['When would you not use microservices?', 'Small team, early product, unclear domain boundaries: start with a modular monolith and extract services when scaling or team pressure appears.'],
    ['How do microservices communicate?', 'Synchronously via REST or gRPC where an immediate answer is needed, asynchronously via queues or event streams otherwise; through an API gateway at the edge.']
  ],
  res: [['Martin Fowler: Microservices', 'https://martinfowler.com/articles/microservices.html'], ['microservices.io: Patterns', 'https://microservices.io/patterns/']]
});

L('sd-geo', {
  track: 'sd',
  title: 'Location databases: geohash, quadtrees and space-filling curves',
  why: '"Find drivers or restaurants within 2 km" is a classic design question. Plain indexes on latitude and longitude do not answer it well.',
  topics: [
    {
      t: 'Why "nearby" is hard',
      k: 'A phone book is sorted by one thing: surname. "Everyone living near me" needs sorting by two things at once, and a list can only be sorted one way.',
      simple: [
        'A location has two numbers: latitude and longitude.',
        'A normal index sorts by one column. An index on latitude finds a thin horizontal strip of the whole world; an index on longitude finds a thin vertical strip. Intersecting two huge strips is slow.',
        'We need a way to turn "close in 2D" into "close in a sorted list", or a tree that splits space itself.'
      ],
      say: 'Single-column indexes find strips, not neighbourhoods. Geospatial indexes either map 2D locations onto a sortable 1D key, or recursively partition space.',
      deep: {
        pic: 'Finding friends near you using a list sorted only by how far north they live: you would also get people at the same latitude on the other side of the world.',
        how: [
          'Distance on Earth uses the haversine formula, but you only compute it for a small candidate set after an index narrows things down.'
        ],
        ex: 'A 2 km radius in a city of 1 million drivers should check a few hundred candidates, not 1 million.',
        trade: ['Exact distance for every row is correct but far too slow at scale.']
      },
      trap: 'Proposing two separate indexes on lat and lng and calling it done.'
    },
    {
      t: 'Geohash: a grid with a name for every square',
      k: 'Cut the world map in half, then each half in half, again and again. Write down which half you picked each time. Places that share a long beginning of that code are close together.',
      simple: [
        'Split the world into a grid of cells; each split adds a character to the cell\'s code. Longer codes mean smaller cells.',
        'Nearby places usually share a <b>prefix</b>, so a normal sorted index on the geohash string finds a neighbourhood with a prefix search.',
        'A cell at about 6 characters is roughly a little over a kilometre across; more characters give smaller cells (the exact size depends on latitude).',
        'Edge problem: two places across a cell border can have completely different codes. So you always search the target cell <b>plus its 8 neighbours</b>.'
      ],
      say: 'Geohash encodes a location as a string where shared prefixes mean nearby cells, so a normal index works. I query the cell and its eight neighbours to handle borders, then filter by exact distance.',
      deep: {
        pic: 'Indian PIN codes: addresses sharing the first digits are in the same region. But two houses on either side of a district border can have different codes even though they are next door, so you also check neighbouring codes.',
        how: [
          'Choose the precision so a cell is about the size of your search radius.',
          'Store geohash in an indexed column; query <code>WHERE geohash LIKE \'tdr1y%\'</code> for each of the 9 cells, then compute exact distance on the results.',
          'Redis GEO commands use a geohash-based sorted set internally for "within radius" queries.'
        ],
        ex: 'Restaurant search within 1 km: compute the user\'s 6-character cell, gather restaurants in it and its 8 neighbours (a few hundred), sort by exact distance, return the top 20.',
        trade: ['Fixed grid cells are uneven in density: a city cell may hold thousands of points while a desert cell holds none.']
      },
      trap: 'Forgetting the neighbour cells.'
    },
    {
      t: 'Quadtrees: split only where it is crowded',
      k: 'Divide a map into four squares. Any square with too many shops is divided into four again. Busy city centres end up with tiny squares; empty fields stay as one big square.',
      simple: [
        'A <b>quadtree</b> starts with one square covering the whole area.',
        'When a square holds more than a limit (say 100 points), split it into 4 child squares and move the points down.',
        'Dense areas get deep, small squares; sparse areas stay shallow.',
        'To search nearby, walk down to the square containing the user, then check neighbouring squares until you have enough results.',
        'Often kept in memory for fast-changing data like moving drivers.'
      ],
      say: 'A quadtree recursively splits space into four wherever there are too many points, so density adapts automatically; searches walk down to the user\'s cell and expand to neighbours.',
      deep: {
        pic: 'Delivery zones for a courier company: one zone covers a whole rural district, while a busy market area is split into a dozen tiny zones so no single courier is overloaded.',
        how: [
          'Insert and lookup are about O(log n) for balanced data.',
          'Moving points (drivers) need remove + insert on every update; at high update rates teams instead use a fixed grid of cells in memory and just move a driver id between cell sets.'
        ],
        ex: 'Ride-hailing: each city server keeps a quadtree or cell map of online drivers in memory, updated every few seconds from driver apps.',
        trade: ['Adapts to density, but is an in-memory structure you must shard and rebuild after restarts.']
      },
      trap: 'Rewriting a database index row on every driver location update.'
    },
    {
      t: 'Space-filling curves: Hilbert, S2 and H3',
      k: 'Draw one long wiggly line that visits every square on a map exactly once, without lifting the pencil. Number the squares in the order the line visits them. Squares with close numbers are usually close on the map.',
      simple: [
        'A <b>space-filling curve</b> turns each 2D cell into a single number by its position along the curve.',
        'The <b>Hilbert curve</b> is good at keeping nearby cells close in number, better than a simple zig-zag (Z-order, which geohash uses).',
        'Now a normal sorted index on that one number answers "nearby" with a few range scans.',
        'Real libraries: Google\'s <b>S2</b> (Hilbert curve on a cube projected onto the sphere) and Uber\'s <b>H3</b> (hexagonal cells, which have equal-distance neighbours).'
      ],
      say: 'Space-filling curves map 2D cells to a 1D number that preserves locality, so a normal index can serve proximity queries with a few range scans. Hilbert preserves locality better than Z-order; S2 and H3 are production libraries.',
      deep: {
        pic: 'A postman\'s route that snakes through every street of a neighbourhood. Houses visited one after another are almost always physically close, so "houses 120 to 140 on my route" is a compact area.',
        how: [
          'A circle search becomes a small set of curve ranges, each a fast range scan on a B-tree.',
          'Hexagons (H3) have six neighbours all at the same distance, which makes ring searches and surge-pricing zones neat.'
        ],
        ex: 'Store each restaurant with its S2 cell id; a 1 km search becomes about 8 to 20 cell-id ranges, each an indexed range query.',
        trade: ['More complex to explain than geohash; in an interview, geohash or quadtree plus a mention of S2/H3 is usually enough.']
      },
      trap: 'Overcomplicating: for static places in Postgres, PostGIS with a GiST index is often the practical answer.'
    }
  ],
  qs: [
    ['How would you find drivers within 2 km?', 'Map locations to cells (geohash, S2 or H3) or keep an in-memory quadtree/grid per city; fetch candidates from the user\'s cell and neighbours; filter by exact distance; keep moving drivers in memory or Redis GEO.'],
    ['What is a geohash and its edge problem?', 'A string encoding of a grid cell where shared prefixes mean nearby. Nearby points across cell borders can have different prefixes, so search neighbouring cells too.'],
    ['What is a quadtree?', 'A tree that splits a square into four whenever it holds too many points, adapting to density.'],
    ['Why use a Hilbert curve?', 'It maps 2D cells to 1D numbers while keeping nearby cells close in number, so normal indexes can answer proximity queries with few range scans.']
  ],
  res: [['Uber H3 documentation', 'https://h3geo.org/docs/'], ['PostGIS documentation', 'https://postgis.net/documentation/']]
});
