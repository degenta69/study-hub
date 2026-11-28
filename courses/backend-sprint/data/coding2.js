/* Coding interview patterns, part 2. Code is plain JavaScript written to be explained aloud:
   clear names, one step per line, no clever one-liners. */

L('code-search-sort', {
  track: 'code',
  title: 'Binary search, sorting and intervals',
  why: 'Binary search and interval problems appear in a large share of coding rounds, and "binary search on the answer" is the trick that turns hard-looking problems into easy ones.',
  topics: [
    {
      t: 'Binary search, written so it never goes wrong',
      k: 'Guessing a number between 1 and 100 when someone says "higher" or "lower": always guess the middle, and you need at most 7 guesses.',
      simple: [
        'Works on sorted data, or on any yes/no question whose answer flips once (no, no, no, yes, yes).',
        'Keep two pointers: low and high. Look at the middle. Throw away the half that can\'t contain the answer.',
        'Each step halves the range, so it takes O(log n) steps: about 20 steps for a million items.',
        'Use the "first index where condition is true" template; it handles duplicates and "not found" cleanly.',
        'Try the Binary search lab to watch the range shrink.'
      ],
      code: `// Returns the first index where nums[index] >= target (nums.length if none)
function lowerBound(nums, target) {
  let low = 0;
  let high = nums.length;          // search space is [low, high)

  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (nums[middle] >= target) {
      high = middle;               // middle could be the answer, keep it
    } else {
      low = middle + 1;            // middle is too small, drop it
    }
  }
  return low;
}

function contains(nums, target) {
  const index = lowerBound(nums, target);
  return index < nums.length && nums[index] === target;
}`,
      say: 'I use one template, the first index where a condition becomes true, with a half-open range low to high; each loop keeps the half that can still hold the answer, so it ends in O(log n) without off-by-one bugs.',
      trap: 'Writing while (low <= high) with high = middle: an infinite loop. Pick one template and always use it.'
    },
    {
      t: 'Binary search on the answer',
      k: 'You don\'t know the minimum truck size to move all boxes in 5 days, but you can quickly check "can a truck of size X do it?". So you binary search on X.',
      simple: [
        'When the question is "find the smallest X such that something works", and bigger X always works if smaller X works.',
        'Write a function canDo(x) that returns true or false.',
        'Binary search over the range of possible answers using canDo.',
        'Classic problems: Koko eating bananas, ship packages within D days, split array largest sum.'
      ],
      code: `// Smallest eating speed so Koko finishes all piles within 'hours'
function minEatingSpeed(piles, hours) {
  let low = 1;
  let high = Math.max(...piles);

  while (low < high) {
    const speed = Math.floor((low + high) / 2);
    if (canFinish(piles, hours, speed)) {
      high = speed;                // works: try slower
    } else {
      low = speed + 1;             // too slow: must go faster
    }
  }
  return low;
}

function canFinish(piles, hours, speed) {
  let hoursNeeded = 0;
  for (const pile of piles) {
    hoursNeeded += Math.ceil(pile / speed);
  }
  return hoursNeeded <= hours;
}`,
      say: 'If "does X work" is monotonic, I binary search over X with a check function, giving O(n log range) instead of trying every X.',
      trap: 'Not proving the check is monotonic. If a bigger X can fail when a smaller one works, binary search is wrong.'
    },
    {
      t: 'Sorting: what you need to know',
      k: 'Sorting puts things in order so that later steps become easy, like arranging cards before looking for a sequence.',
      simple: [
        'Good sorts take O(n log n). JavaScript\'s sort is stable (equal items keep their order).',
        'Always pass a comparator for numbers: [10, 9, 1].sort() gives [1, 10, 9] because it compares as strings.',
        'Many problems get easy after sorting: two pointers, merging intervals, finding duplicates.',
        'Counting sort or bucket sort can be O(n) when values are small integers.'
      ],
      code: `const prices = [499, 99, 1299, 199];
prices.sort((a, b) => a - b);                 // ascending numbers

const people = [{ name: 'Asha', age: 30 }, { name: 'Ravi', age: 25 }];
people.sort((first, second) => first.age - second.age);`,
      say: 'Sorting costs O(n log n) and often unlocks a linear pass afterwards; in JavaScript I always pass a numeric comparator because the default compares strings.',
      trap: 'Calling .sort() on numbers with no comparator.'
    },
    {
      t: 'Merging intervals',
      k: 'Meetings on a calendar: if one ends after the next one starts, they overlap and you can draw them as one long block.',
      simple: [
        'Sort intervals by start time.',
        'Walk through them; keep the last merged interval.',
        'If the current one starts before (or when) the last one ends, extend the end. Otherwise start a new block.',
        'Time O(n log n) because of the sort.'
      ],
      code: `function mergeIntervals(intervals) {
  if (intervals.length === 0) {
    return [];
  }
  const sorted = [...intervals].sort((a, b) => a[0] - b[0]);
  const merged = [sorted[0].slice()];

  for (let i = 1; i < sorted.length; i++) {
    const current = sorted[i];
    const last = merged[merged.length - 1];
    if (current[0] <= last[1]) {
      last[1] = Math.max(last[1], current[1]);   // overlap: stretch the block
    } else {
      merged.push(current.slice());               // gap: new block
    }
  }
  return merged;
}`,
      say: 'Sort by start, then sweep once, extending the current block while the next interval starts before it ends: O(n log n) time, O(n) for the output.',
      trap: 'Forgetting Math.max: an interval fully inside another must not shrink the block.'
    },
    {
      t: 'Meeting rooms: how many at once?',
      k: 'Count people entering and leaving a room over the day; the busiest moment is the answer.',
      simple: [
        'Make two sorted lists: all start times and all end times.',
        'Walk through starts; if the earliest end is before or at this start, a room is freed.',
        'Track rooms in use; the maximum is the answer.',
        'The same "events sweep" solves "max concurrent users" or "peak connections".'
      ],
      code: `function minMeetingRooms(intervals) {
  const starts = intervals.map(i => i[0]).sort((a, b) => a - b);
  const ends = intervals.map(i => i[1]).sort((a, b) => a - b);

  let roomsInUse = 0;
  let mostRooms = 0;
  let endPointer = 0;

  for (const start of starts) {
    if (ends[endPointer] <= start) {
      roomsInUse -= 1;              // a meeting finished, its room is free
      endPointer += 1;
    }
    roomsInUse += 1;
    mostRooms = Math.max(mostRooms, roomsInUse);
  }
  return mostRooms;
}`,
      say: 'I sweep sorted start and end times: each start takes a room, each end before it frees one, and the peak count is the number of rooms needed.',
      trap: 'Treating a meeting ending at 10 and another starting at 10 as overlapping; ask the interviewer.'
    }
  ],
  qs: [
    ['When can you use binary search?', 'On sorted data, or whenever a yes/no condition flips once across the search space (monotonic), including searching over possible answers.'],
    ['Why does [10, 9, 1].sort() give [1, 10, 9]?', 'The default sort converts values to strings and compares them as text. Pass (a, b) => a - b for numbers.'],
    ['How do you merge overlapping intervals?', 'Sort by start, then sweep, extending the last merged interval while the next starts before it ends; otherwise start a new one.'],
    ['What is "binary search on the answer"?', 'Searching over possible answer values with a check function, when "X works" implies "anything bigger works", such as the minimum capacity or speed.'],
    ['Complexity of binary search?', 'O(log n) time and O(1) extra space.']
  ],
  res: [['LeetCode 35: Search Insert Position', 'https://leetcode.com/problems/search-insert-position/'], ['LeetCode 56: Merge Intervals', 'https://leetcode.com/problems/merge-intervals/']]
});

