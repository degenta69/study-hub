/* Low-level design track, part 2: classic machine-coding problems, solved in TypeScript. */

L('lld-parking', {
  track: 'lld',
  title: 'Design a parking lot',
  why: 'The most common LLD warm-up. It tests requirements gathering, entity modelling, a pluggable strategy, pricing and one concurrency question.',
  topics: [
    {
      t: 'Requirements first (3 minutes)',
      k: 'Before building a car park, ask: how many floors, what vehicle sizes, how do people pay, what happens when it is full?',
      simple: [
        'Functional: park a vehicle and get a ticket; unpark with the ticket and pay; show free spots per floor and type.',
        'Vehicle types: bike, car, truck; spot sizes: small, medium, large. A bike may use a bigger spot if small ones are full (ask!).',
        'Pricing: hourly by vehicle type, first hour flat; lost ticket rule.',
        'Out of scope unless asked: reservations, EV charging, payments provider details.',
        'Non-functional: several entry gates at once, so two cars must never get the same spot.'
      ],
      say: 'I would confirm vehicle and spot types, whether a smaller vehicle can use a bigger spot, the pricing model and the number of entry gates, because concurrent gates are the one tricky part.',
      trap: 'Starting to code classes before agreeing which vehicles fit which spots.'
    },
    {
      t: 'Entities and the class diagram',
      k: 'Nouns become classes (lot, floor, spot, vehicle, ticket), verbs become methods (park, unpark, pay).',
      simple: [
        'ParkingLot has Floors; a Floor has Spots; a Spot has a size and maybe a current vehicle.',
        'Vehicle has a type; Ticket links a vehicle, a spot and an entry time.',
        'SpotAllocationStrategy picks a spot (nearest to the gate, lowest floor first...).',
        'PricingStrategy computes the fee from the ticket and exit time.',
        'ParkingService is the use-case coordinator called by entry and exit gates. Tap the boxes below.'
      ],
      dia: {
        w: 720, h: 330,
        classes: [
          { id: 'svc', name: 'ParkingService', x: 250, y: 15, w: 220, m: ['+ park(vehicle, gateId): Ticket', '+ unpark(ticketId): Receipt'], note: 'Entry point for gates. Coordinates allocation, tickets and pricing; holds no rules itself.' },
          { id: 'lot', name: 'ParkingLot', x: 20, y: 120, w: 180, f: ['- floors: Floor[]'], note: 'The whole building. Owns its floors.' },
          { id: 'floor', name: 'Floor', x: 20, y: 205, w: 180, f: ['- number', '- spots: Spot[]'], m: ['+ freeSpots(size)'], note: 'Owns its spots and can answer "how many free medium spots here?".' },
          { id: 'spot', name: 'Spot', x: 20, y: 315, w: 180, f: ['- id, size, vehicleId?'], note: 'One parking space. Its occupancy is the shared state two gates could fight over.' },
          { id: 'alloc', name: 'SpotAllocationStrategy', kind: 'interface', x: 250, y: 140, w: 220, m: ['+ pick(lot, vehicle): Spot'], note: 'Swappable rule for choosing a spot: nearest first, fill lowest floor, keep EV spots for EVs.' },
          { id: 'price', name: 'PricingStrategy', kind: 'interface', x: 560, y: 140, w: 200, m: ['+ fee(ticket, exitAt)'], note: 'Swappable pricing: hourly, weekend, flat event-day.' },
          { id: 'ticket', name: 'Ticket', x: 560, y: 25, w: 200, f: ['- id, spotId', '- vehicleNo, entryAt'], note: 'Created on entry, closed on exit. Stored, so an exit gate on another machine can find it.' },
          { id: 'veh', name: 'Vehicle', x: 260, y: 260, w: 200, f: ['- number', '- type: BIKE|CAR|TRUCK'], note: 'Just data: what size of spot it needs.' }
        ],
        rels: [
          { a: 'lot', b: 'floor', type: 'has', label: '1..*' },
          { a: 'floor', b: 'spot', type: 'has', label: '1..*' },
          { a: 'svc', b: 'lot', type: 'uses' },
          { a: 'svc', b: 'alloc', type: 'uses' },
          { a: 'svc', b: 'price', type: 'uses' },
          { a: 'svc', b: 'ticket', type: 'uses', label: 'creates' },
          { a: 'alloc', b: 'veh', type: 'uses' }
        ]
      },
      say: 'Core entities are ParkingLot, Floor, Spot, Vehicle and Ticket. Behaviour that varies, choosing a spot and computing the fee, goes behind strategy interfaces, and a ParkingService coordinates the park and unpark use cases.',
      trap: 'Putting pricing logic inside Vehicle subclasses (Car.calculateFee), which ties two unrelated things together.'
    },
    {
      t: 'The core code',
      k: 'Write the happy path first, small and clear, then add the rules.',
      simple: [
        'Map vehicle type to the spot sizes it can use, in order of preference.',
        'The allocation strategy walks floors in order and returns the first free matching spot.',
        'park(): pick a spot, occupy it, create a ticket.',
        'unpark(): find the ticket, free the spot, price it.',
        'Keep money in paise and round up to whole hours explicitly.'
      ],
      code: `type VehicleType = 'BIKE' | 'CAR' | 'TRUCK';
type SpotSize = 'SMALL' | 'MEDIUM' | 'LARGE';

const FITS: Record<VehicleType, SpotSize[]> = {
  BIKE: ['SMALL', 'MEDIUM', 'LARGE'],
  CAR: ['MEDIUM', 'LARGE'],
  TRUCK: ['LARGE']
};

class Spot {
  vehicleNumber: string | null = null;
  constructor(readonly id: string, readonly size: SpotSize) {}
  isFree(): boolean { return this.vehicleNumber === null; }
}

class LowestFloorFirst implements SpotAllocationStrategy {
  pick(floors: Spot[][], type: VehicleType): Spot | null {
    for (const size of FITS[type]) {
      for (const floor of floors) {
        const spot = floor.find(s => s.size === size && s.isFree());
        if (spot) {
          return spot;
        }
      }
    }
    return null;
  }
}

class HourlyPricing implements PricingStrategy {
  private ratePerHour: Record<VehicleType, number> = { BIKE: 2000, CAR: 5000, TRUCK: 10000 };

  fee(ticket: Ticket, exitAt: Date): number {
    const minutes = (exitAt.getTime() - ticket.entryAt.getTime()) / 60000;
    const hours = Math.max(1, Math.ceil(minutes / 60));
    return hours * this.ratePerHour[ticket.vehicleType];
  }
}`,
      say: 'I map vehicle types to allowed spot sizes in one table, the strategy picks the first free spot in preference order, and pricing rounds up to whole hours in paise. Both are swappable without touching ParkingService.',
      trap: 'Using a class hierarchy Car extends Vehicle just to store a type string.'
    },
    {
      t: 'Two gates, one free spot: concurrency',
      k: 'Two security guards at two gates both see spot 12 is free and wave a car towards it. Someone must be the referee.',
      simple: [
        'In one Node process, the check and the assignment run without an await in between, so they cannot interleave. Keep it that way, or use a per-lot lock.',
        'With several servers (gates on different machines), the referee must be the database.',
        'Claim with a conditional update: UPDATE spots SET vehicle = $1 WHERE id = $2 AND vehicle IS NULL, and check rows affected.',
        'If 0 rows: someone took it; pick the next spot.',
        'Or use SELECT ... FOR UPDATE SKIP LOCKED to grab the first free spot without waiting.'
      ],
      code: `-- grab any free medium spot, skipping ones another gate is locking right now
BEGIN;
SELECT id FROM spots
WHERE size = 'MEDIUM' AND vehicle_number IS NULL
ORDER BY floor, id
LIMIT 1
FOR UPDATE SKIP LOCKED;

UPDATE spots SET vehicle_number = $1 WHERE id = $2;
INSERT INTO tickets (id, spot_id, vehicle_number, entry_at) VALUES ($3, $2, $1, now());
COMMIT;`,
      say: 'With several gate servers, I let the database referee: claim the spot with a conditional UPDATE and check rows affected, or select with FOR UPDATE SKIP LOCKED so concurrent gates take different spots without blocking each other.',
      trap: 'An in-memory lock in a multi-server deployment: each server has its own lock, so it protects nothing.'
    },
    {
      t: 'Extensions the interviewer will ask for',
      k: 'They will add one twist at a time. A good design absorbs each twist in one new class.',
      simple: [
        'EV charging spots: new spot size or a flag, plus an allocation strategy that prefers EV spots for EVs.',
        'Weekend pricing: new PricingStrategy, chosen by date.',
        'Display boards: Observer: spots publish occupied/freed events; boards keep counts.',
        'Reservations: a spot state HELD with an expiry, exactly like seat booking.',
        'Lost ticket: look up by vehicle number plate, charge the daily maximum.'
      ],
      say: 'Each new requirement maps to one extension point: a new strategy for pricing or allocation, an event for display boards, and a HELD state with expiry for reservations, so the core classes stay unchanged.',
      trap: 'Answering every extension with another if statement in ParkingService.'
    }
  ],
  qs: [
    ['What are the main classes in a parking lot design?', 'ParkingLot, Floor, Spot, Vehicle, Ticket, plus SpotAllocationStrategy and PricingStrategy behind interfaces, and a ParkingService for park and unpark.'],
    ['How do you stop two gates assigning the same spot?', 'Make the database the referee: conditional UPDATE ... WHERE vehicle IS NULL checking rows affected, or FOR UPDATE SKIP LOCKED. In-memory locks only work in a single process.'],
    ['Where does pricing live and why?', 'In a PricingStrategy, because pricing changes for business reasons (weekends, events) independently of vehicles and spots.'],
    ['How would display boards stay up to date?', 'Spots emit occupied and freed events; boards subscribe and update counters (Observer, or pub/sub across services).']
  ],
  res: [['Refactoring.Guru: Strategy', 'https://refactoring.guru/design-patterns/strategy'], ['PostgreSQL: SELECT ... FOR UPDATE SKIP LOCKED', 'https://www.postgresql.org/docs/current/sql-select.html#SQL-FOR-UPDATE-SHARE']]
});

