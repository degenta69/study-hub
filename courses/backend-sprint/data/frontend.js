/* Frontend track */

L('fe-html', {
  track: 'fe',
  title: 'HTML, SEO, CSS positioning and responsive design',
  why: 'Full-stack L1 rounds open with semantic tags, SEO, position absolute/fixed/sticky and Tailwind breakpoints.',
  topics: [
    {
      t: 'Semantic HTML and why it matters',
      k: 'Labelling boxes "kitchen", "books", "toys" instead of "box 1", "box 2". Anyone, including a blind helper, knows what is inside.',
      simple: [
        'Semantic tags describe <b>meaning</b>: <code>header</code>, <code>nav</code>, <code>main</code>, <code>article</code>, <code>section</code>, <code>aside</code>, <code>footer</code>, <code>button</code>, <code>h1</code> to <code>h6</code>.',
        'A <code>div</code> says nothing; a <code>nav</code> says "this is navigation".',
        '<b>Accessibility</b>: screen readers use these tags to let users jump to the main content or navigation. A real <code>button</code> works with the keyboard for free; a clickable <code>div</code> does not.',
        '<b>SEO</b>: search engines understand the page structure better, like which heading is the main topic.'
      ],
      say: 'Semantic tags describe meaning, which helps screen readers navigate and keyboard users interact, and helps search engines understand structure. I use button for actions, a for navigation, and one h1 per page.',
      trap: 'Clickable divs everywhere.'
    },
    {
      t: 'Improving SEO',
      k: 'Making your shop easy to find: a clear sign, a good description in the directory, and a fast, tidy shopfront.',
      simple: [
        'Content in the HTML the crawler receives: server-side rendering or static generation for public pages (more in the next lesson).',
        'Unique <code>title</code> and <code>meta description</code> per page, one <code>h1</code>, meaningful headings, <code>alt</code> text on images.',
        'Clean URLs, a <code>sitemap.xml</code>, <code>robots.txt</code>, canonical links to avoid duplicates.',
        'Speed matters: Core Web Vitals (LCP for loading, INP for responsiveness, CLS for layout jumps). Optimise images, lazy-load, ship less JavaScript.',
        'Structured data (JSON-LD) for rich results like products or ratings; Open Graph tags for social previews.'
      ],
      say: 'Server-rendered or static HTML for public pages, unique titles and descriptions, semantic headings and alt text, sitemap and canonical URLs, good Core Web Vitals, and structured data.',
      trap: 'A purely client-rendered marketing site.'
    },
    {
      t: 'position: absolute, fixed and sticky',
      k: 'Absolute: a sticker placed on a page of a book, it moves when you move the book. Fixed: a sticker on your glasses, it stays in the same spot on the screen. Sticky: a bookmark that scrolls with the page until it hits the top edge, then stays there.',
      simple: [
        '<code>relative</code>: stays in normal flow; offsets nudge it; it becomes the reference point for absolute children.',
        '<code>absolute</code>: taken out of the flow and placed relative to the nearest positioned ancestor (one that is not <code>static</code>). Scrolls with that ancestor.',
        '<code>fixed</code>: placed relative to the viewport (screen). Stays put while scrolling. Used for floating buttons and some headers.',
        '<code>sticky</code>: behaves normally until you scroll past a threshold (like <code>top: 0</code>), then sticks within its parent container. Used for table headers and section titles.'
      ],
      say: 'Absolute positions against the nearest positioned ancestor, fixed against the viewport, and sticky stays in flow until a scroll threshold, then sticks within its parent.',
      trap: 'Sticky not working because a parent has overflow hidden or the element has no top value.'
    },
    {
      t: 'Responsive design and Tailwind breakpoints',
      k: 'Clothes that fit a child and an adult: start with the smallest size and add bigger versions.',
      simple: [
        'Responsive design means one page adapts to phone, tablet and desktop using flexible layouts (flexbox, grid) and media queries.',
        'Tailwind is <b>mobile-first</b>: unprefixed classes apply to all sizes; a prefix like <code>md:</code> applies from that width <b>upwards</b>.',
        'Default breakpoints: <code>sm</code> 640px, <code>md</code> 768px, <code>lg</code> 1024px, <code>xl</code> 1280px, <code>2xl</code> 1536px. Tailwind defines them in rem (40rem, 48rem and so on).',
        'Example: <code>class="flex flex-col md:flex-row"</code> stacks on phones and goes side by side from 768px.'
      ],
      code: `<div class="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
  <!-- 1 column on phones, 2 on tablets, 4 on laptops -->
</div>`,
      say: 'Tailwind is mobile-first: base classes for phones, then sm, md, lg, xl and 2xl prefixes apply from 640, 768, 1024, 1280 and 1536 pixels upward.',
      trap: 'Thinking md: means "only on medium screens".'
    }
  ],
  qs: [
    ['What are semantic HTML tags and why use them?', 'Tags that describe meaning (header, nav, main, article, footer, button). They help screen readers, keyboard users and search engines understand the page.'],
    ['How do you improve SEO?', 'SSR/SSG for public pages, unique titles and descriptions, proper headings and alt text, sitemap and canonical URLs, fast Core Web Vitals, structured data.'],
    ['absolute vs fixed vs sticky?', 'Absolute: relative to nearest positioned ancestor. Fixed: relative to the viewport, stays on scroll. Sticky: normal until a scroll threshold, then sticks within its parent.'],
    ['What are the Tailwind breakpoints?', 'sm 640px, md 768px, lg 1024px, xl 1280px, 2xl 1536px, applied mobile-first from that width upward.']
  ],
  res: [['Tailwind docs: Responsive design', 'https://tailwindcss.com/docs/responsive-design'], ['MDN: position', 'https://developer.mozilla.org/en-US/docs/Web/CSS/position']]
});