L('code-stack-heap', {
  track: 'code',
  title: 'Stacks, queues and heaps',
  why: 'Valid parentheses, next greater element, top K and "merge K sorted lists" are interview staples. JavaScript has no built-in heap, so you must be able to write a small one.',
  topics: [
    {
      t: 'Stack: last in, first out',
      k: 'A pile of plates: you put plates on top and take from the top.',
      simple: [
        'In JavaScript, an array with push and pop is a stack (both O(1)).',
        'Use it when the most recent thing must be handled first: matching brackets, undo, depth-first search.',
        'Valid parentheses: push opening brackets; on a closing bracket, the top must be its partner.'
      ],
      code: `function isValid(text) {
  const partner = { ')': '(', ']': '[', '}': '{' };
  const stack = [];

  for (const char of text) {
    if (char === '(' || char === '[' || char === '{') {
      stack.push(char);
    } else {
      const top = stack.pop();
      if (top !== partner[char]) {
        return false;
      }
    }
  }
  return stack.length === 0;
}`,
      say: 'A stack fits "most recent first" problems; for brackets I push openers and check each closer against the top, and at the end the stack must be empty.',
      trap: 'Forgetting the final check: "((" has no mismatch but is still invalid.'
    },
    {
      t: 'Monotonic stack: next greater element',
      k: 'People in a queue looking forward: each person wants to know the first taller person ahead of them.',
      simple: [
        'Keep a stack of indexes whose answer is not known yet, with values decreasing from bottom to top.',
        'When a bigger value arrives, it is the answer for everything smaller on top: pop them and record it.',
        'Each index is pushed and popped once, so it is O(n).',
        'Used for: next greater element, daily temperatures, stock span, largest rectangle in a histogram.'
      ],
      code: `// For each day, how many days until a warmer temperature? (0 if never)
function dailyTemperatures(temps) {
  const answer = new Array(temps.length).fill(0);
  const waiting = [];                       // indexes still waiting for a warmer day

  for (let today = 0; today < temps.length; today++) {
    while (waiting.length > 0 && temps[today] > temps[waiting[waiting.length - 1]]) {
      const earlierDay = waiting.pop();
      answer[earlierDay] = today - earlierDay;
    }
    waiting.push(today);
  }
  return answer;
}`,
      say: 'A monotonic stack keeps unresolved items in decreasing order; each new value resolves everything smaller on top, so every index is pushed and popped once: O(n).',
      trap: 'Assuming the nested while makes it O(n²). Count pushes and pops: each happens once per index.'
    },
    {
      t: 'Queue: first in, first out',
      k: 'A line at a ticket counter: first come, first served.',
      simple: [
        'Used for breadth-first search and processing things in arrival order.',
        'array.shift() is O(n) in JavaScript (it moves every element), so for big queues use a head index instead.',
        'A deque (double-ended queue) lets you add and remove at both ends; useful for sliding window maximum.'
      ],
      code: `class Queue {
  constructor() {
    this.items = [];
    this.head = 0;
  }
  push(value) {
    this.items.push(value);
  }
  shift() {
    if (this.size === 0) {
      return undefined;
    }
    const value = this.items[this.head];
    this.head += 1;
    if (this.head > 1000 && this.head * 2 > this.items.length) {
      this.items = this.items.slice(this.head);   // now and then, drop the used front part
      this.head = 0;
    }
    return value;
  }
  get size() {
    return this.items.length - this.head;
  }
}`,
      say: 'For BFS I use a queue with a head index rather than array.shift(), because shift is O(n) and makes BFS quadratic on large inputs.',
      trap: 'Using shift() in a loop over a million items.'
    },
    {
      t: 'Heap (priority queue), written by hand',
      k: 'A hospital waiting room where the most urgent patient is always seen next, no matter when they arrived.',
      simple: [
        'A min-heap always gives you the smallest item in O(log n); peeking is O(1).',
        'Stored in an array: the children of index i are 2i + 1 and 2i + 2; the parent is floor((i - 1) / 2).',
        'Push: add at the end and "bubble up" while smaller than the parent.',
        'Pop: take the root, move the last item to the root, "sink down" while bigger than a child.'
      ],
      code: `class MinHeap {
  constructor(compare = (a, b) => a - b) {
    this.items = [];
    this.compare = compare;
  }
  get size() {
    return this.items.length;
  }
  peek() {
    return this.items[0];
  }
  push(value) {
    this.items.push(value);
    let child = this.items.length - 1;
    while (child > 0) {
      const parent = Math.floor((child - 1) / 2);
      if (this.compare(this.items[child], this.items[parent]) >= 0) break;
      [this.items[child], this.items[parent]] = [this.items[parent], this.items[child]];
      child = parent;
    }
  }
  pop() {
    const top = this.items[0];
    const last = this.items.pop();
    if (this.items.length > 0) {
      this.items[0] = last;
      let parent = 0;
      while (true) {
        const left = 2 * parent + 1;
        const right = left + 1;
        let smallest = parent;
        if (left < this.items.length && this.compare(this.items[left], this.items[smallest]) < 0) smallest = left;
        if (right < this.items.length && this.compare(this.items[right], this.items[smallest]) < 0) smallest = right;
        if (smallest === parent) break;
        [this.items[parent], this.items[smallest]] = [this.items[smallest], this.items[parent]];
        parent = smallest;
      }
    }
    return top;
  }
}`,
      say: 'JavaScript has no built-in heap, so I write a small array-based min-heap with bubble-up and sink-down, both O(log n), and pass a comparator to reuse it for max-heaps or objects.',
      trap: 'Sorting the whole array on every insert (O(n log n) each time) and calling it a priority queue.'
    },
    {
      t: 'Top K with a heap',
      k: 'To keep the 3 tallest people in a long queue, keep a small group of 3; whenever someone taller than the shortest in your group comes, swap them in.',
      simple: [
        'For the K largest items, keep a min-heap of size K.',
        'Push each item; if the heap grows beyond K, pop the smallest.',
        'At the end the heap holds the K largest. Time O(n log k), much better than sorting when K is small.',
        'Same idea: top K frequent words (heap of [count, word]), K closest points, merge K sorted lists.'
      ],
      code: `function topKLargest(nums, k) {
  const heap = new MinHeap();
  for (const num of nums) {
    heap.push(num);
    if (heap.size > k) {
      heap.pop();                  // drop the smallest of the kept ones
    }
  }
  const result = [];
  while (heap.size > 0) {
    result.push(heap.pop());
  }
  return result.reverse();         // largest first
}`,
      say: 'For top K I keep a min-heap of size K, popping whenever it exceeds K, which is O(n log k) time and O(k) space.',
      trap: 'Using a max-heap of all n items for "top K largest", which is O(n log n) and O(n) space.'
    }
  ],
  qs: [
    ['Why is array.shift() a problem in BFS?', 'It is O(n) because every remaining element moves, so a BFS using it becomes O(n²). Use a head index or a real queue.'],
    ['How do you find the next greater element for every item in O(n)?', 'A monotonic decreasing stack of unresolved indexes; each new larger value pops and resolves them. Each index is pushed and popped once.'],
    ['How is a heap stored in an array?', 'Children of index i are at 2i + 1 and 2i + 2, the parent at floor((i - 1) / 2). Push bubbles up, pop moves the last item to the root and sinks it down.'],
    ['Top K largest: heap or sort?', 'A min-heap of size K gives O(n log k), better than O(n log n) sorting when K is small; sorting is fine and simpler when n is small.'],
    ['Valid parentheses: what is the last check?', 'That the stack is empty at the end; otherwise some opening brackets were never closed.']
  ],
  res: [['LeetCode 20: Valid Parentheses', 'https://leetcode.com/problems/valid-parentheses/'], ['LeetCode 215: Kth Largest Element', 'https://leetcode.com/problems/kth-largest-element-in-an-array/']]
});

