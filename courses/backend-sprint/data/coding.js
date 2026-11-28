/* Coding track: live problems from real rounds, simple readable JavaScript */

L('code-hashing', {
  track: 'code',
  title: 'Two Sum and all pairs with sum K',
  why: 'Two Sum with [2, 5, 8, 9, 5, 3, 2, 6, 8] and target 5, plus "find all pairs whose sum is K", were asked live.',
  topics: [
    {
      t: 'How to talk while you code',
      k: 'Explain the plan before building, like telling a friend the route before driving.',
      simple: [
        'Repeat the problem and ask: return the numbers or the indexes? Any pair or all pairs? Can the same element be used twice? What if there is no answer?',
        'Say the brute-force idea and its cost first, then improve it.',
        'Write simple code with clear names; one step per line.',
        'Walk through the example by hand, then say the time and space complexity, then edge cases.'
      ],
      say: 'Let me confirm the expected output, start with the simple solution, then optimise, and test with the given example.',
      trap: 'Coding in silence.'
    },
    {
      t: 'Two Sum: nested loops first',
      k: 'Try every possible pair of cards and check if they add up.',
      simple: [
        'For each number, try every number after it. If the two add up to the target, return them.',
        'Time: O(n²), because for n numbers we check about n × n pairs. Space: O(1).',
        'For the example, 2 + 3 = 5, so we return [2, 3].'
      ],
      code: `function twoSumBruteForce(numbers, target) {
  for (let i = 0; i < numbers.length; i++) {
    for (let j = i + 1; j < numbers.length; j++) {
      if (numbers[i] + numbers[j] === target) {
        return [numbers[i], numbers[j]];
      }
    }
  }
  return null; // no pair found
}

twoSumBruteForce([2, 5, 8, 9, 5, 3, 2, 6, 8], 5); // [2, 3]`,
      say: 'Brute force checks every pair: O(n squared) time, O(1) space. Now I will remove the inner loop with a Set.',
      trap: 'Starting j at 0 and pairing a number with itself.'
    },
    {
      t: 'Two Sum: one pass with a Set',
      k: 'Walk along the cards. For each card, ask "have I already seen the partner that makes 5?" Keep a list of cards you have seen.',
      simple: [
        'For each number, the partner we need is <code>target - number</code>.',
        'If we have already seen the partner, we found a pair.',
        'Otherwise, remember this number and move on.',
        'Time O(n): one pass, and Set lookups are O(1) on average. Space O(n) for the Set.',
        'Duplicates: works naturally, because we only look backwards at numbers already seen. If you need indexes instead of values, use a Map from number to index.'
      ],
      code: `function twoSum(numbers, target) {
  const seen = new Set();

  for (const number of numbers) {
    const partner = target - number;

    if (seen.has(partner)) {
      return [partner, number];
    }

    seen.add(number);
  }

  return null; // no pair found
}

twoSum([2, 5, 8, 9, 5, 3, 2, 6, 8], 5); // [2, 3]`,
      say: 'One pass with a Set of seen numbers: for each number, check whether target minus number was already seen. O(n) time, O(n) space. Returns null if no pair exists.',
      trap: 'Adding the number to the Set before checking, which pairs it with itself target 10 with a single 5 would wrongly return [5, 5].'
    },
    {
      t: 'All pairs whose sum is K (no duplicate pairs)',
      k: 'Same idea, but instead of stopping at the first pair, write every pair down once.',
      simple: [
        'Walk through the numbers with a Set of seen numbers.',
        'When the partner was seen, record the pair in a sorted form like "2,3" so [2,3] and [3,2] count as the same pair.',
        'Use a second Set of pair keys to avoid printing the same pair twice.',
        'Time O(n), space O(n).'
      ],
      code: `function allPairsWithSum(numbers, target) {
  const seen = new Set();
  const pairKeys = new Set();
  const pairs = [];

  for (const number of numbers) {
    const partner = target - number;

    if (seen.has(partner)) {
      const smaller = Math.min(number, partner);
      const larger = Math.max(number, partner);
      const key = smaller + ',' + larger;

      if (!pairKeys.has(key)) {
        pairKeys.add(key);
        pairs.push([smaller, larger]);
      }
    }

    seen.add(number);
  }

  return pairs;
}

allPairsWithSum([1, 5, 7, -1, 5], 6); // [[1, 5], [-1, 7]]`,
      say: 'Same seen-set idea; I normalise each pair as smaller,larger and keep a set of pair keys so each unique pair appears once. O(n) time and space.',
      deeper: [
        'If the interviewer wants every index combination (so [1,5] counted twice because there are two 5s), use a Map of number to count and add the count of partners seen so far.'
      ],
      trap: 'Not asking whether duplicate pairs should be counted.'
    }
  ],
  qs: [
    ['What is the time and space complexity of Two Sum with a Set?', 'O(n) time, O(n) space.'],
    ['How do you handle duplicates in Two Sum?', 'Check the Set before adding the current number, so a number is never paired with itself; for all pairs, normalise pairs and dedupe with a key set.'],
    ['What should happen if no pair is found?', 'Return null or an empty array, as agreed with the interviewer, and say so explicitly.']
  ],
  res: [['LeetCode: Two Sum', 'https://leetcode.com/problems/two-sum/']]
});