L('fe-rendering', {
  track: 'fe',
  title: 'Rendering: CSR, SSR, SSG, ISR and hydration',
  why: 'Asked in two rounds: the four strategies, which is best for SEO, when to use each, can you mix them, and what hydration is.',
  topics: [
    {
      t: 'The four strategies',
      k: 'CSR: you get a box of LEGO and build the toy at home. SSR: the shop builds the toy fresh when you order. SSG: toys built in advance and kept on the shelf. ISR: shelf toys that the shop rebuilds every so often.',
      simple: [
        '<b>CSR (client-side rendering)</b>: the server sends a nearly empty HTML page and a JavaScript bundle; the browser builds the page. Fast navigation after load, but slower first view and weaker SEO.',
        '<b>SSR (server-side rendering)</b>: the server builds full HTML for every request with fresh data. Good SEO and personalised pages, but more server work per request.',
        '<b>SSG (static site generation)</b>: pages are built once at build time and served from a CDN. Fastest and cheapest, but data is only as fresh as the last build.',
        '<b>ISR (incremental static regeneration)</b>: static pages that are rebuilt in the background after a time or when you trigger it. Speed of static with reasonably fresh data.'
      ],
      say: 'CSR builds in the browser, SSR builds per request on the server, SSG builds at deploy time, ISR is static pages regenerated on a schedule or on demand.',
      trap: 'Saying SSR is always better.'
    },
    {
      t: 'Which one when, and which is best for SEO',
      k: 'Pick the toy-making method by how often the toy changes and who it is for.',
      simple: [
        'Marketing pages, blogs, docs: <b>SSG</b> (or ISR if content updates).',
        'Product listing pages that change hourly: <b>ISR</b>.',
        'Search results, personalised feeds, anything per user and fresh: <b>SSR</b>.',
        'Dashboards behind login (SEO does not matter): <b>CSR</b> is fine.',
        'Best for SEO: SSG, ISR and SSR, because crawlers get full HTML. CSR depends on the crawler running JavaScript.',
        'Yes, you can mix them in one Next.js app, per page or even per component.'
      ],
      say: 'Static or ISR for public content, SSR for fresh or personalised public pages, CSR for logged-in dashboards. Any server-generated HTML is best for SEO, and Next.js lets me mix strategies per route.',
      trap: 'Using SSR for a private admin dashboard for "SEO".'
    },
    {
      t: 'Hydration',
      k: 'The server sends a printed photo of the toy. Hydration is the moment the batteries go in and the buttons start working.',
      simple: [
        'With SSR or SSG, the browser first shows HTML from the server: you can see it, but buttons do not work yet.',
        'Then React\'s JavaScript loads, runs your components in the browser, and attaches event handlers to the existing HTML. That is <b>hydration</b>.',
        'If the server HTML and the browser render differ (for example using <code>Date.now()</code> or <code>window</code> during render), you get a <b>hydration mismatch</b> warning.',
        'Big bundles mean a delay before the page becomes interactive.'
      ],
      say: 'Hydration is React attaching event handlers and state to server-rendered HTML in the browser. Mismatches happen when server and client render different output, such as random values or browser-only APIs during render.',
      trap: 'Thinking hydration re-downloads the HTML.'
    },
    {
      t: 'What changed in recent Next.js',
      k: 'The toy shop changed its rule book: now nothing is kept on the shelf unless you say "keep this".',
      simple: [
        'The App Router uses <b>React Server Components</b>: components that run only on the server and send no JavaScript for themselves to the browser. Interactive parts are marked <code>"use client"</code>.',
        'In Next.js 13 and 14, fetch results in the App Router were cached by default. Next.js 15 switched the default to not cached, and you opt in with <code>cache: \'force-cache\'</code> or <code>revalidate</code>.',
        'Next.js 16 introduced <b>Cache Components</b>: when enabled, pages are dynamic by default and you opt into caching with the <code>"use cache"</code> directive, plus <code>cacheLife</code> and <code>cacheTag</code> to control freshness and invalidation.',
        'In an interview, explain the concepts (CSR, SSR, SSG, ISR) first, then mention that newer Next.js expresses ISR-style behaviour through explicit caching.'
      ],
      say: 'Concepts first: CSR, SSR, SSG, ISR. In the App Router, server components render on the server, client components hydrate, and in Next.js 16 caching is opt-in with use cache and cacheLife, which is how ISR-style freshness is expressed now.',
      trap: 'Only knowing getServerSideProps and getStaticProps.'
    }
  ],
  qs: [
    ['What are CSR, SSR, SSG and ISR?', 'CSR renders in the browser; SSR renders HTML per request on the server; SSG renders at build time; ISR serves static pages and regenerates them after a time or on demand.'],
    ['Which rendering strategy is best for SEO?', 'Anything that sends full HTML: SSG, ISR or SSR. Pure CSR relies on crawlers executing JavaScript.'],
    ['When should you use each?', 'SSG for static content, ISR for content that changes periodically, SSR for fresh or personalised public pages, CSR for logged-in dashboards.'],
    ['Can you use multiple strategies in one Next.js app?', 'Yes, per route and even per component.'],
    ['What is hydration?', 'React making server-rendered HTML interactive in the browser by attaching event handlers and state.']
  ],
  res: [['Next.js docs: Caching and revalidating', 'https://nextjs.org/docs/app/building-your-application/data-fetching/caching-and-revalidating'], ['React docs: hydrateRoot', 'https://react.dev/reference/react-dom/client/hydrateRoot']]
});

