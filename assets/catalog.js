/* The family catalog: the single place that lists every course in the hub.
   The hub, the shared top bar and the footer all read this file.
   To add a new resource: copy it into courses/<slug>/, add an entry below,
   run `node scripts/build-index.mjs` (optional, for search), and commit. */
window.HUB_CATALOG = {
  site: {
    name: 'Study Hub',
    tagline: 'Learn backend engineering, system design and .NET in one connected place.',
    repo: 'https://github.com/degenta69/study-hub',
  },
  courses: [
    {
      slug: 'backend-sprint',
      path: 'courses/backend-sprint/',
      title: 'Backend Interview Sprint',
      kicker: 'Zero to senior rounds in 6 weeks',
      blurb: 'A full 6-week route: the web and computers from scratch, JavaScript and Node, SQL and transactions, reliable backends, every system-design idea, low-level design, payments and mock loops. Each topic goes from "like I\'m 5" to a line you can say in the interview.',
      accent: '#00d68f',
      accent2: '#7cffcb',
      tags: ['JavaScript', 'Node.js', 'SQL', 'System design', 'LLD', 'Interview prep'],
      origin: 'https://claude.ai/artifact/XaNjC7RxHrKbprn3gTxfp7',
      entry: ['Today', ''],
      highlights: ['6-week day-by-day plan', 'Hands-on labs where you break things on purpose', 'Quiz mode with spaced repetition', 'Plain-English glossary on every term'],
      level: 'Beginner → senior',
    },
    {
      slug: 'dotnet',
      path: 'courses/dotnet/',
      title: '.NET From Zero',
      kicker: 'C# and ASP.NET Core for Node developers',
      blurb: 'An 8-week route from "what is the CLR?" to a deployed capstone: C#, ASP.NET Core, EF Core, security, testing, messaging and cloud. Every lesson shows Node next to C# and ends with an interview line.',
      accent: '#8f72ff',
      accent2: '#c4b5ff',
      tags: ['C#', 'ASP.NET Core', 'EF Core', 'Testing', 'Messaging', 'Deployment'],
      origin: 'https://claude.ai/artifact/JWc8f7yeQTqc8txd9R4o22',
      entry: ['Route', ''],
      highlights: ['Node → .NET mapping table', '8-week plan with a capstone build', 'Quiz and flashcards per lesson', 'Roadmap video notes'],
      level: 'Intermediate (knows Node)',
    },
    {
      slug: 'visual-lab',
      path: 'courses/visual-lab/',
      title: 'Visual Lab',
      kicker: 'System design in motion',
      blurb: 'Animated isometric lessons built from real-looking parts: rack servers, database tubs, caches, queues, a crowd of users. Step through the idea, then use real controls to break it on purpose: kill a server, burst traffic, add replication lag.',
      accent: '#f5b942',
      accent2: '#ffd98a',
      tags: ['Capacity', 'Load balancing', 'Caching', 'CDN', 'Sharding', 'Queues', 'Pub/sub', 'Circuit breakers'],
      origin: '',
      entry: ['Lessons', ''],
      highlights: ['Step-by-step playback with live metrics', 'Gold buy and sell case studies with every failure case', 'Design Studio: practise HLD and LLD rounds with a rubric'],
      level: 'Beginner to intermediate',
    },
  ],
  /* Backend Sprint page (hash) -> Visual Lab lesson, shown as a "watch it animated" chip on those pages. */
  visualLinks: {
    'lab-lb': 'load-balancing', 'lab-cache': 'caching', 'lab-ratelimit': 'rate-limiting', 'lab-queue': 'queues', 'lab-quorum': 'replication', 'lab-url-journey': 'request-lifecycle',
    'lesson-be-queues': 'queues', 'lesson-be-ratelimit': 'rate-limiting', 'lesson-sd-replication': 'replication', 'lesson-base-web': 'request-lifecycle', 'lesson-lld-cache': 'caching',
  },
  /* Hand-picked library entries beyond the links found inside lessons. */
  library: [],
};
