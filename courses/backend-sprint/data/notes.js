/* Key ideas from each video of Gaurav Sen's System Design playlist, summarised in our own words
   as study notes. They are not transcripts: watch the videos for his full explanations. */

S.vnotes = {
  1: { labs: ['spof', 'lb'], ideas: [
    'Told as a growing pizza shop: make the one chef faster (vertical scaling), prepare dough at quiet hours (precomputing), keep a backup chef (no single point of failure), then hire more chefs (horizontal scaling).',
    'Splitting chefs by speciality (pizza vs garlic bread) is the microservices idea: route each order to the team that is best at it.',
    'A second shop in another area is like a second data centre: it survives a local outage and serves nearby customers faster. A central router should send each order to the shop with the lowest total time to the customer, not at random: smart load balancing.',
    'Decouple: the delivery agent should not care whether he carries pizza or burgers. Good systems separate concerns and log events so you can find what went wrong.',
    'High-level design is about these boxes and how they talk; low-level design is about the classes and code inside one box.'
  ] },
  2: { labs: ['lb', 'spof'], ideas: [
    'Vertical scaling: a bigger machine. Simple, data stays consistent, calls stay in-process, but there is a hardware ceiling and one machine is a single point of failure.',
    'Horizontal scaling: more machines behind a load balancer. Scales almost without limit and survives failures, but calls go over the network and keeping data consistent is harder.',
    'Real systems mix both: reasonably big machines, and many of them.'
  ] },
  3: { labs: ['ring', 'lb'], ideas: [
    'Spreading requests evenly is easy with "hash of request id mod number of servers".',
    'Servers often cache data per user, so the same user should keep going to the same server.',
    'The trouble starts when a server is added or removed: "mod N" changes for almost every key, so nearly every user lands somewhere new and every cache goes cold at once.',
    'That problem is what consistent hashing solves (next video).'
  ] },
  4: { labs: ['ring'], ideas: [
    'Put both servers and keys on a circle of hash values; each key belongs to the next server clockwise.',
    'Adding or removing a server only moves the keys in one arc, roughly 1/N of them.',
    'With few servers the arcs are uneven, so one server can get far more load.',
    'Virtual nodes: hash each server many times with different hash functions so it appears at many points; load evens out, and a bigger server can get more points.'
  ] },
  5: { labs: ['queue'], ideas: [
    'A shop taking orders: you do not make the customer wait while the pizza bakes; you give a receipt and work on it asynchronously.',
    'Orders must be persisted, or a crashed shop loses them. A server that dies needs its pending orders handed to others without duplicating the ones already done.',
    'A notifier with heartbeats spots dead servers; reassigning their work needs care so an order is not cooked twice.',
    'A message queue packages all of this: persistence, assignment to workers, redelivery when a worker dies.'
  ] },
  6: { labs: ['circuit', 'spof'], ideas: [
    'A microservice is a small service owning one business capability and its own data, talking to others over the network.',
    'A monolith is not automatically bad: it is simpler to deploy, test and debug, and fine for small teams. A monolith can still run on many machines.',
    'Microservices help when teams are large and parts need to scale or deploy independently; the cost is network calls, harder debugging and distributed failures.',
    'If two services always call each other for every request, they probably belong together.'
  ] },
  7: { labs: ['shard', 'ring'], ideas: [
    'Sharding splits data horizontally by a key (for example user id ranges) across database servers.',
    'Pain points: joins across shards are expensive, and a fixed number of shards is hard to change; a hot shard can be split again with hierarchical sharding (a shard of shards).',
    'Each shard needs replicas (master and slaves) so one dead machine does not lose a slice of users.',
    'Before sharding, try indexing and other simpler fixes; sharding is operationally heavy.'
  ] },
  8: { labs: ['cache'], ideas: [
    'Caches save repeated network calls and repeated computation, and reduce database load.',
    'Caches are small, so eviction policy matters: LRU is the common default.',
    'A cache that is too small for the working set thrashes: it keeps evicting what is about to be used.',
    'Cache placement: inside each server (fast, but copies disagree) or a global cache like Redis (consistent, one more hop).',
    'Write-through vs write-back trade consistency against write speed; stale data in a cache can be dangerous (a password change, a payment status).'
  ] },
  9: { labs: ['spof'], ideas: [
    'A single point of failure is any component whose failure takes down the whole system.',
    'Fix it with redundancy at every layer: several app servers, replicated databases, and more than one load balancer (for example several behind DNS). If one box fails with probability p, two independent boxes both fail with p squared.',
    'Whole regions fail too, so critical systems run in more than one data centre.',
    'Chaos engineering (deliberately killing things in production, like Netflix\'s Chaos Monkey) proves the redundancy actually works.'
  ] },
  10: { labs: ['estimate'], ideas: [
    'A CDN keeps copies of static content (images, video, scripts) on servers close to users, cutting latency.',
    'It also takes load off your own servers and can respect regional rules about what content may be served where.',
    'You can build one, but most companies use a provider; content is pushed or pulled to edge locations.'
  ] },
  11: { labs: ['queue', 'idem', 'outbox'], ideas: [
    'Publisher-subscriber: a service publishes an event to a broker and does not wait for, or even know, the subscribers.',
    'This decouples services and keeps the publisher fast, and a broker can retry delivery.',
    'Danger: there is no transaction across services. His example: a commission service deducts its fee while the transfer service is down, and a second transfer then passes a balance check it should have failed.',
    'Retries cause duplicates, so subscribers must be idempotent, for example by tracking a request id.'
  ] },
  12: { labs: ['outbox', 'queue'], ideas: [
    'In an event-driven system, services react to events and keep their own copies of the data they need.',
    'Timestamped events let a game server rewind to the moment a shot was fired (lag compensation). The same kind of log lets you replay history to debug, or rebuild a brand-new service by replaying every event into it.',
    'Event logs grow, so they get compacted (snapshots).',
    'Downsides: harder to reason about flow and to keep everything consistent; external calls cannot simply be "replayed" without care.'
  ] },
  13: { labs: ['lsm', 'quorum'], ideas: [
    'A document store keeps a whole object together as one blob, which suits reads and writes that use the whole object, and makes adding fields cheap.',
    'NoSQL systems are designed for horizontal partitioning and availability, and are good at aggregations.',
    'Costs: weaker transactions and consistency, no foreign keys, manual joins, and reading one field across all objects is slow.',
    'Cassandra-style internals: keys hashed onto a ring, replicated to the next nodes, read with quorums that take the newest timestamp.',
    'Writes go to an in-memory log, are flushed as immutable sorted files, merged by compaction; deletes are tombstones.'
  ] },
  14: { labs: [], ideas: [
    'An API is a contract: what it is called, what it takes, what it returns, and which errors it can raise. Not how it works inside.',
    'Name it for exactly what it does; avoid extra parameters that change its meaning, and responses stuffed with data "for the future".',
    'Define the expected errors (not found, deleted), not every possible one.',
    'No hidden side effects: an endpoint called setAdmins should not quietly create groups or members.',
    'Big responses need pagination or fragmentation; decide how fresh the data must be, and under heavy load degrade gracefully (smaller responses, cached data).'
  ] },
  15: { labs: ['geo', 'realtime'], ideas: [
    'Start from features and work backwards to services and data, rather than starting with tables.',
    'Images: store files in object storage with a CDN and keep only the URL in the database; database extras (transactions, indexes, updates) do not help image bytes. Do not fight an interviewer who prefers blobs.',
    'A gateway handles authentication once instead of every service doing it; a sessions service maps users to connections for chat.',
    'Chat needs server push, so use a persistent connection (WebSocket, XMPP-style) rather than HTTP polling.',
    'Recommendations by location, age and gender: one index cannot serve all three, so partition by location first, then filter.'
  ] },
  16: { labs: ['fanout', 'cache'], ideas: [
    'Ask which features the interviewer wants; do not assume.',
    'Likes can belong to posts or comments, so model a parent id plus type, and keep counts in a separate aggregate instead of counting rows on every read.',
    'A feed computed on every request (followees, then their posts) is too slow; precompute each user\'s feed and keep it in a cache.',
    'Celebrities break push fan-out: millions of writes per post. Use pull for them and push for everyone else (hybrid).'
  ] },
  17: { labs: ['realtime', 'queue', 'idem'], ideas: [
    'Keep gateways thin: connection memory is precious, so a sessions service tracks which user is on which gateway and routes messages.',
    'Ticks: sent when the server has persisted the message, delivered when the recipient\'s device acknowledges, read when the chat is opened.',
    'Last seen comes from user actions only; background requests made by the app should not count.',
    'Groups are fanned out by a group service; capping group size keeps fan-out bounded.',
    'On peak days (New Year, festivals), shed load by dropping less important features (last seen, receipts) and keep message delivery.'
  ] },
  18: { labs: ['estimate'], ideas: [
    'Every video is encoded into many formats and resolutions, so one upload becomes many files.',
    'Split the video into chunks and process them in parallel on many machines; chunk on scene boundaries so playback does not stall at awkward moments.',
    'Watch patterns matter: if people jump around, fetch only what is asked; if they watch straight through, prefetch ahead.',
    'Cache boxes placed inside internet providers (Netflix Open Connect) serve most traffic locally and are filled at quiet hours.'
  ] },
  19: { labs: ['estimate'], ideas: [
    'Capacity planning with stated assumptions: users, uploads per day, size per upload, number of encoded copies, retention.',
    'No captions were available for this video, so this note is based on the estimation lesson rather than the video itself.'
  ] },
  20: { labs: ['lsm'], ideas: [
    'B+ trees give log-time reads and writes but each write costs disk I/O.',
    'Batch writes in memory and append them to a log: very fast writes, but reading a log is a slow scan.',
    'Flush each batch as a sorted file so it can be binary searched, and merge small files into bigger ones in the background, like merge sort.',
    'Bloom filters per file say "definitely not here" so most files are skipped on reads. Sorted files are SSTables; merging is compaction.'
  ] },
  21: { labs: ['splitbrain', 'twopc', 'quorum'], ideas: [
    'One database is a single point of failure, so keep a copy on other hardware, updated synchronously or asynchronously.',
    'Master-slave: writes only on the master, replicas for reads and backup. Master-master spreads writes but a network split causes split brain: both accept conflicting writes.',
    'Adding a third node as arbiter is the start of distributed consensus: nodes must agree on the next state.',
    'Related tools: two-phase commit (correct but slow), MVCC (multiple versions, used by Postgres), sagas (long transactions with compensations, like holding funds before charging).',
    'Combine sharding with a replica per shard so a failed shard fails over.'
  ] },
  22: { labs: ['geo'], ideas: [
    'Postal codes are not distances: two adjacent codes can be separated by a railway line.',
    'Each bit of a coordinate halves the range; interleaving x and y bits picks a quadrant, so a shared prefix usually means nearby.',
    'A quadtree splits a region into four when it holds too many points: deep in cities, shallow in villages.',
    'Range queries are easy in one dimension, so map 2D to 1D with a space-filling curve; the Hilbert curve keeps nearness best, with edge cases at boundaries.'
  ] },
  23: { labs: ['twopc', 'quorum', 'splitbrain'], ideas: [
    'Consistency means all copies of data agree. Copies exist because one server is a single point of failure, has a scaling limit and is far from some users.',
    'Propagating updates needs acknowledgements and retries, and you can never be fully sure the other side committed (the Two Generals problem).',
    'With a leader and followers, a lagging follower either serves stale data or makes callers wait: consistency vs availability.',
    'Two-phase commit gives strong consistency at the cost of availability and speed: rows locked by a prepared transaction block other writers (and locking reads) until the decision arrives.',
    'Most features are fine with eventual consistency; keep strong consistency for things like money.'
  ] },
  24: { labs: ['estimate', 'queue'], ideas: [
    'A mock interview for short videos: clarify non-functional needs first (availability high, consistency relaxed, upload must feel instant).',
    'Estimate early: about 100 reads for every write; hundreds of GB per day raw, over a TB with all encodings.',
    'Videos in object storage plus CDN, flexible video metadata in a document store, user data in a relational database, each with a reason.',
    'Upload returns 202 and goes through a queue into a pipeline (validate, moderate, chunk, encode in parallel, store per region): the queue decouples arrival rate from processing rate.',
    'Feedback from the interviewer: do cost estimation earlier, and admit honestly what you have not used rather than guessing.'
  ] },
  25: { labs: [], ideas: [
    'Do not go deep too early: state the high-level piece, pause, and let the interviewer steer.',
    'Do not arrive with a favourite architecture to force onto every problem; requirements will change during the round.',
    'Keep it simple and step back often; if one part of the diagram is huge and the rest thin, rebalance.',
    'Justify every choice ("why Cassandra here?") and know real technologies by name.',
    'He sums it up as three pillars: clear thinking, flexibility and knowledge.'
  ] },
  26: { labs: [], ideas: [
    'A walkthrough of his paid course. The one useful idea for us: fundamentals first, then high-level design, then low-level design (classes and code for one component), which is also the order of this plan.'
  ] }
};