L('fe-react-core', {
  track: 'fe',
  title: 'React internals: reconciliation, Fiber and update priority',
  why: 'Asked: reconciliation, Fiber, how Fiber prioritises updates, which hooks control priority, useTransition vs useDeferredValue.',
  topics: [
    {
      t: 'Reconciliation and keys',
      k: 'Spot the difference between two pictures, and only repaint the parts that changed.',
      simple: [
        'When state changes, React calls your component again and gets a new description of the UI (the virtual DOM tree).',
        'It compares the new tree with the previous one. This comparison is <b>reconciliation</b>.',
        'Rules that keep it fast: if an element\'s type changes (div to span), React throws the old subtree away and builds new. If the type is the same, it updates only changed props.',
        'In lists, <b>keys</b> tell React which item is which. With stable keys (ids), React moves items instead of rebuilding them. Using the array index as a key breaks when items are inserted or reordered (inputs keep the wrong values).',
        'Then React applies the minimal set of changes to the real DOM.'
      ],
      say: 'Reconciliation is React diffing the new element tree against the old one and applying minimal DOM updates. Different types replace subtrees; same types update props; stable keys let it match list items correctly.',
      trap: 'Using index as key on a list that can be reordered.'
    },
    {
      t: 'Fiber',
      k: 'Instead of painting the whole wall without stopping, the painter works one small patch at a time and can pause to answer the door.',
      simple: [
        'Before Fiber, React rendered a whole update in one go. A big update could freeze typing and animations.',
        '<b>Fiber</b> (React 16+) is the internal rewrite: each component becomes a unit of work (a "fiber"), and React can split rendering into small chunks.',
        'Between chunks, React can <b>pause</b>, handle something more urgent (like a key press), then come back, or throw away work that is no longer needed.',
        'Rendering happens in two phases: <b>render</b> (calculate what changed, can be paused) and <b>commit</b> (apply changes to the DOM, done in one go).',
        'This makes <b>concurrent rendering</b> possible in React 18 and later.'
      ],
      say: 'Fiber is React\'s reconciliation engine that splits rendering into interruptible units of work, so React can pause, prioritise urgent updates and resume. The commit phase stays synchronous.',
      trap: 'Saying Fiber makes React multi-threaded.'
    },
    {
      t: 'Priorities: useTransition vs useDeferredValue',
      k: 'Typing in a search box is urgent, like answering the door. Re-drawing a list of 10,000 results can wait a moment, like finishing the painting.',
      simple: [
        'React treats updates from typing and clicking as <b>urgent</b>. You can mark other updates as <b>non-urgent</b> (a transition), and React will let urgent ones interrupt them.',
        '<code>useTransition</code>: you control the <b>state update</b>. Wrap the slow update in <code>startTransition</code>. You also get <code>isPending</code> to show a spinner.',
        '<code>useDeferredValue</code>: you only have a <b>value</b> (maybe from props). It gives you a lagging copy that updates when React is not busy. Use it to render the slow part from the deferred value.',
        'Simple rule: own the setState? Use useTransition. Only receive the value? Use useDeferredValue.'
      ],
      code: `// useTransition: I control the update
const [isPending, startTransition] = useTransition();
function onChange(event) {
  setQuery(event.target.value);          // urgent: input stays responsive
  startTransition(() => {
    setFilter(event.target.value);       // non-urgent: big list can wait
  });
}

// useDeferredValue: I only receive the value
function Results({ query }) {
  const deferredQuery = useDeferredValue(query);
  return <SlowList query={deferredQuery} />;
}`,
      say: 'useTransition marks a state update as non-urgent and gives isPending; useDeferredValue gives a lagging version of a value I do not control. Both keep typing responsive while heavy rendering waits.',
      trap: 'Using them to make network requests faster. They only change rendering priority.'
    }
  ],
  qs: [
    ['What is reconciliation?', 'React comparing the new element tree with the previous one to work out the minimal DOM changes, using element types and keys.'],
    ['What is React Fiber?', 'React\'s internal engine (since React 16) that breaks rendering into small interruptible units, enabling prioritisation and concurrent rendering.'],
    ['How does Fiber manage update priority?', 'Updates get priority lanes; urgent ones (input) can interrupt non-urgent render work (transitions), which resumes or restarts later. Commit is always synchronous.'],
    ['Which hooks control update priority?', 'useTransition (and startTransition) to mark updates non-urgent, and useDeferredValue to defer a value.'],
    ['useTransition vs useDeferredValue?', 'useTransition wraps a state update you own; useDeferredValue defers a value you receive. Both let urgent updates go first.']
  ],
  res: [['React docs: useTransition', 'https://react.dev/reference/react/useTransition'], ['React docs: useDeferredValue', 'https://react.dev/reference/react/useDeferredValue']]
});

