/* Design walkthroughs (System design track). Original explanations. */

L('sd-feed', {
  track: 'sd',
  title: 'Design walkthrough: a photo-sharing news feed',
  why: 'The classic read-heavy design: uploads, follows, and a fast feed for hundreds of millions of users, including celebrities.',
  topics: [
    {
      t: 'Scope, numbers and the data model',
      k: 'Before building a notice board for a whole city, ask how many people post, how many read, and how often.',
      simple: [
        'Clarify: post photos with captions, follow people, see a feed of followed accounts newest first (or ranked), like and comment. Out of scope unless asked: stories, ads, search.',
        'Numbers (assumptions): 500 million daily users, 50 million new photos a day, each user opens the feed about 10 times a day. Reads: 5 billion feed loads a day ≈ 50,000 a second. Writes: about 600 photos a second. Heavily read-heavy.',
        'Data: <code>users</code>, <code>follows (follower_id, followee_id)</code>, <code>posts (id, author_id, caption, media_key, created_at)</code>, <code>likes</code>, <code>comments</code>.',
        'Photos go to <b>object storage</b> and are served through a <b>CDN</b>; the database stores only the key and metadata.'
      ],
      say: 'It is extremely read-heavy: tens of thousands of feed reads per second versus hundreds of uploads. Media goes to object storage behind a CDN; the database holds metadata and the follow graph.',
      deep: {
        pic: 'A city notice board system: very few people pin notices, but everyone walks past and reads several times a day. So you invest in making reading instant, even if pinning takes a moment longer.',
        how: [
          'Upload flow: client asks API for a pre-signed upload URL, uploads directly to storage, then calls <code>POST /posts</code> with the media key. A background job creates resized versions (thumbnail, feed size, full size).',
          'Post ids are time-ordered (Snowflake-style) so sorting by id is sorting by time.'
        ],
        ex: '50 million photos × about 2 MB stored across sizes ≈ 100 TB a day: object storage, lifecycle rules, CDN.',
        trade: ['Pre-generating several image sizes costs storage but saves bandwidth and CPU on every view.']
      },
      trap: 'Starting with the feed algorithm before the basic numbers and data model.'
    },
    {
      t: 'Building the feed: push, pull, or both',
      k: 'Push: the postman puts a copy of every new letter into each subscriber\'s mailbox right away. Pull: each person goes to every friend\'s house and checks for new letters when they want to read.',
      simple: [
        '<b>Fan-out on read (pull)</b>: when you open the app, fetch recent posts from everyone you follow and merge them. Writes are cheap, reads are expensive (following 500 people means 500 lookups).',
        '<b>Fan-out on write (push)</b>: when someone posts, add the post id to a precomputed feed list for each follower (stored in Redis or a wide-column store). Reads are one fast lookup; writes are expensive.',
        'The problem with push: a celebrity with 50 million followers would cause 50 million writes per post.',
        '<b>Hybrid</b> (the usual answer): push for normal users; for celebrities, do not push. At read time, merge your precomputed feed with recent posts from the few celebrities you follow.'
      ],
      say: 'I precompute feeds by fan-out on write for normal accounts, skip fan-out for celebrities and merge their recent posts at read time. Reads become one cache lookup plus a small merge.',
      deep: {
        pic: 'A school sends notes home with each child (push) for normal announcements. But the principal\'s 2,000-copy newsletter is not hand-delivered; it is pinned at the gate, and parents pick it up when they visit (pull).',
        how: [
          'Feed cache per user: a Redis list or sorted set of the latest ~500 post ids, trimmed as new ones arrive.',
          'Fan-out runs asynchronously: the post is saved, a PostCreated event triggers fan-out workers. The author sees their post immediately (read-your-writes) even if followers get it seconds later.',
          'Inactive users (not opened the app in 30 days) can be skipped during fan-out and their feed built on demand.'
        ],
        ex: 'Normal user with 300 followers posts: 300 list inserts by workers in well under a second. Celebrity posts: one insert into their own posts list; followers pull it at read time.',
        trade: ['Push uses lots of storage and write capacity but gives instant reads; pull saves writes but slows reads. Hybrid balances them with a threshold (say 100,000 followers).']
      },
      trap: 'Pure fan-out on write without addressing celebrities.'
    },
    {
      t: 'Reading, ranking and counters',
      k: 'Getting your newspaper is fast if it is already printed and folded on your doorstep. Deciding the order of stories is the editor\'s job, done in advance where possible.',
      simple: [
        'Feed read: get the user\'s cached post ids, merge celebrity posts, fetch post details (batch, cached), return a page with a cursor.',
        'Ranking: chronological is simple; a ranked feed scores candidates (closeness to the author, recency, engagement) and re-orders them. Mention it, keep it simple unless asked.',
        '<b>Like counts</b> are hot: millions of increments on popular posts. Count in Redis (or sharded counters) and flush totals to the database periodically. Exact numbers are not critical; eventual consistency is fine.',
        'Comments: stored per post, paginated.'
      ],
      say: 'Feed reads are a cached id list plus batched post lookups with cursor pagination. Like counts are aggregated in Redis and flushed asynchronously, accepting slight staleness.',
      deep: {
        pic: 'A cricket stadium does not update the official scoreboard one ball at a time for the crowd noise meter; it shows a rounded number that refreshes every few seconds.',
        how: [
          'Sharded counter: split one hot counter into N sub-counters; increments pick a random one; reads sum them.',
          'Post details cache (post id → JSON) has a very high hit rate because popular posts are read by many.'
        ],
        ex: 'A viral post gets 20,000 likes a second: incremented in Redis, flushed every 5 seconds as one update, so the database sees one write per post per 5 seconds.',
        trade: ['Approximate counts are fine for likes; never for money.']
      },
      trap: 'UPDATE posts SET likes = likes + 1 on every like for viral posts.'
    },
    {
      t: 'Failure and scale walk-through',
      k: 'Check each part: what if it is slow, broken, or flooded?',
      simple: [
        'Fan-out workers fall behind: posts appear late in feeds but nothing is lost (events in a durable queue). Alert on lag.',
        'Feed cache lost: rebuild on demand by pulling from followed accounts (slower first load).',
        'Storage or CDN problems: serve lower resolution or placeholders.',
        'Scale: shard posts by author id, feeds by user id, follows by follower id (plus a reverse table by followee for fan-out).'
      ],
      say: 'Fan-out is async and durable, caches can be rebuilt by pull, media degrades gracefully, and data is sharded by the id each query uses.',
      deep: {
        pic: 'If the newspaper delivery van breaks down, you can still go to the shop and buy one. Slower, but you get the news.',
        how: ['Two copies of the follow graph: by follower (who do I follow, for pull) and by followee (who follows me, for fan-out).'],
        ex: 'Region outage: users are routed to another region; feeds rebuild from posts replicated cross-region.',
        trade: ['Duplicating the follow graph doubles its storage, but each query becomes a single-shard lookup.']
      },
      trap: 'Not saying what happens when the cache is empty.'
    }
  ],
  qs: [
    ['Fan-out on write vs fan-out on read?', 'Write: precompute each follower\'s feed when a post is created (fast reads, expensive writes). Read: assemble the feed at read time (cheap writes, slow reads). Hybrid handles celebrities by pulling their posts at read time.'],
    ['How do you handle celebrities in a news feed?', 'Do not fan out their posts; merge their recent posts into followers\' feeds at read time.'],
    ['How do you store and serve photos?', 'Direct upload to object storage via pre-signed URLs, generate resized versions asynchronously, serve via CDN; DB stores metadata and keys.'],
    ['How do you handle like counts on viral posts?', 'Aggregate increments in Redis or sharded counters and flush periodically; slight staleness is acceptable.']
  ],
  res: [['System Design Primer: Design a Twitter timeline', 'https://github.com/donnemartin/system-design-primer/blob/master/solutions/system_design/twitter/README.md']]
});