L('code-subarray', {
  track: 'code',
  title: 'Contiguous subarrays with sum K (prefix sums)',
  why: 'Asked in a short screening round right after "pairs with sum K". Prefix sums are the key idea.',
  topics: [
    {
      t: 'Brute force first',
      k: 'Try every starting point, keep adding numbers to the right, and count each time the total hits K.',
      simple: [
        'A <b>subarray</b> is a continuous slice, like [3, 4] in [1, 3, 4, 2].',
        'For each start index, keep a running sum while extending the end. When it equals K, count it.',
        'Time O(n²), space O(1). Works with negative numbers.'
      ],
      code: `function countSubarraysBruteForce(numbers, k) {
  let count = 0;

  for (let start = 0; start < numbers.length; start++) {
    let sum = 0;
    for (let end = start; end < numbers.length; end++) {
      sum = sum + numbers[end];
      if (sum === k) {
        count = count + 1;
      }
    }
  }

  return count;
}`,
      say: 'Brute force extends a running sum from every start: O(n squared). Next I will use prefix sums to get O(n).',
      trap: 'Using a sliding window, which fails when the array has negative numbers.'
    },
    {
      t: 'Prefix sums with a Map: O(n)',
      k: 'Write down your running total after each step. If the total now is 12 and some earlier total was 7, the steps in between added up to 5.',
      simple: [
        'A <b>prefix sum</b> is the running total from the start up to the current position.',
        'If the current running total is <code>sum</code>, and earlier the running total was <code>sum - k</code>, then the numbers between those two points add up to exactly <code>k</code>.',
        'So keep a Map: running total → how many times we have seen it.',
        'Start the Map with <code>0 → 1</code>, meaning "before we start, the total is 0". This counts subarrays that start at index 0.',
        'At each number: update the running total, add how many times <code>sum - k</code> was seen, then record the current total.'
      ],
      code: `function countSubarraysWithSum(numbers, k) {
  const totalsSeen = new Map();
  totalsSeen.set(0, 1);

  let runningTotal = 0;
  let count = 0;

  for (const number of numbers) {
    runningTotal = runningTotal + number;

    const neededEarlierTotal = runningTotal - k;
    if (totalsSeen.has(neededEarlierTotal)) {
      count = count + totalsSeen.get(neededEarlierTotal);
    }

    const timesSeen = totalsSeen.get(runningTotal) || 0;
    totalsSeen.set(runningTotal, timesSeen + 1);
  }

  return count;
}

countSubarraysWithSum([1, 2, 3], 3);    // 2 -> [1, 2] and [3]
countSubarraysWithSum([1, -1, 1], 1);   // 3`,
      say: 'I track running totals in a Map with how often each occurred, starting with 0 once. At each step, the number of subarrays ending here with sum k equals how many times runningTotal minus k was seen. O(n) time and space, and it handles negatives.',
      deeper: [
        'To return the actual subarrays instead of the count, store a list of indexes per running total, and slice from each stored index + 1 to the current index.',
        'If all numbers are positive, a sliding window with two pointers also works in O(n) time and O(1) space.'
      ],
      trap: 'Forgetting to seed the Map with 0 → 1, which misses subarrays starting at index 0.'
    }
  ],
  qs: [
    ['Find all contiguous subarrays whose sum equals K.', 'Brute force O(n²) with running sums; optimal O(n) with prefix sums and a Map of totals seen, seeded with 0 → 1.'],
    ['Why does sliding window fail with negative numbers?', 'Adding a number can make the sum smaller, so you cannot know whether to grow or shrink the window.']
  ],
  res: [['LeetCode: Subarray Sum Equals K', 'https://leetcode.com/problems/subarray-sum-equals-k/']]
});