L('fe-hooks', {
  track: 'fe',
  title: 'Hooks: useEffect, dependencies, cleanup, useMemo and useCallback',
  why: 'Asked in the MERN round: the three dependency-array behaviours, how React compares deps, cleanup, avoiding extra API calls, useEffect vs useMemo vs useCallback.',
  topics: [
    {
      t: 'What hooks are, and the rules',
      k: 'Hooks are special tools that let a plain function component remember things and do things after it draws.',
      simple: [
        'Hooks are functions starting with <code>use</code> that give function components features: state (<code>useState</code>), side effects (<code>useEffect</code>), refs (<code>useRef</code>), context (<code>useContext</code>), memoisation (<code>useMemo</code>, <code>useCallback</code>).',
        'Two rules: call hooks only at the top level of a component or custom hook (not inside if or loops), and only from React functions.',
        'Why: React remembers hooks by their <b>call order</b>. If the order changes between renders, state gets mixed up.'
      ],
      say: 'Hooks give function components state and lifecycle features. They must be called unconditionally at the top level because React tracks them by call order.',
      trap: 'Calling a hook inside an if.'
    },
    {
      t: 'useEffect: the three dependency behaviours',
      k: 'An after-school task. No list: do it after every lesson. Empty list: do it once on the first day. A list: do it again only when something on the list changes.',
      simple: [
        '<code>useEffect(fn)</code> with <b>no array</b>: runs after <b>every</b> render.',
        '<code>useEffect(fn, [])</code> with an <b>empty array</b>: runs once after the first render (mount). In development with Strict Mode, React runs it, cleans up, and runs it again on purpose, to catch missing cleanup.',
        '<code>useEffect(fn, [userId])</code>: runs after the first render and again whenever <code>userId</code> changes.',
        'React compares each dependency with its previous value using <code>Object.is</code>, which is like <code>===</code>. Objects and arrays created during render are new every time, so they count as "changed" every render.'
      ],
      code: `useEffect(() => {
  let ignore = false;

  async function loadUser() {
    const response = await fetch('/api/users/' + userId);
    const user = await response.json();
    if (!ignore) {
      setUser(user);
    }
  }

  loadUser();

  return () => {
    ignore = true; // cleanup: ignore a stale response
  };
}, [userId]);`,
      say: 'No array: every render. Empty array: once after mount. With deps: after mount and whenever a dependency changes by Object.is comparison. Objects created during render change every time, which causes extra runs.',
      trap: 'Putting an object literal in the deps and getting an infinite loop of fetches.'
    },
    {
      t: 'Cleanup, and avoiding extra API calls',
      k: 'If you turn on the tap, turn it off before you leave the room.',
      simple: [
        'The function you return from an effect is the <b>cleanup</b>. React runs it before the effect runs again and when the component unmounts.',
        'Use it to remove event listeners, clear timers, close sockets, and cancel or ignore old requests (with an <code>ignore</code> flag or <code>AbortController</code>). This prevents race conditions where an old, slow response overwrites a new one.',
        'To avoid extra API calls: keep the dependency list short and stable. Do not put objects or functions created during render in it (or wrap them in useMemo/useCallback). Wait until the user stops typing before searching (debounce). Or use a data library like TanStack Query, which caches results and merges duplicate requests.'
      ],
      say: 'Cleanup runs before the next effect and on unmount; I use it to remove listeners and cancel or ignore stale fetches. To avoid extra calls I keep deps primitive and stable, debounce input, and use TanStack Query for caching and dedupe.',
      trap: 'Fetching in an effect with no cleanup, so fast typing shows results for an old query.'
    },
    {
      t: 'useEffect vs useMemo vs useCallback (and the React Compiler)',
      k: 'useEffect: "after drawing, go do a chore". useMemo: "remember the answer to this hard sum". useCallback: "remember this exact phone number so you do not write a new one each time".',
      simple: [
        '<code>useEffect</code> runs <b>side effects after render</b>: fetching, subscriptions, touching the DOM. It does not return a value for rendering.',
        '<code>useMemo(() =&gt; compute(a), [a])</code> remembers a <b>calculated value</b> between renders until deps change. Use for expensive calculations or to keep an object stable.',
        '<code>useCallback(fn, [deps])</code> remembers a <b>function</b> so it is the same function between renders. Useful when passing callbacks to memoised children or using them as effect deps.',
        'The <b>React Compiler</b> (stable since late 2025) can add this memoisation automatically at build time, so in new projects manual useMemo/useCallback is needed far less. Still know what they do.'
      ],
      say: 'useEffect is for side effects after render; useMemo caches a computed value; useCallback caches a function identity. With the React Compiler enabled, most of this memoisation is automatic, and I add it manually only where profiling shows a need.',
      trap: 'Wrapping everything in useMemo "for performance".'
    }
  ],
  qs: [
    ['What is the importance of useEffect?', 'It runs side effects after render, like fetching data, subscribing or updating the DOM, and lets you clean them up.'],
    ['What happens with no dependency array, an empty array, and [userId]?', 'No array: after every render. Empty: once after mount (twice in dev Strict Mode). [userId]: after mount and whenever userId changes.'],
    ['How does React compare dependency values?', 'With Object.is, similar to ===. New objects or functions created during render are always "different".'],
    ['What is the cleanup function for?', 'It runs before the effect re-runs and on unmount, to remove listeners, clear timers, close connections and cancel or ignore stale requests.'],
    ['How do you prevent unnecessary API calls with hooks?', 'Stable, minimal dependencies; avoid objects/functions in deps or memoise them; debounce input; use a caching library like TanStack Query.'],
    ['useEffect vs useMemo vs useCallback?', 'useEffect performs side effects after render; useMemo caches a computed value; useCallback caches a function reference.']
  ],
  res: [['React docs: useEffect', 'https://react.dev/reference/react/useEffect'], ['React docs: React Compiler', 'https://react.dev/learn/react-compiler/introduction']]
});