L('sd-chat', {
  track: 'sd',
  title: 'Design walkthrough: a chat messenger',
  why: 'Tests real-time connections, delivery guarantees, ordering, offline users, groups and presence: everything at once.',
  topics: [
    {
      t: 'Scope and the connection layer',
      k: 'Every user keeps a phone line open to the post office. The post office must remember which counter each person\'s line is plugged into.',
      simple: [
        'Clarify: one-to-one and group chats, sent/delivered/read ticks, offline messages, last seen, media sharing. Probably end-to-end encryption.',
        'Clients keep a persistent <b>WebSocket</b> to a fleet of <b>connection gateway</b> servers. Each gateway holds many thousands of open connections.',
        'A <b>session service</b> (often Redis) records which gateway each online user is connected to: <code>user_42 → gateway_17</code>.',
        'Gateways are thin: they move bytes. Business logic lives in a separate <b>chat service</b>.'
      ],
      say: 'Clients hold WebSockets to a gateway fleet; a session store maps each online user to their gateway; gateways stay thin and forward to a chat service.',
      deep: {
        pic: 'A hotel switchboard: each guest\'s room phone is plugged into one switchboard panel. The front desk keeps a list of "room 204 is on panel 3" so calls can be routed.',
        how: [
          'Heartbeats every 20 to 30 seconds keep connections alive through mobile networks and let gateways detect dead clients.',
          'A gateway can hold a large number of mostly idle connections; memory per connection, not CPU, is often the limit.',
          'Load balancers route new connections by least connections; connections stay pinned to their gateway.'
        ],
        ex: '50 million concurrent users ÷ about 100,000 connections per gateway ≈ 500 gateway servers, plus headroom.',
        trade: ['Persistent connections give instant delivery but cost memory and make deploys trickier (drain connections gradually).']
      },
      trap: 'Forgetting how a message finds the recipient\'s gateway.'
    },
    {
      t: 'Sending a message and the ticks',
      k: 'One tick: the post office got your letter. Two ticks: it reached your friend\'s house. Blue ticks: your friend opened it.',
      simple: [
        '1. The sender\'s app creates a <b>client message id</b> (for dedupe) and sends the message over its WebSocket.',
        '2. The chat service stores it durably (wide-column store keyed by conversation id, ordered by a per-conversation sequence number), then acknowledges: <b>one tick (sent)</b>.',
        '3. It looks up the recipient\'s gateway in the session store and pushes the message.',
        '4. The recipient\'s app acknowledges receipt: <b>two ticks (delivered)</b>, sent back to the sender.',
        '5. When the chat is opened, the app sends a read receipt: <b>read</b>.',
        'If the recipient is offline, the message waits in storage and a <b>push notification</b> is sent; when they reconnect, the app asks for everything after the last sequence number it has.'
      ],
      say: 'Store first, then acknowledge sent; deliver via the recipient\'s gateway and mark delivered on their ack; read on open. Offline recipients get a push and sync by last sequence number on reconnect. Client message ids make retries idempotent.',
      deep: {
        pic: 'Registered post: the post office stamps your receipt when it accepts the letter, the recipient signs on delivery, and you get the signed slip back. If nobody is home, the letter waits at the local office and a card is left at the door.',
        how: [
          'Retries are safe because the server dedupes on the client message id.',
          'Per-conversation sequence numbers give a clear order and make "give me everything after #1042" simple.',
          'Messages can be deleted from the server after delivery to all devices (a privacy-focused design) or kept for multi-device history.'
        ],
        ex: 'Sender loses network right after sending: the app retries with the same client message id; the server recognises it and returns the original acknowledgement, so no duplicate appears.',
        trade: ['Storing everything forever enables search and multi-device history but costs storage and privacy.']
      },
      trap: 'Pushing to the recipient before storing the message.'
    },
    {
      t: 'Groups, ordering and media',
      k: 'A group message is one letter photocopied for every member, all with the same page number so everyone reads them in the same order.',
      simple: [
        'Group messages get one sequence number per group, so every member sees the same order.',
        'Fan-out: the chat service looks up members and delivers to each online member\'s gateway; offline members sync later.',
        'Large groups: cap size (many apps do) or fan out asynchronously through a queue.',
        'Media: upload to object storage (encrypted), send a small message containing the media reference; recipients download from the CDN.'
      ],
      say: 'One sequence per conversation for ordering, async fan-out to group members, and media uploaded separately with only a reference sent through chat.',
      deep: {
        pic: 'A class WhatsApp group\'s numbered announcements: everyone sees announcement #31 before #32, no matter when their phone was online.',
        how: [
          'With end-to-end encryption, the server cannot read content; for groups, the sender encrypts for each member device or uses a shared group key.',
          'Ordering across devices of the same user relies on the server sequence, not device clocks.'
        ],
        ex: 'A 256-member group message: stored once, delivered to 180 online members immediately through their gateways, 76 offline members receive push notifications and sync on reconnect.',
        trade: ['Per-conversation sequencing is easy to reason about but makes one conversation a single hot partition; fine because one conversation\'s rate is limited by humans.']
      },
      trap: 'Ordering by device timestamps.'
    },
    {
      t: 'Presence ("online" and "last seen")',
      k: 'A light outside each door: on while you are home, and a note saying when you last left.',
      simple: [
        'When a connection is active, the gateway refreshes a key like <code>presence:user_42</code> in Redis with a short TTL (say 60 seconds) on every heartbeat.',
        'If heartbeats stop, the key expires: the user is offline. Store the expiry time as "last seen".',
        'Do not broadcast every presence change to every contact; send presence only to users who currently have that chat open, or fetch on demand.'
      ],
      say: 'Presence is a heartbeat-refreshed TTL key; expiry means offline and records last seen. Presence updates are sent only to interested viewers to avoid a broadcast storm.',
      deep: {
        pic: 'A "back in 5 minutes" sign that automatically flips to "closed" if nobody renews it.',
        how: ['A short grace period avoids flicker when a phone briefly loses signal.'],
        ex: 'User with 800 contacts goes online: no 800 notifications. Only the 2 people currently viewing their chat see "online".',
        trade: ['Less accurate presence for people not looking, in exchange for far less traffic.']
      },
      trap: 'Broadcasting presence changes to every contact.'
    }
  ],
  qs: [
    ['How does a message find the recipient?', 'A session store maps each online user to their gateway server; the chat service pushes through that gateway.'],
    ['How do sent, delivered and read ticks work?', 'Sent: server stored it and acknowledged. Delivered: recipient device acknowledged receipt. Read: recipient opened the chat and sent a read receipt.'],
    ['What happens if the recipient is offline?', 'The message stays in storage, a push notification is sent, and the app syncs everything after its last sequence number on reconnect.'],
    ['How do you keep messages in order?', 'A per-conversation sequence number assigned by the server; clients order and sync by it.'],
    ['How do you implement last seen?', 'Heartbeats refresh a TTL key; when it expires, record the time as last seen.']
  ],
  res: [['MDN: WebSockets API', 'https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API']]
});