L('code-trees-graphs', {
  track: 'code',
  title: 'Trees and graphs: DFS, BFS and friends',
  why: 'Tree traversal, "number of islands", shortest path in a grid and course schedule (topological sort) cover most graph questions in backend interviews.',
  topics: [
    {
      t: 'Trees: depth-first with recursion',
      k: 'Exploring a family tree: go all the way down one branch to the youngest child, then come back up and try the next branch.',
      simple: [
        'A binary tree node has a value, a left child and a right child.',
        'Most tree problems are "do something with the left, do something with the right, combine".',
        'Write the base case first: an empty node (null).',
        'Depth of recursion = tree height; a very unbalanced tree can overflow the stack, so mention an iterative version.'
      ],
      code: `function maxDepth(node) {
  if (node === null) {
    return 0;
  }
  const leftDepth = maxDepth(node.left);
  const rightDepth = maxDepth(node.right);
  return 1 + Math.max(leftDepth, rightDepth);
}

// Is it a valid binary search tree? Every node must sit between a lower and an upper limit.
function isValidBST(node, lower = -Infinity, upper = Infinity) {
  if (node === null) {
    return true;
  }
  if (node.value <= lower || node.value >= upper) {
    return false;
  }
  return isValidBST(node.left, lower, node.value) && isValidBST(node.right, node.value, upper);
}`,
      say: 'For tree problems I define what the function returns for one subtree, handle null as the base case, and combine the left and right results; time O(n), space O(height).',
      trap: 'Validating a BST by only comparing each node with its direct children; a deep node can still break the rule.'
    },
    {
      t: 'Breadth-first search: level by level, shortest path',
      k: 'Ripples in a pond: everything 1 step away first, then 2 steps, then 3. The first time you reach a place is by the shortest route.',
      simple: [
        'Use a queue. Start with the source; mark it visited.',
        'Take from the front, add unvisited neighbours to the back.',
        'In an unweighted graph or grid, BFS finds the shortest path in steps.',
        'Mark visited when you add to the queue, not when you take out, to avoid adding the same cell twice.',
        'Try the BFS lab on a grid with walls.'
      ],
      code: `// Fewest steps from start to end in a grid; '#' is a wall. Returns -1 if unreachable.
function shortestPath(grid, start, end) {
  const rows = grid.length;
  const cols = grid[0].length;
  const visited = new Set([start.join(',')]);
  const queue = [[start[0], start[1], 0]];
  let head = 0;
  const moves = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  while (head < queue.length) {
    const [row, col, steps] = queue[head];
    head += 1;
    if (row === end[0] && col === end[1]) {
      return steps;
    }
    for (const [dr, dc] of moves) {
      const nextRow = row + dr;
      const nextCol = col + dc;
      const key = nextRow + ',' + nextCol;
      const inside = nextRow >= 0 && nextRow < rows && nextCol >= 0 && nextCol < cols;
      if (inside && grid[nextRow][nextCol] !== '#' && !visited.has(key)) {
        visited.add(key);
        queue.push([nextRow, nextCol, steps + 1]);
      }
    }
  }
  return -1;
}`,
      say: 'BFS explores in rings of distance, so the first time it reaches the target is the shortest path in an unweighted graph; O(V + E) time, marking nodes visited as they are queued.',
      trap: 'Using DFS for shortest path in an unweighted grid.'
    },
    {
      t: 'Counting islands (connected components)',
      k: 'Count islands on a map by walking each island fully and colouring it, so you never count it twice.',
      simple: [
        'Loop over every cell. When you find unvisited land, count one island and flood-fill all land connected to it.',
        'Flood-fill with DFS or BFS.',
        'Each cell is visited once: O(rows × cols).'
      ],
      code: `function numIslands(grid) {
  let islands = 0;
  for (let row = 0; row < grid.length; row++) {
    for (let col = 0; col < grid[0].length; col++) {
      if (grid[row][col] === '1') {
        islands += 1;
        sinkIsland(grid, row, col);
      }
    }
  }
  return islands;
}

function sinkIsland(grid, startRow, startCol) {
  const stack = [[startRow, startCol]];
  while (stack.length > 0) {
    const [row, col] = stack.pop();
    const outside = row < 0 || col < 0 || row >= grid.length || col >= grid[0].length;
    if (outside || grid[row][col] !== '1') {
      continue;
    }
    grid[row][col] = '0';                 // mark as visited
    stack.push([row + 1, col], [row - 1, col], [row, col + 1], [row, col - 1]);
  }
}`,
      say: 'Each time I find unvisited land I count an island and flood-fill it, iteratively to avoid stack overflow on big grids; every cell is processed once.',
      trap: 'Changing the input grid without saying so; offer a visited set if the input must stay untouched.'
    },
    {
      t: 'Topological sort: doing tasks in a valid order',
      k: 'Getting dressed: socks before shoes, shirt before tie. Start with anything that has no "before" left, and keep going.',
      simple: [
        'Directed graph where an edge A → B means "A must happen before B".',
        'Count incoming edges for each node (in-degree).',
        'Start with all nodes whose in-degree is 0; each time you finish one, reduce its neighbours\' in-degree; add any that hit 0.',
        'If you can\'t finish every node, there is a cycle (impossible order).',
        'Real uses: build systems, course prerequisites, running database migrations, job dependencies.'
      ],
      code: `// Can all courses be finished? prerequisites: [course, mustTakeFirst]
function canFinish(numCourses, prerequisites) {
  const inDegree = new Array(numCourses).fill(0);
  const unlocks = Array.from({ length: numCourses }, () => []);

  for (const [course, first] of prerequisites) {
    unlocks[first].push(course);
    inDegree[course] += 1;
  }

  const ready = [];
  for (let course = 0; course < numCourses; course++) {
    if (inDegree[course] === 0) ready.push(course);
  }

  let taken = 0;
  while (ready.length > 0) {
    const course = ready.pop();
    taken += 1;
    for (const next of unlocks[course]) {
      inDegree[next] -= 1;
      if (inDegree[next] === 0) ready.push(next);
    }
  }
  return taken === numCourses;      // false means a cycle
}`,
      say: 'Kahn\'s algorithm: repeatedly take nodes with no remaining prerequisites and decrement their dependants; if not every node gets taken, there is a cycle. O(V + E).',
      trap: 'Not detecting cycles.'
    },
    {
      t: 'Union-find for "are these connected?"',
      k: 'Friend groups: everyone points to a group leader. To join two groups, make one leader follow the other.',
      simple: [
        'find(x) returns the leader of x\'s group; union(a, b) merges two groups.',
        'Path compression (point nodes closer to the leader while finding) plus union by size (attach the smaller group under the bigger one) makes each operation nearly O(1).',
        'Great for: number of connected components, detecting a cycle in an undirected graph, grouping accounts that share an email.'
      ],
      code: `class UnionFind {
  constructor(size) {
    this.leader = Array.from({ length: size }, (_, i) => i);
    this.groupSize = new Array(size).fill(1);
  }
  find(x) {
    while (this.leader[x] !== x) {
      this.leader[x] = this.leader[this.leader[x]];   // path halving: point to grandparent
      x = this.leader[x];
    }
    return x;
  }
  union(a, b) {
    let leaderA = this.find(a);
    let leaderB = this.find(b);
    if (leaderA === leaderB) {
      return false;                // already connected
    }
    if (this.groupSize[leaderA] > this.groupSize[leaderB]) {
      [leaderA, leaderB] = [leaderB, leaderA];   // make leaderA the smaller group
    }
    this.leader[leaderA] = leaderB;              // smaller group joins the bigger one
    this.groupSize[leaderB] += this.groupSize[leaderA];
    return true;
  }
}`,
      say: 'Union-find answers connectivity questions in near-constant time per operation with path compression plus union by size; union returning false means the edge would close a cycle.',
      trap: 'Using it for shortest paths; it only knows "connected or not".'
    }
  ],
  qs: [
    ['BFS or DFS for the shortest path in an unweighted grid?', 'BFS: it explores by distance, so the first time it reaches the target is the shortest path.'],
    ['How do you detect a cycle in course prerequisites?', 'Topological sort with in-degrees (Kahn\'s algorithm): if not every course is taken, the remaining ones are in a cycle.'],
    ['How do you validate a binary search tree?', 'Pass down allowed lower and upper bounds; each node must lie strictly between them, and the bounds tighten as you go left or right.'],
    ['What does path compression do in union-find?', 'It points nodes closer to their leader while finding, so later finds are short. Together with union by size or rank, each operation is nearly O(1) (inverse Ackermann).'],
    ['Why might recursive DFS fail on a big grid?', 'Deep recursion can overflow the call stack; an explicit stack avoids that.']
  ],
  res: [['LeetCode 200: Number of Islands', 'https://leetcode.com/problems/number-of-islands/'], ['LeetCode 207: Course Schedule', 'https://leetcode.com/problems/course-schedule/']]
});