L('fe-state', {
  track: 'fe',
  title: 'State: Context vs Zustand and stopping extra re-renders',
  why: 'Asked: Context vs Zustand, when to prefer each, why Context causes re-renders, can React.memo stop them, how to optimise.',
  topics: [
    {
      t: 'Why components re-render',
      k: 'When a parent changes its clothes, all the children change too, even if their own clothes were fine.',
      simple: [
        'A component re-renders when its own state changes, when its parent re-renders, or when a context it uses changes.',
        'Re-rendering is usually cheap. It becomes a problem when big trees or slow components re-render often.',
        '<code>React.memo(Component)</code> skips re-rendering a component if its props are the same (shallow comparison). New objects or functions as props defeat it unless they are memoised.'
      ],
      say: 'Components re-render on own state change, parent re-render, or context change. React.memo skips renders when props are shallowly equal, which needs stable object and function props.',
      trap: 'Thinking re-render means the DOM is rewritten every time.'
    },
    {
      t: 'Context API and its re-render problem',
      k: 'A school loudspeaker. When it announces anything, every classroom connected to it stops to listen, even if the message is only for one class.',
      simple: [
        'Context passes a value down the tree without prop drilling.',
        'When the context value changes, <b>every</b> component that calls <code>useContext</code> for it re-renders, even if it only uses a part that did not change.',
        'If the provider passes a new object every render (<code>value={{ user, setUser }}</code>), all consumers re-render whenever the provider re-renders.',
        '<b>React.memo does not stop this.</b> memo only checks props; a context change re-renders the consumer regardless.',
        'Fixes: split into smaller contexts (user, theme, cart separately), memoise the value with <code>useMemo</code>, keep frequently changing state out of context, or use a store with selectors.'
      ],
      say: 'Every consumer re-renders when the context value changes, and React.memo cannot block it because it only compares props. I split contexts, memoise the value, and use a selector-based store for fast-changing state.',
      trap: 'One giant AppContext holding everything.'
    },
    {
      t: 'Zustand vs Context: when to use which',
      k: 'Context is the loudspeaker for everyone. Zustand is a notice board where each class only reads the line it cares about.',
      simple: [
        '<b>Context</b> is built in and ideal for values that rarely change: theme, current user, language, feature flags. No extra library.',
        '<b>Zustand</b> is a small external store. Components subscribe with a <b>selector</b> (<code>useStore(state =&gt; state.cartCount)</code>) and only re-render when that selected slice changes.',
        'Prefer Zustand (or Redux Toolkit) for frequently changing, shared app state: cart, filters, editor state.',
        'Server data (lists from APIs) belongs in TanStack Query, not in either.'
      ],
      code: `import { create } from 'zustand';

const useCartStore = create((set) => ({
  items: [],
  addItem: (item) => set((state) => ({ items: [...state.items, item] }))
}));

function CartBadge() {
  const count = useCartStore((state) => state.items.length);
  return <span>{count}</span>; // re-renders only when count changes
}`,
      say: 'Context for rarely changing global values; Zustand for frequently changing shared state because selectors limit re-renders; TanStack Query for server data.',
      trap: 'Storing API responses in Context and re-fetching manually.'
    },
    {
      t: 'Optimising re-renders, in order',
      k: 'First find which room is noisy, then fix that room. Do not soundproof the whole house.',
      simple: [
        'Measure first with React DevTools Profiler ("highlight updates").',
        'Move state down to where it is used (colocation), so fewer components depend on it.',
        'Pass children as props to avoid re-rendering static parts.',
        'Split contexts; use selector stores.',
        'Memoise only hot spots with React.memo, useMemo, useCallback, or let the React Compiler do it.',
        'Virtualise long lists (TanStack Virtual) so only visible rows render.'
      ],
      say: 'Profile first, colocate state, split contexts or use selector stores, memoise hot spots or rely on the React Compiler, and virtualise long lists.',
      trap: 'Adding memo everywhere without measuring.'
    }
  ],
  qs: [
    ['Context API vs Zustand?', 'Context is built-in and best for rarely changing values; every consumer re-renders on change. Zustand is a tiny store with selectors so components re-render only when their slice changes.'],
    ['When would you prefer Context over Zustand?', 'For low-frequency global values like theme, auth user or locale, where an extra library adds nothing.'],
    ['How does Context cause unnecessary re-renders?', 'All consumers re-render whenever the value changes, and a provider that creates a new object each render changes it every time.'],
    ['Can React.memo prevent re-renders caused by Context updates?', 'No. memo compares props only; a component reading a changed context still re-renders.'],
    ['How do you optimise unnecessary re-renders?', 'Profile, colocate state, split contexts, use selector stores, memoise hot spots (or the React Compiler), and virtualise long lists.']
  ],
  res: [['React docs: useContext', 'https://react.dev/reference/react/useContext'], ['Zustand docs', 'https://zustand.docs.pmnd.rs/']]
});