L('lld-cache', {
  track: 'lld',
  title: 'Machine coding: LRU cache and rate limiter',
  why: 'Two of the most-asked live coding problems for backend roles. You must write them cleanly in 20 minutes, explain the complexity, and test them.',
  topics: [
    {
      t: 'LRU cache with a Map',
      k: 'A small shelf by your desk for the books you use. When it is full and you need a new one, the book you have not touched for longest goes back.',
      simple: [
        'get(key) returns the value and marks the key as most recently used.',
        'put(key, value) inserts or updates; if over capacity, evict the least recently used key.',
        'A JavaScript Map remembers insertion order. Delete and re-insert a key to move it to the end ("newest").',
        'The first key in the Map is the oldest: map.keys().next().value.',
        'Both operations are O(1).'
      ],
      code: `class LRUCache<K, V> {
  private items = new Map<K, V>();

  constructor(private capacity: number) {
    if (capacity <= 0) {
      throw new Error('Capacity must be positive');
    }
  }

  get(key: K): V | undefined {
    if (!this.items.has(key)) {
      return undefined;
    }
    const value = this.items.get(key) as V;
    // move to the newest position
    this.items.delete(key);
    this.items.set(key, value);
    return value;
  }

  put(key: K, value: V): void {
    if (this.items.has(key)) {
      this.items.delete(key);
    }
    this.items.set(key, value);

    if (this.items.size > this.capacity) {
      const oldestKey = this.items.keys().next().value as K;
      this.items.delete(oldestKey);
    }
  }
}

// quick test
const cache = new LRUCache<string, number>(2);
cache.put('a', 1);
cache.put('b', 2);
cache.get('a');          // a is now newest
cache.put('c', 3);       // evicts b
console.log(cache.get('b')); // undefined`,
      say: 'I use a Map because it keeps insertion order: get deletes and re-inserts the key to mark it newest, and put evicts the first key when over capacity. Both are O(1). If asked to avoid Map ordering, I would use a hash map plus a doubly linked list.',
      deep: {
        pic: 'A queue at a ticket counter where anyone who is served goes back to the end of the line. The person at the front has waited longest since being served, so they are the one asked to leave when the room is full.',
        how: ['Classic implementation: a hash map from key to a linked-list node, and a doubly linked list ordered by recency, with dummy head and tail nodes.', 'Move-to-front and remove-from-tail are pointer changes, O(1).', 'For TTL, store expiresAt with each value and treat expired entries as missing on get.'],
        ex: 'Capacity 2: put a, put b, get a (order b, a), put c evicts b, so get b is a miss and get a is a hit.',
        trade: ['Map-based version is short and correct in V8; interviewers sometimes want the linked list to see pointer handling, so be ready to write both.']
      },
      trap: 'Forgetting that put on an existing key must also refresh its position.'
    },
    {
      t: 'The linked-list version (if they ask)',
      k: 'Same shelf, but you keep a string of labels in order and a phonebook telling you where each label is on the string.',
      simple: [
        'Node: key, value, prev, next.',
        'Dummy head (newest side) and tail (oldest side) remove all the null checks.',
        'get: find node in the map, unlink it, insert after head.',
        'put: update or create, insert after head; if over capacity, remove tail.prev and delete it from the map.'
      ],
      code: `class ListNode<K, V> {
  prev: ListNode<K, V> | null = null;
  next: ListNode<K, V> | null = null;
  constructor(public key: K, public value: V) {}
}

class LinkedLRU<K, V> {
  private map = new Map<K, ListNode<K, V>>();
  private head = new ListNode<K, V>(null as K, null as V);
  private tail = new ListNode<K, V>(null as K, null as V);

  constructor(private capacity: number) {
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  private unlink(node: ListNode<K, V>): void {
    node.prev!.next = node.next;
    node.next!.prev = node.prev;
  }

  private addToFront(node: ListNode<K, V>): void {
    node.next = this.head.next;
    node.prev = this.head;
    this.head.next!.prev = node;
    this.head.next = node;
  }

  get(key: K): V | undefined {
    const node = this.map.get(key);
    if (!node) {
      return undefined;
    }
    this.unlink(node);
    this.addToFront(node);
    return node.value;
  }

  put(key: K, value: V): void {
    const existing = this.map.get(key);
    if (existing) {
      existing.value = value;
      this.unlink(existing);
      this.addToFront(existing);
      return;
    }
    const node = new ListNode(key, value);
    this.map.set(key, node);
    this.addToFront(node);
    if (this.map.size > this.capacity) {
      const oldest = this.tail.prev!;
      this.unlink(oldest);
      this.map.delete(oldest.key);
    }
  }
}`,
      say: 'The hash map gives O(1) lookup of the node, and the doubly linked list gives O(1) move-to-front and remove-oldest. Dummy head and tail nodes avoid special cases for an empty list.',
      trap: 'Forgetting to delete the evicted key from the map, which leaks memory and returns stale nodes.'
    },
    {
      t: 'Token bucket rate limiter class',
      k: 'A jar that gets one new sweet every second, up to 10. Each request eats a sweet. No sweet, no entry. Saved-up sweets allow a short burst.',
      simple: [
        'State per user: tokens and the time we last refilled.',
        'On each request, first add tokens for the time passed: elapsed seconds × rate, capped at capacity.',
        'If at least one token: take it and allow. Else reject (HTTP 429).',
        'Inject the clock so tests can control time.',
        'For many servers, keep this state in Redis and update it atomically with a Lua script.'
      ],
      code: `type Bucket = { tokens: number; lastRefillMs: number };

class TokenBucketLimiter {
  private buckets = new Map<string, Bucket>();

  constructor(
    private capacity: number,
    private refillPerSecond: number,
    private now: () => number = Date.now
  ) {}

  allow(userId: string): boolean {
    const currentMs = this.now();
    let bucket = this.buckets.get(userId);
    if (!bucket) {
      bucket = { tokens: this.capacity, lastRefillMs: currentMs };
      this.buckets.set(userId, bucket);
    }

    const elapsedSeconds = (currentMs - bucket.lastRefillMs) / 1000;
    bucket.tokens = Math.min(this.capacity, bucket.tokens + elapsedSeconds * this.refillPerSecond);
    bucket.lastRefillMs = currentMs;

    if (bucket.tokens >= 1) {
      bucket.tokens -= 1;
      return true;
    }
    return false;
  }
}

// test with a fake clock
let fakeTime = 0;
const limiter = new TokenBucketLimiter(2, 1, () => fakeTime);
console.log(limiter.allow('u1'), limiter.allow('u1'), limiter.allow('u1')); // true true false
fakeTime = 1000;
console.log(limiter.allow('u1')); // true: one token refilled`,
      say: 'Each user has a bucket with tokens and a last-refill time; on each call I refill lazily based on elapsed time, cap at capacity, then spend one token or reject. I inject the clock for tests, and in production keep the bucket in Redis updated by a Lua script so all servers share it.',
      trap: 'Refilling with setInterval for every user: wasteful and drifts. Refill lazily on each request.'
    },
    {
      t: 'Testing and talking through it',
      k: 'After building a toy, you show it works by trying the normal case, the edge case and the "what if" case.',
      simple: [
        'State complexity: O(1) per operation, O(capacity) or O(users) memory.',
        'Test: normal use, eviction or rejection, updating an existing key, capacity 1, time moving forward.',
        'Mention memory growth: the limiter map grows with users; evict idle buckets (an LRU of buckets!).',
        'Mention concurrency: in Node one process is single-threaded, but across servers state must be shared.'
      ],
      say: 'I finish by running three or four quick tests aloud, stating O(1) time per operation, and naming production concerns: memory growth of per-user state and sharing state across instances.',
      trap: 'Stopping at "it compiles". Interviewers score the tests and the edge cases you name.'
    }
  ],
  qs: [
    ['How does a Map give you LRU in JavaScript?', 'Map iterates in insertion order. Deleting and re-inserting a key moves it to the end, so the first key is always the least recently used.'],
    ['Why a doubly linked list for LRU?', 'To remove a node from the middle and add it at the front in O(1); a singly linked list needs the previous node.'],
    ['Token bucket vs fixed window?', 'Token bucket allows bursts up to capacity and a smooth average rate; fixed window is simpler but allows double bursts at window edges.'],
    ['How would you make the rate limiter work across 10 servers?', 'Store bucket state in Redis keyed by user, update it atomically with a Lua script (or use a library like rate-limiter-flexible), and set an expiry on idle keys.'],
    ['What tests would you write for LRU?', 'Get on a missing key, eviction of the oldest, get refreshes recency, put on existing key updates and refreshes, capacity 1.']
  ],
  res: [['LeetCode 146: LRU Cache', 'https://leetcode.com/problems/lru-cache/'], ['MDN: Map', 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Map']]
});

L('lld-splitwise', {
  track: 'lld',
  title: 'Design Splitwise (expense sharing)',
  why: 'A favourite LLD problem: strategies for splitting, money rounding, a balance sheet, and an algorithm to simplify debts. Very close to fintech work.',
  topics: [
    {
      t: 'Requirements and entities',
      k: 'Friends on a trip pay for different things. The app remembers who paid what and who owes whom, so at the end everyone settles with as few payments as possible.',
      simple: [
        'Add an expense: who paid, how much, among whom, and how to split (equal, exact amounts, percentages).',
        'Show balances: what each person owes or is owed, per group and overall.',
        'Settle up: record a payment between two people.',
        'Optional: simplify debts to the minimum number of payments.',
        'Entities: User, Group, Expense, Split, BalanceSheet. Tap the diagram.'
      ],
      dia: {
        w: 700, h: 280,
        classes: [
          { id: 'svc', name: 'ExpenseService', x: 240, y: 15, w: 230, m: ['+ addExpense(input)', '+ settle(from, to, amount)'], note: 'Validates input, picks the split strategy, saves the expense and updates the balance sheet in one transaction.' },
          { id: 'exp', name: 'Expense', x: 20, y: 120, w: 200, f: ['- id, groupId, paidBy', '- amountInPaise', '- splits: Split[]'], note: 'Immutable record of what happened. Edits create a correcting entry rather than changing history.' },
          { id: 'split', name: 'Split', x: 20, y: 230, w: 200, f: ['- userId', '- amountInPaise'], note: 'One person\'s share of one expense. Shares always add up exactly to the expense amount.' },
          { id: 'strat', name: 'SplitStrategy', kind: 'interface', x: 260, y: 130, w: 200, m: ['+ split(input): Split[]'], note: 'Equal, Exact and Percent are interchangeable algorithms: the Strategy pattern.' },
          { id: 'eq', name: 'EqualSplit', x: 250, y: 230, w: 110, note: 'Divides evenly and hands leftover paise out one by one.' },
          { id: 'pc', name: 'PercentSplit', x: 370, y: 230, w: 110, note: 'Validates percentages sum to 100, then rounds carefully.' },
          { id: 'bal', name: 'BalanceSheet', x: 500, y: 120, w: 190, f: ['- net: Map<user, paise>'], m: ['+ apply(expense)', '+ simplify(): Payment[]'], note: 'Net balance per person (positive = is owed). Simplify turns it into a minimal-ish list of payments.' }
        ],
        rels: [
          { a: 'exp', b: 'split', type: 'has', label: '1..*' },
          { a: 'svc', b: 'strat', type: 'uses' },
          { a: 'svc', b: 'exp', type: 'uses', label: 'creates' },
          { a: 'svc', b: 'bal', type: 'uses' },
          { a: 'eq', b: 'strat', type: 'implements' },
          { a: 'pc', b: 'strat', type: 'implements' }
        ]
      },
      say: 'An Expense records who paid and a list of Splits that always sum exactly to the amount. Split types are strategies. A BalanceSheet keeps each person\'s net balance, which is all we need to show balances and to simplify debts.',
      trap: 'Storing pairwise "A owes B" rows for every expense and summing them at read time: slow and error-prone. Keep net balances.'
    },
    {
      t: 'Splitting money without losing a paisa',
      k: '₹100 among three friends is 33.33 each, but 33.33 × 3 = 99.99. Someone has to pay the extra paisa, and the app must decide who, fairly and always the same way.',
      simple: [
        'Work in integer paise, never floats.',
        'Equal: share = floor(total / n); remainder = total - share × n; give 1 extra paisa to the first "remainder" people.',
        'Percent: compute each share with floor, then distribute the leftover paise by largest fractional part.',
        'Exact: check that the amounts add up to the total, else reject.',
        'Invariant to test: the splits always sum to the expense amount.'
      ],
      code: `class PercentSplit implements SplitStrategy {
  split(totalInPaise: number, percents: Map<string, number>): Map<string, number> {
    const sum = Array.from(percents.values()).reduce((a, b) => a + b, 0);
    if (Math.abs(sum - 100) > 0.0001) {
      throw new Error('Percentages must add up to 100');
    }

    const result = new Map<string, number>();
    const fractions: { userId: string; fraction: number }[] = [];
    let allocated = 0;

    for (const [userId, percent] of percents) {
      const exact = (totalInPaise * percent) / 100;
      const whole = Math.floor(exact);
      result.set(userId, whole);
      allocated += whole;
      fractions.push({ userId, fraction: exact - whole });
    }

    // hand out the leftover paise to the largest fractions first
    let leftover = totalInPaise - allocated;
    fractions.sort((a, b) => b.fraction - a.fraction);
    for (const item of fractions) {
      if (leftover === 0) break;
      result.set(item.userId, (result.get(item.userId) as number) + 1);
      leftover -= 1;
    }
    return result;
  }
}`,
      say: 'All amounts are integer paise. I floor each share and distribute the leftover paise deterministically (largest remainder), so the splits always add up exactly to the expense, which is the invariant I test.',
      trap: 'Using floats and toFixed(2): the totals drift and balances never reach zero.'
    },
    {
      t: 'Balances and simplifying debts',
      k: 'Instead of A pays B, B pays C, C pays A, figure out each person\'s final position and let the biggest debtors pay the biggest creditors.',
      simple: [
        'Net balance = what you paid minus your shares. Positive: you are owed. Negative: you owe.',
        'The nets of a group always add up to zero.',
        'Greedy simplify: repeatedly match the person who owes most with the person owed most; pay the smaller of the two amounts; repeat.',
        'This gives at most n - 1 payments. (The true minimum is a harder problem; greedy is the expected answer.)'
      ],
      code: `type Payment = { from: string; to: string; amountInPaise: number };

function simplifyDebts(net: Map<string, number>): Payment[] {
  const debtors: { user: string; amount: number }[] = [];
  const creditors: { user: string; amount: number }[] = [];
  for (const [user, balance] of net) {
    if (balance < 0) debtors.push({ user, amount: -balance });
    if (balance > 0) creditors.push({ user, amount: balance });
  }
  debtors.sort((a, b) => b.amount - a.amount);
  creditors.sort((a, b) => b.amount - a.amount);

  const payments: Payment[] = [];
  let d = 0;
  let c = 0;
  while (d < debtors.length && c < creditors.length) {
    const pay = Math.min(debtors[d].amount, creditors[c].amount);
    payments.push({ from: debtors[d].user, to: creditors[c].user, amountInPaise: pay });
    debtors[d].amount -= pay;
    creditors[c].amount -= pay;
    if (debtors[d].amount === 0) d += 1;
    if (creditors[c].amount === 0) c += 1;
  }
  return payments;
}`,
      say: 'I keep a net balance per person, which always sums to zero, and simplify greedily by matching the largest debtor with the largest creditor. That needs at most n minus 1 payments and runs in O(n log n).',
      trap: 'Simplifying across groups without asking: users may want group balances kept separate.'
    },
    {
      t: 'Storage and concurrency',
      k: 'Two friends add expenses at the same moment. The notebook must not lose either one.',
      simple: [
        'Tables: expenses, expense_splits, balances (group_id, user_id, net_paise).',
        'Add expense in one transaction: insert expense and splits, then UPDATE balances SET net = net + delta for each user (atomic increments, no read-modify-write).',
        'Edits and deletes: write a reversing entry, then the new one; keep history like a ledger.',
        'Idempotency key on addExpense so a double tap does not add it twice.'
      ],
      say: 'Adding an expense is one transaction that inserts the expense and its splits and applies atomic increments to each balance row, so concurrent expenses never lose updates. Edits are reversal plus new entry, like a ledger.',
      trap: 'Recomputing balances by reading, adding in code and writing back: two concurrent expenses lose one update.'
    }
  ],
  qs: [
    ['How do you split ₹100 three ways?', 'In paise: 10000 / 3 = 3333 each with 1 paisa left, so one person (chosen deterministically) pays 3334. Splits always sum to the total.'],
    ['What is a net balance and why store it?', 'Paid minus owed per user per group. It makes balance reads O(1) and is all the simplify algorithm needs.'],
    ['How does debt simplification work?', 'Separate debtors and creditors, repeatedly settle the largest debtor against the largest creditor for the smaller amount. At most n - 1 payments.'],
    ['How do you handle editing an expense?', 'Write a reversal of the old splits and then the new splits, in one transaction, so history is preserved and balances stay correct.']
  ],
  res: [['Refactoring.Guru: Strategy', 'https://refactoring.guru/design-patterns/strategy'], ['Martin Fowler: Money pattern', 'https://martinfowler.com/eaaCatalog/money.html']]
});

L('lld-booking', {
  track: 'lld',
  title: 'Design movie ticket booking (BookMyShow)',
  why: 'The concurrency LLD question: two users, one seat. Interviewers want seat holds with expiry, a clear booking state machine and safe payment handling.',
  topics: [
    {
      t: 'Requirements and entities',
      k: 'A cinema app: pick a city, a movie, a show, then seats; hold them for a few minutes while you pay; get a ticket.',
      simple: [
        'Browse: City → Cinema → Screen → Show (movie + screen + start time).',
        'Seat map per show; seat types and prices (recliner, premium, normal).',
        'Hold selected seats for ~5 minutes while paying; release if not paid.',
        'Confirm booking on payment success; cancel and refund rules.',
        'Key entities: Show, Seat, ShowSeat (seat status for one show), Booking, Payment. Tap the diagram.'
      ],
      dia: {
        w: 720, h: 300,
        classes: [
          { id: 'svc', name: 'BookingService', x: 250, y: 15, w: 230, m: ['+ holdSeats(showId, seatIds, user)', '+ confirm(bookingId, payment)'], note: 'Runs the hold and confirm flows. All the concurrency rules live here and in SQL.' },
          { id: 'show', name: 'Show', x: 20, y: 110, w: 190, f: ['- id, movieId, screenId', '- startsAt'], note: 'One screening. Seats are per screen; availability is per show.' },
          { id: 'ss', name: 'ShowSeat', x: 20, y: 210, w: 210, f: ['- showId, seatId', '- status: FREE|HELD|BOOKED', '- heldBy?, heldUntil?'], note: 'The contested row. Holds and bookings change this with conditional UPDATEs.' },
          { id: 'booking', name: 'Booking', x: 260, y: 140, w: 210, f: ['- id, userId, showId', '- seatIds, amountInPaise', '- status'], note: 'Lifecycle: PENDING_PAYMENT → CONFIRMED, or EXPIRED / CANCELLED. A state machine.' },
          { id: 'pay', name: 'Payment', x: 500, y: 140, w: 200, f: ['- bookingId, providerRef', '- status'], note: 'Linked to a booking by idempotency key. A late success after expiry triggers a refund.' },
          { id: 'price', name: 'PricingStrategy', kind: 'interface', x: 550, y: 30, w: 200, m: ['+ price(show, seats)'], note: 'Seat-type and time-of-day pricing, weekend surge, offers.' },
          { id: 'sweeper', name: 'HoldSweeper', x: 270, y: 255, w: 190, note: 'Background job that releases expired holds and expires their bookings (holds also expire lazily on read).' }
        ],
        rels: [
          { a: 'show', b: 'ss', type: 'has', label: '1..*' },
          { a: 'svc', b: 'ss', type: 'uses' },
          { a: 'svc', b: 'booking', type: 'uses', label: 'creates' },
          { a: 'booking', b: 'pay', type: 'uses' },
          { a: 'svc', b: 'price', type: 'uses' },
          { a: 'sweeper', b: 'ss', type: 'uses' }
        ]
      },
      say: 'The key entity is ShowSeat: the status of one seat for one show, with FREE, HELD and BOOKED plus who holds it and until when. Booking has its own lifecycle, and payment confirmation is tied to the booking by an idempotency key.',
      trap: 'Storing availability on Seat: a seat is booked for one show, not forever.'
    },
    {
      t: 'Holding seats safely',
      k: 'Putting a "reserved" tag on a seat. The tag must go on only if no one else has a tag, and the tag falls off by itself after 5 minutes.',
      simple: [
        'One atomic statement holds all requested seats or none.',
        'UPDATE show_seats SET status = HELD, held_by = user, held_until = now() + 5 min WHERE show_id = ? AND seat_id IN (...) AND (status = FREE OR (status = HELD AND held_until < now())).',
        'If rows affected is less than the number requested, roll back: some seat was taken. Tell the user which.',
        'Create the Booking (PENDING_PAYMENT) in the same transaction.',
        'Try it in the Seat booking lab.'
      ],
      code: `async function holdSeats(showId: string, seatIds: string[], userId: string): Promise<string> {
  return db.transaction(async tx => {
    const result = await tx.query(
      "UPDATE show_seats " +
      "SET status = 'HELD', held_by = $3, held_until = now() + interval '5 minutes' " +
      "WHERE show_id = $1 AND seat_id = ANY($2) " +
      "AND (status = 'FREE' OR (status = 'HELD' AND held_until < now()))",
      [showId, seatIds, userId]
    );

    if (result.rowCount !== seatIds.length) {
      throw new SeatsUnavailableError(seatIds);  // transaction rolls back every hold
    }

    const booking = await tx.query(
      "INSERT INTO bookings (id, user_id, show_id, seat_ids, status, expires_at) " +
      "VALUES (gen_random_uuid(), $1, $2, $3, 'PENDING_PAYMENT', now() + interval '5 minutes') RETURNING id",
      [userId, showId, seatIds]
    );
    return booking.rows[0].id;
  });
}`,
      say: 'Holding is one conditional UPDATE over all requested seats inside a transaction; if fewer rows changed than requested, I roll back, so a user gets all their seats or none. Expired holds count as free in the WHERE clause, so no cleanup is needed for correctness.',
      deep: {
        pic: 'A restaurant hostess with a clipboard. She writes your name next to a table only if the space is empty or the previous name was written more than 5 minutes ago. Two hostesses share one clipboard, so they cannot both write on the same line.',
        how: ['The row lock taken by UPDATE serialises concurrent holds on the same seat; the second one re-checks the WHERE after the first commits.', 'Alternative: Redis SET seat:show:seat user NX EX 300 per seat; fast, but you still need the database as final truth at confirmation.', 'A <code>booked_seats (show_id, seat_id)</code> table with that pair as its primary key, filled when a booking is confirmed, is the last safety net: a second confirmation for the same seat fails.'],
        ex: 'Asha and Ravi both request C4 and C5. Asha\'s UPDATE locks both rows and commits. Ravi\'s UPDATE then sees status HELD and an unexpired held_until, changes 0 rows, and Ravi is told to pick other seats.',
        trade: ['Database holds are simple and consistent; at huge scale (a big concert sale) you add a virtual queue in front and maybe Redis holds to protect the database.']
      },
      trap: 'SELECT to check availability, then UPDATE: two users pass the check together.'
    },
    {
      t: 'Payment and confirmation',
      k: 'You hand over money only while your tag is still on the seat. If the tag fell off while you were paying, you get your money back.',
      simple: [
        'Pass the booking id as the idempotency key to the payment provider.',
        'On payment success (API response or webhook), in one transaction: check the booking is still PENDING_PAYMENT and the holds are still yours and unexpired; set seats BOOKED and booking CONFIRMED.',
        'If the hold expired and someone else took the seat: mark the booking EXPIRED and refund automatically.',
        'Webhooks can arrive twice or late: store provider event ids; ignore transitions that are not allowed.',
        'Send the ticket after commit (outbox).'
      ],
      code: `async function confirmBooking(bookingId: string, userId: string): Promise<'CONFIRMED' | 'REFUND'> {
  return db.transaction(async tx => {
    // 1. Lock the booking so the API response and the webhook can't confirm at the same time
    const found = await tx.query(
      'SELECT status, show_id, seat_ids FROM bookings WHERE id = $1 AND user_id = $2 FOR UPDATE',
      [bookingId, userId]
    );
    const booking = found.rows[0];
    if (!booking) {
      throw new Error('Booking not found');
    }
    if (booking.status === 'CONFIRMED') {
      return 'CONFIRMED';          // duplicate call: already done, do nothing
    }
    if (booking.status !== 'PENDING_PAYMENT') {
      return 'REFUND';             // expired or cancelled earlier
    }

    // 2. Check (and lock) every seat BEFORE changing any of them
    const held = await tx.query(
      "SELECT seat_id FROM show_seats " +
      "WHERE show_id = $1 AND seat_id = ANY($2) AND held_by = $3 " +
      "AND status = 'HELD' AND held_until > now() FOR UPDATE",
      [booking.show_id, booking.seat_ids, userId]
    );
    if (held.rowCount !== booking.seat_ids.length) {
      await tx.query("UPDATE bookings SET status = 'EXPIRED' WHERE id = $1", [bookingId]);
      return 'REFUND';             // no seat row was changed, so nothing is half-booked
    }

    // 3. All seats are still ours: book them
    await tx.query(
      "UPDATE show_seats SET status = 'BOOKED' WHERE show_id = $1 AND seat_id = ANY($2)",
      [booking.show_id, booking.seat_ids]
    );
    // last safety net: (show_id, seat_id) is the primary key, so a seat can be booked once
    await tx.query(
      "INSERT INTO booked_seats (show_id, seat_id, booking_id) SELECT $1, unnest($2::text[]), $3",
      [booking.show_id, booking.seat_ids, bookingId]
    );
    await tx.query("UPDATE bookings SET status = 'CONFIRMED' WHERE id = $1", [bookingId]);
    await tx.query(
      "INSERT INTO outbox (event_type, payload) VALUES ('booking.confirmed', $1)",
      [JSON.stringify({ bookingId })]
    );
    return 'CONFIRMED';
  });
}`,
      say: 'Confirmation locks the booking row first, so a duplicate confirmation (API response plus webhook) sees CONFIRMED and does nothing; it checks every seat is still held by me before changing any, so a failed confirmation never leaves seats half-booked; if a hold expired, the booking expires and the payment is refunded automatically.',
      trap: 'Marking the booking confirmed on the client\'s "payment done" screen without checking the hold or the provider.'
    },
    {
      t: 'Scale and fairness for big releases',
      k: 'When tickets for a huge concert open, a million people tap at once. You let them into the shop in batches, like a queue outside the door.',
      simple: [
        'Reads (seat maps) are cached per show for a second or two; holds go to the database.',
        'A virtual waiting room limits how many users can start holding seats at once.',
        'Shard by show id if one database cannot take it: all seats of a show live together.',
        'Rate limit holds per user to stop bots grabbing everything.'
      ],
      say: 'For big releases I put a virtual queue in front to admit users at the rate the hold path can handle, cache seat maps briefly, keep all of a show\'s seats on one shard, and rate limit holds per user.',
      trap: 'Caching seat availability for long and showing seats as free that are already held.'
    }
  ],
  qs: [
    ['Two users click the same seat at once. What happens in your design?', 'Both run the conditional UPDATE; the row lock makes them run one after the other. The first changes the row to HELD; the second re-checks the WHERE, changes 0 rows, and is told the seat is taken.'],
    ['How do holds expire?', 'Each hold has held_until; the hold query treats expired holds as free, so correctness never depends on cleanup. A sweeper job also releases them and expires bookings for tidy reporting.'],
    ['Payment succeeded but the hold expired. Now what?', 'Confirmation finds the hold is no longer ours, marks the booking EXPIRED and triggers an automatic refund; the user is told and can pick new seats.'],
    ['Database or Redis for holds?', 'Database conditional UPDATEs are simplest and consistent. Redis SET NX EX scales further for hot sales, but the database must still be the final check at confirmation.']
  ],
  res: [['PostgreSQL: UPDATE', 'https://www.postgresql.org/docs/current/sql-update.html'], ['Redis: SET with NX and EX', 'https://redis.io/docs/latest/commands/set/']]
});

L('lld-state', {
  track: 'lld',
  title: 'State machines: vending machine and elevator',
  why: 'Vending machines, elevators, traffic lights, orders and payments are all state machines. Interviewers check whether you model states explicitly instead of nesting if statements.',
  topics: [
    {
      t: 'Vending machine with the State pattern',
      k: 'The machine has moods: waiting for money, has money, dispensing, sold out. Each mood answers the buttons differently.',
      simple: [
        'List the states: Idle, HasMoney, Dispensing, SoldOut.',
        'List the actions: insertCoin, selectItem, cancel.',
        'Each state is a class with those methods; invalid actions return an error or do nothing.',
        'The machine holds the current state and delegates every call to it.',
        'Open the Vending machine lab and press the buttons in the wrong order.'
      ],
      code: `interface VendingState {
  insertCoin(machine: VendingMachine, amountInPaise: number): void;
  select(machine: VendingMachine, itemCode: string): void;
  cancel(machine: VendingMachine): void;
}

class IdleState implements VendingState {
  insertCoin(machine: VendingMachine, amountInPaise: number): void {
    machine.balance += amountInPaise;
    machine.setState(new HasMoneyState());
  }
  select(): void {
    throw new Error('Insert money first');
  }
  cancel(): void {}
}

class HasMoneyState implements VendingState {
  insertCoin(machine: VendingMachine, amountInPaise: number): void {
    machine.balance += amountInPaise;
  }
  select(machine: VendingMachine, itemCode: string): void {
    const item = machine.inventory.get(itemCode);
    if (!item || item.count === 0) {
      throw new Error('Out of stock');
    }
    if (machine.balance < item.priceInPaise) {
      throw new Error('Not enough money');
    }
    machine.dispense(itemCode, machine.balance - item.priceInPaise);
    machine.balance = 0;
    machine.setState(machine.hasStock() ? new IdleState() : new SoldOutState());
  }
  cancel(machine: VendingMachine): void {
    machine.refund(machine.balance);
    machine.balance = 0;
    machine.setState(new IdleState());
  }
}

class VendingMachine {
  balance = 0;
  private state: VendingState = new IdleState();
  constructor(readonly inventory: Map<string, { priceInPaise: number; count: number }>) {}

  setState(next: VendingState): void { this.state = next; }
  insertCoin(amount: number): void { this.state.insertCoin(this, amount); }
  select(code: string): void { this.state.select(this, code); }
  cancel(): void { this.state.cancel(this); }

  hasStock(): boolean { /* any item with count > 0 */ return true; }
  dispense(code: string, changeInPaise: number): void { /* hardware call, then count - 1 */ }
  refund(amountInPaise: number): void { /* coin return */ }
}`,
      say: 'Each state is a class implementing the same actions, and the machine delegates to its current state; transitions happen inside states. Adding a Maintenance state is one new class, and invalid actions are rejected by the state itself.',
      trap: 'A switch on state inside every method: adding a state means editing every switch.'
    },
    {
      t: 'Transition tables: the lighter alternative',
      k: 'Instead of a class per mood, a simple chart on the wall: "in this state, on this button, go to that state".',
      simple: [
        'A map from state to allowed events and their next state.',
        'Easy to read, easy to test (loop over all pairs), easy to draw.',
        'Good when states differ mostly in which transitions are allowed, not in complex behaviour.',
        'Store the state in the database and enforce transitions with UPDATE ... WHERE status = expected.'
      ],
      code: `const VENDING: Record<string, Record<string, string>> = {
  IDLE: { coin: 'HAS_MONEY' },
  HAS_MONEY: { coin: 'HAS_MONEY', select: 'DISPENSING', cancel: 'IDLE' },
  DISPENSING: { done: 'IDLE', empty: 'SOLD_OUT' },
  SOLD_OUT: { restock: 'IDLE' }
};

function transition(current: string, event: string): string {
  const next = VENDING[current] && VENDING[current][event];
  if (!next) {
    throw new Error('Event ' + event + ' not allowed in ' + current);
  }
  return next;
}`,
      say: 'When states mainly differ in allowed moves, a transition table is simpler than State classes: one map, one function, and tests that loop over every state and event pair.',
      trap: 'Forgetting terminal states: anything allowed out of DELIVERED or REFUNDED is usually a bug.'
    },
    {
      t: 'Elevator design',
      k: 'A lift has a floor, a direction and doors. It keeps a list of floors to stop at, and a rule for which stop comes next.',
      simple: [
        'Elevator state: currentFloor, direction (UP, DOWN, IDLE), door (OPEN, CLOSED), stops.',
        'Requests: hall calls (floor + direction) and car calls (floor buttons inside).',
        'Scheduling is a Strategy: FCFS zig-zags; SCAN keeps going in one direction then reverses.',
        'Several lifts: a Dispatcher assigns each hall call to the lift with the lowest estimated time to arrive.',
        'Safety rule as a state guard: never move with doors open. Try the Elevator lab.'
      ],
      dia: {
        w: 700, h: 260,
        classes: [
          { id: 'disp', name: 'Dispatcher', x: 20, y: 20, w: 220, m: ['+ handleHallCall(floor, dir)'], note: 'Chooses which elevator serves each hall call, for example the one with the lowest estimated arrival time.' },
          { id: 'el', name: 'Elevator', x: 280, y: 20, w: 220, f: ['- floor, direction', '- door: OPEN|CLOSED', '- stops: Set<number>'], m: ['+ addStop(floor)', '+ step()'], note: 'Moves one floor per step toward the next stop chosen by its strategy; refuses to move with doors open.' },
          { id: 'strat', name: 'SchedulingStrategy', kind: 'interface', x: 280, y: 170, w: 220, m: ['+ nextStop(elevator)'], note: 'FCFS, SCAN or LOOK. Swappable without touching Elevator.' },
          { id: 'scan', name: 'LookStrategy', x: 570, y: 170, w: 140, note: 'Serve all stops in the current direction, then reverse.' },
          { id: 'panel', name: 'Button panels', x: 20, y: 170, w: 200, note: 'Hall buttons go to the Dispatcher; car buttons go straight to that Elevator.' }
        ],
        rels: [
          { a: 'disp', b: 'el', type: 'has', label: '1..*' },
          { a: 'el', b: 'strat', type: 'uses' },
          { a: 'scan', b: 'strat', type: 'implements' },
          { a: 'panel', b: 'disp', type: 'uses' }
        ]
      },
      code: `// This is LOOK, the usual practical form of SCAN: it turns at the last request,
// not at the end of the shaft.
class LookStrategy implements SchedulingStrategy {
  nextStop(elevator: Elevator): number | null {
    const stops = Array.from(elevator.stops);
    if (stops.length === 0) {
      return null;
    }
    if (elevator.stops.has(elevator.floor)) {
      return elevator.floor;
    }
    const above = stops.filter(f => f > elevator.floor).sort((a, b) => a - b);
    const below = stops.filter(f => f < elevator.floor).sort((a, b) => b - a);

    if (elevator.direction === 'UP') {
      return above.length ? above[0] : (below[0] ?? null);
    }
    return below.length ? below[0] : (above[0] ?? null);
  }
}`,
      say: 'I separate the Elevator\'s state (floor, direction, doors, stops) from a pluggable scheduling strategy, LOOK (the practical form of SCAN) by default, and a Dispatcher that assigns hall calls across lifts. Safety rules such as not moving with doors open are state guards.',
      trap: 'Putting dispatch, scheduling and door control into one Elevator class.'
    }
  ],
  qs: [
    ['When do you use the State pattern vs a transition table?', 'State classes when behaviour in each state is rich and different; a table when states mostly differ in which transitions are allowed. Both make states explicit and testable.'],
    ['What is SCAN in elevator scheduling?', 'Keep moving in the current direction serving every stop on the way, then reverse. It avoids zig-zagging and starvation better than first-come-first-served.'],
    ['How do you prevent invalid transitions when two events race?', 'Persist the state and transition with UPDATE ... WHERE status = expected, checking rows affected, so only one event wins.'],
    ['Name three real systems that are state machines.', 'Payments (created, authorised, captured, refunded), orders (placed, shipped, delivered), and support tickets or KYC verification.']
  ],
  res: [['Refactoring.Guru: State', 'https://refactoring.guru/design-patterns/state'], ['XState docs: state machines', 'https://stately.ai/docs/state-machines-and-statecharts']]
});

L('lld-payments', {
  track: 'lld',
  title: 'Design a payment module and a notification service',
  why: 'Your strongest area. A fintech LLD round often asks for the payment module itself: providers behind an interface, a state machine, idempotency, retries and notifications. Do it cleanly and it shows real experience.',
  topics: [
    {
      t: 'The payment module\'s classes',
      k: 'The shop counter (your API) talks to one cashier (PaymentService). The cashier can use any card machine (provider adapters), writes every step in the book (repository), and rings a bell (events) when money arrives.',
      simple: [
        'PaymentService: createPayment, handleWebhook, refund.',
        'PaymentGateway interface with one Adapter per provider; a GatewayResolver picks one.',
        'Payment entity with a guarded state machine.',
        'IdempotencyStore for API keys and processed webhook ids.',
        'Domain events published through an outbox: payment.captured → receipts, ledger, loyalty. Tap the diagram.'
      ],
      dia: {
        w: 720, h: 320,
        classes: [
          { id: 'svc', name: 'PaymentService', x: 250, y: 15, w: 230, m: ['+ create(input, idemKey)', '+ handleWebhook(event)', '+ refund(id, amount)'], note: 'Coordinates the flow; holds no provider details and no SQL.' },
          { id: 'res', name: 'GatewayResolver', x: 20, y: 30, w: 190, m: ['+ forPayment(p): Gateway'], note: 'Factory: picks a provider by country, method or routing rules.' },
          { id: 'gw', name: 'PaymentGateway', kind: 'interface', x: 20, y: 135, w: 200, m: ['+ create(...)', '+ status(ref)', '+ refund(...)'], note: 'Your interface, in your units and statuses.' },
          { id: 'ad', name: 'RazorpayAdapter', x: 20, y: 250, w: 200, note: 'Adapter: maps your calls and statuses to one provider\'s API. Wrapped in a retrying, timing decorator.' },
          { id: 'pay', name: 'Payment', x: 260, y: 140, w: 210, f: ['- id, amountInPaise', '- status, providerRef'], m: ['+ transition(event)'], note: 'Entity with a guarded state machine: only allowed transitions, never backwards.' },
          { id: 'repo', name: 'PaymentRepository', kind: 'interface', x: 260, y: 255, w: 210, m: ['+ updateStatusIf(id, from[], to)'], note: 'Conditional status updates in SQL so concurrent webhooks cannot race.' },
          { id: 'idem', name: 'IdempotencyStore', x: 540, y: 140, w: 190, m: ['+ begin(key, hash)', '+ complete(key, response)'], note: 'Stores API idempotency keys and processed webhook event ids with unique constraints.' },
          { id: 'out', name: 'Outbox', x: 540, y: 255, w: 190, m: ['+ add(event)'], note: 'Events written in the same transaction as the status change; a relay publishes them.' }
        ],
        rels: [
          { a: 'svc', b: 'res', type: 'uses' },
          { a: 'res', b: 'gw', type: 'uses' },
          { a: 'ad', b: 'gw', type: 'implements' },
          { a: 'svc', b: 'pay', type: 'uses' },
          { a: 'svc', b: 'repo', type: 'uses' },
          { a: 'svc', b: 'idem', type: 'uses' },
          { a: 'svc', b: 'out', type: 'uses' }
        ]
      },
      say: 'PaymentService coordinates; providers sit behind a PaymentGateway interface with one adapter each, chosen by a resolver; the Payment entity enforces a state machine; an idempotency store protects API retries and webhooks; and events go out through an outbox.',
      trap: 'Provider SDK calls and SQL mixed inside the controller.'
    },
    {
      t: 'Handling a webhook, line by line',
      k: 'A letter arrives saying "payment done". Check it is really from the bank, check you have not already read it, check it makes sense for this payment, then file it and tell the others.',
      simple: [
        'Verify the signature on the raw body. Reject if invalid.',
        'Insert the provider event id into processed_events; if it already exists, return 200 and stop.',
        'Map the provider status to your event; apply the transition with a conditional UPDATE.',
        'If 0 rows changed, check why. Already captured: fine, mark it handled. Not ready yet (the webhook arrived before your own API call saved the payment): throw so the transaction rolls back and the provider retries, or store it as unapplied for a job that asks the provider for the true status. Never just log and commit, or the event is lost for good.',
        'In the same transaction, write ledger entries and an outbox event. Return 200 quickly.'
      ],
      code: `async function handleWebhook(rawBody: string, signature: string): Promise<void> {
  if (!verifySignature(rawBody, signature, config.webhookSecret)) {
    throw new UnauthorizedError('Bad signature');
  }
  const event = JSON.parse(rawBody) as ProviderEvent;

  await db.transaction(async tx => {
    const firstTime = await tx.query(
      'INSERT INTO processed_events (provider_event_id) VALUES ($1) ON CONFLICT DO NOTHING',
      [event.id]
    );
    if (firstTime.rowCount === 0) {
      return; // duplicate delivery: already handled
    }

    if (event.type === 'payment.captured') {
      const updated = await tx.query(
        "UPDATE payments SET status = 'CAPTURED', captured_at = now() " +
        "WHERE provider_ref = $1 AND status IN ('PENDING', 'AUTHORIZED')",
        [event.paymentRef]
      );
      if (updated.rowCount === 0) {
        const current = await tx.query('SELECT status FROM payments WHERE provider_ref = $1', [event.paymentRef]);
        const status = current.rows[0] ? current.rows[0].status : null;
        if (status === 'CAPTURED' || status === 'REFUNDED' || status === 'PARTIALLY_REFUNDED') {
          return; // already applied by an earlier event: safe to mark handled
        }
        // Not ready yet (webhook beat our own API call) or unknown: roll back so the
        // event id is NOT stored and the provider retries; a job can also poll the provider.
        throw new RetryLaterError('payment not in a capturable state yet');
      }
      await tx.query(
        "INSERT INTO outbox (event_type, payload) VALUES ('payment.captured', $1)",
        [JSON.stringify({ paymentRef: event.paymentRef })]
      );
    }
  });
}`,
      say: 'I verify the signature on the raw body, dedupe by provider event id with a unique insert, apply the status change with a conditional UPDATE so late or duplicate events cannot move it backwards, and write the outbox event in the same transaction, then return 200 fast.',
      trap: 'Parsing JSON before verifying the signature over the exact raw bytes, or doing slow work before returning 200 so the provider retries.'
    },
    {
      t: 'Retries, timeouts and unknown outcomes',
      k: 'You asked the bank to pay and the phone line went dead. You do not know if it happened. Do not pay again blindly: ask the bank first.',
      simple: [
        'Every provider call has a timeout.',
        'A timeout means UNKNOWN, not FAILED: mark the payment PENDING and check status later.',
        'Retry only with the same idempotency key, with exponential backoff and jitter.',
        'Separate retryable errors (timeouts, 5xx, 429) from permanent ones (invalid card, 4xx).',
        'A reconciliation job compares your records with the provider\'s and fixes stragglers.'
      ],
      code: `class RetryPolicy {
  constructor(private maxAttempts = 4, private baseMs = 200) {}

  isRetryable(error: GatewayError): boolean {
    return error.kind === 'TIMEOUT' || error.kind === 'RATE_LIMITED' || error.kind === 'SERVER_ERROR';
  }

  delayFor(attempt: number): number {
    const exponential = this.baseMs * 2 ** attempt;
    const jitter = Math.random() * this.baseMs;
    return exponential + jitter;
  }
}`,
      say: 'A provider timeout is an unknown outcome, so I keep the payment PENDING, retry only with the same idempotency key and backoff with jitter for retryable errors, poll status, and rely on reconciliation as the final safety net.',
      trap: 'Marking a payment FAILED on timeout and letting the user pay again: a classic double charge.'
    },
    {
      t: 'Notification service design',
      k: 'A post office for your app: anyone drops a message ("tell Asha her refund is done"), and the post office picks the right way (SMS, email, push), uses the right template, respects quiet hours, and retries if delivery fails.',
      simple: [
        'API: notify(userId, templateId, data, idempotencyKey). Callers never pick the provider.',
        'Preference check: channels the user allows, quiet hours, opt-outs (marketing vs transactional).',
        'Channel strategy: EmailChannel, SmsChannel, PushChannel, each an adapter over a provider.',
        'Template rendering with variables and language.',
        'Queue per channel, retries with backoff, provider failover, a dead letter queue, delivery status stored per message. Tap the diagram.'
      ],
      dia: {
        w: 720, h: 300,
        classes: [
          { id: 'api', name: 'NotificationService', x: 250, y: 15, w: 230, m: ['+ notify(userId, template, data, key)'], note: 'Accepts requests, dedupes by key, and enqueues one job per channel. Returns quickly.' },
          { id: 'pref', name: 'PreferenceStore', x: 20, y: 30, w: 190, m: ['+ channelsFor(user, kind)'], note: 'Opt-outs, quiet hours, preferred language. Transactional messages bypass marketing opt-outs.' },
          { id: 'tpl', name: 'TemplateRenderer', x: 570, y: 30, w: 190, m: ['+ render(id, lang, data)'], note: 'Turns template plus data into channel-specific content.' },
          { id: 'q', name: 'Channel queues', x: 260, y: 125, w: 210, note: 'One queue per channel so a slow SMS provider cannot delay emails. Retries, backoff, DLQ.' },
          { id: 'ch', name: 'Channel', kind: 'interface', x: 260, y: 210, w: 210, m: ['+ send(message): Result'], note: 'Strategy interface for email, SMS, push, WhatsApp.' },
          { id: 'sms', name: 'SmsChannel', x: 20, y: 250, w: 190, note: 'Adapter over two SMS providers with failover if the primary errors.' },
          { id: 'log', name: 'DeliveryLog', x: 540, y: 210, w: 190, f: ['- messageId, status', '- attempts, provider'], note: 'Status per message: queued, sent, delivered, failed. Updated by provider callbacks.' }
        ],
        rels: [
          { a: 'api', b: 'pref', type: 'uses' },
          { a: 'api', b: 'tpl', type: 'uses' },
          { a: 'api', b: 'q', type: 'uses', label: 'enqueue' },
          { a: 'q', b: 'ch', type: 'uses' },
          { a: 'sms', b: 'ch', type: 'implements' },
          { a: 'q', b: 'log', type: 'uses' }
        ]
      },
      say: 'Callers send one notify call with a template and an idempotency key. The service checks preferences and quiet hours, renders the template, and enqueues per-channel jobs; channel workers send through adapters with retries, provider failover and a dead letter queue, and every message has a stored delivery status.',
      trap: 'Sending SMS inline inside the payment request: a slow SMS provider now slows payments.'
    }
  ],
  qs: [
    ['Walk me through your payment module\'s main classes.', 'PaymentService coordinating; PaymentGateway interface with adapters per provider and a resolver; Payment entity with a guarded state machine; repository with conditional status updates; idempotency store; outbox for events.'],
    ['How do you make webhooks safe?', 'Verify the signature on the raw body, store the event id with a unique constraint, apply transitions with UPDATE ... WHERE status IN (allowed), write side effects through an outbox in the same transaction, return 200 fast.'],
    ['A provider call timed out. What now?', 'Treat it as unknown: keep PENDING, retry with the same idempotency key or query status, and let reconciliation catch anything left.'],
    ['Why one queue per notification channel?', 'Isolation: a slow or failing SMS provider should not delay emails or push. Each queue scales and retries on its own.'],
    ['Transactional vs marketing notifications?', 'Transactional (OTP, receipts) are sent regardless of marketing opt-out but respect channel validity; marketing honours opt-outs, quiet hours and frequency caps.']
  ],
  res: [['Stripe: Idempotent requests', 'https://docs.stripe.com/api/idempotent_requests'], ['Stripe: Webhooks best practices', 'https://docs.stripe.com/webhooks#best-practices']]
});

L('lld-concurrency', {
  track: 'lld',
  title: 'Concurrency in LLD: locks for Node and beyond',
  why: 'Every LLD answer ends with "what if two requests do this at once?". Node being single-threaded does not make you safe: awaits interleave, and you run many processes.',
  topics: [
    {
      t: 'Why single-threaded Node still has races',
      k: 'One cashier serving many customers, but every time she waits for the card machine she starts serving the next customer. Two customers can both be told "last item, it\'s yours".',
      simple: [
        'JavaScript runs one piece of code at a time, but every await is a pause where other requests run.',
        'Read, await, then write is a race window: another request can read the same old value in between.',
        'Code with no await between the check and the update is atomic inside one process.',
        'But production runs many processes and pods, so in-process safety is not enough.',
        'Shared state belongs in the database or Redis, protected there.'
      ],
      code: `// Race: two requests both read stock = 1 before either writes
async function buyLastItem(productId: string) {
  const product = await db.findProduct(productId);   // both see stock 1
  if (product.stock < 1) throw new Error('Sold out');
  await db.updateStock(productId, product.stock - 1); // both write 0, two orders
}

// Safe: let the database check and change in one statement
async function buyLastItemSafely(productId: string) {
  const result = await db.query(
    'UPDATE products SET stock = stock - 1 WHERE id = $1 AND stock >= 1',
    [productId]
  );
  if (result.rowCount === 0) throw new Error('Sold out');
}`,
      say: 'Node is single-threaded, but each await lets other requests run, and we run many processes, so read-then-write races are real. I push the check and change into one atomic database statement, or take a lock where the shared state lives.',
      trap: '"Node is single-threaded so there are no race conditions."'
    },
    {
      t: 'An async mutex for in-process work',
      k: 'A single key to a storeroom. Whoever has the key goes in; everyone else waits in line until the key is handed back.',
      simple: [
        'Useful for in-process resources: a local file, an in-memory cache refresh, a single connection.',
        'Implementation idea: keep a promise chain; each caller waits for the previous one, then runs.',
        'Per-key version: one chain per key, so work on different accounts runs in parallel.',
        'Always release in finally, or the next waiter hangs forever.',
        'It protects only this process.'
      ],
      code: `class KeyedMutex {
  private tails = new Map<string, Promise<void>>();

  async runExclusive<T>(key: string, work: () => Promise<T>): Promise<T> {
    const previous = this.tails.get(key) || Promise.resolve();
    let release!: () => void;
    const current = new Promise<void>(resolve => { release = resolve; });
    const tail = previous.then(() => current);
    this.tails.set(key, tail);

    await previous;            // wait for whoever was before us
    try {
      return await work();
    } finally {
      release();               // let the next one in, even if work threw
      if (this.tails.get(key) === tail) {
        this.tails.delete(key); // nobody waiting: clean up
      }
    }
  }
}

const locks = new KeyedMutex();
await locks.runExclusive('refresh-rates', () => refreshExchangeRates());`,
      say: 'For in-process critical sections I use a keyed async mutex: a promise chain per key so work on the same key runs one at a time and different keys run in parallel, releasing in finally. I am clear that it only protects one process.',
      trap: 'Using an in-process mutex to protect a database row shared by many pods.'
    },
    {
      t: 'Across processes: database locks, Redis locks and fencing',
      k: 'When many shops share one warehouse, the lock must be at the warehouse door, not in each shop.',
      simple: [
        'First choice: let the database do it: atomic UPDATE with a condition, unique constraints, SELECT ... FOR UPDATE, optimistic version columns.',
        'For "only one runs this job": a database lease row or an advisory lock. Prefer <code>pg_try_advisory_xact_lock</code> inside a transaction. The session version (<code>pg_try_advisory_lock</code>) belongs to one connection, so with a pool the unlock can run on a different connection and the lock gets stuck; it also breaks behind PgBouncer in transaction mode.',
        'Redis lock: SET lock:key token NX PX 30000; delete only if the token matches (Lua script).',
        'Locks can expire while the holder is still working (GC pause, slow call). Use a fencing token: an increasing number the protected system checks, rejecting older holders.',
        'Keep lock scopes small and never hold a lock across a slow external call if you can avoid it.'
      ],
      code: `-- only one instance runs the settlement job; others skip.
-- Transaction-level lock: released automatically at COMMIT or ROLLBACK,
-- so it is safe with connection pools (one transaction = one connection).
BEGIN;
SELECT pg_try_advisory_xact_lock(42) AS got_it;
-- if got_it is false: another instance is running, ROLLBACK and exit
-- ... do the work ...
COMMIT;

-- fencing: the writer must present a token newer than the last one seen
UPDATE settlements
SET status = 'DONE', fence = $2
WHERE id = $1 AND fence < $2;`,
      say: 'Across processes I prefer database guarantees: conditional updates, unique constraints, row locks or advisory locks for single-runner jobs. If I use a Redis lock, it has a unique token, an expiry, and the protected resource checks a fencing token so a holder whose lock expired cannot overwrite newer work.',
      deep: {
        pic: 'A relay race baton with a number painted on it. If a runner who dropped out comes back holding an old baton number 3, the judge rejects him because baton 4 is already on the track.',
        how: ['Lock expiry exists so a crashed holder does not block forever, but it means two holders can overlap after a long pause.', 'The fencing token (lock version) makes the storage reject the stale holder, so safety does not depend on timing.', 'Redlock across several Redis nodes is debated; for correctness-critical work prefer the database or a consensus system (etcd, ZooKeeper).'],
        ex: 'A payout worker paused for 40 s in GC, its 30 s lock expired, a second worker took over and paid. When the first resumed, its write with fence 7 was rejected because the row already had fence 8.',
        trade: ['Database locks are simple and correct but add load to the database; Redis locks are fast but need fencing for safety; consensus systems are robust but operationally heavier.']
      },
      trap: 'Deleting a Redis lock with a plain DEL: you might delete someone else\'s lock after yours expired.'
    },
    {
      t: 'Idempotency is your best concurrency tool',
      k: 'If pressing the lift button twice is harmless, you do not need to stop people pressing it twice.',
      simple: [
        'Many concurrency problems disappear if doing something twice has the same effect as once.',
        'Unique constraints turn "check then insert" into one safe insert: INSERT ... ON CONFLICT DO NOTHING.',
        'Business keys make it natural: one payout per (seller, day, currency).',
        'Queues deliver at least once; idempotent handlers make that safe.',
        'Design order: idempotency and constraints first, locks only where still needed.'
      ],
      say: 'Before reaching for locks I make operations idempotent with natural unique keys and ON CONFLICT DO NOTHING, so duplicates and races collapse into one effect. Locks are for the few places that still need ordering.',
      trap: 'A lock around a check-then-insert that a unique constraint would have solved with no lock at all.'
    }
  ],
  qs: [
    ['Can you have race conditions in Node.js?', 'Yes. Every await yields to other requests, and production runs many processes, so read-modify-write across awaits races. Fix with atomic database statements, constraints or locks where the state lives.'],
    ['How would you make sure a cron job runs on only one of five pods?', 'A database lease or pg_try_advisory_xact_lock inside a transaction (or a Redis lock with token and expiry); the others skip. Plus make the job idempotent with unique keys in case of overlap.'],
    ['What is a fencing token?', 'An increasing number issued with each lock acquisition that the protected resource checks, rejecting writes with an older number. It stops a holder whose lock expired from overwriting newer work.'],
    ['How do you release a Redis lock safely?', 'Store a unique token as the value and delete it with a Lua script that checks the token first, so you never delete another holder\'s lock.'],
    ['Locks or idempotency first?', 'Idempotency and constraints first: they remove whole classes of races without coordination. Locks only where order or exclusivity is truly required.']
  ],
  res: [['Martin Kleppmann: How to do distributed locking', 'https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html'], ['PostgreSQL: Advisory locks', 'https://www.postgresql.org/docs/current/explicit-locking.html#ADVISORY-LOCKS']]
});