L('sd-video', {
  track: 'sd',
  title: 'Design walkthrough: video upload, processing and streaming',
  why: 'Covers long-form streaming (Netflix-style) and short-video feeds (TikTok-style): pipelines, transcoding, CDNs and prefetching.',
  topics: [
    {
      t: 'From upload to "ready to watch"',
      k: 'A film reel arrives at a studio. It is cut into short pieces, each piece is copied in several sizes by many workers at once, then the pieces are sent to cinemas near every audience.',
      simple: [
        'Upload: the client uploads the original file directly to object storage (resumable, multipart uploads for big files).',
        'An event starts a <b>processing pipeline</b>: validate the file, then split the video into <b>chunks</b> of a few seconds.',
        'Each chunk is <b>transcoded</b> into several resolutions and bitrates (for example 240p to 4K) and formats, in parallel across many workers.',
        'Extra steps: thumbnails, subtitles, audio tracks, content checks (moderation, copyright).',
        'Outputs are <b>packaged</b> for adaptive streaming and pushed to the <b>CDN</b>. Metadata (title, status, available resolutions) goes to the database.'
      ],
      say: 'Upload to object storage, then an event-driven pipeline splits into chunks, transcodes chunks in parallel into multiple resolutions, generates thumbnails and checks, packages for adaptive streaming, and distributes via CDN.',
      deep: {
        pic: 'A bakery receiving one huge cake order: the cake is cut into slices, many bakers decorate slices at the same time in different styles, and the finished boxes go to shops across town.',
        how: [
          'The pipeline is a DAG (a graph of tasks with dependencies): thumbnails can run in parallel with transcoding; packaging waits for all chunks.',
          'Each task is idempotent and checkpointed, so a failed chunk retries alone rather than redoing the whole video.',
          'A workflow engine or queue-per-stage coordinates it; status updates let the creator see "processing 60%".'
        ],
        ex: 'A 2-hour film in 4-second chunks: 1,800 chunks × 6 renditions = 10,800 small transcode jobs that can run on hundreds of workers simultaneously.',
        trade: ['Smaller chunks give more parallelism and faster recovery but more overhead per chunk.']
      },
      trap: 'Transcoding the whole video in one job on one machine.'
    },
    {
      t: 'Adaptive bitrate streaming',
      k: 'A water tap that automatically opens wider when the pipe is clear and narrows when pressure drops, so the water never stops completely.',
      simple: [
        'The video is stored as many short segments in several qualities. A <b>manifest</b> file lists them (HLS and DASH are the common formats).',
        'The player downloads segments one by one. If the network is fast, it picks higher quality for the next segment; if slow, lower quality.',
        'That is why quality changes mid-video instead of stopping to buffer.',
        'Segments are plain files over HTTP, so CDNs cache them like any other file.'
      ],
      say: 'Videos are split into short segments at several bitrates listed in an HLS or DASH manifest; the player switches quality per segment based on measured bandwidth, and CDNs serve segments as ordinary files.',
      deep: {
        pic: 'Ordering a meal in courses: if the kitchen gets busy, the next course comes as a simpler dish rather than making you wait an hour.',
        how: [
          'Popular titles can be pre-positioned on CDN edges before release (push); long-tail content is pulled on demand.',
          'Some streaming companies place their own cache servers inside internet providers\' networks to serve popular content locally.'
        ],
        ex: 'On a train: segments at 1080p, then the network weakens, the player drops to 480p for a few segments, then climbs back.',
        trade: ['More renditions mean smoother adaptation but more storage and transcoding cost.']
      },
      trap: 'Serving one big MP4 file to every device.'
    },
    {
      t: 'Short-video feeds (TikTok-style)',
      k: 'A TV channel that never asks what you want to watch; it keeps playing the next thing it guesses you will like, and has it ready before the current one ends.',
      simple: [
        'Short videos (seconds to a few minutes) are processed like long ones, just faster, often with fewer renditions.',
        'The home feed is a <b>recommendation</b> feed, not a follow feed: a service picks candidates (trending, similar to what you watched, from creators you like) and ranks them.',
        '<b>Prefetching</b>: while you watch video 1, the app downloads the start of videos 2 and 3, so swiping feels instant.',
        'Watch signals (watch time, replays, skips, likes) stream back as events to update recommendations.'
      ],
      say: 'Short-video feeds are recommendation-driven: candidate generation, ranking, and client-side prefetching of the next few videos, with watch events streamed back to update models.',
      deep: {
        pic: 'A street food stall that starts frying the next plate as soon as it sees you reaching for your last bite.',
        how: [
          'Candidate generation narrows millions of videos to a few hundred; ranking orders them; a final step adds variety and filters already-seen items.',
          'Events from billions of views flow through Kafka-like streams into feature stores and model training.'
        ],
        ex: 'The app keeps a buffer of the next 5 recommended video ids and prefetches the first 1 to 2 seconds of the next 2.',
        trade: ['Prefetching wastes bandwidth when users close the app, in exchange for instant swipes.']
      },
      trap: 'Designing the feed like a follower timeline.'
    },
    {
      t: 'Numbers and failure points',
      k: 'Check the size of the water tank and what happens if a pipe bursts.',
      simple: [
        'Storage grows by hundreds of TB a day for large platforms (see the estimation lesson); object storage with tiering is the only realistic option.',
        'Bandwidth is the biggest cost; the CDN carries almost all of it.',
        'Failures: a transcoding worker dies (retry that chunk), a corrupt upload (fail validation early, tell the creator), CDN edge issues (fail over to other edges or origin shield), metadata DB down (playback of cached content can continue).'
      ],
      say: 'Object storage for petabytes, CDN for bandwidth, idempotent chunk-level retries in the pipeline, and early validation of uploads.',
      deep: {
        pic: 'A courier hub: if one van breaks down, only its parcels are reassigned; the rest of the deliveries continue.',
        how: ['An "origin shield" layer between edges and origin collapses many edge misses into one origin request.'],
        ex: 'A viral video\'s first minutes: thousands of edges request it at once; the shield fetches it once from storage.',
        trade: ['Extra cache layers add a little latency on the first miss but protect the origin.']
      },
      trap: 'Ignoring bandwidth when estimating.'
    }
  ],
  qs: [
    ['How does a video platform process uploads?', 'Direct upload to object storage; an event-driven DAG pipeline validates, chunks, transcodes chunks in parallel to many renditions, makes thumbnails, runs checks, packages for HLS/DASH and distributes to a CDN.'],
    ['What is adaptive bitrate streaming?', 'Video split into segments at multiple bitrates; the player picks each next segment\'s quality based on current bandwidth.'],
    ['How do short-video apps make swiping instant?', 'They prefetch the beginning of the next few recommended videos while the current one plays.']
  ],
  res: [['Apple: HTTP Live Streaming overview', 'https://developer.apple.com/documentation/http-live-streaming'], ['Netflix Tech Blog', 'https://netflixtechblog.com/']]
});