L('code-dp', {
  track: 'code',
  title: 'Dynamic programming without fear',
  why: 'DP shows up less in backend rounds than in big-tech loops, but one medium DP question is common. A calm, step-by-step method beats memorising answers.',
  topics: [
    {
      t: 'What DP really is',
      k: 'If you already worked out how many ways there are to climb 5 stairs, you write it on a sticky note so you never work it out again. DP is "solve small versions once, write them down, build up".',
      simple: [
        'A problem fits DP when the answer for a big input can be built from answers for smaller inputs (optimal substructure)...',
        '...and those smaller answers are needed again and again (overlapping subproblems).',
        'Step 1: write the plain recursive solution. Step 2: add a memo (cache). Step 3 (optional): turn it into a loop that fills a table from small to big.',
        'Signals: "number of ways", "minimum cost", "maximum value", "can you reach", with choices at each step.'
      ],
      say: 'I start with a recursive definition of the answer in terms of smaller inputs, add memoisation to avoid recomputing, and then, if useful, convert it to a bottom-up table and shrink the space.',
      trap: 'Jumping straight to a 2D table without being able to say what one cell means.'
    },
    {
      t: 'Climbing stairs: recursion → memo → loop',
      k: 'To reach step n, your last move was either 1 step (from n−1) or 2 steps (from n−2). So ways(n) = ways(n−1) + ways(n−2).',
      simple: [
        'Define ways(n) = number of ways to reach step n.',
        'Base cases: ways(0) = 1, ways(1) = 1.',
        'Plain recursion is O(2^n); memo makes it O(n).',
        'The loop only needs the last two values, so O(1) space.'
      ],
      code: `// 1. recursion with memo
function climbStairs(n, memo = new Map()) {
  if (n <= 1) {
    return 1;
  }
  if (memo.has(n)) {
    return memo.get(n);
  }
  const ways = climbStairs(n - 1, memo) + climbStairs(n - 2, memo);
  memo.set(n, ways);
  return ways;
}

// 2. bottom-up, keeping only what we need
function climbStairsLoop(n) {
  let twoBelow = 1;   // ways to reach step i - 2
  let oneBelow = 1;   // ways to reach step i - 1
  for (let step = 2; step <= n; step++) {
    const current = oneBelow + twoBelow;
    twoBelow = oneBelow;
    oneBelow = current;
  }
  return oneBelow;
}`,
      say: 'The recurrence is ways(n) = ways(n − 1) + ways(n − 2); memoising takes it from exponential to O(n), and since each step only needs the previous two, the loop uses O(1) space.',
      trap: 'Not stating the base cases out loud.'
    },
    {
      t: 'House robber: take it or skip it',
      k: 'Walking down a street of houses with money; you can\'t rob two neighbours. At each house you decide: rob this one (and skip the previous), or skip this one.',
      simple: [
        'best(i) = most money from houses 0..i.',
        'Choice at house i: rob it → money[i] + best(i − 2); skip it → best(i − 1).',
        'best(i) = max of the two.',
        'This "take or skip" shape appears in many problems.'
      ],
      code: `function rob(money) {
  let bestTwoBack = 0;
  let bestOneBack = 0;
  for (const amount of money) {
    const robThis = amount + bestTwoBack;
    const skipThis = bestOneBack;
    const best = Math.max(robThis, skipThis);
    bestTwoBack = bestOneBack;
    bestOneBack = best;
  }
  return bestOneBack;
}`,
      say: 'At each house the choice is rob it plus the best up to two houses back, or skip it and keep the best up to the previous house; the answer is the max, computed left to right in O(n) time and O(1) space.',
      trap: 'Greedy "take every other house" which fails on [2, 1, 1, 2].'
    },
    {
      t: 'Coin change: fewest coins',
      k: 'To make ₹11 with coins of 1, 2 and 5, try each coin as the last one and see which leaves the cheapest remainder.',
      simple: [
        'fewest[a] = fewest coins to make amount a.',
        'fewest[0] = 0. For each amount, try every coin c: fewest[a − c] + 1.',
        'Fill amounts from 1 up to the target. Unreachable amounts stay Infinity.',
        'Time O(amount × coins).'
      ],
      code: `function coinChange(coins, target) {
  const fewest = new Array(target + 1).fill(Infinity);
  fewest[0] = 0;

  for (let amount = 1; amount <= target; amount++) {
    for (const coin of coins) {
      if (coin <= amount && fewest[amount - coin] + 1 < fewest[amount]) {
        fewest[amount] = fewest[amount - coin] + 1;
      }
    }
  }
  return fewest[target] === Infinity ? -1 : fewest[target];
}`,
      say: 'fewest[a] is the minimum over coins of fewest[a − coin] + 1, filled from 0 to the target; O(amount × number of coins) time and O(amount) space.',
      trap: 'Greedy "always take the biggest coin", which fails for coins [1, 3, 4] and amount 6.'
    },
    {
      t: 'How to approach a new DP problem in the interview',
      k: 'Describe the state in words before writing any code.',
      simple: [
        'Say what one state means: "dp[i] is the best answer using the first i items".',
        'Say the choices at that state and the recurrence.',
        'Say the base cases.',
        'Say the order to fill (small to large) and the final answer\'s location.',
        'Then code, then mention the space optimisation.'
      ],
      say: 'I define the state in a sentence, list the choices to get the recurrence, fix the base cases, decide the fill order, then code it; I mention the brute-force complexity first so the improvement is clear.',
      trap: 'Silent coding. In DP the interviewer mostly wants to hear the state and the recurrence.'
    }
  ],
  qs: [
    ['How do you recognise a DP problem?', 'Choices at each step, asking for a count, minimum, maximum or yes/no, where the answer for a big input builds on answers for smaller inputs that repeat.'],
    ['Memoisation vs tabulation?', 'Memoisation is top-down recursion with a cache; tabulation is bottom-up filling a table in order. Same complexity usually; tabulation avoids deep recursion.'],
    ['Why does greedy fail for coin change?', 'Taking the biggest coin first isn\'t always optimal: with coins 1, 3, 4 and amount 6, greedy gives 4 + 1 + 1 (3 coins) but 3 + 3 is 2 coins.'],
    ['Climbing stairs recurrence?', 'ways(n) = ways(n − 1) + ways(n − 2), with ways(0) = ways(1) = 1.'],
    ['How do you reduce DP space?', 'If each state only depends on the last one or two states, keep just those variables instead of the whole table.']
  ],
  res: [['LeetCode 70: Climbing Stairs', 'https://leetcode.com/problems/climbing-stairs/'], ['LeetCode 322: Coin Change', 'https://leetcode.com/problems/coin-change/']]
});