/* A few extra details from the playlist that the lessons did not yet cover, added to "Go deeper". */
(function () {
  function more(lessonId, topicIndex, lines) {
    const lesson = S.lessons[lessonId];
    if (!lesson || !lesson.topics[topicIndex]) return;
    const topic = lesson.topics[topicIndex];
    topic.deeper = (topic.deeper || []).concat(lines);
  }
  more('sd-consistency', 2, [
    'Why agreement is hard at all: the Two Generals problem. If every message can be lost, a sender can never be completely sure the other side received and acted on its last message, and acknowledging the acknowledgement never ends. Real protocols accept this and rely on timeouts, retries with ids, and a single place (a leader or coordinator log) that decides.'
  ]);
  more('sd-caching', 2, [
    'Thrashing: if the cache is just a little smaller than the set of keys being used in a loop, LRU evicts exactly the key needed next and the hit ratio falls to zero. Size the cache from the hot set, and watch hit ratio and eviction rate, not only memory. Try it in the Cache eviction lab.'
  ]);
  more('sd-sharding', 3, [
    'Hierarchical sharding: when one shard gets hot (one big country, a festival-day spike), split that shard again into mini-shards behind a small router, instead of re-sharding everything. Try it in the Shard key lab.'
  ]);
  more('sd-replication', 3, [
    'Gaurav Sen\'s example of split brain: two masters lose the link between them, a user withdraws 100 on one and 50 on the other from a balance of 120, and both succeed. A third node that both must agree with (a majority) turns this into a consensus problem. Try it in the Split brain lab.'
  ]);
})();
