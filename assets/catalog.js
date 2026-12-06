/* The family catalog: the single place that lists every course in the hub.
   The hub, the shared top bar and the footer all read this file.
   To add a new resource: copy it into courses/<slug>/, add an entry below,
   run `node scripts/build-index.mjs` (optional, for search), and commit. */
window.HUB_CATALOG = {
  site: {
    name: 'Study Hub',
    tagline: 'Learn backend engineering, system design, .NET and mobile development in one connected place.',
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
      entry: ['Lessons', ''],
      highlights: ['Step-by-step playback with live metrics', 'Gold buy and sell case studies with every failure case', 'Design Studio: practise HLD and LLD rounds with a rubric'],
      level: 'Beginner to intermediate',
    },
    {
      slug: 'mobile-hub',
      path: 'courses/mobile-hub/',
      format: 'course',
      lessonHash: '#/',
      title: 'Mobile Engineering Hub',
      kicker: 'Android, iOS, Flutter and cross-platform, from your first variable to senior interviews',
      blurb: 'A path from basics to senior in 111 lessons. Start with Kotlin, Dart and Swift fundamentals (which type and which loop to use when) and Android and Flutter basics, then go deeper: platform internals, local storage with Hive, SQLite and shared_preferences, state, threads, storage and offline sync, performance, networking, slow-network handling and sockets, plugins and SDKs, hardware, payments (including safe payments on a poor network) and subscriptions, security, release engineering, Firebase, testing, Git and CI/CD with Fastlane and GitHub Actions, store deployment, Agile, backend basics (REST, Node.js, Spring Boot, SQL, MongoDB), AI, a six-way technology comparison, design patterns and LLD/HLD rounds. Every lesson has an in-depth section, code, the line to say in an interview, the classic mistake and a quiz.',
      accent: '#4fc3f7',
      accent2: '#a5e4ff',
      tags: ['Flutter', 'Android', 'iOS', 'Kotlin', 'Swift', 'Cross-platform', 'Performance', 'System design'],
      origin: '',
      highlights: ['Beginner modules for Kotlin, Dart, Swift, Android and Flutter', 'Six-way technology comparison with a decision guide', 'Slow-network, payment and offline failure cases', 'Case studies taken from five production apps'],
      level: 'Beginner to senior',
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