L('sd-dating', {
  track: 'sd',
  title: 'Design walkthrough: a dating app as microservices',
  why: 'Brings together microservices, image storage, location search, recommendations, matching and chat.',
  topics: [
    {
      t: 'Scope and services',
      k: 'A matchmaking office with separate desks: one for profiles and photos, one for suggesting people nearby, one for recording who liked whom, and one for introductions and chats.',
      simple: [
        'Core features: create a profile with photos, see recommended profiles nearby, swipe left or right, get a match when both swipe right, chat with matches.',
        'Services: <b>gateway</b> (auth, rate limits, routing), <b>profile</b>, <b>media</b> (photos), <b>recommendation</b>, <b>swipe</b>, <b>match</b>, <b>chat</b>, <b>notification</b>.',
        'Each service owns its data; they communicate via APIs and events (SwipeRecorded, MatchCreated).'
      ],
      say: 'Gateway in front; profile, media, recommendation, swipe, match, chat and notification services, each owning its data and talking via APIs and events.',
      deep: {
        pic: 'A wedding bureau: the registration desk, the photo studio, the matchmaker, and the meeting room are separate counters, each with its own files. A form passes from desk to desk.',
        how: ['The gateway validates the token once, so internal services trust a forwarded user id (with service-to-service auth).'],
        ex: 'Recommendation service reads profile data from a read-optimised copy fed by ProfileUpdated events, not from the profile service\'s database.',
        trade: ['Splitting by capability lets the busy swipe service scale separately; the cost is more moving parts.']
      },
      trap: 'Letting every service read the profile tables directly.'
    },
    {
      t: 'Photos: files vs database blobs',
      k: 'You keep photo albums in a cupboard and write the cupboard and shelf number in your diary, rather than gluing every photo into the diary.',
      simple: [
        'Store images in <b>object storage</b> (like S3) and serve them through a <b>CDN</b>. The database keeps only metadata: owner, storage key, order, moderation status.',
        'Why not store images in the database: they bloat it, slow backups and replication, and the database is the most expensive place to serve bytes from.',
        'Upload via pre-signed URLs; create resized versions in the background; run moderation before photos become visible.'
      ],
      say: 'Images in object storage behind a CDN, metadata in the database, direct uploads with pre-signed URLs, background resizing and moderation.',
      deep: {
        pic: 'A library catalogue card does not contain the book; it says where the book is.',
        how: ['Object storage is cheap, durable (copies across devices and zones), and designed for large files; databases are designed for small, queryable rows.'],
        ex: '50 million users × 5 photos × 3 sizes × ~300 KB ≈ 225 TB: trivial for object storage, impractical for a transactional database.',
        trade: ['Two systems to keep consistent (metadata and file); handle orphaned files with a cleanup job.']
      },
      trap: 'Storing photos as BLOB columns.'
    },
    {
      t: 'Recommendations near you',
      k: 'The matchmaker keeps a ready list of suggestions for each person, picked from people in the same area who fit their preferences.',
      simple: [
        'Filter candidates by location (geohash or H3 cells around the user, see the location lesson), age range, gender preference, and people already swiped.',
        'Rank by simple signals: activity recency, profile completeness, mutual preferences, and a quality or "desirability" score.',
        '<b>Precompute</b> a queue of a few hundred candidate ids per active user in a cache, refilled in the background, so swiping never waits for a heavy query.',
        'Store each user\'s already-swiped ids (or a bloom filter of them) to avoid showing the same profile twice.'
      ],
      say: 'Candidates come from nearby cells plus preference filters minus already-swiped, ranked by a few signals, and precomputed into a per-user queue that the app pulls from.',
      deep: {
        pic: 'A shopkeeper who lays out the clothes most likely to suit a regular customer before they even walk in.',
        how: [
          'The recommendation index is a search engine or a geo-sharded store keyed by location cell, updated from profile and location events.',
          'A bloom filter can say "definitely not seen" cheaply, with occasional false "maybe seen" that just skips a profile.'
        ],
        ex: 'User opens the app: gets 50 ids from their precomputed queue in one Redis call; when the queue drops below 20, a background job refills it.',
        trade: ['Precomputed queues can be slightly stale (someone moved city); accept it and refresh periodically.']
      },
      trap: 'Running a heavy geo and preference query on every swipe.'
    },
    {
      t: 'Swipes and matches',
      k: 'Each "yes" goes into a box. When you drop a "yes" for someone, the clerk checks whether that person already dropped a "yes" for you. If so, ring the bell: it is a match.',
      simple: [
        'Each swipe is stored: <code>(swiper_id, target_id, direction, time)</code>. Swipes are the highest-volume write in the system.',
        'Store likes per pair: one row keyed by the sorted pair <code>(min(a,b), max(a,b))</code> with two flags, "low likes high" and "high likes low".',
        'A right swipe is one atomic upsert on that row that sets my flag and returns both flags. If both are set, create the <b>match</b>. Doing "save my swipe" and "check theirs" as two separate steps can miss a match when both swipe at the same moment.',
        'Emit MatchCreated: the chat service opens a conversation, the notification service alerts both users.'
      ],
      say: 'Swipes go to a write-optimised store; the like for a pair is one row keyed by the ordered pair, updated with an atomic upsert that returns both flags, so two simultaneous right swipes always produce exactly one match; MatchCreated triggers chat and notifications.',
      deep: {
        pic: 'Two people posting "I like you" notes into each other\'s boxes at the same second: the office uses a single file named after both names in alphabetical order, so only one file can ever be created for the pair.',
        how: [
          'Swipe store partitioned by swiper id (a wide-column store suits the write volume).',
          'In Redis the same idea is a Lua script on one pair key that sets my flag and reads both in one atomic step.'
        ],
        ex: 'A and B swipe right within 50 ms on different servers. Both upsert the same pair row; the row lock makes the second wait, it then sees both flags set and creates the one match. With separate "insert my swipe, then check yours" steps, each could check before the other committed, and no match would be created at all.',
        trade: ['Keeping every left swipe forever costs storage; many systems expire old left swipes after months.']
      },
      trap: 'Creating two matches for two simultaneous right swipes.'
    }
  ],
  qs: [
    ['Design a dating app at a high level.', 'Gateway; profile, media, recommendation, swipe, match, chat, notification services; images in object storage + CDN; geo-based precomputed candidate queues; swipes in a write-optimised store; idempotent match creation; events between services.'],
    ['Why not store profile images in the database?', 'They bloat the database, slow backups and replication, and serving bytes from the DB is expensive. Object storage plus CDN is cheaper, more durable and faster for users.'],
    ['How do you avoid duplicate matches?', 'Unique key on the ordered pair of user ids, so concurrent mutual swipes create exactly one match.']
  ],
  res: [['AWS: Amazon S3 user guide', 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html']]
});
