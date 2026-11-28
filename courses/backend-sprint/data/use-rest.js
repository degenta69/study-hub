/* "In your projects" for frontend, coding, career lessons and the bsearch/bfs labs. */

U('fe-html', [
  { // Semantic HTML
    items: [
      { p: 'buyer', k: 'used', h: 'Bottom tab bar is a real nav with real buttons',
        x: 'The KanzPay Buyer app tab bar is a <code>&lt;nav aria-label=...&gt;</code>, not a pile of divs. The big Scan and Pay key in the middle is a real <code>&lt;button type="button"&gt;</code> with a translated <code>aria-label</code>, and its icon has <code>alt=""</code> and <code>aria-hidden</code> so a screen reader says the label once, not "image". A real button works with the keyboard and with TalkBack for free.',
        f: ['kanzPay_Buyer/components/features/navigation/buyer-bottom-nav.tsx'],
        code: '<nav aria-label={t(\'bottomNav.aria\')} className="fixed inset-x-0 bottom-0 ...">\n  <button type="button" onClick={onScanPay}\n          aria-label={t(\'paymentQrScan.fabAria\')}>\n    <img src={imageUrl(\'navQr\')} alt="" aria-hidden />\n  </button>\n</nav>' },
      { p: 'buyer', k: 'fix', h: 'Arabic users: lang and dir are fixed late',
        x: 'The root layout always renders <code>&lt;html lang="en"&gt;</code>. For Arabic users the <code>LocaleProvider</code> switches <code>document.documentElement.lang</code> and <code>dir="rtl"</code> only after mount, in a <code>useEffect</code>. Screen readers and the first paint see English and left-to-right for a moment. On the web build the server could set <code>lang</code> and <code>dir</code> from a cookie; in the Capacitor app, a tiny inline script before React could set them.',
        f: ['kanzPay_Buyer/app/layout.tsx', 'kanzPay_Buyer/components/providers/locale-provider.tsx'] },
      { p: 'buyer', k: 'fix', h: 'Pinch-zoom is turned off for everyone',
        x: 'The viewport sets <code>maximumScale: 1</code> and <code>userScalable: false</code> so the app feels native. That blocks people with low vision from zooming, which accessibility audits (WCAG 1.4.4) flag. Better: allow zoom and stop the iOS input-zoom jump by giving inputs a 16px font size.',
        f: ['kanzPay_Buyer/app/layout.tsx'] },
      { p: 'tripfolio', k: 'could', h: 'Accessible touchables are already a written rule',
        x: 'The TripFolio app is not built yet. Its UI rule already says every touchable needs <code>accessibilityLabel</code> and a role, targets of at least 44 dp, and WCAG AA contrast in light and dark. On the web build (react-native-web) those props turn into real ARIA attributes, so the trip and expense screens get semantic output from day one.',
        f: ['tripfolio/.claude/rules/ui-design-system.md', 'tripfolio/docs/adr/0002-expo-single-codebase.md'] }
    ],
    say: 'In the KanzPay Buyer app the tab bar is a nav with an aria-label and the scan key is a real button, so keyboard and screen readers work without extra code. Two things I would fix: lang and dir are set only after mount for Arabic users, and pinch-zoom is disabled, which hurts accessibility.'
  },
  { // SEO
    items: [
      { p: 'buyer', k: 'fix', h: 'One title for every page',
        x: 'The buyer app has a single <code>metadata</code> export in the root layout: title "KanzPay Buyer" for every route. No page has its own <code>generateMetadata</code>, and there is no <code>robots</code> or <code>sitemap</code> file. For a logged-in wallet that is fine. For public pages such as the invite landing (<code>/invite</code>) or legal pages, a unique title, description and Open Graph image would make shared links look right on WhatsApp and in search.',
        f: ['kanzPay_Buyer/app/layout.tsx', 'kanzPay_Buyer/app/invite/page.tsx'] },
      { p: 'buyer', k: 'used', h: 'Well-known files served with the right headers',
        x: 'The one "crawler" that really matters here is the phone OS. <code>next.config.ts</code> serves <code>/.well-known/assetlinks.json</code> and the Apple association file with <code>Content-Type: application/json</code>, <code>nosniff</code> and a short cache, so Android App Links and iOS Universal Links open the app instead of the browser. Same idea as SEO: give the robot exactly what it expects at a known URL.',
        f: ['kanzPay_Buyer/next.config.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Public trip pages are the SEO surface',
        x: 'ADR-0002 picks Expo Router static rendering for public trip pages "for basic SEO" and says web SEO for discovery is weaker, so revisit a small Next.js SEO site at the social discovery release. When public trips land: one title per trip, description from the story, cover image as <code>og:image</code>, canonical URL, and a sitemap of published trips only (never private ones).',
        f: ['tripfolio/docs/adr/0002-expo-single-codebase.md'] }
    ],
    say: 'The KanzPay Buyer app is mostly behind login, so SEO matters little there, but I would still give public pages like the invite landing their own title and Open Graph tags. In TripFolio, public trip pages are the SEO surface, and the ADR already records the trade-off of Expo static rendering versus a separate Next.js site.'
  },
  { // position
    items: [
      { p: 'buyer', k: 'used', h: 'Fixed tab bar, absolute scan button',
        x: 'The tab bar is <code>fixed inset-x-0 bottom-0</code>: stuck to the screen bottom while content scrolls. It adds <code>env(safe-area-inset-bottom)</code> padding so it clears the iPhone home bar. Inside, the scan slot is <code>relative</code>, and the round QR button is <code>absolute left-1/2 -translate-x-1/2</code> with a negative <code>top</code>, so half of it floats above the bar. Classic pattern: relative parent, absolute child.',
        f: ['kanzPay_Buyer/components/features/navigation/buyer-bottom-nav.tsx'] },
      { p: 'buyer', k: 'used', h: 'Sticky header on the loyalty partner screen',
        x: 'The wealth loyalty partner detail screen uses <code>sticky top-0 z-20</code> on its header. It scrolls normally, then sticks at the top while the list scrolls under it. The search icon in the history panel is another <code>absolute</code> child inside a <code>relative</code> label.',
        f: ['kanzPay_Buyer/components/features/wealth/wealth-loyalty-partner-detail-screen.tsx', 'kanzPay_Buyer/components/features/payments/transaction-history-panel.tsx'] },
      { p: 'buyer', k: 'used', h: 'Layout effect stops a one-frame jump',
        x: '<code>BuyerBottomNavShell</code> sets a <code>data-buyer-bottom-nav</code> attribute on the html element in <code>useLayoutEffect</code>, so CSS can reserve bottom space before the browser paints. With a normal effect the content would jump for one frame when the fixed bar appears. Fixed elements are out of the flow, so you must reserve their space yourself.',
        f: ['kanzPay_Buyer/components/providers/buyer-bottom-nav-shell.tsx'] }
    ],
    say: 'In the KanzPay Buyer app the tab bar is position fixed with safe-area padding, the scan button is absolute inside a relative slot so it floats half above the bar, and because fixed elements leave the flow, we reserve their space with an attribute set in useLayoutEffect to avoid a layout jump.'
  },
  { // Responsive / Tailwind
    items: [
      { p: 'buyer', k: 'used', h: 'Mobile-first, capped at a phone width',
        x: 'The buyer app is built for phones first: base Tailwind classes target small screens, and screens are capped with <code>max-w-md mx-auto</code> (448px), so on a desktop browser it looks like a centred phone. Breakpoint prefixes (<code>sm:</code>, <code>md:</code>) are used only about 20 times. That is a valid product choice for a wallet app.',
        f: ['kanzPay_Buyer/components/features/navigation/buyer-bottom-nav.tsx', 'kanzPay_Buyer/next.config.ts'] },
      { p: 'buyer', k: 'used', h: 'RTL-safe spacing with logical classes',
        x: 'The history search icon uses <code>start-3.5</code> rather than <code>left-3.5</code>. Logical properties flip automatically when <code>dir="rtl"</code> for Arabic, so one layout works both ways. Responsive design is not only screen width; it is also direction and text size.',
        f: ['kanzPay_Buyer/components/features/payments/transaction-history-panel.tsx'] },
      { p: 'food', k: 'used', h: 'Admin dashboard uses Tailwind + shadcn grid',
        x: 'The Food / KanzPay admin is a desktop-first React app with Tailwind and shadcn components (sidebar, data tables). Here breakpoints matter the other way round: the sidebar collapses on small screens through the shadcn <code>SidebarProvider</code>.',
        f: ['Food_app_admin/tailwind.config.ts', 'Food_app_admin/client/src/App.tsx'] },
      { p: 'tripfolio', k: 'could', h: 'Three widths to test, written as a rule',
        x: 'TripFolio\'s UI rule says to check every web screen at 360px, 768px and 1280px and prefer responsive tokens over <code>Platform.select</code>. When the trip dashboard is built, the expense list could be one column at 360px and list + detail side by side from 768px.',
        f: ['tripfolio/.claude/rules/ui-design-system.md'] }
    ],
    say: 'KanzPay Buyer is mobile-first: base Tailwind classes for phones, a max-w-md frame on desktop, and logical classes like start-* so Arabic RTL works with the same layout. In TripFolio I wrote the rule to test every screen at 360, 768 and 1280 pixels.'
  }
]);

U('fe-rendering', [
  { // four strategies
    items: [
      { p: 'buyer', k: 'used', h: 'One codebase, two rendering modes',
        x: 'kanzPay_Buyer builds two ways from one Next.js 16 codebase. The web deploy runs a normal Next server (SSR available). The Capacitor app sets <code>CAPACITOR_BUILD=1</code>, which turns on <code>output: "export"</code>: static HTML files in <code>out/</code> that the phone WebView loads. Since <code>AppProviders</code> is a client component wrapping everything, the real screens render in the browser: effectively CSR inside static shells.',
        flow: ['next build', 'CAPACITOR_BUILD=1?', 'static out/ (app)', 'Next server (web)'],
        f: ['kanzPay_Buyer/next.config.ts', 'kanzPay_Buyer/components/providers/app-providers.tsx'],
        code: '...(isCapacitorBuild ? { output: \'export\' } : {}),\npageExtensions: isCapacitorBuild\n  ? [\'tsx\', \'ts\', \'jsx\', \'js\']\n  : [\'web.ts\', \'tsx\', \'ts\', \'jsx\', \'js\'],' },
      { p: 'buyer', k: 'used', h: 'Dynamic routes with a placeholder static param',
        x: 'Static export cannot know every payment request id at build time. So <code>/payment-request/pay/[requestId]</code> and <code>/p/[code]</code> export <code>generateStaticParams</code> returning one <code>placeholder</code>, and the real id is read from the URL in the browser. That is SSG for the shell and CSR for the data.',
        f: ['kanzPay_Buyer/app/payment-request/pay/[requestId]/page.tsx', 'kanzPay_Buyer/app/p/[code]/page.tsx'] },
      { p: 'food', k: 'used', h: 'Admin is a plain CSR single-page app',
        x: 'Food_app_admin is React 18 + Vite + wouter: the server sends an empty shell and a JS bundle, the browser builds every page. Fine for an internal dashboard behind login.',
        f: ['Food_app_admin/vite.config.ts', 'Food_app_admin/client/src/App.tsx'] },
      { p: 'tripfolio', k: 'could', h: 'Expo Router static output for public pages',
        x: 'ADR-0002: Android + web from one Expo codebase; public trip pages use Expo Router static rendering, everything behind login is client-rendered. Not built yet.',
        f: ['tripfolio/docs/adr/0002-expo-single-codebase.md'] }
    ],
    say: 'In KanzPay Buyer one Next.js codebase ships twice: a server deploy for the web and a static export for the Capacitor app, where dynamic routes use a placeholder static param and read the real id in the browser. So the app is effectively CSR inside static shells, while the admin is a plain Vite CSR SPA.'
  },
  { // which when / SEO
    items: [
      { p: 'buyer', k: 'used', h: 'CSR is right for the wallet screens',
        x: 'Balance, history, KYC and checkout are private, personal and change every minute. SEO does not matter and the data needs the user token, so client rendering with TanStack Query is the right choice. Static export also lets the app open offline-ish and fast from local files inside the APK.',
        f: ['kanzPay_Buyer/lib/api/query-client.ts', 'kanzPay_Buyer/next.config.ts'] },
      { p: 'buyer', k: 'could', h: 'SSR or SSG for the shareable pages',
        x: 'Payment links and the invite landing are opened from WhatsApp by people who may not have the app. On the web deploy these could server-render a light public preview (store name, amount) so link previews and first paint are fast, while the pay button stays client-side. Keep private data out of that public HTML.',
        f: ['kanzPay_Buyer/app/invite/page.tsx', 'kanzPay_Buyer/app/payment-request/pay/[requestId]/page.tsx'] },
      { p: 'tripfolio', k: 'could', h: 'Pick per route: static public trips, CSR dashboards',
        x: 'For TripFolio: published trip pages and destination guides (from Sanity, ADR-0007) are static or regenerated on publish; the trip money and expense screens are behind login and client-rendered. ADR-0002 already notes that if organic search matters, a small Next.js site with ISR is the escape hatch.',
        f: ['tripfolio/docs/adr/0002-expo-single-codebase.md', 'tripfolio/docs/adr/0007-headless-cms.md'] }
    ],
    say: 'I choose per route: in KanzPay Buyer the wallet screens are private and fast-changing, so CSR is right, but shareable payment links could get a server-rendered public preview. For TripFolio, public trips are static and the expense screens are client-rendered behind login.'
  },
  { // hydration
    items: [
      { p: 'buyer', k: 'used', h: 'Locale starts at the default to avoid a mismatch',
        x: '<code>LocaleProvider</code> always starts with <code>defaultLocale</code> and reads the saved language from <code>localStorage</code> only in <code>useEffect</code>. The code comment says why: reading <code>localStorage</code> inside <code>useState</code> made the first client render differ from the pre-rendered HTML and caused hydration bailouts on Capacitor.',
        f: ['kanzPay_Buyer/components/providers/locale-provider.tsx'],
        code: '// Always start with defaultLocale so SSR HTML matches first client paint\nconst [locale, setLocaleState] = useState(defaultLocale);\nuseEffect(() => {\n  const stored = window.localStorage.getItem(STORAGE_KEY);\n  setLocaleState(resolveLocale(stored));\n}, []);' },
      { p: 'buyer', k: 'used', h: 'Zustand persist with skipHydration',
        x: 'The auth store uses Zustand <code>persist</code> with <code>skipHydration</code>. One <code>StoreHydrator</code> component calls <code>rehydrate()</code> once after mount, and clears storage if the saved data is broken. So server HTML and first client render both see the empty store; saved data arrives right after.',
        f: ['kanzPay_Buyer/lib/store/store-hydrator.tsx', 'kanzPay_Buyer/lib/store/stores/auth-store.ts'] },
      { p: 'buyer', k: 'fix', h: 'suppressHydrationWarning on html and body',
        x: 'The root layout puts <code>suppressHydrationWarning</code> on both <code>&lt;html&gt;</code> and <code>&lt;body&gt;</code>. That is normal on <code>html</code> for theme classes (next-themes), but on <code>body</code> it can hide a real mismatch. Keep it only where you know why, and fix mismatches at the source.',
        f: ['kanzPay_Buyer/app/layout.tsx'] }
    ],
    say: 'In KanzPay Buyer we hit hydration bailouts from reading localStorage during the first render, so the locale provider now starts at the default and reads storage in an effect, and persisted Zustand stores rehydrate once after mount through a StoreHydrator.'
  },
  { // recent Next.js
    items: [
      { p: 'buyer', k: 'used', h: 'Next 16 with async params',
        x: 'The buyer app is on Next.js 16 and React 19.2. Pages already use the newer API where <code>params</code> is a Promise: <code>const { requestId } = await params;</code>. That change came in Next 15.',
        f: ['kanzPay_Buyer/package.json', 'kanzPay_Buyer/app/payment-request/pay/[requestId]/page.tsx'] },
      { p: 'buyer', k: 'used', h: 'Server-only route handlers split out by extension',
        x: 'Static export cannot build POST route handlers. So server-only handlers use a <code>*.web.ts</code> page extension (for example the Sentry tunnel <code>app/monitoring/route.web.ts</code>, which always returns 204 so Sentry 429s do not show as error pages). The Capacitor build simply leaves that extension out.',
        f: ['kanzPay_Buyer/next.config.ts', 'kanzPay_Buyer/app/monitoring/route.web.ts'] },
      { p: 'buyer', k: 'could', h: 'Server components and use cache are unused',
        x: 'Almost the whole tree sits under one client <code>AppProviders</code>, so React Server Components and <code>use cache</code> bring nothing today. If the web deploy ever serves public pages (store profile, invite), those could be server components with <code>use cache</code> and <code>cacheLife</code>, and the Capacitor build would keep its client screens.',
        f: ['kanzPay_Buyer/components/providers/app-providers.tsx'] }
    ],
    say: 'Our buyer app runs Next 16 with async params, and server-only route handlers live in .web.ts files so the static Capacitor export still builds. Because the app is a client-rendered wallet we do not use server components or use cache yet; they would fit public pages on the web deploy.'
  }
]);

U('fe-react-core', [
  { // reconciliation and keys
    items: [
      { p: 'buyer', k: 'used', h: 'History rows keyed by payment request id',
        x: 'In the buyer history panel each row is <code>&lt;RecentTransactionRow key={item.id} /&gt;</code>, and month groups have their own key. When a new payment arrives at the top, React matches old rows by id and only inserts one row, instead of re-rendering every row because positions moved. Fixed lists like the six OTP cells or skeleton placeholders use <code>key={index}</code>, which is fine because they never reorder.',
        f: ['kanzPay_Buyer/components/features/payments/transaction-history-panel.tsx', 'kanzPay_Buyer/components/features/payments/checkout/checkout-guest-claim-otp-panel.tsx'] },
      { p: 'buyer', k: 'used', h: 'Changing a key on purpose to remount',
        x: 'On the buy-gold screen a rotating message is a <code>motion.div</code> with <code>key={index}</code> inside framer-motion <code>AnimatePresence</code>. A new key tells React "this is a different element": the old one unmounts (exit animation) and a new one mounts (enter animation). Keys are not only for lists; they are a tool to reset a component.',
        f: ['kanzPay_Buyer/components/features/buy/buy-gold-screen.tsx'] },
      { p: 'buyer', k: 'used', h: 'Tabs kept mounted, not recreated',
        x: '<code>BuyerTabKeepAlive</code> renders each visited tab inside a <code>&lt;div key={tab} hidden&gt;</code> instead of swapping one child. Same type, same key, same position means React keeps the component and its state (scroll, loaded data) when you switch tabs. The comment explains the bug it fixed: caching the home page children remounted the walkthrough and replayed the boot splash.',
        f: ['kanzPay_Buyer/components/providers/buyer-tab-keep-alive.tsx'] }
    ],
    say: 'In the KanzPay Buyer app list rows are keyed by payment request id so a new payment inserts one row, we change a key on purpose to remount an animated element, and tabs are kept mounted under stable keys so switching tabs keeps their state instead of rebuilding them.'
  },
  { // Fiber
    items: [
      { p: 'buyer', k: 'fix', h: 'A 3,000-line auth sheet is one big unit of work',
        x: '<code>auth-bottom-sheet.tsx</code> is about 3,000 lines with roughly 40 <code>useState</code> calls in one component. Every keystroke in the phone or OTP field re-renders the whole sheet. Fiber can split work between components, but not inside one huge component, so splitting it into small steps (phone step, OTP step, PIN step) gives React smaller units and fewer re-renders.',
        f: ['kanzPay_Buyer/components/features/auth/auth-bottom-sheet.tsx'] },
      { p: 'buyer', k: 'used', h: 'Commit-phase timing with useLayoutEffect',
        x: 'Fiber has a render phase (can pause) and a commit phase (always synchronous). <code>useLayoutEffect</code> runs in the commit phase before paint, which is why <code>BuyerBottomNavShell</code> uses it to set the bottom-nav attribute: the user never sees the in-between frame.',
        f: ['kanzPay_Buyer/components/providers/buyer-bottom-nav-shell.tsx'] },
      { p: 'tripfolio', k: 'could', h: 'Animations on the UI thread, not React',
        x: 'TripFolio\'s design rule says motion uses Reanimated 4 springs that run on the UI thread. That matters for the same reason Fiber exists: a heavy re-render on the JS thread (say, recomputing balances) must not freeze an animation. Planned, not built.',
        f: ['tripfolio/.claude/rules/ui-design-system.md'] }
    ],
    say: 'Fiber lets React pause between components, so I keep components small: in KanzPay Buyer the 3,000-line auth sheet is the place I would split first, and I use useLayoutEffect only for commit-phase work that must happen before paint.'
  },
  { // useTransition vs useDeferredValue
    items: [
      { p: 'buyer', k: 'could', h: 'History search: debounce today, deferred value as an option',
        x: 'The history search keeps the input urgent and delays the API call with <code>useDebouncedValue(search, 300)</code>, showing a "pending" state while <code>search !== debouncedSearch</code>. That is the right tool for network calls. If we also filtered already-loaded rows on the client, <code>useDeferredValue(search)</code> would keep typing smooth while a list of 100 rows re-renders in the background.',
        f: ['kanzPay_Buyer/components/features/payments/transaction-history-panel.tsx', 'kanzPay_Buyer/lib/hooks/use-debounced-value.ts'] },
      { p: 'food', k: 'could', h: 'Admin tables: startTransition for filter changes',
        x: 'Food_app_admin has large tables (orders, settlements, payments) built with a generic <code>data-table</code>. Changing a filter or tab could be wrapped in <code>startTransition</code> so the click feels instant and <code>isPending</code> dims the old table while the new one renders. The admin is on React 18, which already supports this.',
        f: ['Food_app_admin/client/src/App.tsx', 'Food_app_admin/package.json'] },
      { p: 'buyer', k: 'used', h: 'Fee preview waits for the user to stop typing',
        x: 'When a buyer types an AED amount, <code>use-service-fee.ts</code> debounces the price before the TanStack Query key changes, so SafeGold fee endpoints are not called on every digit. Debounce reduces requests; transitions reduce rendering cost. They solve different problems and can be combined.',
        f: ['kanzPay_Buyer/components/features/gold/use-service-fee.ts'] }
    ],
    say: 'In KanzPay Buyer I debounce search and fee inputs because the cost is network calls; useDeferredValue or startTransition would be my tool when the cost is rendering, like filtering a big loaded list or switching admin table filters.'
  }
]);

U('fe-hooks', [
  { // what hooks are, rules
    items: [
      { p: 'buyer', k: 'used', h: 'Custom hooks wrap reusable logic',
        x: 'The buyer app has custom hooks such as <code>useDebouncedValue</code>, <code>useServiceFee</code> and <code>useLocale</code>. Each starts with <code>use</code>, calls other hooks at the top level, and hides the details (timers, query keys, context lookup) from screens.',
        f: ['kanzPay_Buyer/lib/hooks/use-debounced-value.ts', 'kanzPay_Buyer/components/features/gold/use-service-fee.ts', 'kanzPay_Buyer/components/providers/locale-provider.tsx'] },
      { p: 'buyer', k: 'used', h: 'Lint enforces the rules of hooks',
        x: 'ESLint uses <code>eslint-config-next/core-web-vitals</code>, which includes <code>react-hooks/rules-of-hooks</code> and <code>exhaustive-deps</code>, and husky runs lint on commit. There are 8 deliberate <code>exhaustive-deps</code> suppressions, each with a reason comment like "fire sell once per mount". A suppression without a reason is a code-review red flag.',
        f: ['kanzPay_Buyer/eslint.config.mjs', 'kanzPay_Buyer/components/features/sell/sell-gold-processing-screen.tsx'] },
      { p: 'tripfolio', k: 'could', h: 'Same factory style, in hook form',
        x: 'The TripFolio API is built from closures and factories (<code>createOtpGuard</code>, <code>requireSession(auth)</code>). The app (not built) would follow the same idea with custom hooks like <code>useTripBalances(tripId)</code> wrapping a TanStack Query call to the planned contracts.',
        f: ['tripfolio/apps/api/src/http/session.ts', 'tripfolio/.claude/commands/new-screen.md'] }
    ],
    say: 'In KanzPay Buyer logic like debouncing, fee lookups and locale lives in custom hooks, lint enforces the rules of hooks, and every exhaustive-deps suppression has to carry a reason comment.'
  },
  { // three dependency behaviours
    items: [
      { p: 'buyer', k: 'used', h: 'Empty array: run once after mount',
        x: '<code>StoreHydrator</code> and <code>AppDeepLinkHandler</code> use <code>useEffect(fn, [])</code>: rehydrate persisted stores once, and register the Capacitor <code>appUrlOpen</code> listener once.',
        f: ['kanzPay_Buyer/lib/store/store-hydrator.tsx', 'kanzPay_Buyer/components/providers/app-deep-link-handler.tsx'] },
      { p: 'buyer', k: 'used', h: 'With deps: restart when login changes',
        x: '<code>NfcTapPayBootstrap</code> depends on <code>[isAuthenticated, userId]</code>. When a user logs out or switches account, the effect cleans up (stops the NFC scan, removes listeners) and runs again for the new user. Primitive deps (boolean, string) are stable, so it does not rerun on every render.',
        f: ['kanzPay_Buyer/components/providers/nfc-tap-pay-bootstrap.tsx'] },
      { p: 'buyer', k: 'fix', h: 'A derived value inside the deps array',
        x: 'The buy-gold checkout effect lists <code>[intent?.flow === "buy" ? intent.aedAmount : undefined]</code> as its dependency and silences the lint rule. It works, but it is hard to read. Clearer: compute <code>const intentAed = ...</code> above the effect and depend on <code>[intentAed]</code>.',
        f: ['kanzPay_Buyer/components/features/buy/buy-gold-checkout-screen.tsx'] }
    ],
    say: 'In KanzPay Buyer we use an empty array for one-time setup like deep-link listeners, and primitive deps like isAuthenticated and userId so NFC scanning restarts cleanly when the user changes; one place puts an expression in the deps array, which I would pull out into a named value.'
  },
  { // cleanup and extra API calls
    items: [
      { p: 'buyer', k: 'used', h: 'Cancelled flag for async listener setup',
        x: 'Capacitor <code>App.addListener</code> returns a Promise of a handle. If the component unmounts before it resolves, the cleanup has nothing to remove. So the effect sets <code>let cancelled = false</code>, and when the handle arrives after cleanup it removes it at once. Cleanup also removes window listeners and stops NFC.',
        f: ['kanzPay_Buyer/components/providers/nfc-tap-pay-bootstrap.tsx', 'kanzPay_Buyer/components/providers/app-deep-link-handler.tsx'],
        code: 'let cancelled = false;\nvoid App.addListener(\'appUrlOpen\', onOpen).then((handle) => {\n  if (cancelled) { void handle.remove(); return; }\n  removeListener = () => void handle.remove();\n});\nreturn () => { cancelled = true; removeListener?.(); };' },
      { p: 'buyer', k: 'used', h: 'A money call that runs exactly once',
        x: 'The sell-gold processing screen posts the sell in an effect. Strict Mode runs effects twice in development, and screens can remount. So it checks <code>postedAttemptId</code> in a Zustand store before posting, and the request carries <code>x-idempotency-key: attemptId</code>, so even a second request is a safe replay on safegold-service. A <code>409 SELL_IN_PROGRESS</code> is retried with the same key.',
        flow: ['Sell screen effect', 'attemptId guard', 'x-idempotency-key', 'safegold-service', 'SafeGold UAE'],
        f: ['kanzPay_Buyer/components/features/sell/sell-gold-processing-screen.tsx', 'kanzPay_Buyer/components/features/sell/use-sell-gold-api.ts'] },
      { p: 'buyer', k: 'used', h: 'TanStack Query and debounce cut extra calls',
        x: 'Fee previews and history search debounce input, and TanStack Query dedupes identical keys, caches for a minute (<code>staleTime</code>), and never retries 4xx. That removes most "the effect fired twice" API calls without hand-written fetch effects.',
        f: ['kanzPay_Buyer/lib/api/query-client.ts', 'kanzPay_Buyer/lib/hooks/use-debounced-value.ts'] },
      { p: 'buyer', k: 'could', h: 'AbortController for in-flight requests',
        x: 'The buyer app cleans up listeners well but does not abort in-flight requests on unmount. TanStack Query passes a <code>signal</code> into <code>queryFn</code>; forwarding it to axios would cancel stale history searches instead of just ignoring their results.',
        f: ['kanzPay_Buyer/lib/api/http-client.ts'] }
    ],
    say: 'In KanzPay Buyer effects that add native listeners use a cancelled flag so late handles are removed, and the sell-gold effect is guarded by an attempt id plus an idempotency key, so a Strict Mode double run cannot sell twice. Next I would forward TanStack Query\'s abort signal to axios.'
  },
  { // effect vs memo vs callback, compiler
    items: [
      { p: 'buyer', k: 'used', h: 'useMemo and useCallback for a stable context value',
        x: '<code>LocaleProvider</code> memoises the dictionary with <code>useMemo</code>, the <code>t</code> function and <code>setLocale</code> with <code>useCallback</code>, and the whole context value with <code>useMemo</code>. Without that, every provider render would hand every consumer a new object and re-render the whole app.',
        f: ['kanzPay_Buyer/components/providers/locale-provider.tsx'] },
      { p: 'buyer', k: 'used', h: 'useMemo for a derived query object',
        x: 'The history panel builds the API query with <code>useMemo(() =&gt; toBuyerHistoryApiQuery(filters, debouncedSearch), [...])</code>, so the query object only changes when filters or the debounced text change.',
        f: ['kanzPay_Buyer/components/features/payments/transaction-history-panel.tsx'] },
      { p: 'buyer', k: 'could', h: 'React Compiler is not enabled',
        x: 'The app is on React 19.2 but does not use the React Compiler (no <code>reactCompiler</code> in <code>next.config.ts</code>). Turning it on would memoise most components automatically, and the hand-written <code>useMemo</code>/<code>useCallback</code> could stay only where profiling shows a need. Try it behind a branch and compare with the Profiler.',
        f: ['kanzPay_Buyer/next.config.ts', 'kanzPay_Buyer/package.json'] }
    ],
    say: 'In KanzPay Buyer the locale context value is built with useMemo and useCallback so consumers do not re-render on every provider render; we are on React 19 without the React Compiler, which I would trial to remove most manual memoisation.'
  }
]);

U('fe-state', [
  { // why re-render
    items: [
      { p: 'buyer', k: 'fix', h: 'Huge components re-render as one block',
        x: 'A component re-renders when its own state changes. The auth bottom sheet keeps about 40 pieces of state in one component, so typing one OTP digit re-renders the phone step, PIN step and all their children. Splitting it into small step components keeps each keystroke local.',
        f: ['kanzPay_Buyer/components/features/auth/auth-bottom-sheet.tsx'] },
      { p: 'buyer', k: 'used', h: 'Root providers sit above everything',
        x: '<code>AppProviders</code> wraps the app in Theme, Query and Locale providers plus about 30 bootstrap components that render <code>null</code>. Because they render nothing and mostly hold no changing state, they do not cause the page tree to re-render; only a provider whose value changes does.',
        f: ['kanzPay_Buyer/components/providers/app-providers.tsx'] }
    ],
    say: 'Components re-render on their own state, their parent, or a context they read. In KanzPay Buyer the root bootstraps render null so they are cheap, and the real hot spot is a very large auth sheet whose state should be split into smaller components.'
  },
  { // context problem
    items: [
      { p: 'buyer', k: 'used', h: 'Locale context value is memoised',
        x: 'Every screen calls <code>useLocale()</code> for <code>t()</code>. The provider builds its value with <code>useMemo</code>, so consumers re-render only when the language actually changes, which is rare and expected (all text must change).',
        f: ['kanzPay_Buyer/components/providers/locale-provider.tsx'] },
      { p: 'food', k: 'fix', h: 'Admin contexts pass a new object each render',
        x: 'In Food_app_admin, <code>AppProvider</code> passes <code>value={{ app, setApp }}</code> and <code>AuthProvider</code> passes <code>value={{ user, isLoading, login, logout }}</code>. Each provider render creates a new object, so every consumer re-renders even when nothing changed. Fix: wrap the value in <code>useMemo</code> and the functions in <code>useCallback</code>.',
        f: ['Food_app_admin/client/src/lib/app-context.tsx', 'Food_app_admin/client/src/lib/auth.tsx'],
        code: 'const value = useMemo(() => ({ app, setApp }), [app, setApp]);\nreturn <AppContext.Provider value={value}>{children}</AppContext.Provider>;' },
      { p: 'buyer', k: 'used', h: 'A tiny boolean context per tab',
        x: '<code>TabActiveContext</code> carries just one boolean: "is my tab visible?". Each kept-alive tab gets its own provider, so pausing work in hidden tabs does not wake the others.',
        f: ['kanzPay_Buyer/components/providers/buyer-tab-keep-alive.tsx'] }
    ],
    say: 'In KanzPay Buyer the locale context value is memoised and tab visibility is a tiny per-tab boolean context; in the Food admin the auth and app contexts pass a fresh object every render, which I would fix with useMemo.'
  },
  { // Zustand vs Context
    items: [
      { p: 'buyer', k: 'used', h: 'Zustand stores with selectors for app state',
        x: 'The buyer app has about ten Zustand stores (<code>auth-store</code>, <code>buy-gold-purchase-store</code>, <code>payment-request-checkout-store</code>, <code>sell-gold-result-store</code>, <code>ui-store</code>...). Screens read one slice with a selector, like <code>useAuthStore((s) =&gt; s.user?.id ?? "")</code>, so they re-render only when that slice changes.',
        f: ['kanzPay_Buyer/lib/store/stores/auth-store.ts', 'kanzPay_Buyer/components/features/buy/buy-gold-checkout-screen.tsx'] },
      { p: 'buyer', k: 'used', h: 'Context for language, TanStack Query for server data',
        x: 'Split of jobs: Context for the rarely changing language, Zustand for client flow state (checkout steps, drafts, auth), TanStack Query for server data (balance, history, fees). That is the textbook division.',
        f: ['kanzPay_Buyer/components/providers/locale-provider.tsx', 'kanzPay_Buyer/lib/api/query-client.ts'] },
      { p: 'buyer', k: 'fix', h: 'Refresh token persisted in localStorage',
        x: 'The auth store keeps the short-lived access token in memory only (good), but persists the refresh token and user in <code>localStorage</code>. Any XSS on the web build could read it. On web, keep refresh in the HttpOnly cookie only; on native, use Keychain/Keystore secure storage.',
        f: ['kanzPay_Buyer/lib/store/stores/auth-store.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Global state library still undecided',
        x: 'For the planned TripFolio app the dossier notes data fetching is TanStack Query and the global state library is not decided. Following the same split: server data in Query, a small Zustand store for the offline expense queue, Context for theme and locale.',
        f: ['tripfolio/.claude/commands/new-screen.md'] }
    ],
    say: 'In KanzPay Buyer we use Context only for language, Zustand stores with selectors for checkout and auth flow state, and TanStack Query for server data. One fix I would make is moving the persisted refresh token out of localStorage.'
  },
  { // optimising in order
    items: [
      { p: 'buyer', k: 'used', h: 'Colocated state in the history panel',
        x: 'The history search text, filters and collapsed months live inside <code>TransactionHistoryPanel</code>, not in a global store. Typing re-renders only the panel. That is step one of optimising: keep state where it is used.',
        f: ['kanzPay_Buyer/components/features/payments/transaction-history-panel.tsx'] },
      { p: 'buyer', k: 'could', h: 'Virtualise long history lists',
        x: 'The history panel asks for up to 100 rows and renders all of them. On a low-end Android WebView a virtualised list (for example TanStack Virtual) would render only visible rows. Measure with the React Profiler first; virtualise only if scroll is slow.',
        f: ['kanzPay_Buyer/components/features/payments/transaction-history-panel.tsx'] },
      { p: 'food', k: 'could', h: 'Lazy-load admin pages',
        x: '<code>App.tsx</code> in Food_app_admin imports all ~86 pages eagerly, so the first load downloads every screen. <code>React.lazy</code> + <code>Suspense</code> per route would shrink the first bundle. Not a re-render fix, but the same "measure, then fix the hot spot" mindset.',
        f: ['Food_app_admin/client/src/App.tsx'] },
      { p: 'tripfolio', k: 'could', h: 'FlashList is already the rule',
        x: 'TripFolio\'s UI rule says FlashList for any list that can exceed about 30 items: expense lists and galleries will be long. Planned, not built.',
        f: ['tripfolio/.claude/rules/ui-design-system.md'] }
    ],
    say: 'My order is profile, colocate state, split contexts or use selectors, memoise hot spots, then virtualise. In KanzPay Buyer the history state is colocated in the panel; the next steps would be virtualising the 100-row list and lazy-loading the Food admin pages.'
  }
]);

U('code-hashing', [
  { // talk while you code
    items: [
      { p: 'tripfolio', k: 'used', h: 'settleUp states its contract before the loop',
        x: 'TripFolio\'s <code>settleUp</code> is a good model for talking while coding. First it checks the inputs out loud: every balance is in the same currency, and the balances sum to zero (otherwise it throws <code>Balances must sum to zero (off by ...)</code>). Then the doc comment says the promise: at most n − 1 transfers, ties broken by <code>memberId</code> so output is deterministic. In an interview, do the same: confirm inputs, state edge cases, then code.',
        f: ['tripfolio/packages/domain/src/money/settle.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Write the property you will test',
        x: 'The settle-up property test says, in words, what "correct" means: every transfer positive, from is not to, every balance ends at zero, count ≤ n − 1, same input gives same output. Saying those checks aloud before coding is the interview version of a property test.',
        f: ['tripfolio/packages/domain/src/money/settle.test.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Clarifying questions, payments edition',
        x: 'Real questions from KanzPay work map to the "ask first" step: is the amount in AED or fils (safegold sends <code>amountMinor</code> in fils, kanzPay stores AED)? Can the same webhook arrive twice (yes, so dedupe)? What if no match exists (return null, do not throw)? Asking these is what interviewers mean by "clarify before coding".',
        f: ['kanzPay_Backend/src/modules/seller/commission-accrual.service.ts'] }
    ],
    say: 'Before coding I confirm inputs and edge cases the way TripFolio\'s settleUp does: same currency, sums to zero, deterministic ties. Then brute force, then the optimisation, then a walk-through and complexity.'
  },
  { // nested loops
    items: [
      { p: 'kanzpay', k: 'fix', h: 'A hidden nested loop: one query per ledger',
        x: '<code>listUnsettledCustodyLedgers</code> runs one <code>SUM</code> query for every candidate ledger. That is the database version of a nested loop: n ledgers × one round trip each. The fix is the same idea as Two Sum: compute all sums once with <code>GROUP BY</code> into a map keyed by ledger id, then look up each ledger in O(1).',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Billing loads every seller then loops',
        x: '<code>runSellerCommissionBilling</code> selects all seller profiles and then queries per seller. Fine at today\'s size; quadratic-feeling at scale. Batch by seller id and join the matured ledgers in one query.',
        f: ['kanzPay_Backend/src/modules/seller/seller-commission.cron.ts'] }
    ],
    say: 'Brute force is my first answer, and I have seen its cost in production code: in KanzPay the custody payout cron runs one SUM query per ledger, which is the N+1 version of a nested loop; grouping once into a map fixes it.'
  },
  { // one pass with a Set
    items: [
      { p: 'kanzpay', k: 'used', h: 'Set lookups in KYC name matching',
        x: '<code>comparePersonNames</code> turns the ID name into a <code>Set</code> of tokens, then for each profile token asks <code>idSet.has(token)</code>: O(1) per check instead of scanning the other list. Same move as Two Sum: remember what you have seen in a Set, then ask "is my partner there?".',
        f: ['kanzPay_Backend/src/services/kyc/name-match.ts'],
        code: 'const idSet = new Set(idTokens);\nconst matched = profileTokens.filter((token) => idSet.has(token)).length;\nconst subsetScore = matched / profileTokens.length;' },
      { p: 'kanzpay', k: 'used', h: 'A Map of in-flight promises (single-flight)',
        x: '<code>loadWithCoalescedTtlCache</code> keeps a <code>Map&lt;key, Promise&gt;</code>. Before loading seller home data from safegold-service it checks the map: if a load for the same key is already running, it reuses that promise. This cut about 10 identical calls per burst to 1.',
        flow: ['Seller app ×10', 'KanzPay API', 'in-flight Map', 'safegold-service ×1'],
        f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Set to de-duplicate providers',
        x: '<code>/v1/me</code> lists a user\'s login providers with <code>new Set(...)</code> so a user with two Google rows still shows "google" once. Smallest possible "seen set".',
        f: ['tripfolio/apps/api/src/app.ts'] }
    ],
    say: 'The seen-set idea is everywhere in my code: KanzPay\'s KYC name match checks profile tokens against a Set of ID tokens, and our single-flight cache keeps a Map of in-flight promises so ten identical seller requests make one call to safegold-service.'
  },
  { // all pairs, no duplicates
    items: [
      { p: 'kanzpay', k: 'used', h: 'Normalised keys so a pair is stored once',
        x: 'The "pair key" trick is how KanzPay makes webhooks safe. Custody entries get deterministic keys like <code>custody:gross:&lt;pr&gt;</code> and <code>custody:recovery:&lt;pr&gt;:&lt;invoice&gt;</code>, and the loyalty ledger is unique on <code>(payment_request_id, entry_type)</code>. A unique index is a Set kept by the database: a second insert of the same pair does nothing.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody.service.ts', 'kanzPay_Backend/src/db/app/seller-loyalty.ts'] },
      { p: 'food', k: 'used', h: 'One redemption per (offer, order) pair',
        x: 'Food offers use unique <code>(offer_id, order_id)</code> on redemptions and <code>(offer_id, buyer_id)</code> on usage, with <code>ON CONFLICT DO NOTHING</code> for replays. Same as the interview: the pair is the key, store it once.',
        f: ['Food_app_APIs/src/modules/offers/offers.usage.repository.ts'] },
      { p: 'safegold', k: 'used', h: 'Webhook inbox keyed by (provider, event id)',
        x: 'safegold-service stores raw PSP events in <code>webhook_events_raw</code> with a unique <code>(provider, event_id)</code>, so the same Lean or MBME event arriving twice is recorded once.',
        f: ['safegold/apps/safegold-service/src/db/safegold/schema.ts'] }
    ],
    say: 'For unique pairs I normalise the pair into one key and keep a set of keys. In KanzPay that set is a unique index: custody entries are keyed by type and payment request id, so a redelivered webhook cannot post the same money twice.'
  }
]);

U('code-subarray', [
  { // brute force
    items: [
      { p: 'kanzpay', k: 'could', h: 'Which run of ledger lines makes this payout?',
        x: 'Reconciliation question in KanzPay terms: a seller got one Lean payout of X AED; which consecutive custody entries (by date) add up to X? Brute force tries every start entry and extends a running sum: O(n²). Works, and handles negative entries (MDR withholds, recoveries are negative).',
        f: ['kanzPay_Backend/src/db/app/seller-custody-ledger.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Trip days whose spend equals the budget',
        x: 'For a TripFolio trip report (planned, BRD M12): "which stretch of days spent exactly the daily budget × N?" Brute force over start and end day first, then improve. Daily totals would come from the planned append-only expense ledger.',
        f: ['tripfolio/docs/adr/0010-personal-vs-group-expenses.md'] }
    ],
    say: 'I start with the running-sum brute force: from every start, extend and count when it hits K. In KanzPay terms that is finding which consecutive custody entries add up to one payout, and it handles negative entries like MDR withholds.'
  },
  { // prefix sums with Map
    items: [
      { p: 'kanzpay', k: 'used', h: 'Balance = sum of a signed ledger',
        x: 'The seller custody book is append-only with signed amounts: +gross, −MDR, −recovery, −payout. The available balance is <code>SUM(amount_aed)</code> per seller (<code>getSellerCustodyAvailableBalance</code>). A running balance on a statement is exactly a prefix sum, and "balance at date B − balance at date A" gives the net between them in O(1) once prefix sums are stored.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody.service.ts', 'kanzPay_Backend/src/db/app/seller-custody-ledger.ts'] },
      { p: 'kanzpay', k: 'could', h: 'O(n) reconciliation with a prefix-sum Map',
        x: 'To find consecutive entries summing to a payout amount in one pass: keep a Map from running total to how many times it was seen (start with 0 → 1). At each entry, if <code>running − payout</code> is in the map, a matching stretch ends here. Work in integer fils, not float AED, or the equality check fails on rounding.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'],
        code: 'const seen = new Map();\nseen.set(0, 1);\nlet running = 0;\nlet count = 0;\nfor (const entry of entriesInFils) {\n  running = running + entry;\n  count = count + (seen.get(running - payoutFils) || 0);\n  seen.set(running, (seen.get(running) || 0) + 1);\n}' },
      { p: 'tripfolio', k: 'could', h: 'Balances derived from the ledger, never stored',
        x: 'TripFolio\'s money rule: ledger rows are append-only and balances are derived (cached projections allowed only if rebuildable). A per-member running total is a prefix sum over that ledger; bigint paise keep the equality exact.',
        f: ['tripfolio/.claude/rules/money-ledger.md'] }
    ],
    say: 'A ledger balance is a prefix sum: KanzPay\'s custody balance is the SUM of signed entries. With a Map from running total to count, I can find a stretch of entries matching a payout in one pass, as long as I work in integer fils.'
  }
]);

U('code-strings', [
  { // first non-repeating
    items: [
      { p: 'kanzpay', k: 'used', h: 'Count first, then decide: OTP send caps',
        x: 'The two-pass shape (count everything, then walk again and decide) is how rate limits work. KanzPay\'s OTP send limiter counts sends per destination and per device in a 10-minute window, then decides allow or block. First-non-repeating is the same: a frequency Map, then an ordered scan.',
        f: ['kanzPay_Backend/src/common/otp-send-rate-limit.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Normalise the string before comparing',
        x: 'Before counting anything, normalise. TripFolio\'s <code>parseMobileNumber</code> turns "98765 43210" into E.164 "+919876543210", so the OTP cooldown counts the same phone once, not as different strings. String problems in interviews usually start the same way: lowercase, trim, strip.',
        f: ['tripfolio/packages/domain/src/auth/phone.ts'] }
    ],
    say: 'First non-repeating character is count, then scan in order. I use the same shape in rate limiting: in KanzPay we count OTP sends per destination in a window and then decide; and like TripFolio\'s phone parser, I normalise the string first.'
  },
  { // anagram / frequency
    items: [
      { p: 'kanzpay', k: 'used', h: 'Name match: token sets, overlap and Jaccard',
        x: 'KYC name matching is a frequency-style comparison. <code>normalizeNameTokens</code> lowercases, strips punctuation (Unicode-aware, so Arabic letters survive), splits on spaces and drops 1-letter tokens. Then it scores how many profile tokens appear on the Emirates ID and the Jaccard overlap, and maps the score to pass / borderline / fail with thresholds <code>KYC_NAME_MATCH_PASS_THRESHOLD</code> and <code>KYC_NAME_MATCH_BORDERLINE_THRESHOLD</code>.',
        f: ['kanzPay_Backend/src/services/kyc/name-match.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Repeated tokens are ignored by a Set',
        x: 'Because it uses Sets, "Mohammed Mohammed Ali" and "Mohammed Ali" look identical. For names that is usually fine, but an anagram-style frequency Map (count up for one name, down for the other) would be exact. Also, transliteration (Mohammed vs Muhammad) needs a fuzzy step such as edit distance, which the token check does not do.',
        f: ['kanzPay_Backend/src/services/kyc/name-match.ts'] }
    ],
    say: 'Anagram checking is a frequency map counted up and down. In KanzPay\'s KYC name match we normalise names into tokens and compare Sets with an overlap score; a frequency map would also catch repeated tokens, and transliterations need edit distance.'
  }
]);

U('code-patterns', [
  { // recognise the pattern
    items: [
      { p: 'kanzpay', k: 'used', h: 'Patterns that already live in KanzPay',
        x: 'Hash map: the single-flight <code>Map</code> of in-flight loads. Sliding window: OTP send limits per 10 minutes. Queue: the push outbox and safegold\'s outbox, oldest first. Sorted scan: <code>resolveRoundingBand</code> sorts gold rounding bands by <code>minTxnAed</code> and picks the last one the amount reaches. State machine as a graph: payment request CREATED → NOTIFIED → PAYMENT_INITIATED → PAID / FAILED / EXPIRED.',
        f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts', 'kanzPay_Backend/src/modules/seller/commission-engine.service.ts', 'kanzPay_Backend/src/services/push/notification-outbox.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Patterns in TripFolio\'s domain code',
        x: 'Greedy with sorting: <code>settleUp</code> (largest debtor pays largest creditor). Largest remainder with a sort: <code>allocate</code> in <code>split.ts</code>. Sliding window over sorted timestamps: <code>within()</code> and <code>retryAfterForCap</code> in the OTP policy. And a DP fits the exact minimum-transfer version of settle-up.',
        f: ['tripfolio/packages/domain/src/money/settle.ts', 'tripfolio/packages/domain/src/money/split.ts', 'tripfolio/packages/domain/src/auth/otp-policy.ts'] },
      { p: 'food', k: 'used', h: 'Intervals and graphs in the Food platform',
        x: 'Intervals: offer time slots are half-open <code>[start, end)</code> minutes, with wrap past midnight (<code>isWithinTimeSlot</code>). Graph traffic: Socket.IO rooms <code>order:{id}</code> and <code>seller:{id}</code> are a fan-out from one event to many listeners.',
        f: ['Food_app_APIs/src/modules/offers/offers.time.ts', 'Food_app_APIs/src/shared/services/socket.ts'] }
    ],
    say: 'I recognise these patterns from my own code: a hash map for single-flight in KanzPay, sliding windows for OTP limits, greedy with sorting in TripFolio\'s settle-up, and half-open intervals for Food offer time slots.'
  }
]);

U('code-search-sort', [
  { // binary search template
    items: [
      { p: 'kanzpay', k: 'could', h: 'Rounding band lookup is a linear scan',
        x: '<code>resolveRoundingBand</code> sorts the gold rounding bands by <code>minTxnAed</code> and walks them until the amount is too small: "the last band whose threshold I reach". That question is "first index where <code>minTxnAed &gt; amount</code>, minus one": exactly the binary search template. With three bands a loop is the right choice; with hundreds of tiers (CUSTOM volume plans) binary search would be O(log n).',
        f: ['kanzPay_Backend/src/modules/seller/commission-engine.service.ts'],
        code: 'let low = 0;\nlet high = bands.length;\nwhile (low < high) {\n  const mid = Math.floor((low + high) / 2);\n  if (bands[mid].minTxnAed > amount) {\n    high = mid;\n  } else {\n    low = mid + 1;\n  }\n}\nconst band = bands[low - 1];' },
      { p: 'safegold', k: 'could', h: 'Gold price at a past moment',
        x: 'safegold-service stores <code>gold_rate_snapshots</code> only when the price changes, for trend charts. "What was the price at 10:42?" is "last snapshot at or before 10:42": a binary search on a time-sorted list, or in SQL an index on time with <code>ORDER BY created_at DESC LIMIT 1</code>, which is the database doing the same search on its B-tree.',
        f: ['safegold/apps/safegold-service/src/modules/market-data/rate-snapshot.repository.ts'] }
    ],
    say: 'I use one binary search template, first index where a condition becomes true. KanzPay\'s gold rounding band lookup is that question asked with a linear loop, which is fine for three bands, and a B-tree index on time answers "price at a past moment" the same way.'
  },
  { // binary search on the answer
    items: [
      { p: 'safegold', k: 'could', h: 'Most gold a fixed budget can buy, fees included',
        x: 'For corporate gifts the AED amount is the whole budget and fees must come out of it. safegold-service reverse-calculates fees with two fee calls. If fees were tiered or rounded so no clean formula existed, the answer "largest gold amount whose total with fees ≤ budget" is monotonic, so binary search over grams with a <code>fitsBudget(grams)</code> check works.',
        f: ['safegold/apps/safegold-service/src/services/gold-buy.service.ts'] },
      { p: 'safegold', k: 'could', h: 'Smallest outbox batch that clears the backlog',
        x: 'The worker claims <code>OUTBOX_BATCH_SIZE</code> 2 events per minute, about 120 per hour. "Smallest batch size that drains N events within the 20-minute lease" is a binary search on the answer with a simulation as the check, a nice way to explain capacity tuning.',
        f: ['safegold/ecosystem.config.cjs', 'safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] }
    ],
    say: 'When "does X work" is monotonic I binary search on X. A real example: the most gold a corporate gift budget can buy once fees are included in safegold-service; more grams always cost more, so a fits-the-budget check plus binary search finds it.'
  },
  { // sorting
    items: [
      { p: 'tripfolio', k: 'used', h: 'Comparator with a tie-break for determinism',
        x: '<code>settleUp</code> sorts creditors and debtors with <code>byLargest</code>: bigger amount first, then <code>memberId</code>. It returns -1/1/0 instead of <code>a - b</code>, because subtracting bigints gives a bigint, and sort needs a number. The tie-break makes the same balances always give the same transfers.',
        f: ['tripfolio/packages/domain/src/money/settle.ts'],
        code: 'const byLargest = (a, b) => {\n  if (a.amt !== b.amt) return a.amt > b.amt ? -1 : 1;\n  if (a.id < b.id) return -1;\n  if (a.id > b.id) return 1;\n  return 0;\n};' },
      { p: 'food', k: 'used', h: 'Multi-key sort to pick the winning offer',
        x: '<code>OfferSelectionService</code> ranks eligible offers with a comparator: priority, then customer benefit (subtotal + delivery saving), then age, then <code>offer.id</code> as the final tie-break. Sorting first makes "winner, then stackable extras" a simple walk.',
        f: ['Food_app_APIs/src/modules/offers/services/offer-selection.service.ts'] },
      { p: 'tripfolio', k: 'fix', h: 'Re-sorting inside the loop',
        x: '<code>settleUp</code> sorts both lists on every iteration: O(n² log n). For a trip of 15 people it does not matter, but a max-heap keeps it O(n log n). Mention it as the trade-off: simple and correct now, heap if groups grow.',
        f: ['tripfolio/packages/domain/src/money/settle.ts'] }
    ],
    say: 'In TripFolio\'s settleUp the comparator returns -1, 1 or 0 because the amounts are bigints, and ties break on member id so results are deterministic; in the Food app offers are ranked by a multi-key comparator ending in the id.'
  },
  { // merging intervals
    items: [
      { p: 'food', k: 'used', h: 'Half-open time slots, even past midnight',
        x: '<code>isWithinTimeSlot</code> treats an offer slot as <code>[start, end)</code> in minutes of the local day, so back-to-back slots like 12:00–15:00 and 15:00–18:00 never overlap. If start &gt; end the slot wraps past midnight (22:00–02:00). Before merging intervals, agree on open vs closed ends; this code chose half-open on purpose.',
        f: ['Food_app_APIs/src/modules/offers/offers.time.ts'] },
      { p: 'food', k: 'could', h: 'Merge an outlet\'s opening hours',
        x: 'An outlet with slots 09:00–12:00, 11:30–15:00 and 18:00–23:00 is really open 09:00–15:00 and 18:00–23:00. Sort by start, then extend the current block while the next starts before it ends: the merge-intervals algorithm, useful for showing "open now" and for the outlet availability cron.',
        f: ['Food_app_APIs/src/shared/services/cron-service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Itinerary items that overlap',
        x: 'The planned TripFolio itinerary (BRD M02/M05) needs a warning when two bookings overlap. Sort by start time, sweep once, flag any item starting before the previous end.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md'] }
    ],
    say: 'Interval questions start with deciding open or closed ends: the Food app\'s offer time slots are half-open so back-to-back slots never overlap, and they wrap past midnight. Merging outlet opening hours is the classic sort-then-sweep.'
  },
  { // meeting rooms
    items: [
      { p: 'kanzpay', k: 'could', h: 'Peak concurrent DB connections',
        x: 'KanzPay has two pg pools of <code>max: 20</code> each, and the Food API had to cut its pool to 10 because the Supabase session pooler caps at 16 clients. "How many connections are in use at the busiest moment?" is meeting rooms: sort query start and end times, sweep, track the peak. That number tells you the pool size you really need.',
        f: ['kanzPay_Backend/src/db/client.ts', 'Food_app_APIs/src/database/db.ts'] },
      { p: 'kanzpay', k: 'could', h: 'Overlapping cron runs',
        x: 'The DB-leased cron gives each run a 20-minute lease. If billing runs long, the next tick can start a second copy. Feeding each job\'s <code>last_started_at</code>/<code>last_finished_at</code> from <code>platform_cron_schedules</code> into a meeting-rooms sweep shows when two copies overlapped.',
        f: ['kanzPay_Backend/src/modules/cron/cron-schedule.service.ts', 'kanzPay_Backend/src/db/app/platform-cron-schedules.ts'] }
    ],
    say: 'Meeting rooms is the events sweep I would use to size a connection pool: in KanzPay and the Food API, the peak number of concurrent queries decides the pool size against Supabase\'s pooler cap.'
  }
]);

U('code-stack-heap', [
  { // stack
    items: [
      { p: 'kanzpay', k: 'used', h: 'Middleware chain unwinds like a stack',
        x: 'Express runs middleware in order (health, CORS, helmet, logging, JSON, decryption, routes), and errors travel back to <code>errorMiddleware</code>. Each <code>next()</code> call goes one level deeper; the response comes back out in reverse, last in first out, which is why the error handler must be registered last.',
        f: ['kanzPay_Backend/src/app.ts', 'kanzPay_Backend/src/common/middlewares/error.middleware.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Walking the error cause chain',
        x: '<code>unwrapDbError</code> follows <code>error.cause</code> up to 4 levels to find the real Postgres code under a DrizzleQueryError. Nested causes form a chain, like a stack of wrappers; the loop with a depth limit avoids infinite loops on a cyclic cause.',
        f: ['kanzPay_Backend/src/common/middlewares/error.middleware.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Undo for the last expense edit',
        x: 'A planned TripFolio "undo last change" in the expense screen is a stack of actions. On the server it becomes a reversing ledger entry (golden rule 1), not a delete.',
        f: ['tripfolio/.claude/rules/money-ledger.md'] }
    ],
    say: 'A stack is most-recent-first: Express middleware unwinds that way, which is why KanzPay\'s error handler is registered last, and our unwrapDbError walks the chain of wrapped causes with a depth limit to find the real Postgres error.'
  },
  { // monotonic stack
    items: [
      { p: 'safegold', k: 'could', h: '"Days since gold was this high"',
        x: 'safegold-service keeps gold price snapshots for trend charts. "For each day, how many days until a higher price?" or "how many days since the price was this high?" is the next-greater / stock-span problem: a monotonic stack over the price series gives every answer in one O(n) pass.',
        f: ['safegold/apps/safegold-service/src/modules/market-data/trend.service.ts'] },
      { p: 'kanzpay', k: 'could', h: 'Smarter gold price alerts',
        x: 'The <code>GOLD_PRICE_ALERTS</code> cron runs every 3 minutes and fetches the rate once per tick. A "price hit a new 30-day high" alert is a stock-span question answered with a monotonic stack over recent snapshots.',
        f: ['kanzPay_Backend/src/modules/buyer-gold-alerts/gold-price-alert.cron.ts'] }
    ],
    say: 'Monotonic stack is my tool for next-greater and stock-span questions; with SafeGold price snapshots it would answer "days since gold was this high" for a price alert in one pass.'
  },
  { // queue
    items: [
      { p: 'safegold', k: 'used', h: 'Outbox claimed oldest first',
        x: 'The safegold outbox worker claims events <code>ORDER BY created_at ASC ... FOR UPDATE SKIP LOCKED</code>: a first-in-first-out queue stored in Postgres, where SKIP LOCKED lets two workers take different rows. KanzPay receives these as webhooks.',
        flow: ['PSP webhook', 'safegold-service', 'outbox_events (FIFO)', 'worker', 'KanzPay /api/webhooks/oxy'],
        f: ['safegold/apps/safegold-service/src/repositories/outbox-events.repository.ts', 'safegold/apps/safegold-service/src/jobs/outbox-worker.job.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Push notifications as a table queue',
        x: 'KanzPay writes a <code>notifications</code> row first, then delivers it. A conditional UPDATE on <code>attempt_count</code> and <code>next_attempt_at</code> claims a row so two callers cannot send the same push.',
        f: ['kanzPay_Backend/src/services/push/notification-outbox.ts'] },
      { p: 'tripfolio', k: 'could', h: 'pg-boss for media and OTP retries',
        x: 'ADR-0003 picks pg-boss (a queue on Postgres) for media processing, PDFs and retries. Today the OTP SMS is fire-and-forget with no retry; a queue job would give retries and a dead-letter view.',
        f: ['tripfolio/docs/adr/0003-fastify-drizzle-postgres.md', 'tripfolio/apps/api/src/auth/auth.ts'] }
    ],
    say: 'Queues are first in, first out: safegold-service\'s outbox is a Postgres table claimed oldest first with SKIP LOCKED, which is how payment events reach KanzPay. In code interviews I use a head index instead of shift, for the same O(1) reason.'
  },
  { // heap
    items: [
      { p: 'tripfolio', k: 'could', h: 'Two max-heaps make settle-up O(n log n)',
        x: 'Greedy settle-up always needs "largest creditor" and "largest debtor". Today <code>settleUp</code> re-sorts both arrays each round. Two max-heaps give those in O(log n): pop both, pay <code>min(c, d)</code>, push back whoever still has a balance.',
        f: ['tripfolio/packages/domain/src/money/settle.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Cron dispatcher: earliest next_run_at first',
        x: 'A scheduler is a priority queue by time. KanzPay keeps it in Postgres: <code>platform_cron_schedules.next_run_at</code> plus <code>WHERE next_run_at &lt;= now ... FOR UPDATE SKIP LOCKED</code>. The database index plays the heap role; in memory you would use a min-heap keyed by next run time.',
        f: ['kanzPay_Backend/src/modules/cron/cron-schedule.service.ts', 'kanzPay_Backend/src/modules/cron/cron-lease.ts'] }
    ],
    say: 'A heap gives the smallest or largest in log n. TripFolio\'s settle-up re-sorts each round, and two max-heaps would make it n log n; KanzPay\'s cron dispatcher is a priority queue by next_run_at, kept in Postgres.'
  },
  { // top K
    items: [
      { p: 'food', k: 'could', h: 'Top 10 dishes or sellers on the admin dashboard',
        x: 'The Food admin shows orders, commissions and settlements. "Top 10 restaurants by gross this week" over a big in-memory list is a size-10 min-heap: O(n log 10). In SQL it is <code>ORDER BY gross DESC LIMIT 10</code> with a suitable index, which is usually the better place to do it.',
        f: ['Food_app_admin/client/src/App.tsx', 'Food_app_APIs/src/modules/payments/services/settlement.service.ts'] },
      { p: 'kanzpay', k: 'could', h: 'Top paying buyers per seller',
        x: 'A seller "top customers" card could come from <code>seller_commission_ledgers</code> grouped by <code>payer_user_id</code> (indexed since migration 0060). Top K by SQL first; a heap only when merging results from several sources, like K-way merging safegold pages.',
        f: ['kanzPay_Backend/src/db/app/seller-commission-ledgers.ts'] }
    ],
    say: 'For top K I keep a min-heap of size K; in production I would push it to SQL with ORDER BY and LIMIT, like a top-buyers card from KanzPay\'s commission ledger grouped by payer.'
  }
]);

U('code-trees-graphs', [
  { // DFS recursion on trees
    items: [
      { p: 'buyer', k: 'used', h: 'Walking a nested translation dictionary',
        x: '<code>readMessage(dict, "auth.otp.title")</code> in the buyer <code>LocaleProvider</code> splits the path and walks one level of the nested dictionary per part; if a branch is missing it returns the key itself. That is walking down a tree along one path, with "missing node" as the base case.',
        f: ['kanzPay_Buyer/components/providers/locale-provider.tsx'] },
      { p: 'food', k: 'used', h: 'Menu categories as a two-level tree',
        x: 'Food menu import resolves a parent category before creating the child, and the code comment says a parent is itself top-level, "which is what stops this from recursing further". A tree with a fixed depth limit is a safe tree: no runaway recursion.',
        f: ['Food_app_APIs/src/modules/menu/services/menu.service.ts'] },
      { p: 'safegold', k: 'used', h: 'Referral chain: buyer → L1 → L2',
        x: 'Referral gold gifts walk up the referral tree: <code>referral_relationships</code> gives the buyer\'s parent (L1), then L1\'s parent (L2). It stops at depth 2 by design. If levels ever became unlimited, the walk would need a visited set because bad data can form a cycle.',
        f: ['safegold/apps/safegold-service/src/services/referrals/referral-earn.service.ts'] }
    ],
    say: 'Tree recursion is "base case for a missing node, then combine children". In KanzPay Buyer the translation lookup walks a nested dictionary one key at a time, and SafeGold\'s referral gifts walk up a fixed two-level parent chain, buyer to L1 to L2.'
  },
  { // BFS
    items: [
      { p: 'safegold', k: 'could', h: 'Referral levels are BFS rings',
        x: 'L1 and L2 referrers are "distance 1 and 2 in the referral graph". For a "how big is my referral network, level by level" screen, BFS from the user over child edges gives each level in order, and marking visited stops a cycle in bad data from looping forever.',
        f: ['safegold/apps/safegold-service/src/services/referrals/referral-earn.service.ts'] },
      { p: 'kanzpay', k: 'could', h: 'Shortest path through the payment state machine',
        x: 'Payment request states CREATED → NOTIFIED → PAYMENT_INITIATED → PAID / FAILED / EXPIRED / SPLITTED form a small directed graph. BFS from a state answers "can a request get from here to PAID, and in how few steps?", which is a quick way to test that a late webhook cannot move a PAID request backwards.',
        f: ['kanzPay_Backend/src/db/app/enums.ts'] },
      { p: 'food', k: 'could', h: 'Nearest free driver by road steps',
        x: 'Food dispatch offers an order to drivers. On a grid or road graph without weights, BFS from the restaurant finds drivers in rings of distance. With real distances you need Dijkstra, or in practice a geo query.',
        f: ['Food_app_APIs/src/modules/orders/services/dispatch.service.ts'] }
    ],
    say: 'BFS goes ring by ring, so the first hit is the shortest path in steps. SafeGold\'s L1 and L2 referrers are rings one and two of the referral graph, and BFS over KanzPay\'s payment-request states is a neat way to prove a PAID request cannot go backwards.'
  },
  { // islands / components
    items: [
      { p: 'tripfolio', k: 'could', h: 'Zero-sum groups in settle-up',
        x: 'Exact minimum settle-up equals n minus the largest number of groups whose balances sum to zero. Each such group settles internally. Thinking of members as nodes and planned transfers as edges, each group is a connected component, so the number of transfers is "nodes − components".',
        f: ['tripfolio/packages/domain/src/money/settle.ts'] },
      { p: 'kanzpay', k: 'could', h: 'Finding linked duplicate accounts',
        x: 'KYC already flags near-duplicate ID images (<code>areVisuallyNearDuplicate</code>). If accounts sharing a phone, device id or Emirates ID are edges, each connected component is "probably one person". Flood-fill with BFS or union-find counts and lists those clusters for the AML review.',
        f: ['kanzPay_Backend/src/services/kyc/kyc-image-compare.ts'] }
    ],
    say: 'Counting islands is counting connected components. In TripFolio the minimum number of settle-up transfers is members minus zero-sum groups, and in KanzPay accounts linked by shared phone or ID would form components worth reviewing for fraud.'
  },
  { // topological sort
    items: [
      { p: 'kanzpay', k: 'used', h: 'Three-repo release order written down',
        x: 'The 0061 release runbook has a dependency table: migration 0061 needs 0060; kanzPay_Backend ships first; Food_app_admin needs 0061; safegold ships last because it needs KanzPay live. The note explains why: if SafeGold ships first, old KanzPay ignores <code>commission.accrue</code>, SafeGold marks it delivered, and the commission is never recorded. That is a topological order done by hand.',
        flow: ['0060', '0061', 'kanzPay_Backend', 'Food_app_admin', 'safegold'],
        f: ['kanzPay_Backend/docs/migrations/0061-seller-settlement-app-source.md'] },
      { p: 'kanzpay', k: 'fix', h: 'Duplicate migration numbers blur the order',
        x: 'The drizzle folder has two <code>0005_*</code>, two <code>0006_*</code>, two <code>0046_*</code> files, and most later migrations are applied by scripts. Migration order is a topological sort; duplicates make the order depend on file name sorting. One runner with one ordered history per database fixes it.',
        f: ['kanzPay_Backend/drizzle/0005_friendly_mantis.sql', 'kanzPay_Backend/drizzle/0005_otp_verifications_ensure_phone_column.sql'] },
      { p: 'kanzpay', k: 'used', h: 'Breaking an import cycle with lazy import',
        x: 'Seller, webhook and push modules import each other. <code>oxy-webhook.service.ts</code> uses about 14 <code>await import(...)</code> calls so the cycle is resolved at call time. A module graph with a cycle has no topological order, which is why Node can hand you a half-initialised module. Long term, move shared code down a layer so the graph is acyclic.',
        f: ['kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts'] }
    ],
    say: 'Topological sort is real release work for me: the KanzPay 0061 release needed 0060, then KanzPay, then the admin, then SafeGold, because shipping SafeGold first would have silently dropped commission events. And our lazy imports exist because the module graph has a cycle.'
  },
  { // union-find
    items: [
      { p: 'tripfolio', k: 'could', h: 'Account linking as union-find',
        x: 'TripFolio links Google and phone logins to one user, with the verified phone as the canonical identity, and refuses linking when the phone belongs to another account. If merging were ever allowed, union-find over "same phone" and "same Google sub" edges would group logins into people; a <code>union</code> returning false means "already the same person".',
        f: ['tripfolio/docs/adr/0013-better-auth.md', 'tripfolio/packages/db/migrations/0001_auth_constraints.sql'] },
      { p: 'safegold', k: 'could', h: 'Split-bill groups',
        x: 'safegold-service has split payment groups. If friends can merge two split groups, union-find answers "are these two people in the same bill?" in near O(1) after path compression.',
        f: ['safegold/apps/safegold-service/src/services/split-payment-group.service.ts'] }
    ],
    say: 'Union-find answers "are these connected?" quickly. TripFolio\'s account linking is that problem in identity form, with the verified phone as the group leader; today we refuse merges, but union-find is how I would group linked logins if we allowed them.'
  }
]);

U('code-dp', [
  { // what DP is
    items: [
      { p: 'kanzpay', k: 'used', h: 'Memoisation in production: the TTL cache',
        x: 'DP is "solve once, write it down". <code>loadWithCoalescedTtlCache</code> is memoisation for API calls: the answer for a key (seller home, POS list, plans) is stored in memory and Redis for a TTL, so repeated questions do not recompute it. The difference from DP: real data changes, so the memo needs expiry.',
        f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts'] },
      { p: 'tripfolio', k: 'used', h: 'A tiny memo table for currency exponents',
        x: '<code>money.ts</code> keeps <code>exponentCache = new Map()</code> so the number of decimal places per currency is computed once. Small, but it is the memo step of DP.',
        f: ['tripfolio/packages/domain/src/money/money.ts'] }
    ],
    say: 'DP is recursion plus a memo. I use the memo idea daily: KanzPay\'s two-level TTL cache memoises expensive SafeGold-backed reads, and TripFolio caches currency exponents in a Map.'
  },
  { // climbing stairs
    items: [
      { p: 'tripfolio', k: 'could', h: 'Count the ways to split an amount',
        x: 'Climbing stairs is "ways(n) = ways(n − 1) + ways(n − 2)". The same counting shape appears in "how many ways can these coins or notes make ₹500", a fun check for a TripFolio cash-settlement helper. Plain recursion explodes; memo or a loop of the last values makes it linear.',
        f: ['tripfolio/packages/domain/src/money/split.ts'] },
      { p: 'buyer', k: 'used', h: 'Only keep what the next step needs',
        x: 'The O(1)-space trick (keep only the last two values) is the same mindset as the buyer refresh flow: one module-level <code>inFlightRefresh</code> promise and a short reuse window, not a history of every refresh.',
        f: ['kanzPay_Buyer/lib/auth/refresh-access-token.ts'] }
    ],
    say: 'For climbing stairs I go recursion, then memo, then a loop that keeps only the last two values. I like the same "keep only what the next step needs" idea in KanzPay Buyer\'s single in-flight refresh promise.'
  },
  { // house robber
    items: [
      { p: 'food', k: 'could', h: 'Take or skip: choosing non-stackable offers',
        x: 'Today <code>OfferSelectionService</code> picks the best-ranked winner and adds stackable offers greedily. If some pairs of offers could not combine, "pick a set of compatible offers with the biggest saving" is take-or-skip DP: for each offer, best(take it + best of compatible rest, skip it). Greedy can miss the best combination.',
        f: ['Food_app_APIs/src/modules/offers/services/offer-selection.service.ts'] },
      { p: 'kanzpay', k: 'could', h: 'Payout days without back-to-back runs',
        x: 'If a bank rule said "no payouts on two consecutive days", choosing which days to pay out to move the most money is literally house robber over the daily custody balances.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] }
    ],
    say: 'House robber is take-or-skip. In the Food app\'s offer engine, choosing the best set of offers that are allowed to combine is that shape; greedy picking can miss the best combination, while DP checks both choices at each offer.'
  },
  { // coin change
    items: [
      { p: 'safegold', k: 'could', h: 'Fewest gold bars for a delivery',
        x: 'Physical gold delivery lists bar and coin products of different weights from SafeGold (<code>getGoldProducts</code>). "Deliver N grams using the fewest bars" is coin change: <code>fewest[g] = min over bar sizes of fewest[g − bar] + 1</code>. Greedy (biggest bar first) fails for some size sets, DP never does.',
        f: ['safegold/packages/safegold-sdk/src/clients/SafeGoldDeliveryClient.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Chunking a payout under a ceiling is the easy greedy case',
        x: 'Custody payouts cap at 50,000 AED per payout (<code>MAX_CUSTODY_PAYOUT_AED</code>, the UAE Open Finance single-payment ceiling). With one coin size, greedy chunks are optimal. Point it out to show you know when greedy is safe and when coin change needs DP.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] }
    ],
    say: 'Coin change is fewest[a] = min of fewest[a − coin] + 1. A real fit is the fewest SafeGold bars for a physical delivery; KanzPay\'s 50,000 AED payout ceiling is the opposite case, one coin size, where greedy is already optimal.'
  },
  { // approach a new DP
    items: [
      { p: 'tripfolio', k: 'could', h: 'Exact minimum settle-up with bitmask DP',
        x: 'TripFolio\'s rule says settle-up should minimise transfers, but greedy is not minimal: balances A +8, B +6, C +4, D −11, E −4, F −3 give 5 greedy transfers, while 4 is possible. State: <code>dp[mask]</code> = most zero-sum groups using the members in <code>mask</code>. Choice: add one more member. Answer: n − dp[all]. O(2^n · n) is fine for trips of up to ~15 people; keep greedy as the fallback for bigger groups.',
        f: ['tripfolio/packages/domain/src/money/settle.ts', 'tripfolio/.claude/rules/money-ledger.md'] },
      { p: 'tripfolio', k: 'used', h: 'State it in words before code',
        x: 'The <code>allocate</code> doc and the settle-up doc both describe the state and guarantees in plain words first (largest remainder, ties to lower index; at most n − 1 transfers). That is the DP interview habit: say the state, the choices, the base case, then code.',
        f: ['tripfolio/packages/domain/src/money/split.ts', 'tripfolio/packages/domain/src/money/settle.ts'] }
    ],
    say: 'For a new DP I state the state in a sentence first. My real example is TripFolio\'s settle-up: greedy gives 5 transfers where 4 are possible, and a bitmask DP over zero-sum groups finds the true minimum for trip-sized groups, with greedy as the fallback.'
  }
]);

U('career-story', [
  { // 90-second intro
    items: [
      { p: 'kanzpay', k: 'used', h: 'The money side of KanzPay is the headline',
        x: 'What to say you own, in plain words: the merchant side of payments in kanzPay_Backend. The commission engine prices each sale, <code>payment.success</code> webhooks from safegold-service write an idempotent commission ledger and a custody book, a daily cron bills sellers, and custody payouts go to seller IBANs via Lean through safegold-service.',
        flow: ['Buyer pays (PSP)', 'safegold-service', 'webhook', 'KanzPay ledgers', 'Lean payout'],
        f: ['kanzPay_Backend/src/modules/seller/commission-engine.service.ts', 'kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts', 'kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
      { p: 'safegold', k: 'used', h: 'Gateways live in safegold-service',
        x: 'Card and bank gateways (N-Genius, MBME, Lean, TrySpare, VaultsPay), payment requests and sessions live in safegold-service, behind ports like <code>CheckoutGatewayPort</code> and a <code>GatewayResolver</code>. Say clearly which parts you built yourself; only claim an integration if you can explain its adapter and flow.',
        f: ['safegold/apps/safegold-service/src/payment-gateways/contracts.ts', 'safegold/apps/safegold-service/src/payment-gateways/gateway-resolver.ts'] },
      { p: 'food', k: 'used', h: 'Second line: the Fooyum platform',
        x: 'Fooyum adds range: real-time orders over Socket.IO rooms for buyer, seller and driver apps, and an offers engine with race-safe usage caps.',
        f: ['Food_app_APIs/src/shared/services/socket.ts', 'Food_app_APIs/src/modules/offers/offers.usage.repository.ts'] }
    ],
    say: 'I am a backend-heavy full-stack engineer with about four and a half years of experience. At Mobcoder I work on KanzPay, a UAE fintech: I own the merchant money side, commission ledgers, webhooks from our payment service and seller payouts, plus integrations, and I built real-time order flows for the Fooyum food platform. Before that, at Vivo, I built async AWS ingestion with Lambda and SQS for a compliance platform. I am strongest on systems that stay correct when third parties fail or retry.'
  },
  { // story cards
    items: [
      { p: 'kanzpay', k: 'used', h: 'Card: idempotent webhook accrual',
        x: 'Problem: SafeGold\'s outbox can deliver <code>payment.success</code> twice. Design: one ledger row per payment request, <code>origin_payment_request_id</code> unique, <code>ON CONFLICT DO NOTHING</code>, then later steps still run on a duplicate. Failure case: business errors are rethrown so the webhook returns non-2xx and SafeGold retries (KZ-FLOW-001). Result: redelivery is safe.',
        f: ['kanzPay_Backend/src/modules/seller/commission-accrual.service.ts', 'kanzPay_Backend/src/db/app/seller-commission-ledgers.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Correct the "minor-unit ledger" wording yourself',
        x: 'The resume says "minor-unit commission ledgers", but kanzPay_Backend stores AED in <code>numeric(12,2)</code> and computes with JS floats and <code>toFixed</code>. Only the wire from safegold is integer fils. Say it before they find it: "storage is numeric AED; amounts arrive as fils; the next step is integer fils or a decimal library end to end."',
        f: ['kanzPay_Backend/src/modules/seller/commission-engine.service.ts', 'kanzPay_Backend/src/db/app/seller-commission-ledgers.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Know the weak spots in your own flagship',
        x: 'A strong card names two failure cases honestly. For custody payouts: a timeout from the Lean payout call is marked FAILED and retried with a new key, which can pay twice; the fix is an UNKNOWN state, reconcile by <code>clientReferenceId</code>, and reuse the key. Also the SafeGold webhook HMAC has no timestamp, so replay protection is a next step.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts', 'kanzPay_Backend/src/common/hmac-sha256.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Card: built vs planned, said plainly',
        x: 'TripFolio built: Fastify + Better Auth, OTP abuse guard with advisory locks, HMAC-hashed OTPs, bigint money maths with property tests. Planned only: trips, expenses, ledger, media, the Expo app. Saying the split clearly is more convincing than over-claiming.',
        f: ['tripfolio/docs/HANDOFF.md', 'tripfolio/packages/domain/src/money/money.test.ts'] }
    ],
    say: 'Each story card has the problem, my part, the design, a rejected option and two failure cases. For KanzPay I also correct my own resume wording: amounts arrive as integer fils but we store numeric AED and compute in floats, and moving to integer fils is the fix I would make first. For the Vivo "80% faster" claim I explain exactly how it was measured or I soften it.'
  },
  { // behavioural
    items: [
      { p: 'safegold', k: 'used', h: 'Incident: nginx 502/504 under load',
        x: 'Symptom: KanzPay saw HTML 504s from safegold-service. Root causes: outbox and crons shared the API event loop and DB pool, and an unscoped guest payment-request query could full-scan. Fixes: PM2 split into API and worker roles (<code>PROCESS_ROLE</code>), statement timeout, per-event outbox timeout, the query scoped by payer, an event-loop lag probe and a 504 runbook.',
        f: ['safegold/apps/safegold-service/docs/ops-pinpoint-504.md', 'safegold/ecosystem.config.cjs', 'safegold/CHANGELOG.md'] },
      { p: 'food', k: 'used', h: 'Disagreement settled with data',
        x: 'The commission fallback formula reproduced none of 12 real ledger rows, so it is only used when an order has no stored commission, and the legacy 18% tax default was kept because changing it would change charges. "I tested it against real rows" beats opinions.',
        f: ['Food_app_APIs/src/modules/payments/services/commission-math.ts'] },
      { p: 'auth', k: 'used', h: 'A mistake and what changed: bcrypt 72 bytes',
        x: 'Refresh tokens were hashed with bcrypt, which only reads the first 72 bytes. Every refresh JWT for a user shared those bytes, so one hash matched all of them and rotation did nothing. Fix: SHA-256 for high-entropy tokens, plus a 60-second grace window for parallel refreshes. Lesson: know your primitive\'s limits.',
        f: ['oxy-auth/src/services/session-service.ts'] }
    ],
    say: 'My incident story is the safegold-service 504s: the outbox and crons shared the API event loop and pool, so I split API and worker processes, added statement and outbox timeouts and a runbook. My mistake story is the bcrypt 72-byte truncation that made refresh rotation a no-op in oxy-auth, fixed by hashing with SHA-256.'
  }
]);

U('career-lead', [
  { // led a team?
    items: [
      { p: 'kanzpay', k: 'used', h: 'Technical lead of a cross-repo release',
        x: 'Honest answer: not a people manager. Concrete technical leadership: the Fooyum seller commission release (0061) touched three repos and three teams. The runbook has the migration checks, a deploy-order table, env checks and rollback notes, so anyone could run it per environment.',
        f: ['kanzPay_Backend/docs/migrations/0061-seller-settlement-app-source.md'] },
      { p: 'kanzpay', k: 'used', h: 'Handover docs for the Flutter team',
        x: 'Seller-app features shipped with handover docs for the Flutter developers, for example gateway routing and KYC/AML flows, so the mobile team could build in parallel against a written contract.',
        f: ['kanzPay_Backend/docs/seller-flutter-gateway-routing.md', 'kanzPay_Backend/docs/seller-kyc-aml-flutter.md'] }
    ],
    say: 'I have not managed people, but I lead features technically: for the KanzPay Fooyum commission release I wrote the runbook across three repos with deploy order and rollback, and I write handover docs so the Flutter team can build in parallel.'
  },
  { // distributing work, reviews, delivery
    items: [
      { p: 'kanzpay', k: 'used', h: 'A review turned into a phased plan',
        x: 'The CRITICS document is a 27-item issue registry with priorities, a five-phase hardening plan and a "Two-Developer Sprint Allocation". Many items are now fixed in code (cron leases, locked recovery, timing-safe HMAC, IBAN encryption, ledger indexes). That is how you show work distribution: small, prioritised items with owners.',
        f: ['kanzPay_Backend/docs/CRITICS IMPLEMENTATION SUGGECTION.md'] },
      { p: 'kanzpay', k: 'used', h: 'API contract kept in sync for other teams',
        x: 'A repo rule keeps the OpenAPI document and <code>docs/api-endpoints.*</code> in sync with code, so the buyer, seller and admin teams always have a current contract (182 method+path pairs).',
        f: ['kanzPay_Backend/docs/api-endpoints.md'] },
      { p: 'tripfolio', k: 'used', h: 'A written review checklist and gates',
        x: 'TripFolio has a <code>/pre-pr</code> command: typecheck, test, then a QA reviewer and a security reviewer, and a Conventional Commit PR draft. CI enforces the branch order development → staging → main. The same habits work with human reviewers.',
        f: ['tripfolio/.claude/commands/pre-pr.md', 'tripfolio/.github/workflows/ci.yml'] },
      { p: 'kanzpay', k: 'fix', h: 'CI runs no tests',
        x: 'kanzPay_Backend has 11 Jest files and many selfcheck scripts, but the deploy workflow builds and ships without running them. A lead would add a test + typecheck job before the image is pushed.',
        f: ['kanzPay_Backend/.github/workflows/development.yml', 'kanzPay_Backend/jest.config.js'] }
    ],
    say: 'I break work into small prioritised items, like the KanzPay review registry with a phased plan, keep the API contract in sync so teams work in parallel, and use review gates; one thing I would push next is running our existing tests in CI before deploy.'
  },
  { // ownership of decisions
    items: [
      { p: 'tripfolio', k: 'used', h: 'Switched auth providers and kept the record',
        x: 'ADR-0009 chose Firebase Auth; ADR-0013 replaced it with Better Auth inside the API, for cost (per-SMS billing, a second identity system) and control over OTP abuse policy. The old ADR stays, marked superseded, so the history is honest.',
        f: ['tripfolio/docs/adr/0009-auth-firebase.md', 'tripfolio/docs/adr/0013-better-auth.md'] },
      { p: 'safegold', k: 'used', h: 'Card failover with a shadow mode',
        x: 'The card gateway failover design opens a circuit breaker after 3 transport failures in 3 minutes and closes after 3 good probes. It ships in shadow mode first (<code>CARD_FAILOVER_ENABLED=false</code> records what it would have done) because moving a card from MBME to N-Genius changes where the money lands. Owning a decision includes a safe rollout.',
        f: ['kanzPay_Backend/docs/seller-gateway-failover.md', 'safegold/apps/safegold-service/src/services/psp-health.service.ts'] }
    ],
    say: 'For ownership I talk about the card failover design: I documented the breaker rules, chose a shadow mode first because switching MBME to N-Genius changes funds routing, and recorded every routing decision on the session. In TripFolio I switched from Firebase to Better Auth and kept both ADRs.'
  }
]);

U('career-ai', [
  { // why models make things up
    items: [
      { p: 'kanzpay', k: 'used', h: 'OCR of Emirates ID and passports with OpenAI',
        x: 'KanzPay KYC sends ID images to an OpenAI vision model and asks for name, date of birth and nationality. A model can misread a digit or invent a field when the photo is blurry. That is why the result is never trusted alone: it is checked against the profile name, a minimum age, a face match and AML screening.',
        f: ['kanzPay_Backend/src/services/openai/emirates-id-openai.service.ts', 'kanzPay_Backend/src/services/kyc/name-match.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'AI coding agents also leave things behind',
        x: 'An AI debugging session left <code>agentDebugEidLog</code> ("#region agent log") in KYC code, still called from the seller KYC flow and posting debug data to a local port. Lesson for interviews: AI output, including code, must be reviewed; delete leftover instrumentation.',
        f: ['kanzPay_Backend/src/services/kyc/emirates-id-debug-log.ts'] }
    ],
    say: 'Models produce fluent guesses when grounding is weak; in KanzPay KYC the OCR result from the vision model is never trusted alone. I have also seen an AI coding agent leave debug logging in KYC code, so I review AI output the same way I review a teammate\'s.'
  },
  { // layers
    items: [
      { p: 'food', k: 'used', h: 'Strict JSON schema plus Zod for menu scans',
        x: 'Fooyum menu scanning turns PDFs into images, asks OpenAI with <code>temperature: 0</code> and <code>response_format: json_schema</code> with <code>strict: true</code>, then validates again with <code>menuExtractionSchema.safeParse</code>. Bad output throws instead of creating a wrong menu.',
        flow: ['Menu PDF', 'pdf-to-images', 'OpenAI (strict schema)', 'Zod safeParse', 'Draft menu in Redis'],
        f: ['Food_app_APIs/src/shared/services/openai-service.ts', 'Food_app_APIs/src/shared/services/pdf-to-images.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Constrain, validate, then cross-check with thresholds',
        x: 'KanzPay KYC uses <code>response_format: json_object</code> with a low temperature, validates the answer with a Zod schema, and then applies deterministic checks: token-overlap name match with pass/borderline thresholds and a face-match confidence threshold (<code>OPENAI_FACE_MATCH_THRESHOLD</code>). For the seller Emirates ID, a borderline name goes to <code>pending_review</code> (a human) instead of auto-passing; the business-document checks still treat borderline as a pass, which is worth tightening.',
        f: ['kanzPay_Backend/src/services/openai/openai-client.ts', 'kanzPay_Backend/src/services/kyc/face-match.ts', 'kanzPay_Backend/src/modules/seller-kyc/seller-kyc.service.ts', 'kanzPay_Backend/src/services/kyc/seller-business-verification.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Grounded, verified AI in the dev workflow',
        x: 'TripFolio grounds coding agents in a code knowledge graph (graphify) and path-scoped rules, and its security-reviewer agent must "report only verified findings" with file:line. Six real issues were found and each was fixed with a regression test, which is "verify before you trust".',
        f: ['tripfolio/.claude/agents/security-reviewer.md', 'tripfolio/docs/HANDOFF.md', 'tripfolio/CLAUDE.md'] },
      { p: 'kanzpay', k: 'could', h: 'A small eval set for KYC OCR',
        x: 'Missing layer: measurement. A labelled set of sample ID images (test data only, no customer data) run on every prompt or model change would show the field error rate, so a regression is caught before production.',
        f: ['kanzPay_Backend/src/services/openai/emirates-id-openai.service.ts'] }
    ],
    say: 'My layers are ground, constrain, verify and measure: the Fooyum menu scan uses a strict JSON schema plus Zod validation, KanzPay KYC cross-checks OCR with deterministic name and face thresholds and sends borderline seller ID names to manual review, and what I would add is a labelled eval set to catch regressions.'
  }
]);

UL('bsearch', {
  items: [
    { p: 'kanzpay', k: 'could', h: 'Find the rounding band in log n',
      x: 'KanzPay picks a gold rounding band by walking bands sorted by <code>minTxnAed</code>. With many tiers, binary search for the first band above the amount, then step back one, is the same answer in O(log n).',
      f: ['kanzPay_Backend/src/modules/seller/commission-engine.service.ts'] },
    { p: 'safegold', k: 'could', h: 'Price at a moment from sorted snapshots',
      x: 'Gold rate snapshots are stored in time order. "Which price was live at 10:42?" is "the last snapshot at or before 10:42": run the lab with a missing target to see where the insert point lands; that insert point minus one is the answer.',
      f: ['safegold/apps/safegold-service/src/modules/market-data/rate-snapshot.repository.ts'] }
  ],
  say: 'The insert point the lab shows for a missing number is exactly what I need for lookups like KanzPay\'s rounding band or SafeGold\'s price at a past moment: the last item at or below the target.'
});

UL('bfs', {
  items: [
    { p: 'safegold', k: 'could', h: 'Referral levels are BFS rings',
      x: 'SafeGold referral gifts pay L1 and L2 referrers: rings one and two from the buyer. Watching BFS spread ring by ring in the lab is the same picture.',
      f: ['safegold/apps/safegold-service/src/services/referrals/referral-earn.service.ts'] },
    { p: 'food', k: 'could', h: 'Nearest driver on a grid',
      x: 'Food dispatch offers orders to drivers. On an unweighted grid, BFS from the restaurant reaches the closest driver first; DFS may find a far one first. For real roads use distances (Dijkstra or a geo index).',
      f: ['Food_app_APIs/src/modules/orders/services/dispatch.service.ts'] }
  ],
  say: 'BFS finds the shortest path in steps, like SafeGold\'s L1 and L2 referral rings or the nearest driver on a grid for Fooyum dispatch; DFS only finds some path.'
});