L('code-strings', {
  track: 'code',
  title: 'String problems: first non-repeating character and friends',
  why: '"First non-repeating character in swiss" was asked live in a full-stack round.',
  topics: [
    {
      t: 'First non-repeating character',
      k: 'Count how many times each letter appears, then walk the word again and pick the first letter with a count of one.',
      simple: [
        'Pass 1: count every character with a Map.',
        'Pass 2: go through the string in order and return the first character whose count is 1.',
        'Two passes over the string: O(n) time. The Map holds at most the number of distinct characters.',
        'For "swiss": counts are s:3, w:1, i:1. Walking in order, "s" has 3, "w" has 1, so the answer is "w".'
      ],
      code: `function firstNonRepeatingCharacter(text) {
  const counts = new Map();

  for (const character of text) {
    const current = counts.get(character) || 0;
    counts.set(character, current + 1);
  }

  for (const character of text) {
    if (counts.get(character) === 1) {
      return character;
    }
  }

  return null; // every character repeats
}

firstNonRepeatingCharacter('swiss'); // 'w'`,
      say: 'Count characters with a Map, then scan the string again in order and return the first with count one. O(n) time; null if none.',
      trap: 'Scanning the Map instead of the string; it works because Map keeps insertion order, but scanning the string makes the intent obvious.'
    },
    {
      t: 'Valid anagram and character frequency',
      k: 'Two words are anagrams if they use exactly the same letters the same number of times.',
      simple: [
        'If lengths differ, they cannot be anagrams.',
        'Count letters of the first word up, then count letters of the second word down. If every count ends at zero, they match.'
      ],
      code: `function isAnagram(first, second) {
  if (first.length !== second.length) {
    return false;
  }

  const counts = new Map();

  for (const character of first) {
    counts.set(character, (counts.get(character) || 0) + 1);
  }

  for (const character of second) {
    const current = counts.get(character) || 0;
    if (current === 0) {
      return false;
    }
    counts.set(character, current - 1);
  }

  return true;
}`,
      say: 'Length check, then a frequency map counted up for one word and down for the other. O(n).',
      trap: 'Sorting both strings without saying it costs O(n log n).'
    }
  ],
  qs: [
    ['First non-repeating character of "swiss"?', '"w". Count with a Map, then scan the string in order for the first count of one.']
  ],
  res: [['LeetCode: First Unique Character in a String', 'https://leetcode.com/problems/first-unique-character-in-a-string/']]
});

L('code-patterns', {
  track: 'code',
  title: 'The DSA pattern map for daily warm-ups',
  why: 'You do not need 500 problems. You need to recognise about 12 patterns and explain them out loud.',
  topics: [
    {
      t: 'Recognise the pattern from the question',
      k: 'Like knowing which tool to pick from the toolbox by looking at the job.',
      simple: [
        '"Find a pair or count something quickly" → <b>hash map / set</b> (Two Sum, Group Anagrams).',
        '"Sorted array, pairs or palindrome" → <b>two pointers</b> (Valid Palindrome, 3Sum).',
        '"Longest or shortest continuous stretch" → <b>sliding window</b> (Longest Substring Without Repeating Characters).',
        '"Continuous subarray sum" → <b>prefix sums</b> (Subarray Sum Equals K).',
        '"Matching brackets, next greater element" → <b>stack</b> (Valid Parentheses, Daily Temperatures).',
        '"Sorted data, or find the minimum value that works" → <b>binary search</b> (Koko Eating Bananas).',
        '"Top K, merge sorted lists" → <b>heap</b> (Top K Frequent Elements).',
        '"Grid, islands, shortest steps" → <b>BFS/DFS</b> (Number of Islands, Rotting Oranges).',
        '"Dependencies, order of tasks" → <b>topological sort</b> (Course Schedule).',
        '"Overlapping ranges" → <b>sort + intervals</b> (Merge Intervals).',
        '"Count ways, best total with choices" → <b>dynamic programming</b> (Climbing Stairs, Coin Change).',
        '"All combinations or subsets" → <b>backtracking</b> (Subsets).'
      ],
      say: 'This looks like a sliding window problem because we need the longest contiguous stretch satisfying a condition.',
      trap: 'Jumping into code before naming the pattern.'
    }
  ],
  qs: [],
  res: [['NeetCode roadmap', 'https://neetcode.io/roadmap']]
});
