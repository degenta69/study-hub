/* Shared registry for all lessons. Every track file calls L(id, lesson). */
window.S = { tracks: [], lessons: {}, order: [], days: [], sets: [] };
function L(id, lesson) {
  lesson.id = id;
  S.lessons[id] = lesson;
  S.order.push(id);
}

S.tracks = [
  { id: 'js', name: 'JavaScript', blurb: 'Closures, promises, the event loop and async patterns: the questions every round starts with.' },
  { id: 'node', name: 'Node.js', blurb: 'How Node runs your code, uses CPU cores, streams big files and cancels work.' },
  { id: 'db', name: 'Databases & SQL', blurb: 'Joins, transactions, locks, indexes and connection pools, explained from zero.' },
  { id: 'be', name: 'Backend', blurb: 'HTTP, Redis, queues, idempotency, retries, rate limits, real-time and security.' },
  { id: 'sd', name: 'System design', blurb: 'How to run the round, scaling, payments, ledgers and full design walkthroughs.' },
  { id: 'fe', name: 'Frontend', blurb: 'HTML and CSS basics, rendering in Next.js, React internals, hooks and state.', tag: 'Full-stack roles' },
  { id: 'code', name: 'Coding', blurb: 'Live-coding problems from real rounds, solved in simple, readable JavaScript.' },
  { id: 'career', name: 'Story & leadership', blurb: 'Your project story, team leadership questions and AI features.' }
];

/* Interactive labs. Each lab file calls LAB(id, lab). */
S.labs = {};
S.labOrder = [];
function LAB(id, lab) {
  lab.id = id;
  S.labs[id] = lab;
  S.labOrder.push(id);
}
S.labGroups = [
  ['base', 'Start from zero'],
  ['js', 'JavaScript & Node'],
  ['db', 'Databases'],
  ['be', 'Reliable backends'],
  ['sd', 'System design'],
  ['lld', 'Low-level design'],
  ['code', 'Coding patterns']
];

/* "In your projects": real uses of each topic in Dipansh's code.
   U(lessonId, [ topic0, topic1, ... ]) with one entry per topic, in order:
   { items: [{ p, k, h, x, f?, flow?, code? }], say? }
   p = project key (S.projects), k = 'used' | 'could' | 'fix'.
   UL(labId, { items, say }) does the same for a lab. */
S.uses = {};
S.labUses = {};
function U(id, topics) { S.uses[id] = topics; }
function UL(id, use) { S.labUses[id] = use; }
S.projects = {
  kanzpay: { name: 'KanzPay API', blurb: 'The main KanzPay backend (Node.js, TypeScript, Postgres): payment requests, card and bank gateways, payouts, commission, gold.' },
  safegold: { name: 'SafeGold service', blurb: 'The service that sits between KanzPay and the SafeGold UAE digital-gold API: prices, buy and sell orders, webhooks.' },
  auth: { name: 'Oxy Auth', blurb: 'The shared login service: OTP, passwords, access and refresh tokens.' },
  buyer: { name: 'KanzPay Buyer app', blurb: 'The Next.js web app (also wrapped as a mobile app with Capacitor) that buyers use to pay and buy gold.' },
  food: { name: 'Food app', blurb: 'The QR-dine food ordering platform: menus, orders, offers, commission, real-time kitchen updates.' },
  tripfolio: { name: 'TripFolio', blurb: 'Your own trip platform: Fastify API, Postgres on Neon, Expo app, group expenses in paise, phone OTP and Google login.' }
};
S.useKinds = { used: 'You did this', could: 'You could do this', fix: 'Fix or improve' };
