/* Mobile Engineering Hub: lesson data. Rendered by shared/course.js.
   Code samples use the src`` tag below so Dart/Kotlin/Swift can be pasted as-is:
   escape only `${` as `\${` and a backtick as \` inside a sample. */
function src(s) {
  var t = s.raw.join('').replace(/\\(\$\{|`)/g, '$1').replace(/^\n/, '').replace(/\s+$/, '');
  var lines = t.split('\n'), ind = Math.min.apply(null, lines.filter(function (l) { return l.trim(); }).map(function (l) { return l.match(/^ */)[0].length; }));
  return lines.map(function (l) { return l.slice(ind); }).join('\n');
}
window.COURSE = {
  title: 'Mobile Engineering Hub',
  kicker: 'Android, iOS, Flutter and cross-platform, from basics to senior',
  intro: 'A path from your first Kotlin, Dart and Swift variable to senior interviews. Start with the Basics modules (language fundamentals, Android and Flutter basics), move to Intermediate (internals, state, threads, storage, performance, networking), then Senior (plugins and SDKs, payments, security, system design, case studies). It covers how Android and iOS work underneath, Flutter and Dart in depth, state, threads, storage, performance, networking, native plugins, hardware, payments, security, release engineering, AI, a full technology comparison, design patterns and interview rounds. Every lesson has a plain-language picture, the exact rules, Kotlin, Swift and Dart code where they apply, the line to say in an interview, the classic mistake, and a quiz.',
  modules: [
    { id: 'kotlin-basics', title: 'Kotlin fundamentals', blurb: 'Basics. Variables and types, null safety, loops and conditions, collections, functions and classes: which one to use and when.' },
    { id: 'dart-basics', title: 'Dart fundamentals', blurb: 'Basics. var, final, const and late, null safety, every loop, collections, functions, classes and first async code.' },
    { id: 'swift-basics', title: 'Swift fundamentals', blurb: 'Basics. let and var, optionals, loops, collections, structs versus classes, enums and protocols.' },
    { id: 'android-basics', title: 'Android basics', blurb: 'Basics. Project structure, the four components and Intents, layouts and Compose, navigation, lists and resources.' },
    { id: 'flutter-basics', title: 'Flutter basics', blurb: 'Basics. Project and tooling, widgets, layout, the StatefulWidget lifecycle, navigation, forms, HTTP and JSON, assets and themes.' },
    { id: 'platforms', title: 'How Android and iOS work', blurb: 'Intermediate. The operating systems under your app: layers, processes, lifecycles and the main thread.' },
    { id: 'flutter', title: 'Flutter and Dart internals', blurb: 'Intermediate. Three trees, the rendering pipeline, the event loop, isolates and rebuild control.' },
    { id: 'state', title: 'State management', blurb: 'Intermediate. setState, Provider, Riverpod, Bloc and Cubit, ViewModel and StateFlow, SwiftUI observation: what each is for.' },
    { id: 'concurrency', title: 'Threads, async and callbacks', blurb: 'Intermediate. Coroutines, Swift concurrency, Dart futures and streams, and turning callback APIs into clean async code.' },
    { id: 'data', title: 'Local data, caching and offline', blurb: 'Intermediate. Choosing storage, Room and SQLite, caching strategies, offline-first sync and database tuning.' },
    { id: 'perf', title: 'Performance, memory and battery', blurb: 'Intermediate to senior. Garbage collection versus ARC, leaks, frame budgets, CPU and battery, lists and images.' },
    { id: 'ui', title: 'Responsive UI and languages', blurb: 'Intermediate. Layouts that work from a small phone to a desktop window, and multilingual and RTL support.' },
    { id: 'network', title: 'Networking and real-time', blurb: 'Intermediate to senior. HTTP clients and interceptors, token refresh, WebSocket and Socket.IO lifecycles, failure handling.' },
    { id: 'native', title: 'Native code, plugins and SDKs', blurb: 'Senior. Platform channels, writing plugins, shipping SDKs, platform fallbacks and third-party libraries.' },
    { id: 'device', title: 'Permissions, hardware and background', blurb: 'Intermediate to senior. Runtime permissions, location, NFC, background and foreground work, and push notifications.' },
    { id: 'payments', title: 'Payments and subscriptions', blurb: 'Senior. Payment gateways and callbacks done safely, and in-app purchases and subscriptions on both stores.' },
    { id: 'security', title: 'Secrets and security', blurb: 'Senior. .env files and what is really secret, secure storage, and hardening an app.' },
    { id: 'release', title: 'Build, release and upkeep', blurb: 'Intermediate. Flavors and build variants, signing on both stores, crash reporting and keeping up with version changes.' },
    { id: 'testing', title: 'Testing and code quality', blurb: 'Intermediate. Unit, widget and integration tests in Flutter, JUnit and MockK on Android, XCTest and Swift Testing on iOS.' },
    { id: 'devops', title: 'Git, CI/CD and teamwork', blurb: 'Intermediate. Git branching, GitHub Actions and Fastlane pipelines, store releases, and how Agile/Scrum teams work.' },
    { id: 'backend', title: 'Backend basics for mobile developers', blurb: 'Basics to intermediate. REST and JSON, small APIs in Node.js and Spring Boot, SQL (MySQL, Oracle) and MongoDB.' },
    { id: 'ai', title: 'AI in mobile apps', blurb: 'Intermediate. Cloud and on-device models, streaming, cost and privacy.' },
    { id: 'compare', title: 'Choosing a technology', blurb: 'Intermediate. Flutter, Kotlin, Swift, React Native, Capacitor and Next.js side by side, with when to pick each.' },
    { id: 'patterns', title: 'Design patterns in apps', blurb: 'Intermediate. Factory, Singleton and DI, Repository and Adapter, Observer and Strategy, with real mobile uses.' },
    { id: 'interview', title: 'LLD, HLD and system design', blurb: 'Senior. How to run low-level and high-level design rounds for mobile, with worked designs.' },
    { id: 'cases', title: 'Case studies from real apps', blurb: 'Senior. Patterns taken from five production apps (names removed): what they do, why, and what to copy.' }
  ],
  lessons: []
};
var L = window.COURSE.lessons;

/* ========== 1. How Android and iOS work ========== */
L.push({
  id: 'android-architecture', module: 'platforms', title: 'Android under the hood: the platform stack',
  why: 'Interviewers ask "what happens when you tap an app icon?" to see whether you know what is below your code: processes, the runtime and the system services you talk to.',
  minutes: 12, level: 'Core',
  eli5: 'Android is a building. The <b>Linux kernel</b> is the foundation and wiring, the <b>hardware layer</b> is the plugs that fit each brand of appliance, the <b>runtime</b> is the electricity your app runs on, the <b>framework</b> is the reception desk you ask for things (a camera, a notification), and your app is one flat with its own lock.',
  points: [
    'Layers from bottom up: <b>Linux kernel</b> (processes, memory, drivers, security), <b>HAL</b> (hardware abstraction for camera, sensors, audio), <b>native libraries</b> and the <b>Android Runtime (ART)</b>, the <b>Java/Kotlin API framework</b> (ActivityManager, PackageManager, WindowManager, NotificationManager), then <b>apps</b>.',
    'Every app runs in <b>its own Linux process with its own user id</b>. That is the sandbox: one app cannot read another\'s files unless it is shared through a ContentProvider, a FileProvider or an Intent.',
    'New app processes are forked from <b>Zygote</b>, a process that has already loaded the framework classes, so start-up skips that work.',
    'Apps talk to system services in other processes through <b>Binder</b>, Android\'s inter-process call mechanism. <code>getSystemService()</code> hands you a proxy; each call crosses a process boundary.',
    'ART runs your Kotlin compiled to <b>DEX</b> bytecode. It mixes ahead-of-time compilation (guided by profiles, including Baseline Profiles you can ship) with JIT, and uses a garbage collector.',
    'The system, not your app, decides when your process lives or dies. Low on memory, it kills background processes by priority, which is why <b>process death</b> is a normal event you must handle.'
  ],
  code: [
    { label: 'Kotlin', lang: 'kotlin', note: 'Each system service call is a Binder IPC into a system process. Do not call them in tight loops on the main thread.', code: src`
      class MainActivity : ComponentActivity() {
          override fun onCreate(savedInstanceState: Bundle?) {
              super.onCreate(savedInstanceState)
              // A proxy to a service living in system_server
              val am = getSystemService(ActivityManager::class.java)
              val info = ActivityManager.MemoryInfo()
              am.getMemoryInfo(info)          // one Binder call
              Log.d("Mem", "low memory: \${info.lowMemory}, my pid: \${android.os.Process.myPid()}")
          }
      }` }
  ],
  say: 'Android is Linux underneath: each app is a separate process with its own user id, forked from Zygote and running on ART. My code reaches the camera, notifications or windows by calling system services over Binder, and because the system can kill my process at any time I design for process death.',
  trap: 'Thinking "the app is closed" means the process is gone, or that a running process means your Activity is alive. Process and Activity lifetimes are different things.',
  tryit: 'Run <code>adb shell ps -A | grep zygote</code> and then <code>adb shell ps -A | grep &lt;your.package&gt;</code>: your app\'s parent process id is Zygote\'s.',
  visual: null,
  iq: 'What happens, layer by layer, between tapping an app icon and seeing the first frame?',
  quiz: [
    ['How is one Android app kept from reading another app\'s private files?', ['File names are random', 'Each app runs as its own Linux user in its own process', 'ART encrypts every file', 'Google Play checks it'], 1, 'The sandbox is the Linux user and process separation; sharing has to go through explicit channels like ContentProvider or FileProvider.'],
    ['Why are new app processes forked from Zygote?', ['To share the same memory forever', 'Framework classes are already loaded, so start-up is faster', 'Zygote is the only process allowed to use the network', 'It is required for Kotlin'], 1, 'Forking a warmed-up process avoids loading and initialising the framework for every app.'],
    ['What does Binder do?', ['Draws the UI', 'Inter-process calls between apps and system services', 'Compiles Kotlin', 'Stores preferences'], 1, 'getSystemService returns proxies; calls go over Binder to services in other processes.']
  ],
  res: [['Android platform architecture', 'https://developer.android.com/guide/platform'], ['Processes and app lifecycle', 'https://developer.android.com/guide/components/activities/process-lifecycle']]
}, {
  id: 'ios-architecture', module: 'platforms', title: 'iOS under the hood: layers, sandbox and ARC',
  why: 'iOS rules differ sharply from Android (strict background limits, no garbage collector, one process per app with no forking). Cross-platform developers get caught out by these.',
  minutes: 11, level: 'Core',
  eli5: 'iOS is a strict hotel. Each guest (app) gets one locked room (the <b>sandbox</b>). Housekeeping decides when you may stay awake at night (background limits). And instead of a cleaner sweeping up later (garbage collection), every object keeps a count of who is holding it and throws itself out the moment the count hits zero (<b>ARC</b>).',
  points: [
    'Layers: <b>Core OS</b> (Darwin/XNU kernel, security, drivers), <b>Core Services</b> (Foundation, networking, Core Data, Core Location), <b>Media</b> (Core Animation, Metal, AVFoundation), <b>Cocoa Touch</b> (UIKit, SwiftUI, notifications).',
    'Each app lives in a <b>sandbox container</b> (Documents, Library, tmp). Access outside it needs an entitlement, a system picker or a user permission prompt with a usage string in Info.plist.',
    'Memory is managed by <b>Automatic Reference Counting</b>: the compiler inserts retain and release, objects are freed deterministically at zero, and <b>retain cycles</b> leak because nothing ever reaches zero.',
    'Background execution is the exception, not the rule. An app is suspended shortly after leaving the foreground unless it uses a declared background mode (audio, location, VoIP and others) or a scheduled <code>BGTaskScheduler</code> task the system runs when it chooses.',
    'Every binary must be <b>code-signed</b> with a certificate and a provisioning profile that lists the app id, entitlements and (for development) the devices allowed to run it.',
    'The UI lives on the <b>main thread</b>; UIKit and SwiftUI updates must happen there (<code>@MainActor</code> in Swift concurrency).'
  ],
  code: [
    { label: 'Swift', lang: 'swift', note: 'weak breaks the cycle: the closure no longer keeps the view model alive.', code: src`
      final class ProfileViewModel {
          var onChange: (() -> Void)?
          private let api = ProfileAPI()

          func load() {
              api.fetch { [weak self] profile in   // without weak: self -> closure -> self
                  guard let self else { return }
                  self.profile = profile
                  self.onChange?()
              }
          }
          var profile: Profile?
      }` }
  ],
  say: 'On iOS each app is sandboxed in its own container, memory is reference counted with ARC rather than garbage collected, and background time is tightly limited, so I avoid retain cycles with weak captures and design any background work around the system\'s scheduling rules.',
  trap: 'Assuming a timer or socket keeps running after the user leaves the app. On iOS the app is suspended; anything that must happen later needs a background mode, a background task or a push from the server.',
  tryit: 'In Xcode open the Memory Graph debugger on a screen you dismissed. If its view controller is still listed, find the strong reference cycle.',
  iq: 'How does memory management on iOS differ from Android, and what is a retain cycle?',
  quiz: [
    ['When is an object freed under ARC?', ['When the garbage collector next runs', 'When its strong reference count reaches zero', 'When the app goes to background', 'Never, until the app quits'], 1, 'ARC releases deterministically at zero strong references.'],
    ['Two objects hold strong references to each other and nothing else references them. What happens?', ['ARC frees both', 'They leak: neither count reaches zero', 'iOS crashes', 'The GC collects them'], 1, 'That is a retain cycle; break it with weak or unowned.'],
    ['Where must an iOS app explain why it needs the camera?', ['In the App Store listing only', 'An NSCameraUsageDescription string in Info.plist', 'In code comments', 'It does not need to'], 1, 'Without the usage description the app crashes when it asks for access.']
  ],
  res: [['Swift: Automatic Reference Counting', 'https://docs.swift.org/swift-book/documentation/the-swift-programming-language/automaticreferencecounting/'], ['Apple: Background Tasks', 'https://developer.apple.com/documentation/backgroundtasks']]
}, {
  id: 'app-lifecycles', module: 'platforms', title: 'App lifecycles on Android, iOS and Flutter',
  why: 'Bugs like "my form resets when I rotate", "the socket dies in background" and "the payment screen crashes on return" are lifecycle bugs. Knowing the three lifecycles side by side prevents them.',
  minutes: 12, level: 'Core',
  eli5: 'An app is like a shop. It opens (created), the shutters go up (visible), customers come in (focused, resumed), the shop closes for lunch (paused), the lights go off (stopped), and sometimes the landlord clears the whole building overnight (process death). You need to know which of these moments you are in before you put stock on the shelves.',
  points: [
    '<b>Android Activity</b>: <code>onCreate → onStart → onResume</code> on the way in, <code>onPause → onStop → onDestroy</code> on the way out. Rotation, language or dark-mode changes destroy and recreate the Activity by default.',
    'A <code>ViewModel</code> survives configuration changes but <b>not process death</b>. Use <code>SavedStateHandle</code> or <code>rememberSaveable</code> for small UI state that must survive both.',
    '<b>iOS</b> scenes move through <code>unattached → foreground inactive → foreground active → background → suspended</code>. SwiftUI exposes this as <code>scenePhase</code> (<code>.active</code>, <code>.inactive</code>, <code>.background</code>).',
    '<b>Flutter</b> mirrors these with <code>AppLifecycleState</code>: <code>resumed</code>, <code>inactive</code>, <code>hidden</code>, <code>paused</code>, <code>detached</code>. Listen with <code>AppLifecycleListener</code> or <code>WidgetsBindingObserver</code>.',
    'Do cheap pause work in pause/inactive (stop the camera, save a draft). Expect the process to be killed any time after the app is in the background.',
    'Returning from another app (a bank, a browser for 3-D Secure) is a lifecycle event too: the screen may resume before the system has finished bringing the app forward.'
  ],
  code: [
    { label: 'Kotlin', lang: 'kotlin', note: 'SavedStateHandle survives both rotation and process death.', code: src`
      class CheckoutViewModel(private val state: SavedStateHandle) : ViewModel() {
          val promoCode = state.getStateFlow("promo", "")
          fun setPromo(code: String) { state["promo"] = code }
      }

      class CheckoutActivity : ComponentActivity() {
          private val vm: CheckoutViewModel by viewModels()
          override fun onStop() {
              super.onStop()
              // stop sensors, cancel UI-only work; the process may die after this
          }
      }` },
    { label: 'Swift', lang: 'swift', code: src`
      struct RootView: View {
          @Environment(\.scenePhase) private var phase
          var body: some View {
              ContentView()
                  .onChange(of: phase) { _, newPhase in
                      if newPhase == .background { DraftStore.shared.save() }
                  }
          }
      }` },
    { label: 'Dart', lang: 'dart', code: src`
      class _HomeState extends State<Home> {
        late final AppLifecycleListener _listener;

        @override
        void initState() {
          super.initState();
          _listener = AppLifecycleListener(
            onPause: () => draftStore.save(),
            onResume: () => socket.reconnectIfNeeded(),
          );
        }

        @override
        void dispose() {
          _listener.dispose();
          super.dispose();
        }

        @override
        Widget build(BuildContext context) => const HomeBody();
      }` }
  ],
  say: 'I treat lifecycle as three separate questions: does my UI state survive a configuration change (ViewModel), does it survive process death (saved state or disk), and what do I stop when the app goes to the background. In Flutter I listen with AppLifecycleListener and do the same.',
  trap: 'Storing the whole screen\'s data in saved state. The Bundle is size-limited (TransactionTooLargeException); save ids and small values, and reload the rest from the database.',
  tryit: 'Enable "Don\'t keep activities" in Android developer options, fill a form, switch apps, come back. Whatever disappears is not process-death safe.',
  visual: 'activity-lifecycle',
  iq: 'What survives a rotation, and what survives process death? How do you test process death?',
  quiz: [
    ['Which survives process death?', ['A ViewModel field', 'A value in SavedStateHandle', 'A remember {} value', 'A static variable'], 1, 'Saved state is written by the system and restored in a new process; everything in memory is gone.'],
    ['Which Flutter state means the app is not visible and may be killed?', ['resumed', 'inactive', 'paused', 'hidden'], 2, 'paused: not visible, not responding to input; on mobile it can be killed after this.'],
    ['By default, rotating an Android phone…', ['Only redraws the layout', 'Destroys and recreates the Activity', 'Kills the process', 'Does nothing'], 1, 'Configuration changes recreate the Activity unless you handle them yourself.']
  ],
  res: [['Activity lifecycle', 'https://developer.android.com/guide/components/activities/activity-lifecycle'], ['Saving UI state', 'https://developer.android.com/topic/libraries/architecture/saving-states'], ['Flutter AppLifecycleListener', 'https://api.flutter.dev/flutter/widgets/AppLifecycleListener-class.html']]
}, {
  id: 'main-thread', module: 'platforms', title: 'The main thread, ANRs and frozen screens',
  why: 'Every platform draws the UI on one thread. Blocking it causes jank, an Application Not Responding dialog on Android, or a watchdog kill on iOS. It is the root cause of most "the app feels slow" tickets.',
  minutes: 9, level: 'Core',
  eli5: 'The main thread is the one waiter in a restaurant who both takes orders and serves food. If you send the waiter to the kitchen to cook a 10-minute dish, nobody else gets served. Send the cooking to the kitchen staff (background threads) and keep the waiter on the floor.',
  points: [
    'Android: one <b>main (UI) thread</b> runs a <code>Looper</code> processing a message queue: input, lifecycle callbacks, drawing. If it does not respond to an input event within about <b>5 seconds</b> the system shows an <b>ANR</b>.',
    'iOS: UIKit and SwiftUI must be touched only on the main thread. Long hangs are reported as hangs in Xcode Organizer, and a launch that takes too long is killed by the watchdog.',
    'Flutter: your Dart code and <code>build()</code> run on the <b>UI isolate</b>; the engine rasterises on a separate raster thread. Heavy Dart work on the UI isolate drops frames even though rasterising is elsewhere.',
    'Disk and network calls, JSON parsing of large payloads, image decoding and database queries belong off the main thread (Dispatchers.IO, a Swift Task, a Dart isolate).',
    'Android\'s <b>StrictMode</b> flags disk and network access on the main thread during development.'
  ],
  code: [
    { label: 'Kotlin', lang: 'kotlin', code: src`
      // Debug builds only: crash loudly on main-thread disk or network access
      if (BuildConfig.DEBUG) {
          StrictMode.setThreadPolicy(
              StrictMode.ThreadPolicy.Builder().detectDiskReads().detectDiskWrites()
                  .detectNetwork().penaltyLog().penaltyDeath().build()
          )
      }

      viewModelScope.launch {
          val report = withContext(Dispatchers.Default) { parseHugeReport(raw) }
          _ui.value = UiState.Ready(report)   // back on Main
      }` },
    { label: 'Dart', lang: 'dart', note: 'Isolate.run moves the CPU work off the UI isolate and returns the result.', code: src`
      Future<List<Order>> parseOrders(String body) {
        return Isolate.run(() {
          final list = jsonDecode(body) as List<dynamic>;
          return list.map((e) => Order.fromJson(e as Map<String, dynamic>)).toList();
        });
      }` }
  ],
  say: 'The main thread only handles input and drawing. Anything that touches disk, network or does real computation I move to a background dispatcher, a Swift task or a Dart isolate, and I turn on StrictMode in debug builds to catch slips.',
  trap: 'Believing <code>async</code> in Dart moves work to another thread. An async function still runs on the same isolate; only an isolate (Isolate.run, compute) runs Dart code in parallel.',
  iq: 'What causes an ANR, and how would you find and fix one reported from production?',
  quiz: [
    ['About how long can the Android main thread ignore an input event before an ANR?', ['100 ms', '1 second', '5 seconds', '60 seconds'], 2, 'The input dispatch timeout is about 5 seconds.'],
    ['In Flutter, a heavy synchronous loop in an async function…', ['Runs on another thread automatically', 'Still blocks the UI isolate and drops frames', 'Is moved to the raster thread', 'Is cancelled'], 1, 'async does not mean parallel; use an isolate for CPU work.'],
    ['What does StrictMode do?', ['Speeds up the app', 'Detects accidental disk or network work on the main thread during development', 'Encrypts storage', 'Blocks ads'], 1, 'It is a debugging aid; turn it on only in debug builds.']
  ],
  res: [['ANRs', 'https://developer.android.com/topic/performance/vitals/anr'], ['Dart concurrency', 'https://dart.dev/language/concurrency']]
});

/* ========== 2. Flutter and Dart internals ========== */
L.push({
  id: 'flutter-three-trees', module: 'flutter', title: 'Widgets, Elements and RenderObjects: the three trees',
  why: 'The most common senior Flutter question. It explains why rebuilding is cheap, what keys do, and where performance really goes.',
  minutes: 12, level: 'Intermediate',
  eli5: 'A <b>widget</b> is a recipe card: cheap paper, thrown away and rewritten all the time. An <b>element</b> is the cook who keeps their station between orders and compares the new card with the old one. A <b>render object</b> is the actual dish on the counter: expensive, so the cook only changes what the new card says is different.',
  points: [
    '<b>Widget</b>: an immutable description of part of the UI. Creating thousands per frame is normal and cheap.',
    '<b>Element</b>: the long-lived instance that holds the widget\'s place in the tree, owns <code>State</code> for StatefulWidgets, and is what <code>BuildContext</code> really is.',
    '<b>RenderObject</b>: does layout, painting and hit-testing. Created by <code>RenderObjectWidget</code>s (Padding, Row, custom painters).',
    'On rebuild Flutter walks the element tree and calls <code>Widget.canUpdate(old, new)</code>: same <code>runtimeType</code> and same <code>key</code> means the element is <b>kept</b> and just updated; otherwise it is thrown away with its State and render object.',
    'That is why keys matter in lists: without a key, reordering two stateful items of the same type makes their State stick to the position, not the item.',
    'A <code>const</code> widget is the same instance each time, so Flutter can skip rebuilding that subtree entirely.'
  ],
  code: [
    { label: 'Dart', lang: 'dart', note: 'ValueKey ties each tile\'s State (here, an expanded flag) to the todo\'s id, so reordering keeps the right tile expanded.', code: src`
      ListView(
        children: [
          for (final todo in todos)
            TodoTile(key: ValueKey(todo.id), todo: todo), // stateful tile
        ],
      );

      // Widget.canUpdate, simplified from the framework:
      // static bool canUpdate(Widget oldWidget, Widget newWidget) =>
      //     oldWidget.runtimeType == newWidget.runtimeType &&
      //     oldWidget.key == newWidget.key;` }
  ],
  say: 'Widgets are cheap immutable configuration, elements are the persistent instances that hold State and decide what to reuse, and render objects do the expensive layout and paint. A rebuild compares types and keys, so I use const where I can and keys when stateful children can move.',
  trap: 'Using <code>UniqueKey()</code> inside build to "fix" a list. A new key every build means the element and State are recreated every frame.',
  tryit: 'Build a list of two StatefulWidgets with a checkbox in each, then swap their order without keys. Watch the ticked state stay in place. Add <code>ValueKey</code> and repeat.',
  iq: 'What is the difference between a Widget, an Element and a RenderObject? When do you need keys?',
  quiz: [
    ['What is BuildContext really?', ['The widget', 'The element for that widget', 'The render object', 'The theme'], 1, 'Element implements BuildContext.'],
    ['When does Flutter reuse an element during rebuild?', ['Always', 'When runtimeType and key match', 'Only for const widgets', 'Never'], 1, 'Widget.canUpdate checks type and key.'],
    ['Why is creating many widgets per frame acceptable?', ['They are cached on disk', 'They are lightweight immutable descriptions', 'They run on another thread', 'They are not'], 1, 'The expensive work lives in render objects, which are updated, not recreated.']
  ],
  res: [['Flutter architectural overview', 'https://docs.flutter.dev/resources/architectural-overview'], ['Keys (Flutter API)', 'https://api.flutter.dev/flutter/foundation/Key-class.html']]
}, {
  id: 'flutter-rendering', module: 'flutter', title: 'How Flutter draws a frame: build, layout, paint, raster',
  why: 'Knowing which phase is slow tells you which fix to apply. "Slow build" and "slow raster" have completely different cures.',
  minutes: 11, level: 'Intermediate',
  eli5: 'Making a frame is like printing a newspaper page. Editors decide the content (<b>build</b>), the layout team fits the columns into the page (<b>layout</b>), the artists draw everything (<b>paint</b>), then the press prints it (<b>raster</b>). A slow editor and a slow press need different fixes.',
  points: [
    '<b>Build</b>: dirty elements call <code>build()</code> and produce new widgets.',
    '<b>Layout</b>: one pass down and up. <i>Constraints go down, sizes go up, the parent sets the position.</i> A child can never choose a size outside its constraints.',
    '<b>Paint</b>: render objects record drawing commands into layers. <code>RepaintBoundary</code> gives a subtree its own layer so it can repaint alone.',
    '<b>Composite and raster</b>: the layer tree is sent to the engine, and the raster thread turns it into GPU commands. <b>Impeller</b> is Flutter\'s renderer on iOS and modern Android; it precompiles shaders, which removes most first-run shader jank seen with the older Skia backend.',
    'Budget per frame: about <b>16.7 ms at 60 Hz</b> and <b>8.3 ms at 120 Hz</b>, shared between the UI and raster threads running in a pipeline.',
    'DevTools\' performance view shows separate UI and raster bars per frame, so you can see which side went over budget.'
  ],
  code: [
    { label: 'Dart', lang: 'dart', note: 'The spinner repaints 60 times a second; the boundary stops that from repainting the whole chart beside it.', code: src`
      Row(
        children: [
          const Expanded(child: SalesChart()),          // expensive to paint
          RepaintBoundary(child: const LiveSpinner()),  // repaints every frame
        ],
      );

      // Layout rule in action: a Container cannot be 500 wide
      // if its parent's constraints say maxWidth: 300.
      ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 300),
        child: Container(width: 500, height: 40, color: Colors.teal), // ends up 300 wide
      );` }
  ],
  say: 'A frame goes build, layout, paint, then raster on a separate thread. I profile in DevTools to see whether the UI thread or the raster thread is over the 16 millisecond budget, then fix rebuild scope for the first and paint cost, saveLayer and image sizes for the second.',
  trap: 'Wrapping everything in RepaintBoundary. Each one costs memory for its layer; add them only where a profile shows a small area repainting a large one.',
  iq: 'Explain Flutter\'s layout protocol. How would you diagnose a janky animation?',
  quiz: [
    ['In Flutter layout, what flows down the tree?', ['Sizes', 'Constraints', 'Positions chosen by children', 'Paint commands'], 1, 'Constraints go down, sizes go up, parent sets position.'],
    ['Frame budget at 120 Hz is about…', ['16.7 ms', '8.3 ms', '33 ms', '4 ms'], 1, '1000 / 120 ≈ 8.3 ms.'],
    ['DevTools shows the raster bar over budget but the UI bar fine. Where do you look?', ['Too many setState calls', 'Paint cost: big images, opacity and clip layers, shaders', 'Network calls', 'JSON parsing'], 1, 'Raster time is about what is drawn, not how often build runs.']
  ],
  res: [['Understanding constraints', 'https://docs.flutter.dev/ui/layout/constraints'], ['Flutter rendering performance', 'https://docs.flutter.dev/perf/rendering-performance'], ['Impeller', 'https://docs.flutter.dev/perf/impeller']]
}, {
  id: 'dart-event-loop', module: 'flutter', title: 'Dart\'s event loop, Futures, Streams and isolates',
  why: 'Ordering bugs ("why did this print first?"), frozen UIs during parsing, and memory-sharing questions all come from how Dart runs code.',
  minutes: 12, level: 'Intermediate',
  eli5: 'Each isolate is a worker with one to-do list. <b>Microtasks</b> are sticky notes on the desk that get done before picking up the next letter from the <b>event</b> inbox. Workers never share a desk; they post messages to each other.',
  points: [
    'An <b>isolate</b> has its own memory and one thread running an <b>event loop</b>. Isolates share no mutable memory; they communicate by message passing.',
    'The loop runs all <b>microtasks</b> first (<code>scheduleMicrotask</code>, completed Future continuations), then takes the next <b>event</b> (timers, I/O, taps, messages).',
    '<code>await</code> splits a function: the rest runs later as a continuation on the same isolate. It never blocks the thread, but it also never runs in parallel.',
    'A <code>Future</code> is one value later; a <code>Stream</code> is many values over time. Single-subscription streams (file reads, HTTP bodies) allow one listener; broadcast streams allow many.',
    'Use <code>Isolate.run()</code> (or Flutter\'s <code>compute()</code>) for CPU work such as large JSON, image processing or encryption. Long-lived workers use <code>Isolate.spawn</code> with ports.',
    'Dart\'s garbage collector is generational: a fast young-generation scavenger for the many short-lived objects (like widgets) and a mark-sweep old generation.'
  ],
  code: [
    { label: 'Dart', lang: 'dart', note: 'Prints 1, 4, 3, 2: sync code, then microtasks, then events.', code: src`
      void main() {
        print('1 sync');
        Future(() => print('2 event'));
        scheduleMicrotask(() => print('3 microtask'));
        print('4 sync');
      }

      // A stream of live prices, cancelled when the screen closes
      late final StreamSubscription<double> sub;
      sub = priceStream.listen(
        (p) => setState(() => price = p),
        onError: (e) => showError(e),
      );
      // in dispose(): sub.cancel();` }
  ],
  say: 'Dart runs each isolate as a single-threaded event loop: microtasks drain before the next event, await only schedules a continuation, and real parallelism needs another isolate with its own memory, which I use for heavy parsing or crypto.',
  trap: 'Forgetting to cancel a StreamSubscription in dispose. The listener keeps the State alive and calls setState after dispose.',
  iq: 'Is Dart single-threaded? How do Futures, microtasks and isolates relate?',
  quiz: [
    ['What runs first after synchronous code finishes?', ['Timers', 'Microtasks', 'I/O callbacks', 'Isolates'], 1, 'The microtask queue drains before the event queue.'],
    ['Can two isolates read the same mutable list in memory?', ['Yes', 'No, they send messages', 'Only with const', 'Only on web'], 1, 'Isolates have separate heaps; data is copied or transferred.'],
    ['What is the right tool for parsing a 20 MB JSON response?', ['async/await', 'Isolate.run / compute', 'A microtask', 'setState'], 1, 'CPU-bound work needs a separate isolate.']
  ],
  res: [['Dart concurrency', 'https://dart.dev/language/concurrency'], ['Dart isolates', 'https://dart.dev/language/isolates'], ['Asynchronous programming: streams', 'https://dart.dev/libraries/async/using-streams']]
}, {
  id: 'flutter-rebuilds', module: 'flutter', title: 'Controlling rebuilds: const, splitting widgets and selectors',
  why: 'The most effective Flutter performance work is shrinking what rebuilds, not micro-optimising build methods.',
  minutes: 9, level: 'Intermediate',
  eli5: 'When one light bulb changes colour you do not repaint the whole house. Put each bulb on its own switch.',
  points: [
    '<code>setState</code> rebuilds the whole <code>build()</code> of that State. Move fast-changing parts into small child widgets that own their own state.',
    'Mark unchanging subtrees <code>const</code>; Flutter skips them.',
    'Listen narrowly: <code>BlocSelector</code>, <code>context.select</code> (Provider), <code>ref.watch(provider.select(...))</code> (Riverpod), <code>ValueListenableBuilder</code>.',
    'Pass the <code>child</code> parameter of builders (AnimatedBuilder, ValueListenableBuilder) so the static part is built once.',
    'Avoid creating controllers, futures or streams inside <code>build()</code>; create them in <code>initState</code> or in the state layer.',
    'Use the DevTools "Track widget rebuilds" view to see counts instead of guessing.'
  ],
  code: [
    { label: 'Dart', lang: 'dart', note: 'Only the Text rebuilds when the counter changes; the heavy card is built once and passed as child.', code: src`
      ValueListenableBuilder<int>(
        valueListenable: cartCount,
        child: const HeavyProductCard(),          // built once
        builder: (context, count, child) => Stack(
          children: [child!, Badge(label: Text('$count'))],
        ),
      );

      // Bloc: rebuild only when the total changes, not on every cart event
      BlocSelector<CartCubit, CartState, double>(
        selector: (s) => s.total,
        builder: (context, total) => Text(total.toStringAsFixed(2)),
      );` }
  ],
  say: 'I keep rebuilds small: const for static parts, small widgets around changing values, and selectors so a widget rebuilds only when the field it shows changes. I confirm with DevTools rebuild counts.',
  trap: 'Calling <code>FutureBuilder(future: api.load())</code> with the call inside build, which starts a new request on every rebuild.',
  iq: 'A screen with a live timer stutters. How do you reduce rebuild cost?',
  quiz: [
    ['FutureBuilder(future: fetch()) inside build() causes…', ['One fetch', 'A new fetch on every rebuild', 'A compile error', 'Caching'], 1, 'Create the future once in initState or in state management.'],
    ['What does the child parameter of AnimatedBuilder give you?', ['Faster animation curves', 'A subtree built once and reused each tick', 'A RepaintBoundary', 'Nothing'], 1, 'It avoids rebuilding the static part each frame.'],
    ['Which listens to only one field of a Bloc state?', ['BlocBuilder', 'BlocSelector', 'BlocListener', 'BlocProvider'], 1, 'BlocSelector rebuilds only when the selected value changes.']
  ],
  res: [['Performance best practices', 'https://docs.flutter.dev/perf/best-practices'], ['Flutter DevTools', 'https://docs.flutter.dev/tools/devtools']]
});

/* ========== 3. State management ========== */
L.push({
  id: 'state-options', module: 'state', title: 'Flutter state management: which one, and when',
  why: '"Why Bloc and not Riverpod?" is asked in nearly every Flutter interview. A good answer is about the shape of the state and the team, not about fashion.',
  minutes: 13, level: 'Intermediate',
  eli5: 'Ephemeral state is a sticky note on your own desk (setState). Shared app state is the office whiteboard: you need rules about who may write on it and how everyone hears about changes. Provider, Riverpod and Bloc are different sets of whiteboard rules.',
  points: [
    '<b>Ephemeral state</b> (a tab index, a text field, an animation) stays in the widget with <code>setState</code> or a controller. Do not put it in a global store.',
    '<b>InheritedWidget</b> is the built-in way to pass data down and rebuild dependents. <b>Provider</b> is a convenience wrapper around it.',
    '<b>Riverpod</b>: providers declared outside the widget tree, compile-safe lookups, automatic dispose, easy overriding in tests, and good async support (<code>AsyncValue</code>). Strong choice for new apps and dependency graphs.',
    '<b>Bloc</b>: events in, states out, with an explicit event log and transformers (debounce, restartable). <b>Cubit</b> is Bloc without events: call methods, emit states. Good for large teams that want one predictable pattern and traceable transitions.',
    '<b>GetX</b> mixes routing, DI and state with a lot of global magic; many teams avoid it in large codebases because of hidden coupling and testability.',
    'Whatever you choose: immutable state objects (<code>Equatable</code>, <code>freezed</code> or records), one source of truth per feature, and UI that only renders state.'
  ],
  code: [
    { label: 'Riverpod', lang: 'dart', code: src`
      final ordersProvider = FutureProvider.autoDispose<List<Order>>((ref) async {
        final repo = ref.watch(orderRepositoryProvider);
        return repo.fetchOrders();
      });

      class OrdersPage extends ConsumerWidget {
        const OrdersPage({super.key});
        @override
        Widget build(BuildContext context, WidgetRef ref) {
          return ref.watch(ordersProvider).when(
                data: (orders) => OrderList(orders),
                loading: () => const CircularProgressIndicator(),
                error: (e, _) => ErrorView(e.toString()),
              );
        }
      }` },
    { label: 'Provider', lang: 'dart', code: src`
      class CartModel extends ChangeNotifier {
        final _items = <Item>[];
        List<Item> get items => List.unmodifiable(_items);
        void add(Item i) { _items.add(i); notifyListeners(); }
      }

      // Rebuild only when the count changes
      final count = context.select<CartModel, int>((c) => c.items.length);` }
  ],
  say: 'I keep ephemeral UI state local with setState, and pick shared-state tools by need: Riverpod when I want a compile-safe dependency graph and easy test overrides, Bloc or Cubit when a team wants a strict, traceable event-to-state pattern. In all cases state is immutable and the UI just renders it.',
  trap: 'Putting every text field and animation value into a global Bloc. It makes simple widgets hard to reuse and causes needless rebuilds.',
  tryit: 'Build the same "list with pull-to-refresh and error retry" screen twice, once with a Cubit and once with a Riverpod FutureProvider. Compare the test code for each.',
  iq: 'Compare Provider, Riverpod and Bloc. What would you choose for a 10-developer app and why?',
  quiz: [
    ['Where should the selected tab index of one screen live?', ['A global Bloc', 'Local widget state', 'SharedPreferences', 'A singleton'], 1, 'It is ephemeral; keep it local.'],
    ['What is a Cubit?', ['A Bloc without events: methods emit states', 'A Riverpod provider', 'A widget', 'A database'], 0, 'Cubit drops the event layer for simpler flows.'],
    ['Which is a strength of Riverpod?', ['Needs BuildContext for every lookup', 'Providers can be overridden easily in tests', 'Mutable global state', 'Built into Flutter SDK'], 1, 'ProviderScope overrides make tests and environments simple.']
  ],
  res: [['Flutter: list of state management approaches', 'https://docs.flutter.dev/data-and-backend/state-mgmt/options'], ['Bloc library', 'https://bloclibrary.dev/'], ['Riverpod', 'https://riverpod.dev/']]
}, {
  id: 'bloc-cubit', module: 'state', title: 'Bloc and Cubit in practice: states, events and side effects',
  why: 'Most production Flutter apps (including the case studies in this hub) use flutter_bloc. Doing it well means modelling states properly and keeping side effects out of the UI.',
  minutes: 12, level: 'Intermediate',
  eli5: 'A Cubit is a vending machine: you press a button (call a method), and the display changes (a new state). A Bloc is the same machine with a written order slip for each press, so you can replay and throttle them.',
  points: [
    'Model the screen as a <b>sealed</b> set of states (initial, loading, loaded, failure) or one state class with a status enum plus data, so the UI can never show loading and error at once.',
    'Use <code>Equatable</code> or value equality, or <code>emit</code> of an equal state is ignored and a changed list in a mutable object will not rebuild.',
    '<code>BlocBuilder</code> rebuilds UI; <code>BlocListener</code> runs one-off side effects (navigation, snackbars, dialogs); <code>BlocConsumer</code> does both.',
    'Blocs talk to <b>repositories</b>, never to Dio or Hive directly. That keeps them testable with <code>bloc_test</code>.',
    'Bloc event transformers from <code>bloc_concurrency</code> (<code>restartable()</code>, <code>droppable()</code>, <code>sequential()</code>) solve search-as-you-type and double-tap submits.',
    'Close streams and subscriptions in <code>close()</code>. Never emit after close.'
  ],
  code: [
    { label: 'Cubit', lang: 'dart', code: src`
      sealed class OrdersState {}
      class OrdersLoading extends OrdersState {}
      class OrdersLoaded extends OrdersState { OrdersLoaded(this.orders); final List<Order> orders; }
      class OrdersFailed extends OrdersState { OrdersFailed(this.message); final String message; }

      class OrdersCubit extends Cubit<OrdersState> {
        OrdersCubit(this._repo) : super(OrdersLoading());
        final OrderRepository _repo;

        Future<void> load() async {
          emit(OrdersLoading());
          final result = await _repo.fetchOrders();   // returns Result, never throws
          emit(switch (result) {
            Ok(:final value) => OrdersLoaded(value),
            Err(:final message) => OrdersFailed(message),
          });
        }
      }` },
    { label: 'Bloc + transformer', lang: 'dart', note: 'restartable cancels the previous search when a new keystroke arrives.', code: src`
      class SearchBloc extends Bloc<SearchEvent, SearchState> {
        SearchBloc(this._repo) : super(const SearchState.idle()) {
          on<QueryChanged>(_onQuery, transformer: restartable());
        }
        final ProductRepository _repo;

        Future<void> _onQuery(QueryChanged e, Emitter<SearchState> emit) async {
          await Future<void>.delayed(const Duration(milliseconds: 300)); // debounce
          emit(SearchState.results(await _repo.search(e.query)));
        }
      }` }
  ],
  say: 'I model each screen as a closed set of states, keep side effects like navigation in BlocListener, have blocs depend only on repositories, and use transformers like restartable for search so stale requests are cancelled.',
  trap: 'Navigating or showing a snackbar inside BlocBuilder. Builders can run many times; side effects belong in BlocListener.',
  iq: 'When do you choose Bloc over Cubit? How do you stop a double-tapped Pay button from sending two requests?',
  quiz: [
    ['Where should "navigate to success page" go?', ['BlocBuilder', 'BlocListener', 'Inside the repository', 'In build()'], 1, 'Listeners run once per state change and are meant for side effects.'],
    ['Which transformer ignores new events while one is processing (good for a pay button)?', ['restartable', 'droppable', 'concurrent', 'sequential'], 1, 'droppable drops events that arrive while the handler is busy.'],
    ['You add an item to a list inside state and emit the same object. What happens?', ['UI updates', 'Nothing: the state is equal to the old one', 'Crash', 'Bloc throws'], 1, 'Emit a new immutable state with a new list.']
  ],
  res: [['Bloc concepts', 'https://bloclibrary.dev/bloc-concepts/'], ['bloc_concurrency', 'https://pub.dev/packages/bloc_concurrency']]
}, {
  id: 'native-state', module: 'state', title: 'Native state: ViewModel and StateFlow, SwiftUI observation',
  why: 'If you write Kotlin or Swift you need the native equivalents, and comparing them shows you understand unidirectional data flow, not just one library.',
  minutes: 12, level: 'Intermediate',
  eli5: 'Same idea on every platform: one box holds the truth, the screen watches the box, and the only way to change the box is to ask the owner. Kotlin calls the box StateFlow, SwiftUI calls it an Observable model, Flutter calls it a Cubit or a provider.',
  points: [
    'Android: a <code>ViewModel</code> exposes <code>StateFlow&lt;UiState&gt;</code>; Compose collects it with <code>collectAsStateWithLifecycle()</code> so collection stops when the screen is not visible.',
    '<b>StateFlow</b> always has a value and replays the latest to new collectors (UI state). <b>SharedFlow</b> can have no value and is used for events. <b>LiveData</b> is the older, lifecycle-aware Android-only option.',
    'One-off events (navigate, toast) are often modelled as state that the UI consumes and clears, because a dropped event during configuration change is a real bug.',
    'SwiftUI: <code>@Observable</code> classes (iOS 17+) are tracked per property; views re-render only when properties they read change. Older code uses <code>ObservableObject</code> + <code>@Published</code>.',
    '<code>@State</code> owns simple value state in a view; <code>@Binding</code> passes write access to a child; <code>@Environment</code> injects shared objects.',
    'The shared principle is <b>unidirectional data flow</b>: events go up, state comes down.'
  ],
  code: [
    { label: 'Kotlin (Compose)', lang: 'kotlin', code: src`
      data class OrdersUi(val loading: Boolean = true, val orders: List<Order> = emptyList(), val error: String? = null)

      class OrdersViewModel(private val repo: OrderRepository) : ViewModel() {
          private val _ui = MutableStateFlow(OrdersUi())
          val ui: StateFlow<OrdersUi> = _ui.asStateFlow()

          fun load() = viewModelScope.launch {
              _ui.update { it.copy(loading = true, error = null) }
              runCatching { repo.fetchOrders() }
                  .onSuccess { list -> _ui.update { it.copy(loading = false, orders = list) } }
                  .onFailure { e -> _ui.update { it.copy(loading = false, error = e.message) } }
          }
      }

      @Composable
      fun OrdersScreen(vm: OrdersViewModel) {
          val ui by vm.ui.collectAsStateWithLifecycle()
          if (ui.loading) CircularProgressIndicator() else OrderList(ui.orders)
      }` },
    { label: 'Swift', lang: 'swift', code: src`
      @Observable
      final class OrdersModel {
          var orders: [Order] = []
          var isLoading = false
          private let repo: OrderRepository
          init(repo: OrderRepository) { self.repo = repo }

          @MainActor
          func load() async {
              isLoading = true
              defer { isLoading = false }
              orders = (try? await repo.fetchOrders()) ?? []
          }
      }

      struct OrdersView: View {
          @State private var model = OrdersModel(repo: LiveOrderRepository())
          var body: some View {
              List(model.orders) { OrderRow(order: $0) }
                  .task { await model.load() }
          }
      }` }
  ],
  say: 'On every platform I use unidirectional data flow: a ViewModel or observable model owns immutable UI state, the view renders it, and user actions go back as method calls. On Android that is StateFlow collected with lifecycle awareness; in SwiftUI it is an Observable model.',
  trap: 'Exposing <code>MutableStateFlow</code> publicly, so any screen can write to it and the single source of truth is lost.',
  iq: 'StateFlow vs SharedFlow vs LiveData: when do you use each?',
  quiz: [
    ['Which always holds a current value and gives it to new collectors?', ['SharedFlow (replay 0)', 'StateFlow', 'Channel', 'Flow'], 1, 'StateFlow is a state holder with a current value.'],
    ['Why collectAsStateWithLifecycle instead of collectAsState?', ['It is faster', 'It stops collecting when the lifecycle is below STARTED', 'It caches to disk', 'It is required for Kotlin 2'], 1, 'It avoids work while the screen is not visible.'],
    ['In SwiftUI, what passes write access of a parent\'s state to a child?', ['@State', '@Binding', '@Environment', '@Published'], 1, '@Binding is a two-way reference to state owned elsewhere.']
  ],
  res: [['StateFlow and SharedFlow', 'https://developer.android.com/kotlin/flow/stateflow-and-sharedflow'], ['ViewModel overview', 'https://developer.android.com/topic/libraries/architecture/viewmodel'], ['SwiftUI: Managing model data', 'https://developer.apple.com/documentation/swiftui/managing-model-data-in-your-app']]
});

/* ========== 4. Threads, async and callbacks ========== */
L.push({
  id: 'kotlin-coroutines', module: 'concurrency', title: 'Kotlin coroutines: scopes, dispatchers and cancellation',
  why: 'Coroutines are the standard for async work on Android. Interviewers probe structured concurrency and cancellation because leaks and crashes hide there.',
  minutes: 13, level: 'Intermediate',
  eli5: 'A coroutine is a task that can put itself on hold without holding up the worker. A <b>scope</b> is a team leader: when the leader goes home (the screen closes), every task on that team stops too.',
  points: [
    '<code>suspend</code> functions can pause without blocking a thread. Threads are expensive; thousands of suspended coroutines are cheap.',
    '<b>Dispatchers</b>: <code>Main</code> (UI), <code>IO</code> (blocking disk and network, a larger thread pool), <code>Default</code> (CPU work, sized to CPU cores). Switch with <code>withContext</code>.',
    '<b>Structured concurrency</b>: every coroutine belongs to a scope. <code>viewModelScope</code> is cancelled in <code>onCleared</code>; <code>lifecycleScope</code> when the lifecycle is destroyed. Never use <code>GlobalScope</code> for screen work.',
    'Cancellation is <b>cooperative</b>: suspend functions in kotlinx check it; a CPU loop must call <code>ensureActive()</code> or <code>yield()</code>.',
    'A failing child cancels its parent and siblings in a normal <code>coroutineScope</code>; <code>supervisorScope</code> or a <code>SupervisorJob</code> lets siblings survive.',
    '<code>async/await</code> for parallel results; <code>Flow</code> for streams; <code>repeatOnLifecycle(STARTED)</code> to collect only while visible.'
  ],
  code: [
    { label: 'Kotlin', lang: 'kotlin', code: src`
      class DashboardViewModel(private val api: Api, private val db: AppDb) : ViewModel() {
          fun refresh() = viewModelScope.launch {
              try {
                  // Two calls in parallel; if one fails the other is cancelled
                  val (orders, stats) = coroutineScope {
                      val o = async(Dispatchers.IO) { api.orders() }
                      val s = async(Dispatchers.IO) { api.stats() }
                      o.await() to s.await()
                  }
                  withContext(Dispatchers.IO) { db.orderDao().upsertAll(orders) }
                  _ui.value = DashboardUi(orders, stats)
              } catch (e: CancellationException) {
                  throw e                     // never swallow cancellation
              } catch (e: IOException) {
                  _ui.value = _ui.value.copy(error = "Offline")
              }
          }
      }` }
  ],
  say: 'I launch work in a lifecycle-bound scope like viewModelScope so it is cancelled with the screen, switch to IO or Default with withContext, use coroutineScope and async for parallel calls, and always rethrow CancellationException.',
  trap: 'Catching <code>Exception</code> around suspend calls and swallowing <code>CancellationException</code>. The coroutine keeps running after its scope was cancelled.',
  iq: 'Explain structured concurrency. What is the difference between launch and async, and Job and SupervisorJob?',
  quiz: [
    ['Which dispatcher suits parsing a large file in memory (CPU-bound)?', ['Main', 'IO', 'Default', 'Unconfined'], 2, 'Default is for CPU work; IO is for blocking I/O.'],
    ['What happens to viewModelScope coroutines when the ViewModel is cleared?', ['They keep running', 'They are cancelled', 'They move to GlobalScope', 'They restart'], 1, 'viewModelScope is cancelled in onCleared.'],
    ['A tight CPU loop ignores cancellation. Fix?', ['Use GlobalScope', 'Call ensureActive() or yield() in the loop', 'Use Thread.sleep', 'Nothing can be done'], 1, 'Cancellation is cooperative.']
  ],
  res: [['Coroutines guide', 'https://kotlinlang.org/docs/coroutines-guide.html'], ['Coroutines best practices on Android', 'https://developer.android.com/kotlin/coroutines/coroutines-best-practices']]
}, {
  id: 'swift-concurrency', module: 'concurrency', title: 'Swift concurrency: async/await, Tasks, actors and MainActor',
  why: 'Modern iOS code uses async/await and actors in place of GCD callbacks. Data races and UI updates off the main thread are what interviewers probe.',
  minutes: 11, level: 'Intermediate',
  eli5: 'An <b>actor</b> is a room with one door and a queue: only one person inside at a time, so nobody trips over anyone else. <code>@MainActor</code> is the special room where the screen lives.',
  points: [
    '<code>async</code> functions suspend at <code>await</code> without blocking a thread; the runtime uses a small cooperative thread pool.',
    'A <code>Task { }</code> starts async work from sync code; a SwiftUI <code>.task { }</code> modifier starts work tied to the view and cancels it when the view disappears.',
    '<b>Actors</b> protect their mutable state: calls from outside are <code>await</code>ed and run one at a time. <code>@MainActor</code> isolates UI code to the main thread.',
    '<code>async let</code> and <code>TaskGroup</code> run children in parallel with structured cancellation, like Kotlin\'s coroutineScope.',
    '<code>Sendable</code> marks types safe to pass across concurrency domains; Swift 6 language mode turns data-race checks into compile errors.',
    'Older code uses <b>GCD</b> (<code>DispatchQueue.main.async</code>, global queues) and <code>OperationQueue</code>; you will still meet them in SDKs.'
  ],
  code: [
    { label: 'Swift', lang: 'swift', code: src`
      actor TokenStore {
          private var token: String?
          private var refreshTask: Task<String, Error>?

          // Many callers, one refresh: later callers await the same task
          func validToken(using api: AuthAPI) async throws -> String {
              if let token { return token }
              if let refreshTask { return try await refreshTask.value }
              let task = Task { try await api.refresh() }
              refreshTask = task
              defer { refreshTask = nil }
              token = try await task.value
              return token!
          }
      }

      @MainActor
      func loadDashboard() async {
          async let orders = api.orders()
          async let stats = api.stats()
          do { render(try await orders, try await stats) } catch { showError(error) }
      }` }
  ],
  say: 'I use async/await with structured children (async let, task groups), put shared mutable state behind actors, and mark UI code @MainActor so the compiler enforces main-thread updates.',
  trap: 'Starting unstructured <code>Task { }</code> everywhere. They are not cancelled with the screen, and errors inside them are easy to lose.',
  iq: 'What problem do actors solve? How do you share one token refresh across many concurrent requests?',
  quiz: [
    ['What does an actor guarantee?', ['Runs on the main thread', 'Only one task touches its mutable state at a time', 'Never suspends', 'Faster code'], 1, 'Actor isolation serialises access.'],
    ['SwiftUI .task { } is cancelled when…', ['The app quits', 'The view disappears', 'Never', 'The network drops'], 1, 'It is tied to the view\'s lifetime.'],
    ['async let a = f(); async let b = g() runs f and g…', ['Sequentially', 'Concurrently', 'On the main thread only', 'Only if wrapped in DispatchQueue'], 1, 'Both start immediately and are awaited later.']
  ],
  res: [['Swift concurrency', 'https://docs.swift.org/swift-book/documentation/the-swift-programming-language/concurrency/'], ['Migrating to Swift 6', 'https://www.swift.org/migration/documentation/migrationguide/']]
}, {
  id: 'callbacks-async', module: 'concurrency', title: 'Handling callbacks: wrapping them into Futures, coroutines and async',
  why: 'Native SDKs, payment gateways and platform APIs still hand you callbacks. Converting them correctly (once, with cancellation and errors) removes a whole class of "callback called twice" crashes.',
  minutes: 11, level: 'Intermediate',
  eli5: 'A callback is "ring me when it is ready". A Future or suspend function is "give me a ticket and I will wait at the counter". Wrapping a callback means printing the ticket yourself, and making sure the phone rings only once.',
  points: [
    'Dart: use a <code>Completer</code>. Complete it exactly once; guard with <code>if (!c.isCompleted)</code> because many SDKs call back twice (success then close).',
    'Kotlin: <code>suspendCancellableCoroutine</code> for one result; <code>callbackFlow</code> with <code>awaitClose { unregister() }</code> for repeated callbacks (location updates, sockets).',
    'Swift: <code>withCheckedThrowingContinuation</code>. Resuming twice crashes; never resuming leaks the task forever (Swift logs a warning for checked continuations).',
    'Always handle <b>three outcomes</b>: success, failure, and cancel or timeout. Add a timeout so a callback that never fires does not hang the UI.',
    'Unregister listeners when the caller is cancelled, or the SDK keeps a reference to your screen (a leak).',
    'Callbacks may arrive on a background thread. Hop to the main thread before touching UI.'
  ],
  code: [
    { label: 'Dart', lang: 'dart', code: src`
      Future<PaymentResult> startPayment(PaymentSdk sdk, Order o) {
        final c = Completer<PaymentResult>();
        sdk.pay(
          amount: o.total,
          onSuccess: (id) { if (!c.isCompleted) c.complete(PaymentResult.ok(id)); },
          onError: (e) { if (!c.isCompleted) c.complete(PaymentResult.failed(e)); },
          onClose: () { if (!c.isCompleted) c.complete(const PaymentResult.cancelled()); },
        );
        return c.future.timeout(const Duration(minutes: 5),
            onTimeout: () => const PaymentResult.unknown()); // ask the server later
      }` },
    { label: 'Kotlin', lang: 'kotlin', code: src`
      suspend fun FusedLocationProviderClient.current(): Location =
          suspendCancellableCoroutine { cont ->
              val cts = CancellationTokenSource()
              getCurrentLocation(Priority.PRIORITY_BALANCED_POWER_ACCURACY, cts.token)
                  .addOnSuccessListener { cont.resume(it) }
                  .addOnFailureListener { cont.resumeWithException(it) }
              cont.invokeOnCancellation { cts.cancel() }
          }

      fun SensorManager.steps(sensor: Sensor): Flow<Float> = callbackFlow {
          val l = object : SensorEventListener {
              override fun onSensorChanged(e: SensorEvent) { trySend(e.values[0]) }
              override fun onAccuracyChanged(s: Sensor, a: Int) {}
          }
          registerListener(l, sensor, SensorManager.SENSOR_DELAY_NORMAL)
          awaitClose { unregisterListener(l) }
      }` },
    { label: 'Swift', lang: 'swift', code: src`
      func authenticate(context: LAContext) async throws -> Bool {
          try await withCheckedThrowingContinuation { cont in
              context.evaluatePolicy(.deviceOwnerAuthenticationWithBiometrics,
                                     localizedReason: "Unlock your wallet") { ok, error in
                  if let error { cont.resume(throwing: error) } else { cont.resume(returning: ok) }
              }
          }
      }` }
  ],
  say: 'I wrap callback APIs into one async shape per platform (Completer, suspendCancellableCoroutine or callbackFlow, checked continuations), make sure they complete exactly once, add a timeout, and unregister listeners on cancellation.',
  trap: 'Completing a Completer from both onSuccess and onClose, which throws "Future already completed" in production.',
  iq: 'A third-party SDK only offers callbacks. How do you expose it to the rest of your app?',
  quiz: [
    ['Resuming a Swift checked continuation twice…', ['Is ignored', 'Crashes', 'Returns the second value', 'Is required'], 1, 'Continuations must be resumed exactly once.'],
    ['Which Kotlin builder fits a listener that fires many times?', ['suspendCoroutine', 'callbackFlow', 'runBlocking', 'async'], 1, 'callbackFlow emits each callback and unregisters in awaitClose.'],
    ['Why add a timeout around a payment callback?', ['Speed', 'Some SDKs never call back; the UI must not hang and the status should be checked with the server', 'It is required by Dart', 'To retry the charge'], 1, 'Unknown outcomes are resolved by asking the server, never by charging again.']
  ],
  res: [['callbackFlow', 'https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/callback-flow.html'], ['Completer (Dart API)', 'https://api.dart.dev/dart-async/Completer-class.html'], ['CheckedContinuation', 'https://developer.apple.com/documentation/swift/checkedcontinuation']]
});

/* ========== 5. Local data, caching and offline ========== */
L.push({
  id: 'storage-options', module: 'data', title: 'Choosing local storage: preferences, key-value, SQL and secure stores',
  why: 'Picking the wrong store (tokens in SharedPreferences, relational data in a key-value box) causes security findings, slow queries and painful migrations.',
  minutes: 12, level: 'Core',
  eli5: 'A sticky note (preferences) for a setting, a filing cabinet with labelled drawers (key-value box) for cached screens, a proper library with an index card system (SQL) for data you search and join, and a safe (Keychain, Keystore) for keys and tokens.',
  points: [
    '<b>Small settings</b>: Android <code>DataStore</code> (replaces SharedPreferences, async and safe), iOS <code>UserDefaults</code>, Flutter <code>shared_preferences</code>. Not for secrets, not for large data.',
    '<b>Key-value / object boxes</b>: Hive, ObjectBox, MMKV. Very fast reads of whole objects; weak at queries across fields. The original <code>hive</code> package has seen little maintenance lately; check a package\'s activity (or a community fork such as <code>hive_ce</code>) before adopting it.',
    '<b>Relational</b>: SQLite underneath everything. Room (Android), Core Data or SwiftData (iOS), Drift or sqflite (Flutter). Pick when you filter, sort, join, page or need transactions and migrations.',
    '<b>Secrets</b>: Android Keystore, iOS Keychain, Flutter <code>flutter_secure_storage</code> (which uses both). For tokens, PIN hashes and encryption keys.',
    '<b>Files</b>: images, PDFs, downloads in the app\'s documents or cache directory (<code>path_provider</code>). The cache directory can be cleared by the OS.',
    'Scope cached data by user: prefix keys with a user id or clear on logout, so the next account never sees the previous one\'s data.'
  ],
  code: [
    { label: 'Dart', lang: 'dart', note: 'A pattern from a production app: cache keys are prefixed with the signed-in user, so logout and account switch are safe.', code: src`
      class UserScopedCache {
        UserScopedCache(this._box, this._session);
        final Box<String> _box;
        final Session _session;

        String? _key(String k) => _session.userId == null ? null : '\${_session.userId}::$k';

        Map<String, dynamic>? read(String k) {
          final key = _key(k);
          final raw = key == null ? null : _box.get(key);
          return raw == null ? null : jsonDecode(raw) as Map<String, dynamic>;
        }

        Future<void> write(String k, Map<String, dynamic> v) async {
          final key = _key(k);
          if (key != null) await _box.put(key, jsonEncode(v));
        }

        Future<void> clearUser(String userId) =>
            _box.deleteAll(_box.keys.where((k) => '$k'.startsWith('$userId::')));
      }` },
    { label: 'Kotlin', lang: 'kotlin', code: src`
      val Context.settings by preferencesDataStore(name = "settings")
      val DARK = booleanPreferencesKey("dark_mode")

      suspend fun Context.setDark(on: Boolean) = settings.edit { it[DARK] = on }
      val Context.darkFlow: Flow<Boolean> get() = settings.data.map { it[DARK] ?: false }` }
  ],
  say: 'I choose storage by access pattern: preferences or DataStore for small settings, a key-value box for cached screens, SQLite through Room, Drift or Core Data for anything I query or page, and the Keychain or Keystore for secrets. Cached data is always scoped to the user.',
  trap: 'Saving the access token in SharedPreferences or UserDefaults. They are plain files readable on rooted or jailbroken devices and in some backups.',
  iq: 'Where would you store: the theme, an auth token, 10,000 orders with filters, and a downloaded PDF?',
  quiz: [
    ['Best place for a refresh token?', ['SharedPreferences', 'Keychain / Keystore via secure storage', 'A Hive box', 'A JSON file'], 1, 'Secrets go in the platform secure store.'],
    ['You need "orders between two dates, sorted by amount, paged". Pick…', ['UserDefaults', 'SQLite via Room/Drift/Core Data', 'Hive', 'Files'], 1, 'Relational queries and indexes are what SQL is for.'],
    ['Why prefix cache keys with the user id?', ['Speed', 'So a different account never reads the previous user\'s cache', 'Required by Hive', 'Compression'], 1, 'It prevents cross-account data leaks on shared devices.']
  ],
  res: [['Android data and file storage overview', 'https://developer.android.com/training/data-storage'], ['DataStore', 'https://developer.android.com/topic/libraries/architecture/datastore'], ['Flutter: persistence cookbook', 'https://docs.flutter.dev/cookbook/persistence']]
}, {
  id: 'room-sqlite', module: 'data', title: 'Room, SQLite and native databases: entities, DAOs, migrations',
  why: 'Room is the standard Android database layer; the same SQLite rules (indexes, transactions, migrations) apply to Drift, sqflite, Core Data and SwiftData.',
  minutes: 14, level: 'Intermediate',
  eli5: 'SQLite is a filing cabinet in one file. Room is a helpful clerk who checks your filing requests when the app is built, not when it crashes in front of a customer.',
  points: [
    'Room has three parts: <code>@Entity</code> (a table), <code>@Dao</code> (queries, checked at compile time), <code>@Database</code> (the list of entities and the schema version).',
    'DAO functions can be <code>suspend</code> (one-shot) or return <code>Flow</code> (re-emits whenever the table changes).',
    'Every schema change needs a version bump and a <b>migration</b>, either a hand-written <code>Migration(1, 2)</code> or an <code>AutoMigration</code> (Room 2.4+) from exported schema files. <code>fallbackToDestructiveMigration()</code> deletes user data; use it only for pure caches.',
    'Wrap multi-step writes in <code>@Transaction</code> or <code>withTransaction</code>: atomic, and much faster for bulk inserts.',
    'Add <code>@Index</code> on columns you filter or join on. Check plans with <code>EXPLAIN QUERY PLAN</code>.',
    'iOS: <b>Core Data</b> is an object graph over SQLite; <b>SwiftData</b> (iOS 17+) is a Swift-native layer on top. Flutter: <b>Drift</b> gives type-safe SQL, streams and migrations; <b>sqflite</b> is raw SQL.'
  ],
  code: [
    { label: 'Kotlin (Room)', lang: 'kotlin', code: src`
      @Entity(tableName = "orders", indices = [Index("status"), Index("createdAt")])
      data class OrderEntity(
          @PrimaryKey val id: String,
          val status: String,
          val total: Long,          // money in minor units, never Double
          val createdAt: Long,
      )

      @Dao
      interface OrderDao {
          @Query("SELECT * FROM orders WHERE status = :status ORDER BY createdAt DESC")
          fun observeByStatus(status: String): Flow<List<OrderEntity>>

          @Upsert suspend fun upsertAll(items: List<OrderEntity>)
      }

      @Database(entities = [OrderEntity::class], version = 2, exportSchema = true)
      abstract class AppDb : RoomDatabase() { abstract fun orderDao(): OrderDao }

      val MIGRATION_1_2 = object : Migration(1, 2) {
          override fun migrate(db: SupportSQLiteDatabase) {
              db.execSQL("ALTER TABLE orders ADD COLUMN createdAt INTEGER NOT NULL DEFAULT 0")
              db.execSQL("CREATE INDEX IF NOT EXISTS index_orders_createdAt ON orders(createdAt)")
          }
      }` },
    { label: 'Dart (Drift)', lang: 'dart', code: src`
      class Orders extends Table {
        TextColumn get id => text()();
        TextColumn get status => text()();
        IntColumn get total => integer()();
        @override
        Set<Column> get primaryKey => {id};
      }

      @DriftDatabase(tables: [Orders])
      class AppDb extends _$AppDb {
        AppDb(super.e);
        @override
        int get schemaVersion => 2;

        Stream<List<Order>> watchPending() =>
            (select(orders)..where((o) => o.status.equals('pending'))).watch();
      }` },
    { label: 'Swift (SwiftData)', lang: 'swift', code: src`
      @Model
      final class OrderRecord {
          @Attribute(.unique) var id: String
          var status: String
          var total: Int
          init(id: String, status: String, total: Int) {
              self.id = id; self.status = status; self.total = total
          }
      }

      struct PendingOrders: View {
          @Query(filter: #Predicate<OrderRecord> { $0.status == "pending" })
          private var orders: [OrderRecord]
          var body: some View { List(orders) { Text($0.id) } }
      }` }
  ],
  say: 'I define entities with indexes on filtered columns, expose DAO queries as Flows so the UI updates automatically, write migrations for every version and test them, wrap bulk writes in transactions, and keep money as integer minor units.',
  trap: 'Shipping a schema change without a migration: users who update crash on launch with "Room cannot verify the data integrity", or lose data if destructive migration was left on.',
  tryit: 'Export your Room schema (<code>room.schemaLocation</code>), add a column, and write a <code>MigrationTestHelper</code> test that opens version 1, migrates to 2 and reads the old rows.',
  iq: 'How do you change a table\'s schema in a released app without losing user data?',
  quiz: [
    ['What does fallbackToDestructiveMigration do?', ['Migrates safely', 'Drops and recreates the database, losing data', 'Backs up data', 'Nothing in release'], 1, 'Only acceptable for disposable caches.'],
    ['Why use @Transaction for inserting 5,000 rows?', ['Required syntax', 'Atomic and far faster than 5,000 separate commits', 'Enables Flow', 'Encrypts'], 1, 'One transaction means one journal commit.'],
    ['Best type for an amount of money?', ['Double', 'Float', 'Integer minor units (paise, cents)', 'String only'], 2, 'Floating point cannot represent most decimal amounts exactly.']
  ],
  res: [['Room', 'https://developer.android.com/training/data-storage/room'], ['Migrating Room databases', 'https://developer.android.com/training/data-storage/room/migrating-db-versions'], ['Drift', 'https://drift.simonbinder.eu/'], ['SwiftData', 'https://developer.apple.com/documentation/swiftdata']]
}, {
  id: 'caching-strategies', module: 'data', title: 'Caching strategies: memory, disk, HTTP and invalidation',
  why: 'Good caching is what makes an app open instantly and work on a train. Bad caching shows stale balances or another user\'s data.',
  minutes: 12, level: 'Intermediate',
  eli5: 'Memory cache is what is in your hands, disk cache is your bag, the server is home. Check hands, then bag, then go home, and throw things out of your bag when they go off.',
  points: [
    '<b>Layers</b>: in-memory (fastest, lost on process death, bounded LRU), disk (survives restarts), HTTP cache (respects <code>Cache-Control</code> and <code>ETag</code>), server.',
    '<b>Stale-while-revalidate</b>: show the cached copy immediately, fetch fresh in the background, then update. Best default for dashboards and lists.',
    '<b>Cache-aside</b> with a <b>TTL</b> for data that may be briefly stale (catalogue, profile). <b>No cache</b> or very short TTL for money and stock levels; always confirm on the server before acting.',
    '<b>Invalidation</b> triggers: TTL expiry, a push or socket event ("order updated"), a write by the user, logout. Logout must clear user-scoped caches.',
    'Images: decode at display size (<code>cacheWidth</code>/<code>memCacheWidth</code> in Flutter, Glide or Coil on Android) and use a disk cache such as <code>cached_network_image</code>.',
    'An LRU (least recently used) cache evicts the item untouched for longest when full: <code>LruCache</code> on Android, <code>NSCache</code> on iOS (which also evicts under memory pressure).'
  ],
  code: [
    { label: 'Dart', lang: 'dart', code: src`
      /// Emits cached data first (if any), then fresh data from the network.
      Stream<Dashboard> watchDashboard() async* {
        final cached = cache.read('dashboard');
        if (cached != null) yield Dashboard.fromJson(cached);
        try {
          final fresh = await api.dashboard();
          await cache.write('dashboard', fresh.toJson());
          yield fresh;
        } on DioException {
          if (cached == null) rethrow;    // nothing to show: surface the error
          // otherwise keep showing cache; UI can show an "offline" banner
        }
      }` },
    { label: 'Kotlin', lang: 'kotlin', code: src`
      class ThumbnailCache(maxBytes: Int) {
          private val lru = object : LruCache<String, Bitmap>(maxBytes) {
              override fun sizeOf(key: String, value: Bitmap) = value.byteCount
          }
          fun get(url: String): Bitmap? = lru.get(url)
          fun put(url: String, bmp: Bitmap) { lru.put(url, bmp) }
      }

      // OkHttp disk cache honouring Cache-Control headers
      val client = OkHttpClient.Builder()
          .cache(Cache(File(context.cacheDir, "http"), 20L * 1024 * 1024))
          .build()` }
  ],
  say: 'I use stale-while-revalidate for screens like dashboards so they open instantly, TTL-based cache-aside for slow-changing data, no caching for balances before a payment, and I invalidate on events, writes and logout.',
  trap: 'Caching a balance or price and using it to authorise a payment. Display can be cached; decisions must use fresh server data.',
  iq: 'Design the caching for a dashboard that must open instantly but must never show another user\'s data.',
  quiz: [
    ['Stale-while-revalidate means…', ['Never show cache', 'Show cache immediately, refresh in background, then update', 'Only show fresh data', 'Cache forever'], 1, 'Fast first paint, eventually fresh.'],
    ['What is evicted first in an LRU cache?', ['The largest item', 'The least recently used item', 'The newest item', 'Random'], 1, 'Least recently used.'],
    ['What must clear user caches?', ['App update', 'Logout and account switch', 'Low battery', 'Nothing'], 1, 'Otherwise the next user may see private data.']
  ],
  res: [['Android: caching (memory)', 'https://developer.android.com/topic/performance/memory'], ['HTTP caching (MDN)', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching'], ['cached_network_image', 'https://pub.dev/packages/cached_network_image']]
}, {
  id: 'offline-first', module: 'data', title: 'Offline and online: sync, retries and every failure case',
  why: 'Real users are on lifts, metros and bad Wi-Fi. "Offline-first with correct failure handling" is a top mobile system-design topic and a real source of duplicate orders.',
  minutes: 15, level: 'Advanced',
  eli5: 'Write the letter into your own notebook first (local database), put a copy in the outbox (queue), and let the postman (sync worker) deliver it whenever the road opens. Number each letter so the receiver never acts on the same letter twice.',
  points: [
    'The <b>local database is the source of truth for the UI</b>. Reads come from it; the network only refreshes it.',
    'Writes go to the local DB <b>and</b> an <b>outbox</b> table in one transaction. A worker (WorkManager on Android, BGTaskScheduler or foreground sync on iOS) sends them when connected.',
    'Every queued write carries an <b>idempotency key</b> (a UUID created on the device) so a retry after a timeout cannot create a second order or charge.',
    'Retry with <b>exponential backoff and jitter</b>; stop on 4xx validation errors and surface them to the user; retry on timeouts, 5xx and connectivity loss.',
    '"Connected to Wi-Fi" is not "has internet". Treat a request\'s actual result as the truth; use connectivity events only as a hint to retry.',
    'Conflicts: <b>last-write-wins</b> with server timestamps for simple fields, per-field merges, or server-decides for anything financial. Show the user when their change was rejected.',
    'Failure cases to design for: timeout after the server committed, app killed mid-sync, duplicate delivery, out-of-order events, token expired while offline, and storage full.'
  ],
  code: [
    { label: 'Kotlin', lang: 'kotlin', code: src`
      @Entity data class Outbox(@PrimaryKey val idempotencyKey: String, val type: String, val body: String, val attempts: Int = 0)

      suspend fun placeOrder(order: Order) = db.withTransaction {
          db.orders().insert(order.copy(syncState = SyncState.PENDING))
          db.outbox().insert(Outbox(UUID.randomUUID().toString(), "order.create", json.encode(order)))
      }

      class SyncWorker(ctx: Context, p: WorkerParameters) : CoroutineWorker(ctx, p) {
          override suspend fun doWork(): Result {
              for (item in db.outbox().all()) {
                  val res = runCatching { api.send(item.type, item.body, idempotencyKey = item.idempotencyKey) }
                  when {
                      res.isSuccess -> db.outbox().delete(item)
                      res.exceptionOrNull() is ClientError -> { db.outbox().delete(item); markRejected(item) }
                      else -> return Result.retry()        // WorkManager backs off
                  }
              }
              return Result.success()
          }
      }

      val request = OneTimeWorkRequestBuilder<SyncWorker>()
          .setConstraints(Constraints(requiredNetworkType = NetworkType.CONNECTED))
          .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 30, TimeUnit.SECONDS)
          .build()` },
    { label: 'Dart', lang: 'dart', code: src`
      Future<T> withRetry<T>(Future<T> Function() call, {int max = 4}) async {
        final rnd = Random();
        for (var attempt = 0; ; attempt++) {
          try {
            return await call();
          } on DioException catch (e) {
            final status = e.response?.statusCode ?? 0;
            final retryable = status == 0 || status >= 500 || status == 429;
            if (!retryable || attempt >= max) rethrow;
            final ms = (pow(2, attempt) * 500).toInt() + rnd.nextInt(250); // backoff + jitter
            await Future<void>.delayed(Duration(milliseconds: ms));
          }
        }
      }` }
  ],
  say: 'The UI reads only from the local database. Writes go into the DB and an outbox in one transaction, a constrained background worker sends them with idempotency keys and exponential backoff, validation errors are surfaced, and conflicts are resolved by the server for anything involving money.',
  trap: 'Retrying a POST after a timeout without an idempotency key. The first request may have succeeded, so the user gets two orders.',
  tryit: 'Put the phone in airplane mode, create three items, kill the app, turn the network back on and reopen. All three should sync exactly once.',
  iq: 'Design offline order creation for a field-sales app. What happens when the request times out?',
  quiz: [
    ['A POST timed out. Safe to retry?', ['Always', 'Only with an idempotency key the server deduplicates on', 'Never', 'Only on Wi-Fi'], 1, 'The server may already have processed it.'],
    ['Which error should not be retried automatically?', ['Timeout', '503', '422 validation error', 'Connection reset'], 2, 'The same request will fail again; tell the user.'],
    ['Where does the UI read from in offline-first?', ['Network', 'Local database', 'Memory only', 'Outbox'], 1, 'The local DB is the single source of truth for the UI.']
  ],
  res: [['Build an offline-first app', 'https://developer.android.com/topic/architecture/data-layer/offline-first'], ['WorkManager', 'https://developer.android.com/develop/background-work/background-tasks/persistent'], ['Flutter: offline-first support', 'https://docs.flutter.dev/app-architecture/design-patterns/offline-first']]
}, {
  id: 'db-optimization', module: 'data', title: 'Local database best practices and optimisation',
  why: 'A slow local query on the main thread is an ANR; an unbounded table is a storage complaint. Most fixes are a handful of well-known rules.',
  minutes: 10, level: 'Intermediate',
  eli5: 'A library is quick if books are on labelled shelves (indexes), you carry many books in one trip (transactions), you only fetch the page you need (pagination), and you throw away old newspapers (pruning).',
  points: [
    '<b>Never query on the main thread</b>. Room enforces this by default; with sqflite or Drift use async APIs or a background isolate.',
    '<b>Index</b> columns used in WHERE, JOIN and ORDER BY. Do not index everything: each index slows writes and takes space.',
    '<b>Batch writes</b> in a single transaction. SQLite commits are expensive; 1,000 inserts in one transaction is dramatically faster than 1,000 auto-commits.',
    '<b>Paginate</b> with keyset paging (<code>WHERE createdAt &lt; :last ORDER BY createdAt DESC LIMIT 50</code>) rather than large OFFSETs. Paging 3 on Android; infinite scroll with a cursor in Flutter.',
    'Select only the columns you show; avoid storing big blobs (images) in rows, store a file path instead.',
    '<b>WAL</b> (write-ahead logging) lets reads run during writes; Room enables it by default on most devices.',
    'Prune old rows (keep N days of history), encrypt sensitive databases (SQLCipher), and test migrations on real old data.'
  ],
  code: [
    { label: 'SQL', lang: 'sql', code: src`
      -- Keyset pagination: stable and fast at any depth
      SELECT id, title, created_at FROM orders
      WHERE created_at < :lastSeen
      ORDER BY created_at DESC
      LIMIT 50;

      -- Check the index is used
      EXPLAIN QUERY PLAN
      SELECT * FROM orders WHERE status = 'pending' ORDER BY created_at DESC;
      -- want: SEARCH orders USING INDEX ...  (not: SCAN orders)` },
    { label: 'Dart (sqflite)', lang: 'dart', code: src`
      Future<void> saveAll(Database db, List<Order> orders) async {
        await db.transaction((txn) async {
          final batch = txn.batch();
          for (final o in orders) {
            batch.insert('orders', o.toRow(), conflictAlgorithm: ConflictAlgorithm.replace);
          }
          await batch.commit(noResult: true);
        });
      }` }
  ],
  say: 'I keep queries off the main thread, index what I filter and sort on and verify with EXPLAIN QUERY PLAN, batch writes in transactions, page with keyset pagination, store files outside the database, and prune and encrypt where needed.',
  trap: 'OFFSET pagination on a growing table: page 200 makes SQLite walk and discard 10,000 rows every time.',
  iq: 'Your order history screen gets slower as users accumulate data. What do you check?',
  quiz: [
    ['EXPLAIN QUERY PLAN shows "SCAN orders". Meaning?', ['Index used', 'Full table scan: likely a missing index', 'Query cached', 'Error'], 1, 'SEARCH ... USING INDEX is what you want.'],
    ['Fastest way to insert 2,000 rows?', ['2,000 separate inserts', 'One transaction with a batch', 'One insert per frame', 'Use OFFSET'], 1, 'One commit instead of thousands.'],
    ['Where should a 3 MB photo go?', ['A BLOB column', 'A file, with the path stored in the row', 'SharedPreferences', 'Memory only'], 1, 'Keep rows small; files belong in the file system.']
  ],
  res: [['SQLite query planner', 'https://www.sqlite.org/queryplanner.html'], ['SQLite WAL', 'https://www.sqlite.org/wal.html'], ['Paging library', 'https://developer.android.com/topic/libraries/architecture/paging/v3-overview']]
});

/* ========== 6. Performance, memory and battery ========== */
L.push({
  id: 'memory-management', module: 'perf', title: 'Memory management and leaks on ART, Dart and iOS',
  why: 'Out-of-memory crashes and slow, bloated apps usually come from a few leak patterns. Interviewers want you to name them and the tools that find them.',
  minutes: 13, level: 'Intermediate',
  eli5: 'A leak is a coat you no longer wear that stays on the hook because someone still has a note saying "this is mine". Garbage collectors throw away coats nobody points to; they cannot throw away a coat that is still on someone\'s list.',
  points: [
    '<b>ART and Dart</b> use tracing garbage collectors: anything still <b>reachable</b> from a root (static field, running thread, live object) is kept. A leak is an unwanted reference, not a missing free.',
    '<b>iOS</b> uses ARC: leaks are <b>retain cycles</b> (A → B → A), commonly closures capturing <code>self</code>, delegates declared <code>strong</code>, and timers.',
    'Classic Android leaks: a static or singleton holding an <code>Activity</code> or <code>View</code> context, listeners and callbacks not unregistered, inner classes or long coroutines holding the Activity, and Handler messages outliving it.',
    'Classic Flutter leaks: <code>AnimationController</code>, <code>TextEditingController</code>, <code>ScrollController</code>, <code>StreamSubscription</code> and timers not disposed or cancelled; closures stored in global singletons that capture a State.',
    'Large images are the biggest memory cost: a 4000×3000 photo decoded at full size is about 48 MB (4 bytes per pixel). Decode at display size.',
    'Tools: <b>LeakCanary</b> and Android Studio Memory Profiler; Xcode <b>Memory Graph</b> and Instruments <b>Leaks</b>/<b>Allocations</b>; Flutter DevTools <b>Memory</b> view and <code>leak_tracker</code>.',
    'Respond to pressure: <code>onTrimMemory</code> on Android, memory warnings on iOS, and bounded caches that can be cleared.'
  ],
  code: [
    { label: 'Kotlin', lang: 'kotlin', note: 'Application context lives as long as the process; an Activity context must not be stored in a singleton.', code: src`
      object Analytics {
          private lateinit var appContext: Context
          fun init(context: Context) { appContext = context.applicationContext } // not the Activity
      }

      class MapActivity : AppCompatActivity(), LocationListener {
          override fun onStart() { super.onStart(); locationManager.requestLocationUpdates(GPS_PROVIDER, 5000L, 10f, this) }
          override fun onStop() { locationManager.removeUpdates(this); super.onStop() } // or it leaks
          override fun onLocationChanged(l: Location) { /* ... */ }
      }` },
    { label: 'Dart', lang: 'dart', code: src`
      class _PlayerState extends State<Player> with SingleTickerProviderStateMixin {
        late final AnimationController _anim = AnimationController(vsync: this, duration: const Duration(seconds: 1));
        final _search = TextEditingController();
        StreamSubscription<Track>? _sub;
        Timer? _poll;

        @override
        void dispose() {
          _anim.dispose();
          _search.dispose();
          _sub?.cancel();
          _poll?.cancel();
          super.dispose();
        }

        @override
        Widget build(BuildContext context) => const SizedBox();
      }` }
  ],
  say: 'With garbage collection a leak is an unintended reference: a singleton holding an Activity, an unregistered listener, an undisposed controller. With ARC it is a retain cycle. I find them with LeakCanary, Xcode Memory Graph and Flutter DevTools, and decode images at display size because that is where most memory goes.',
  trap: 'Thinking "Kotlin and Dart have a garbage collector, so I cannot leak memory". GC frees only unreachable objects.',
  iq: 'Name three ways to leak an Activity, and how you would find a leak reported only in production.',
  quiz: [
    ['Why can a garbage-collected app still leak?', ['GC is lazy', 'A live reference keeps the object reachable', 'Kotlin has no GC', 'It cannot'], 1, 'Reachable objects are never collected.'],
    ['Roughly how much memory does a 4000×3000 ARGB bitmap take?', ['4.8 MB', '12 MB', '48 MB', '480 MB'], 2, '12 million pixels × 4 bytes ≈ 48 MB.'],
    ['Which Flutter object must be disposed?', ['Text', 'AnimationController', 'Padding', 'const widgets'], 1, 'Controllers hold tickers and listeners.']
  ],
  res: [['Manage your app\'s memory', 'https://developer.android.com/topic/performance/memory'], ['LeakCanary', 'https://square.github.io/leakcanary/'], ['Flutter DevTools: Memory', 'https://docs.flutter.dev/tools/devtools/memory']]
}, {
  id: 'jank-and-startup', module: 'perf', title: 'Smooth frames and fast start-up',
  why: 'Jank and slow cold starts are what users notice first, and both are measured by the stores (Android vitals, Xcode Organizer).',
  minutes: 11, level: 'Intermediate',
  eli5: 'The screen is a flip-book drawn 60 or 120 times a second. If one page takes too long to draw, the book stutters. Start-up is the time between opening the book and seeing the first page.',
  points: [
    'Jank = a frame that missed its deadline (16.7 ms at 60 Hz, 8.3 ms at 120 Hz). Profile in <b>release/profile mode on a real, mid-range device</b>; debug builds are much slower.',
    '<b>Cold start</b>: process created from scratch. <b>Warm</b>: process exists, Activity recreated. <b>Hot</b>: Activity brought back to front. Optimise cold start first.',
    'Start-up killers: heavy work in <code>Application.onCreate</code> or <code>main()</code> before <code>runApp</code>, synchronous disk reads, initialising every SDK eagerly, big JSON on launch.',
    'Android: <b>Baseline Profiles</b> precompile hot code paths, App Startup library to order initialisers, Macrobenchmark to measure. iOS: reduce dylib count and work in <code>didFinishLaunching</code>.',
    'Flutter: start only what the first screen needs before <code>runApp</code>; defer Firebase extras, analytics and caches until after the first frame (<code>WidgetsBinding.instance.addPostFrameCallback</code>).',
    'Jank fixes: smaller rebuilds, lazy lists, images at display size, avoiding <code>saveLayer</code> (Opacity on big subtrees, some clips), moving parsing to isolates.'
  ],
  code: [
    { label: 'Dart', lang: 'dart', code: src`
      Future<void> main() async {
        WidgetsFlutterBinding.ensureInitialized();
        await Firebase.initializeApp();            // needed before first screen
        final session = await Session.load();      // small, needed for routing
        runApp(App(session: session));

        // Everything else after the first frame is on screen
        WidgetsBinding.instance.addPostFrameCallback((_) {
          unawaited(Analytics.init());
          unawaited(RemoteConfigCache.warmUp());
        });
      }` },
    { label: 'Kotlin', lang: 'kotlin', code: src`
      // Macrobenchmark: measure cold start on a real device in CI
      @RunWith(AndroidJUnit4::class)
      class StartupBenchmark {
          @get:Rule val rule = MacrobenchmarkRule()
          @Test fun coldStart() = rule.measureRepeated(
              packageName = "com.example.app",
              metrics = listOf(StartupTimingMetric()),
              iterations = 5,
              startupMode = StartupMode.COLD,
          ) { pressHome(); startActivityAndWait() }
      }` }
  ],
  say: 'I measure in profile or release mode on a mid-range device, fix cold start by doing only what the first screen needs and deferring the rest, ship Baseline Profiles on Android, and fix jank by shrinking rebuilds, decoding images at display size and moving heavy work off the UI thread.',
  trap: 'Profiling in debug mode and "optimising" things that are only slow because of debug checks and JIT.',
  iq: 'Your app takes 4 seconds to show the first screen. Walk me through how you would get it under 1.5.',
  quiz: [
    ['Which start-up type should you optimise first?', ['Hot', 'Warm', 'Cold', 'None'], 2, 'Cold start does the most work and is what users feel after the process is killed.'],
    ['Where should analytics initialisation usually go?', ['Before runApp, awaited', 'After the first frame', 'In build()', 'In a widget constructor'], 1, 'It is not needed to draw the first screen.'],
    ['What do Baseline Profiles do?', ['Shrink APK', 'Precompile hot code paths so start-up and first interactions are faster', 'Profile memory', 'Obfuscate'], 1, 'ART uses the profile for ahead-of-time compilation.']
  ],
  res: [['App startup time', 'https://developer.android.com/topic/performance/vitals/launch-time'], ['Baseline Profiles', 'https://developer.android.com/topic/performance/baselineprofiles/overview'], ['Flutter performance profiling', 'https://docs.flutter.dev/perf/ui-performance']]
}, {
  id: 'cpu-battery', module: 'perf', title: 'CPU and battery optimisation',
  why: 'Battery drain gets apps uninstalled and flagged in Android vitals. The cause is usually waking the device too often, not "slow code".',
  minutes: 10, level: 'Intermediate',
  eli5: 'The radio and GPS are the hungriest parts of the phone. Every time you wake them for one tiny job they stay warm for a while. Do several small jobs in one trip.',
  points: [
    'Biggest drains: <b>radio wake-ups</b> (many small requests), <b>GPS</b> at high accuracy, <b>wake locks</b> held too long, busy loops and polling, and animating off-screen.',
    '<b>Batch and defer</b>: combine requests, use WorkManager constraints (charging, unmetered) for non-urgent sync, prefer push or sockets over polling.',
    'Android <b>Doze</b> and <b>App Standby buckets</b> restrict jobs, alarms and network for idle apps; design for delayed execution, use FCM high-priority messages only for user-visible events.',
    'Location: use the lowest accuracy and the longest interval the feature tolerates; stop updates when not needed; geofences instead of constant tracking.',
    'CPU: avoid repeated work (memoise), move heavy work to background threads, stop timers and animations when the app is paused, and do not re-parse the same JSON.',
    'Measure: Android Studio Energy Profiler / Power Profiler, Battery Historian, Xcode Energy gauge and Instruments.'
  ],
  code: [
    { label: 'Kotlin', lang: 'kotlin', code: src`
      // Non-urgent sync: let the system pick a cheap moment
      val sync = PeriodicWorkRequestBuilder<CatalogSyncWorker>(6, TimeUnit.HOURS)
          .setConstraints(
              Constraints(requiredNetworkType = NetworkType.UNMETERED, requiresCharging = true)
          ).build()
      WorkManager.getInstance(context)
          .enqueueUniquePeriodicWork("catalog", ExistingPeriodicWorkPolicy.KEEP, sync)` },
    { label: 'Dart', lang: 'dart', code: src`
      // Poll only while the screen is visible and the app is in the foreground
      class _StatusState extends State<Status> with WidgetsBindingObserver {
        Timer? _t;
        void _start() => _t ??= Timer.periodic(const Duration(seconds: 30), (_) => refresh());
        void _stop() { _t?.cancel(); _t = null; }

        @override
        void didChangeAppLifecycleState(AppLifecycleState s) {
          if (s == AppLifecycleState.resumed) { _start(); } else { _stop(); }
        }

        @override
        void initState() { super.initState(); WidgetsBinding.instance.addObserver(this); _start(); }
        @override
        void dispose() { WidgetsBinding.instance.removeObserver(this); _stop(); super.dispose(); }
        @override
        Widget build(BuildContext context) => const SizedBox();
      }` }
  ],
  say: 'Battery is mostly about wake-ups: I batch network calls, defer non-urgent work with WorkManager constraints, prefer push to polling, use the lowest location accuracy that works, and stop timers and animations when the app is in the background.',
  trap: 'Polling an API every 5 seconds "just while the app is open" but never stopping the timer when the app goes to the background.',
  iq: 'Users report the app drains battery overnight. How do you investigate?',
  quiz: [
    ['Which is usually the bigger drain?', ['A for-loop of 1,000 additions', 'Waking the cellular radio for many small requests', 'Drawing a Text widget', 'A const constructor'], 1, 'Radio wake-ups and tail time cost far more energy.'],
    ['Best way to run a non-urgent daily sync on Android?', ['A foreground service', 'WorkManager periodic work with constraints', 'AlarmManager every minute', 'A while(true) loop'], 1, 'Let the system schedule it efficiently.'],
    ['What does Doze do?', ['Speeds up the CPU', 'Defers jobs, alarms and network for idle devices', 'Deletes caches', 'Disables push'], 1, 'Apps get maintenance windows instead of constant access.']
  ],
  res: [['Optimize for battery life', 'https://developer.android.com/topic/performance/power'], ['Doze and App Standby', 'https://developer.android.com/training/monitoring-device-state/doze-standby'], ['Apple: Improving your app\'s performance', 'https://developer.apple.com/documentation/xcode/improving-your-app-s-performance']]
}, {
  id: 'lists-images', module: 'perf', title: 'Fast lists and images',
  why: 'Feeds, order lists and catalogues are where scrolling jank and memory spikes happen. The fixes are mechanical once you know them.',
  minutes: 9, level: 'Core',
  eli5: 'Do not build a 10,000-seat theatre for an audience of 10 visible people. Build the seats people can see and swap the names on them as they scroll.',
  points: [
    'Use lazy, recycling lists: <code>ListView.builder</code> / <code>SliverList</code> in Flutter, <code>LazyColumn</code> in Compose, <code>RecyclerView</code> with <code>DiffUtil</code>/<code>ListAdapter</code>, <code>List</code> or <code>LazyVStack</code> in SwiftUI.',
    'Give items stable <b>keys</b> (<code>key = { it.id }</code> in LazyColumn, <code>ValueKey</code> in Flutter) so updates do not rebuild or re-animate everything.',
    'Set <code>itemExtent</code> or <code>prototypeItem</code> in Flutter when rows have a fixed height; layout becomes cheaper and jumping is accurate.',
    'Decode images at display size: Flutter <code>cacheWidth</code>/<code>cacheHeight</code> (or <code>memCacheWidth</code> in cached_network_image), Coil/Glide sizing on Android.',
    'Request resized images from the server or CDN; do not download a 4 MB original for a 64-pixel avatar.',
    'Paginate (load 20 to 50 at a time) and show shimmer placeholders with fixed sizes so content does not jump.'
  ],
  code: [
    { label: 'Dart', lang: 'dart', code: src`
      ListView.builder(
        itemCount: products.length,
        itemExtent: 96,                                  // fixed row height
        itemBuilder: (context, i) {
          final p = products[i];
          return ListTile(
            key: ValueKey(p.id),
            leading: CachedNetworkImage(
              imageUrl: p.thumbUrl,
              memCacheWidth: (56 * MediaQuery.devicePixelRatioOf(context)).round(),
              width: 56, height: 56, fit: BoxFit.cover,
            ),
            title: Text(p.name),
          );
        },
      );` },
    { label: 'Kotlin (Compose)', lang: 'kotlin', code: src`
      LazyColumn {
          items(products, key = { it.id }) { p ->
              ListItem(
                  leadingContent = { AsyncImage(model = p.thumbUrl, contentDescription = null, modifier = Modifier.size(56.dp)) },
                  headlineContent = { Text(p.name) },
              )
          }
      }` }
  ],
  say: 'Lists must be lazy and keyed, rows should have predictable sizes, and images must be decoded at the size they are displayed, ideally fetched at that size from a CDN. With that and pagination, long lists stay smooth and memory stays flat.',
  trap: '<code>ListView(children: items.map(...).toList())</code> for hundreds of items, which builds every row up front.',
  iq: 'A product grid stutters and memory climbs while scrolling. What are your first three changes?',
  quiz: [
    ['Which Flutter list builds rows lazily?', ['ListView(children: [...])', 'ListView.builder', 'Column', 'Wrap'], 1, 'Only visible rows are built.'],
    ['What does memCacheWidth do?', ['Resizes on the server', 'Decodes the image into memory at that width', 'Compresses on disk', 'Nothing'], 1, 'Decoded size drives memory use.'],
    ['Why keys in LazyColumn?', ['Styling', 'Stable identity across updates and moves', 'Required to compile', 'Accessibility'], 1, 'Keys keep item state and animations attached to the right item.']
  ],
  res: [['Flutter: work with long lists', 'https://docs.flutter.dev/cookbook/lists/long-lists'], ['Compose lists and grids', 'https://developer.android.com/develop/ui/compose/lists']]
});

/* ========== 7. Responsive UI and languages ========== */
L.push({
  id: 'responsive-layouts', module: 'ui', title: 'Responsive and adaptive layouts for every screen size',
  why: 'Apps now run on small phones, foldables, tablets, desktop windows and the web. Layouts that only work on one phone size break in reviews and on resizable windows.',
  minutes: 13, level: 'Intermediate',
  eli5: '<b>Responsive</b> is water filling any glass: the same layout stretches and wraps. <b>Adaptive</b> is choosing a different glass for a different drink: a phone gets a bottom bar, a tablet gets a side rail and two panes.',
  points: [
    'Decide by the <b>space your widget has</b>, not the device type. Flutter: <code>LayoutBuilder</code> gives the parent\'s constraints; <code>MediaQuery.sizeOf(context)</code> gives the window size.',
    'Use <b>breakpoints</b> in logical pixels. Material\'s window size classes are compact (&lt; 600 dp), medium (600 to 839), expanded (840+), with large and extra-large above that.',
    'Phone: bottom navigation, single pane. Medium: navigation rail, maybe two columns. Expanded: rail or drawer plus list-detail panes.',
    'Use flexible widgets (<code>Expanded</code>, <code>Flexible</code>, <code>Wrap</code>, <code>FractionallySizedBox</code>, <code>AspectRatio</code>) instead of hard-coded widths. Constrain reading width (about 600 to 700 px max) on large screens.',
    'Respect <b>text scaling</b> and <b>SafeArea</b>/insets (notches, gesture bars, keyboards, foldable hinges). Test at 200% font size.',
    'Scaling packages like <code>flutter_screenutil</code> scale sizes from a design canvas. Fine for pixel-matching phone designs, but scaling everything on a tablet gives giant buttons; combine with breakpoints rather than relying on it alone.',
    'Android: Compose <code>WindowSizeClass</code>, <code>ListDetailPaneScaffold</code>. iOS: size classes (compact/regular), <code>NavigationSplitView</code>.'
  ],
  code: [
    { label: 'Dart', lang: 'dart', code: src`
      enum WindowClass { compact, medium, expanded }
      WindowClass classify(double width) =>
          width < 600 ? WindowClass.compact : width < 840 ? WindowClass.medium : WindowClass.expanded;

      class OrdersShell extends StatelessWidget {
        const OrdersShell({super.key});
        @override
        Widget build(BuildContext context) {
          return LayoutBuilder(builder: (context, c) {
            switch (classify(c.maxWidth)) {
              case WindowClass.compact:
                return const Scaffold(body: OrderList(), bottomNavigationBar: AppBottomNav());
              case WindowClass.medium:
                return const Row(children: [AppRail(), Expanded(child: OrderList())]);
              case WindowClass.expanded:
                return const Row(children: [
                  AppRail(),
                  SizedBox(width: 360, child: OrderList()),
                  VerticalDivider(width: 1),
                  Expanded(child: OrderDetail()),
                ]);
            }
          });
        }
      }` },
    { label: 'Kotlin (Compose)', lang: 'kotlin', code: src`
      @Composable
      fun OrdersShell(windowSize: WindowSizeClass) {
          when (windowSize.widthSizeClass) {
              WindowWidthSizeClass.Compact -> Scaffold(bottomBar = { AppBottomBar() }) { OrderList(Modifier.padding(it)) }
              WindowWidthSizeClass.Medium -> Row { AppRail(); OrderList(Modifier.weight(1f)) }
              else -> Row { AppRail(); OrderList(Modifier.width(360.dp)); OrderDetail(Modifier.weight(1f)) }
          }
      }` },
    { label: 'Swift', lang: 'swift', code: src`
      struct OrdersShell: View {
          @State private var selected: Order.ID?
          var body: some View {
              // Collapses to a stack on iPhone, two columns on iPad and Mac
              NavigationSplitView {
                  OrderList(selection: $selected)
              } detail: {
                  if let selected { OrderDetail(id: selected) } else { Text("Pick an order") }
              }
          }
      }` }
  ],
  say: 'I lay out by available space with LayoutBuilder or window size classes, switch navigation and panes at standard breakpoints, use flexible widgets instead of fixed widths, and test with large text, landscape, split screen and foldables.',
  trap: 'Checking <code>Platform.isAndroid</code> or the device model to choose a layout. A phone app in a desktop window or an iPad in split view breaks that logic.',
  tryit: 'Run your Flutter app on macOS or in Chrome and drag the window from 320 px to 1600 px wide. Note every overflow stripe and fix it.',
  iq: 'How would you make an existing phone-only app work well on tablets and foldables?',
  quiz: [
    ['What should drive layout choice?', ['Device model', 'Available width/constraints', 'OS version', 'Screen DPI only'], 1, 'Windows can be any size on any device.'],
    ['Width 700 dp falls in which Material window class?', ['Compact', 'Medium', 'Expanded', 'Large'], 1, 'Medium is 600 to 839 dp.'],
    ['Risk of scaling every size with a design-canvas package on tablets?', ['None', 'Oversized controls instead of better use of space', 'Crashes', 'Slower builds'], 1, 'Big screens need different layouts, not bigger buttons.']
  ],
  res: [['Flutter adaptive and responsive design', 'https://docs.flutter.dev/ui/adaptive-responsive'], ['Window size classes', 'https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes'], ['Apple HIG: Layout', 'https://developer.apple.com/design/human-interface-guidelines/layout']]
}, {
  id: 'ui-packages', module: 'ui', title: 'Which UI, responsiveness and state packages to use, and when',
  why: 'Teams lose weeks to the wrong package. A senior developer chooses by maintenance, platform support and how much it locks you in.',
  minutes: 9, level: 'Intermediate',
  eli5: 'Packages are tools from a hardware shop. Buy the one that does the job, comes from a shop that will still be open next year, and that you can swap for another brand without rebuilding the house.',
  points: [
    '<b>Layout</b>: start with built-ins (<code>LayoutBuilder</code>, <code>MediaQuery</code>, <code>Flex</code>, <code>Wrap</code>, slivers). Add <code>flutter_adaptive_scaffold</code>-style helpers only if they save real work.',
    '<b>Pixel scaling</b>: <code>flutter_screenutil</code> when designs are strictly phone-sized and the team needs pixel parity; combine with breakpoints for tablets.',
    '<b>State</b>: <code>flutter_bloc</code> (structured, event-driven), <code>riverpod</code> (dependency graph, async, testing), <code>provider</code> (simple apps). Pick one per app.',
    '<b>Navigation</b>: <code>go_router</code> (official, URL-based, deep links, redirects for auth). <b>DI</b>: <code>get_it</code> (service locator) or Riverpod providers.',
    '<b>Models</b>: <code>freezed</code> + <code>json_serializable</code> for immutable classes and JSON; or Dart 3 sealed classes and records for simpler cases.',
    'Evaluate a package by: pub points and likes, last release date, open issues, platforms listed (Android, iOS, web, macOS, Windows, Linux), null safety and Dart 3 support, and licence.',
    'Wrap any package you might replace behind your own interface (see the Adapter lesson) so swapping it touches one file.'
  ],
  code: [
    { label: 'Dart', lang: 'dart', note: 'A redirect in go_router keeps auth rules in one place.', code: src`
      final router = GoRouter(
        refreshListenable: authNotifier,
        redirect: (context, state) {
          final loggedIn = authNotifier.isLoggedIn;
          final atLogin = state.matchedLocation == '/login';
          if (!loggedIn && !atLogin) return '/login';
          if (loggedIn && atLogin) return '/';
          return null;
        },
        routes: [
          GoRoute(path: '/', builder: (_, __) => const DashboardPage()),
          GoRoute(path: '/login', builder: (_, __) => const LoginPage()),
          GoRoute(path: '/orders/:id', builder: (_, s) => OrderPage(id: s.pathParameters['id']!)),
        ],
      );` }
  ],
  say: 'I prefer built-ins first, then well-maintained packages that support all my target platforms, one choice per concern (one state library, one router), and I wrap anything replaceable behind an interface.',
  trap: 'Mixing GetX, Provider and Bloc in one app because different developers liked different ones.',
  iq: 'How do you decide whether to add a third-party package?',
  quiz: [
    ['First thing to check before adding a plugin to a desktop+mobile app?', ['Logo', 'Which platforms it supports', 'Number of files', 'Author\'s country'], 1, 'An Android/iOS-only plugin breaks desktop builds or needs a fallback.'],
    ['go_router redirect is good for…', ['Animations', 'Central auth and onboarding rules', 'Database', 'Theming'], 1, 'It runs on every navigation.'],
    ['Why wrap a package behind your own interface?', ['Speed', 'Swapping or mocking it touches one place', 'Required by pub', 'Smaller APK'], 1, 'Limits lock-in and helps testing.']
  ],
  res: [['pub.dev scoring', 'https://pub.dev/help/scoring'], ['go_router', 'https://pub.dev/packages/go_router'], ['freezed', 'https://pub.dev/packages/freezed']]
}, {
  id: 'localization-rtl', module: 'ui', title: 'Multilingual apps: localization, plurals and RTL',
  why: 'Apps serving the Middle East and India need Arabic (right-to-left) and several scripts. Hard-coded strings and left/right padding break instantly.',
  minutes: 11, level: 'Core',
  eli5: 'Localization is giving every sentence a name tag ("greeting") and keeping a dictionary per language. RTL is reading the whole page from the other side, so "start" and "end" matter, not "left" and "right".',
  points: [
    'Never hard-code user-facing strings. Flutter: <code>flutter_localizations</code> + <code>intl</code> with ARB files and generated <code>AppLocalizations</code>, or <code>easy_localization</code> with JSON. Android: <code>strings.xml</code> per locale. iOS: String Catalogs (<code>.xcstrings</code>).',
    'Use ICU <b>plurals and placeholders</b> (<code>{count, plural, =0{No orders} =1{1 order} other{{count} orders}}</code>); word order differs between languages.',
    'Format numbers, currency and dates with the locale (<code>NumberFormat.currency</code>, <code>DateFormat</code>), never string concatenation.',
    '<b>RTL</b>: use <code>EdgeInsetsDirectional</code>, <code>AlignmentDirectional</code>, <code>start/end</code> (Compose and Android <code>paddingStart</code>), leading/trailing in SwiftUI. Flutter flips Row order automatically for RTL locales.',
    'Mirror directional icons (back arrows) but not logos, media controls or numbers.',
    'Let users change language in-app and persist it; Android 13+ also supports per-app language in system settings.',
    'Check font coverage for Arabic, Devanagari and others, and test with long German-style strings for overflow.'
  ],
  code: [
    { label: 'ARB', lang: 'json', code: src`
      {
        "ordersCount": "{count, plural, =0{No orders yet} =1{1 order} other{{count} orders}}",
        "@ordersCount": { "placeholders": { "count": { "type": "int" } } },
        "greeting": "Hello, {name}",
        "@greeting": { "placeholders": { "name": { "type": "String" } } }
      }` },
    { label: 'Dart', lang: 'dart', code: src`
      final l10n = AppLocalizations.of(context)!;
      Padding(
        padding: const EdgeInsetsDirectional.only(start: 16, end: 8), // flips in Arabic
        child: Row(children: [
          Text(l10n.ordersCount(orders.length)),
          const Spacer(),
          Text(NumberFormat.currency(locale: Localizations.localeOf(context).toString(), symbol: 'AED ')
              .format(total / 100)),
        ]),
      );` }
  ],
  say: 'All strings live in per-locale resource files with ICU plurals and placeholders, numbers and dates are formatted by locale, and layouts use start and end instead of left and right so Arabic mirrors correctly.',
  trap: 'Building sentences with "+": <code>"You have " + n + " orders"</code>. It cannot be translated correctly and breaks plurals.',
  iq: 'How would you add Arabic to an existing Flutter app?',
  quiz: [
    ['Which padding flips automatically in RTL?', ['EdgeInsets.only(left: 16)', 'EdgeInsetsDirectional.only(start: 16)', 'Both', 'Neither'], 1, 'Directional variants follow text direction.'],
    ['Why ICU plural syntax?', ['Shorter files', 'Languages have different plural rules', 'Faster rendering', 'Required for English'], 1, 'Arabic, for example, has several plural forms.'],
    ['Should a company logo be mirrored in RTL?', ['Yes', 'No', 'Only on iOS', 'Only on tablets'], 1, 'Only directional imagery is mirrored.']
  ],
  res: [['Flutter internationalization', 'https://docs.flutter.dev/ui/accessibility-and-internationalization/internationalization'], ['Android: support different languages', 'https://developer.android.com/training/basics/supporting-devices/languages'], ['easy_localization', 'https://pub.dev/packages/easy_localization']]
});

/* ========== 8. Networking and real-time ========== */
L.push({
  id: 'http-interceptors', module: 'network', title: 'HTTP clients, interceptors and safe token refresh',
  why: 'Expired tokens, parallel 401s and endless refresh loops are among the most common production bugs in API-driven apps.',
  minutes: 14, level: 'Intermediate',
  eli5: 'An interceptor is a receptionist every request walks past: it pins on your badge (token), and if the door says "badge expired", it fetches one new badge for the whole queue, not one per person.',
  points: [
    'Clients: <b>Dio</b> (Flutter), <b>OkHttp + Retrofit</b> (Android), <b>URLSession</b> (iOS). All support interceptors or equivalent middleware.',
    'Request interceptor: attach <code>Authorization</code>, locale and app version headers; skip auth on login and refresh endpoints.',
    'Response/error interceptor: on <b>401</b>, refresh <b>once</b> and retry the original request once. Mark retried requests so a second 401 logs out instead of looping.',
    'Many requests can fail with 401 at the same moment. Use a <b>single in-flight refresh</b> (a shared Future, a mutex, OkHttp <code>Authenticator</code> with synchronisation, or Dio <code>QueuedInterceptor</code>) so only one refresh call is made.',
    'Some APIs return 200 with an error body meaning "session revoked". Handle that in the response interceptor, not scattered across screens.',
    'Distinguish errors: <b>401</b> refresh, <b>403</b> forbidden (no refresh), <b>revoked device</b> force logout, <b>4xx</b> show message, <b>5xx/timeout</b> retry or offline UI.',
    'Set connect, send and receive timeouts; cancel requests when the screen closes (Dio <code>CancelToken</code>, coroutine cancellation).'
  ],
  code: [
    { label: 'Dart (Dio)', lang: 'dart', note: 'The pattern used by a production payments app: one shared refresh, one retry, and logout when refresh fails.', code: src`
      class AuthInterceptor extends QueuedInterceptor {
        AuthInterceptor(this._dio, this._tokens, this._session);
        final Dio _dio; final TokenStore _tokens; final SessionManager _session;
        static const _retried = 'auth_retried';

        @override
        void onRequest(RequestOptions o, RequestInterceptorHandler h) async {
          final t = await _tokens.access();
          if (t != null && !o.path.startsWith('/auth/')) o.headers['Authorization'] = 'Bearer $t';
          h.next(o);
        }

        @override
        void onError(DioException e, ErrorInterceptorHandler h) async {
          final o = e.requestOptions;
          if (e.response?.statusCode != 401 || o.extra[_retried] == true || o.path.startsWith('/auth/')) {
            return h.next(e);
          }
          final ok = await _session.refreshOnce();          // shared Future inside
          if (!ok) { await _session.logout(); return h.next(e); }
          o.extra[_retried] = true;
          o.headers['Authorization'] = 'Bearer \${await _tokens.access()}';
          try { h.resolve(await _dio.fetch(o)); } on DioException catch (err) { h.next(err); }
        }
      }` },
    { label: 'Kotlin (OkHttp)', lang: 'kotlin', code: src`
      class TokenAuthenticator(private val tokens: TokenStore, private val api: AuthApi) : Authenticator {
          override fun authenticate(route: Route?, response: Response): Request? {
              if (response.request.header("X-Retried") != null) return null   // give up: logout
              synchronized(this) {
                  val current = tokens.access
                  val sent = response.request.header("Authorization")?.removePrefix("Bearer ")
                  // another thread may have refreshed already
                  val fresh = if (sent != current) current else api.refreshBlocking(tokens.refresh)?.also { tokens.access = it }
                  fresh ?: return null
                  return response.request.newBuilder()
                      .header("Authorization", "Bearer $fresh").header("X-Retried", "1").build()
              }
          }
      }` }
  ],
  say: 'Auth lives in one interceptor: it attaches tokens, and on a 401 performs a single shared refresh, retries the original request once, and logs out if refresh fails. Different error classes get different handling, and requests are cancelled when screens close.',
  trap: 'Refreshing the token on every app start "to be safe", or letting five parallel 401s each call refresh. Refresh tokens are often single-use, so the second refresh invalidates the first and logs the user out.',
  iq: 'Ten requests fire at once and all get 401. Walk me through what your client does.',
  quiz: [
    ['Ten parallel requests get 401. How many refresh calls should be made?', ['10', '1', '0', 'One per screen'], 1, 'Share one in-flight refresh; others wait and retry.'],
    ['The retried request gets 401 again. Next step?', ['Refresh again', 'Stop and log out', 'Retry forever', 'Ignore'], 1, 'A second 401 means the session is dead; avoid loops.'],
    ['Which status should not trigger token refresh?', ['401', '403', 'Both', 'Neither'], 1, '403 means authenticated but not allowed.']
  ],
  res: [['Dio', 'https://pub.dev/packages/dio'], ['OkHttp: Authenticator / recipes', 'https://square.github.io/okhttp/recipes/'], ['URLSession', 'https://developer.apple.com/documentation/foundation/urlsession']]
}, {
  id: 'sockets', module: 'network', title: 'Real-time sockets: connection lifecycle, reconnects and resync',
  why: 'Live order status, chat, driver tracking and dashboards use WebSockets or Socket.IO. The hard part is not connecting; it is what happens on reconnect, background and token expiry.',
  minutes: 15, level: 'Advanced',
  eli5: 'A socket is a phone call that stays open. Calls drop in tunnels. A good app redials with growing pauses, says "where were we?" when it reconnects (resync), hangs up when you put the phone in your pocket, and does not take two calls at once.',
  points: [
    '<b>WebSocket</b> is a standard protocol (HTTP upgrade, then full-duplex frames). <b>Socket.IO</b> is its own protocol on top (with fallback to long polling, rooms, acks, automatic reconnection and heartbeats); a Socket.IO client cannot talk to a plain WebSocket server.',
    'Lifecycle: connect with auth (token in the handshake), subscribe/join rooms, receive events, handle disconnect, reconnect, <b>re-join rooms</b>, then <b>resync</b> missed state over REST.',
    'Events can be missed while disconnected. Treat socket events as hints ("order 42 changed") and fetch the truth, or use sequence numbers and request a replay from the last seen one.',
    'Reconnect with <b>exponential backoff and jitter</b>, and cap it. On an auth error ("unauthorized: invalid token"), refresh the token and reconnect once; do not hammer the server.',
    '<b>Heartbeats</b> (ping/pong) detect dead connections that TCP alone reports late.',
    'Mobile realities: iOS suspends the app soon after it backgrounds, so the socket dies; Android may keep it briefly but Doze cuts network. Disconnect on background, reconnect and resync on resume, and use <b>push notifications</b> for events while closed.',
    'Keep exactly <b>one</b> socket per app session in a service (not per screen), expose events as streams, and dispose it on logout.'
  ],
  code: [
    { label: 'Dart (socket_io_client)', lang: 'dart', note: 'Simplified from a production food-ordering seller app.', code: src`
      class LiveOrdersService {
        io.Socket? _socket;
        final _orders = StreamController<OrderEvent>.broadcast();
        final _reconnected = StreamController<void>.broadcast();
        Stream<OrderEvent> get orders => _orders.stream;
        Stream<void> get reconnected => _reconnected.stream;   // listeners refetch over REST
        bool _hadConnection = false;

        void connect(String url, String token) {
          _socket?.dispose();
          _socket = io.io(url, io.OptionBuilder()
              .setTransports(['websocket'])
              .setAuth({'token': token})
              .enableReconnection()
              .disableAutoConnect()
              .build())
            ..onConnect((_) {
              if (_hadConnection) _reconnected.add(null);
              _hadConnection = true;
              _socket!.emit('outlet:join', {'outletId': currentOutletId});
            })
            ..onConnectError((err) async {
              if ('$err'.contains('unauthorized')) {
                final fresh = await session.refreshOnce();
                if (fresh) connect(url, (await tokens.access())!); else await session.logout();
              }
            })
            ..on('order:status_changed', (d) => _orders.add(OrderEvent.fromJson(d as Map<String, dynamic>)))
            ..connect();
        }

        void disconnect() { _socket?.dispose(); _socket = null; }
      }` },
    { label: 'Kotlin (OkHttp WebSocket)', lang: 'kotlin', code: src`
      class LiveClient(private val client: OkHttpClient, private val scope: CoroutineScope) {
          private var attempt = 0
          private var ws: WebSocket? = null

          fun connect(token: String) {
              val req = Request.Builder().url("wss://api.example.com/live").header("Authorization", "Bearer $token").build()
              ws = client.newWebSocket(req, object : WebSocketListener() {
                  override fun onOpen(webSocket: WebSocket, response: Response) { attempt = 0; resyncFromRest() }
                  override fun onMessage(webSocket: WebSocket, text: String) { events.tryEmit(parse(text)) }
                  override fun onFailure(webSocket: WebSocket, t: Throwable, response: Response?) { scheduleReconnect(token) }
              })
          }

          private fun scheduleReconnect(token: String) = scope.launch {
              val delayMs = minOf(30_000L, 1000L shl attempt++) + Random.nextLong(500)
              delay(delayMs); connect(token)
          }
      }` }
  ],
  say: 'I keep one socket per session in a service, authenticate in the handshake, rejoin rooms and resync over REST after every reconnect because events are lost while offline, back off with jitter, refresh the token once on auth errors, and disconnect in the background, relying on push while the app is closed.',
  trap: 'Opening a new socket in each screen\'s initState, or trusting that every event arrived. After a reconnect the UI silently shows stale order statuses.',
  tryit: 'Connect, then toggle airplane mode for 30 seconds while the server changes an order. After reconnect, does your UI show the new status without a manual refresh?',
  iq: 'Design the real-time order updates for a restaurant tablet. What happens when Wi-Fi drops for a minute?',
  quiz: [
    ['Can a Socket.IO client connect to a plain WebSocket server?', ['Yes', 'No: Socket.IO has its own protocol on top', 'Only on Android', 'Only with polling'], 1, 'Both ends must speak Socket.IO.'],
    ['After reconnecting, what must the client do?', ['Nothing', 'Rejoin rooms and resync missed state', 'Clear the cache', 'Restart the app'], 1, 'Events sent while offline were lost.'],
    ['How should a closed iOS app learn about a new order?', ['Socket stays open', 'Push notification', 'Polling every second', 'It cannot'], 1, 'Suspended apps cannot hold sockets.']
  ],
  res: [['WebSockets API (MDN)', 'https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API'], ['Socket.IO docs', 'https://socket.io/docs/v4/'], ['socket_io_client (Dart)', 'https://pub.dev/packages/socket_io_client']]
}, {
  id: 'network-failures', module: 'network', title: 'Network failure handling: timeouts, retries and honest UI',
  why: 'Every request can fail in several distinct ways. Treating them all as "Something went wrong" frustrates users and hides bugs.',
  minutes: 10, level: 'Intermediate',
  eli5: 'A parcel can fail to arrive because the road is closed (no connection), the shop is shut (5xx), the address is wrong (4xx), or it is just late (timeout). Each needs a different reaction.',
  points: [
    'Model results explicitly: a <code>Result</code>/<code>Either</code> type or sealed failure classes (<code>NoConnection</code>, <code>Timeout</code>, <code>Unauthorized</code>, <code>Validation(fields)</code>, <code>Server</code>, <code>Unknown</code>).',
    'Map errors once in the repository layer; the UI shows the right message and action (Retry, Fix the field, Log in again, Contact support).',
    'Retry only <b>idempotent</b> requests automatically (GET, or POST with an idempotency key). Respect <code>Retry-After</code> on 429 and 503.',
    'Timeouts: a short connect timeout (a few seconds), a longer read timeout for slow endpoints, and an overall deadline for the user action.',
    'Show cached data with an offline banner instead of an empty error page when possible.',
    'Report non-fatal network errors with context (endpoint, status, request id) to Crashlytics or Sentry, without personal data.'
  ],
  code: [
    { label: 'Dart', lang: 'dart', code: src`
      sealed class Failure { const Failure(); }
      class NoConnection extends Failure { const NoConnection(); }
      class TimedOut extends Failure { const TimedOut(); }
      class Unauthorized extends Failure { const Unauthorized(); }
      class Invalid extends Failure { const Invalid(this.fields); final Map<String, String> fields; }
      class ServerError extends Failure { const ServerError(this.status); final int status; }

      Failure mapDioError(DioException e) => switch (e.type) {
            DioExceptionType.connectionError => const NoConnection(),
            DioExceptionType.connectionTimeout || DioExceptionType.receiveTimeout => const TimedOut(),
            _ => switch (e.response?.statusCode) {
                401 => const Unauthorized(),
                422 => Invalid(Map<String, String>.from(e.response!.data['errors'] as Map)),
                final int s when s >= 500 => ServerError(s),
                _ => const ServerError(0),
              },
          };` }
  ],
  say: 'I map transport errors once into typed failures in the repository, show a specific message and action for each, retry automatically only idempotent calls with backoff, and fall back to cached data with an offline banner.',
  trap: 'Retrying a 422 validation error three times, or showing a generic error toast for "no internet".',
  iq: 'How does your app behave when the user taps Save in a tunnel?',
  quiz: [
    ['Which should the UI answer with "Fix the highlighted fields"?', ['Timeout', '422 validation', '503', 'No connection'], 1, 'Validation errors carry field details.'],
    ['Server returns 429 with Retry-After: 30. You should…', ['Retry immediately', 'Wait about 30 seconds before retrying', 'Log out', 'Show a crash'], 1, 'Respect the server\'s back-off instruction.'],
    ['Where should DioException be converted to app failures?', ['In every widget', 'Once, in the data/repository layer', 'In main()', 'Nowhere'], 1, 'Keeps the UI independent of the HTTP library.']
  ],
  res: [['HTTP response status codes (MDN)', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Status'], ['Flutter: error handling with Result', 'https://docs.flutter.dev/app-architecture/design-patterns/result']]
});

/* ========== 9. Native code, plugins and SDKs ========== */
L.push({
  id: 'platform-channels', module: 'native', title: 'Calling native code: MethodChannel, EventChannel, Pigeon and FFI',
  why: 'Every Flutter app eventually needs something only Kotlin or Swift can do: a bank SDK, a printer, NFC. Knowing the channel types and their threading rules avoids crashes and type bugs.',
  minutes: 13, level: 'Intermediate',
  eli5: 'Flutter and the native side speak different languages. A <b>MethodChannel</b> is a phone line for questions and answers, an <b>EventChannel</b> is a radio broadcast the native side keeps talking on, and <b>Pigeon</b> writes the phrasebook for both sides so nobody mistranslates.',
  points: [
    '<b>MethodChannel</b>: async request/response. Dart calls <code>invokeMethod</code>; Kotlin/Swift handle it and reply with a result, an error or "not implemented".',
    '<b>EventChannel</b>: a native stream into Dart (sensor readings, NFC tags, download progress). Native side gets <code>onListen</code>/<code>onCancel</code> to start and stop.',
    'Messages are encoded with the <b>StandardMessageCodec</b> (null, bool, numbers, String, lists, maps, byte arrays). Custom objects must be converted.',
    '<b>Pigeon</b> generates type-safe Dart, Kotlin and Swift code from one Dart definition file, removing string method names and manual map parsing.',
    'Threading: platform handlers run on the platform <b>main thread</b> by default. Move slow native work to a background thread and reply on the main thread.',
    '<b>dart:ffi</b> calls C APIs directly and synchronously (SQLite, crypto, image libraries); no channel overhead, but you manage memory.',
    'Channel names must match exactly on both sides; use a reverse-domain prefix like <code>com.example.app/printer</code>.'
  ],
  code: [
    { label: 'Dart', lang: 'dart', code: src`
      class BatteryApi {
        static const _ch = MethodChannel('com.example.app/battery');
        static const _events = EventChannel('com.example.app/charging');

        Future<int?> level() async {
          try {
            return await _ch.invokeMethod<int>('getLevel');
          } on PlatformException catch (e) {
            debugPrint('battery error: \${e.code} \${e.message}');
            return null;
          } on MissingPluginException {
            return null;   // platform without an implementation (web, desktop)
          }
        }

        Stream<bool> charging() => _events.receiveBroadcastStream().map((e) => e as bool);
      }` },
    { label: 'Kotlin', lang: 'kotlin', code: src`
      class MainActivity : FlutterActivity() {
          override fun configureFlutterEngine(engine: FlutterEngine) {
              super.configureFlutterEngine(engine)
              MethodChannel(engine.dartExecutor.binaryMessenger, "com.example.app/battery")
                  .setMethodCallHandler { call, result ->
                      when (call.method) {
                          "getLevel" -> {
                              val bm = getSystemService(BatteryManager::class.java)
                              result.success(bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY))
                          }
                          else -> result.notImplemented()
                      }
                  }
          }
      }` },
    { label: 'Swift', lang: 'swift', code: src`
      @main
      @objc class AppDelegate: FlutterAppDelegate {
          override func application(_ application: UIApplication,
                                    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
              let controller = window?.rootViewController as! FlutterViewController
              let channel = FlutterMethodChannel(name: "com.example.app/battery", binaryMessenger: controller.binaryMessenger)
              channel.setMethodCallHandler { call, result in
                  guard call.method == "getLevel" else { result(FlutterMethodNotImplemented); return }
                  UIDevice.current.isBatteryMonitoringEnabled = true
                  result(Int(UIDevice.current.batteryLevel * 100))
              }
              GeneratedPluginRegistrant.register(with: self)
              return super.application(application, didFinishLaunchingWithOptions: launchOptions)
          }
      }` },
    { label: 'Pigeon', lang: 'dart', note: 'Run dart run pigeon --input pigeons/battery.dart to generate all three sides.', code: src`
      // pigeons/battery.dart
      import 'package:pigeon/pigeon.dart';

      class BatteryInfo { int? level; bool? charging; }

      @HostApi()
      abstract class BatteryHostApi {
        @async
        BatteryInfo read();
      }` }
  ],
  say: 'For request and response I use a MethodChannel, for native streams an EventChannel, and for anything non-trivial I generate both sides with Pigeon for type safety. Handlers run on the platform main thread, so I move heavy native work off it, and I catch MissingPluginException on platforms without an implementation.',
  trap: 'Doing a blocking native operation (file I/O, an SDK init) directly in the method call handler, which freezes the app\'s UI because that is the platform main thread.',
  iq: 'How does Flutter talk to native code? What types can cross the channel, and on which thread does the handler run?',
  quiz: [
    ['Which channel suits continuous NFC tag reads?', ['MethodChannel', 'EventChannel', 'BasicMessageChannel only', 'dart:ffi'], 1, 'EventChannel streams events into Dart.'],
    ['What does Pigeon add?', ['Faster engine', 'Generated type-safe APIs on both sides', 'A new codec on web only', 'Hot reload'], 1, 'No more string method names and casting maps.'],
    ['Calling a channel on a platform with no implementation throws…', ['PlatformException', 'MissingPluginException', 'StateError', 'Nothing'], 1, 'Catch it to provide a fallback.']
  ],
  res: [['Writing platform-specific code', 'https://docs.flutter.dev/platform-integration/platform-channels'], ['Pigeon', 'https://pub.dev/packages/pigeon'], ['C interop with dart:ffi', 'https://dart.dev/interop/c-interop']]
}, {
  id: 'flutter-plugins', module: 'native', title: 'Creating a Flutter plugin (federated, multi-platform)',
  why: 'Turning platform code into a reusable plugin keeps apps clean and lets several apps (seller, buyer, admin) share the same native integration.',
  minutes: 12, level: 'Advanced',
  eli5: 'A federated plugin is a franchise: one brand name (the app-facing package), one rulebook every branch must follow (the platform interface), and a separate shop for each country (Android, iOS, web, Windows).',
  points: [
    'Create with <code>flutter create --template=plugin --platforms=android,ios,macos,windows,linux,web my_plugin</code>, or a <code>plugin_ffi</code> template for C code.',
    'A <b>federated</b> plugin splits into: <code>my_plugin</code> (what apps import), <code>my_plugin_platform_interface</code> (an abstract class with a default MethodChannel implementation), and <code>my_plugin_android</code>, <code>_ios</code>, <code>_web</code> and so on.',
    'In the app-facing <code>pubspec.yaml</code>, <code>flutter: plugin: platforms:</code> lists each platform with <code>default_package</code> ("endorsed" implementations); others can add their own implementation package.',
    'Platform implementations register themselves (for example <code>static void registerWith()</code> setting <code>MyPluginPlatform.instance</code>).',
    'Version the platform interface carefully: adding methods with default implementations is non-breaking; changing signatures is breaking for every implementation.',
    'Include an <code>example/</code> app, unit tests against a fake platform instance, and integration tests per platform. Publish with <code>dart pub publish --dry-run</code> first.'
  ],
  code: [
    { label: 'pubspec.yaml', lang: 'yaml', code: src`
      name: nfc_reader
      flutter:
        plugin:
          platforms:
            android:
              default_package: nfc_reader_android
            ios:
              default_package: nfc_reader_ios
            web:
              default_package: nfc_reader_web   # can throw UnsupportedError cleanly
      dependencies:
        nfc_reader_platform_interface: ^1.0.0
        nfc_reader_android: ^1.0.0
        nfc_reader_ios: ^1.0.0
        nfc_reader_web: ^1.0.0` },
    { label: 'Dart', lang: 'dart', code: src`
      // nfc_reader_platform_interface
      abstract class NfcReaderPlatform extends PlatformInterface {
        NfcReaderPlatform() : super(token: _token);
        static final Object _token = Object();
        static NfcReaderPlatform _instance = MethodChannelNfcReader();
        static NfcReaderPlatform get instance => _instance;
        static set instance(NfcReaderPlatform i) { PlatformInterface.verifyToken(i, _token); _instance = i; }

        Future<bool> isAvailable() async => false;           // safe default
        Stream<String> tags() => throw UnimplementedError('tags() is not supported on this platform');
      }

      // nfc_reader (app-facing)
      class NfcReader {
        Future<bool> isAvailable() => NfcReaderPlatform.instance.isAvailable();
        Stream<String> tags() => NfcReaderPlatform.instance.tags();
      }` }
  ],
  say: 'I build plugins federated: an app-facing package, a platform interface with safe defaults, and one implementation package per platform endorsed through default_package. That lets unsupported platforms degrade gracefully and lets others add platforms without forking.',
  trap: 'Putting all platform code in one package with <code>if (Platform.isAndroid)</code> branches, then breaking web builds because <code>dart:io</code> is imported.',
  iq: 'How would you structure a plugin that works on Android and iOS today and on Windows later?',
  quiz: [
    ['What does the platform interface package contain?', ['UI widgets', 'The abstract API all platform implementations follow', 'Only Kotlin code', 'Example app'], 1, 'It is the shared contract.'],
    ['What does default_package do?', ['Sets the Dart version', 'Endorses an implementation so apps get it automatically', 'Publishes the plugin', 'Nothing'], 1, 'Apps depend only on the app-facing package.'],
    ['Adding a new method to the interface without breaking implementations requires…', ['A default implementation', 'A new package name', 'Removing old methods', 'Nothing'], 0, 'Existing implementations inherit the default.']
  ],
  res: [['Developing packages and plugins', 'https://docs.flutter.dev/packages-and-plugins/developing-packages'], ['plugin_platform_interface', 'https://pub.dev/packages/plugin_platform_interface']]
}, {
  id: 'building-sdks', module: 'native', title: 'Building and shipping native SDKs (AAR, XCFramework, SPM)',
  why: 'Payment, analytics and partner integrations are delivered as SDKs. Building one well (small public API, no leaked dependencies, clear versioning) is a senior skill.',
  minutes: 12, level: 'Advanced',
  eli5: 'An SDK is a sealed appliance: a few buttons on the front (public API), everything else inside the case, a manual (docs), and a version label so people know which manual to read.',
  points: [
    'Android: build an <b>Android library module</b> that produces an <b>AAR</b>; publish to Maven Central or a private Maven repo with <code>maven-publish</code>. Ship <code>consumer-rules.pro</code> so R8 keeps your public API in apps that minify.',
    'iOS: ship an <b>XCFramework</b> (one bundle with device and simulator slices) or a <b>Swift Package</b>; CocoaPods is still common but in maintenance mode, so offer SPM.',
    'Keep the <b>public surface small</b>: one entry point (<code>Sdk.init(config)</code>), result types, and listener or async APIs. Mark everything else <code>internal</code>.',
    'Avoid forcing dependency versions on host apps: minimise transitive dependencies, and avoid bundling common libraries that will clash (OkHttp, Firebase, a WebView plugin).',
    'Follow <b>semantic versioning</b>: breaking API change = major, new feature = minor, fix = patch. Keep a changelog and a migration guide.',
    'Initialise lazily, never block the host app\'s main thread, never crash the host (catch and report), and make logging opt-in.',
    'A Flutter wrapper over a native SDK is a plugin whose platform code calls the SDK (see the plugin lesson).'
  ],
  code: [
    { label: 'Kotlin', lang: 'kotlin', code: src`
      // Public API: tiny, stable, documented
      object PaySdk {
          @Volatile private var config: PayConfig? = null

          fun init(context: Context, config: PayConfig) {
              this.config = config
              Internal.start(context.applicationContext)      // internal, non-blocking
          }

          suspend fun pay(request: PayRequest): PayResult = Internal.pay(requireNotNull(config) { "Call PaySdk.init first" }, request)
      }

      data class PayConfig(val publicKey: String, val environment: Env = Env.SANDBOX)
      sealed interface PayResult { data class Paid(val id: String) : PayResult; data object Cancelled : PayResult; data class Failed(val reason: String) : PayResult }` },
    { label: 'Shell', lang: 'bash', code: src`
      # iOS: build an XCFramework with device + simulator slices
      xcodebuild archive -scheme PaySDK -destination "generic/platform=iOS" \
        -archivePath build/ios SKIP_INSTALL=NO BUILD_LIBRARY_FOR_DISTRIBUTION=YES
      xcodebuild archive -scheme PaySDK -destination "generic/platform=iOS Simulator" \
        -archivePath build/sim SKIP_INSTALL=NO BUILD_LIBRARY_FOR_DISTRIBUTION=YES
      xcodebuild -create-xcframework \
        -framework build/ios.xcarchive/Products/Library/Frameworks/PaySDK.framework \
        -framework build/sim.xcarchive/Products/Library/Frameworks/PaySDK.framework \
        -output build/PaySDK.xcframework` }
  ],
  say: 'An SDK has one small, documented entry point and sealed result types, hides everything else as internal, avoids dragging dependencies into the host app, ships R8 consumer rules or an XCFramework or Swift package, never blocks or crashes the host, and follows semantic versioning with a changelog.',
  trap: 'Bundling a specific version of a popular library inside the SDK so host apps get duplicate-class build errors or two incompatible WebView plugins.',
  iq: 'You are asked to turn your payment integration into an SDK other teams can use. What decisions do you make first?',
  quiz: [
    ['What is an XCFramework for?', ['Android libraries', 'One bundle containing slices for device and simulator (and other platforms)', 'Flutter plugins only', 'Signing'], 1, 'It replaced fat frameworks.'],
    ['Why ship consumer-rules.pro in an AAR?', ['Smaller AAR', 'So the host app\'s R8 keeps what your SDK needs', 'Signing', 'Faster Gradle'], 1, 'Otherwise minified host apps can strip your classes.'],
    ['Renaming a public method is which semver change?', ['Patch', 'Minor', 'Major', 'None'], 2, 'It breaks existing callers.']
  ],
  res: [['Create an Android library', 'https://developer.android.com/studio/projects/android-library'], ['Creating a multiplatform binary framework bundle', 'https://developer.apple.com/documentation/xcode/creating-a-multi-platform-binary-framework-bundle'], ['Semantic Versioning', 'https://semver.org/']]
}, {
  id: 'platform-fallbacks', module: 'native', title: 'Cross-platform fallbacks: when a library only supports Android and iOS',
  why: 'Flutter apps increasingly target web, macOS, Windows and Linux too. Most plugins do not. You need a clean way to swap in alternatives or no-ops per platform without breaking builds.',
  minutes: 14, level: 'Advanced',
  eli5: 'Your recipe calls for an ingredient only sold in two countries. In the other countries you either use a substitute, or skip that step and tell the diner. You decide this once in the recipe, not at every stove.',
  points: [
    '<b>Compile-time choice with conditional imports</b>: <code>import \'stub.dart\' if (dart.library.io) \'io_impl.dart\' if (dart.library.js_interop) \'web_impl.dart\';</code>. This keeps <code>dart:io</code> or web-only code out of builds that cannot compile it.',
    '<b>Runtime choice</b>: <code>kIsWeb</code> and <code>defaultTargetPlatform</code> (safe everywhere), <code>Platform.isAndroid</code> only behind a non-web check because <code>dart:io</code> is unavailable on web.',
    '<b>Abstract it</b>: define an interface (<code>VideoBackend</code>, <code>WebViewHost</code>, <code>BiometricAuth</code>) with an implementation per platform and a <code>Unsupported</code> implementation that degrades gracefully.',
    '<b>Fill gaps with alternative packages</b>: for example the official <code>video_player</code> lacks Linux and Windows backends, and a package such as <code>fvp</code> can register one for those platforms only.',
    '<b>Plugin conflicts</b>: two plugins that register the same platform view type (for example two WebView plugins) can crash. A local <b>facade package</b> that only registers the implementation for the platform you need (via <code>default_package</code> under one platform) avoids the clash.',
    'Hide features that cannot work (NFC on desktop, biometric on Linux) rather than showing broken buttons, and handle <code>MissingPluginException</code>.',
    'Test every target in CI: <code>flutter build apk</code>, <code>ios --no-codesign</code>, <code>web</code>, <code>macos</code>, <code>windows</code>, <code>linux</code>.'
  ],
  code: [
    { label: 'Dart: conditional import', lang: 'dart', note: 'Pattern from a production Flutter app that also ships on desktop. The stub compiles on web; the io version only where dart:io exists.', code: src`
      // desktop_video.dart
      import 'package:flutter/foundation.dart' show kIsWeb;
      import 'desktop_video_stub.dart'
          if (dart.library.io) 'desktop_video_io.dart' as impl;

      void registerDesktopVideo() {
        if (kIsWeb) return;
        impl.register();
      }

      // desktop_video_stub.dart
      void register() {}

      // desktop_video_io.dart
      import 'dart:io' show Platform;
      import 'package:fvp/fvp.dart' as fvp;
      void register() {
        // video_player has no Linux/Windows backend; fvp provides one there only
        fvp.registerWith(options: {'platforms': ['linux', 'windows']});
      }` },
    { label: 'Dart: interface + factory', lang: 'dart', code: src`
      abstract interface class BiometricAuth {
        Future<bool> get available;
        Future<bool> authenticate(String reason);
      }

      class LocalAuthBiometric implements BiometricAuth { /* uses local_auth on Android, iOS, macOS, Windows */
        @override Future<bool> get available async => true;
        @override Future<bool> authenticate(String reason) async => true;
      }
      class NoBiometric implements BiometricAuth {
        @override Future<bool> get available async => false;
        @override Future<bool> authenticate(String reason) async => false;
      }

      BiometricAuth createBiometricAuth() {
        if (kIsWeb) return NoBiometric();
        return switch (defaultTargetPlatform) {
          TargetPlatform.android || TargetPlatform.iOS || TargetPlatform.macOS || TargetPlatform.windows => LocalAuthBiometric(),
          _ => NoBiometric(),
        };
      }` },
    { label: 'pubspec: facade package', lang: 'yaml', note: 'A local package that endorses only the Linux implementation, so it no longer clashes with another WebView plugin on mobile.', code: src`
      # packages/webview_linux_only/pubspec.yaml
      name: webview_all
      publish_to: none
      flutter:
        plugin:
          platforms:
            linux:
              default_package: webview_all_linux
      dependencies:
        flutter: { sdk: flutter }
        webview_all_linux: ^1.3.7

      # app pubspec.yaml
      dependencies:
        webview_all:
          path: packages/webview_linux_only` }
  ],
  say: 'I put platform differences behind interfaces with a graceful unsupported implementation, choose implementations with conditional imports at compile time and defaultTargetPlatform at runtime, fill gaps with alternative packages only on the platforms that need them, use a facade package when two plugins clash, and build every target in CI.',
  trap: 'Importing <code>dart:io</code> in shared code and calling <code>Platform.isAndroid</code>: the web build fails to compile or throws at runtime.',
  tryit: 'Add <code>flutter build web</code> and <code>flutter build macos</code> to your CI and see which plugins break. Wrap each one behind an interface with a no-op fallback.',
  iq: 'A required SDK supports only Android and iOS but the app must also run on Windows and the web. How do you design it?',
  quiz: [
    ['What does if (dart.library.io) in an import do?', ['Runtime check', 'Chooses which file to compile based on available libraries', 'Imports both', 'Only for tests'], 1, 'It is resolved at compile time.'],
    ['Safe way to check the platform in code that also runs on web?', ['Platform.isAndroid', 'defaultTargetPlatform with kIsWeb', 'dart:io File', 'Process.run'], 1, 'Platform from dart:io is unavailable on web.'],
    ['Two plugins register the same platform view type and crash. One fix?', ['Delete Flutter', 'A local facade package endorsing only the platform implementation you need', 'Use setState', 'Downgrade Dart'], 1, 'Control which implementation registers on which platform.']
  ],
  res: [['Conditionally importing and exporting (Dart)', 'https://dart.dev/tools/pub/create-packages'], ['Flutter supported platforms', 'https://docs.flutter.dev/reference/supported-platforms'], ['Federated plugins', 'https://docs.flutter.dev/packages-and-plugins/developing-packages#federated-plugins']]
}, {
  id: 'third-party-libs', module: 'native', title: 'Using native and third-party libraries safely',
  why: 'Most crashes after an upgrade, most licence problems and many security issues come from dependencies. Choosing and integrating them well is part of the job.',
  minutes: 9, level: 'Core',
  eli5: 'Every library is a houseguest. Check who they are before you let them in, give them one room, and make sure you can ask them to leave without knocking down walls.',
  points: [
    '<b>Before adding</b>: maintenance (recent releases, issues answered), platform support, size impact, permissions it adds (check the merged AndroidManifest and Info.plist), licence (GPL in a closed app is a problem), and security history.',
    '<b>Android native</b>: add to Gradle (version catalogs <code>libs.versions.toml</code> keep versions in one place). <b>iOS native</b>: Swift Package Manager or CocoaPods. <b>Flutter</b>: pub, with native parts pulled in automatically.',
    '<b>Wrap it</b>: your code depends on your interface, one adapter class depends on the library. Upgrades and replacements touch one file and tests use fakes.',
    'Pin versions in lockfiles (<code>pubspec.lock</code>, <code>Podfile.lock</code>, <code>Package.resolved</code>) and commit them for apps.',
    'Use <code>dependency_overrides</code> (pub) or Gradle <code>resolutionStrategy</code> only as a temporary, commented fix for conflicts.',
    'Watch for ProGuard/R8 rules many libraries need, and for minimum SDK or iOS deployment target bumps.'
  ],
  code: [
    { label: 'Gradle (version catalog)', lang: 'toml', code: src`
      # gradle/libs.versions.toml
      [versions]
      okhttp = "4.12.0"
      room = "2.6.1"

      [libraries]
      okhttp = { module = "com.squareup.okhttp3:okhttp", version.ref = "okhttp" }
      room-runtime = { module = "androidx.room:room-runtime", version.ref = "room" }
      room-ktx = { module = "androidx.room:room-ktx", version.ref = "room" }` },
    { label: 'Dart', lang: 'dart', code: src`
      // The app depends on this interface, not on the vendor package
      abstract interface class CrashReporter {
        Future<void> record(Object error, StackTrace stack, {Map<String, Object?> context});
        void setUser(String? id);
      }

      class SentryCrashReporter implements CrashReporter {
        @override
        Future<void> record(Object e, StackTrace s, {Map<String, Object?> context = const {}}) =>
            Sentry.captureException(e, stackTrace: s, withScope: (scope) => context.forEach(scope.setContexts));
        @override
        void setUser(String? id) => Sentry.configureScope((scope) => scope.setUser(id == null ? null : SentryUser(id: id)));
      }` }
  ],
  say: 'I vet a library for maintenance, platform support, permissions, size and licence, keep versions in one place with lockfiles committed, and wrap it behind my own interface so upgrading or replacing it is a one-file change.',
  trap: 'Adding a library and not noticing it merged a new dangerous permission (like location or contacts) into your manifest, which then fails store review.',
  iq: 'How do you evaluate and integrate a third-party SDK into a production app?',
  quiz: [
    ['Where do you see permissions a library added on Android?', ['build.gradle only', 'The merged manifest', 'pubspec.yaml', 'Nowhere'], 1, 'Android Studio\'s Merged Manifest tab shows contributions from every library.'],
    ['Should apps commit pubspec.lock?', ['Yes', 'No', 'Only on CI', 'Only for plugins'], 0, 'Apps commit lockfiles for reproducible builds; packages generally do not.'],
    ['Why wrap a crash reporting SDK?', ['Required by Sentry', 'Swap vendors or fake it in tests by changing one class', 'Speed', 'Smaller binary'], 1, 'Dependency inversion limits lock-in.']
  ],
  res: [['Gradle version catalogs', 'https://developer.android.com/build/migrate-to-catalogs'], ['Dart: package dependencies', 'https://dart.dev/tools/pub/dependencies'], ['Swift Package Manager', 'https://www.swift.org/documentation/package-manager/']]
});

/* ========== 10. Permissions, hardware and background ========== */
L.push({
  id: 'permissions', module: 'device', title: 'Runtime permissions done right on Android and iOS',
  why: 'Permission flows decide whether users trust your app and whether it passes store review. "Permanently denied" and missing usage strings are classic bugs.',
  minutes: 11, level: 'Core',
  eli5: 'Ask to borrow someone\'s camera at the moment you need it and say why. If they say no twice, stop asking at the door and show them where the settings are.',
  points: [
    'Android: normal permissions are granted at install; <b>dangerous</b> ones (camera, location, contacts, microphone) need a runtime request. Declare in the manifest <b>and</b> request at runtime.',
    'Android 13 (API 33) added <code>POST_NOTIFICATIONS</code> as a runtime permission and split media access into <code>READ_MEDIA_IMAGES</code>/<code>VIDEO</code>/<code>AUDIO</code>. Android 14 added partial photo access.',
    'If a user denies twice, Android stops showing the dialog ("don\'t ask again"). Detect it (request returns denied without a dialog, or <code>isPermanentlyDenied</code> in permission_handler) and offer to open app settings.',
    'iOS: every protected resource needs a <b>usage description string</b> in Info.plist (<code>NSCameraUsageDescription</code>, <code>NSLocationWhenInUseUsageDescription</code>...). The system asks <b>once</b>; afterwards only Settings can change it.',
    'Prefer permission-free APIs: the Android Photo Picker and iOS <code>PHPickerViewController</code> need no gallery permission; the system document picker needs no storage permission.',
    'Ask in context, after explaining the benefit (a "pre-permission" screen), and design the denied path so the app still works.'
  ],
  code: [
    { label: 'Dart (permission_handler)', lang: 'dart', code: src`
      Future<bool> ensureCamera(BuildContext context) async {
        var status = await Permission.camera.status;
        if (status.isGranted || status.isLimited) return true;
        if (status.isPermanentlyDenied) {
          final open = await showDialog<bool>(context: context, builder: (_) => const OpenSettingsDialog());
          if (open == true) await openAppSettings();
          return false;
        }
        status = await Permission.camera.request();
        return status.isGranted;
      }` },
    { label: 'Kotlin', lang: 'kotlin', code: src`
      private val askNotif = registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
          if (!granted && !shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS)) {
              showOpenSettingsHint()   // denied permanently
          }
      }

      fun maybeAskNotifications() {
          if (Build.VERSION.SDK_INT >= 33 &&
              checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
              askNotif.launch(Manifest.permission.POST_NOTIFICATIONS)
          }
      }` },
    { label: 'Info.plist', lang: 'xml', code: src`
      <key>NSCameraUsageDescription</key>
      <string>Scan payment QR codes at the counter.</string>
      <key>NSLocationWhenInUseUsageDescription</key>
      <string>Show nearby stores and set your delivery address.</string>
      <key>NSFaceIDUsageDescription</key>
      <string>Unlock the app with Face ID instead of your PIN.</string>` }
  ],
  say: 'I declare permissions in the manifest and Info.plist with clear usage strings, ask at the moment of need after explaining why, handle permanent denial by sending users to settings, use picker APIs that need no permission where possible, and keep the denied path usable.',
  trap: 'Requesting every permission on the splash screen. Users deny them all, and on iOS you never get to ask again.',
  iq: 'How do you handle a user who permanently denied camera access but now taps "Scan QR"?',
  quiz: [
    ['Since which Android version must apps request notification permission at runtime?', ['Android 10', 'Android 12', 'Android 13 (API 33)', 'Android 15'], 2, 'POST_NOTIFICATIONS became a runtime permission in API 33.'],
    ['iOS app requests camera without NSCameraUsageDescription. What happens?', ['A default prompt', 'The app crashes', 'Permission granted', 'App Store adds it'], 1, 'The system terminates the app.'],
    ['Which needs no storage/gallery permission on Android?', ['Reading all files', 'The Photo Picker', 'MediaStore full scan', 'None'], 1, 'The system picker grants access to only what the user picks.']
  ],
  res: [['Request runtime permissions', 'https://developer.android.com/training/permissions/requesting'], ['Photo picker', 'https://developer.android.com/training/data-storage/shared/photopicker'], ['permission_handler', 'https://pub.dev/packages/permission_handler']]
}, {
  id: 'location', module: 'device', title: 'Location: accuracy, background tracking and battery',
  why: 'Delivery tracking, store finders and geo-fenced offers are common features, and background location is one of the most strictly reviewed permissions on both stores.',
  minutes: 11, level: 'Intermediate',
  eli5: 'Asking "which city am I in?" is cheap. Asking "which exact metre am I on, every second, even in my pocket?" drains the battery and needs a very good reason.',
  points: [
    'Android: Fused Location Provider; <code>ACCESS_COARSE_LOCATION</code> (approximate) vs <code>ACCESS_FINE_LOCATION</code> (precise). Since Android 12 users can grant only approximate.',
    'Android background location (<code>ACCESS_BACKGROUND_LOCATION</code>) must be requested separately after foreground access, and Google Play requires a declaration and justification. Ongoing tracking normally uses a <b>foreground service</b> of type <code>location</code> with a visible notification.',
    'iOS: <b>When In Use</b> vs <b>Always</b> authorisation, plus <b>precise vs approximate</b> (iOS 14+). Background updates need the location background mode; significant-change and region monitoring are far cheaper than continuous GPS.',
    'Pick the lowest accuracy and longest interval that works; use <code>distanceFilter</code>; stop updates when not needed.',
    'Geocoding (address from coordinates) is a network call with rate limits; cache results and do not call it on every update.',
    'Handle: location services off, permission denied, approximate only, stale last-known location, and mock locations if fraud matters.'
  ],
  code: [
    { label: 'Dart (geolocator)', lang: 'dart', code: src`
      Future<Position?> currentPosition() async {
        if (!await Geolocator.isLocationServiceEnabled()) return null;     // ask user to enable
        var p = await Geolocator.checkPermission();
        if (p == LocationPermission.denied) p = await Geolocator.requestPermission();
        if (p == LocationPermission.denied || p == LocationPermission.deniedForever) return null;
        return Geolocator.getCurrentPosition(
          locationSettings: const LocationSettings(accuracy: LocationAccuracy.medium, timeLimit: Duration(seconds: 10)),
        );
      }

      // Rider tracking: updates only after moving 25 m
      final sub = Geolocator.getPositionStream(
        locationSettings: const LocationSettings(accuracy: LocationAccuracy.high, distanceFilter: 25),
      ).listen(sendToServer);` },
    { label: 'Swift', lang: 'swift', code: src`
      final class LocationService: NSObject, CLLocationManagerDelegate {
          private let manager = CLLocationManager()
          override init() {
              super.init()
              manager.delegate = self
              manager.desiredAccuracy = kCLLocationAccuracyHundredMeters
              manager.distanceFilter = 50
          }
          func start() { manager.requestWhenInUseAuthorization(); manager.startUpdatingLocation() }
          func locationManager(_ m: CLLocationManager, didUpdateLocations locs: [CLLocation]) {
              guard let last = locs.last, last.horizontalAccuracy >= 0 else { return }
              upload(last.coordinate)
          }
      }` }
  ],
  say: 'I request the least location access the feature needs, use the lowest accuracy and a distance filter, stop updates when idle, use a foreground service with a notification for live tracking on Android and the proper background mode on iOS, and handle approximate-only and disabled-services cases.',
  trap: 'Requesting background location for a feature that only runs while the app is open. It is rejected in review and scares users.',
  iq: 'Design live rider tracking for a delivery app that does not kill the battery.',
  quiz: [
    ['Since Android 12, a user can grant…', ['Only precise', 'Approximate instead of precise', 'Background only', 'Nothing'], 1, 'Apps must handle coarse-only grants.'],
    ['Continuous tracking with the app in background on Android usually needs…', ['A plain thread', 'A foreground service of type location with a notification', 'AlarmManager', 'Nothing'], 1, 'Background location limits apply otherwise.'],
    ['Cheapest way on iOS to know the user moved a few hundred metres?', ['Continuous GPS', 'Significant-change service', 'Polling an API', 'Wi-Fi scanning'], 1, 'It uses cell changes and very little power.']
  ],
  res: [['Android location overview', 'https://developer.android.com/training/location'], ['Core Location', 'https://developer.apple.com/documentation/corelocation'], ['geolocator', 'https://pub.dev/packages/geolocator']]
}, {
  id: 'nfc-hardware', module: 'device', title: 'NFC and other hardware integrations',
  why: 'Tap-to-pay style flows, NFC tags, card readers, printers and biometrics show up in payment and retail apps. The platform limits differ hugely between Android and iOS.',
  minutes: 11, level: 'Advanced',
  eli5: 'NFC is a whisper that only works a few centimetres away. Android lets your app whisper and listen freely. iPhone lets you listen to tags, but the secure "pay" whisper is guarded by Apple.',
  points: [
    'Android NFC: read and write <b>NDEF</b> tags with <code>NfcAdapter</code> (reader mode or intent filters); <b>Host Card Emulation (HCE)</b> lets an app act as a contactless card via <code>HostApduService</code>.',
    'iOS <b>Core NFC</b>: reading NDEF tags (iPhone 7 and later), writing and lower-level tag protocols on newer iOS versions, only while the app shows the system NFC sheet in the foreground. Requires the NFC entitlement and <code>NFCReaderUsageDescription</code>.',
    'iOS card emulation for payments is restricted: Apple Pay owns the secure element by default, and third-party access exists only in some regions under specific entitlements. Check Apple\'s current terms before planning it.',
    'Always check availability (<code>NfcAdapter.getDefaultAdapter(context)</code>, <code>NFCNDEFReaderSession.readingAvailable</code>) and handle NFC turned off in settings.',
    'Other hardware: <b>camera</b> (CameraX / AVFoundation, ML Kit or Vision for barcodes), <b>Bluetooth LE</b> (printers, beacons; runtime permissions <code>BLUETOOTH_SCAN</code>/<code>CONNECT</code> since Android 12), <b>biometrics</b> (BiometricPrompt, LocalAuthentication), <b>USB</b> and serial for POS devices.',
    'In Flutter, use well-maintained plugins (<code>nfc_manager</code>, <code>mobile_scanner</code>, <code>local_auth</code>) and write a platform channel when you need a vendor SDK.'
  ],
  code: [
    { label: 'Kotlin', lang: 'kotlin', code: src`
      class ScanActivity : ComponentActivity(), NfcAdapter.ReaderCallback {
          private val nfc by lazy { NfcAdapter.getDefaultAdapter(this) }

          override fun onResume() {
              super.onResume()
              if (nfc?.isEnabled == true) {
                  nfc?.enableReaderMode(this, this, NfcAdapter.FLAG_READER_NFC_A or NfcAdapter.FLAG_READER_NFC_B, null)
              }
          }
          override fun onPause() { nfc?.disableReaderMode(this); super.onPause() }

          override fun onTagDiscovered(tag: Tag) {
              val ndef = Ndef.get(tag) ?: return
              ndef.connect()
              val text = ndef.ndefMessage?.records?.firstOrNull()?.payload?.decodeToString()
              ndef.close()
              runOnUiThread { showTag(text) }
          }
      }` },
    { label: 'Swift', lang: 'swift', code: src`
      final class TagReader: NSObject, NFCNDEFReaderSessionDelegate {
          private var session: NFCNDEFReaderSession?
          func scan() {
              guard NFCNDEFReaderSession.readingAvailable else { return }
              session = NFCNDEFReaderSession(delegate: self, queue: nil, invalidateAfterFirstRead: true)
              session?.alertMessage = "Hold your iPhone near the tag."
              session?.begin()
          }
          func readerSession(_ s: NFCNDEFReaderSession, didDetectNDEFs messages: [NFCNDEFMessage]) {
              let payload = messages.first?.records.first?.payload
              print(String(data: payload ?? Data(), encoding: .utf8) ?? "")
          }
          func readerSession(_ s: NFCNDEFReaderSession, didInvalidateWithError error: Error) { }
      }` }
  ],
  say: 'On Android I can read and write NFC tags and even emulate a card with HCE; on iOS, Core NFC reads and writes tags in a foreground system sheet, while card emulation is tightly restricted. I always check availability and settings, and wrap hardware behind an interface with a graceful fallback.',
  trap: 'Promising "tap to pay with our app on iPhone" in the same way as Android HCE without checking Apple\'s entitlement rules for your region.',
  iq: 'What can and cannot a third-party app do with NFC on Android versus iOS?',
  quiz: [
    ['Which lets an Android app act like a contactless card?', ['NDEF reader mode', 'Host Card Emulation', 'Bluetooth LE', 'Core NFC'], 1, 'HCE via HostApduService.'],
    ['When can Core NFC read tags on iPhone?', ['Always in background', 'While the app shows the system NFC sheet in the foreground', 'Never', 'Only on iPad'], 1, 'A user-initiated foreground session is required for reading.'],
    ['Since Android 12, scanning for BLE devices needs…', ['No permission', 'BLUETOOTH_SCAN runtime permission', 'INTERNET only', 'CAMERA'], 1, 'Nearby devices permissions replaced location-based scanning in many cases.']
  ],
  res: [['Android NFC basics', 'https://developer.android.com/develop/connectivity/nfc/nfc'], ['Host-based card emulation', 'https://developer.android.com/develop/connectivity/nfc/hce'], ['Core NFC', 'https://developer.apple.com/documentation/corenfc']]
}, {
  id: 'background-work', module: 'device', title: 'Background and foreground work: services, WorkManager and iOS tasks',
  why: '"Make it run in the background" is one of the most misunderstood requests. Each platform offers specific tools with strict rules, and using the wrong one gets the app killed or rejected.',
  minutes: 13, level: 'Advanced',
  eli5: 'Background work is like asking a busy building manager for after-hours access. Short guaranteed jobs get a booking (WorkManager, BGTask). Long visible jobs need a badge everyone can see (a foreground service with a notification). Anything else gets the lights turned off.',
  points: [
    'Android <b>WorkManager</b>: deferrable, guaranteed work that survives restarts (sync, uploads, cleanup). Constraints, retries with backoff, chaining. Periodic work has a 15-minute minimum interval.',
    'Android <b>foreground service</b>: user-visible ongoing work (navigation, music, live tracking, an active call). Needs a notification, and since Android 14 a declared <b>foreground service type</b> plus its matching permission. Starting one from the background is heavily restricted since Android 12.',
    'Short work tied to the screen: coroutines in <code>viewModelScope</code>. Exact alarms (<code>AlarmManager</code>) need special permission and are for user-facing alarms and reminders.',
    'iOS: apps are suspended soon after backgrounding. Options: <code>beginBackgroundTask</code> to finish a short task, <b>BGTaskScheduler</b> (<code>BGAppRefreshTask</code> for short refreshes, <code>BGProcessingTask</code> for longer maintenance) run when the system decides, <b>background URLSession</b> for transfers, and specific background modes (audio, location, VoIP).',
    'Silent push (<code>content-available</code>) can wake an iOS app briefly, but delivery is throttled and not guaranteed.',
    'Flutter: <code>workmanager</code> plugin for both platforms\' schedulers; background handlers run in a separate isolate, so initialise plugins there and do not touch UI state.'
  ],
  code: [
    { label: 'Kotlin', lang: 'kotlin', code: src`
      // AndroidManifest.xml
      // <uses-permission android:name="android.permission.FOREGROUND_SERVICE_LOCATION"/>
      // <service android:name=".TrackingService" android:foregroundServiceType="location"/>

      class TrackingService : Service() {
          override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
              val n = NotificationCompat.Builder(this, "tracking")
                  .setContentTitle("Delivery in progress").setSmallIcon(R.drawable.ic_bike).setOngoing(true).build()
              ServiceCompat.startForeground(this, 42, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION)
              startLocationUpdates()
              return START_STICKY
          }
          override fun onBind(intent: Intent?) = null
      }` },
    { label: 'Swift', lang: 'swift', code: src`
      // Info.plist: BGTaskSchedulerPermittedIdentifiers = ["com.example.refresh"]
      BGTaskScheduler.shared.register(forTaskWithIdentifier: "com.example.refresh", using: nil) { task in
          let work = Task { await SyncEngine.shared.syncOnce() }
          task.expirationHandler = { work.cancel() }
          Task { _ = await work.value; task.setTaskCompleted(success: true); scheduleRefresh() }
      }

      func scheduleRefresh() {
          let req = BGAppRefreshTaskRequest(identifier: "com.example.refresh")
          req.earliestBeginDate = Date(timeIntervalSinceNow: 30 * 60)   // a hint, not a promise
          try? BGTaskScheduler.shared.submit(req)
      }` },
    { label: 'Dart (workmanager)', lang: 'dart', code: src`
      @pragma('vm:entry-point')
      void callbackDispatcher() {
        Workmanager().executeTask((task, input) async {
          WidgetsFlutterBinding.ensureInitialized();   // separate isolate: init what you need
          await SyncRepository.create().pushOutbox();
          return true;
        });
      }

      void scheduleSync() {
        Workmanager().initialize(callbackDispatcher);
        Workmanager().registerPeriodicTask('sync', 'outbox-sync',
            frequency: const Duration(hours: 1),
            constraints: Constraints(networkType: NetworkType.connected));
      }` }
  ],
  say: 'I pick the tool by the work: WorkManager for deferrable guaranteed work, a typed foreground service with a notification for ongoing user-visible work on Android, BGTaskScheduler or background URLSession on iOS where the system decides timing, and push for anything that must reach a closed app.',
  trap: 'Promising product that a sync will run "every 5 minutes in the background" on iOS. The system decides when, if ever, a refresh task runs.',
  iq: 'A product owner wants order sync every 5 minutes even when the app is closed. What do you tell them and build?',
  quiz: [
    ['Minimum interval for WorkManager periodic work?', ['1 minute', '5 minutes', '15 minutes', '1 hour'], 2, 'Shorter requests are raised to 15 minutes.'],
    ['Since Android 14, a foreground service must…', ['Have no notification', 'Declare a service type with the matching permission', 'Run only on Wi-Fi', 'Be bound'], 1, 'Types like location, dataSync, mediaPlayback are required.'],
    ['When does an iOS BGAppRefreshTask run?', ['Exactly at earliestBeginDate', 'When the system decides, after earliestBeginDate', 'Every 15 minutes', 'Never'], 1, 'earliestBeginDate is a lower bound only.']
  ],
  res: [['Background work overview', 'https://developer.android.com/develop/background-work/background-tasks'], ['Foreground service types', 'https://developer.android.com/develop/background-work/services/fgs/service-types'], ['BGTaskScheduler', 'https://developer.apple.com/documentation/backgroundtasks/bgtaskscheduler']]
}, {
  id: 'notifications', module: 'device', title: 'Push and local notifications: FCM, APNs, channels and taps',
  why: 'Notifications drive order updates, payments received and re-engagement. Missing iOS setup, wrong message types and broken tap routing are frequent bugs.',
  minutes: 13, level: 'Intermediate',
  eli5: 'Your server writes a letter, Firebase is the post office, and Apple or Google is the local postman who actually knocks on the phone\'s door. Each phone has an address (token) that can change.',
  points: [
    '<b>FCM</b> delivers to Android directly and to iOS through <b>APNs</b>. Upload an APNs auth key (.p8) to Firebase and enable the Push Notifications capability and background mode in Xcode.',
    'Message types: <b>notification</b> messages are shown by the system when the app is in the background; <b>data</b> messages are delivered to your code. In the foreground you display them yourself (for example with <code>flutter_local_notifications</code>).',
    '<b>Tokens</b> change (reinstall, restore, refresh). Send the token to your server after login and on <code>onTokenRefresh</code>; delete it on logout; remove tokens the server reports as unregistered.',
    'Android: notification <b>channels</b> (Android 8+) per category (orders, promotions) with importance and sound; <code>POST_NOTIFICATIONS</code> runtime permission on Android 13+.',
    'Taps: handle three states. Terminated (<code>getInitialMessage()</code>), background (<code>onMessageOpenedApp</code>), foreground (your local notification\'s tap callback). Route through one deep-link handler.',
    'Flutter background handler is a top-level function annotated <code>@pragma(\'vm:entry-point\')</code> running in its own isolate.',
    'Never put secrets or full personal data in a payload; send an id and fetch details after the tap.'
  ],
  code: [
    { label: 'Dart', lang: 'dart', code: src`
      @pragma('vm:entry-point')
      Future<void> onBackgroundMessage(RemoteMessage m) async {
        await Firebase.initializeApp();
        // data-only message: update a badge count or cache; no UI here
      }

      Future<void> setupPush(Router router, Api api) async {
        FirebaseMessaging.onBackgroundMessage(onBackgroundMessage);
        final fm = FirebaseMessaging.instance;
        await fm.requestPermission();
        final token = await fm.getToken();
        if (token != null) await api.registerDevice(token);
        fm.onTokenRefresh.listen(api.registerDevice);

        FirebaseMessaging.onMessage.listen((m) => LocalNotifs.show(m));           // foreground
        FirebaseMessaging.onMessageOpenedApp.listen((m) => router.openFromPush(m.data)); // background tap
        final initial = await fm.getInitialMessage();                             // tapped from terminated
        if (initial != null) router.openFromPush(initial.data);
      }` },
    { label: 'Kotlin', lang: 'kotlin', code: src`
      fun createChannels(context: Context) {
          if (Build.VERSION.SDK_INT >= 26) {
              val nm = context.getSystemService(NotificationManager::class.java)
              nm.createNotificationChannel(NotificationChannel("orders", "Orders", NotificationManager.IMPORTANCE_HIGH))
              nm.createNotificationChannel(NotificationChannel("promos", "Offers", NotificationManager.IMPORTANCE_LOW))
          }
      }` }
  ],
  say: 'FCM handles Android directly and iOS through APNs with an uploaded key. I register and refresh device tokens with the server, use channels per category on Android, show foreground messages myself, and route taps from terminated, background and foreground states through one deep-link handler, with only ids in the payload.',
  trap: 'Testing only foreground notifications. Tapping a notification when the app was killed opens the home screen because <code>getInitialMessage()</code> was never handled.',
  iq: 'Walk through what happens from the server sending "order paid" to the user landing on the order screen, in all three app states.',
  quiz: [
    ['What does FCM need to deliver to iPhones?', ['Nothing extra', 'An APNs key or certificate uploaded to Firebase and push capability', 'A Google account', 'A foreground service'], 1, 'FCM goes through APNs on iOS.'],
    ['App was terminated; user taps a notification. In FlutterFire you read it with…', ['onMessage', 'onMessageOpenedApp', 'getInitialMessage()', 'onTokenRefresh'], 2, 'getInitialMessage returns the message that launched the app.'],
    ['On logout you should…', ['Keep the token', 'Delete or unregister the device token on the server', 'Disable FCM forever', 'Clear channels'], 1, 'Otherwise the next user on that phone gets the previous user\'s notifications.']
  ],
  res: [['Firebase Cloud Messaging', 'https://firebase.google.com/docs/cloud-messaging'], ['FlutterFire messaging', 'https://firebase.google.com/docs/cloud-messaging/flutter/client'], ['Android notifications', 'https://developer.android.com/develop/ui/views/notifications']]
});

/* ========== 11. Payments and subscriptions ========== */
L.push({
  id: 'payment-flows', module: 'payments', title: 'How payments work in an app: gateway, 3-D Secure, callbacks and the server',
  why: 'Payment bugs cost real money: double charges, "paid but order not created", and crashes on return from the bank page. The fix is architecture, not more client code.',
  minutes: 15, level: 'Advanced',
  eli5: 'The app is the shop counter, the payment gateway is the card machine, the bank is the bank. The counter never decides "paid": it waits for the shop\'s back office (your server) to get the official receipt from the card machine company.',
  points: [
    'Actors: <b>app</b>, <b>your backend</b>, the <b>payment gateway/PSP</b> (Stripe, Adyen, Razorpay, Checkout.com...), the card network and the <b>issuing bank</b>.',
    'Flow: app asks <b>your server</b> to create a payment intent/order (amount decided server-side) → app opens the gateway SDK or hosted page → user authenticates (<b>3-D Secure</b> OTP or bank app) → gateway redirects back (deep link / return URL) → <b>gateway webhook</b> tells your server the final status → app asks your server for the status.',
    '<b>The server is the source of truth.</b> The client callback or redirect only says "the user finished the flow"; it can be lost (app killed, network drop) or forged. Confirm with the server, which trusts only the webhook or a server-to-server status call.',
    'Use an <b>idempotency key</b> per checkout so retries never create a second charge; disable the Pay button while in progress (Bloc <code>droppable()</code>).',
    'Handle every outcome: success, failure, user cancelled, <b>pending/unknown</b> (show "We are confirming your payment" and poll the server with backoff), timeout, and app killed during 3-D Secure (check pending payments on next launch).',
    'Returning from a bank app or browser is a lifecycle event. A production app found that removing a payment WebView while iOS was still animating the app back to the foreground crashed in WebKit; it waits briefly after resume before closing the payment screen.',
    'Never put secret API keys in the app; only publishable keys. Never trust an amount sent from the client. PCI scope stays small if card data only ever goes into the gateway\'s SDK or hosted fields.'
  ],
  code: [
    { label: 'Dart', lang: 'dart', code: src`
      Future<CheckoutOutcome> checkout(Cart cart) async {
        // 1. Server creates the payment with the real amount and an idempotency key
        final intent = await api.createPayment(cartId: cart.id, idempotencyKey: cart.checkoutKey);

        // 2. Gateway UI (SDK or hosted page); result is only a hint
        final hint = await gateway.present(intent.clientSecret);
        if (hint == GatewayHint.cancelled) return CheckoutOutcome.cancelled;

        // 3. Ask our server, which trusts the gateway webhook
        for (var i = 0; i < 6; i++) {
          final s = await api.paymentStatus(intent.id);
          if (s == PaymentStatus.succeeded) return CheckoutOutcome.paid;
          if (s == PaymentStatus.failed) return CheckoutOutcome.failed;
          await Future<void>.delayed(Duration(seconds: 1 << i));   // 1, 2, 4, 8...
        }
        return CheckoutOutcome.pending;   // show "confirming", check again on next launch
      }` },
    { label: 'Dart: return gate', lang: 'dart', note: 'Simplified from a production app: wait for the app to settle after returning from the bank before closing the WebView.', code: src`
      class PaymentReturnGate {
        static DateTime? _resumedAt;
        static const settle = Duration(milliseconds: 700);
        static void onResumed() => _resumedAt = DateTime.now();

        static Future<T> run<T>(Future<T> Function() action) async {
          final r = _resumedAt;
          if (r != null) {
            final left = settle - DateTime.now().difference(r);
            if (left > Duration.zero) await Future<void>.delayed(left);
          }
          return action();
        }
      }
      // usage: await PaymentReturnGate.run(() async => Navigator.of(context).pop(result));` }
  ],
  say: 'The server creates the payment with the real amount and an idempotency key, the gateway handles card data and 3-D Secure, and the app never trusts its own callback: it asks the server, which trusts the gateway webhook. I design for pending and unknown outcomes, recover pending payments on next launch, and treat returning from the bank as a lifecycle event.',
  trap: 'Marking the order paid in the app when the gateway SDK\'s success callback fires, then losing orders when the app is killed during 3-D Secure, or accepting a forged callback.',
  iq: 'The user pays, the bank page redirects, but the app was killed. What does the user see when they reopen it, and how?',
  quiz: [
    ['Who decides the final payment status?', ['The app\'s success callback', 'Your server, based on the gateway webhook or server-side status call', 'The user', 'The bank app'], 1, 'Client signals can be lost or forged.'],
    ['Purpose of an idempotency key on create-payment?', ['Encryption', 'A retry cannot create a second charge', 'Faster checkout', '3-D Secure'], 1, 'The server returns the same payment for the same key.'],
    ['Status is still pending after polling. Best UX?', ['Charge again', 'Show "confirming payment", keep checking, and notify when resolved', 'Show failure', 'Crash'], 1, 'Pending is a real state; never retry the charge blindly.']
  ],
  res: [['Stripe: payment intents lifecycle', 'https://docs.stripe.com/payments/paymentintents/lifecycle'], ['Stripe: idempotent requests', 'https://docs.stripe.com/api/idempotent_requests'], ['3-D Secure (EMVCo)', 'https://www.emvco.com/emv-technologies/3-d-secure/']]
}, {
  id: 'in-app-subscriptions', module: 'payments', title: 'In-app purchases and subscriptions on Google Play and the App Store',
  why: 'Digital subscriptions must use store billing on both platforms, with rules that differ from normal payments. Mistakes mean rejected builds, lost revenue or users who paid but have no access.',
  minutes: 14, level: 'Advanced',
  eli5: 'For digital things (premium features, coins), the store is the cashier and takes a cut. Your app shows the shelf, the store takes the money and gives a signed receipt, and your server checks the receipt before unlocking the door.',
  points: [
    'Which billing: <b>digital goods and features</b> used in the app must use the store\'s in-app purchase (Google Play Billing, StoreKit), with some regional and app-category exceptions. <b>Physical goods and real-world services</b> (food, rides, retail) must use a normal payment gateway instead.',
    'Product types: <b>consumable</b> (coins), <b>non-consumable</b> (unlock forever), <b>auto-renewing subscription</b> (with base plans, offers and free trials).',
    'Android: <b>Play Billing Library</b>. Purchases must be <b>acknowledged within 3 days</b> or Google refunds them automatically. Verify the purchase token on your server with the Google Play Developer API and listen to <b>Real-time Developer Notifications</b> (Pub/Sub) for renewals, cancellations and grace periods.',
    'iOS: <b>StoreKit 2</b> uses async APIs and JWS-signed transactions; listen to <code>Transaction.updates</code> for renewals and purchases made elsewhere, call <code>finish()</code> after granting, and use <b>App Store Server Notifications</b> and the App Store Server API on the server.',
    'Entitlement lives on your server per user, so access works across devices and platforms. Provide <b>Restore purchases</b> on iOS.',
    'Handle: pending purchases (cash, family approval), grace period and billing retry, upgrade/downgrade, refunds and revocation, and sandbox or license tester accounts.',
    'Services like RevenueCat or Adapty wrap both stores and the server-side receipts if you do not want to build that part.'
  ],
  code: [
    { label: 'Swift (StoreKit 2)', lang: 'swift', code: src`
      @MainActor
      final class Store: ObservableObject {
          @Published var isPremium = false
          private var updates: Task<Void, Never>?

          init() { updates = Task { for await result in Transaction.updates { await handle(result) } } }

          func buy(_ product: Product) async throws {
              switch try await product.purchase() {
              case .success(let result): await handle(result)
              case .pending, .userCancelled: break
              @unknown default: break
              }
          }

          private func handle(_ result: VerificationResult<Transaction>) async {
              guard case .verified(let tx) = result else { return }   // signature check failed
              try? await backend.grant(jws: result.jwsRepresentation)   // server re-verifies
              isPremium = tx.revocationDate == nil
              await tx.finish()
          }
      }` },
    { label: 'Kotlin (Play Billing)', lang: 'kotlin', code: src`
      private val listener = PurchasesUpdatedListener { result, purchases ->
          if (result.responseCode == BillingClient.BillingResponseCode.OK) {
              purchases?.forEach { p ->
                  if (p.purchaseState == Purchase.PurchaseState.PURCHASED && !p.isAcknowledged) {
                      scope.launch {
                          backend.verifyAndGrant(p.purchaseToken, p.products)       // server checks with Google
                          val params = AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.purchaseToken).build()
                          billingClient.acknowledgePurchase(params)                    // within 3 days
                      }
                  }
              }
          }
      }` },
    { label: 'Dart (in_app_purchase)', lang: 'dart', code: src`
      final sub = InAppPurchase.instance.purchaseStream.listen((purchases) async {
        for (final p in purchases) {
          switch (p.status) {
            case PurchaseStatus.purchased || PurchaseStatus.restored:
              await backend.verify(p.verificationData.serverVerificationData, p.productID);
            case PurchaseStatus.pending:
              showPending();
            case PurchaseStatus.error || PurchaseStatus.canceled:
              showMessage(p.error?.message ?? 'Purchase cancelled');
          }
          if (p.pendingCompletePurchase) await InAppPurchase.instance.completePurchase(p);
        }
      });` }
  ],
  say: 'Digital features go through Play Billing or StoreKit, physical goods through a normal gateway. The app starts the purchase, the server verifies the token or signed transaction and stores the entitlement, store server notifications keep renewals and refunds in sync, and I acknowledge or finish transactions only after granting access.',
  trap: 'Forgetting to acknowledge Android purchases: every one is refunded after 3 days and users lose access.',
  iq: 'Design subscription entitlement for an app on Android, iOS and web. Where does "is this user premium?" live?',
  quiz: [
    ['A food-delivery app charging for meals should use…', ['Apple/Google in-app purchase', 'A regular payment gateway', 'Either', 'Neither'], 1, 'Physical goods and real-world services use normal payments.'],
    ['Unacknowledged Play purchases are refunded after…', ['1 hour', '3 days', '30 days', 'Never'], 1, 'Acknowledge after granting entitlement.'],
    ['Where should a subscription entitlement be stored?', ['Only in UserDefaults', 'On your server per user, kept in sync by store notifications', 'In the APK', 'Nowhere'], 1, 'Server-side entitlement works across devices and survives reinstalls.']
  ],
  res: [['Integrate Play Billing Library', 'https://developer.android.com/google/play/billing/integrate'], ['StoreKit', 'https://developer.apple.com/documentation/storekit'], ['App Review Guidelines 3.1 Payments', 'https://developer.apple.com/app-store/review/guidelines/#payments'], ['in_app_purchase', 'https://pub.dev/packages/in_app_purchase']]
});

/* ========== 12. Secrets and security ========== */
L.push({
  id: 'env-secrets', module: 'security', title: '.env files, configuration and what is really secret',
  why: 'Teams often believe a .env file hides keys. In a mobile app everything you ship can be extracted. Knowing what is configuration and what is a secret prevents real breaches.',
  minutes: 12, level: 'Intermediate',
  eli5: 'Anything you put inside the app box is in the customer\'s hands. A .env file inside the box is just a label on a drawer they can open. Real secrets stay at the shop (your server); the app only carries the shop\'s address.',
  points: [
    'A mobile binary can be unpacked and inspected. <b>Any key shipped in the app is public</b>, whether it is in code, <code>strings.xml</code>, Info.plist, a bundled <code>.env</code> asset, or obfuscated.',
    '<b>Configuration</b> (base URLs, feature flags, publishable keys, Firebase config, Maps key restricted by package name and SHA-1 or bundle id) can ship in the app. <b>Secrets</b> (payment secret keys, AI provider keys, database passwords, signing keys) must stay on the server.',
    'Flutter options: <code>--dart-define-from-file=env/dev.json</code> (compile-time constants), <code>flutter_dotenv</code> (loads a bundled <code>.env</code> asset at runtime: convenient, not secret), or <code>envied</code> (generates code, optional obfuscation that only raises the effort).',
    'One file per environment (<code>.env.dev</code>, <code>.env.stag</code>, <code>.env.prod</code>) selected by flavor. Commit <code>*.example</code> templates with dummy values; add the real files to <code>.gitignore</code>; inject them in CI from encrypted secrets.',
    'Proxy third-party calls that need secret keys through your backend, protected with user auth and rate limits; add <b>Firebase App Check</b> or Play Integrity / App Attest to make abuse harder.',
    'If a secret was ever committed or shipped, <b>rotate it</b>. Removing it from the next commit does not remove it from git history or old APKs.'
  ],
  code: [
    { label: 'Shell', lang: 'bash', code: src`
      # env/prod.json (not committed; CI writes it from secrets)
      # { "API_BASE_URL": "https://api.example.com", "MAPS_KEY": "restricted-key" }

      flutter run   --flavor dev  -t lib/main.dart --dart-define-from-file=env/dev.json
      flutter build appbundle --flavor prod --dart-define-from-file=env/prod.json --obfuscate --split-debug-info=build/symbols` },
    { label: 'Dart', lang: 'dart', code: src`
      abstract final class Env {
        static const apiBaseUrl = String.fromEnvironment('API_BASE_URL');
        static const mapsKey = String.fromEnvironment('MAPS_KEY');
        static void assertConfigured() {
          assert(apiBaseUrl.isNotEmpty, 'Missing API_BASE_URL: pass --dart-define-from-file');
        }
      }

      // Wrong: a secret key in the app, extractable by anyone
      // const stripeSecret = 'sk_live_...';
      // Right: the server creates payment intents; the app only gets a client secret per payment.` },
    { label: '.gitignore', lang: 'bash', code: src`
      .env
      .env.*
      !.env.*.example
      env/*.json
      !env/*.example.json
      android/key.properties
      *.jks
      *.p8` }
  ],
  say: 'Anything in the binary is public, so .env files in the app hold configuration, not secrets. Secret keys stay on the server behind authenticated, rate-limited endpoints, environments are selected per flavor from files injected by CI, only example templates are committed, and any leaked key is rotated.',
  trap: 'Putting an AI provider or payment secret key in a bundled .env file "because it is not in the code". It is in the APK assets in plain text.',
  tryit: 'Unzip your release APK (<code>unzip app-release.apk -d out</code>) and search <code>out/assets</code> and <code>out/res</code> for your API host and keys. Anything you find, an attacker finds.',
  iq: 'How do you manage API keys and environment configuration in a mobile app?',
  quiz: [
    ['Is a key in a bundled .env asset secret?', ['Yes', 'No: it ships inside the app and can be extracted', 'Only on iOS', 'Only if obfuscated'], 1, 'Assets are readable from the package.'],
    ['Where must a payment provider secret key live?', ['In the app', 'On your server', 'In Info.plist', 'In SharedPreferences'], 1, 'Only publishable keys belong in clients.'],
    ['A live key was committed last month. What now?', ['Delete the file', 'Rotate the key and remove it from history', 'Nothing', 'Make the repo private'], 1, 'Assume it is compromised.']
  ],
  res: [['Flutter flavors', 'https://docs.flutter.dev/deployment/flavors'], ['OWASP MASVS: storage and crypto', 'https://mas.owasp.org/MASVS/'], ['Firebase App Check', 'https://firebase.google.com/docs/app-check']]
}, {
  id: 'secure-storage', module: 'security', title: 'Secure storage, biometrics and app lock',
  why: 'Wallet and payment apps store tokens, PINs and keys on the device. Where and how they are stored decides whether a stolen or rooted phone exposes the account.',
  minutes: 11, level: 'Intermediate',
  eli5: 'The Keystore and Keychain are safes built into the phone. Some safes even refuse to open their drawer to your app; they do the work inside and hand back only the result.',
  points: [
    '<b>Android Keystore</b>: keys are generated and kept in hardware-backed storage (TEE or StrongBox) where available and cannot be exported. Use them to encrypt data stored elsewhere (EncryptedFile or your own AES-GCM).',
    '<b>iOS Keychain</b>: encrypted storage for small secrets with access classes (<code>kSecAttrAccessibleWhenUnlockedThisDeviceOnly</code> keeps items off backups and other devices). The <b>Secure Enclave</b> can hold private keys that never leave it.',
    'Flutter <code>flutter_secure_storage</code> uses the Keychain on iOS and Keystore-backed encryption on Android. Store tokens and PIN hashes there, not raw PINs.',
    '<b>Biometrics</b>: <code>BiometricPrompt</code> on Android, <code>LocalAuthentication</code> on iOS, <code>local_auth</code> in Flutter. For strong protection, tie a Keystore/Keychain key to biometric authentication so the secret is unusable without it, instead of a simple yes/no check.',
    'App lock: re-prompt PIN or biometric after N minutes in background; blur the app switcher snapshot for sensitive screens (<code>FLAG_SECURE</code> on Android).',
    'iOS Keychain items survive app deletion; clear them on first launch after reinstall if your logic depends on a fresh state.'
  ],
  code: [
    { label: 'Dart', lang: 'dart', code: src`
      const _storage = FlutterSecureStorage(
        iOptions: IOSOptions(accessibility: KeychainAccessibility.first_unlock_this_device),
      );

      class TokenStorage {
        Future<void> save(String access, String refresh) async {
          await _storage.write(key: 'access', value: access);
          await _storage.write(key: 'refresh', value: refresh);
        }
        Future<String?> access() => _storage.read(key: 'access');
        Future<void> clear() => _storage.deleteAll();
      }

      Future<bool> unlock() => LocalAuthentication().authenticate(
            localizedReason: 'Unlock your wallet',
            options: const AuthenticationOptions(biometricOnly: false, stickyAuth: true),
          );` },
    { label: 'Kotlin', lang: 'kotlin', code: src`
      // Hide sensitive screens from screenshots and the recent-apps thumbnail
      window.setFlags(WindowManager.LayoutParams.FLAG_SECURE, WindowManager.LayoutParams.FLAG_SECURE)

      val keyGen = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")
      keyGen.init(
          KeyGenParameterSpec.Builder("vault_key", KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
              .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
              .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
              .setUserAuthenticationRequired(true)       // usable only after biometric/device auth
              .build()
      )
      keyGen.generateKey()` }
  ],
  say: 'Tokens and keys go into the Keychain or Keystore-backed storage, never preferences. For high-value actions I bind a hardware key to biometric authentication rather than trusting a boolean, use this-device-only access classes, hide sensitive screens from snapshots, and re-lock the app after time in the background.',
  trap: 'Implementing biometric unlock as <code>if (await authenticate()) openWallet()</code> while the token sits unprotected: on a rooted device the check can be bypassed.',
  iq: 'How would you implement "unlock with fingerprint" for a wallet app securely?',
  quiz: [
    ['Where should a refresh token be stored on iOS?', ['UserDefaults', 'Keychain', 'A plist in Documents', 'NSCache'], 1, 'The Keychain is encrypted and access-controlled.'],
    ['What does setUserAuthenticationRequired(true) on a Keystore key do?', ['Nothing', 'The key can be used only after the user authenticates', 'Exports the key', 'Disables biometrics'], 1, 'Binds cryptographic use to user auth.'],
    ['FLAG_SECURE prevents…', ['Network calls', 'Screenshots and recent-apps previews of that window', 'Root', 'Crashes'], 1, 'Useful for balances and card details.']
  ],
  res: [['Android Keystore system', 'https://developer.android.com/privacy-and-security/keystore'], ['Keychain services', 'https://developer.apple.com/documentation/security/keychain-services'], ['flutter_secure_storage', 'https://pub.dev/packages/flutter_secure_storage']]
}, {
  id: 'app-security', module: 'security', title: 'Hardening an app: OWASP MASVS, TLS, pinning and obfuscation',
  why: 'Payment and fintech apps get security audits. Knowing the checklist (and the limits of each control) lets you pass them without security theatre.',
  minutes: 12, level: 'Advanced',
  eli5: 'Locks on the doors (TLS), checking the delivery person\'s ID (certificate pinning), messy handwriting so notes are harder to read (obfuscation), and an alarm when someone tampers with the house (integrity checks). None is perfect alone; together they slow attackers down.',
  points: [
    'Use <b>OWASP MASVS</b> as the checklist: storage, crypto, auth, network, platform interaction, code quality, resilience, privacy. MASTG explains how each is tested.',
    '<b>Network</b>: HTTPS only (Android blocks cleartext by default since API 28; iOS ATS), validate certificates, never ship <code>badCertificateCallback = (_) => true</code>.',
    '<b>Certificate/public-key pinning</b> stops interception with a user-installed CA, but a wrong or expired pin bricks the app. Pin to public keys, include a backup pin, and have a remote kill switch or a release plan for rotation.',
    '<b>Obfuscation</b>: R8 on Android (<code>isMinifyEnabled = true</code>), <code>--obfuscate --split-debug-info</code> in Flutter. It raises effort, it does not protect secrets. Keep the mapping files to decode crashes.',
    '<b>Integrity</b>: Play Integrity API and App Attest / DeviceCheck verify on the server that requests come from your genuine app on a genuine device. Client-only root or jailbreak checks are easy to bypass.',
    'Do not log tokens or personal data; strip debug logs in release; disable <code>android:debuggable</code> and backups of sensitive data (<code>android:allowBackup</code>, data extraction rules).',
    'Validate deep links and WebView inputs; restrict WebView JavaScript bridges to your own origins.'
  ],
  code: [
    { label: 'Android XML', lang: 'xml', code: src`
      <!-- res/xml/network_security_config.xml -->
      <network-security-config>
          <base-config cleartextTrafficPermitted="false" />
          <domain-config>
              <domain includeSubdomains="true">api.example.com</domain>
              <pin-set expiration="2027-06-01">
                  <pin digest="SHA-256">PRIMARY_KEY_HASH_BASE64=</pin>
                  <pin digest="SHA-256">BACKUP_KEY_HASH_BASE64=</pin>
              </pin-set>
          </domain-config>
      </network-security-config>` },
    { label: 'Gradle (Kotlin DSL)', lang: 'kotlin', code: src`
      android {
          buildTypes {
              release {
                  isMinifyEnabled = true
                  isShrinkResources = true
                  proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
              }
          }
      }` }
  ],
  say: 'I work from OWASP MASVS: secrets in Keystore or Keychain, TLS everywhere with optional pinning that includes a backup key, R8 and Dart obfuscation with mapping files kept, server-verified integrity with Play Integrity or App Attest, and no sensitive data in logs or backups.',
  trap: 'Shipping a debug override that trusts all certificates "for the staging proxy" in a release build.',
  iq: 'A security audit asks how you prevent man-in-the-middle and tampering. What do you answer?',
  quiz: [
    ['Main risk of certificate pinning?', ['Slower requests', 'A rotated certificate without a matching pin breaks every installed app', 'Larger APK', 'None'], 1, 'Use backup pins and plan rotation.'],
    ['Does obfuscation protect an API secret in the app?', ['Yes', 'No, it only makes reverse engineering slower', 'Only on iOS', 'Only with R8'], 1, 'Secrets must not ship at all.'],
    ['Where should a Play Integrity verdict be checked?', ['On the device only', 'On your server', 'In the WebView', 'Nowhere'], 1, 'Client checks can be patched out.']
  ],
  res: [['OWASP MASVS', 'https://mas.owasp.org/MASVS/'], ['Network security configuration', 'https://developer.android.com/privacy-and-security/security-config'], ['Play Integrity API', 'https://developer.android.com/google/play/integrity'], ['Flutter: obfuscating Dart code', 'https://docs.flutter.dev/deployment/obfuscate']]
});

/* ========== 13. Build, release and upkeep ========== */
L.push({
  id: 'flavors-variants', module: 'release', title: 'Build variants and flavors: dev, staging and production',
  why: 'Testers need the staging app beside the production app on one phone, with different names, icons, API hosts and Firebase projects. That is exactly what flavors are for.',
  minutes: 13, level: 'Intermediate',
  eli5: 'One recipe, three cakes: a small test cake, a tasting cake and the wedding cake. Same steps, different ingredients and labels, so nobody serves the test cake at the wedding.',
  points: [
    'Android: <b>build types</b> (debug, release) × <b>product flavors</b> (dev, stag, prod) = <b>build variants</b> (devDebug, prodRelease...). Flavors set <code>applicationIdSuffix</code>, app name, <code>buildConfigField</code>s and source sets.',
    'iOS: <b>schemes</b> + <b>build configurations</b> (Debug-dev, Release-prod) + <b>.xcconfig</b> files that set the bundle id, display name and variables. Flutter expects configurations named like <code>Debug-dev</code> to match <code>--flavor dev</code>.',
    'Flutter: <code>flutter run --flavor dev</code>, plus a Dart-side environment via <code>--dart-define-from-file</code> or a separate entry point (<code>-t lib/main_dev.dart</code>). <code>appFlavor</code> exposes the flavor name in Dart.',
    'Separate <b>Firebase projects</b> per environment: different <code>google-services.json</code> per Android flavor folder (<code>android/app/src/dev/</code>) and <code>GoogleService-Info.plist</code> per iOS configuration (the FlutterFire CLI can generate these).',
    'Different app ids let dev, staging and prod install side by side; different icons or a banner avoid confusion.',
    'CI builds each flavor with its own signing, env file and distribution channel (Firebase App Distribution or TestFlight for staging, stores for prod).'
  ],
  code: [
    { label: 'Gradle (Kotlin DSL)', lang: 'kotlin', code: src`
      android {
          flavorDimensions += "env"
          productFlavors {
              create("dev") {
                  dimension = "env"
                  applicationIdSuffix = ".dev"
                  resValue("string", "app_name", "Shop Dev")
              }
              create("stag") {
                  dimension = "env"
                  applicationIdSuffix = ".stag"
                  resValue("string", "app_name", "Shop Staging")
              }
              create("prod") {
                  dimension = "env"
                  resValue("string", "app_name", "Shop")
              }
          }
      }
      // google-services.json goes in app/src/dev/, app/src/stag/, app/src/prod/` },
    { label: 'xcconfig', lang: 'bash', code: src`
      // ios/Flutter/dev.xcconfig  (referenced by Debug-dev and Release-dev)
      #include "Generated.xcconfig"
      PRODUCT_BUNDLE_IDENTIFIER = com.example.shop.dev
      APP_DISPLAY_NAME = Shop Dev
      // Info.plist: CFBundleDisplayName = $(APP_DISPLAY_NAME)` },
    { label: 'Dart', lang: 'dart', code: src`
      import 'package:flutter/services.dart' show appFlavor;

      enum Flavor { dev, stag, prod }
      final flavor = Flavor.values.byName(appFlavor ?? 'dev');

      void main() {
        runApp(App(showBanner: flavor != Flavor.prod));
      }` }
  ],
  say: 'I use flavors for environments: each has its own application id suffix, name, icon, API host and Firebase project, wired through Gradle flavors and iOS schemes with xcconfig files, and Flutter reads the matching environment from a define file. CI builds and signs each one for its own channel.',
  trap: 'Switching environments by editing a constant before each build. Sooner or later a production build ships pointing at staging.',
  iq: 'How would you set up dev, staging and production for a Flutter app with Firebase on both platforms?',
  quiz: [
    ['Build variant = ?', ['Flavor only', 'Build type × product flavor', 'Scheme', 'Git branch'], 1, 'For example stagRelease.'],
    ['How can dev and prod be installed on one phone?', ['Same app id', 'Different application ids, e.g. a .dev suffix', 'Different version codes', 'Impossible'], 1, 'Android and iOS key installs by app id.'],
    ['Where does a dev flavor\'s google-services.json go?', ['android/', 'android/app/src/dev/', 'lib/', 'assets/'], 1, 'Flavor source sets override the default file.']
  ],
  res: [['Configure build variants', 'https://developer.android.com/build/build-variants'], ['Flutter flavors (Android)', 'https://docs.flutter.dev/deployment/flavors'], ['Flutter flavors (iOS and macOS)', 'https://docs.flutter.dev/deployment/flavors-ios']]
}, {
  id: 'android-signing', module: 'release', title: 'Signing and releasing Android apps: keystores, AAB and Play App Signing',
  why: 'Lose the signing key and you cannot update your app. Misconfigured signing is also why "the release build crashes but debug works" (missing SHA-1 for Google sign-in, Maps or Firebase).',
  minutes: 11, level: 'Core',
  eli5: 'The signing key is your wax seal. Every update must carry the same seal, so Google and phones know it really came from you. With Play App Signing, Google keeps the master seal in a vault and you keep a replaceable stamp for uploads.',
  points: [
    'Create an <b>upload keystore</b> (<code>keytool -genkeypair ... -keyalg RSA -keysize 2048 -validity 10000</code>). Keep it and its passwords out of git, backed up, and in CI secrets.',
    'Google Play requires <b>Android App Bundles (AAB)</b> for new apps and <b>Play App Signing</b>: Google holds the <b>app signing key</b>, you sign uploads with the <b>upload key</b>. A lost upload key can be reset through Play support; a lost self-managed app signing key cannot.',
    'Configure <code>signingConfigs</code> in Gradle reading from <code>key.properties</code> or environment variables.',
    'Register <b>all SHA-1/SHA-256 fingerprints</b> (debug, upload, and the Play app signing key from Play Console) in Firebase and Google Cloud for Google Sign-In, Maps and App Links. Missing the Play key\'s fingerprint is the classic "works locally, fails from the store" bug.',
    '<code>versionCode</code> must increase on every upload; <code>versionName</code> is what users see. In Flutter both come from <code>version: 1.4.0+42</code> in pubspec.',
    'Release tracks: internal testing, closed, open, production with staged rollout percentages; halt a rollout if crash rates rise.'
  ],
  code: [
    { label: 'Gradle (Kotlin DSL)', lang: 'kotlin', code: src`
      import java.util.Properties
      val keyProps = Properties().apply {
          val f = rootProject.file("key.properties")
          if (f.exists()) f.inputStream().use { load(it) }
      }

      android {
          signingConfigs {
              create("release") {
                  storeFile = file(keyProps.getProperty("storeFile") ?: System.getenv("UPLOAD_KEYSTORE_PATH"))
                  storePassword = keyProps.getProperty("storePassword") ?: System.getenv("UPLOAD_KEYSTORE_PASSWORD")
                  keyAlias = keyProps.getProperty("keyAlias") ?: System.getenv("UPLOAD_KEY_ALIAS")
                  keyPassword = keyProps.getProperty("keyPassword") ?: System.getenv("UPLOAD_KEY_PASSWORD")
              }
          }
          buildTypes { getByName("release") { signingConfig = signingConfigs.getByName("release") } }
      }` },
    { label: 'Shell', lang: 'bash', code: src`
      keytool -genkeypair -v -keystore upload-keystore.jks -alias upload \
        -keyalg RSA -keysize 2048 -validity 10000

      # Fingerprints to register in Firebase / Google Cloud
      keytool -list -v -keystore upload-keystore.jks -alias upload

      flutter build appbundle --flavor prod --release` }
  ],
  say: 'I sign uploads with an upload key kept in CI secrets, let Play App Signing hold the app signing key, ship AABs, bump versionCode every release, register every SHA fingerprint including Play\'s in Firebase and Google Cloud, and roll out in stages.',
  trap: 'Committing the keystore and <code>key.properties</code> to the repository, or keeping the only copy on one laptop.',
  iq: 'Google Sign-In works in debug builds but fails for users who installed from the Play Store. Why?',
  quiz: [
    ['Who holds the app signing key under Play App Signing?', ['You', 'Google', 'Firebase', 'The user'], 1, 'You keep only the upload key.'],
    ['Release from Play fails Google Sign-In; debug works. Likely cause?', ['Wrong Dart version', 'Play app signing SHA-1 not registered', 'Missing internet permission', 'Obfuscation'], 1, 'Store builds are re-signed with Google\'s key.'],
    ['Which must increase for every Play upload?', ['versionName', 'versionCode', 'minSdk', 'targetSdk'], 1, 'It is the internal, monotonically increasing number.']
  ],
  res: [['Sign your app', 'https://developer.android.com/studio/publish/app-signing'], ['Build and release an Android app (Flutter)', 'https://docs.flutter.dev/deployment/android']]
}, {
  id: 'ios-signing', module: 'release', title: 'Signing and releasing iOS apps: certificates, profiles, TestFlight',
  why: 'iOS signing errors are the most common reason a release is late. Understanding the four pieces makes the errors readable.',
  minutes: 12, level: 'Core',
  eli5: 'Four documents: your ID card (certificate), the app\'s name badge (App ID / bundle id), the permit that says this ID may install this app on these devices with these powers (provisioning profile), and the powers themselves (entitlements: push, NFC, Sign in with Apple).',
  points: [
    '<b>Certificate</b>: proves the developer or team (Apple Development, Apple Distribution). The private key lives in the Keychain of the machine that created it; export a .p12 for CI.',
    '<b>App ID</b> (bundle identifier) with its <b>capabilities</b>: Push Notifications, Associated Domains, NFC Tag Reading, Sign in with Apple, In-App Purchase.',
    '<b>Provisioning profile</b>: ties certificate + App ID + entitlements (+ device list for development and ad hoc). Types: Development, Ad Hoc, App Store.',
    'Xcode <b>automatic signing</b> manages this for single developers; teams and CI often use manual profiles, <b>fastlane match</b> or App Store Connect API keys.',
    'Release flow: bump <code>CFBundleShortVersionString</code> (user version) and <code>CFBundleVersion</code> (build number), <b>Archive</b>, upload (Xcode, Transporter, <code>xcrun altool</code>/fastlane), wait for processing, test in <b>TestFlight</b>, submit for review with privacy details and screenshots.',
    'Upload dSYMs (or let Crashlytics do it) so crashes are symbolicated.',
    'Push needs an <b>APNs auth key (.p8)</b>, which works for all apps in the team and does not expire like the old certificates. Keep it secret; it is not part of the app.'
  ],
  code: [
    { label: 'Shell', lang: 'bash', code: src`
      # Flutter: build an IPA for App Store distribution
      flutter build ipa --flavor prod --release --export-options-plist=ios/ExportOptions.plist

      # fastlane: certificates and profiles from a shared, encrypted repo
      fastlane match appstore --app_identifier com.example.shop
      fastlane pilot upload --ipa build/ios/ipa/Shop.ipa   # TestFlight` },
    { label: 'Entitlements', lang: 'xml', code: src`
      <!-- Runner.entitlements -->
      <key>aps-environment</key>
      <string>production</string>
      <key>com.apple.developer.associated-domains</key>
      <array><string>applinks:shop.example.com</string></array>
      <key>com.apple.developer.nfc.readersession.formats</key>
      <array><string>TAG</string></array>` }
  ],
  say: 'iOS signing is a certificate for the team, an App ID with capabilities, and a provisioning profile tying them together with entitlements. I let Xcode manage it locally, use match or App Store Connect API keys in CI, bump the build number each upload, test in TestFlight and keep dSYMs for crash symbolication.',
  trap: 'Adding a capability (push, NFC, associated domains) in code but not to the App ID and profile, so the archive fails or the feature silently does nothing in production.',
  iq: 'Explain certificates, App IDs, provisioning profiles and entitlements, and how they fit together.',
  quiz: [
    ['What ties a certificate, App ID and entitlements together?', ['The .p8 key', 'The provisioning profile', 'Info.plist', 'The scheme'], 1, 'Profiles authorise a signed app to run.'],
    ['Which must change for every TestFlight upload of the same version?', ['Bundle id', 'CFBundleVersion (build number)', 'Team id', 'Display name'], 1, 'Build numbers must be unique per version.'],
    ['Why upload dSYMs?', ['Smaller app', 'To symbolicate crash reports', 'Required for push', 'Review speed'], 1, 'Without them crashes show raw addresses.']
  ],
  res: [['Apple: certificates', 'https://developer.apple.com/help/account/certificates/certificates-overview/'], ['Build and release an iOS app (Flutter)', 'https://docs.flutter.dev/deployment/ios'], ['fastlane match', 'https://docs.fastlane.tools/actions/match/']]
}, {
  id: 'crash-reporting', module: 'release', title: 'Firebase, Crashlytics and Sentry: crash reporting that helps',
  why: 'You cannot fix what you cannot see. A good crash setup gives readable stack traces, the user\'s last steps and the release that introduced the bug.',
  minutes: 11, level: 'Core',
  eli5: 'Crash reporting is the black box on an aeroplane. It records what happened just before the problem, so you can understand it without having been there.',
  points: [
    '<b>Firebase</b> bundles Crashlytics, Analytics, Cloud Messaging, Remote Config, Performance Monitoring, App Distribution and App Check. <b>Sentry</b> is an alternative with crash, performance and release health in one tool (it also covers web and backend).',
    'Flutter needs <b>three</b> hooks: <code>FlutterError.onError</code> (framework errors), <code>PlatformDispatcher.instance.onError</code> (uncaught async errors), and the native crash handlers the SDK installs.',
    'Record <b>non-fatal</b> errors (caught exceptions, failed payments, API 5xx) with context; they often matter more than crashes.',
    'Add <b>custom keys</b> and breadcrumbs (screen, flavor, store id, feature flag) and a pseudonymous <b>user id</b>, never emails, phone numbers or tokens.',
    'Upload symbols: <b>dSYMs</b> on iOS, <b>R8 mapping</b> on Android, and <b>Dart debug info</b> (<code>--split-debug-info</code>) for obfuscated Flutter builds, or stack traces are unreadable.',
    'Track <b>crash-free users</b> and <b>crash-free sessions</b> per release; set alerts and halt staged rollouts on regressions.'
  ],
  code: [
    { label: 'Dart', lang: 'dart', code: src`
      Future<void> main() async {
        WidgetsFlutterBinding.ensureInitialized();
        await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);

        FlutterError.onError = FirebaseCrashlytics.instance.recordFlutterFatalError;
        PlatformDispatcher.instance.onError = (error, stack) {
          FirebaseCrashlytics.instance.recordError(error, stack, fatal: true);
          return true;
        };
        await FirebaseCrashlytics.instance.setCustomKey('flavor', appFlavor ?? 'dev');
        runApp(const App());
      }

      // A non-fatal with context
      Future<void> reportPaymentFailure(Object e, StackTrace s, String paymentId) =>
          FirebaseCrashlytics.instance.recordError(e, s, reason: 'payment_status_failed', information: ['paymentId=$paymentId']);` }
  ],
  say: 'I install all three Flutter error hooks, record important non-fatals with context, set pseudonymous user ids and custom keys but no personal data, upload dSYMs, R8 mappings and Dart symbols in CI, and watch crash-free users per release to halt bad rollouts.',
  trap: 'Shipping an obfuscated build without saving the <code>--split-debug-info</code> output, leaving every Dart stack trace unreadable forever for that release.',
  iq: 'How do you go from "users say the app crashes" to the exact line and release?',
  quiz: [
    ['Which hook catches uncaught async errors in Flutter?', ['FlutterError.onError', 'PlatformDispatcher.instance.onError', 'runApp', 'initState'], 1, 'FlutterError.onError covers framework errors only.'],
    ['What do you need to read an obfuscated Android stack trace?', ['Nothing', 'The R8 mapping file for that build', 'The keystore', 'Source maps'], 1, 'Upload mappings per release.'],
    ['Which is fine as a Crashlytics user id?', ['Email', 'Phone number', 'A pseudonymous internal id', 'Access token'], 2, 'Avoid personal data.']
  ],
  res: [['Firebase Crashlytics', 'https://firebase.google.com/docs/crashlytics'], ['Crashlytics for Flutter', 'https://firebase.google.com/docs/crashlytics/flutter/get-started'], ['Sentry for Flutter', 'https://docs.sentry.io/platforms/dart/guides/flutter/']]
}, {
  id: 'version-upgrades', module: 'release', title: 'Handling Android, iOS, Flutter and library version changes',
  why: 'Every year Android and iOS change rules, stores raise minimum targets, and libraries ship breaking versions. Teams that upgrade in small regular steps avoid painful emergency migrations.',
  minutes: 12, level: 'Intermediate',
  eli5: 'Upgrades are like servicing a car. A small service every few months is cheap. Ignoring it for three years means the engine comes out.',
  points: [
    'Android levels: <b>minSdk</b> (oldest device you support), <b>compileSdk</b> (APIs you can call), <b>targetSdk</b> (which behaviour changes you opt into). Google Play requires new apps and updates to target a recent API level, with a deadline each year; check the current requirement.',
    'Each Android release has a "behaviour changes for apps targeting X" page: read it before bumping targetSdk (for example notification permission in 13, foreground service types in 14, edge-to-edge by default in 15).',
    'iOS: Apple periodically requires builds made with a recent Xcode and SDK for App Store uploads. Raise the deployment target deliberately; use <code>if #available(iOS 17, *)</code> for newer APIs.',
    'Flutter and Dart: read breaking-change notes, run <code>dart fix --apply</code>, then <code>flutter pub outdated</code> and upgrade packages in small batches.',
    'Libraries follow semantic versioning (mostly). <code>^2.3.0</code> in pub allows 2.x updates; a major bump needs reading the changelog and migration guide.',
    'Keep the toolchain aligned: AGP, Gradle and Kotlin versions must be compatible; CocoaPods/SPM, Xcode and the iOS deployment target likewise.',
    'Upgrade on a branch, run all tests and a smoke test on real devices for each platform, release to internal testers first.'
  ],
  code: [
    { label: 'Shell', lang: 'bash', code: src`
      flutter upgrade
      dart fix --dry-run && dart fix --apply      # automated API migrations
      flutter pub outdated                        # what can move, and what is blocked
      flutter pub upgrade --major-versions        # then read each changelog

      ./gradlew :app:dependencies --configuration releaseRuntimeClasspath   # Android conflicts` },
    { label: 'Kotlin', lang: 'kotlin', code: src`
      android {
          compileSdk = 35
          defaultConfig {
              minSdk = 24
              targetSdk = 35   // read the behaviour changes before bumping
          }
      }

      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
          requestNotificationPermission()          // only exists from API 33
      }` },
    { label: 'Swift', lang: 'swift', code: src`
      if #available(iOS 17, *) {
          ObservableModelView()      // uses @Observable
      } else {
          LegacyObservableObjectView()
      }` }
  ],
  say: 'I separate minSdk, compileSdk and targetSdk, read each platform\'s behaviour-change notes before bumping the target, gate newer APIs with version checks, upgrade Flutter and packages in small batches with dart fix and pub outdated, keep AGP, Gradle and Kotlin compatible, and release upgrades to testers first.',
  trap: 'Bumping targetSdk only because the Play deadline arrived, without reading the behaviour changes, and shipping broken notifications or background services.',
  iq: 'What is the difference between minSdk, compileSdk and targetSdk? How do you plan a targetSdk upgrade?',
  quiz: [
    ['Which setting opts your app into new platform behaviours?', ['minSdk', 'compileSdk', 'targetSdk', 'versionCode'], 2, 'targetSdk tells the OS which behaviour version you were tested against.'],
    ['^2.3.0 in pubspec allows…', ['Only 2.3.0', 'Any 2.x from 2.3.0, not 3.0.0', 'Any version', '2.3.x only'], 1, 'Caret allows compatible (same major) updates.'],
    ['First automated step after upgrading Flutter?', ['Delete pubspec.lock', 'dart fix --apply', 'Rewrite widgets', 'Clear git history'], 1, 'It applies known API migrations.']
  ],
  res: [['Target API level requirements', 'https://developer.android.com/google/play/requirements/target-sdk'], ['Flutter breaking changes', 'https://docs.flutter.dev/release/breaking-changes'], ['Dart: package dependencies and versions', 'https://dart.dev/tools/pub/dependencies']]
});

/* ========== 14. AI in mobile apps ========== */
L.push({
  id: 'ai-integration', module: 'ai', title: 'Integrating AI into apps: cloud LLMs, on-device models, streaming and cost',
  why: 'Almost every product now asks for an AI feature. Doing it safely means not leaking keys, streaming responses, controlling cost and choosing between cloud and on-device.',
  minutes: 14, level: 'Intermediate',
  eli5: 'A cloud model is a genius on the phone line: very smart, costs per minute, needs signal. An on-device model is a clever assistant in your pocket: free per use, private and offline, but knows less. Many apps use the pocket assistant first and call the genius only when needed.',
  points: [
    '<b>Cloud LLMs</b> (Claude, Gemini, OpenAI and others) via HTTPS. Call them through <b>your backend</b> so the provider key never ships in the app, and so you can add auth, rate limits, logging and model switching. Firebase AI Logic is an alternative that lets clients call Gemini protected by App Check.',
    '<b>Stream</b> responses (server-sent events or chunked HTTP) and render tokens as they arrive; time-to-first-token matters more than total time.',
    '<b>On-device</b>: ML Kit (text recognition, barcode, translation, face detection), LiteRT (formerly TensorFlow Lite) for custom models, Core ML and Vision on iOS, Gemini Nano through Android\'s on-device GenAI APIs on supported devices, and Apple\'s Foundation Models framework on supported devices running iOS 26 or later.',
    '<b>RAG</b> (retrieval-augmented generation): embed your documents, store vectors server-side, retrieve the relevant chunks and put them in the prompt. Keeps answers grounded in your data.',
    '<b>Cost and limits</b>: tokens in and out are billed; trim history, cap output length, cache common answers, and pick a smaller model for simple tasks.',
    '<b>Safety and privacy</b>: tell users what is sent, strip personal data where possible, never let model output trigger payments or deletions without confirmation, and validate structured output (JSON) before using it.'
  ],
  code: [
    { label: 'Dart (client)', lang: 'dart', note: 'The app talks to your backend, which holds the provider key and streams Server-Sent Events back.', code: src`
      Stream<String> askAssistant(String question) async* {
        final req = http.Request('POST', Uri.parse('\${Env.apiBaseUrl}/ai/chat'))
          ..headers.addAll({'Authorization': 'Bearer \${await tokens.access()}', 'Content-Type': 'application/json'})
          ..body = jsonEncode({'message': question});
        final res = await http.Client().send(req);
        if (res.statusCode != 200) throw AiUnavailable(res.statusCode);

        await for (final line in res.stream.transform(utf8.decoder).transform(const LineSplitter())) {
          if (line.startsWith('data: ')) {
            final data = line.substring(6);
            if (data == '[DONE]') break;
            yield (jsonDecode(data) as Map<String, dynamic>)['text'] as String;
          }
        }
      }` },
    { label: 'Kotlin (ML Kit, on-device)', lang: 'kotlin', code: src`
      // Read text from a receipt photo, fully on device
      suspend fun readReceipt(bitmap: Bitmap): String {
          val recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
          val result = recognizer.process(InputImage.fromBitmap(bitmap, 0)).await()
          return result.text
      }` },
    { label: 'Swift (Foundation Models)', lang: 'swift', code: src`
      import FoundationModels

      @available(iOS 26, *)
      func summarise(_ notes: String) async throws -> String {
          guard SystemLanguageModel.default.isAvailable else { throw SummaryError.unavailable }
          let session = LanguageModelSession(instructions: "Summarise in two short sentences.")
          return try await session.respond(to: notes).content
      }` }
  ],
  say: 'I route cloud LLM calls through my backend so keys stay secret and I control auth, limits and cost, stream tokens to the UI, use on-device models like ML Kit, Core ML or the platform foundation models for private, offline or cheap tasks, ground answers with RAG, and never let model output take irreversible actions without user confirmation.',
  trap: 'Embedding an AI provider API key in the app. It will be extracted and your bill will show it.',
  tryit: 'Build a "summarise this order history" button: first on-device with a short prompt, with a cloud fallback through your backend when the device model is unavailable.',
  iq: 'Design an AI chat assistant inside a shopping app. Where does each piece run, and how do you control cost and safety?',
  quiz: [
    ['Where should the LLM provider key live?', ['In the app', 'On your backend', 'In a .env asset', 'In the Keychain'], 1, 'Any key in the app can be extracted.'],
    ['Why stream responses?', ['Cheaper tokens', 'The user sees text sooner (time to first token)', 'Required by HTTP', 'Better accuracy'], 1, 'Perceived latency drops sharply.'],
    ['What is RAG?', ['A UI pattern', 'Retrieving relevant documents and adding them to the prompt', 'A model format', 'A GPU'], 1, 'It grounds answers in your own data.']
  ],
  res: [['Firebase AI Logic', 'https://firebase.google.com/docs/ai-logic'], ['ML Kit', 'https://developers.google.com/ml-kit'], ['Apple Foundation Models', 'https://developer.apple.com/documentation/foundationmodels'], ['Anthropic: streaming messages', 'https://docs.anthropic.com/en/docs/build-with-claude/streaming']]
});

/* ========== 15. Choosing a technology ========== */
L.push({
  id: 'compare-overview', module: 'compare', title: 'Flutter vs Kotlin vs Swift vs React Native vs Capacitor vs Next.js',
  why: 'Clients and interviewers ask "which should we use?" The honest answer compares how each one renders, what it costs to build and run, and where it breaks.',
  minutes: 16, level: 'Intermediate',
  eli5: '<b>Kotlin and Swift</b> are local chefs who know their own kitchen perfectly. <b>Flutter</b> brings its own portable kitchen and cooks the same dish anywhere. <b>React Native</b> sends a recipe in JavaScript to each local chef. <b>Capacitor</b> serves a web page on a plate shaped like an app. <b>Next.js</b> is a restaurant on the web, not an app at all, unless you package it with Capacitor.',
  points: [
    '<b>Kotlin (Android native)</b>: Jetpack Compose or Views. Full API access on day one, best Android performance and integration. Android only (unless you use Kotlin Multiplatform for shared logic).',
    '<b>Swift (iOS native)</b>: SwiftUI or UIKit. Best iOS feel, newest Apple APIs first (widgets, Live Activities, App Intents, Foundation Models). Apple platforms only.',
    '<b>Flutter (Dart)</b>: draws every pixel with its own engine (Impeller), so UI is identical across Android, iOS, web, Windows, macOS and Linux. One codebase, very consistent UI, strong performance; native features through plugins and channels. Larger base app size; platform look is imitated, not native.',
    '<b>React Native (JS/TS)</b>: React components rendered as <b>real native views</b>. The New Architecture (JSI, Fabric, TurboModules; default since 0.76) removed the old async bridge. Good for teams with React skills; native modules for gaps.',
    '<b>Capacitor (web in a native shell)</b>: your web app (React, Angular, Vue, Next.js static export) runs in the system WebView, with a plugin bridge to native APIs. Fastest path from an existing web app to stores; WebView performance and feel limit heavy UIs.',
    '<b>Next.js</b>: a React framework for websites and web apps (server rendering, server components, API routes). Not a mobile framework; inside Capacitor it must be a static export because there is no Node server on the phone.',
    '<b>Kotlin Multiplatform</b> is the other contender: share business logic in Kotlin, keep native UIs, or share UI with Compose Multiplatform (iOS support is stable as of 2025).'
  ],
  code: [
    { label: 'Kotlin', lang: 'kotlin', code: src`
      @Composable
      fun Counter() {
          var n by remember { mutableIntStateOf(0) }
          Button(onClick = { n++ }) { Text("Tapped $n times") }
      }` },
    { label: 'Swift', lang: 'swift', code: src`
      struct Counter: View {
          @State private var n = 0
          var body: some View {
              Button("Tapped \(n) times") { n += 1 }
          }
      }` },
    { label: 'Flutter', lang: 'dart', code: src`
      class Counter extends StatefulWidget {
        const Counter({super.key});
        @override
        State<Counter> createState() => _CounterState();
      }
      class _CounterState extends State<Counter> {
        int n = 0;
        @override
        Widget build(BuildContext context) =>
            ElevatedButton(onPressed: () => setState(() => n++), child: Text('Tapped $n times'));
      }` },
    { label: 'React Native', lang: 'tsx', code: src`
      import { useState } from 'react';
      import { Pressable, Text } from 'react-native';

      export function Counter() {
        const [n, setN] = useState(0);
        return (
          <Pressable onPress={() => setN(n + 1)}>
            <Text>Tapped {n} times</Text>
          </Pressable>
        );
      }` },
    { label: 'Capacitor', lang: 'tsx', note: 'Ordinary web code; native APIs come from Capacitor plugins.', code: src`
      import { useState } from 'react';
      import { Haptics, ImpactStyle } from '@capacitor/haptics';

      export function Counter() {
        const [n, setN] = useState(0);
        const tap = async () => { await Haptics.impact({ style: ImpactStyle.Light }); setN(n + 1); };
        return <button onClick={tap}>Tapped {n} times</button>;
      }` },
    { label: 'Next.js', lang: 'tsx', code: src`
      'use client';
      import { useState } from 'react';

      export default function CounterPage() {
        const [n, setN] = useState(0);
        return <button onClick={() => setN(n + 1)}>Tapped {n} times</button>;
      }
      // next.config.js for a Capacitor build: module.exports = { output: 'export' }` }
  ],
  say: 'Native Kotlin and Swift give the best platform integration at the cost of two codebases. Flutter draws its own UI for pixel-consistent apps on six platforms from one codebase. React Native renders real native views from React. Capacitor wraps a web app in a WebView and is the fastest way to ship an existing web product. Next.js is a web framework, not a mobile one.',
  trap: 'Saying "React Native and Capacitor are the same because both use JavaScript". React Native renders native views; Capacitor renders HTML in a WebView.',
  iq: 'A startup has a React web team and wants Android and iOS apps in three months. What do you recommend and why?',
  quiz: [
    ['Which renders UI with its own engine instead of platform widgets?', ['React Native', 'Flutter', 'SwiftUI', 'Capacitor'], 1, 'Flutter paints every pixel via Impeller or Skia.'],
    ['What does Capacitor render?', ['Native views', 'Your web app in the system WebView', 'Canvas only', 'Compose'], 1, 'Plus a bridge to native plugins.'],
    ['A Next.js app packaged with Capacitor must be…', ['Server-rendered on the phone', 'A static export', 'Converted to Dart', 'Impossible'], 1, 'There is no Node server inside the app.']
  ],
  res: [['Flutter architectural overview', 'https://docs.flutter.dev/resources/architectural-overview'], ['React Native New Architecture', 'https://reactnative.dev/architecture/landing-page'], ['Capacitor docs', 'https://capacitorjs.com/docs'], ['Next.js static exports', 'https://nextjs.org/docs/app/guides/static-exports'], ['Kotlin Multiplatform', 'https://kotlinlang.org/docs/multiplatform.html']]
}, {
  id: 'compare-tradeoffs', module: 'compare', title: 'Trade-offs table: performance, size, native access, teams and cost',
  why: 'A decision needs criteria. This lesson lays out the comparison you can reuse in proposals and interviews.',
  minutes: 12, level: 'Intermediate',
  eli5: 'Choosing a stack is like choosing a vehicle: a sports car (native), an SUV that drives everywhere (Flutter), a car built from parts you already own (React Native, Capacitor). The right one depends on the road and the driver.',
  points: [
    '<b>UI performance</b>: native ≈ Flutter (compiled AOT, own renderer) &gt; React Native (native views, JS logic) &gt; Capacitor (WebView). For most business apps all four can be smooth if built well.',
    '<b>Native API access</b>: native has everything immediately; Flutter, React Native and Capacitor need a plugin or your own channel or module for anything uncommon.',
    '<b>Code sharing</b>: Flutter shares UI and logic across six platforms; React Native shares with web partially (React Native Web); Capacitor shares the whole web app; KMP shares logic with native UI.',
    '<b>Platform look</b>: native and React Native use real platform controls; Flutter re-implements Material and Cupertino; Capacitor looks like your web CSS.',
    '<b>Base app size</b>: native smallest; Flutter and React Native add a runtime of several MB; Capacitor is small but uses the system WebView.',
    '<b>Team and hiring</b>: web/React teams move fastest with React Native or Capacitor; mobile teams with Flutter or native.',
    '<b>Over-the-air updates</b>: JavaScript bundles (React Native, Capacitor) can be updated OTA within store rules; Flutter needs a store release (or a third-party code-push service); native always needs a release.',
    '<b>Good fits</b>: native for platform-heavy apps (camera, AR, widgets, wearables); Flutter for branded apps on many platforms (like the seller apps in the case studies); React Native for React teams; Capacitor for web-first products that need store presence (like the buyer apps in the case studies).'
  ],
  code: [
    { label: 'Decision helper', lang: 'text', code: src`
      Need newest platform APIs, AR, widgets, watch apps?       -> Native (Kotlin + Swift), or KMP for shared logic
      One team, one UI, Android + iOS + desktop/web, branded?   -> Flutter
      Strong React team, native look, OTA JS updates wanted?    -> React Native
      Existing web app, need store presence fast, light UI?     -> Capacitor (with static Next.js/React build)
      Mainly a website with SEO and server rendering?           -> Next.js (no app needed, or add a PWA)` }
  ],
  say: 'I compare on UI performance, native access, code sharing, platform look, app size, team skills and update model. Native wins on platform depth, Flutter on one consistent codebase across many platforms, React Native for React teams, and Capacitor for getting an existing web product into the stores quickly.',
  trap: 'Choosing by benchmark headlines. Most slow apps are slow because of architecture (rebuilds, main-thread work, images), not the framework.',
  iq: 'Make the case for and against Flutter for a fintech app that must ship on Android, iOS and Windows.',
  quiz: [
    ['Which can usually push JS bundle updates without a store release (within rules)?', ['Flutter', 'Native', 'React Native', 'SwiftUI'], 2, 'React Native (and Capacitor) ship JS that can be updated OTA.'],
    ['Best fit for an app needing widgets, Live Activities and a watch app?', ['Capacitor', 'Native', 'Next.js', 'Any WebView'], 1, 'These are deep platform features.'],
    ['Kotlin Multiplatform primarily shares…', ['CSS', 'Business logic (and optionally UI with Compose Multiplatform)', 'Only tests', 'Dart code'], 1, 'Native UI with shared logic is the common setup.']
  ],
  res: [['Flutter supported platforms', 'https://docs.flutter.dev/reference/supported-platforms'], ['React Native: native platform', 'https://reactnative.dev/docs/native-platform'], ['Capacitor: creating plugins', 'https://capacitorjs.com/docs/plugins/creating-plugins']]
}, {
  id: 'cross-platform-internals', module: 'compare', title: 'How each technology reaches native: channels, JSI, bridges and plugins',
  why: 'When something native breaks, you need to know how your framework talks to the platform. The same NFC or payment SDK is integrated very differently in each.',
  minutes: 11, level: 'Advanced',
  eli5: 'Each framework has a different translator to the phone: Flutter uses message channels or FFI, React Native calls native objects directly through JSI, Capacitor passes notes between the web page and native code.',
  points: [
    '<b>Flutter</b>: platform channels (async messages encoded by a codec), Pigeon for typed code generation, <code>dart:ffi</code> for synchronous C calls, and platform views to embed native UI (maps, WebViews).',
    '<b>React Native</b>: <b>JSI</b> lets JavaScript hold references to C++ host objects and call them directly; <b>TurboModules</b> are lazily loaded native modules on top; <b>Fabric</b> is the renderer; <b>Codegen</b> generates typed bindings from TypeScript specs.',
    '<b>Capacitor</b>: plugins expose methods from Swift/Kotlin to JavaScript; calls are serialised messages between the WebView and native; results return as Promises. Cordova plugins are often still usable.',
    '<b>Native</b>: no bridge; you use the SDK directly.',
    'Same rule everywhere: native callbacks may arrive on a background thread, so hop to the right thread; keep payloads small; and never block the platform main thread.'
  ],
  code: [
    { label: 'Capacitor plugin (Kotlin)', lang: 'kotlin', code: src`
      @CapacitorPlugin(name = "Device")
      class DevicePlugin : Plugin() {
          @PluginMethod
          fun battery(call: PluginCall) {
              val bm = context.getSystemService(BatteryManager::class.java)
              val ret = JSObject().put("level", bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY))
              call.resolve(ret)
          }
      }
      // JS: const { level } = await Device.battery();` },
    { label: 'React Native TurboModule spec', lang: 'tsx', code: src`
      // NativeBattery.ts (Codegen reads this spec)
      import type { TurboModule } from 'react-native';
      import { TurboModuleRegistry } from 'react-native';

      export interface Spec extends TurboModule {
        getLevel(): Promise<number>;
      }
      export default TurboModuleRegistry.getEnforcing<Spec>('NativeBattery');` }
  ],
  say: 'Flutter reaches native through channels, Pigeon or FFI; React Native through JSI and TurboModules with Codegen; Capacitor through plugins that pass messages between the WebView and native code. The threading and payload rules are the same in all of them.',
  trap: 'Sending large images or files through a channel or bridge as base64. Pass a file path instead.',
  iq: 'How would you integrate the same native payment SDK in Flutter, React Native and Capacitor?',
  quiz: [
    ['What does JSI enable in React Native?', ['CSS', 'Direct JS references to native/C++ host objects', 'WebView rendering', 'Dart interop'], 1, 'It replaced the async JSON bridge.'],
    ['Capacitor plugin calls return to JS as…', ['Callbacks only', 'Promises', 'Streams of Dart', 'Synchronous values'], 1, 'call.resolve / call.reject fulfil the promise.'],
    ['Best way to hand a 10 MB photo from native to the framework?', ['Base64 through the channel', 'A file path or URI', 'Split into 1,000 messages', 'Clipboard'], 1, 'Keep channel payloads small.']
  ],
  res: [['React Native: Turbo Native Modules', 'https://reactnative.dev/docs/turbo-native-modules-introduction'], ['Capacitor: creating plugins', 'https://capacitorjs.com/docs/plugins/creating-plugins'], ['Flutter platform channels', 'https://docs.flutter.dev/platform-integration/platform-channels']]
});

/* ========== 16. Design patterns in apps ========== */
L.push({
  id: 'pattern-factory', module: 'patterns', title: 'Factory and Abstract Factory: choosing implementations in one place',
  why: 'Factories are everywhere in mobile code: per-platform implementations, per-flavor API clients, payment providers per country. Interviewers ask for a real example, not the textbook shape.',
  minutes: 10, level: 'Intermediate',
  eli5: 'You order "a coffee" and the barista decides which machine to use. You do not care which machine; you care that you get a coffee.',
  points: [
    '<b>Factory method / simple factory</b>: one function decides which concrete class to create based on input (platform, flavor, country, feature flag) and returns an interface.',
    '<b>Abstract factory</b>: creates a <i>family</i> of related objects that must match (for example a payment provider plus its matching UI sheet and webhook parser).',
    'Dart <code>factory</code> constructors can return a cached instance or a subtype, which makes them natural for this.',
    'Use when the choice is made in more than one place or likely to grow. Do not use for a single <code>new</code> that never varies.',
    'Pairs well with dependency injection: the factory runs once at start-up and registers the chosen implementation.'
  ],
  code: [
    { label: 'Dart', lang: 'dart', code: src`
      abstract interface class PaymentGateway {
        Future<PaymentHint> present(String clientSecret);
      }
      class CardGateway implements PaymentGateway { @override Future<PaymentHint> present(String s) async => PaymentHint.done; }
      class WalletGateway implements PaymentGateway { @override Future<PaymentHint> present(String s) async => PaymentHint.done; }
      class BankRedirectGateway implements PaymentGateway { @override Future<PaymentHint> present(String s) async => PaymentHint.done; }

      enum Method { card, applePayOrGooglePay, bankTransfer }

      class PaymentGatewayFactory {
        static PaymentGateway create(Method m) => switch (m) {
              Method.card => CardGateway(),
              Method.applePayOrGooglePay => WalletGateway(),
              Method.bankTransfer => BankRedirectGateway(),
            };
      }` },
    { label: 'Kotlin', lang: 'kotlin', code: src`
      interface Logger { fun log(msg: String) }
      class DebugLogger : Logger { override fun log(msg: String) = println(msg) }
      class CrashlyticsLogger : Logger { override fun log(msg: String) = FirebaseCrashlytics.getInstance().log(msg) }

      object LoggerFactory {
          fun create(): Logger = if (BuildConfig.DEBUG) DebugLogger() else CrashlyticsLogger()
      }` }
  ],
  say: 'I use a factory when the choice of implementation depends on runtime facts like platform, flavor or payment method, so callers depend on an interface and the decision lives in one place. An abstract factory when several objects must be created as a matching set.',
  trap: 'A factory that is a giant if-else across unrelated types, or one created for a class with a single implementation "for the future".',
  iq: 'Give a real example of the Factory pattern from an app you built.',
  quiz: [
    ['What does a factory return to callers?', ['A concrete class always', 'An interface/abstraction', 'A widget', 'Nothing'], 1, 'Callers stay unaware of the concrete type.'],
    ['When is Abstract Factory the better fit?', ['One object', 'A family of objects that must match each other', 'Singletons', 'Never'], 1, 'For example provider + UI + parser per gateway.'],
    ['Dart feature well-suited to factories?', ['late', 'factory constructors', 'extension types', 'mixins only'], 1, 'They may return subtypes or cached instances.']
  ],
  res: [['Refactoring Guru: Factory Method', 'https://refactoring.guru/design-patterns/factory-method'], ['Refactoring Guru: Abstract Factory', 'https://refactoring.guru/design-patterns/abstract-factory']]
}, {
  id: 'pattern-singleton-di', module: 'patterns', title: 'Singleton and dependency injection: get_it, Hilt and friends',
  why: 'Singletons are the most used and most abused pattern in apps. Dependency injection is how you keep them testable.',
  minutes: 11, level: 'Intermediate',
  eli5: 'A singleton is the one kettle in the office kitchen. Dependency injection means you do not walk to the kitchen yourself; someone hands you a kettle, and in a test they can hand you a toy kettle.',
  points: [
    'A <b>singleton</b> has exactly one instance for the app\'s lifetime: HTTP client, database, socket service, analytics.',
    'Problems with global access (<code>Api.instance</code> everywhere): hidden dependencies, hard to replace in tests, and state that leaks between users unless reset on logout.',
    '<b>Dependency injection</b> passes dependencies in (constructor injection). A container wires them: <b>get_it</b> (service locator) or Riverpod in Flutter, <b>Hilt</b>/Dagger or Koin on Android, initialiser injection or a small container in Swift.',
    'Scopes: singleton (app), lazy singleton (created on first use), factory (new each time), and per-screen or per-user scopes.',
    'Register in one composition root at start-up; reset user-scoped singletons on logout.'
  ],
  code: [
    { label: 'Dart (get_it)', lang: 'dart', code: src`
      final sl = GetIt.instance;

      Future<void> configureDependencies(Env env) async {
        sl.registerLazySingleton<Dio>(() => buildDio(env.apiBaseUrl));
        sl.registerLazySingleton<TokenStorage>(TokenStorage.new);
        sl.registerLazySingleton<OrderRepository>(() => HttpOrderRepository(sl<Dio>()));
        sl.registerFactory<OrdersCubit>(() => OrdersCubit(sl<OrderRepository>()));   // new per screen
      }

      // In tests
      setUp(() {
        sl.reset();
        sl.registerSingleton<OrderRepository>(FakeOrderRepository());
      });` },
    { label: 'Kotlin (Hilt)', lang: 'kotlin', code: src`
      @Module @InstallIn(SingletonComponent::class)
      object NetworkModule {
          @Provides @Singleton fun okHttp(): OkHttpClient = OkHttpClient.Builder().build()
          @Provides @Singleton fun api(client: OkHttpClient): Api =
              Retrofit.Builder().baseUrl(BuildConfig.API_URL).client(client)
                  .addConverterFactory(MoshiConverterFactory.create()).build().create(Api::class.java)
      }

      @HiltViewModel
      class OrdersViewModel @Inject constructor(private val repo: OrderRepository) : ViewModel()` }
  ],
  say: 'Shared services are singletons, but classes receive them through constructor injection, wired in one composition root with get_it, Riverpod or Hilt, so tests can swap in fakes and user-scoped instances are reset on logout.',
  trap: 'A singleton that caches the current user\'s data and is never cleared, so the next login shows the previous user\'s information.',
  iq: 'What is wrong with singletons, and how does dependency injection fix it?',
  quiz: [
    ['Main testing problem with Api.instance used everywhere?', ['Speed', 'Cannot easily replace it with a fake', 'Memory', 'Syntax'], 1, 'Hidden global dependencies resist substitution.'],
    ['get_it registerFactory creates…', ['One instance forever', 'A new instance each time it is requested', 'Nothing', 'A widget'], 1, 'Good for per-screen Cubits.'],
    ['What must happen to user-scoped singletons on logout?', ['Nothing', 'Reset or clear them', 'Duplicate them', 'Serialise them'], 1, 'Prevents data leaking across accounts.']
  ],
  res: [['get_it', 'https://pub.dev/packages/get_it'], ['Hilt', 'https://developer.android.com/training/dependency-injection/hilt-android'], ['Refactoring Guru: Singleton', 'https://refactoring.guru/design-patterns/singleton']]
}, {
  id: 'pattern-repository-adapter', module: 'patterns', title: 'Repository and Adapter: one door to your data, wrappers for libraries',
  why: 'Repository is the backbone of Clean Architecture in apps; Adapter is how you keep third-party SDKs from spreading through your code.',
  minutes: 11, level: 'Intermediate',
  eli5: 'A repository is a librarian: you ask for a book, and they decide whether it comes from the shelf (cache), the store room (database) or another library (network). An adapter is a travel plug that lets your charger fit a foreign socket.',
  points: [
    '<b>Repository</b>: one class per domain (orders, profile) that hides where data comes from and returns domain models or Results. UI and state management depend only on its interface.',
    'It coordinates data sources: remote API, local DB, cache, and implements policies like stale-while-revalidate and offline queues.',
    '<b>Adapter</b>: wraps an external API (an SDK, a plugin, an old service) behind the interface your app wants, translating calls and types.',
    'Layering in Clean Architecture: <b>presentation</b> (widgets, Cubits) → <b>domain</b> (entities, use cases, repository interfaces) → <b>data</b> (repository implementations, DTOs, data sources, adapters).',
    'DTOs (JSON shapes) are mapped to domain models at the data layer, so a backend rename does not ripple through the UI.'
  ],
  code: [
    { label: 'Dart', lang: 'dart', code: src`
      abstract interface class OrderRepository {
        Stream<List<Order>> watchOrders();
        Future<Result<Order>> place(NewOrder o);
      }

      class OrderRepositoryImpl implements OrderRepository {
        OrderRepositoryImpl(this._api, this._dao, this._outbox);
        final OrderApi _api; final OrderDao _dao; final Outbox _outbox;

        @override
        Stream<List<Order>> watchOrders() {
          unawaited(_refresh());                  // fetch in background
          return _dao.watchAll().map((rows) => rows.map((r) => r.toDomain()).toList());
        }

        Future<void> _refresh() async {
          try { await _dao.upsertAll((await _api.list()).map(OrderRow.fromDto).toList()); } catch (_) {}
        }

        @override
        Future<Result<Order>> place(NewOrder o) => _outbox.enqueue(o);   // offline-safe
      }` },
    { label: 'Kotlin (Adapter)', lang: 'kotlin', code: src`
      // App-facing interface
      interface MapsProvider { fun geocode(address: String, onResult: (LatLng?) -> Unit) }

      // Adapter around a vendor SDK with a different shape
      class VendorMapsAdapter(private val sdk: VendorGeoClient) : MapsProvider {
          override fun geocode(address: String, onResult: (LatLng?) -> Unit) {
              sdk.search(VendorQuery(text = address)) { response ->
                  val first = response.items.firstOrNull()
                  onResult(first?.let { LatLng(it.lat, it.lon) })
              }
          }
      }` }
  ],
  say: 'Each domain has a repository that hides whether data comes from the API, database or cache and maps DTOs to domain models; third-party SDKs sit behind adapters so the rest of the app depends on my interfaces, not theirs.',
  trap: 'Repositories that just forward every API call and leak DTOs and DioExceptions up to the UI. They add a layer without adding value.',
  iq: 'Explain how data flows from the API to a widget in your architecture.',
  quiz: [
    ['What should a Cubit depend on?', ['Dio', 'A repository interface', 'Hive boxes', 'The widget tree'], 1, 'Keeps state management testable and storage-agnostic.'],
    ['Purpose of the Adapter pattern?', ['Create objects', 'Make an incompatible interface fit the one your code expects', 'Notify observers', 'Cache data'], 1, 'Travel plug.'],
    ['Where should JSON DTOs be mapped to domain models?', ['In widgets', 'In the data layer', 'In main()', 'Never'], 1, 'Isolates the rest of the app from API shape changes.']
  ],
  res: [['Android: data layer', 'https://developer.android.com/topic/architecture/data-layer'], ['Flutter app architecture guide', 'https://docs.flutter.dev/app-architecture'], ['Refactoring Guru: Adapter', 'https://refactoring.guru/design-patterns/adapter']]
}, {
  id: 'pattern-observer-strategy', module: 'patterns', title: 'Observer, Strategy, Builder and State in real apps',
  why: 'These four appear daily: streams and listeners (Observer), swappable algorithms (Strategy), complex object setup (Builder), and screen or order state machines (State).',
  minutes: 12, level: 'Intermediate',
  eli5: '<b>Observer</b>: a newspaper subscription. <b>Strategy</b>: choosing walking, bus or taxi to the same destination. <b>Builder</b>: ordering a sandwich one ingredient at a time. <b>State</b>: a traffic light that behaves differently in red, amber and green.',
  points: [
    '<b>Observer</b>: subjects notify subscribers. In apps: <code>Stream</code>, <code>ChangeNotifier</code>, <code>StateFlow</code>, <code>@Observable</code>, NotificationCenter. Always unsubscribe.',
    '<b>Strategy</b>: interchangeable algorithms behind one interface: retry policies, pricing and discount rules, image compression quality per network type, sort orders.',
    '<b>Builder</b>: step-by-step construction of complex objects: <code>OkHttpClient.Builder</code>, <code>NotificationCompat.Builder</code>, Dio <code>BaseOptions</code>, <code>copyWith</code> in Dart is a lightweight cousin.',
    '<b>State</b>: behaviour changes with internal state; model an order as <code>created → paid → preparing → out for delivery → delivered</code> (or cancelled/refunded) with only legal transitions.',
    'Others worth knowing: <b>Facade</b> (one simple API over a subsystem, like a SessionManager), <b>Decorator</b> (Dio interceptors and OkHttp interceptors wrap behaviour), <b>Command</b> (undo, queued outbox actions), <b>Proxy</b> (lazy or cached access to a service), <b>Chain of Responsibility</b> (interceptor chains, deep-link handlers).'
  ],
  code: [
    { label: 'Dart: Strategy', lang: 'dart', code: src`
      abstract interface class DiscountStrategy { int apply(int subtotalMinor); }
      class NoDiscount implements DiscountStrategy { @override int apply(int s) => s; }
      class PercentOff implements DiscountStrategy {
        PercentOff(this.pct); final int pct;
        @override int apply(int s) => s - (s * pct ~/ 100);
      }
      class FlatOff implements DiscountStrategy {
        FlatOff(this.minor); final int minor;
        @override int apply(int s) => (s - minor).clamp(0, s);
      }

      int total(Cart c, DiscountStrategy d) => d.apply(c.subtotalMinor);` },
    { label: 'Kotlin: State', lang: 'kotlin', code: src`
      enum class OrderStatus { CREATED, PAID, PREPARING, OUT_FOR_DELIVERY, DELIVERED, CANCELLED;
          fun canMoveTo(next: OrderStatus): Boolean = when (this) {
              CREATED -> next == PAID || next == CANCELLED
              PAID -> next == PREPARING || next == CANCELLED
              PREPARING -> next == OUT_FOR_DELIVERY
              OUT_FOR_DELIVERY -> next == DELIVERED
              DELIVERED, CANCELLED -> false
          }
      }

      fun Order.transition(next: OrderStatus): Order {
          require(status.canMoveTo(next)) { "Illegal transition $status -> $next" }
          return copy(status = next)
      }` }
  ],
  say: 'Observer is how my UI listens to state through streams or StateFlow; Strategy swaps algorithms like discounts or retry policies; Builder configures clients and notifications; and I model orders and screens as explicit state machines so illegal transitions are impossible.',
  trap: 'Representing order status as free strings scattered across the code, so an out-of-order socket event moves a delivered order back to "preparing".',
  iq: 'Which design patterns have you used in your last app? Show me one with code.',
  quiz: [
    ['Dio and OkHttp interceptors are closest to which pattern?', ['Singleton', 'Decorator / Chain of Responsibility', 'Factory', 'Builder'], 1, 'Each wraps and passes the request along a chain.'],
    ['Changing discount rules without touching checkout code is…', ['Observer', 'Strategy', 'Builder', 'Proxy'], 1, 'Swap the algorithm behind an interface.'],
    ['Why model order status as a state machine?', ['Faster', 'Only legal transitions are possible, so stale events cannot corrupt state', 'Smaller APK', 'Required by Kotlin'], 1, 'It guards against out-of-order updates.']
  ],
  res: [['Refactoring Guru: design patterns catalogue', 'https://refactoring.guru/design-patterns/catalog'], ['Refactoring Guru: State', 'https://refactoring.guru/design-patterns/state']]
});

/* ========== 17. LLD, HLD and system design ========== */
L.push({
  id: 'lld-round', module: 'interview', title: 'How to run a low-level design (LLD) round',
  why: 'LLD rounds test whether you can turn requirements into clean classes, interfaces and state. A repeatable approach matters more than a perfect diagram.',
  minutes: 13, level: 'Advanced',
  eli5: 'LLD is drawing the floor plan of one room: which furniture (classes), how they connect (relationships), and the rules for using the room (methods and states).',
  points: [
    '<b>1. Clarify</b> requirements and scope for 3 to 5 minutes: actors, core use cases, what is out of scope, concurrency, persistence.',
    '<b>2. Entities</b>: nouns become classes (Order, Cart, Item, Payment). <b>3. Behaviours</b>: verbs become methods.',
    '<b>4. Relationships</b>: composition vs association, interfaces for things that vary (payment method, notifier), and SOLID (single responsibility, open/closed via interfaces, dependency inversion).',
    '<b>5. State and edge cases</b>: state machines, concurrency (two taps, two devices), failure handling, idempotency.',
    '<b>6. Code</b> the core classes and one or two key methods; talk through tests.',
    'Mobile LLD favourites: image cache with LRU, a rate limiter, an offline request queue, a notification manager, a download manager with pause/resume, an in-app event bus, a parking lot or elevator (generic).'
  ],
  code: [
    { label: 'Kotlin: LRU image cache', lang: 'kotlin', code: src`
      interface ImageCache { fun get(key: String): Bitmap?; fun put(key: String, value: Bitmap) }

      class LruImageCache(private val maxBytes: Int) : ImageCache {
          private val map = LinkedHashMap<String, Bitmap>(16, 0.75f, true)   // access order
          private var size = 0

          @Synchronized override fun get(key: String): Bitmap? = map[key]

          @Synchronized override fun put(key: String, value: Bitmap) {
              map.put(key, value)?.let { size -= it.byteCount }
              size += value.byteCount
              val it = map.entries.iterator()
              while (size > maxBytes && it.hasNext()) {
                  val eldest = it.next(); size -= eldest.value.byteCount; it.remove()
              }
          }
      }` },
    { label: 'Dart: offline request queue', lang: 'dart', code: src`
      class QueuedRequest {
        QueuedRequest(this.id, this.method, this.path, this.body, {this.attempts = 0});
        final String id;            // idempotency key
        final String method, path;
        final Map<String, dynamic> body;
        final int attempts;
      }

      class RequestQueue {
        RequestQueue(this._store, this._http, this._connectivity);
        final QueueStore _store; final HttpClient _http; final Connectivity _connectivity;
        bool _draining = false;

        Future<void> enqueue(QueuedRequest r) async { await _store.add(r); unawaited(drain()); }

        Future<void> drain() async {
          if (_draining || !await _connectivity.online) return;
          _draining = true;
          try {
            for (final r in await _store.pending()) {
              final res = await _http.send(r.method, r.path, r.body, idempotencyKey: r.id);
              if (res.ok || res.isClientError) { await _store.remove(r.id); } else { break; } // retry later
            }
          } finally { _draining = false; }
        }
      }` }
  ],
  say: 'In LLD I clarify scope, list entities and behaviours, put what varies behind interfaces, model state and edge cases like concurrency and retries explicitly, then code the core classes and explain how I would test them.',
  trap: 'Jumping straight to code without agreeing on requirements, or drawing 20 classes with no behaviour.',
  iq: 'Design an image loading library for a mobile app (memory cache, disk cache, network, cancellation).',
  quiz: [
    ['First step in an LLD round?', ['Write code', 'Clarify requirements and scope', 'Draw a database', 'Pick a framework'], 1, 'Scope drives every later choice.'],
    ['LinkedHashMap(..., accessOrder = true) helps build…', ['A queue', 'An LRU cache', 'A stack', 'A heap'], 1, 'Iteration order is least recently accessed first.'],
    ['Which SOLID principle says depend on abstractions?', ['Single responsibility', 'Open/closed', 'Dependency inversion', 'Liskov'], 2, 'High-level code depends on interfaces.']
  ],
  res: [['Refactoring Guru: SOLID and patterns', 'https://refactoring.guru/design-patterns'], ['UML class diagrams', 'https://www.uml-diagrams.org/class-diagrams-overview.html']]
}, {
  id: 'mobile-system-design', module: 'interview', title: 'Mobile system design (HLD): a framework you can reuse',
  why: 'Senior mobile interviews include a design round focused on the client: architecture, data, sync, real-time, offline and scale on the device.',
  minutes: 15, level: 'Advanced',
  eli5: 'HLD is the city map rather than one room: where the roads (APIs), stations (servers), warehouses (databases) and post offices (push) are, and how a parcel travels from one end to the other.',
  points: [
    '<b>1. Requirements</b>: functional (what the user does) and non-functional (offline, latency, battery, data use, security, platforms, scale of users and data).',
    '<b>2. High-level diagram</b>: app modules (UI, state, repositories, local DB, sync engine, socket service, push handler) and backend pieces (API gateway, services, DB, cache, queue, CDN, push provider).',
    '<b>3. API design</b>: REST, GraphQL or gRPC; pagination (cursor), idempotency keys, versioning, error format; real-time channel (WebSocket/SSE) and push.',
    '<b>4. Data and offline</b>: local schema, what is cached and for how long, outbox for writes, conflict resolution.',
    '<b>5. Deep dives</b>: the interviewer picks one: feed pagination and prefetch, image pipeline, chat delivery and ordering, location tracking and battery, payments and failures, notifications.',
    '<b>6. Trade-offs and failure modes</b>: what happens when the network, the socket, the push provider or the payment gateway fails; observability (crash reporting, analytics, logs).',
    'Use the backend system-design basics (load balancing, caching, sharding, queues) briefly; spend most time on the client unless asked.'
  ],
  code: [
    { label: 'Diagram (text)', lang: 'text', code: src`
      [ UI (screens) ] -> [ State (Bloc / ViewModel) ] -> [ Repositories ]
                                                         |        |        |
                                               [ Local DB ] [ Outbox + Sync worker ] [ Socket service ]
                                                         \        |        /
                                                          [ HTTPS API gateway ]  <- push (FCM/APNs)
                                                                   |
                                              [ Services ] -> [ DB ] [ Cache ] [ Queue ] [ CDN for images ]` }
  ],
  say: 'I start with functional and non-functional requirements, draw the client modules and the backend they talk to, define the APIs with pagination and idempotency, design the local data and sync model, then deep-dive into whatever the interviewer cares about, always covering failure modes and observability.',
  trap: 'Spending 30 minutes on database sharding in a mobile round and never discussing offline, caching, battery or the app\'s architecture.',
  iq: 'Design the mobile client for a food-delivery app: ordering, payment and live tracking.',
  quiz: [
    ['Which is a non-functional requirement?', ['Users can add to cart', 'Works offline and uses little battery', 'Users can log in', 'Show menu'], 1, 'Quality attributes, not features.'],
    ['Preferred pagination for an infinite feed API?', ['Page numbers with OFFSET', 'Cursor-based', 'Return everything', 'Random'], 1, 'Stable under inserts and fast at depth.'],
    ['Where should most time go in a mobile HLD?', ['Backend sharding', 'Client architecture, data, sync, real-time and failures', 'CSS', 'Hiring'], 1, 'Unless the interviewer steers elsewhere.']
  ],
  res: [['System Design Primer', 'https://github.com/donnemartin/system-design-primer'], ['Android: guide to app architecture', 'https://developer.android.com/topic/architecture']]
}, {
  id: 'design-chat-tracking', module: 'interview', title: 'Worked designs: a chat app and live delivery tracking',
  why: 'Chat and live tracking are the two most asked mobile design prompts. They exercise sockets, ordering, offline, push and battery all at once.',
  minutes: 15, level: 'Advanced',
  eli5: 'Chat is passing numbered notes in class so nobody reads them out of order and nothing is lost. Tracking is a rider shouting their position every few seconds to a dispatcher who tells the customer.',
  points: [
    '<b>Chat: sending</b>: create the message locally with a client id and status <code>sending</code>, show it immediately, send over the socket (or HTTP) with the client id as idempotency key, server acks with a server id and timestamp, status becomes <code>sent</code>; delivered and read receipts arrive as events.',
    '<b>Chat: ordering and gaps</b>: order by server sequence number per conversation; on reconnect request messages after the last seen sequence. Local DB is the source of truth; paginate history with cursors.',
    '<b>Chat: offline and push</b>: outbox for unsent messages; push notifications when the app is closed (payload has conversation id only); badge counts from the server.',
    '<b>Tracking: rider app</b>: foreground service (Android) or location background mode (iOS), adaptive frequency (every few seconds when moving fast, less when stopped), batch and send over socket or HTTP, queue when offline.',
    '<b>Tracking: customer app</b>: subscribe to the order\'s room; interpolate the marker between updates for smooth movement; show ETA from the server; fall back to polling every N seconds if the socket fails.',
    '<b>Backend sketch</b>: socket gateway, pub/sub (Redis or a broker) keyed by order or conversation, store for messages or latest location, push service.'
  ],
  code: [
    { label: 'Dart: optimistic send', lang: 'dart', code: src`
      Future<void> send(String convoId, String text) async {
        final msg = Message(clientId: const Uuid().v4(), convoId: convoId, text: text,
            status: MsgStatus.sending, createdAt: DateTime.now());
        await dao.insert(msg);                                   // UI shows it now
        try {
          final ack = await socket.emitWithAckAsync('msg:send', msg.toWire()); // server dedupes on clientId
          await dao.update(msg.copyWith(serverId: ack['id'] as String, seq: ack['seq'] as int, status: MsgStatus.sent));
        } catch (_) {
          await dao.update(msg.copyWith(status: MsgStatus.queued));   // outbox retries later
        }
      }` }
  ],
  say: 'For chat I insert messages locally first, send with a client id for deduplication, order by server sequence and fill gaps after reconnect, keep an outbox, and use push when closed. For tracking I use a foreground service with adaptive frequency on the rider side, and a room subscription with interpolation and a polling fallback on the customer side.',
  trap: 'Ordering chat messages by device time. Clocks differ between phones, so conversations appear shuffled.',
  iq: 'How do you guarantee chat messages are not lost or duplicated when the network flaps?',
  quiz: [
    ['How should chat messages be ordered?', ['Device time', 'Server-assigned sequence per conversation', 'Alphabetically', 'Random'], 1, 'One authority avoids clock skew.'],
    ['What prevents a resent chat message from appearing twice?', ['Nothing', 'Server deduplicates on the client-generated id', 'Clearing the DB', 'Push'], 1, 'Idempotency again.'],
    ['Smooth marker movement between location updates comes from…', ['Faster GPS', 'Client-side interpolation/animation', 'More servers', 'Push'], 1, 'Animate between known points.']
  ],
  res: [['Socket.IO: rooms', 'https://socket.io/docs/v4/rooms/'], ['Android: foreground services', 'https://developer.android.com/develop/background-work/services/fgs']]
});

/* ========== 18. Case studies from real apps (names removed) ========== */
L.push({
  id: 'case-flutter-payments-seller', module: 'cases', title: 'Case study: a Flutter payments app for merchants',
  why: 'A real production Flutter app for shop owners (payments, receipts, gold savings, team invites) that ships on Android, iOS, macOS, Windows and Linux. Its decisions show most lessons in this hub working together.',
  minutes: 14, level: 'Advanced',
  eli5: 'Think of it as a shop counter app: take payments, print receipts, see sales. Underneath it has a strict receptionist for every request, a separate cupboard per user, and adapters so it runs on a phone or a desktop till.',
  points: [
    '<b>Structure</b>: <code>lib/core</code> (api, cache, session, services, routing, injector, monitoring, payment, localization) and <code>lib/features/&lt;feature&gt;</code>. Shared concerns are written once; features stay independent.',
    '<b>Stack</b>: flutter_bloc + equatable for state, get_it for DI, go_router with deep links (app_links), Dio, Hive for caches, easy_localization (English and Arabic), Sentry for crashes, firebase_messaging + flutter_local_notifications for push.',
    '<b>API layer</b>: one interceptor attaches tokens, skips auth endpoints, never refreshes on cold start, refreshes only after a real 401, retries once, treats "HTTP 200 but body says session revoked" as a 401, and forces logout on device revocation (lesson: HTTP interceptors).',
    '<b>Caches</b>: Hive keys are scoped by user id (<code>userId::key</code>) and cleared on logout; separate small caches for dashboard, stores and profile give instant screens (lessons: storage, caching).',
    '<b>Payments</b>: deep-link return handling plus a "return gate" that waits after resume before closing the payment WebView, because closing it during the iOS return animation crashed WebKit (lesson: payment flows).',
    '<b>Desktop</b>: conditional imports register a desktop video backend only on Linux and Windows, and a local facade package registers a WebView implementation only for Linux to avoid a platform-view clash on mobile (lesson: platform fallbacks).',
    '<b>Environments</b>: <code>.env.dev</code>, <code>.env.stag</code>, <code>.env.prod</code> with committed <code>.example</code> templates. Because a bundled .env is readable, it should hold configuration only (lesson: .env and secrets).',
    '<b>Internal SDK</b>: a partner integration lives in <code>packages/&lt;sdk&gt;</code> as a path dependency with its own public/internal/ui folders, which is the SDK shape from the SDK lesson.'
  ],
  code: [
    { label: 'Dart: layout', lang: 'text', code: src`
      lib/
        main.dart, app.dart
        core/
          api/          api_interceptor, api_repository, api_result, error messages
          cache/        user-scoped Hive cache, cache keys, remote icon cache
          session/      session clear on logout
          services/     biometrics, permissions, push, notification taps, downloads, PIN session
          payment/      deep-link callbacks, return gate, payment rails
          routing/      go_router config + redirects
          injector/     get_it registrations
          monitoring/   Sentry setup and error helpers
        features/
          auth/ dashboard/ offers/ analytics/ notifications/ ...
      packages/
        partner_sdk/    internal SDK as a path package (public / internal / ui)
        webview_linux_only/  facade package to avoid a plugin clash` },
    { label: 'Dart: 200-with-error body', lang: 'dart', code: src`
      @override
      void onResponse(Response r, ResponseInterceptorHandler h) {
        final body = r.data;
        final revoked = body is Map && body['status'] == false && body['code'] == 401;
        if (revoked) {
          // Dio never calls onError for HTTP 200; turn it into one so the refresh path runs
          return h.reject(DioException(requestOptions: r.requestOptions, response: r, type: DioExceptionType.badResponse));
        }
        h.next(r);
      }` }
  ],
  say: 'In that app every cross-cutting concern lives once in core: one interceptor for auth and refresh, user-scoped caches cleared on logout, a single push and notification-tap service, platform differences behind conditional imports, and features that only talk to repositories and Cubits.',
  trap: 'Copying this structure but letting features import each other directly. The point of core plus features is that features depend on core, not on each other.',
  tryit: 'List the cross-cutting concerns in your own app (auth, cache, push, errors, analytics). Does each live in exactly one place?',
  iq: 'Walk me through the architecture of a production app you built, and one hard bug you fixed in it.',
  quiz: [
    ['Why scope cache keys by user id?', ['Speed', 'So a different account never sees the previous user\'s cached data', 'Required by Hive', 'Smaller files'], 1, 'Shared devices are common for merchants.'],
    ['Why convert "200 with revoked body" into an error?', ['Logging', 'Dio does not call onError for 200, so the refresh/logout path would never run', 'Speed', 'Required by HTTP'], 1, 'Handle it once in the interceptor.'],
    ['Why a local facade package for the WebView plugin?', ['Branding', 'To register only the Linux implementation and avoid a clash with another WebView plugin on mobile', 'To publish it', 'Performance'], 1, 'Control registration per platform.']
  ],
  res: [['flutter_bloc', 'https://pub.dev/packages/flutter_bloc'], ['Flutter app architecture guide', 'https://docs.flutter.dev/app-architecture']]
}, {
  id: 'case-flutter-food-seller', module: 'cases', title: 'Case study: real-time orders in a Flutter food-ordering seller app',
  why: 'A restaurant-side app that must never miss an order. It shows socket lifecycle, auth errors on sockets, and resync after reconnect in practice.',
  minutes: 11, level: 'Advanced',
  eli5: 'The restaurant tablet keeps a phone line open to the kitchen system. When the line drops, it redials, says which branch it is, and asks "what did I miss?"',
  points: [
    '<b>One socket service</b> for the whole app (not per screen), built with <code>socket_io_client</code>, WebSocket transport first, reconnection enabled.',
    'Server events are namespaced: <code>order:new</code>, <code>order:status_changed</code>, <code>order:paid</code>, <code>order:state_sync</code>, <code>order:no_driver</code>, <code>notification:new</code>, ticket events. Each is mapped to a typed stream.',
    'A <b>reconnected</b> broadcast stream lets screens refetch over REST after a reconnect, because events sent while offline are lost.',
    'Screens register which orders they are tracking ("owners"), so the service can rejoin those rooms on reconnect and drop them when a screen closes.',
    'Socket auth errors ("unauthorized: invalid token") are handled separately from network errors: refresh the token, reconnect once, or log out.',
    'An outlet filter keeps a multi-branch account from showing another branch\'s orders.',
    'Also in the stack: flutter_secure_storage for tokens, Hive caches, video and image compression before upload, geolocator and maps for store location, local_auth for app lock.'
  ],
  code: [
    { label: 'Dart', lang: 'dart', code: src`
      // Screens listen for live events and also refetch after any reconnect
      class OrdersCubit extends Cubit<OrdersState> {
        OrdersCubit(this._repo, this._live) : super(const OrdersState.loading()) {
          _subs = [
            _live.orderChanged.listen((e) => _applyEvent(e)),
            _live.reconnected.listen((_) => load()),       // resync missed events
          ];
          load();
        }
        final OrderRepository _repo; final LiveOrdersService _live;
        late final List<StreamSubscription<dynamic>> _subs;

        Future<void> load() async => emit(OrdersState.loaded(await _repo.fetchActive()));
        void _applyEvent(OrderEvent e) { /* update one order if the transition is legal */ }

        @override
        Future<void> close() async { for (final s in _subs) { await s.cancel(); } return super.close(); }
      }` }
  ],
  say: 'The seller app keeps one socket for the session, maps namespaced events to typed streams, rejoins tracked rooms and refetches over REST after every reconnect, handles socket auth errors with a single refresh, and filters events by outlet.',
  trap: 'Applying socket events blindly: an old "preparing" event arriving after "delivered" would move the order backwards. Check legal transitions (see the State pattern lesson).',
  iq: 'How do you make sure a restaurant never misses an order when the tablet\'s Wi-Fi drops?',
  quiz: [
    ['What should happen after the socket reconnects?', ['Nothing', 'Rejoin rooms and refetch active orders over REST', 'Restart the app', 'Clear Hive'], 1, 'Events during the outage are gone.'],
    ['A socket error says "unauthorized". First action?', ['Retry forever', 'Refresh the token once and reconnect, else log out', 'Ignore', 'Switch to polling'], 1, 'Auth errors need different handling from network errors.'],
    ['Why one socket service instead of one per screen?', ['Fashion', 'Avoids duplicate connections and duplicate events; one place handles reconnects', 'Required by Socket.IO', 'Faster UI'], 1, 'Single owner, many listeners.']
  ],
  res: [['socket_io_client', 'https://pub.dev/packages/socket_io_client'], ['Socket.IO: connection state recovery', 'https://socket.io/docs/v4/connection-state-recovery']]
}, {
  id: 'case-capacitor-buyers', module: 'cases', title: 'Case study: Next.js + Capacitor buyer apps',
  why: 'Two customer apps (payments and food ordering) are web apps shipped to the stores with Capacitor. They show when that choice works and what to watch.',
  minutes: 12, level: 'Intermediate',
  eli5: 'The website is the main product. Capacitor puts it in an app-shaped frame and adds a few native buttons: camera, biometrics, push, NFC, share.',
  points: [
    '<b>Stack</b>: Next.js with React, TanStack Query for server state, Zustand for client state, react-hook-form + Zod for forms, Tailwind or component libraries, Sentry for errors, Firebase for push.',
    '<b>Build</b>: Next.js produces a static export into <code>out/</code>, which Capacitor copies into the native projects (<code>webDir: \'out\'</code>). No server components or API routes run on the phone.',
    '<b>Native plugins</b>: <code>@capacitor/camera</code>, <code>push-notifications</code>, <code>filesystem</code>, <code>share</code>, <code>status-bar</code>, <code>keyboard</code>, <code>app</code> (back button and deep links), <code>inappbrowser</code> for payment pages, community plugins for biometrics, NFC, speech recognition and geolocation.',
    '<b>Live reload</b> during development points the WebView at a dev server on the LAN or through <code>adb reverse</code>.',
    '<b>Security lesson</b>: <code>server.allowNavigation</code> lists hosts the WebView may navigate to. A wildcard <code>"*"</code> is convenient in development but in production it lets any page load inside your app\'s WebView with access to the native bridge. Ship an explicit list (your domains and the payment gateway\'s pages) and keep dev hosts out of release builds.',
    '<b>When it fits</b>: forms, lists, payments and content screens with a web-first team. <b>Watch</b>: heavy animations, large lists (virtualise them), keyboard and safe-area handling, and payment pages that must open in an in-app browser rather than navigating the main WebView.'
  ],
  code: [
    { label: 'capacitor.config.ts', lang: 'ts', code: src`
      import type { CapacitorConfig } from '@capacitor/cli';

      const isDev = process.env.NODE_ENV !== 'production';

      const config: CapacitorConfig = {
        appId: 'com.example.buyer',
        appName: 'Buyer',
        webDir: 'out',                              // next build with output: 'export'
        server: isDev
          ? { url: 'http://127.0.0.1:3000', cleartext: true, allowNavigation: ['*'] }
          : { allowNavigation: ['api.example.com', 'pay.gateway-example.com'] },   // explicit list in release
      };
      export default config;` },
    { label: 'TSX: native back button', lang: 'tsx', code: src`
      import { App } from '@capacitor/app';
      import { useRouter } from 'next/navigation';
      import { useEffect } from 'react';

      export function useAndroidBack() {
        const router = useRouter();
        useEffect(() => {
          const sub = App.addListener('backButton', ({ canGoBack }) => {
            if (canGoBack) router.back(); else App.exitApp();
          });
          return () => { sub.then((h) => h.remove()); };
        }, [router]);
      }` }
  ],
  say: 'The buyer apps are Next.js static exports in Capacitor with plugins for camera, push, biometrics and NFC. It is the fastest path for a web-first team, provided navigation is locked to an explicit host list in production and heavy UI is kept light.',
  trap: 'Leaving <code>allowNavigation: ["*"]</code> and dev server URLs in the production Capacitor config.',
  iq: 'What are the risks of a WebView-based app, and how do you mitigate them?',
  quiz: [
    ['What does Capacitor ship from a Next.js project?', ['The Node server', 'The static export (out/)', 'Only API routes', 'Server components running on device'], 1, 'Everything must work as static files.'],
    ['Risk of allowNavigation: ["*"] in production?', ['Slower builds', 'Any site can load in your WebView with access to the native bridge', 'None', 'Breaks push'], 1, 'Restrict to known hosts.'],
    ['Where should a payment gateway page open?', ['Replace the main WebView', 'An in-app browser or the gateway\'s SDK', 'An iframe always', 'A new app'], 1, 'Keeps your app state and isolates third-party pages.']
  ],
  res: [['Capacitor config', 'https://capacitorjs.com/docs/config'], ['Next.js static exports', 'https://nextjs.org/docs/app/guides/static-exports'], ['TanStack Query', 'https://tanstack.com/query/latest']]
}, {
  id: 'case-flutter-consumer', module: 'cases', title: 'Case study: a Flutter consumer app with sign-in, payments and analytics',
  why: 'A customer-facing Flutter app for a Gulf market shows the common consumer stack: social sign-in, a local payment gateway SDK, analytics and crash reporting, and separate entry points per environment.',
  minutes: 9, level: 'Intermediate',
  eli5: 'This is the shop window app: sign in quickly, browse, pay, get notified. The goal is a fast first screen and no crashes.',
  points: [
    '<b>Entry points per environment</b>: <code>main_dev.dart</code>, <code>main_stag.dart</code>, <code>main_prod.dart</code>, each building the app with its own config. Combined with flavors this keeps environments apart (lesson: flavors).',
    '<b>Sign-in</b>: Google Sign-In and Sign in with Apple. Apple requires offering Sign in with Apple (or an equivalent privacy-focused option) when an app offers other third-party social logins, under its review guidelines.',
    '<b>Payments</b>: a regional gateway\'s Flutter SDK for cards and Apple Pay, following the server-confirms flow from the payment lesson.',
    '<b>Quality</b>: Firebase Crashlytics and Analytics; connectivity_plus as a hint for offline banners (not as proof of internet).',
    '<b>UI</b>: flutter_screenutil for phone-sized designs, shimmer placeholders, cached_network_image with flutter_cache_manager, photo_view for zoom.',
    '<b>Improvement ideas</b>: add breakpoints for tablets on top of screenutil, move token storage to secure storage if any is in preferences, and add a typed failure model in the repository layer.'
  ],
  code: [
    { label: 'Dart', lang: 'dart', code: src`
      // main_stag.dart
      Future<void> main() async {
        await bootstrap(AppConfig(
          flavor: Flavor.stag,
          apiBaseUrl: const String.fromEnvironment('API_BASE_URL'),
          enableAnalytics: false,
        ));
      }

      // bootstrap.dart
      Future<void> bootstrap(AppConfig config) async {
        WidgetsFlutterBinding.ensureInitialized();
        await Firebase.initializeApp();
        FlutterError.onError = FirebaseCrashlytics.instance.recordFlutterFatalError;
        await configureDependencies(config);
        runApp(App(config: config));
      }` }
  ],
  say: 'The consumer app separates environments with entry points and flavors, offers Google and Apple sign-in, pays through a regional gateway SDK with server confirmation, and reports crashes and analytics through Firebase.',
  trap: 'Treating <code>connectivity_plus</code> saying "wifi" as "online". Captive portals and dead routers are common; trust real request results.',
  iq: 'What would you improve first in an app built this way, and why?',
  quiz: [
    ['What does connectivity_plus tell you?', ['That the internet works', 'The type of network interface (Wi-Fi, mobile, none)', 'Server health', 'Latency'], 1, 'Use it as a hint only.'],
    ['Why separate main_*.dart files?', ['Smaller app', 'Each environment boots with its own config and cannot be mixed up', 'Required by Flutter', 'Hot reload'], 1, 'Pairs with flavors.'],
    ['If an iOS app offers Google sign-in, Apple\'s guidelines generally require…', ['Nothing', 'Also offering Sign in with Apple or an equivalent privacy-focused login', 'Removing Google sign-in', 'A web login only'], 1, 'See App Review Guideline 4.8.']
  ],
  res: [['Sign in with Apple', 'https://developer.apple.com/sign-in-with-apple/'], ['App Review Guidelines', 'https://developer.apple.com/app-store/review/guidelines/'], ['connectivity_plus', 'https://pub.dev/packages/connectivity_plus']]
}, {
  id: 'case-native-kotlin', module: 'cases', title: 'Case study: a native Kotlin events app and how to modernise it',
  why: 'Many teams maintain older native Android apps. This one (an events and venue app plus an admin app) mixes generations of Android libraries, which makes it a good guide to modernising safely.',
  minutes: 12, level: 'Intermediate',
  eli5: 'An older house with good bones: some rooms have new wiring (coroutines, Room, WorkManager), some still have old wiring (RxJava, kapt, Dexter). You rewire one room at a time, not the whole house at once.',
  points: [
    '<b>Stack found</b>: Kotlin, XML Views with Fragments and Navigation component, Retrofit + Gson with both RxJava 2 adapters and coroutines, Room, DataStore, WorkManager, Glide, Socket.IO, SwipeRefreshLayout and Shimmer, sdp/ssp dimension libraries, Dexter for permissions, an indoor-navigation SDK and Firebase Dynamic Links.',
    '<b>kapt → KSP</b>: Room and Glide support KSP, which is much faster than kapt. Migrate processor by processor.',
    '<b>RxJava → coroutines and Flow</b>: new code uses suspend functions and Flow; wrap old Rx streams with <code>kotlinx-coroutines-rx2</code> (<code>asFlow()</code>, <code>await()</code>) at the boundary until they can be rewritten.',
    '<b>Dexter → Activity Result API</b>: Dexter has not been actively maintained for years; <code>registerForActivityResult(RequestPermission())</code> is the platform way.',
    '<b>Firebase Dynamic Links</b> has been deprecated and shut down by Google; deep links should move to Android App Links and iOS Universal Links (or another link provider).',
    '<b>sdp/ssp</b> scale dimensions by screen width; fine for phones, but tablets and foldables need real layouts (ConstraintLayout, window size classes, or Compose).',
    '<b>Compose</b> can be adopted screen by screen with <code>ComposeView</code> inside existing Fragments.'
  ],
  code: [
    { label: 'Kotlin', lang: 'kotlin', code: src`
      // Bridge old RxJava APIs into coroutines at the boundary
      suspend fun EventsApi.eventsSuspend(): List<Event> = eventsRx().await()          // Single -> suspend
      fun EventsDao.observeFlow(): Flow<List<Event>> = observeRx().asFlow()            // Flowable -> Flow

      // Dexter replacement
      private val askCamera = registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
          if (granted) openScanner() else showRationale()
      }

      // Compose inside an existing Fragment
      override fun onCreateView(inflater: LayoutInflater, c: ViewGroup?, s: Bundle?) =
          ComposeView(requireContext()).apply {
              setViewCompositionStrategy(ViewCompositionStrategy.DisposeOnViewTreeLifecycleDestroyed)
              setContent { EventDetailScreen(viewModel) }
          }` },
    { label: 'Gradle (Kotlin DSL)', lang: 'kotlin', code: src`
      plugins { id("com.google.devtools.ksp") }
      dependencies {
          implementation(libs.room.runtime)
          ksp(libs.room.compiler)          // was: kapt(...)
      }` }
  ],
  say: 'I modernise an older native app incrementally: KSP instead of kapt, coroutines and Flow at the edges with Rx adapters until the old code is rewritten, platform permission APIs instead of unmaintained libraries, App Links instead of the retired Dynamic Links, and Compose screen by screen inside existing Fragments.',
  trap: 'A big-bang rewrite to Compose and coroutines that freezes feature work for months. Migrate at boundaries and keep shipping.',
  iq: 'You inherit an Android app using RxJava, kapt and XML. What is your modernisation plan?',
  quiz: [
    ['Main benefit of KSP over kapt?', ['New syntax', 'Much faster annotation processing', 'Smaller APK', 'Required for Java'], 1, 'KSP avoids generating Java stubs.'],
    ['How do you call an RxJava Single from a coroutine?', ['runBlocking', 'await() from kotlinx-coroutines-rx2', 'Thread.sleep', 'It is impossible'], 1, 'Adapter libraries bridge both worlds.'],
    ['What replaces Firebase Dynamic Links for deep links?', ['Nothing', 'Android App Links and iOS Universal Links (or another link provider)', 'SMS', 'Push only'], 1, 'Dynamic Links was deprecated and shut down.']
  ],
  res: [['Migrate from kapt to KSP', 'https://developer.android.com/build/migrate-to-ksp'], ['Android App Links', 'https://developer.android.com/training/app-links'], ['Compose interoperability', 'https://developer.android.com/develop/ui/compose/migrate/interoperability-apis']]
});

/* ========== B1. Kotlin fundamentals ========== */
L.push({
  id: 'kotlin-variables-types', module: 'kotlin-basics', title: 'Kotlin variables and types: val, var, and which type to use when',
  why: 'Every line of Kotlin starts here. Choosing val over var, Long over Int for ids, and never Double for money prevents a surprising number of production bugs.',
  minutes: 16, level: 'Beginner',
  eli5: 'A <b>val</b> is a label written in pen: once you stick it on a box you cannot move it to another box. A <b>var</b> is written in pencil: you can rub it out and point it at something else. The <b>type</b> says what shape of thing fits in the box: a whole number, a decimal, some text, yes/no.',
  points: [
    '<code>val</code> = read-only reference (assigned once). <code>var</code> = mutable reference. <b>Default to val</b>; use var only when the value really changes (a counter, a loop accumulator, UI state inside a class).',
    'Kotlin infers types: <code>val name = "Asha"</code> is a <code>String</code>. Write the type when it helps readers or when the inferred type is wrong (<code>val total: Long = 0</code>).',
    'Whole numbers: <code>Byte</code> (8-bit), <code>Short</code> (16), <code>Int</code> (32-bit, about ±2.1 billion), <code>Long</code> (64-bit). Decimals: <code>Float</code> (32-bit, ~7 digits), <code>Double</code> (64-bit, ~15 to 16 digits). Also <code>Boolean</code>, <code>Char</code>, <code>String</code>.',
    'There is <b>no automatic widening</b>: an <code>Int</code> is not silently turned into a <code>Long</code>. Convert explicitly with <code>toLong()</code>, <code>toInt()</code>, <code>toDouble()</code>.',
    '<code>const val</code> is a compile-time constant (top level, in an <code>object</code> or <code>companion object</code>, only primitives and String). Good for keys and fixed limits.',
    '<code>lateinit var</code> promises a non-null value will be set before use (views, injected fields). <code>val x by lazy { }</code> computes the value on first access and caches it.',
    'Strings: templates <code>"Hi $name, total ${price * qty}"</code>, raw strings <code>"""..."""</code> for multi-line text and regex. <code>==</code> compares content; <code>===</code> compares identity.'
  ],
  deep: [
    ['Which number type should I use?', `<div class="tw"><table><tr><th>Data</th><th>Type</th><th>Why</th></tr>
      <tr><td>Counts, list indexes, small quantities</td><td><code>Int</code></td><td>Default whole number; fast and enough for almost everything on screen.</td></tr>
      <tr><td>Database ids, timestamps (ms since 1970), file sizes in bytes</td><td><code>Long</code></td><td>Milliseconds since 1970 already exceed Int's maximum. Ids can grow past 2.1 billion.</td></tr>
      <tr><td>Money</td><td><code>Long</code> in minor units (paise, cents, fils) or <code>BigDecimal</code></td><td>Double cannot store 0.1 exactly; adding prices drifts by fractions of a cent.</td></tr>
      <tr><td>Measurements: distance, ratios, percentages for display, coordinates</td><td><code>Double</code></td><td>Precision of 15+ digits; small rounding error is acceptable.</td></tr>
      <tr><td>Graphics and sensors (floats from the API)</td><td><code>Float</code></td><td>Android graphics and sensor APIs use Float; it saves memory in big arrays.</td></tr>
      <tr><td>Yes/no flags</td><td><code>Boolean</code></td><td>Never use 0/1 integers or "true" strings for flags.</td></tr>
      <tr><td>Fixed set of options (status, role)</td><td><code>enum class</code> or <code>sealed</code> type</td><td>The compiler checks every case; strings allow typos.</td></tr></table></div>`],
    ['val vs var vs const val vs lateinit vs lazy', `<div class="tw"><table><tr><th>Keyword</th><th>Changes?</th><th>When it is set</th><th>Use for</th></tr>
      <tr><td><code>val</code></td><td>No (reference)</td><td>At declaration or in init</td><td>The default for everything</td></tr>
      <tr><td><code>var</code></td><td>Yes</td><td>Any time</td><td>Counters, accumulators, mutable state inside a class</td></tr>
      <tr><td><code>const val</code></td><td>No</td><td>Compile time</td><td>Keys, limits, fixed strings</td></tr>
      <tr><td><code>lateinit var</code></td><td>Yes</td><td>Later, before first read</td><td>Views, test setup, framework-injected fields</td></tr>
      <tr><td><code>by lazy</code></td><td>No</td><td>First access</td><td>Expensive objects you may not need (a database, a formatter)</td></tr></table></div>
      <p>Note that <code>val</code> makes the <i>reference</i> read-only, not the object: <code>val list = mutableListOf(1)</code> can still be changed with <code>list.add(2)</code>. To make data truly unchangeable, use read-only types (<code>List</code>) and data classes with <code>val</code> properties.</p>`],
    ['Overflow and precision traps', `<ul><li><code>Int.MAX_VALUE + 1</code> wraps to a negative number silently. Use <code>Long</code> or <code>Math.addExact</code> when values can be large.</li>
      <li><code>0.1 + 0.2 == 0.3</code> is <code>false</code> with Double. Compare decimals with a tolerance, or use integer minor units.</li>
      <li>Integer division drops the fraction: <code>7 / 2</code> is <code>3</code>. Write <code>7 / 2.0</code> or <code>7.toDouble() / 2</code> for 3.5.</li>
      <li>Literals: <code>10L</code> is Long, <code>1.5f</code> is Float, <code>1_000_000</code> is readable, <code>0xFF</code> is hex.</li></ul>`]
  ],
  code: [
    { label: 'Basics', lang: 'kotlin', code: src`
      const val MAX_RETRIES = 3                  // compile-time constant

      fun main() {
          val appName = "Shop"                  // String, inferred, read-only
          var cartCount = 0                     // Int, changes
          cartCount += 2

          val userId: Long = 9_876_543_210L      // bigger than Int can hold
          val createdAt = System.currentTimeMillis()   // Long
          val priceMinor: Long = 129_99          // 129.99 stored as 12999 cents
          val distanceKm = 3.7                  // Double
          val isPremium = false                 // Boolean
          val grade: Char = 'A'

          val qty = 3
          val totalMinor = priceMinor * qty      // Long * Int -> Long
          println("$appName: $cartCount items, total \${totalMinor / 100}.\${totalMinor % 100}")

          val asLong: Long = qty.toLong()        // explicit conversion
          println(7 / 2)        // 3
          println(7 / 2.0)      // 3.5
      }` },
    { label: 'lateinit and lazy', lang: 'kotlin', code: src`
      class ProfileActivity : AppCompatActivity() {
          private lateinit var binding: ActivityProfileBinding        // set in onCreate

          private val dateFormat by lazy {                            // created on first use only
              java.text.SimpleDateFormat("dd MMM yyyy", java.util.Locale.getDefault())
          }

          override fun onCreate(savedInstanceState: Bundle?) {
              super.onCreate(savedInstanceState)
              binding = ActivityProfileBinding.inflate(layoutInflater)
              setContentView(binding.root)
              binding.joined.text = dateFormat.format(java.util.Date())
          }
      }` },
    { label: 'Strings', lang: 'kotlin', code: src`
      val name = "Asha"
      val greeting = "Hello, $name! You have \${name.length} letters."
      val json = """
          {
            "name": "$name",
            "active": true
          }
      """.trimIndent()

      val a = String(charArrayOf('h', 'i'))
      val b = "hi"
      println(a == b)    // true: same content
      println(a === b)   // false: different objects
      println(name.uppercase())
      println("  padded ".trim().padStart(10, '*'))` }
  ],
  say: 'I default to val and use var only for values that really change. I pick Int for counts, Long for ids and timestamps, integer minor units or BigDecimal for money, and Double for measurements, and I convert between number types explicitly because Kotlin never widens them for me.',
  trap: 'Storing prices as <code>Double</code> and adding them up. <code>19.99 * 3</code> gives <code>59.970000000000006</code>, and totals drift by fractions of a cent.',
  tryit: 'Print <code>Int.MAX_VALUE + 1</code>, <code>0.1 + 0.2</code> and <code>7 / 2</code>. Then rewrite a shopping-cart total using <code>Long</code> cents and format it as "59.97".',
  iq: 'What is the difference between val, var and const val? Which type would you use for a price, an id and a timestamp?',
  quiz: [
    ['val items = mutableListOf(1). Can you call items.add(2)?', ['No, val makes it immutable', 'Yes: val fixes the reference, not the object', 'Only with lateinit', 'Compile error'], 1, 'val means the variable cannot point to another list; the list itself is mutable.'],
    ['Best type for milliseconds since 1970?', ['Int', 'Long', 'Float', 'String'], 1, 'Current time in ms is far above Int\'s maximum of about 2.1 billion.'],
    ['What does 7 / 2 evaluate to in Kotlin?', ['3.5', '3', '4', 'Error'], 1, 'Integer division drops the fraction.'],
    ['Which can be used with const?', ['A List', 'A String or primitive known at compile time', 'Any object', 'A function call result'], 1, 'const val only allows compile-time primitives and Strings.'],
    ['val n: Long = someInt compiles?', ['Yes', 'No: convert with someInt.toLong()', 'Only on Android', 'Only in a loop'], 1, 'Kotlin has no implicit numeric widening.']
  ],
  res: [['Kotlin: basic types', 'https://kotlinlang.org/docs/basic-types.html'], ['Kotlin: numbers', 'https://kotlinlang.org/docs/numbers.html'], ['Kotlin: properties (lateinit, const)', 'https://kotlinlang.org/docs/properties.html']]
}, {
  id: 'kotlin-null-safety', module: 'kotlin-basics', title: 'Kotlin null safety: ?, ?., ?:, !! and let',
  why: 'NullPointerException was the most common Android crash before Kotlin. Kotlin\'s type system removes most of them, but only if you use its tools instead of the !! operator.',
  minutes: 12, level: 'Beginner',
  eli5: 'Some boxes might be empty. Kotlin makes you put a question mark on any box that could be empty, and then refuses to let you reach inside without checking first.',
  points: [
    '<code>String</code> can never be null. <code>String?</code> can be null. The compiler stops you calling <code>name.length</code> on a <code>String?</code> without a check.',
    '<b>Safe call</b> <code>user?.email</code> returns null instead of crashing if <code>user</code> is null. Chains work: <code>order?.customer?.address?.city</code>.',
    '<b>Elvis</b> <code>?:</code> gives a fallback: <code>val city = user?.city ?: "Unknown"</code>. It can also <code>return</code> or <code>throw</code>: <code>val id = arg ?: return</code>.',
    '<b>Not-null assertion</b> <code>!!</code> says "trust me" and throws NPE if wrong. Treat every <code>!!</code> as a crash waiting to happen.',
    '<b>Smart casts</b>: after <code>if (name != null)</code>, Kotlin treats <code>name</code> as non-null inside the block (for local vals and stable properties).',
    '<code>let</code> runs a block only when the value is not null: <code>email?.let { send(it) }</code>. <code>requireNotNull(x) { "msg" }</code> and <code>checkNotNull</code> fail fast with a clear message.',
    'Java APIs return <b>platform types</b> (<code>String!</code>): Kotlin does not know if they can be null. Declare them as nullable when in doubt.'
  ],
  deep: [
    ['Which tool when?', `<div class="tw"><table><tr><th>Situation</th><th>Use</th></tr>
      <tr><td>Read a property that may be missing</td><td><code>a?.b</code></td></tr>
      <tr><td>Need a default value</td><td><code>a ?: default</code></td></tr>
      <tr><td>Stop the function early if missing</td><td><code>val x = a ?: return</code></td></tr>
      <tr><td>Do something only if present</td><td><code>a?.let { ... }</code> or <code>if (a != null)</code></td></tr>
      <tr><td>A missing value is a programming error</td><td><code>requireNotNull(a) { "why" }</code></td></tr>
      <tr><td>Filter nulls out of a list</td><td><code>list.filterNotNull()</code>, <code>mapNotNull { }</code></td></tr>
      <tr><td>Safe cast</td><td><code>x as? String</code> (null instead of ClassCastException)</td></tr></table></div>`],
    ['Designing models with nulls', `<p>Use nullable fields only when "missing" is a real state (an optional middle name, a not-yet-loaded avatar). For API responses, map nullable DTO fields into non-null domain models with defaults at the edge, so the rest of the app does not need <code>?.</code> everywhere.</p>
      <p>Prefer empty collections over null collections: <code>val tags: List&lt;String&gt; = emptyList()</code>, not <code>List&lt;String&gt;?</code>.</p>`]
  ],
  code: [
    { label: 'Kotlin', lang: 'kotlin', code: src`
      data class Address(val city: String?)
      data class User(val name: String, val email: String?, val address: Address?)

      fun describe(user: User?): String {
          val u = user ?: return "Guest"                       // early return
          val city = u.address?.city ?: "Unknown city"          // safe calls + default
          u.email?.let { sendWelcome(it) }                      // only if present
          return "\${u.name} from $city"
      }

      fun parseAge(input: String): Int? = input.toIntOrNull()   // null instead of exception

      fun main() {
          val ages = listOf("21", "x", "40").mapNotNull { parseAge(it) }   // [21, 40]
          val any: Any = "hello"
          val s: String? = any as? String                       // safe cast
          println(s?.length ?: 0)
      }

      fun sendWelcome(email: String) = println("mail to $email")` },
    { label: 'Avoid !!', lang: 'kotlin', code: src`
      // Bad: crashes when the extra is missing
      val orderId = intent.getStringExtra("orderId")!!

      // Good: decide what missing means
      val orderId2 = intent.getStringExtra("orderId") ?: run {
          finish()                       // close the screen gracefully
          return
      }` }
  ],
  say: 'Kotlin separates nullable and non-null types, so I use safe calls and the Elvis operator for optional data, let for "only if present", requireNotNull when a missing value is a bug, and I avoid !! because it just reintroduces the NullPointerException.',
  trap: 'Sprinkling <code>!!</code> to silence the compiler. The crash simply moves from compile time to your users\' phones.',
  tryit: 'Search your project for <code>!!</code>. For each one, decide: default value (<code>?:</code>), early return, or a <code>requireNotNull</code> with a message.',
  iq: 'How does Kotlin prevent NullPointerExceptions? When would you still get one?',
  quiz: [
    ['What does user?.name return when user is null?', ['Throws NPE', 'null', 'Empty string', '"null"'], 1, 'The safe call stops and gives back null instead of crashing.'],
    ['val n = s?.length ?: 0 — if s is null, n is…', ['null', '0', 'Crash', '-1'], 1, 'Elvis provides the fallback.'],
    ['Which operator can still throw NullPointerException?', ['?.', '?:', '!!', 'as?'], 2, '!! asserts non-null and throws if wrong.'],
    ['Best way to drop nulls while mapping a list?', ['map then filter', 'mapNotNull', 'forEach', '!! on each'], 1, 'mapNotNull maps and skips null results in one pass.']
  ],
  res: [['Kotlin: null safety', 'https://kotlinlang.org/docs/null-safety.html']]
}, {
  id: 'kotlin-control-flow', module: 'kotlin-basics', title: 'Kotlin conditions and loops: if, when, for, while, and which loop to use',
  why: 'Loops and conditions are where readability lives. Kotlin\'s if and when are expressions, its ranges replace index arithmetic, and collection functions often replace loops entirely.',
  minutes: 15, level: 'Beginner',
  eli5: '<b>if</b> is a fork in the road. <b>when</b> is a signpost with many arrows. A <b>for</b> loop walks along a row of houses. A <b>while</b> loop keeps knocking until someone answers.',
  points: [
    '<code>if</code> is an expression: <code>val label = if (count == 0) "Empty" else "$count items"</code>. No ternary operator needed.',
    '<code>when</code> replaces switch: match values, ranges (<code>in 1..9</code>), types (<code>is String</code>) or arbitrary conditions. Used as an expression on an enum or sealed type, it must be <b>exhaustive</b>.',
    'Ranges: <code>1..5</code> (1 to 5 inclusive), <code>0 until n</code> or <code>0..&lt;n</code> (excludes n), <code>10 downTo 1</code>, <code>step 2</code>.',
    '<code>for (item in list)</code>, <code>for ((i, item) in list.withIndex())</code>, <code>for (i in list.indices)</code>, <code>for ((k, v) in map)</code>.',
    '<code>while (cond) { }</code> checks first; <code>do { } while (cond)</code> runs at least once. <code>repeat(3) { }</code> for "do this n times".',
    '<code>break</code> and <code>continue</code> work in for/while. To break an outer loop, label it: <code>outer@ for (...) { ... break@outer }</code>.',
    'Inside <code>forEach { }</code>, <code>return@forEach</code> skips to the next item (like continue). You cannot break out of forEach; use a for loop, <code>first { }</code>, <code>any { }</code> or <code>takeWhile</code> instead.'
  ],
  deep: [
    ['Which loop should I use?', `<div class="tw"><table><tr><th>Goal</th><th>Best choice</th></tr>
      <tr><td>Visit every item</td><td><code>for (x in items)</code> or <code>items.forEach { }</code></td></tr>
      <tr><td>Need the index too</td><td><code>for ((i, x) in items.withIndex())</code> or <code>forEachIndexed</code></td></tr>
      <tr><td>Count from a to b</td><td><code>for (i in a..b)</code>, <code>until</code>, <code>downTo</code>, <code>step</code></td></tr>
      <tr><td>Repeat n times</td><td><code>repeat(n) { }</code></td></tr>
      <tr><td>Unknown number of iterations (poll, retry, read until end)</td><td><code>while</code> / <code>do-while</code></td></tr>
      <tr><td>Stop early when found</td><td><code>for</code> + <code>break</code>, or <code>firstOrNull { }</code></td></tr>
      <tr><td>Transform a list</td><td><code>map</code>, <code>filter</code>, <code>sumOf</code>, <code>groupBy</code> (no manual loop)</td></tr></table></div>`],
    ['if, when, or a map?', `<p>Use <code>if/else</code> for one or two branches. Use <code>when</code> for three or more branches, for enums and sealed types (you get exhaustiveness checks), and for type checks. When the branches only map a key to a value (country code to currency), a <code>mapOf()</code> lookup is often clearer than a long when.</p>`],
    ['Loops on Android: watch the main thread', `<p>A loop over 50 items is nothing. A loop that parses 50,000 rows, decodes images or reads files belongs off the main thread (<code>withContext(Dispatchers.Default)</code> or <code>Dispatchers.IO</code>), or the UI freezes and Android may show an ANR.</p>`]
  ],
  code: [
    { label: 'if and when', lang: 'kotlin', code: src`
      enum class Status { PENDING, PAID, SHIPPED, CANCELLED }

      fun badge(status: Status): String = when (status) {        // exhaustive: no else needed
          Status.PENDING -> "Awaiting payment"
          Status.PAID -> "Paid"
          Status.SHIPPED -> "On the way"
          Status.CANCELLED -> "Cancelled"
      }

      fun shippingFee(totalMinor: Long): Long = when {
          totalMinor >= 50_000 -> 0
          totalMinor >= 20_000 -> 1_500
          else -> 3_000
      }

      fun describe(x: Any): String = when (x) {
          is Int -> if (x in 1..9) "small number" else "number"
          is String -> "text of \${x.length} chars"
          null -> "nothing"
          else -> "something else"
      }` },
    { label: 'Loops', lang: 'kotlin', code: src`
      val names = listOf("Asha", "Ben", "Chen")

      for (name in names) println(name)
      for ((i, name) in names.withIndex()) println("$i: $name")
      for (i in 0 until names.size step 2) println(names[i])     // 0, 2
      for (i in 10 downTo 1) print("$i ")
      repeat(3) { attempt -> println("try $attempt") }

      var tries = 0
      while (tries < 3 && !connect()) tries++

      // break out of nested loops with a label
      outer@ for (row in 0 until 5) {
          for (col in 0 until 5) {
              if (grid[row][col] == target) { println("found at $row,$col"); break@outer }
          }
      }

      // continue inside forEach
      names.forEach { if (it.startsWith("B")) return@forEach; println(it) }` },
    { label: 'Instead of loops', lang: 'kotlin', code: src`
      data class Item(val name: String, val priceMinor: Long, val qty: Int, val category: String)

      val total = cart.sumOf { it.priceMinor * it.qty }
      val expensive = cart.filter { it.priceMinor > 10_000 }.map { it.name }
      val byCategory: Map<String, List<Item>> = cart.groupBy { it.category }
      val firstOutOfStock = cart.firstOrNull { it.qty == 0 }
      val anyFree = cart.any { it.priceMinor == 0L }` }
  ],
  say: 'I use if and when as expressions, when for enums and sealed types so the compiler checks every case, ranges instead of index arithmetic, for loops when I need to break early, and collection functions like map, filter and sumOf when I am transforming data.',
  trap: 'Trying to <code>break</code> out of <code>forEach</code>, or writing <code>return</code> inside it, which returns from the whole enclosing function, not just the lambda.',
  tryit: 'Write FizzBuzz with <code>when</code> as an expression, then compute the total of a cart with <code>sumOf</code> instead of a loop.',
  iq: 'What is the difference between 1..10, 1 until 10 and 10 downTo 1? How do you exit a nested loop?',
  quiz: [
    ['How many times does for (i in 0 until 5) run?', ['4', '5', '6', 'Forever'], 1, 'until excludes the end: 0,1,2,3,4.'],
    ['Inside list.forEach { }, return@forEach does…', ['Exits the function', 'Skips to the next item', 'Breaks the loop', 'Throws'], 1, 'It returns from the lambda only, like continue.'],
    ['when on a sealed type used as an expression must be…', ['Sorted', 'Exhaustive', 'Inside a loop', 'Nullable'], 1, 'The compiler checks every subtype is handled.'],
    ['Best way to find the first item matching a condition?', ['for with flag variable', 'firstOrNull { }', 'forEach with break', 'map'], 1, 'Stops at the first match and returns null if none.'],
    ['do { } while (x) runs the body at least…', ['0 times', '1 time', '2 times', 'Depends'], 1, 'The condition is checked after the first run.']
  ],
  res: [['Kotlin: control flow', 'https://kotlinlang.org/docs/control-flow.html'], ['Kotlin: ranges and progressions', 'https://kotlinlang.org/docs/ranges.html'], ['Kotlin: returns and jumps', 'https://kotlinlang.org/docs/returns.html']]
}, {
  id: 'kotlin-collections', module: 'kotlin-basics', title: 'Kotlin collections: List, Set, Map, arrays and sequences',
  why: 'Almost every screen shows a list. Picking the right collection and operator makes code shorter, faster and safer.',
  minutes: 15, level: 'Beginner',
  eli5: 'A <b>List</b> is a numbered queue: order matters, duplicates allowed. A <b>Set</b> is a guest list: each name once. A <b>Map</b> is a phone book: look up a value by its key.',
  points: [
    'Read-only by default: <code>listOf</code>, <code>setOf</code>, <code>mapOf</code>. Mutable when you need to change them: <code>mutableListOf</code>, <code>mutableSetOf</code>, <code>mutableMapOf</code>.',
    '"Read-only" means the <i>interface</i> has no add/remove. Expose <code>List</code> from classes and keep <code>MutableList</code> private.',
    '<code>setOf</code> and <code>mapOf</code> keep insertion order (LinkedHashSet / LinkedHashMap). Use <code>sortedSetOf</code>/<code>sortedMapOf</code> or <code>sortedBy</code> when you need sorting.',
    '<code>Array&lt;T&gt;</code> has a fixed size; <code>IntArray</code>, <code>LongArray</code> etc. avoid boxing. In app code, lists are the normal choice; arrays for performance-sensitive or Java APIs.',
    'Operators: <code>map</code>, <code>filter</code>, <code>sortedBy</code>, <code>groupBy</code>, <code>associateBy</code>, <code>partition</code>, <code>chunked</code>, <code>distinctBy</code>, <code>sumOf</code>, <code>fold</code>, <code>zip</code>, <code>flatMap</code>.',
    'Each list operator creates a new list. For long chains on large data, <code>asSequence()</code> processes lazily, element by element, and stops early with <code>first()</code> or <code>take()</code>.',
    'Lookups: <code>list.contains(x)</code> is O(n); <code>set.contains(x)</code> and <code>map[key]</code> are O(1) on average. Convert to a Set or Map when you check membership many times.'
  ],
  deep: [
    ['Which collection should I use?', `<div class="tw"><table><tr><th>Need</th><th>Use</th></tr>
      <tr><td>Ordered items, duplicates allowed (orders, messages)</td><td><code>List</code></td></tr>
      <tr><td>Unique items, fast "is it there?" (selected ids, tags)</td><td><code>Set</code></td></tr>
      <tr><td>Look up by key (id → product, code → country)</td><td><code>Map</code></td></tr>
      <tr><td>Fixed-size numeric buffer, Java interop</td><td><code>IntArray</code>, <code>ByteArray</code>, <code>Array</code></td></tr>
      <tr><td>Long chain over big data, or stop early</td><td><code>asSequence()</code></td></tr>
      <tr><td>Queue or stack</td><td><code>ArrayDeque</code></td></tr></table></div>`],
    ['Real app examples', `<ul><li>Selected items in a multi-select list: <code>MutableSet&lt;String&gt;</code> of ids (toggling is O(1), no duplicates).</li>
      <li>Merging API results into cache: <code>associateBy { it.id }</code> to a Map, then update by id.</li>
      <li>Section headers in a list: <code>groupBy { it.date }</code>.</li>
      <li>Splitting uploads into batches of 50: <code>chunked(50)</code>.</li>
      <li>Valid vs invalid form fields: <code>partition { it.isValid }</code>.</li></ul>`]
  ],
  code: [
    { label: 'Kotlin', lang: 'kotlin', code: src`
      data class Product(val id: String, val name: String, val priceMinor: Long, val category: String)

      class Cart {
          private val _items = mutableListOf<Product>()     // mutable inside
          val items: List<Product> get() = _items           // read-only outside
          fun add(p: Product) { _items += p }
      }

      fun demo(products: List<Product>) {
          val byId: Map<String, Product> = products.associateBy { it.id }
          val phone = byId["p-42"]                                  // O(1) lookup, nullable
          val categories: Set<String> = products.map { it.category }.toSet()
          val (cheap, pricey) = products.partition { it.priceMinor < 1_000 }
          val sections = products.sortedBy { it.name }.groupBy { it.name.first().uppercaseChar() }
          val batches: List<List<Product>> = products.chunked(50)

          val selected = mutableSetOf<String>()
          fun toggle(id: String) { if (!selected.add(id)) selected.remove(id) }

          // Lazy: stops after finding 3 matches instead of mapping everything
          val firstThree = products.asSequence()
              .filter { it.category == "phones" }
              .map { it.name.uppercase() }
              .take(3)
              .toList()
      }` }
  ],
  say: 'I choose List for ordered data, Set for uniqueness and fast membership, Map for lookups by key, expose read-only types while keeping mutable ones private, and use collection operators, switching to sequences for long chains over large data.',
  trap: 'Calling <code>list.contains(id)</code> inside a loop over another list: an accidental O(n²) that makes a 5,000-item screen freeze. Convert one side to a Set first.',
  tryit: 'Given a list of orders, produce a Map from date to total amount using <code>groupBy</code> and <code>mapValues { sumOf { ... } }</code>.',
  iq: 'What is the difference between List and MutableList? When would you use a Sequence?',
  quiz: [
    ['Which gives O(1) average membership checks?', ['List', 'Set', 'Array', 'Sequence'], 1, 'Hash-based sets look up in constant time on average.'],
    ['mapOf keeps keys in…', ['Random order', 'Insertion order', 'Sorted order', 'Reverse order'], 1, 'It is backed by LinkedHashMap.'],
    ['Why expose List instead of MutableList from a class?', ['Speed', 'Callers cannot modify your internal data', 'Smaller memory', 'Required'], 1, 'Encapsulation of state.'],
    ['products.chunked(50) returns…', ['One list', 'A list of lists of up to 50 items', 'A map', 'A sequence'], 1, 'Useful for batching uploads.'],
    ['What does asSequence() change?', ['Sorting', 'Operations run lazily per element', 'Makes it thread-safe', 'Nothing'], 1, 'No intermediate lists; can stop early.']
  ],
  res: [['Kotlin: collections overview', 'https://kotlinlang.org/docs/collections-overview.html'], ['Kotlin: sequences', 'https://kotlinlang.org/docs/sequences.html']]
}, {
  id: 'kotlin-functions', module: 'kotlin-basics', title: 'Kotlin functions, lambdas, extensions and scope functions',
  why: 'Kotlin code is full of lambdas and scope functions (let, apply, also, run, with). Knowing which one to use makes code readable instead of clever.',
  minutes: 14, level: 'Beginner',
  eli5: 'A function is a recipe with a name. A lambda is a recipe written on a sticky note and handed to someone else. An extension function is a new trick you teach an existing tool without opening it up.',
  points: [
    'Functions: <code>fun total(price: Long, qty: Int = 1): Long = price * qty</code>. Default and named arguments replace most overloads: <code>total(price = 500, qty = 2)</code>.',
    'Single-expression functions use <code>=</code>. <code>Unit</code> is "returns nothing useful" (like void). <code>Nothing</code> means "never returns" (always throws).',
    'Lambdas: <code>{ a: Int, b: Int -> a + b }</code>; a single parameter is <code>it</code>. If the last parameter is a lambda, it goes outside the parentheses: <code>button.setOnClickListener { ... }</code>.',
    'Higher-order functions take or return functions: <code>fun retry(times: Int, block: () -> Unit)</code>. Mark them <code>inline</code> to avoid allocating lambda objects in hot paths.',
    'Extension functions add methods to existing types: <code>fun String.isValidEmail() = ...</code>. They are really just helper functions, so they cannot see private members of the class.',
    'Scope functions: <code>let</code> (it, returns result), <code>run</code> (this, returns result), <code>with</code> (this, returns result), <code>apply</code> (this, returns the object), <code>also</code> (it, returns the object).'
  ],
  deep: [
    ['Which scope function?', `<div class="tw"><table><tr><th>Function</th><th>Object is</th><th>Returns</th><th>Typical use</th></tr>
      <tr><td><code>let</code></td><td><code>it</code></td><td>Lambda result</td><td>Null checks: <code>x?.let { use(it) }</code>; transform a value</td></tr>
      <tr><td><code>apply</code></td><td><code>this</code></td><td>The object</td><td>Configure an object: <code>Intent().apply { putExtra(...) }</code></td></tr>
      <tr><td><code>also</code></td><td><code>it</code></td><td>The object</td><td>Side effects: logging, validation in a chain</td></tr>
      <tr><td><code>run</code></td><td><code>this</code></td><td>Lambda result</td><td>Compute something using the object\'s members</td></tr>
      <tr><td><code>with</code></td><td><code>this</code></td><td>Lambda result</td><td>Call many methods on one object (not an extension)</td></tr></table></div>
      <p>Rule of thumb: if you nest more than one scope function, or a reader has to stop and think what <code>it</code> refers to, use a plain local variable instead.</p>`],
    ['Function types you will meet on Android', `<ul><li><code>(Order) -> Unit</code>: a click callback passed to an adapter or a composable.</li>
      <li><code>suspend () -> T</code>: a suspending block, for example a retry helper around a network call.</li>
      <li><code>@Composable () -> Unit</code>: a slot of UI passed to another composable (for example a Scaffold\'s topBar).</li></ul>`]
  ],
  code: [
    { label: 'Functions and lambdas', lang: 'kotlin', code: src`
      fun formatPrice(minor: Long, currency: String = "AED", showSymbol: Boolean = true): String {
          val major = minor / 100
          val cents = (minor % 100).toString().padStart(2, '0')
          return if (showSymbol) "$currency $major.$cents" else "$major.$cents"
      }

      formatPrice(12_999)                               // AED 129.99
      formatPrice(12_999, showSymbol = false)           // named argument

      val square: (Int) -> Int = { it * it }
      val add = { a: Int, b: Int -> a + b }

      inline fun <T> measure(label: String, block: () -> T): T {
          val start = System.nanoTime()
          return block().also { println("$label took \${(System.nanoTime() - start) / 1_000_000} ms") }
      }
      val parsed = measure("parse") { parseOrders(json) }` },
    { label: 'Extensions', lang: 'kotlin', code: src`
      fun String.isValidEmail(): Boolean =
          android.util.Patterns.EMAIL_ADDRESS.matcher(this).matches()

      fun Long.toPrice(): String = "AED \${this / 100}.\${(this % 100).toString().padStart(2, '0')}"

      fun Context.toast(msg: String) = Toast.makeText(this, msg, Toast.LENGTH_SHORT).show()

      // usage
      if (!email.isValidEmail()) toast("Please enter a valid email")
      priceView.text = order.totalMinor.toPrice()` },
    { label: 'Scope functions', lang: 'kotlin', code: src`
      val intent = Intent(this, OrderActivity::class.java).apply {     // configure, return object
          putExtra("orderId", order.id)
          addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP)
      }

      val user = repo.load(id)
          .also { Log.d("Repo", "loaded \${it.id}") }                // side effect

      val nameLength = user.name?.let { it.trim().length } ?: 0        // null-safe transform

      val summary = with(order) { "$id: \${items.size} items, $status" }` }
  ],
  say: 'I use default and named arguments instead of overloads, extension functions for small helpers on existing types, lambdas for callbacks, and scope functions by intent: apply to configure, also for side effects, let for null-safe transforms, keeping nesting shallow so it stays readable.',
  trap: 'Chaining <code>?.let { it.run { also { ... } } }</code>: technically correct, impossible to read. A named local variable is usually clearer.',
  tryit: 'Write an extension <code>fun List&lt;Item&gt;.totalMinor(): Long</code> and use it in two screens. Then refactor an Intent builder to use <code>apply</code>.',
  iq: 'Explain let, apply, also, run and with. When do you use each?',
  quiz: [
    ['Which scope function returns the object itself and refers to it as this?', ['let', 'apply', 'run', 'with'], 1, 'apply configures and returns the receiver.'],
    ['Can an extension function read a class\'s private fields?', ['Yes', 'No', 'Only in the same file', 'Only with inline'], 1, 'Extensions are just static functions with a receiver.'],
    ['Why mark a higher-order function inline?', ['To make it public', 'To avoid allocating a lambda object per call', 'To allow nulls', 'It is required'], 1, 'The lambda body is inlined at the call site.'],
    ['In a single-parameter lambda, the default parameter name is…', ['this', 'it', 'self', 'arg'], 1, 'it is the implicit name.']
  ],
  res: [['Kotlin: functions', 'https://kotlinlang.org/docs/functions.html'], ['Kotlin: lambdas', 'https://kotlinlang.org/docs/lambdas.html'], ['Kotlin: scope functions', 'https://kotlinlang.org/docs/scope-functions.html'], ['Kotlin: extensions', 'https://kotlinlang.org/docs/extensions.html']]
}, {
  id: 'kotlin-classes', module: 'kotlin-basics', title: 'Kotlin classes: data, object, sealed, enum, interface and visibility',
  why: 'Models, UI states, singletons and results are all classes. Kotlin has a specific class kind for each job, and choosing the right one removes boilerplate and bugs.',
  minutes: 16, level: 'Beginner',
  eli5: 'A <b>class</b> is a blueprint. A <b>data class</b> is a blueprint for a form you fill in. An <b>object</b> is a building there is only ever one of. A <b>sealed</b> class is a menu with a fixed set of dishes. An <b>interface</b> is a job description anyone can apply for.',
  points: [
    'Primary constructor in the header: <code>class User(val id: Long, var name: String)</code>. <code>init { }</code> blocks validate. Classes are <b>final by default</b>; mark <code>open</code> to allow inheritance.',
    '<code>data class</code> generates <code>equals</code>, <code>hashCode</code>, <code>toString</code>, <code>copy</code> and destructuring. Use for models and UI state; update with <code>state.copy(loading = false)</code>.',
    '<code>object</code> is a singleton created lazily on first use. <code>companion object</code> holds factory methods and constants for a class.',
    '<code>enum class</code> for a fixed set of simple values (with properties if needed). <code>sealed interface/class</code> for a fixed set of <i>types</i> that carry different data, like <code>Loading</code>, <code>Success(data)</code>, <code>Error(message)</code>.',
    '<code>interface</code> defines behaviour (can have default methods); <code>abstract class</code> also holds state and constructors. A class can implement many interfaces but extend one class.',
    'Visibility: <code>public</code> (default), <code>internal</code> (same module), <code>protected</code> (subclasses), <code>private</code> (file or class).',
    '<code>@JvmInline value class Email(val value: String)</code> gives type safety (you cannot pass a UserId where an OrderId is expected) without extra allocation in most cases.'
  ],
  deep: [
    ['Which class kind?', `<div class="tw"><table><tr><th>You are modelling</th><th>Use</th></tr>
      <tr><td>An API model, DB row, UI state</td><td><code>data class</code> with <code>val</code>s</td></tr>
      <tr><td>Loading / Success / Error, payment results, navigation events</td><td><code>sealed interface</code> + data classes / objects</td></tr>
      <tr><td>Fixed constants: status, role, theme</td><td><code>enum class</code></td></tr>
      <tr><td>One shared instance with no state, or a holder of constants</td><td><code>object</code></td></tr>
      <tr><td>A contract several implementations follow (repository, logger)</td><td><code>interface</code></td></tr>
      <tr><td>Shared code plus state for subclasses</td><td><code>abstract class</code> (prefer composition when possible)</td></tr>
      <tr><td>A typed wrapper around a primitive (ids, emails)</td><td><code>value class</code></td></tr></table></div>`],
    ['enum vs sealed', `<p>Use an <b>enum</b> when every case has the same shape (just a name, maybe a fixed label). Use a <b>sealed</b> hierarchy when cases carry different data: <code>Success(val orders: List&lt;Order&gt;)</code> and <code>Error(val message: String)</code>. Both give exhaustive <code>when</code>.</p>`]
  ],
  code: [
    { label: 'Models and state', lang: 'kotlin', code: src`
      data class Order(val id: String, val totalMinor: Long, val status: Status, val items: List<String> = emptyList())

      enum class Status(val label: String) { PENDING("Pending"), PAID("Paid"), SHIPPED("Shipped") }

      sealed interface OrdersUiState {
          data object Loading : OrdersUiState
          data class Success(val orders: List<Order>) : OrdersUiState
          data class Error(val message: String, val canRetry: Boolean = true) : OrdersUiState
      }

      fun render(state: OrdersUiState) = when (state) {
          OrdersUiState.Loading -> showSpinner()
          is OrdersUiState.Success -> showList(state.orders)      // smart cast
          is OrdersUiState.Error -> showError(state.message)
      }

      val paid = order.copy(status = Status.PAID)                  // new object, old unchanged
      val (id, total) = order                                       // destructuring` },
    { label: 'object, companion, interface', lang: 'kotlin', code: src`
      interface Logger { fun log(msg: String); fun error(msg: String) = log("ERROR: $msg") }

      object ConsoleLogger : Logger { override fun log(msg: String) = println(msg) }   // singleton

      class ApiClient private constructor(val baseUrl: String) {
          companion object {
              const val TIMEOUT_SECONDS = 30
              fun create(env: String) = ApiClient(if (env == "prod") "https://api.example.com" else "https://staging.example.com")
          }
      }

      open class Animal(val name: String) { open fun sound() = "..." }
      class Dog(name: String) : Animal(name) { override fun sound() = "Woof" }

      @JvmInline value class UserId(val value: Long)
      fun loadUser(id: UserId) { /* cannot accidentally pass an order id */ }` }
  ],
  say: 'I use data classes for models and UI state and update them with copy, sealed interfaces for results and screen states so when is exhaustive, enums for fixed constant sets, object for stateless singletons, interfaces for contracts, and keep classes final and members as private as possible.',
  trap: 'Using a mutable <code>var</code> list inside a data class used as UI state: you change the list in place, <code>equals</code> still says "same", and the UI does not update.',
  tryit: 'Model a login screen state as a sealed interface (Idle, Loading, Error(message), LoggedIn(user)) and write the <code>when</code> that renders it.',
  iq: 'What does a data class generate? When would you choose a sealed class over an enum?',
  quiz: [
    ['What does data class add automatically?', ['Database table', 'equals, hashCode, toString, copy, componentN', 'JSON parsing', 'Thread safety'], 1, 'Generated from the primary constructor properties.'],
    ['Kotlin classes are by default…', ['open', 'final', 'abstract', 'sealed'], 1, 'Use open to allow subclassing.'],
    ['Loading / Success(data) / Error(msg) is best modelled as…', ['enum', 'sealed interface', 'object', 'Map'], 1, 'Cases carry different data.'],
    ['internal visibility means visible…', ['In the file', 'In the same module', 'To subclasses', 'Everywhere'], 1, 'A module is a Gradle module.'],
    ['How do you create a singleton in Kotlin?', ['static class', 'object declaration', 'data class', 'companion only'], 1, 'object creates exactly one instance, lazily.']
  ],
  res: [['Kotlin: classes', 'https://kotlinlang.org/docs/classes.html'], ['Kotlin: data classes', 'https://kotlinlang.org/docs/data-classes.html'], ['Kotlin: sealed classes', 'https://kotlinlang.org/docs/sealed-classes.html'], ['Kotlin: object declarations', 'https://kotlinlang.org/docs/object-declarations.html']]
});

/* ========== B2. Dart fundamentals ========== */
L.push({
  id: 'dart-variables-types', module: 'dart-basics', title: 'Dart variables and types: var, final, const, late, and which to use when',
  why: 'Flutter performance and correctness start with these keywords. const widgets skip rebuild work, final keeps state predictable, and the wrong number type breaks money maths.',
  minutes: 15, level: 'Beginner',
  eli5: '<b>var</b> is a box whose label you can change later. <b>final</b> is a box you fill once, when the app is running. <b>const</b> is a box filled when the app is <i>built</i>, so every copy of it is the very same box.',
  points: [
    '<code>var name = \'Asha\';</code> infers <code>String</code> and the type is then fixed. Write the type when it helps: <code>int count = 0;</code>.',
    '<code>final</code> = assigned once at runtime (an API result, <code>DateTime.now()</code>). <code>const</code> = known at compile time (numbers, strings, <code>const EdgeInsets.all(8)</code>). <b>Default to final</b>; use const wherever the compiler allows.',
    'Numbers: <code>int</code> (64-bit on mobile, but limited to JavaScript\'s safe range on the web) and <code>double</code> (64-bit floating point). Both are subtypes of <code>num</code>. Plus <code>String</code>, <code>bool</code>, <code>List</code>, <code>Set</code>, <code>Map</code>, <code>Record</code>.',
    'Unlike Kotlin, an <code>int</code> literal works where a double is expected (<code>double x = 1;</code>), but an <code>int</code> variable does not: use <code>.toDouble()</code>, <code>.toInt()</code>, <code>.round()</code>. <code>~/</code> is integer division.',
    '<code>late</code> delays initialisation: <code>late final AnimationController c;</code> set in <code>initState</code>. Reading it before assignment throws <code>LateInitializationError</code>.',
    '<code>dynamic</code> turns off type checking (avoid it). <code>Object?</code> accepts anything but makes you check the type before use. Prefer real types, generics or sealed classes.',
    'Strings: <code>\'Hi $name, total ${price * qty}\'</code>, multi-line with <code>\'\'\'...\'\'\'</code>, raw strings <code>r\'\\d+\'</code> for regex. Strings are immutable; build big ones with <code>StringBuffer</code>.'
  ],
  deep: [
    ['var, final, const, late: which one?', `<div class="tw"><table><tr><th>Keyword</th><th>Changes?</th><th>Value known</th><th>Use for</th></tr>
      <tr><td><code>final</code></td><td>No</td><td>At runtime</td><td>The default: fields, results, controllers</td></tr>
      <tr><td><code>const</code></td><td>No (deeply immutable)</td><td>At compile time</td><td>Fixed numbers, strings, widgets, paddings, colours</td></tr>
      <tr><td><code>var</code> / typed</td><td>Yes</td><td>Any time</td><td>Loop counters, accumulators, mutable state in a State class</td></tr>
      <tr><td><code>late final</code></td><td>Once, later</td><td>Before first read</td><td>Controllers set in <code>initState</code>, expensive lazy fields</td></tr>
      <tr><td><code>static const</code></td><td>No</td><td>Compile time</td><td>Class-level constants (keys, sizes)</td></tr></table></div>
      <p><b>Why const matters in Flutter:</b> a <code>const</code> widget is created once and reused. When a parent rebuilds, Flutter sees the identical instance and skips rebuilding that subtree. The lint <code>prefer_const_constructors</code> points these out.</p>
      <p><code>final list = [1, 2];</code> still allows <code>list.add(3)</code> (the variable is fixed, not the list). <code>const list = [1, 2];</code> is unmodifiable: <code>add</code> throws at runtime.</p>`],
    ['Which number type?', `<div class="tw"><table><tr><th>Data</th><th>Type</th></tr>
      <tr><td>Counts, indexes, ids from your API</td><td><code>int</code> (but treat ids as <code>String</code> if the backend may send big or non-numeric ids)</td></tr>
      <tr><td>Money</td><td><code>int</code> in minor units (cents, paise, fils); format only for display. Or a decimal package for complex maths.</td></tr>
      <tr><td>Sizes, positions, opacity, animation values</td><td><code>double</code> (Flutter layout APIs are all double)</td></tr>
      <tr><td>Timestamps</td><td><code>DateTime</code> (store as UTC; <code>millisecondsSinceEpoch</code> as int for storage)</td></tr>
      <tr><td>Durations</td><td><code>Duration</code>, never raw ints of "seconds"</td></tr></table></div>
      <p>Same trap as everywhere: <code>0.1 + 0.2 == 0.3</code> is false. JSON numbers like <code>10</code> decode as <code>int</code>, so parse with <code>(json[\'price\'] as num).toDouble()</code> rather than <code>as double</code>.</p>`]
  ],
  code: [
    { label: 'Basics', lang: 'dart', code: src`
      const appName = 'Shop';                 // compile-time constant
      const maxRetries = 3;

      void main() {
        var cartCount = 0;                    // int, can change
        cartCount += 2;

        final createdAt = DateTime.now();     // runtime value, assigned once
        final int priceMinor = 12999;         // 129.99 stored in cents
        const taxPercent = 5;
        final totalMinor = priceMinor * 2 + (priceMinor * 2 * taxPercent ~/ 100);

        double distanceKm = 3;                // int literal is fine for a double
        final ratio = cartCount / 4;          // / always returns double: 0.5
        final whole = 7 ~/ 2;                 // 3

        print('$appName: $cartCount items, total \${(totalMinor / 100).toStringAsFixed(2)}');
        print('created at \${createdAt.toIso8601String()}');
      }` },
    { label: 'late and const in Flutter', lang: 'dart', code: src`
      class Pulse extends StatefulWidget {
        const Pulse({super.key});                       // const constructor
        @override
        State<Pulse> createState() => _PulseState();
      }

      class _PulseState extends State<Pulse> with SingleTickerProviderStateMixin {
        late final AnimationController _c;              // set in initState

        @override
        void initState() {
          super.initState();
          _c = AnimationController(vsync: this, duration: const Duration(seconds: 1))..repeat(reverse: true);
        }

        @override
        void dispose() { _c.dispose(); super.dispose(); }

        @override
        Widget build(BuildContext context) => FadeTransition(
              opacity: _c,
              child: const Padding(                     // const: never rebuilt
                padding: EdgeInsets.all(8),
                child: Icon(Icons.favorite),
              ),
            );
      }` },
    { label: 'JSON number parsing', lang: 'dart', code: src`
      final json = {'price': 10, 'rating': 4.5};

      // final price = json['price'] as double;   // throws: 10 is an int
      final price = (json['price'] as num).toDouble();   // safe for 10 or 10.0
      final rating = (json['rating'] as num).toDouble();` }
  ],
  say: 'In Dart I default to final, use const wherever the value is known at compile time because const widgets are reused and skipped on rebuild, use late only for fields set in initState, avoid dynamic, and keep money as integer minor units.',
  trap: 'Casting JSON numbers with <code>as double</code>. The server sends <code>10</code>, Dart decodes an <code>int</code>, and the cast throws. Use <code>(x as num).toDouble()</code>.',
  tryit: 'Turn on <code>prefer_const_constructors</code> in <code>analysis_options.yaml</code> and fix every warning in one screen. Watch rebuilds in the Flutter DevTools widget rebuild tracker before and after.',
  iq: 'What is the difference between final and const in Dart? Why does const matter for Flutter performance?',
  quiz: [
    ['DateTime.now() can be assigned to…', ['const', 'final', 'Both', 'Neither'], 1, 'Its value is only known at runtime.'],
    ['What does 7 ~/ 2 return?', ['3.5', '3', '4', 'Error'], 1, '~/ is truncating integer division.'],
    ['final list = [1]; list.add(2); is…', ['Compile error', 'Allowed', 'Runtime error', 'Only with late'], 1, 'final fixes the variable, not the list contents.'],
    ['Reading a late variable before assigning it…', ['Returns null', 'Throws LateInitializationError', 'Returns 0', 'Compile error'], 1, 'late moves the check to runtime.'],
    ['Why prefer const widgets?', ['Smaller APK only', 'The same object is reused, so Flutter skips rebuilding it', 'They are drawn faster by the GPU', 'Required by Flutter'], 1, 'The same instance means Flutter can skip the subtree.']
  ],
  res: [['Dart: variables', 'https://dart.dev/language/variables'], ['Dart: built-in types', 'https://dart.dev/language/built-in-types'], ['Dart: numbers', 'https://dart.dev/guides/language/numbers']]
}, {
  id: 'dart-null-safety', module: 'dart-basics', title: 'Dart null safety: ?, !, ??, ?. and late',
  why: 'Sound null safety means a non-null Dart type can never hold null. Understanding the operators lets you model "missing" data without crashes like "Null check operator used on a null value".',
  minutes: 11, level: 'Beginner',
  eli5: 'Dart puts a question mark on every box that might be empty. You must check before reaching in, or say "fill it with this instead".',
  points: [
    '<code>String</code> is never null; <code>String?</code> may be. The analyzer refuses <code>name.length</code> on a <code>String?</code>.',
    '<code>user?.email</code> returns null if user is null. <code>a ?? b</code> uses b when a is null. <code>x ??= value</code> assigns only if x is null.',
    '<code>!</code> (null assertion) throws "Null check operator used on a null value" if wrong. It is the number-one Flutter crash in many apps.',
    '<b>Type promotion</b>: after <code>if (name != null)</code>, a local variable is treated as non-null. Fields are not promoted unless they are private and final (Dart 3.2+); copy a field into a local first.',
    'Null-aware spread and elements: <code>[...?maybeList]</code>, and since Dart 3.8 <code>[?maybeItem]</code> adds an item only when it is not null.',
    'Pattern matching: <code>if (json case {\'name\': String name}) ...</code> or <code>if (value case final v?)</code> binds a non-null value.'
  ],
  deep: [
    ['Which operator when?', `<div class="tw"><table><tr><th>Situation</th><th>Use</th></tr>
      <tr><td>Read through something that may be null</td><td><code>a?.b?.c</code></td></tr>
      <tr><td>Default value</td><td><code>a ?? fallback</code></td></tr>
      <tr><td>Initialise once if empty</td><td><code>cache ??= load()</code></td></tr>
      <tr><td>Exit early</td><td><code>if (user == null) return;</code> (then user is promoted)</td></tr>
      <tr><td>You are certain and a null would be a bug</td><td><code>!</code>, ideally with an assert or comment explaining why</td></tr>
      <tr><td>Call a nullable callback</td><td><code>onTap?.call()</code></td></tr></table></div>`],
    ['Where the ! crashes come from in Flutter', `<ul><li><code>snapshot.data!</code> in a FutureBuilder before the future completes: check <code>snapshot.hasData</code> first or use a state class.</li>
      <li><code>_formKey.currentState!</code> when the Form is not in the tree yet.</li>
      <li><code>ModalRoute.of(context)!.settings.arguments</code> when arguments were not passed.</li>
      <li>JSON fields assumed present: model them as nullable in the DTO and map to defaults.</li></ul>`]
  ],
  code: [
    { label: 'Dart', lang: 'dart', code: src`
      class User {
        final String name;
        final String? email;            // optional
        User(this.name, {this.email});
      }

      String greet(User? user) {
        if (user == null) return 'Hello, guest';       // promotion below
        final email = user.email ?? 'no email';
        return 'Hello \${user.name} ($email)';
      }

      class Profile {
        String? _cachedName;
        String get name => _cachedName ??= _loadName();   // load once
        String _loadName() => 'Asha';
      }

      void main() {
        String? maybe = int.tryParse('x')?.toString();   // null, no exception
        print(maybe?.length ?? 0);

        final String? coupon = null;
        final tags = ['sale', ?coupon];                  // Dart 3.8+: coupon skipped when null
        final more = [...tags, ...?loadExtraTags()];
      }

      List<String>? loadExtraTags() => null;` },
    { label: 'Fields vs locals', lang: 'dart', code: src`
      class Cart {
        Coupon? coupon;

        int discount() {
          // if (coupon != null) return coupon.percent;   // error: field is not promoted
          final c = coupon;                                // copy into a local
          if (c != null) return c.percent;                 // promoted
          return 0;
        }
      }

      class Coupon { final int percent; Coupon(this.percent); }` }
  ],
  say: 'Dart null safety is sound, so non-null types never hold null. I use ?. and ?? for optional data, ??= for lazy initialisation, copy fields into locals to get type promotion, and treat every ! as a potential crash.',
  trap: 'Using <code>snapshot.data!</code> or <code>widget.item!</code> to silence the analyzer. In production this becomes a red error screen or a crash report.',
  tryit: 'Search your Flutter project for <code>!</code> after an identifier. Replace three of them with an early return, a <code>??</code> default, or a local-variable promotion.',
  iq: 'Why does Dart not promote a nullable field after a null check, and how do you work around it?',
  quiz: [
    ['x ??= 5 does what?', ['Always sets x to 5', 'Sets x to 5 only if x is null', 'Compares x with 5', 'Throws if x is null'], 1, 'Null-aware assignment.'],
    ['Which operator throws if the value is null?', ['?.', '??', '!', '?'], 2, 'The null assertion operator.'],
    ['Why can a public field fail to promote after a null check?', ['Bug in Dart', 'A getter or another code path could return a different value', 'Fields are always non-null', 'Only on web'], 1, 'Promotion is only safe for values that cannot change between check and use.'],
    ['[...?list] when list is null gives…', ['[null]', 'An empty contribution', 'Error', '[]?'], 1, 'Null-aware spread adds nothing.']
  ],
  res: [['Dart: sound null safety', 'https://dart.dev/null-safety'], ['Dart: understanding null safety', 'https://dart.dev/null-safety/understanding-null-safety'], ['Dart: collections (null-aware elements)', 'https://dart.dev/language/collections']]
}, {
  id: 'dart-control-flow', module: 'dart-basics', title: 'Dart conditions and loops: if, switch, for, while, and which loop to use',
  why: 'Dart 3 switch expressions and patterns make UI state handling much shorter, and knowing that forEach cannot await or break avoids real bugs.',
  minutes: 15, level: 'Beginner',
  eli5: 'Same ideas as every language: forks in the road (if), a signpost with many arrows (switch), and walking along a row of houses (for). Dart adds a few tricks so you can do this right inside a list of widgets.',
  points: [
    '<code>if / else if / else</code> as a statement; <code>cond ? a : b</code> as an expression.',
    'Dart 3 <b>switch expressions</b>: <code>final label = switch (status) { Status.paid =&gt; \'Paid\', Status.pending =&gt; \'Pending\' };</code> The compiler checks you handled every case of an enum or sealed class. No fall-through, no <code>break</code> needed.',
    'Patterns in cases: ranges <code>&gt;= 90 =&gt; \'A\'</code>, types <code>Success(:final data) =&gt; ...</code>, guards <code>case x when x &gt; 0</code>, wildcards <code>_</code>.',
    '<code>for (var i = 0; i &lt; n; i++)</code> when you need the index; <code>for (final item in items)</code> for each item; <code>while</code> and <code>do-while</code> for unknown counts.',
    '<code>items.forEach(...)</code> cannot <code>break</code>, and if the callback is <code>async</code> it is <b>not awaited</b>. Use <code>for-in</code> with <code>await</code> inside, or <code>Future.wait</code> for parallel work.',
    '<b>Collection if/for</b> build lists inline: <code>[Header(), if (isAdmin) AdminPanel(), for (final o in orders) OrderTile(o)]</code>. Very common in Flutter build methods.',
    '<code>await for (final event in stream)</code> loops over a Stream; labels <code>outer:</code> plus <code>break outer;</code> exit nested loops.'
  ],
  deep: [
    ['Which loop should I use?', `<div class="tw"><table><tr><th>Goal</th><th>Best choice</th></tr>
      <tr><td>Visit every item</td><td><code>for (final x in items)</code></td></tr>
      <tr><td>Need the index</td><td><code>for (var i = 0; i &lt; items.length; i++)</code> or <code>items.indexed</code> (records of index and value)</td></tr>
      <tr><td>Await something per item, in order</td><td><code>for (final x in items) { await save(x); }</code></td></tr>
      <tr><td>Run many futures in parallel</td><td><code>await Future.wait(items.map(save))</code></td></tr>
      <tr><td>Stop early</td><td><code>for-in</code> + <code>break</code>, or <code>firstWhere</code> / <code>any</code></td></tr>
      <tr><td>Build widgets from a list</td><td>Collection for: <code>[for (final o in orders) OrderTile(o)]</code>, or <code>ListView.builder</code> for long lists</td></tr>
      <tr><td>Transform data</td><td><code>map</code>, <code>where</code>, <code>fold</code> (no manual loop)</td></tr>
      <tr><td>Listen to a stream until it ends</td><td><code>await for</code></td></tr></table></div>`],
    ['if, ternary, or switch?', `<p>Use a ternary for a two-way value in a widget argument (<code>color: done ? Colors.green : Colors.grey</code>). Use <code>if</code> statements for actions. Use a <b>switch expression</b> whenever you map an enum, a sealed state or a value range to a result, because the compiler then checks that you handled every case when a new one is added.</p>`],
    ['Long loops freeze the UI', `<p>Dart runs your code on one isolate. A loop that parses a 5 MB JSON or filters 100,000 items blocks frames. Move it to <code>Isolate.run(() =&gt; heavyWork(data))</code> or <code>compute</code>.</p>`]
  ],
  code: [
    { label: 'switch and patterns', lang: 'dart', code: src`
      enum Status { pending, paid, shipped, cancelled }

      String badge(Status s) => switch (s) {          // exhaustive: add a case and this breaks
            Status.pending => 'Awaiting payment',
            Status.paid => 'Paid',
            Status.shipped => 'On the way',
            Status.cancelled => 'Cancelled',
          };

      String grade(int score) => switch (score) {
            >= 90 => 'A',
            >= 75 => 'B',
            >= 50 => 'C',
            _ => 'Fail',
          };

      int shippingFee(int totalMinor) {
        if (totalMinor >= 50000) return 0;
        else if (totalMinor >= 20000) return 1500;
        return 3000;
      }` },
    { label: 'Loops', lang: 'dart', code: src`
      final names = ['Asha', 'Ben', 'Chen'];

      for (final name in names) print(name);
      for (var i = 0; i < names.length; i += 2) print(names[i]);
      for (final (i, name) in names.indexed) print('$i: $name');

      var tries = 0;
      while (tries < 3 && !await connect()) tries++;

      outer:
      for (var r = 0; r < 5; r++) {
        for (var c = 0; c < 5; c++) {
          if (grid[r][c] == target) break outer;
        }
      }

      // WRONG: forEach does not await; "done" prints before saves finish
      names.forEach((n) async => await save(n));
      // RIGHT, one by one:
      for (final n in names) { await save(n); }
      // RIGHT, in parallel:
      await Future.wait(names.map(save));

      await for (final msg in socket.messages) { handle(msg); }` },
    { label: 'Collection if/for in widgets', lang: 'dart', code: src`
      @override
      Widget build(BuildContext context) {
        return Column(
          children: [
            const Text('Orders'),
            if (orders.isEmpty) const Text('No orders yet'),
            if (isAdmin) ...[
              const Divider(),
              const AdminTools(),
            ],
            for (final o in orders.take(5)) OrderTile(order: o),
          ],
        );
      }` }
  ],
  say: 'I use switch expressions for enums and sealed states so the compiler checks every case, for-in loops when I need to await or break, Future.wait for parallel work, collection if and for to build widget lists, and I never use forEach with an async callback.',
  trap: '<code>list.forEach((x) async { await upload(x); });</code> returns immediately. Errors go unhandled and the next line runs before any upload finishes.',
  tryit: 'Rewrite a <code>forEach</code> with an async callback in your code as a <code>for-in</code> loop with <code>await</code>, and a second one as <code>Future.wait</code>. Time both.',
  iq: 'Why should you not use forEach with an async callback in Dart? What are the alternatives?',
  quiz: [
    ['A switch expression over an enum without all cases…', ['Compiles with a warning', 'Is a compile error', 'Returns null', 'Throws at runtime'], 1, 'Switch expressions must be exhaustive.'],
    ['Does list.forEach wait for async callbacks?', ['Yes', 'No', 'Only on web', 'Only with await before forEach'], 1, 'The returned futures are ignored.'],
    ['[if (a) X(), for (var o in os) Y(o)] is…', ['Invalid syntax', 'Collection if and collection for', 'A stream', 'A map'], 1, 'Built into Dart list literals.'],
    ['Best way to run 10 independent uploads at once?', ['for-in with await', 'Future.wait', 'forEach async', 'while loop'], 1, 'Future.wait runs them concurrently and waits for all.'],
    ['How do you break out of a nested loop?', ['return only', 'Label the outer loop and break label', 'Impossible', 'throw'], 1, 'break outer; works with labelled loops.']
  ],
  res: [['Dart: branches (if, switch)', 'https://dart.dev/language/branches'], ['Dart: loops', 'https://dart.dev/language/loops'], ['Dart: patterns', 'https://dart.dev/language/patterns'], ['Dart: collections (collection if/for)', 'https://dart.dev/language/collections']]
}, {
  id: 'dart-collections', module: 'dart-basics', title: 'Dart collections and records: List, Set, Map, Iterable, records',
  why: 'Flutter screens are lists of data turned into lists of widgets. Knowing that Iterables are lazy, and when to use a Set or Map, avoids both bugs and slow screens.',
  minutes: 13, level: 'Beginner',
  eli5: 'A List is a numbered queue, a Set is a guest list with no repeats, a Map is a phone book. A record is a small envelope that holds a few things together without needing a class.',
  points: [
    '<code>List&lt;T&gt;</code> ordered, duplicates allowed; <code>Set&lt;T&gt;</code> unique (default LinkedHashSet keeps insertion order); <code>Map&lt;K, V&gt;</code> key to value (LinkedHashMap, insertion order).',
    '<code>map</code>, <code>where</code>, <code>expand</code>, <code>take</code>, <code>skip</code> return a <b>lazy Iterable</b>. Nothing runs until you iterate or call <code>toList()</code>. Each iteration re-runs the callbacks.',
    'Other useful members: <code>fold</code>, <code>reduce</code>, <code>any</code>, <code>every</code>, <code>firstWhere(orElse:)</code>, <code>sort</code> (in place), <code>indexed</code>, <code>asMap</code>. The <code>collection</code> package adds <code>groupBy</code>, <code>firstWhereOrNull</code>, <code>sortedBy</code>.',
    'Immutability: <code>List.unmodifiable(list)</code>, <code>const [...]</code>. Return unmodifiable lists from repositories and state classes.',
    'Equality: two different lists with the same items are not <code>==</code>. Use <code>listEquals</code> (Flutter foundation) or the <code>collection</code> package\'s <code>DeepCollectionEquality</code>, or packages like freezed/equatable for state.',
    '<b>Records</b> (Dart 3): <code>(int, String)</code> or named <code>({double lat, double lng})</code>. Great for returning two values without a class; they have value equality.'
  ],
  deep: [
    ['Which collection?', `<div class="tw"><table><tr><th>Need</th><th>Use</th></tr>
      <tr><td>Items to show in order</td><td><code>List</code></td></tr>
      <tr><td>Selected ids, unique tags, "seen" markers</td><td><code>Set</code></td></tr>
      <tr><td>Lookup by id, cache</td><td><code>Map</code></td></tr>
      <tr><td>Return two or three values from a function</td><td>Record</td></tr>
      <tr><td>Fixed structured data used in many places</td><td>A class (with <code>fromJson</code>)</td></tr>
      <tr><td>Queue (FIFO) for retries or uploads</td><td><code>Queue</code> from <code>dart:collection</code></td></tr></table></div>`],
    ['The lazy Iterable trap', `<p><code>final visible = items.where((i) =&gt; i.visible);</code> is not a list. If you read <code>visible.length</code> and then loop over it in <code>build</code>, the filter runs twice, every build. Call <code>.toList()</code> once and store the result, especially when the callback is expensive or has side effects.</p>`]
  ],
  code: [
    { label: 'Dart', lang: 'dart', code: src`
      import 'package:collection/collection.dart';

      class Product {
        final String id, name, category;
        final int priceMinor;
        const Product(this.id, this.name, this.category, this.priceMinor);
      }

      void demo(List<Product> products) {
        final byId = {for (final p in products) p.id: p};        // Map via collection for
        final phone = byId['p-42'];                                 // Product?
        final categories = products.map((p) => p.category).toSet();
        final cheapNames = products.where((p) => p.priceMinor < 1000).map((p) => p.name).toList();
        final total = products.fold<int>(0, (sum, p) => sum + p.priceMinor);
        final grouped = groupBy(products, (Product p) => p.category);   // package:collection
        final firstFree = products.firstWhereOrNull((p) => p.priceMinor == 0);

        final selected = <String>{};
        void toggle(String id) => selected.contains(id) ? selected.remove(id) : selected.add(id);

        final sorted = [...products]..sort((a, b) => a.priceMinor.compareTo(b.priceMinor));
      }

      // Records: two values without a class
      (int count, int totalMinor) summary(List<Product> ps) =>
          (ps.length, ps.fold(0, (s, p) => s + p.priceMinor));

      ({double lat, double lng}) home() => (lat: 25.2, lng: 55.3);

      void use(List<Product> ps) {
        final (count, total) = summary(ps);      // destructuring
        final loc = home();
        print('$count items, \${loc.lat}');
      }` }
  ],
  say: 'I use List for ordered data, Set for uniqueness, Map for lookups, records to return a couple of values, remember that map and where are lazy so I call toList once, and copy before sorting because sort mutates in place.',
  trap: 'Calling <code>state.items.sort()</code> on a list held in state: it mutates the original, equality still says "same list", and the UI may not rebuild. Sort a copy: <code>[...items]..sort()</code>.',
  tryit: 'Group a list of orders by date with <code>groupBy</code> and render section headers with collection for in a <code>Column</code>.',
  iq: 'What is the difference between a List and an Iterable in Dart? When would you use a record instead of a class?',
  quiz: [
    ['items.where(...) returns…', ['A new List', 'A lazy Iterable', 'A Set', 'A Future'], 1, 'Call toList() to turn it into a real list.'],
    ['[1,2] == [1,2] in Dart is…', ['true', 'false', 'Error', 'null'], 1, 'Lists use identity equality; use listEquals.'],
    ['Does list.sort() return a new list?', ['Yes', 'No, it sorts in place and returns void', 'Returns an Iterable', 'Only for ints'], 1, 'Copy first if the original must stay unchanged.'],
    ['Records compare by…', ['Identity', 'Value of their fields', 'Hash only', 'Cannot compare'], 1, 'Two records with the same values are equal.']
  ],
  res: [['Dart: collections', 'https://dart.dev/language/collections'], ['Dart: records', 'https://dart.dev/language/records'], ['Dart: iterable collections', 'https://dart.dev/libraries/collections/iterables'], ['package:collection', 'https://pub.dev/packages/collection']]
}, {
  id: 'dart-functions', module: 'dart-basics', title: 'Dart functions: named and optional parameters, closures, typedefs, extensions',
  why: 'Every Flutter widget constructor uses named parameters, and every button uses a callback. Reading and writing these fluently is day-one Flutter.',
  minutes: 12, level: 'Beginner',
  eli5: 'A function is a recipe. Named parameters are labelled ingredients, so you never mix up sugar and salt. A closure is a recipe that remembers what was in the kitchen when it was written.',
  points: [
    'Positional parameters: <code>int add(int a, int b)</code>. Optional positional: <code>[int b = 0]</code>. Named: <code>{required String id, int qty = 1}</code>; call with <code>add(id: \'x\', qty: 2)</code>.',
    'Arrow syntax for one expression: <code>int square(int x) =&gt; x * x;</code>.',
    'Functions are objects: pass them around (<code>onPressed: _save</code>), store them, return them. Anonymous: <code>(x) =&gt; x * 2</code>.',
    'Function types: <code>void Function(Order order)</code>; give them names with <code>typedef OnOrderTap = void Function(Order);</code>. Flutter has <code>VoidCallback</code> and <code>ValueChanged&lt;T&gt;</code>.',
    'Closures capture variables from the surrounding scope (counters, debouncers).',
    '<code>extension</code> adds methods to existing types: <code>extension on BuildContext { ThemeData get theme =&gt; Theme.of(this); }</code>.',
    'Cascade <code>..</code> calls several methods on one object: <code>Paint()..color = Colors.red..strokeWidth = 2</code>.'
  ],
  deep: [
    ['Positional or named?', `<div class="tw"><table><tr><th>Use</th><th>When</th></tr>
      <tr><td>Positional required</td><td>One or two obvious arguments: <code>max(a, b)</code>, <code>Text(\'hi\')</code></td></tr>
      <tr><td>Named + <code>required</code></td><td>Several arguments, or the meaning is not obvious at the call site (<code>Order(id:, total:)</code>)</td></tr>
      <tr><td>Named with default</td><td>Options most callers do not set (<code>padding</code>, <code>retry = 3</code>)</td></tr>
      <tr><td>Optional positional <code>[ ]</code></td><td>Rare; mostly in older APIs</td></tr></table></div>`],
    ['Callbacks in Flutter', `<ul><li>Pass a method tear-off: <code>onPressed: _submit</code>, not <code>onPressed: () =&gt; _submit()</code> (both fine; tear-off is shorter).</li>
      <li>Pass <code>null</code> to disable a button: <code>onPressed: isValid ? _submit : null</code>.</li>
      <li>Child widgets report changes up with <code>ValueChanged&lt;T&gt;</code>: <code>onChanged: (v) =&gt; setState(() =&gt; _qty = v)</code>.</li></ul>`]
  ],
  code: [
    { label: 'Dart', lang: 'dart', code: src`
      String formatPrice(int minor, {String currency = 'AED', bool symbol = true}) {
        final text = (minor / 100).toStringAsFixed(2);
        return symbol ? '$currency $text' : text;
      }

      formatPrice(12999);                       // AED 129.99
      formatPrice(12999, symbol: false);        // 129.99

      typedef OnOrderTap = void Function(Order order);

      class OrderTile extends StatelessWidget {
        const OrderTile({super.key, required this.order, this.onTap});
        final Order order;
        final OnOrderTap? onTap;
        @override
        Widget build(BuildContext context) => ListTile(
              title: Text(order.id),
              subtitle: Text(formatPrice(order.totalMinor)),
              onTap: onTap == null ? null : () => onTap!(order),
            );
      }

      // closure: a debouncer that remembers its timer
      void Function(String) debounce(void Function(String) f, Duration d) {
        Timer? t;
        return (value) { t?.cancel(); t = Timer(d, () => f(value)); };
      }
      final onSearch = debounce((q) => search(q), const Duration(milliseconds: 300));

      extension ContextX on BuildContext {
        ThemeData get theme => Theme.of(this);
        void snack(String msg) => ScaffoldMessenger.of(this).showSnackBar(SnackBar(content: Text(msg)));
      }` }
  ],
  say: 'I use named required parameters for anything with more than a couple of arguments, typedefs or ValueChanged for callbacks, closures for small stateful helpers like debouncers, and extensions on BuildContext or models for readability.',
  trap: 'Writing <code>onPressed: _submit()</code> with parentheses. That calls the function during build and passes its result, instead of passing the function.',
  tryit: 'Write a reusable <code>QuantityStepper</code> widget with <code>required int value</code> and <code>required ValueChanged&lt;int&gt; onChanged</code>.',
  iq: 'What is the difference between positional and named parameters in Dart? What is a closure?',
  quiz: [
    ['onPressed: save() (with parentheses) does what?', ['Passes the function', 'Calls save during build and passes its result', 'Compile error always', 'Disables the button'], 1, 'Pass save without parentheses.'],
    ['How do you make a named parameter mandatory?', ['!', 'required', 'final', 'late'], 1, '{required String id}.'],
    ['Which Flutter typedef is void Function(T value)?', ['VoidCallback', 'ValueChanged<T>', 'WidgetBuilder', 'Function'], 1, 'ValueChanged<T>.'],
    ['Cascade .. returns…', ['The method result', 'The original object', 'void', 'A copy'], 1, 'So you can chain calls on the same object.']
  ],
  res: [['Dart: functions', 'https://dart.dev/language/functions'], ['Dart: extension methods', 'https://dart.dev/language/extension-methods'], ['Dart: typedefs', 'https://dart.dev/language/typedefs']]
}, {
  id: 'dart-classes', module: 'dart-basics', title: 'Dart classes: constructors, factory, mixins, sealed, enums',
  why: 'Models, states, widgets and services are all classes. Dart 3 added sealed classes and class modifiers that make state handling safe and exhaustive.',
  minutes: 16, level: 'Beginner',
  eli5: 'A class is a blueprint. A constructor is the assembly line. A mixin is a set of extra skills you can plug into many blueprints. A sealed class is a menu with a fixed list of dishes.',
  points: [
    'Short constructors: <code>Order(this.id, this.total);</code> Named constructors: <code>Order.empty() : id = \'\', total = 0;</code> Initializer lists run before the body.',
    '<code>const</code> constructors need all fields <code>final</code>; identical const objects are created once and shared.',
    '<code>factory</code> constructors can return a cached instance or a subtype, and are the convention for <code>fromJson</code>.',
    'Every class is also an interface: <code>implements</code> requires you to provide all members; <code>extends</code> inherits implementation (one superclass); <code>with</code> applies mixins.',
    'Dart 3 modifiers: <code>sealed</code> (fixed set of subtypes, exhaustive switch), <code>final</code> (no subtyping outside the library), <code>base</code>, <code>interface</code>, <code>mixin class</code>.',
    'Enhanced enums have fields, constructors and methods: <code>enum Plan { free(0), pro(999); const Plan(this.priceMinor); final int priceMinor; }</code>.',
    'Privacy is per <b>library</b> (file), using a leading underscore: <code>_secret</code>. There is no private keyword.'
  ],
  deep: [
    ['Which class kind?', `<div class="tw"><table><tr><th>You are modelling</th><th>Use</th></tr>
      <tr><td>API model / DB row</td><td>Class with final fields, <code>factory fromJson</code>, <code>toJson</code>, <code>copyWith</code> (or freezed / json_serializable)</td></tr>
      <tr><td>Loading / Success / Error states</td><td><code>sealed class</code> + subclasses</td></tr>
      <tr><td>Fixed options with data (plans, statuses)</td><td>Enhanced <code>enum</code></td></tr>
      <tr><td>Shared behaviour across unrelated classes</td><td><code>mixin</code></td></tr>
      <tr><td>A contract with fake implementations for tests</td><td><code>abstract interface class</code></td></tr>
      <tr><td>A single shared service</td><td>A normal class registered once in DI (get_it, Riverpod, Provider), not a hand-rolled global</td></tr></table></div>`],
    ['Equality and copyWith', `<p>Two objects with the same fields are not equal by default. State management libraries (BLoC, Riverpod, Provider selectors) compare states with <code>==</code>, so override <code>==</code> and <code>hashCode</code>, or use <code>equatable</code> or <code>freezed</code>. Add <code>copyWith</code> so you never mutate state in place.</p>`]
  ],
  code: [
    { label: 'Model', lang: 'dart', code: src`
      enum OrderStatus {
        pending('Pending'), paid('Paid'), shipped('Shipped');
        const OrderStatus(this.label);
        final String label;
      }

      class Order {
        final String id;
        final int totalMinor;
        final OrderStatus status;
        const Order({required this.id, required this.totalMinor, this.status = OrderStatus.pending});

        factory Order.fromJson(Map<String, dynamic> j) => Order(
              id: j['id'] as String,
              totalMinor: (j['total_minor'] as num).toInt(),
              status: OrderStatus.values.byName(j['status'] as String),
            );

        Map<String, dynamic> toJson() => {'id': id, 'total_minor': totalMinor, 'status': status.name};

        Order copyWith({OrderStatus? status}) => Order(id: id, totalMinor: totalMinor, status: status ?? this.status);

        @override
        bool operator ==(Object other) => other is Order && other.id == id && other.totalMinor == totalMinor && other.status == status;
        @override
        int get hashCode => Object.hash(id, totalMinor, status);
      }` },
    { label: 'sealed state + switch', lang: 'dart', code: src`
      sealed class OrdersState {}
      class OrdersLoading extends OrdersState {}
      class OrdersLoaded extends OrdersState { final List<Order> orders; OrdersLoaded(this.orders); }
      class OrdersError extends OrdersState { final String message; OrdersError(this.message); }

      Widget view(OrdersState s) => switch (s) {
            OrdersLoading() => const CircularProgressIndicator(),
            OrdersLoaded(:final orders) when orders.isEmpty => const Text('No orders'),
            OrdersLoaded(:final orders) => OrderList(orders: orders),
            OrdersError(:final message) => Text(message),
          };` },
    { label: 'Mixins and interfaces', lang: 'dart', code: src`
      mixin Loggable { void log(String m) => debugPrint('[\${runtimeType}] $m'); }

      abstract interface class OrderRepository {
        Future<List<Order>> fetch();
      }

      class HttpOrderRepository with Loggable implements OrderRepository {
        @override
        Future<List<Order>> fetch() async { log('fetching'); return []; }
      }

      class FakeOrderRepository implements OrderRepository {     // for tests
        @override
        Future<List<Order>> fetch() async => [const Order(id: 'o1', totalMinor: 500)];
      }` }
  ],
  say: 'I model data as immutable classes with final fields, factory fromJson and copyWith, use sealed classes for screen states so switch is exhaustive, enhanced enums for fixed options with data, mixins for shared behaviour, and abstract interface classes so I can swap in fakes for tests.',
  trap: 'Forgetting <code>==</code>/<code>hashCode</code> on state classes: BLoC or Riverpod either rebuilds on every emit (new instance) or, if you mutate and re-emit the same instance, never rebuilds.',
  tryit: 'Convert a Loading/Loaded/Error state that uses booleans (<code>isLoading</code>, <code>error != null</code>) into a sealed class and a switch expression.',
  iq: 'What is a factory constructor and when do you use it? What does sealed give you in Dart 3?',
  quiz: [
    ['A sealed class enables…', ['Faster code', 'Exhaustive switch over its subtypes', 'Multiple inheritance', 'Null safety'], 1, 'The compiler knows every subtype in the library.'],
    ['How is a member made private in Dart?', ['private keyword', 'Leading underscore, private to the library', '@private', 'final'], 1, 'Privacy is library-level.'],
    ['Which constructor kind can return a cached instance?', ['Generative', 'factory', 'const', 'Named only'], 1, 'Factories do not have to create a new object.'],
    ['Since Dart 3, to use a class with with it must be…', ['abstract', 'declared as mixin or mixin class', 'sealed', 'final'], 1, 'Classes are no longer mixins by default.'],
    ['Why override == on state classes?', ['Required by Dart', 'State libraries compare states to decide on rebuilds', 'For JSON', 'For const'], 1, 'Value equality avoids extra or missed rebuilds.']
  ],
  res: [['Dart: classes', 'https://dart.dev/language/classes'], ['Dart: constructors', 'https://dart.dev/language/constructors'], ['Dart: class modifiers', 'https://dart.dev/language/class-modifiers'], ['Dart: enums', 'https://dart.dev/language/enums'], ['Dart: mixins', 'https://dart.dev/language/mixins']]
}, {
  id: 'dart-async-basics', module: 'dart-basics', title: 'Dart async basics: Future, async/await, Stream and error handling',
  why: 'Every network call, database read and file access in Flutter is a Future or a Stream. Getting await and try/catch right is the difference between a smooth app and silent failures.',
  minutes: 14, level: 'Beginner',
  eli5: 'A <b>Future</b> is a pizza order receipt: the pizza is not here yet, but it will arrive (or the shop will call to say it failed). A <b>Stream</b> is a magazine subscription: new issues keep arriving until you cancel.',
  points: [
    '<code>Future&lt;T&gt;</code> = one value later. Mark the function <code>async</code> and use <code>await</code> to wait without blocking the UI.',
    'Errors: wrap awaits in <code>try { } on SocketException { } catch (e, st) { } finally { }</code>. An un-awaited Future that fails becomes an uncaught error.',
    'Parallel: <code>await Future.wait([a(), b()])</code>, or with records <code>final (u, o) = await (loadUser(), loadOrders()).wait;</code>.',
    'Timeouts: <code>await api.get().timeout(const Duration(seconds: 10))</code> throws <code>TimeoutException</code>.',
    '<code>Stream&lt;T&gt;</code> = many values over time (socket messages, location, Firestore snapshots). Listen with <code>stream.listen</code> (cancel the subscription in dispose) or <code>await for</code>, or show with <code>StreamBuilder</code>.',
    'In widgets: after an await, the widget may be gone. Check <code>if (!mounted) return;</code> (or <code>context.mounted</code>) before using <code>context</code> or calling <code>setState</code>.'
  ],
  deep: [
    ['Future vs Stream', `<div class="tw"><table><tr><th></th><th>Future</th><th>Stream</th></tr>
      <tr><td>Values</td><td>One (or an error)</td><td>Zero or more, then done</td></tr>
      <tr><td>Examples</td><td>HTTP request, read a file, query DB once</td><td>WebSocket, GPS updates, DB watch, button clicks</td></tr>
      <tr><td>Consume</td><td><code>await</code>, <code>FutureBuilder</code></td><td><code>listen</code>, <code>await for</code>, <code>StreamBuilder</code></td></tr>
      <tr><td>Clean up</td><td>Nothing to cancel (ignore result if disposed)</td><td>Cancel the <code>StreamSubscription</code> in <code>dispose</code></td></tr></table></div>`],
    ['async is not a thread', `<p><code>async</code> does not move work to another thread. Waiting for I/O is free, but heavy CPU work inside an async function still blocks frames. For JSON parsing of large payloads, image processing or encryption, use <code>Isolate.run</code>.</p>`],
    ['FutureBuilder pitfall', `<p>Do not create the Future inside <code>build</code> (<code>FutureBuilder(future: api.load())</code>): every rebuild starts a new request. Create it once in <code>initState</code> and store it, or move loading into your state management layer.</p>`]
  ],
  code: [
    { label: 'Future + errors', lang: 'dart', code: src`
      Future<List<Order>> loadOrders() async {
        try {
          final res = await http
              .get(Uri.parse('https://api.example.com/orders'))
              .timeout(const Duration(seconds: 10));
          if (res.statusCode != 200) throw HttpException('Status \${res.statusCode}');
          final list = jsonDecode(res.body) as List;
          return list.map((j) => Order.fromJson(j as Map<String, dynamic>)).toList();
        } on TimeoutException {
          throw const AppError('The server took too long. Try again.');
        } on SocketException {
          throw const AppError('No internet connection.');
        }
      }

      Future<void> loadDashboard() async {
        final (user, orders) = await (loadUser(), loadOrders()).wait;   // parallel
        print('\${user.name} has \${orders.length} orders');
      }` },
    { label: 'In a widget', lang: 'dart', code: src`
      class _OrdersPageState extends State<OrdersPage> {
        late final Future<List<Order>> _future = loadOrders();   // created once
        StreamSubscription<Position>? _sub;

        @override
        void initState() {
          super.initState();
          _sub = Geolocator.getPositionStream().listen((p) => setState(() => _pos = p));
        }

        @override
        void dispose() { _sub?.cancel(); super.dispose(); }

        Future<void> _pay() async {
          final ok = await paymentService.pay();
          if (!mounted) return;                                 // widget may be gone
          ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(ok ? 'Paid' : 'Failed')));
        }

        Position? _pos;

        @override
        Widget build(BuildContext context) => FutureBuilder<List<Order>>(
              future: _future,
              builder: (context, snap) {
                if (snap.connectionState != ConnectionState.done) return const CircularProgressIndicator();
                if (snap.hasError) return Text('\${snap.error}');
                return OrderList(orders: snap.data ?? const []);
              },
            );
      }` }
  ],
  say: 'I use Futures with async/await and try/catch on specific exceptions, add timeouts to network calls, run independent calls in parallel with Future.wait, use Streams for ongoing data and cancel subscriptions in dispose, and check mounted after every await before touching context.',
  trap: 'Using <code>context</code> after an <code>await</code> without checking <code>mounted</code>. If the user left the screen, you get "Looking up a deactivated widget\'s ancestor is unsafe" or a setState-after-dispose error.',
  tryit: 'Add a 10-second timeout and specific error messages to one network call, then turn off Wi-Fi and check what the user sees.',
  iq: 'What is the difference between a Future and a Stream? Does async/await run code on another thread?',
  quiz: [
    ['Does async move work to a background thread?', ['Yes', 'No, it only lets the isolate do other work while waiting', 'Only on Android', 'Only with await'], 1, 'Use Isolate.run for CPU-heavy work.'],
    ['Where should a FutureBuilder\'s future be created?', ['Inside build', 'Once, e.g. in initState or a state class', 'In dispose', 'Anywhere'], 1, 'Creating it in build restarts the request on every rebuild.'],
    ['What must you do with a StreamSubscription in dispose?', ['Nothing', 'cancel() it', 'await it', 'close the stream'], 1, 'Otherwise it leaks and may call setState after dispose.'],
    ['After await, before using context you should check…', ['context != null', 'mounted', 'hasData', 'isLoading'], 1, 'The widget may have been removed.']
  ],
  res: [['Dart: asynchronous programming', 'https://dart.dev/libraries/async/async-await'], ['Dart: streams', 'https://dart.dev/libraries/async/using-streams'], ['Flutter: fetch data from the internet', 'https://docs.flutter.dev/cookbook/networking/fetch-data']]
});

/* ========== B4. Android basics ========== */
L.push({
  id: 'android-project-basics', module: 'android-basics', title: 'Your first Android project: folders, Gradle, Manifest and Logcat',
  why: 'Before writing screens you need to know where things live: which file sets the app name, where dependencies go, and where to read errors.',
  minutes: 13, level: 'Beginner',
  eli5: 'An Android project is like a house plan. <b>Gradle</b> is the builder who gathers the materials (libraries) and builds the house (the APK). The <b>Manifest</b> is the address card on the door: app name, icon, screens and permissions. <b>Logcat</b> is the house\'s CCTV: it shows what happened when something broke.',
  points: [
    '<code>app/src/main/java</code> (or <code>kotlin</code>) holds your code. <code>app/src/main/res</code> holds resources: layouts, images (drawable, mipmap), text (values/strings.xml), colours and themes.',
    '<code>AndroidManifest.xml</code> lists your Activities, Services, Receivers, the permissions you need, and the app icon and label.',
    '<code>settings.gradle.kts</code> lists modules. <code>app/build.gradle.kts</code> sets <code>applicationId</code>, <code>minSdk</code>, <code>targetSdk</code>, <code>versionCode</code>, <code>versionName</code> and dependencies. <code>gradle/libs.versions.toml</code> (version catalog) keeps library versions in one place.',
    '<b>minSdk</b> = the oldest Android version that can install your app. <b>targetSdk</b> = the newest version you have tested against; Google Play requires a recent one. <b>compileSdk</b> = the SDK you compile with.',
    '<b>versionCode</b> is a whole number that must go up with every Play Store upload. <b>versionName</b> ("1.4.0") is what users see.',
    'Logcat (in Android Studio) shows logs and crash stack traces. Log with <code>Log.d("Tag", "message")</code>; filter by your package name. A crash shows as <code>FATAL EXCEPTION</code> with the line number.',
    'Debug builds are slow and debuggable; release builds are shrunk (R8), optimised and signed. Always test performance on a release build on a real device.'
  ],
  deep: [
    ['Where do I put…?', `<div class="tw"><table><tr><th>Thing</th><th>Location</th></tr>
      <tr><td>A new screen (Activity) or composable</td><td><code>app/src/main/java/your/package/ui/...</code></td></tr>
      <tr><td>App name and all user-facing text</td><td><code>res/values/strings.xml</code> (and <code>values-ar/strings.xml</code> for Arabic, etc.)</td></tr>
      <tr><td>Icons and images</td><td><code>res/drawable</code> (vector XML preferred); launcher icon in <code>res/mipmap</code></td></tr>
      <tr><td>Colours and theme</td><td><code>res/values/colors.xml</code>, <code>themes.xml</code>, or a Compose <code>Theme.kt</code></td></tr>
      <tr><td>A new library</td><td><code>libs.versions.toml</code> + <code>implementation(libs.xyz)</code> in <code>app/build.gradle.kts</code></td></tr>
      <tr><td>A permission</td><td><code>&lt;uses-permission&gt;</code> in <code>AndroidManifest.xml</code> (and ask at runtime if it is dangerous)</td></tr>
      <tr><td>Unit tests / UI tests</td><td><code>src/test</code> / <code>src/androidTest</code></td></tr></table></div>`],
    ['Reading a crash in Logcat', `<ol><li>Filter Logcat to your app and level "Error".</li><li>Find <code>FATAL EXCEPTION: main</code>.</li><li>Read the first line: the exception type and message (for example <code>NullPointerException</code>, <code>IllegalStateException</code>).</li><li>Scroll to the first line that mentions <b>your</b> package: that is usually where to look.</li><li>Look for "Caused by:" further down; the real cause is often the last one.</li></ol>`],
    ['Useful Gradle commands', `<ul><li><code>./gradlew assembleDebug</code>: build a debug APK.</li><li><code>./gradlew bundleRelease</code>: build an AAB for Play.</li><li><code>./gradlew test</code>: run unit tests.</li><li><code>./gradlew app:dependencies</code>: see which library versions you really get.</li></ul>`]
  ],
  code: [
    { label: 'app/build.gradle.kts', lang: 'kotlin', code: src`
      plugins {
          alias(libs.plugins.android.application)
          alias(libs.plugins.kotlin.android)
          alias(libs.plugins.kotlin.compose)
      }

      android {
          namespace = "com.example.shop"
          compileSdk = 35

          defaultConfig {
              applicationId = "com.example.shop"    // unique id on the Play Store; never change after release
              minSdk = 24
              targetSdk = 35
              versionCode = 12                      // +1 for every upload
              versionName = "1.4.0"
          }

          buildTypes {
              release {
                  isMinifyEnabled = true            // R8 shrinks and obfuscates
                  proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
              }
          }
          buildFeatures { compose = true }
      }

      dependencies {
          implementation(libs.androidx.core.ktx)
          implementation(libs.androidx.activity.compose)
          implementation(platform(libs.androidx.compose.bom))
          implementation(libs.androidx.material3)
          testImplementation(libs.junit)
      }` },
    { label: 'AndroidManifest.xml', lang: 'xml', code: src`
      <manifest xmlns:android="http://schemas.android.com/apk/res/android">
          <uses-permission android:name="android.permission.INTERNET" />

          <application
              android:label="@string/app_name"
              android:icon="@mipmap/ic_launcher"
              android:theme="@style/Theme.Shop">
              <activity
                  android:name=".MainActivity"
                  android:exported="true">
                  <intent-filter>
                      <action android:name="android.intent.action.MAIN" />
                      <category android:name="android.intent.category.LAUNCHER" />
                  </intent-filter>
              </activity>
          </application>
      </manifest>` },
    { label: 'Logging', lang: 'kotlin', code: src`
      private const val TAG = "OrdersScreen"

      Log.d(TAG, "Loaded \${orders.size} orders")       // debug
      Log.w(TAG, "Slow response: \${ms} ms")             // warning
      Log.e(TAG, "Failed to load orders", exception)    // error with stack trace

      // Never log tokens, passwords or personal data, even in debug builds.` }
  ],
  say: 'An Android app is configured by the Manifest and Gradle: the Manifest declares components and permissions, Gradle sets the application id, min and target SDK, version code and dependencies. I read crashes in Logcat by finding the FATAL EXCEPTION and the first line in my own package.',
  trap: 'Changing <code>applicationId</code> after release. The Play Store treats it as a brand new app; existing users never get the update.',
  tryit: 'Create a new "Empty Activity" project, change the app name in strings.xml, add a <code>Log.d</code> in <code>onCreate</code>, run it, and find your log in Logcat. Then throw an exception on purpose and read the stack trace.',
  iq: 'What is the difference between minSdk, targetSdk and compileSdk? What is versionCode?',
  quiz: [
    ['Where do you declare a permission like INTERNET?', ['build.gradle', 'AndroidManifest.xml', 'strings.xml', 'MainActivity'], 1, 'Permissions are declared in the Manifest.'],
    ['minSdk means…', ['The newest Android you support', 'The oldest Android that can install the app', 'The SDK you compile with', 'The Play Store version'], 1, 'Devices below minSdk cannot install the app.'],
    ['What must increase with every Play Store upload?', ['versionName', 'versionCode', 'minSdk', 'applicationId'], 1, 'Play rejects an upload with an equal or lower versionCode.'],
    ['Where should user-visible text go?', ['Hard-coded in Kotlin', 'res/values/strings.xml', 'Manifest', 'Gradle'], 1, 'So it can be translated.'],
    ['In a crash stack trace, the most useful line is usually…', ['The very last line', 'The first line in your own package (and the last Caused by)', 'The thread name', 'The timestamp'], 1, 'That is where your code was running.']
  ],
  res: [['Android: projects overview', 'https://developer.android.com/studio/projects'], ['Android: configure your build', 'https://developer.android.com/build'], ['Android: app manifest overview', 'https://developer.android.com/guide/topics/manifest/manifest-intro'], ['Android: Logcat', 'https://developer.android.com/studio/debug/logcat']]
}, {
  id: 'android-components-intents', module: 'android-basics', title: 'The four Android building blocks and Intents',
  why: 'Every Android app is made of Activities, Services, Broadcast Receivers and Content Providers, wired together with Intents. Interviewers ask about them, and you need them for deep links, sharing and background work.',
  minutes: 13, level: 'Beginner',
  eli5: 'An <b>Activity</b> is a room the user can walk into. A <b>Service</b> is a worker in the back who keeps going while the user is in another room. A <b>Broadcast Receiver</b> is a doorbell that rings when something happens. A <b>Content Provider</b> is a shared shelf other apps may read from. An <b>Intent</b> is a note that says "please open this room" or "anyone who can share a photo, please do it".',
  points: [
    '<b>Activity</b>: one screen with a UI and a lifecycle. Modern apps often have a single Activity and many Compose screens or Fragments inside it.',
    '<b>Service</b>: work without a screen. A <b>foreground service</b> shows a notification (music, navigation, live tracking). For most background jobs use <b>WorkManager</b> instead.',
    '<b>BroadcastReceiver</b>: reacts to system or app events (boot completed, an alarm firing). Most implicit broadcasts can no longer be registered in the Manifest; register at runtime when possible.',
    '<b>ContentProvider</b>: shares structured data with other apps (contacts, media). <code>FileProvider</code> is the one you will use most, to share files safely.',
    '<b>Explicit Intent</b> names the exact class: <code>Intent(this, DetailActivity::class.java)</code>. <b>Implicit Intent</b> names an action and lets the system find an app: share, open a URL, dial a number.',
    'Pass small data with <code>putExtra</code> (ids, not big objects). For results, use the Activity Result API: <code>registerForActivityResult</code>.',
    '<code>android:exported="true"</code> means other apps can start that component. Only export what must be public (the launcher Activity, deep-link handlers).'
  ],
  deep: [
    ['Which component for which job?', `<div class="tw"><table><tr><th>Job</th><th>Use</th></tr>
      <tr><td>A screen</td><td>Activity (or a Compose destination inside one Activity)</td></tr>
      <tr><td>Upload photos even if the app closes, sync every 6 hours</td><td>WorkManager</td></tr>
      <tr><td>Music playing, turn-by-turn navigation, live delivery tracking the user can see</td><td>Foreground Service with a notification</td></tr>
      <tr><td>React to a scheduled alarm or the phone restarting</td><td>BroadcastReceiver</td></tr>
      <tr><td>Share a file with another app</td><td>FileProvider + implicit Intent</td></tr>
      <tr><td>Open your app from a link</td><td>Activity with an intent-filter (deep link / App Link)</td></tr></table></div>`],
    ['Why pass ids, not objects', `<p>Intent extras go through the system (Binder) and have a size limit of about 1 MB shared across the transaction. Passing a big list can crash with <code>TransactionTooLargeException</code>. Pass the id and load the data on the next screen from your repository or database.</p>`]
  ],
  code: [
    { label: 'Explicit and implicit', lang: 'kotlin', code: src`
      // Open our own detail screen
      val intent = Intent(this, OrderDetailActivity::class.java).apply {
          putExtra("orderId", order.id)
      }
      startActivity(intent)

      // In OrderDetailActivity
      val orderId = intent.getStringExtra("orderId") ?: return finish()

      // Share text with any app that can
      val share = Intent(Intent.ACTION_SEND).apply {
          type = "text/plain"
          putExtra(Intent.EXTRA_TEXT, "Check out this product: https://example.com/p/42")
      }
      startActivity(Intent.createChooser(share, "Share via"))

      // Open the dialer (no permission needed)
      startActivity(Intent(Intent.ACTION_DIAL, Uri.parse("tel:+971500000000")))` },
    { label: 'Activity Result API', lang: 'kotlin', code: src`
      class ProfileActivity : ComponentActivity() {
          private val pickImage = registerForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
              if (uri != null) showAvatar(uri)
          }

          fun onChangePhotoClicked() {
              pickImage.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
          }
      }` }
  ],
  say: 'Android has four components: Activities for screens, Services for work without UI, Broadcast Receivers for events, and Content Providers for sharing data. They talk through Intents: explicit for my own screens, implicit to let other apps handle an action. I pass ids rather than large objects and only export components that must be public.',
  trap: 'Putting a large list or bitmap in Intent extras or a saved-state Bundle. It works with test data and crashes with <code>TransactionTooLargeException</code> for real users.',
  tryit: 'Add a "Share" button that sends a product link with an implicit Intent, and a photo picker using <code>PickVisualMedia</code>.',
  iq: 'Name the four Android components. What is the difference between an explicit and an implicit Intent?',
  quiz: [
    ['Which component runs work the user can see continuing, like music?', ['Activity', 'Foreground Service', 'ContentProvider', 'BroadcastReceiver'], 1, 'Foreground services must show a notification.'],
    ['Intent(Intent.ACTION_SEND) without a class name is…', ['Explicit', 'Implicit', 'Broadcast', 'Invalid'], 1, 'The system finds apps that can handle the action.'],
    ['Best way to sync data every few hours, even after reboot?', ['A Service in a loop', 'WorkManager', 'A Thread', 'BroadcastReceiver only'], 1, 'WorkManager is the recommended API for deferrable background work.'],
    ['What should you pass between screens?', ['The whole object list', 'Small values like an id', 'A Bitmap', 'The database'], 1, 'Load the data again on the next screen.']
  ],
  res: [['Android: app fundamentals', 'https://developer.android.com/guide/components/fundamentals'], ['Android: intents and intent filters', 'https://developer.android.com/guide/components/intents-filters'], ['Android: Activity Result API', 'https://developer.android.com/training/basics/intents/result']]
}, {
  id: 'android-ui-basics', module: 'android-basics', title: 'Android UI basics: XML Views vs Jetpack Compose, layouts, dp and sp',
  why: 'You will meet both XML layouts (older apps) and Compose (new apps). Knowing the basic building blocks of each, and the units, lets you build screens that look right on every phone.',
  minutes: 15, level: 'Beginner',
  eli5: '<b>XML Views</b> are like building with furniture you describe on paper and then fetch by name. <b>Compose</b> is like describing the room in Kotlin: "a column with a title and a button", and the room redraws itself when the data changes.',
  points: [
    '<b>Compose</b> (recommended for new code): UI is Kotlin functions marked <code>@Composable</code>. When state changes, Compose re-runs the affected functions ("recomposition").',
    'Compose layouts: <code>Column</code> (vertical), <code>Row</code> (horizontal), <code>Box</code> (stack on top), <code>LazyColumn</code> (long lists), <code>Scaffold</code> (top bar, content, FAB).',
    '<b>Modifier</b> sets size, padding, click, background. <b>Order matters</b>: <code>padding(16.dp).background(Red)</code> differs from <code>background(Red).padding(16.dp)</code>.',
    '<b>XML Views</b>: <code>ConstraintLayout</code> for complex screens, <code>LinearLayout</code> for simple rows/columns, <code>FrameLayout</code> for stacking, <code>RecyclerView</code> for lists. Access views with View Binding, not <code>findViewById</code>.',
    'Units: <b>dp</b> (density-independent pixels) for sizes and spacing; <b>sp</b> for text, because it also follows the user\'s font size setting. Never use raw px.',
    'Touch targets should be at least <b>48dp</b>. Give images and icon buttons a <code>contentDescription</code> for screen readers.',
    'Compose and Views can live together: <code>ComposeView</code> inside XML, <code>AndroidView</code> inside Compose. That is how teams migrate screen by screen.'
  ],
  deep: [
    ['Compose vs XML: which one?', `<div class="tw"><table><tr><th></th><th>Jetpack Compose</th><th>XML Views</th></tr>
      <tr><td>New project</td><td>Yes, the recommended default</td><td>Only if the team or a library requires it</td></tr>
      <tr><td>How UI updates</td><td>Change state, UI redraws itself</td><td>You find the view and set its text/visibility by hand</td></tr>
      <tr><td>Lists</td><td><code>LazyColumn</code>, a few lines</td><td><code>RecyclerView</code> + Adapter + ViewHolder + DiffUtil</td></tr>
      <tr><td>Previews</td><td><code>@Preview</code> functions</td><td>Layout editor</td></tr>
      <tr><td>Where you meet it</td><td>New apps, new screens</td><td>Most apps written before about 2022</td></tr></table></div>`],
    ['XML layout to Compose cheat sheet', `<div class="tw"><table><tr><th>XML</th><th>Compose</th></tr>
      <tr><td>LinearLayout vertical</td><td>Column</td></tr><tr><td>LinearLayout horizontal</td><td>Row</td></tr>
      <tr><td>FrameLayout</td><td>Box</td></tr><tr><td>RecyclerView</td><td>LazyColumn / LazyRow / LazyVerticalGrid</td></tr>
      <tr><td>TextView</td><td>Text</td></tr><tr><td>EditText</td><td>TextField / OutlinedTextField</td></tr>
      <tr><td>ImageView</td><td>Image (or AsyncImage from Coil for URLs)</td></tr>
      <tr><td>layout_weight="1"</td><td>Modifier.weight(1f)</td></tr>
      <tr><td>visibility="gone"</td><td>Simply do not call the composable (<code>if (show) { ... }</code>)</td></tr></table></div>`],
    ['Common layout mistakes', `<ul><li>Fixed heights for text containers: text gets cut off when the user picks a large font. Use <code>wrapContent</code> / let Compose measure.</li>
      <li>Hard-coded <code>left/right</code>: use <code>start/end</code> so Arabic and Hebrew mirror correctly.</li>
      <li>Forgetting system bars: apps targeting Android 15 are drawn edge to edge, so add insets padding (<code>Scaffold</code> gives you <code>innerPadding</code>).</li></ul>`]
  ],
  code: [
    { label: 'Compose', lang: 'kotlin', code: src`
      @Composable
      fun ProductCard(product: Product, onAddToCart: () -> Unit, modifier: Modifier = Modifier) {
          Card(modifier = modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp)) {
              Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                  AsyncImage(
                      model = product.imageUrl,
                      contentDescription = product.name,
                      modifier = Modifier.size(64.dp).clip(RoundedCornerShape(8.dp))
                  )
                  Spacer(Modifier.width(12.dp))
                  Column(Modifier.weight(1f)) {                  // takes remaining width
                      Text(product.name, style = MaterialTheme.typography.titleMedium, maxLines = 2, overflow = TextOverflow.Ellipsis)
                      Text(product.priceLabel, style = MaterialTheme.typography.bodyMedium)
                  }
                  IconButton(onClick = onAddToCart) {            // 48dp touch target by default
                      Icon(Icons.Default.AddShoppingCart, contentDescription = "Add to cart")
                  }
              }
          }
      }

      @Preview(showBackground = true)
      @Composable
      fun ProductCardPreview() = ProductCard(Product.sample, onAddToCart = {})` },
    { label: 'XML + View Binding', lang: 'xml', code: src`
      <!-- res/layout/item_product.xml -->
      <androidx.constraintlayout.widget.ConstraintLayout
          xmlns:android="http://schemas.android.com/apk/res/android"
          xmlns:app="http://schemas.android.com/apk/res-auto"
          android:layout_width="match_parent"
          android:layout_height="wrap_content"
          android:padding="16dp">

          <ImageView android:id="@+id/image"
              android:layout_width="64dp" android:layout_height="64dp"
              android:contentDescription="@string/product_image"
              app:layout_constraintStart_toStartOf="parent"
              app:layout_constraintTop_toTopOf="parent" />

          <TextView android:id="@+id/name"
              android:layout_width="0dp" android:layout_height="wrap_content"
              android:layout_marginStart="12dp"
              android:textSize="16sp"
              app:layout_constraintStart_toEndOf="@id/image"
              app:layout_constraintEnd_toEndOf="parent"
              app:layout_constraintTop_toTopOf="@id/image" />
      </androidx.constraintlayout.widget.ConstraintLayout>

      <!-- In Kotlin: val b = ItemProductBinding.inflate(inflater, parent, false); b.name.text = product.name -->` }
  ],
  say: 'For new screens I use Jetpack Compose with Column, Row, Box and LazyColumn, keeping Modifier order in mind; in older code I use ConstraintLayout with View Binding. I size things in dp, text in sp, keep touch targets at least 48dp, use start and end for RTL, and add content descriptions.',
  trap: 'Setting text size in <code>dp</code>. It ignores the user\'s font size setting, which hurts people with low vision and can fail accessibility reviews.',
  tryit: 'Build the same product card twice, in XML and in Compose. Then set the phone\'s font size to the largest value and fix anything that gets cut off.',
  iq: 'What is the difference between dp and sp? How does Compose update the UI compared to XML Views?',
  quiz: [
    ['Which unit should text sizes use?', ['px', 'dp', 'sp', 'pt'], 2, 'sp respects the user\'s font scale.'],
    ['Compose equivalent of a vertical LinearLayout?', ['Row', 'Column', 'Box', 'Surface'], 1, 'Column stacks children vertically.'],
    ['Modifier.padding(16.dp).background(Red) vs background(Red).padding(16.dp)?', ['Identical', 'Different: order decides whether the padding is coloured', 'Second is invalid', 'First is invalid'], 1, 'Modifiers apply in order.'],
    ['Minimum recommended touch target?', ['24dp', '32dp', '48dp', '64dp'], 2, 'Android accessibility guidance says 48dp.'],
    ['How do you hide a composable?', ['visibility = GONE', 'Do not call it (if/else)', 'alpha = 0 always', 'remove()'], 1, 'Compose UI is just function calls.']
  ],
  res: [['Android: Compose tutorial', 'https://developer.android.com/develop/ui/compose/tutorial'], ['Android: Compose layout basics', 'https://developer.android.com/develop/ui/compose/layouts/basics'], ['Android: Compose modifiers', 'https://developer.android.com/develop/ui/compose/modifiers'], ['Android: ConstraintLayout', 'https://developer.android.com/develop/ui/views/layout/constraint-layout']]
}, {
  id: 'android-compose-state', module: 'android-basics', title: 'State in Compose and ViewModel basics',
  why: 'The most common beginner bug in Compose is "I changed the value but the screen did not update". This lesson explains why and how state should flow.',
  minutes: 14, level: 'Beginner',
  eli5: 'Compose only redraws when it is told a value changed. <code>mutableStateOf</code> is a value with a bell attached: when it changes, the bell rings and the screen redraws. <code>remember</code> stops the value being reset every time the screen redraws.',
  points: [
    '<code>var count by remember { mutableStateOf(0) }</code>: state that survives recomposition. A plain <code>var count = 0</code> inside a composable resets on every redraw.',
    '<code>rememberSaveable</code> also survives rotation and process death (for small values: text in a field, a selected tab).',
    '<b>State hoisting</b>: make composables take <code>value</code> and <code>onValueChange</code> instead of owning state. The parent decides; the child just shows and reports.',
    '<b>ViewModel</b> holds screen state and survives rotation. Expose a <code>StateFlow&lt;UiState&gt;</code>; the screen collects it with <code>collectAsStateWithLifecycle()</code>.',
    'Data flows <b>down</b> (state), events flow <b>up</b> (callbacks). This is called unidirectional data flow (UDF).',
    'Use immutable data classes for state and update with <code>copy</code>. Mutating a list inside state in place does not trigger recomposition.',
    'Side effects (start a request, show a snackbar) go in <code>LaunchedEffect</code> or in the ViewModel, never directly in the composable body.'
  ],
  deep: [
    ['Where should this state live?', `<div class="tw"><table><tr><th>State</th><th>Where</th></tr>
      <tr><td>Is this dropdown open? Animation progress</td><td><code>remember</code> in the composable</td></tr>
      <tr><td>Text typed in a search box, selected tab</td><td><code>rememberSaveable</code> or the ViewModel</td></tr>
      <tr><td>Data from the API or database, loading and error</td><td>ViewModel (<code>StateFlow</code>)</td></tr>
      <tr><td>Logged-in user, cart shared across screens</td><td>A repository or shared state holder, injected into ViewModels</td></tr>
      <tr><td>Settings that must survive app restarts</td><td>DataStore / database</td></tr></table></div>`],
    ['Why ViewModel and not just remember?', `<p><code>remember</code> is lost when the Activity is recreated (rotation, dark mode switch, language change). A ViewModel survives those configuration changes and is cleared only when the screen is closed for good. It is also easy to unit test because it has no UI code.</p>`]
  ],
  code: [
    { label: 'Local state and hoisting', lang: 'kotlin', code: src`
      @Composable
      fun QuantityStepper(value: Int, onValueChange: (Int) -> Unit) {     // stateless: hoisted
          Row(verticalAlignment = Alignment.CenterVertically) {
              IconButton(onClick = { if (value > 1) onValueChange(value - 1) }) { Icon(Icons.Default.Remove, "Less") }
              Text("$value", style = MaterialTheme.typography.titleMedium)
              IconButton(onClick = { onValueChange(value + 1) }) { Icon(Icons.Default.Add, "More") }
          }
      }

      @Composable
      fun ProductScreen() {
          var qty by rememberSaveable { mutableIntStateOf(1) }          // survives rotation
          QuantityStepper(value = qty, onValueChange = { qty = it })
      }` },
    { label: 'ViewModel + StateFlow', lang: 'kotlin', code: src`
      data class OrdersUiState(
          val loading: Boolean = false,
          val orders: List<Order> = emptyList(),
          val error: String? = null
      )

      class OrdersViewModel(private val repo: OrderRepository) : ViewModel() {
          private val _state = MutableStateFlow(OrdersUiState())
          val state: StateFlow<OrdersUiState> = _state.asStateFlow()

          init { load() }

          fun load() = viewModelScope.launch {
              _state.update { it.copy(loading = true, error = null) }
              runCatching { repo.fetchOrders() }
                  .onSuccess { list -> _state.update { it.copy(loading = false, orders = list) } }
                  .onFailure { e -> _state.update { it.copy(loading = false, error = e.message ?: "Something went wrong") } }
          }
      }

      @Composable
      fun OrdersScreen(vm: OrdersViewModel = viewModel()) {
          val state by vm.state.collectAsStateWithLifecycle()
          when {
              state.loading -> CircularProgressIndicator()
              state.error != null -> ErrorView(state.error!!, onRetry = vm::load)
              else -> LazyColumn { items(state.orders, key = { it.id }) { OrderRow(it) } }
          }
      }` }
  ],
  say: 'In Compose I keep small UI state with remember or rememberSaveable, hoist state so components are stateless, and keep screen data in a ViewModel exposing an immutable StateFlow that the UI collects with collectAsStateWithLifecycle. State goes down, events go up.',
  trap: 'Writing <code>var text = ""</code> inside a composable, or changing <code>state.orders.add(x)</code> in place. The screen never updates because Compose was never told anything changed.',
  tryit: 'Build a counter three ways: plain <code>var</code> (broken), <code>remember</code> (lost on rotation), <code>rememberSaveable</code> (works). Rotate the phone each time.',
  iq: 'What is state hoisting? Why use a ViewModel instead of remember for screen data?',
  quiz: [
    ['A plain var inside a composable…', ['Keeps its value', 'Resets on every recomposition', 'Survives rotation', 'Is a StateFlow'], 1, 'Use remember { mutableStateOf() }.'],
    ['Which survives rotation?', ['remember', 'rememberSaveable', 'A local var', 'LaunchedEffect'], 1, 'rememberSaveable stores into saved state.'],
    ['In UDF, events flow…', ['Down', 'Up', 'Sideways', 'Nowhere'], 1, 'Children call callbacks; parents update state.'],
    ['How should the UI read a ViewModel StateFlow?', ['collectAsStateWithLifecycle()', 'value only once', 'runBlocking', 'LiveData only'], 0, 'It stops collecting when the screen is not visible.']
  ],
  res: [['Android: state in Compose', 'https://developer.android.com/develop/ui/compose/state'], ['Android: where to hoist state', 'https://developer.android.com/develop/ui/compose/state-hoisting'], ['Android: ViewModel overview', 'https://developer.android.com/topic/libraries/architecture/viewmodel']]
}, {
  id: 'android-navigation-lists', module: 'android-basics', title: 'Navigation between screens and showing lists',
  why: 'Almost every app is "a list, tap an item, see details". This lesson covers Navigation Compose, passing ids, LazyColumn and RecyclerView.',
  minutes: 14, level: 'Beginner',
  eli5: 'Navigation is a stack of cards. Opening a screen puts a card on top; Back takes it off. A list only draws the rows you can see, and reuses rows as you scroll, like a conveyor belt.',
  points: [
    '<b>Navigation Compose</b>: a <code>NavHost</code> with routes. <code>navController.navigate(...)</code> pushes; <code>popBackStack()</code> goes back. Newer versions support type-safe routes with <code>@Serializable</code> classes.',
    'Pass only ids between screens. The detail screen\'s ViewModel reads the id from <code>SavedStateHandle</code> and loads the item.',
    'Avoid duplicate screens on double tap with <code>launchSingleTop = true</code>; clear the login screen from the stack with <code>popUpTo(...) { inclusive = true }</code>.',
    '<b>LazyColumn</b> draws only visible items. Always pass a stable <code>key</code> (the item id) so rows keep their state and animations when the list changes.',
    '<b>RecyclerView</b> (Views): Adapter + ViewHolder, and <code>ListAdapter</code> with <code>DiffUtil</code> so only changed rows redraw. Never call <code>notifyDataSetChanged()</code> for small changes.',
    'Long lists from an API: load pages (Paging 3) instead of everything at once. Show loading, empty and error states.'
  ],
  deep: [
    ['Which list widget?', `<div class="tw"><table><tr><th>Need</th><th>Compose</th><th>Views</th></tr>
      <tr><td>A few fixed items (settings)</td><td><code>Column</code> with <code>verticalScroll</code></td><td>LinearLayout in ScrollView</td></tr>
      <tr><td>Long or unknown-length list</td><td><code>LazyColumn</code></td><td><code>RecyclerView</code></td></tr>
      <tr><td>Grid of products/photos</td><td><code>LazyVerticalGrid</code></td><td>RecyclerView + GridLayoutManager</td></tr>
      <tr><td>Horizontal carousel</td><td><code>LazyRow</code> / <code>HorizontalPager</code></td><td>RecyclerView horizontal / ViewPager2</td></tr>
      <tr><td>Endless feed from server</td><td>Paging 3 + <code>collectAsLazyPagingItems</code></td><td>Paging 3 + PagingDataAdapter</td></tr></table></div>`],
    ['Back stack recipes', `<ul><li>After login, go home and remove login: <code>navigate("home") { popUpTo("login") { inclusive = true } }</code>.</li>
      <li>Bottom navigation tabs: <code>popUpTo(startDestination) { saveState = true }</code>, <code>launchSingleTop = true</code>, <code>restoreState = true</code>.</li>
      <li>Return a result to the previous screen: write to <code>previousBackStackEntry?.savedStateHandle</code>.</li></ul>`]
  ],
  code: [
    { label: 'Navigation Compose', lang: 'kotlin', code: src`
      @Serializable object OrdersRoute
      @Serializable data class OrderDetailRoute(val orderId: String)

      @Composable
      fun AppNavHost(nav: NavHostController = rememberNavController()) {
          NavHost(nav, startDestination = OrdersRoute) {
              composable<OrdersRoute> {
                  OrdersScreen(onOrderClick = { id -> nav.navigate(OrderDetailRoute(id)) { launchSingleTop = true } })
              }
              composable<OrderDetailRoute> {
                  OrderDetailScreen(onBack = { nav.popBackStack() })
              }
          }
      }

      class OrderDetailViewModel(savedState: SavedStateHandle, repo: OrderRepository) : ViewModel() {
          private val route = savedState.toRoute<OrderDetailRoute>()
          val order = repo.observeOrder(route.orderId)
              .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), null)
      }` },
    { label: 'LazyColumn', lang: 'kotlin', code: src`
      @Composable
      fun OrderList(orders: List<Order>, onClick: (String) -> Unit) {
          if (orders.isEmpty()) { EmptyState("No orders yet"); return }
          LazyColumn(contentPadding = PaddingValues(vertical = 8.dp)) {
              items(orders, key = { it.id }) { order ->            // stable key
                  OrderRow(order, Modifier.clickable { onClick(order.id) })
              }
          }
      }` },
    { label: 'RecyclerView + DiffUtil', lang: 'kotlin', code: src`
      class OrderAdapter(private val onClick: (Order) -> Unit) :
          ListAdapter<Order, OrderAdapter.VH>(Diff) {

          object Diff : DiffUtil.ItemCallback<Order>() {
              override fun areItemsTheSame(a: Order, b: Order) = a.id == b.id
              override fun areContentsTheSame(a: Order, b: Order) = a == b
          }

          class VH(val b: ItemOrderBinding) : RecyclerView.ViewHolder(b.root)

          override fun onCreateViewHolder(parent: ViewGroup, type: Int) =
              VH(ItemOrderBinding.inflate(LayoutInflater.from(parent.context), parent, false))

          override fun onBindViewHolder(h: VH, pos: Int) {
              val o = getItem(pos)
              h.b.title.text = o.id
              h.b.root.setOnClickListener { onClick(o) }
          }
      }
      // adapter.submitList(newOrders)   // DiffUtil works out what changed` }
  ],
  say: 'I use Navigation Compose with type-safe routes and pass only ids, letting the next screen\'s ViewModel load the data from SavedStateHandle. For lists I use LazyColumn with stable keys, or RecyclerView with ListAdapter and DiffUtil in View-based code, and Paging for long server lists.',
  trap: 'Leaving out <code>key</code> in LazyColumn. When an item is inserted at the top, the rows below keep the wrong state (a checked box moves to another item).',
  tryit: 'Build a list screen and a detail screen. Pass the id, rotate on the detail screen, press Back, and check the list keeps its scroll position.',
  iq: 'How do you pass data between screens in Navigation Compose? Why does LazyColumn need keys?',
  quiz: [
    ['What should you pass to a detail screen?', ['The full object', 'The id', 'A Bitmap', 'The ViewModel'], 1, 'Load the data there from the repository.'],
    ['RecyclerView: which helper calculates what changed between two lists?', ['LayoutManager', 'DiffUtil', 'ViewHolder', 'notifyDataSetChanged'], 1, 'ListAdapter uses DiffUtil.'],
    ['Remove the login screen when going home after login with…', ['finish only', 'popUpTo(login) { inclusive = true }', 'launchSingleTop', 'clearTask in Compose'], 1, 'popUpTo with inclusive removes it.'],
    ['LazyColumn draws…', ['All items at once', 'Only visible items (plus a few)', 'Only the first 10', 'Items on a background thread'], 1, 'That is why it handles long lists.']
  ],
  res: [['Android: navigation with Compose', 'https://developer.android.com/develop/ui/compose/navigation'], ['Android: lists in Compose', 'https://developer.android.com/develop/ui/compose/lists'], ['Android: RecyclerView', 'https://developer.android.com/develop/ui/views/layout/recyclerview'], ['Android: Paging library', 'https://developer.android.com/topic/libraries/architecture/paging/v3-overview']]
}, {
  id: 'android-resources-themes', module: 'android-basics', title: 'Resources, themes and dark mode on Android',
  why: 'Text, colours, sizes and images belong in resources so the app can be translated, themed and adapted to dark mode and tablets without code changes.',
  minutes: 11, level: 'Beginner',
  eli5: 'Resources are labelled drawers. The app asks for "the greeting text" and Android opens the right drawer for the user\'s language, screen size or dark mode.',
  points: [
    'Strings in <code>res/values/strings.xml</code>; translations in <code>values-ar</code>, <code>values-hi</code> and so on. Use placeholders: <code>&lt;string name="hello"&gt;Hello, %1$s&lt;/string&gt;</code>.',
    'Plurals: <code>&lt;plurals&gt;</code> with <code>one</code>, <code>other</code> (and more for some languages). Never build "1 items" by hand.',
    '<b>Qualifiers</b> pick the right folder automatically: <code>-night</code> (dark mode), <code>-ar</code> (language), <code>-sw600dp</code> (tablets), <code>-v31</code> (Android 12+).',
    'Images: prefer <b>vector drawables</b> (sharp at any size). For photos, ship WebP and let image libraries (Coil, Glide) handle network images.',
    '<b>Material 3</b> theme: define a colour scheme, typography and shapes once. In Compose read them with <code>MaterialTheme.colorScheme.primary</code>, never hard-code hex colours in screens.',
    'Dark mode: provide a dark colour scheme; Android 12+ can use the wallpaper\'s colours (dynamic colour).',
    'In Compose: <code>stringResource(R.string.hello, name)</code>, <code>pluralStringResource(...)</code>, <code>painterResource(R.drawable.logo)</code>.'
  ],
  deep: [
    ['Which resource folder?', `<div class="tw"><table><tr><th>Folder</th><th>Used when</th></tr>
      <tr><td><code>values/</code></td><td>Default for all devices</td></tr>
      <tr><td><code>values-night/</code></td><td>Dark mode is on</td></tr>
      <tr><td><code>values-ar/</code></td><td>Language is Arabic</td></tr>
      <tr><td><code>values-sw600dp/</code></td><td>Smallest width is at least 600dp (most tablets)</td></tr>
      <tr><td><code>drawable-night/</code></td><td>Dark-mode version of an image</td></tr>
      <tr><td><code>mipmap-anydpi-v26/</code></td><td>Adaptive launcher icons</td></tr></table></div>`]
  ],
  code: [
    { label: 'strings.xml', lang: 'xml', code: src`
      <resources>
          <string name="app_name">Shop</string>
          <string name="welcome">Welcome back, %1$s!</string>
          <plurals name="items_in_cart">
              <item quantity="one">%d item in your cart</item>
              <item quantity="other">%d items in your cart</item>
          </plurals>
      </resources>` },
    { label: 'Compose theme', lang: 'kotlin', code: src`
      private val LightColors = lightColorScheme(primary = Color(0xFF1565C0), secondary = Color(0xFF00897B))
      private val DarkColors = darkColorScheme(primary = Color(0xFF90CAF9), secondary = Color(0xFF80CBC4))

      @Composable
      fun ShopTheme(dark: Boolean = isSystemInDarkTheme(), content: @Composable () -> Unit) {
          val context = LocalContext.current
          val colors = when {
              Build.VERSION.SDK_INT >= Build.VERSION_CODES.S ->
                  if (dark) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
              dark -> DarkColors
              else -> LightColors
          }
          MaterialTheme(colorScheme = colors, typography = Typography(), content = content)
      }

      @Composable
      fun CartHeader(name: String, count: Int) {
          Column {
              Text(stringResource(R.string.welcome, name), color = MaterialTheme.colorScheme.primary)
              Text(pluralStringResource(R.plurals.items_in_cart, count, count))
          }
      }` }
  ],
  say: 'I keep text, colours and images in resources so Android picks the right one by language, dark mode or screen size using qualifiers. I use plurals instead of string concatenation, vector drawables for icons, and a Material 3 theme so screens read colours from the theme rather than hard-coded values.',
  trap: 'Hard-coding <code>Color.White</code> backgrounds and <code>Color.Black</code> text: the screen looks broken in dark mode.',
  tryit: 'Move every hard-coded string on one screen into strings.xml, add an Arabic translation, switch the emulator to Arabic and dark mode, and fix what looks wrong.',
  iq: 'How does Android choose between values/ and values-night/? How do you handle "1 item" vs "2 items"?',
  quiz: [
    ['Dark-mode colours go in…', ['values-dark', 'values-night', 'values-black', 'colors-dark'], 1, 'The night qualifier.'],
    ['Best format for icons?', ['PNG at one size', 'Vector drawable', 'JPEG', 'GIF'], 1, 'Vectors stay sharp at every density.'],
    ['"%d items" for every count is wrong because…', ['It is slow', 'Languages have different plural rules', 'It crashes', 'It is not allowed'], 1, 'Use plurals resources.'],
    ['In Compose, read a colour with…', ['Color.Blue', 'MaterialTheme.colorScheme.primary', 'R.color.x directly', 'getColor()'], 1, 'So themes and dark mode apply.']
  ],
  res: [['Android: app resources overview', 'https://developer.android.com/guide/topics/resources/providing-resources'], ['Android: string resources and plurals', 'https://developer.android.com/guide/topics/resources/string-resource'], ['Android: Material 3 in Compose', 'https://developer.android.com/develop/ui/compose/designsystems/material3'], ['Android: dark theme', 'https://developer.android.com/develop/ui/views/theming/darktheme']]
});

/* ========== B5. Flutter basics ========== */
L.push({
  id: 'flutter-project-basics', module: 'flutter-basics', title: 'Your first Flutter project: folders, pubspec, hot reload and build modes',
  why: 'Knowing where code, packages, assets and native folders live, and what hot reload can and cannot do, saves hours of confusion in the first weeks.',
  minutes: 12, level: 'Beginner',
  eli5: 'A Flutter project is one Dart app wrapped in small Android and iOS "shells". You write almost everything in <code>lib/</code>; the shells in <code>android/</code> and <code>ios/</code> just launch it. <b>pubspec.yaml</b> is your shopping list of packages and assets.',
  points: [
    '<code>lib/main.dart</code> is the entry point (<code>void main() =&gt; runApp(const MyApp());</code>). Put features in folders such as <code>lib/features/orders/</code>.',
    '<code>pubspec.yaml</code>: app name, version (<code>1.4.0+12</code> means versionName 1.4.0, build number 12), dependencies, dev_dependencies, assets and fonts. Run <code>flutter pub get</code> after editing.',
    '<code>android/</code> and <code>ios/</code> hold native projects: app id, permissions (AndroidManifest.xml, Info.plist), signing, icons. You edit them for permissions and native setup.',
    '<b>Hot reload</b> (r): injects changed code and rebuilds widgets, <b>keeping state</b>. It does <b>not</b> re-run <code>main()</code> or <code>initState()</code>. <b>Hot restart</b> (R): restarts the Dart app and loses state. Native changes need a full rebuild.',
    'Build modes: <b>debug</b> (hot reload, slow, asserts on), <b>profile</b> (for measuring performance), <b>release</b> (fast, small, what users get). Never judge smoothness in debug.',
    '<code>flutter doctor</code> checks your setup. <code>flutter analyze</code> finds problems, <code>dart format .</code> formats, <code>flutter test</code> runs tests.',
    '<code>analysis_options.yaml</code> turns on lints (<code>flutter_lints</code>). Fixing lints early teaches good habits.'
  ],
  deep: [
    ['Hot reload, hot restart or full rebuild?', `<div class="tw"><table><tr><th>You changed…</th><th>Do this</th></tr>
      <tr><td>A widget\'s build method, colours, text, layout</td><td>Hot reload</td></tr>
      <tr><td>Code in <code>initState</code>, <code>main()</code>, a global or static value</td><td>Hot restart</td></tr>
      <tr><td>An enum or a generic type definition</td><td>Hot restart (hot reload often cannot apply it)</td></tr>
      <tr><td>Added a package with native code, edited AndroidManifest.xml, Info.plist, Gradle or Podfile</td><td>Stop and run again (full rebuild)</td></tr>
      <tr><td>Added a new asset to pubspec</td><td>Usually a full restart of <code>flutter run</code></td></tr></table></div>`],
    ['A simple folder structure', `<pre>lib/
        main.dart
        app.dart                 (MaterialApp, theme, routes)
        core/                    (api client, errors, constants, theme)
        features/
          orders/
            data/                (models, repository, API calls)
            presentation/        (screens, widgets, state: cubit/notifier)
        shared/widgets/          (buttons, loaders used everywhere)</pre>
      <p>Group by <b>feature</b> rather than by type (all screens in one folder, all models in another). It scales better as the app grows.</p>`],
    ['Useful commands', `<ul><li><code>flutter create my_app --org com.example</code>: new project with your package prefix.</li>
      <li><code>flutter pub add dio</code>: add a package and update pubspec.</li><li><code>flutter pub outdated</code>: see which packages can be upgraded.</li>
      <li><code>flutter run --release</code>: run a release build on a device.</li><li><code>flutter build appbundle</code> / <code>flutter build ipa</code>: store builds.</li>
      <li><code>flutter clean</code>: delete build caches when something is weird after upgrades.</li></ul>`]
  ],
  code: [
    { label: 'pubspec.yaml', lang: 'yaml', code: src`
      name: shop
      description: A sample shop app
      publish_to: none
      version: 1.4.0+12          # versionName+buildNumber

      environment:
        sdk: ^3.5.0

      dependencies:
        flutter:
          sdk: flutter
        dio: ^5.7.0
        flutter_bloc: ^8.1.6
        intl: any

      dev_dependencies:
        flutter_test:
          sdk: flutter
        flutter_lints: ^5.0.0

      flutter:
        uses-material-design: true
        assets:
          - assets/images/
        fonts:
          - family: Inter
            fonts:
              - asset: assets/fonts/Inter-Regular.ttf
              - asset: assets/fonts/Inter-Bold.ttf
                weight: 700` },
    { label: 'main.dart', lang: 'dart', code: src`
      import 'package:flutter/material.dart';

      void main() {
        WidgetsFlutterBinding.ensureInitialized();   // needed if you await plugins before runApp
        runApp(const ShopApp());
      }

      class ShopApp extends StatelessWidget {
        const ShopApp({super.key});

        @override
        Widget build(BuildContext context) {
          return MaterialApp(
            title: 'Shop',
            debugShowCheckedModeBanner: false,
            theme: ThemeData(colorSchemeSeed: Colors.indigo, useMaterial3: true),
            home: const HomePage(),
          );
        }
      }` }
  ],
  say: 'A Flutter project keeps Dart code in lib, packages and assets in pubspec.yaml, and native config in the android and ios folders. Hot reload keeps state and only rebuilds widgets, hot restart re-runs main and resets state, and native changes need a full rebuild. I always test performance in profile or release mode.',
  trap: 'Changing code in <code>initState</code>, pressing hot reload, and thinking the change did not work. initState only runs again after a hot restart.',
  tryit: 'Create a project, add a counter, press <code>r</code> after changing a colour (count stays), then <code>R</code> (count resets). Then run <code>flutter run --release</code> and compare scrolling smoothness with debug.',
  iq: 'What is the difference between hot reload and hot restart? Why should you not measure performance in debug mode?',
  quiz: [
    ['Hot reload keeps…', ['Nothing', 'App state', 'Only native code', 'Only assets'], 1, 'It rebuilds widgets with the current state.'],
    ['After editing AndroidManifest.xml you need…', ['Hot reload', 'Hot restart', 'A full rebuild', 'Nothing'], 2, 'Native files are compiled into the native shell.'],
    ['In version: 1.4.0+12, what is 12?', ['Minor version', 'Build number (versionCode / CFBundleVersion)', 'SDK version', 'Patch'], 1, 'It must go up for each store upload.'],
    ['Which mode should you use to measure frame times?', ['debug', 'profile', 'test', 'web'], 1, 'Profile mode is close to release but keeps profiling tools.']
  ],
  res: [['Flutter: hot reload', 'https://docs.flutter.dev/tools/hot-reload'], ['Flutter: build modes', 'https://docs.flutter.dev/testing/build-modes'], ['Flutter: using packages', 'https://docs.flutter.dev/packages-and-plugins/using-packages'], ['Dart: pubspec format', 'https://dart.dev/tools/pub/pubspec']]
}, {
  id: 'flutter-widgets-basics', module: 'flutter-basics', title: 'Flutter widgets: Stateless vs Stateful and the widgets you use every day',
  why: 'In Flutter everything on screen is a widget. Knowing the twenty or so everyday widgets, and when a widget needs state, is enough to build most screens.',
  minutes: 14, level: 'Beginner',
  eli5: 'Widgets are LEGO bricks. A <b>StatelessWidget</b> is a printed brick: it always looks the same for the same input. A <b>StatefulWidget</b> is a brick with a small screen on it that can change (a counter, a checkbox).',
  points: [
    'A widget is a light <b>description</b> of part of the UI. Flutter creates new widget objects all the time; that is cheap.',
    '<b>StatelessWidget</b>: everything it shows comes from its constructor (and inherited data like the theme). Use it by default.',
    '<b>StatefulWidget</b>: has a <code>State</code> object that lives across rebuilds. Call <code>setState(() { ... })</code> to change a value and redraw.',
    'Use StatefulWidget for <b>local UI</b> state (a toggle, an animation controller, a text controller). Use a state management tool (Cubit, Riverpod, Provider) for data shared by screens or loaded from the network.',
    'Common widgets: <code>Text</code>, <code>Icon</code>, <code>Image</code>, <code>ElevatedButton</code>/<code>FilledButton</code>/<code>TextButton</code>, <code>TextField</code>, <code>Container</code>, <code>Padding</code>, <code>SizedBox</code>, <code>Card</code>, <code>ListTile</code>, <code>Scaffold</code>, <code>AppBar</code>.',
    'Split big build methods into small widget <b>classes</b> (not helper methods returning widgets). Classes can be <code>const</code> and rebuild on their own.',
    'Add <code>const</code> before widgets that never change: <code>const SizedBox(height: 16)</code>, <code>const Text(\'Orders\')</code>.'
  ],
  deep: [
    ['Which widget for…?', `<div class="tw"><table><tr><th>Need</th><th>Widget</th></tr>
      <tr><td>Page skeleton with app bar, body, FAB, bottom bar</td><td><code>Scaffold</code></td></tr>
      <tr><td>Space between things</td><td><code>SizedBox(height: 16)</code> (lighter than Container)</td></tr>
      <tr><td>Padding only</td><td><code>Padding</code></td></tr>
      <tr><td>Background colour, border, rounded corners</td><td><code>Container</code> / <code>DecoratedBox</code>, or <code>Card</code></td></tr>
      <tr><td>A tappable row with icon, title and subtitle</td><td><code>ListTile</code></td></tr>
      <tr><td>Main action button</td><td><code>FilledButton</code> / <code>ElevatedButton</code>; secondary: <code>OutlinedButton</code>, <code>TextButton</code></td></tr>
      <tr><td>Make anything tappable with ripple</td><td><code>InkWell</code> (inside Material) / <code>GestureDetector</code> (no ripple)</td></tr>
      <tr><td>Image from the internet</td><td><code>Image.network</code> or <code>CachedNetworkImage</code> package</td></tr>
      <tr><td>Loading spinner</td><td><code>CircularProgressIndicator</code></td></tr>
      <tr><td>Short message at the bottom</td><td><code>SnackBar</code> via <code>ScaffoldMessenger</code></td></tr>
      <tr><td>Popup question</td><td><code>showDialog</code> + <code>AlertDialog</code>; options from the bottom: <code>showModalBottomSheet</code></td></tr></table></div>`],
    ['Stateless or Stateful?', `<p>Ask: "Does this widget itself need to remember something that changes while it is on screen?" If no, Stateless. If yes and only this widget cares (is the password visible? which tab is selected here?), Stateful. If other screens care too, or it comes from the server, put it in your state management layer and keep the widget Stateless.</p>`]
  ],
  code: [
    { label: 'Stateless', lang: 'dart', code: src`
      class PriceTag extends StatelessWidget {
        const PriceTag({super.key, required this.amountMinor, this.currency = 'AED'});
        final int amountMinor;
        final String currency;

        @override
        Widget build(BuildContext context) {
          final text = '$currency \${(amountMinor / 100).toStringAsFixed(2)}';
          return Text(text, style: Theme.of(context).textTheme.titleMedium);
        }
      }` },
    { label: 'Stateful', lang: 'dart', code: src`
      class PasswordField extends StatefulWidget {
        const PasswordField({super.key, required this.controller});
        final TextEditingController controller;

        @override
        State<PasswordField> createState() => _PasswordFieldState();
      }

      class _PasswordFieldState extends State<PasswordField> {
        bool _hidden = true;                                   // local UI state

        @override
        Widget build(BuildContext context) {
          return TextField(
            controller: widget.controller,                     // read constructor values via widget.
            obscureText: _hidden,
            decoration: InputDecoration(
              labelText: 'Password',
              suffixIcon: IconButton(
                icon: Icon(_hidden ? Icons.visibility : Icons.visibility_off),
                onPressed: () => setState(() => _hidden = !_hidden),
              ),
            ),
          );
        }
      }` },
    { label: 'A screen', lang: 'dart', code: src`
      class HomePage extends StatelessWidget {
        const HomePage({super.key});

        @override
        Widget build(BuildContext context) {
          return Scaffold(
            appBar: AppBar(title: const Text('Shop')),
            body: ListView(
              padding: const EdgeInsets.all(16),
              children: [
                const Text('Popular'),
                const SizedBox(height: 8),
                Card(
                  child: ListTile(
                    leading: const Icon(Icons.phone_android),
                    title: const Text('Phone'),
                    subtitle: const PriceTag(amountMinor: 129900),
                    trailing: const Icon(Icons.chevron_right),
                    onTap: () => ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Opening...'))),
                  ),
                ),
              ],
            ),
            floatingActionButton: FloatingActionButton(onPressed: () {}, child: const Icon(Icons.add)),
          );
        }
      }` }
  ],
  say: 'Widgets are cheap, immutable descriptions of UI. I default to StatelessWidget, use StatefulWidget only for local UI state like a toggle or a controller, keep shared or server data in a state management layer, split UI into small const widget classes, and use Scaffold, ListTile, SizedBox and the Material buttons as everyday building blocks.',
  trap: 'Splitting UI into methods like <code>Widget _buildHeader()</code> instead of classes. The method\'s widgets always rebuild with the parent and cannot be const.',
  tryit: 'Build a product card with a "favourite" heart that toggles with setState. Then move the favourite state into a Cubit so another screen can show the same heart.',
  iq: 'What is the difference between StatelessWidget and StatefulWidget? Why prefer small widget classes over helper methods?',
  quiz: [
    ['When should a widget be Stateful?', ['Always', 'When it must remember changing local UI state', 'When it uses a theme', 'When it has children'], 1, 'For example a toggle or a controller.'],
    ['What does setState do?', ['Saves to disk', 'Marks the State dirty so build runs again', 'Runs on another thread', 'Pushes a route'], 1, 'The widget rebuilds on the next frame.'],
    ['Lightest widget for vertical space?', ['Container', 'SizedBox', 'Padding', 'Column'], 1, 'SizedBox only sets a size.'],
    ['How do you read a constructor value inside State?', ['this.value', 'widget.value', 'state.value', 'context.value'], 1, 'Through the widget property.'],
    ['Button that shows an ink ripple on any child?', ['GestureDetector', 'InkWell', 'Listener', 'MouseRegion'], 1, 'InkWell needs a Material ancestor.']
  ],
  res: [['Flutter: building user interfaces', 'https://docs.flutter.dev/ui'], ['Flutter: widget catalog', 'https://docs.flutter.dev/ui/widgets'], ['Flutter: adding interactivity', 'https://docs.flutter.dev/ui/interactivity'], ['Flutter API: StatefulWidget', 'https://api.flutter.dev/flutter/widgets/StatefulWidget-class.html']]
}, {
  id: 'flutter-layout-basics', module: 'flutter-basics', title: 'Flutter layout: Row, Column, Expanded, Stack and fixing overflow',
  why: 'The yellow-and-black "RenderFlex overflowed" stripe is the first Flutter error everyone meets. One simple rule about constraints explains it and most other layout surprises.',
  minutes: 15, level: 'Beginner',
  eli5: 'Parents tell children "you can be at most this big". Children pick a size inside that limit. The parent then decides where to put them. If children ask for more room than exists, they spill over the edge: that is the overflow stripe.',
  points: [
    'The rule: <b>constraints go down, sizes go up, the parent sets the position</b>.',
    '<code>Row</code> lays children out horizontally, <code>Column</code> vertically. <code>mainAxisAlignment</code> spaces them along the direction; <code>crossAxisAlignment</code> aligns across it.',
    '<code>Expanded</code> makes a child take the remaining space; <code>Flexible</code> lets it be smaller than that. <code>flex: 2</code> splits space in proportion.',
    'Long text in a Row overflows: wrap the <code>Text</code> in <code>Expanded</code> and set <code>maxLines</code> and <code>overflow: TextOverflow.ellipsis</code>.',
    'A Column taller than the screen overflows: use <code>ListView</code> or <code>SingleChildScrollView</code>. Long lists: <code>ListView.builder</code>, which builds only visible rows.',
    '<code>Stack</code> layers widgets on top of each other; <code>Positioned</code> places a child inside it (badges, overlays on images).',
    '"Unbounded height" errors come from putting a ListView inside a Column without <code>Expanded</code>. Give the list a bounded height.',
    '<code>Wrap</code> flows chips onto the next line; <code>SafeArea</code> avoids notches and system bars.'
  ],
  deep: [
    ['Fixing the most common layout errors', `<div class="tw"><table><tr><th>Error</th><th>Cause</th><th>Fix</th></tr>
      <tr><td>RenderFlex overflowed by N pixels on the right</td><td>Row children wider than the screen (often long text)</td><td>Wrap the text in <code>Expanded</code>/<code>Flexible</code> + ellipsis, or use <code>Wrap</code></td></tr>
      <tr><td>RenderFlex overflowed at the bottom</td><td>Column taller than the screen, often when the keyboard opens</td><td>Use <code>ListView</code>/<code>SingleChildScrollView</code></td></tr>
      <tr><td>Vertical viewport was given unbounded height</td><td>ListView inside a Column</td><td>Wrap the ListView in <code>Expanded</code></td></tr>
      <tr><td>BoxConstraints forces an infinite width</td><td>A widget that wants full width (TextField) inside a Row</td><td>Wrap it in <code>Expanded</code></td></tr>
      <tr><td>Incorrect use of ParentDataWidget</td><td><code>Expanded</code> not directly inside Row/Column/Flex</td><td>Move Expanded to be a direct child</td></tr></table></div>`],
    ['Which layout widget?', `<div class="tw"><table><tr><th>Need</th><th>Use</th></tr>
      <tr><td>Things side by side</td><td><code>Row</code></td></tr><tr><td>Things on top of each other</td><td><code>Column</code></td></tr>
      <tr><td>Layers (badge on an icon, text on an image)</td><td><code>Stack</code> + <code>Positioned</code></td></tr>
      <tr><td>Chips/tags that wrap to the next line</td><td><code>Wrap</code></td></tr>
      <tr><td>Long scrolling list</td><td><code>ListView.builder</code> / <code>ListView.separated</code></td></tr>
      <tr><td>Grid</td><td><code>GridView.builder</code></td></tr>
      <tr><td>Mixed scrolling sections (header + grid + list)</td><td><code>CustomScrollView</code> with slivers</td></tr>
      <tr><td>Different layout for phone vs tablet</td><td><code>LayoutBuilder</code> (see the responsive lesson)</td></tr></table></div>`]
  ],
  code: [
    { label: 'Row with long text', lang: 'dart', code: src`
      Row(
        children: [
          const CircleAvatar(child: Icon(Icons.person)),
          const SizedBox(width: 12),
          Expanded(                                   // takes remaining width
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(user.name, maxLines: 1, overflow: TextOverflow.ellipsis,
                    style: Theme.of(context).textTheme.titleMedium),
                Text(user.email, maxLines: 1, overflow: TextOverflow.ellipsis),
              ],
            ),
          ),
          IconButton(onPressed: onEdit, icon: const Icon(Icons.edit)),
        ],
      )` },
    { label: 'List inside Column', lang: 'dart', code: src`
      Scaffold(
        body: SafeArea(
          child: Column(
            children: [
              const Padding(padding: EdgeInsets.all(16), child: SearchBar()),
              Expanded(                                 // without this: unbounded height error
                child: ListView.builder(
                  itemCount: products.length,
                  itemBuilder: (context, i) => ProductTile(product: products[i]),
                ),
              ),
            ],
          ),
        ),
      )` },
    { label: 'Stack badge', lang: 'dart', code: src`
      Stack(
        clipBehavior: Clip.none,
        children: [
          const Icon(Icons.shopping_cart, size: 28),
          if (count > 0)
            Positioned(
              right: -6, top: -6,
              child: Container(
                padding: const EdgeInsets.all(4),
                decoration: const BoxDecoration(color: Colors.red, shape: BoxShape.circle),
                child: Text('$count', style: const TextStyle(color: Colors.white, fontSize: 10)),
              ),
            ),
        ],
      )` }
  ],
  say: 'Flutter layout follows one rule: constraints go down, sizes go up, and the parent sets the position. I use Row and Column with Expanded for remaining space, ellipsis for long text, ListView.builder for long content, Stack for overlays, and I fix overflow by making content flexible or scrollable rather than hard-coding sizes.',
  trap: 'Fixing an overflow by giving a widget a fixed width that happens to fit your phone. It overflows again on a smaller phone, with larger text, or in another language.',
  tryit: 'Make a Row with an avatar, a very long name and a button. Trigger the overflow, then fix it with Expanded and ellipsis. Test at the largest system font size.',
  iq: 'Explain how constraints work in Flutter. How do you fix "RenderFlex overflowed"?',
  quiz: [
    ['Constraints go…', ['Up', 'Down', 'Sideways', 'Nowhere'], 1, 'Parents pass constraints down; children report sizes up.'],
    ['ListView directly inside a Column causes…', ['Nothing', 'Unbounded height error', 'Overflow on the right', 'A crash on iOS only'], 1, 'Wrap it in Expanded.'],
    ['Expanded must be a direct child of…', ['Container', 'Row, Column or Flex', 'Stack', 'Any widget'], 1, 'Otherwise "Incorrect use of ParentDataWidget".'],
    ['Best widget for tags that should wrap to a new line?', ['Row', 'Wrap', 'Stack', 'ListView'], 1, 'Wrap flows children onto new runs.'],
    ['Long list of 1,000 items should use…', ['Column', 'ListView(children: [...])', 'ListView.builder', 'Stack'], 2, 'Builder creates rows lazily.']
  ],
  res: [['Flutter: understanding constraints', 'https://docs.flutter.dev/ui/layout/constraints'], ['Flutter: layouts', 'https://docs.flutter.dev/ui/layout'], ['Flutter: common Flutter errors', 'https://docs.flutter.dev/testing/common-errors']]
}, {
  id: 'flutter-stateful-lifecycle', module: 'flutter-basics', title: 'StatefulWidget lifecycle: initState, build, didUpdateWidget, dispose',
  why: 'Controllers, streams and timers must be created and cleaned up at the right moment. Getting this wrong causes memory leaks and "setState() called after dispose()" errors.',
  minutes: 12, level: 'Beginner',
  eli5: 'A State object is born (<b>initState</b>), draws itself many times (<b>build</b>), notices when its parent hands it new settings (<b>didUpdateWidget</b>), and finally cleans its room before leaving (<b>dispose</b>).',
  points: [
    '<code>createState</code> → <code>initState</code> (once) → <code>didChangeDependencies</code> → <code>build</code> (many times) → <code>didUpdateWidget</code> (when the parent rebuilds with new values) → <code>deactivate</code> → <code>dispose</code> (once).',
    '<code>initState</code>: create controllers, start listening to streams, start the first load. Do not use <code>context</code> for inherited widgets here (Theme, MediaQuery); use <code>didChangeDependencies</code>.',
    '<code>build</code> must be fast and have no side effects: no network calls, no starting timers. It can run 60+ times a second during animations.',
    '<code>didUpdateWidget(old)</code>: react when the parent passes a new value (for example a new product id: reload).',
    '<code>dispose</code>: dispose every controller (TextEditingController, AnimationController, ScrollController, FocusNode), cancel stream subscriptions and timers.',
    '<code>mounted</code> is true while the State is in the tree. After any <code>await</code>, check it before <code>setState</code> or using <code>context</code>.',
    'App lifecycle (foreground/background) is separate: use <code>AppLifecycleListener</code> or <code>WidgetsBindingObserver</code> to pause a video or refresh data on resume.'
  ],
  deep: [
    ['What goes where?', `<div class="tw"><table><tr><th>Method</th><th>Put here</th><th>Never here</th></tr>
      <tr><td><code>initState</code></td><td>Controllers, subscriptions, first data load</td><td><code>Theme.of(context)</code>, <code>MediaQuery.of(context)</code></td></tr>
      <tr><td><code>didChangeDependencies</code></td><td>Work that depends on inherited widgets (locale, theme)</td><td>Heavy work (it can run more than once)</td></tr>
      <tr><td><code>build</code></td><td>Return widgets from current state</td><td>API calls, setState, creating controllers</td></tr>
      <tr><td><code>didUpdateWidget</code></td><td>Compare <code>oldWidget.id != widget.id</code> and reload</td><td>Unconditional reloads</td></tr>
      <tr><td><code>dispose</code></td><td>dispose(), cancel(), close()</td><td>setState</td></tr></table></div>`]
  ],
  code: [
    { label: 'initState and dispose', lang: 'dart', code: src`
      class _ProductDetailState extends State<ProductDetail> {
        final _qtyController = TextEditingController(text: '1');
        StreamSubscription<int>? _stockSub;
        Timer? _refresh;
        int _stock = 0;

        @override
        void initState() {
          super.initState();
          _load();                                                  // first load
          _stockSub = stockService.watch(widget.productId).listen((s) => setState(() => _stock = s));
          _refresh = Timer.periodic(const Duration(minutes: 1), (_) => _load());
        }

        @override
        void dispose() {
          _qtyController.dispose();                                 // every controller
          _stockSub?.cancel();                                      // every subscription
          _refresh?.cancel();                                       // every timer
          super.dispose();
        }
      }` },
    { label: 'didUpdateWidget and mounted', lang: 'dart', code: src`
      Product? _product;

      @override
      void didUpdateWidget(ProductDetail old) {
        super.didUpdateWidget(old);
        if (old.productId != widget.productId) _load();      // parent passed a new id
      }

      Future<void> _load() async {
        final p = await repo.product(widget.productId);
        if (!mounted) return;                                // screen may be closed
        setState(() => _product = p);
      }

      @override
      Widget build(BuildContext context) => _product == null
          ? const Center(child: CircularProgressIndicator())
          : Text('\${_product!.name}: $_stock in stock');` },
    { label: 'App lifecycle', lang: 'dart', code: src`
      late final AppLifecycleListener _life;

      @override
      void initState() {
        super.initState();
        _life = AppLifecycleListener(
          onResume: () => _load(),            // refresh when the user comes back
          onPause: () => _player.pause(),
        );
      }

      @override
      void dispose() { _life.dispose(); super.dispose(); }` }
  ],
  say: 'I create controllers and subscriptions in initState, keep build pure, react to new parent values in didUpdateWidget, dispose every controller and cancel every subscription and timer in dispose, and check mounted after awaits before calling setState.',
  trap: 'Creating a <code>TextEditingController</code> inside <code>build</code>. Every rebuild makes a new one: the cursor jumps, typed text disappears, and old controllers leak.',
  tryit: 'Add a <code>print</code> to every lifecycle method of a screen, then push it, rotate the device, hot reload and pop it. Note the order.',
  iq: 'Describe the StatefulWidget lifecycle. Where do you create and dispose controllers?',
  quiz: [
    ['Where should you create a TextEditingController?', ['build', 'initState (or as a field)', 'dispose', 'didUpdateWidget'], 1, 'Created once, disposed in dispose.'],
    ['Which method runs when the parent rebuilds with new constructor values?', ['initState', 'didUpdateWidget', 'dispose', 'createState'], 1, 'Compare oldWidget with widget.'],
    ['Why not call Theme.of(context) in initState?', ['It is slow', 'Inherited widgets are not ready to be depended on yet', 'It is deprecated', 'It returns null'], 1, 'Use didChangeDependencies or build.'],
    ['Error "setState() called after dispose()" usually means…', ['A bug in Flutter', 'An async result arrived after the screen closed', 'Too many rebuilds', 'Missing const'], 1, 'Check mounted and cancel subscriptions.']
  ],
  res: [['Flutter API: State class (lifecycle)', 'https://api.flutter.dev/flutter/widgets/State-class.html'], ['Flutter API: AppLifecycleListener', 'https://api.flutter.dev/flutter/widgets/AppLifecycleListener-class.html']]
}, {
  id: 'flutter-navigation-basics', module: 'flutter-basics', title: 'Flutter navigation: Navigator, returning results, and go_router',
  why: 'Moving between screens, getting a value back (a picked address), and supporting deep links are needed in every app.',
  minutes: 12, level: 'Beginner',
  eli5: 'The Navigator is a stack of plates. <code>push</code> adds a plate (a new screen), <code>pop</code> removes the top one. You can even hand a note back when you pop ("the user picked Address 2").',
  points: [
    '<code>Navigator.push(context, MaterialPageRoute(builder: (_) =&gt; DetailPage(id: id)))</code> opens a screen; <code>Navigator.pop(context)</code> closes it.',
    'Get a result: <code>final address = await Navigator.push&lt;Address&gt;(...)</code>; the second screen calls <code>Navigator.pop(context, chosen)</code>. Check for null (the user pressed Back).',
    '<code>pushReplacement</code> replaces the current screen (splash → home). <code>pushAndRemoveUntil(..., (r) =&gt; false)</code> clears everything (logout → login).',
    'For real apps use <b>go_router</b> (maintained by the Flutter team): URL-style routes, deep links, redirects for login, and bottom-tab navigation with <code>StatefulShellRoute</code>.',
    'Pass ids in the route (<code>/orders/42</code>), not whole objects, so deep links and web refresh work.',
    'Handle the Android back button and iOS swipe-back with <code>PopScope</code> (for example "discard changes?").'
  ],
  deep: [
    ['Navigator or go_router?', `<div class="tw"><table><tr><th></th><th>Navigator (push/pop)</th><th>go_router</th></tr>
      <tr><td>Learning and small apps</td><td>Simple and enough</td><td>Slightly more setup</td></tr>
      <tr><td>Deep links / web URLs</td><td>Manual work</td><td>Built in</td></tr>
      <tr><td>Redirect to login when signed out</td><td>Manual checks per screen</td><td>One <code>redirect</code> function</td></tr>
      <tr><td>Bottom tabs that keep their own stacks</td><td>Hard</td><td><code>StatefulShellRoute</code></td></tr></table></div>`]
  ],
  code: [
    { label: 'Navigator', lang: 'dart', code: src`
      // Open and wait for a result
      Future<void> _chooseAddress() async {
        final picked = await Navigator.push<Address>(
          context,
          MaterialPageRoute(builder: (_) => const AddressPickerPage()),
        );
        if (!mounted || picked == null) return;      // user pressed Back
        setState(() => _address = picked);
      }

      // In AddressPickerPage
      ListTile(title: Text(a.label), onTap: () => Navigator.pop(context, a));

      // Logout: clear the whole stack
      Navigator.of(context).pushAndRemoveUntil(
        MaterialPageRoute(builder: (_) => const LoginPage()),
        (route) => false,
      );

      // Ask before leaving with unsaved changes
      PopScope(
        canPop: !_dirty,
        onPopInvokedWithResult: (didPop, _) async {
          if (didPop) return;
          final leave = await confirmDiscard(context);
          if (leave && context.mounted) Navigator.pop(context);
        },
        child: form,
      );` },
    { label: 'go_router', lang: 'dart', code: src`
      final router = GoRouter(
        initialLocation: '/',
        redirect: (context, state) {
          final loggedIn = auth.isLoggedIn;
          final goingToLogin = state.matchedLocation == '/login';
          if (!loggedIn && !goingToLogin) return '/login';
          if (loggedIn && goingToLogin) return '/';
          return null;                                 // no redirect
        },
        refreshListenable: auth,                       // re-check when login state changes
        routes: [
          GoRoute(path: '/', builder: (_, __) => const HomePage()),
          GoRoute(path: '/login', builder: (_, __) => const LoginPage()),
          GoRoute(
            path: '/orders/:id',
            builder: (_, state) => OrderDetailPage(id: state.pathParameters['id']!),
          ),
        ],
      );

      // MaterialApp.router(routerConfig: router)
      // context.push('/orders/42');   context.go('/');   context.pop();` }
  ],
  say: 'For simple flows I use Navigator push and pop, awaiting push to get a result back. For production apps I use go_router for URL-based routes, deep links, login redirects and tab stacks, always pass ids in the route, and use PopScope to confirm leaving unsaved forms.',
  trap: 'Using <code>context</code> after <code>await Navigator.push(...)</code> without checking <code>mounted</code>, or forgetting that the result is null when the user presses Back.',
  tryit: 'Build an address picker that returns the chosen address, then convert the app to go_router with a <code>/orders/:id</code> route and open it from <code>adb shell am start -d</code> as a deep link.',
  iq: 'How do you return data from a screen in Flutter? Why use go_router instead of plain Navigator?',
  quiz: [
    ['How does a screen return a value?', ['return value', 'Navigator.pop(context, value)', 'setState', 'Global variable'], 1, 'The value completes the push Future.'],
    ['Splash → Home without Back going to splash?', ['push', 'pushReplacement', 'pop', 'maybePop'], 1, 'It replaces the current route.'],
    ['Where should a login redirect live with go_router?', ['In every screen', 'The router\'s redirect function', 'main()', 'initState'], 1, 'One central place.'],
    ['await Navigator.push returns null when…', ['Always', 'The user pressed Back without a result', 'Never', 'On iOS only'], 1, 'Always handle null.']
  ],
  res: [['Flutter: navigation and routing', 'https://docs.flutter.dev/ui/navigation'], ['Flutter cookbook: return data from a screen', 'https://docs.flutter.dev/cookbook/navigation/returning-data'], ['go_router package', 'https://pub.dev/packages/go_router']]
}, {
  id: 'flutter-forms-input', module: 'flutter-basics', title: 'Forms and user input: TextField, validation and the keyboard',
  why: 'Login, sign-up, checkout and address forms are in every app. Good validation and keyboard handling are what make them feel professional.',
  minutes: 13, level: 'Beginner',
  eli5: 'A Form is a clipboard with several boxes to fill in. Each box knows its own rule ("must be an email"). When you press Submit, the clipboard asks every box "are you OK?" and shows red messages under the wrong ones.',
  points: [
    '<code>Form</code> + <code>GlobalKey&lt;FormState&gt;</code> + <code>TextFormField(validator: ...)</code>. On submit: <code>if (_formKey.currentState!.validate()) save()</code>.',
    'A validator returns <code>null</code> when valid, or an error message string.',
    '<code>TextEditingController</code> reads and sets text; create in initState, dispose in dispose.',
    'Pick the right keyboard: <code>keyboardType: TextInputType.emailAddress</code>, <code>phone</code>, <code>number</code>. Use <code>textInputAction: TextInputAction.next</code> and <code>autofillHints</code> (email, password, address).',
    'Show errors only after the user has interacted: <code>autovalidateMode: AutovalidateMode.onUserInteraction</code>.',
    'Wrap the form in a scroll view so the keyboard does not cause overflow; dismiss the keyboard with <code>FocusScope.of(context).unfocus()</code>.',
    'Disable the submit button and show a spinner while sending, so users cannot double-submit a payment or order.',
    'Client validation is for convenience only; the server must validate again.'
  ],
  deep: [
    ['Which keyboard and hints?', `<div class="tw"><table><tr><th>Field</th><th>keyboardType</th><th>autofillHints</th></tr>
      <tr><td>Email</td><td><code>emailAddress</code></td><td><code>AutofillHints.email</code></td></tr>
      <tr><td>Password</td><td>default + <code>obscureText: true</code></td><td><code>AutofillHints.password</code> / <code>newPassword</code></td></tr>
      <tr><td>Phone</td><td><code>phone</code></td><td><code>AutofillHints.telephoneNumber</code></td></tr>
      <tr><td>Quantity / OTP</td><td><code>number</code> + <code>FilteringTextInputFormatter.digitsOnly</code></td><td><code>AutofillHints.oneTimeCode</code> for OTP</td></tr>
      <tr><td>Price with decimals</td><td><code>TextInputType.numberWithOptions(decimal: true)</code></td><td>-</td></tr>
      <tr><td>Name / address</td><td><code>name</code> / <code>streetAddress</code></td><td><code>AutofillHints.name</code>, <code>streetAddressLine1</code></td></tr></table></div>`]
  ],
  code: [
    { label: 'Form and fields', lang: 'dart', code: src`
      Form(
        key: _formKey,                                     // GlobalKey<FormState>()
        autovalidateMode: AutovalidateMode.onUserInteraction,
        child: AutofillGroup(
          child: ListView(padding: const EdgeInsets.all(24), children: [
            TextFormField(
              controller: _email,
              decoration: const InputDecoration(labelText: 'Email'),
              keyboardType: TextInputType.emailAddress,
              textInputAction: TextInputAction.next,
              autofillHints: const [AutofillHints.email],
              validator: (v) => (v == null || !v.contains('@')) ? 'Please enter a valid email' : null,
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _password,
              decoration: const InputDecoration(labelText: 'Password'),
              obscureText: true,
              autofillHints: const [AutofillHints.password],
              onFieldSubmitted: (_) => _submit(),
              validator: (v) => (v == null || v.length < 8) ? 'At least 8 characters' : null,
            ),
          ]),
        ),
      )` },
    { label: 'Submit safely', lang: 'dart', code: src`
      bool _sending = false;

      Future<void> _submit() async {
        FocusScope.of(context).unfocus();                       // hide the keyboard
        if (!_formKey.currentState!.validate()) return;          // shows the red messages
        setState(() => _sending = true);
        try {
          await auth.login(_email.text.trim(), _password.text);
        } catch (e) {
          if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Login failed: $e')));
        } finally {
          if (mounted) setState(() => _sending = false);
        }
      }

      // The button: disabled while sending, so a double tap cannot submit twice
      FilledButton(
        onPressed: _sending ? null : _submit,
        child: _sending
            ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(strokeWidth: 2))
            : const Text('Log in'),
      )

      // Remember: dispose _email and _password controllers in dispose()` }
  ],
  say: 'I build forms with Form, a GlobalKey and TextFormField validators that return null or a message, pick the right keyboard type and autofill hints, validate on user interaction, disable the button while submitting to prevent double submits, and still rely on the server to validate.',
  trap: 'Leaving the submit button enabled during the request. A user double-taps "Pay" and two orders are created.',
  tryit: 'Build a sign-up form with name, email, phone and password-confirmation fields. Make "confirm password" check it matches the first password.',
  iq: 'How do you validate a form in Flutter? How do you prevent a double submit?',
  quiz: [
    ['A validator returns what when the input is valid?', ['true', 'null', 'Empty string', '"ok"'], 1, 'Any string is shown as an error.'],
    ['Best way to show errors only after the user types?', ['AutovalidateMode.always', 'AutovalidateMode.onUserInteraction', 'No validator', 'setState'], 1, 'Avoids red errors on an empty new form.'],
    ['How do you stop double submission?', ['Hope', 'Disable the button while the request runs', 'Add a delay', 'Use GestureDetector'], 1, 'onPressed: null disables the button.'],
    ['Is client-side validation enough?', ['Yes', 'No, the server must validate too', 'Only for passwords', 'Only on web'], 1, 'Clients can be bypassed.']
  ],
  res: [['Flutter cookbook: build a form with validation', 'https://docs.flutter.dev/cookbook/forms/validation'], ['Flutter cookbook: text field changes', 'https://docs.flutter.dev/cookbook/forms/text-field-changes'], ['Flutter API: AutofillGroup', 'https://api.flutter.dev/flutter/widgets/AutofillGroup-class.html']]
}, {
  id: 'flutter-http-json', module: 'flutter-basics', title: 'Calling an API in Flutter: http/dio, JSON models and loading states',
  why: 'Most screens load data from a server. Doing it in a clean, testable way, with proper loading, empty and error states, is a core skill.',
  minutes: 14, level: 'Beginner',
  eli5: 'The app sends a letter (request) to the server, waits, and gets a letter back written in JSON. A model class is a translator that turns that JSON letter into a neat Dart object your screens can use.',
  points: [
    '<code>http</code> package: simple GET/POST. <code>dio</code>: interceptors (add auth tokens, log, retry), timeouts, cancel tokens, upload progress. Most production apps use dio.',
    'Decode with <code>jsonDecode(body)</code>, then convert maps into model classes with <code>fromJson</code>. Never pass raw <code>Map&lt;String, dynamic&gt;</code> around the UI.',
    'Write <code>fromJson</code> by hand for a few models, or generate it with <code>json_serializable</code>/<code>freezed</code> for many.',
    'Layers: <b>API client</b> (HTTP) → <b>repository</b> (turns JSON into models, handles errors, maybe caches) → <b>state</b> (Cubit/Notifier) → <b>widgets</b>.',
    'Every data screen has four states: <b>loading</b>, <b>data</b>, <b>empty</b>, <b>error with retry</b>.',
    'Always set timeouts and turn exceptions into friendly messages: no internet, server error, session expired (401).',
    'Big JSON (thousands of items) can be parsed on another isolate: <code>await Isolate.run(() =&gt; parse(body))</code>.'
  ],
  deep: [
    ['http or dio?', `<div class="tw"><table><tr><th>Need</th><th>http</th><th>dio</th></tr>
      <tr><td>A couple of simple requests</td><td>Great</td><td>Fine</td></tr>
      <tr><td>Add the auth token to every request, refresh on 401</td><td>Manual wrapper</td><td>Interceptors</td></tr>
      <tr><td>Upload progress, cancel a request</td><td>Limited</td><td>Built in</td></tr>
      <tr><td>Global timeouts and base URL</td><td>Manual</td><td><code>BaseOptions</code></td></tr></table></div>`],
    ['Status codes you must handle', `<ul><li><b>200/201</b>: success. <b>204</b>: success with no body.</li><li><b>400/422</b>: validation error: show the server\'s message next to the field.</li>
      <li><b>401</b>: token expired: refresh or send the user to login.</li><li><b>403</b>: not allowed. <b>404</b>: not found: show a friendly empty page.</li>
      <li><b>429</b>: too many requests: wait and retry. <b>500-599</b>: server problem: show "try again" and report it.</li>
      <li>No response at all: no internet or timeout: show an offline message, maybe cached data.</li></ul>`]
  ],
  code: [
    { label: 'Model', lang: 'dart', code: src`
      class Product {
        final String id;
        final String name;
        final int priceMinor;
        final String? imageUrl;

        const Product({required this.id, required this.name, required this.priceMinor, this.imageUrl});

        factory Product.fromJson(Map<String, dynamic> j) => Product(
              id: j['id'].toString(),
              name: j['name'] as String? ?? 'Unnamed',
              priceMinor: (j['price_minor'] as num?)?.toInt() ?? 0,
              imageUrl: j['image_url'] as String?,
            );
      }` },
    { label: 'Repository with dio', lang: 'dart', code: src`
      class ProductRepository {
        ProductRepository(this._dio);
        final Dio _dio;

        Future<List<Product>> fetchProducts({int page = 1}) async {
          try {
            final res = await _dio.get('/products', queryParameters: {'page': page});
            final items = (res.data['items'] as List).cast<Map<String, dynamic>>();
            return items.map(Product.fromJson).toList();
          } on DioException catch (e) {
            throw switch (e.type) {
              DioExceptionType.connectionTimeout || DioExceptionType.receiveTimeout => const AppError('The server is slow. Please try again.'),
              DioExceptionType.connectionError => const AppError('No internet connection.'),
              _ when e.response?.statusCode == 401 => const AppError('Please log in again.'),
              _ => const AppError('Something went wrong. Please try again.'),
            };
          }
        }
      }

      class AppError implements Exception { final String message; const AppError(this.message); @override String toString() => message; }

      final dio = Dio(BaseOptions(
        baseUrl: 'https://api.example.com',
        connectTimeout: const Duration(seconds: 10),
        receiveTimeout: const Duration(seconds: 15),
      ));` },
    { label: 'Four UI states', lang: 'dart', code: src`
      Widget buildBody(ProductsState s) => switch (s) {
            ProductsLoading() => const Center(child: CircularProgressIndicator()),
            ProductsError(:final message) => Center(
                child: Column(mainAxisSize: MainAxisSize.min, children: [
                  Text(message),
                  TextButton(onPressed: cubit.load, child: const Text('Retry')),
                ]),
              ),
            ProductsLoaded(:final items) when items.isEmpty => const Center(child: Text('No products yet')),
            ProductsLoaded(:final items) => RefreshIndicator(
                onRefresh: cubit.load,
                child: ListView.builder(itemCount: items.length, itemBuilder: (_, i) => ProductTile(items[i])),
              ),
          };` }
  ],
  say: 'I call APIs through a dio client with a base URL, timeouts and interceptors, convert JSON into model classes in a repository that also maps errors to friendly messages, and show four states on every data screen: loading, data, empty and error with retry.',
  trap: 'Calling the API directly from a widget\'s <code>build</code> or using raw maps in the UI. It is untestable, refetches on every rebuild, and a renamed JSON key crashes the screen.',
  tryit: 'Fetch a list from a public test API (for example <code>jsonplaceholder.typicode.com/posts</code>), map it to a model, and show all four states. Turn on airplane mode to test the error state.',
  iq: 'How do you structure network calls in a Flutter app? How do you handle a 401?',
  quiz: [
    ['Where should JSON be turned into models?', ['In build', 'In the repository / data layer', 'In main', 'In the widget constructor'], 1, 'The UI should only see typed models.'],
    ['Why prefer dio in larger apps?', ['It is faster', 'Interceptors, timeouts, cancel and progress built in', 'It is required', 'It has no dependencies'], 1, 'Mostly convenience features.'],
    ['Which four states should a data screen handle?', ['Start, stop, pause, resume', 'Loading, data, empty, error', 'Debug, profile, release, test', 'Online, offline, sync, idle'], 1, 'Empty and error are often forgotten.'],
    ['A 401 usually means…', ['Server is down', 'The token is missing or expired', 'Not found', 'Too many requests'], 1, 'Refresh or log in again.']
  ],
  res: [['Flutter cookbook: fetch data from the internet', 'https://docs.flutter.dev/cookbook/networking/fetch-data'], ['Flutter: JSON and serialization', 'https://docs.flutter.dev/data-and-backend/serialization/json'], ['dio package', 'https://pub.dev/packages/dio'], ['Flutter cookbook: parse JSON in the background', 'https://docs.flutter.dev/cookbook/networking/background-parsing']]
}, {
  id: 'flutter-assets-theme', module: 'flutter-basics', title: 'Assets, fonts, themes and dark mode in Flutter',
  why: 'Brand colours, fonts, icons and dark mode should be set once in a theme, not copied into every widget. It also makes redesigns a one-file change.',
  minutes: 10, level: 'Beginner',
  eli5: 'A theme is the app\'s outfit: colours, fonts and shapes chosen once. Every widget asks the theme "what should I wear?" instead of choosing its own clothes.',
  points: [
    'Add images under <code>assets/</code> and list the folder in <code>pubspec.yaml</code>. Use <code>Image.asset(\'assets/images/logo.png\')</code>. Provide <code>2.0x</code>/<code>3.0x</code> folders for sharp images, or use SVG with <code>flutter_svg</code>.',
    'Fonts: add files and a <code>family</code> in pubspec, then <code>ThemeData(fontFamily: \'Inter\')</code>. Or the <code>google_fonts</code> package.',
    '<code>ThemeData(colorScheme: ColorScheme.fromSeed(seedColor: brand))</code> builds a full Material 3 palette from one colour.',
    'Read theme values in widgets: <code>Theme.of(context).colorScheme.primary</code>, <code>Theme.of(context).textTheme.titleLarge</code>. Avoid hard-coded colours.',
    'Dark mode: give <code>MaterialApp</code> both <code>theme</code> and <code>darkTheme</code> and set <code>themeMode</code> (system, light, dark). Save the user\'s choice.',
    'Component themes (<code>filledButtonTheme</code>, <code>inputDecorationTheme</code>, <code>cardTheme</code>) style every button or field in one place.',
    'Custom brand values (success green, spacing) can live in a <code>ThemeExtension</code>.'
  ],
  deep: [
    ['Hard-coded vs themed', `<div class="tw"><table><tr><th>Avoid</th><th>Use instead</th></tr>
      <tr><td><code>color: Color(0xFF1565C0)</code></td><td><code>Theme.of(context).colorScheme.primary</code></td></tr>
      <tr><td><code>TextStyle(fontSize: 22, fontWeight: FontWeight.bold)</code></td><td><code>textTheme.titleLarge</code></td></tr>
      <tr><td><code>Colors.white</code> background</td><td><code>colorScheme.surface</code></td></tr>
      <tr><td><code>Colors.black</code> text</td><td><code>colorScheme.onSurface</code></td></tr>
      <tr><td>Styling each button</td><td><code>filledButtonTheme</code> in ThemeData</td></tr></table></div>`]
  ],
  code: [
    { label: 'Theme setup', lang: 'dart', code: src`
      const brand = Color(0xFF3F51B5);

      ThemeData buildTheme(Brightness b) {
        final scheme = ColorScheme.fromSeed(seedColor: brand, brightness: b);
        return ThemeData(
          colorScheme: scheme,
          useMaterial3: true,
          fontFamily: 'Inter',
          inputDecorationTheme: const InputDecorationTheme(border: OutlineInputBorder()),
          filledButtonTheme: FilledButtonThemeData(
            style: FilledButton.styleFrom(minimumSize: const Size.fromHeight(48)),
          ),
          extensions: [AppColors(success: b == Brightness.dark ? Colors.greenAccent : Colors.green.shade700)],
        );
      }

      class AppColors extends ThemeExtension<AppColors> {
        const AppColors({required this.success});
        final Color success;
        @override
        AppColors copyWith({Color? success}) => AppColors(success: success ?? this.success);
        @override
        AppColors lerp(AppColors? other, double t) => AppColors(success: Color.lerp(success, other?.success, t)!);
      }

      // MaterialApp(
      //   theme: buildTheme(Brightness.light),
      //   darkTheme: buildTheme(Brightness.dark),
      //   themeMode: settings.themeMode,          // system / light / dark
      // )` },
    { label: 'Using it', lang: 'dart', code: src`
      @override
      Widget build(BuildContext context) {
        final theme = Theme.of(context);
        final ok = theme.extension<AppColors>()!.success;
        return Card(
          child: ListTile(
            leading: Image.asset('assets/images/box.png', width: 40),
            title: Text('Order delivered', style: theme.textTheme.titleMedium),
            trailing: Icon(Icons.check_circle, color: ok),
          ),
        );
      }` }
  ],
  say: 'I declare assets and fonts in pubspec, build light and dark ThemeData from a seed colour with component themes, read colours and text styles from Theme.of(context) instead of hard-coding them, and keep brand-specific values in a ThemeExtension.',
  trap: 'Hard-coding <code>Colors.white</code> and <code>Colors.black</code> across screens. Dark mode then needs changes in hundreds of places.',
  tryit: 'Add a dark theme to your app with a settings switch (System / Light / Dark) and save the choice with shared_preferences.',
  iq: 'How do you support dark mode in Flutter? Why read colours from the theme?',
  quiz: [
    ['Which builds a full palette from one colour?', ['Colors.blue', 'ColorScheme.fromSeed', 'ThemeData.dark()', 'MaterialColor'], 1, 'Material 3 tonal palettes from a seed.'],
    ['Assets must be listed in…', ['main.dart', 'pubspec.yaml', 'AndroidManifest.xml', 'analysis_options.yaml'], 1, 'Otherwise they are not bundled.'],
    ['How does MaterialApp follow the phone\'s dark mode?', ['themeMode: ThemeMode.system with theme and darkTheme', 'Only darkTheme', 'It cannot', 'MediaQuery only'], 0, 'System is the default.'],
    ['Where do custom brand colours like "success" fit best?', ['Global variables', 'ThemeExtension', 'Hard-coded per widget', 'strings.xml'], 1, 'They then change with light/dark theme.']
  ],
  res: [['Flutter: use themes', 'https://docs.flutter.dev/cookbook/design/themes'], ['Flutter: adding assets and images', 'https://docs.flutter.dev/ui/assets/assets-and-images'], ['Flutter: use a custom font', 'https://docs.flutter.dev/cookbook/design/fonts']]
});

/* ========== B3. Swift fundamentals ========== */
L.push({
  id: 'swift-variables-optionals', module: 'swift-basics', title: 'Swift variables, types and optionals: let, var, if let, guard let',
  why: 'Swift is strict about types and missing values. Once let/var and optionals click, the rest of iOS code becomes much easier to read.',
  minutes: 14, level: 'Beginner',
  eli5: '<b>let</b> is a sealed box, <b>var</b> is an open one. An <b>optional</b> (<code>String?</code>) is a gift box that might be empty; Swift makes you open it carefully before using what is inside.',
  points: [
    '<code>let</code> = constant (default choice). <code>var</code> = can change. Xcode warns when a var is never changed.',
    'Types: <code>Int</code> (64-bit on iPhones), <code>Double</code> (default decimal), <code>Float</code>, <code>Bool</code>, <code>String</code>, <code>Character</code>. Swift never converts between number types for you: <code>Double(count)</code>.',
    'Money: use <code>Decimal</code> or integer minor units, not Double.',
    'Optionals: <code>var nickname: String?</code> is either a value or <code>nil</code>. Unwrap with <code>if let</code>, <code>guard let</code>, <code>??</code> (default) or <code>?.</code> (optional chaining).',
    '<code>guard let x = y else { return }</code> exits early and keeps the happy path unindented. It is the most common pattern in iOS code.',
    'Force unwrap <code>!</code> crashes on nil. Use it only when nil would be a programmer mistake (for example a bundled resource you know exists).',
    'String interpolation: <code>"Hello, \\(name)"</code>. Multi-line strings use <code>"""</code>.'
  ],
  deep: [
    ['Which unwrap when?', `<div class="tw"><table><tr><th>Situation</th><th>Use</th></tr>
      <tr><td>Need the value for a few lines</td><td><code>if let name { ... }</code></td></tr>
      <tr><td>Cannot continue without it</td><td><code>guard let name else { return }</code></td></tr>
      <tr><td>Want a default</td><td><code>name ?? "Guest"</code></td></tr>
      <tr><td>Read through a chain</td><td><code>user?.address?.city</code></td></tr>
      <tr><td>Transform if present</td><td><code>text.map { Int($0) }</code>, or <code>Int(text ?? "")</code></td></tr>
      <tr><td>Certain it exists (bundled file)</td><td><code>!</code>, with a comment</td></tr></table></div>`],
    ['Swift, Kotlin, Dart side by side', `<div class="tw"><table><tr><th>Idea</th><th>Swift</th><th>Kotlin</th><th>Dart</th></tr>
      <tr><td>Constant</td><td><code>let</code></td><td><code>val</code></td><td><code>final</code></td></tr>
      <tr><td>Variable</td><td><code>var</code></td><td><code>var</code></td><td><code>var</code></td></tr>
      <tr><td>Nullable</td><td><code>String?</code></td><td><code>String?</code></td><td><code>String?</code></td></tr>
      <tr><td>Default if null</td><td><code>??</code></td><td><code>?:</code></td><td><code>??</code></td></tr>
      <tr><td>Exit early</td><td><code>guard let</code></td><td><code>?: return</code></td><td><code>if (x == null) return;</code></td></tr>
      <tr><td>Force</td><td><code>!</code></td><td><code>!!</code></td><td><code>!</code></td></tr></table></div>`]
  ],
  code: [
    { label: 'Swift', lang: 'swift', code: src`
      let appName = "Shop"                  // constant
      var cartCount = 0                     // variable
      cartCount += 2

      let userId: Int = 9_876_543_210
      let distanceKm = 3.7                  // Double
      let price = Decimal(string: "129.99")!
      let isPremium = false

      let items = 3
      let average = Double(cartCount) / Double(items)     // explicit conversion

      var nickname: String? = nil
      print("Hi, \(nickname ?? "friend")")

      func greet(_ user: User?) -> String {
          guard let user else { return "Hello, guest" }    // early exit
          if let email = user.email {
              sendWelcome(to: email)
          }
          let city = user.address?.city ?? "Unknown"
          return "Hello \(user.name) from \(city)"
      }

      let age = Int("42")          // Int? because parsing can fail
      let safeAge = Int("x") ?? 0` }
  ],
  say: 'In Swift I default to let, use var only for changing values, convert number types explicitly, and handle optionals with guard let for early exits, if let for short use, ?? for defaults and optional chaining, avoiding force unwraps.',
  trap: 'Force-unwrapping values from the network or user input (<code>Int(text)!</code>). It works in testing and crashes the first time someone types a letter.',
  tryit: 'In a Swift playground, parse a list of strings into Ints using <code>compactMap { Int($0) }</code> and print the total.',
  iq: 'What is an optional in Swift? When would you use guard let instead of if let?',
  quiz: [
    ['let in Swift is like…', ['var in Kotlin', 'val in Kotlin', 'dynamic in Dart', 'lateinit'], 1, 'A constant reference.'],
    ['Int("abc") returns…', ['0', 'nil (Int?)', 'Crash', '"abc"'], 1, 'Failable conversion returns an optional.'],
    ['guard let is best when…', ['You need the value only inside a small block', 'The function cannot continue without the value', 'Never', 'In loops only'], 1, 'It exits early and unwraps for the rest of the scope.'],
    ['Which operator gives a default for nil?', ['?.', '??', '!', '?:'], 1, 'Nil-coalescing.']
  ],
  res: [['Swift book: The Basics', 'https://docs.swift.org/swift-book/documentation/the-swift-programming-language/thebasics/'], ['Swift book: Optional Chaining', 'https://docs.swift.org/swift-book/documentation/the-swift-programming-language/optionalchaining/']]
}, {
  id: 'swift-control-flow-collections', module: 'swift-basics', title: 'Swift loops, switch and collections: Array, Set, Dictionary',
  why: 'Lists of data and decisions about them are most of app logic. Swift\'s switch, ranges and collection methods keep this short and safe.',
  minutes: 13, level: 'Beginner',
  eli5: 'Same ideas as Kotlin and Dart: forks (if), signposts (switch), walking along rows (for-in). Arrays are numbered queues, Sets are guest lists, Dictionaries are phone books.',
  points: [
    '<code>for item in items</code>, <code>for i in 0..&lt;n</code> (excludes n), <code>for i in 1...n</code> (includes n), <code>stride(from: 10, to: 0, by: -2)</code>, <code>for (i, item) in items.enumerated()</code>.',
    '<code>while</code> and <code>repeat { } while</code> (runs at least once). Labels exit nested loops: <code>outer: for ... { break outer }</code>.',
    '<code>switch</code> must be exhaustive, has no fall-through by default, and matches ranges, tuples, enum cases with values, and <code>where</code> conditions.',
    '<code>Array</code> (ordered), <code>Set</code> (unique, fast lookup), <code>Dictionary</code> (key to value; reading returns an optional).',
    'Collections are <b>value types</b>: assigning an array copies it (cheaply, copy-on-write). <code>let</code> arrays cannot be changed at all.',
    'Methods: <code>map</code>, <code>filter</code>, <code>reduce</code>, <code>compactMap</code> (drops nils), <code>first(where:)</code>, <code>contains(where:)</code>, <code>sorted(by:)</code>, <code>Dictionary(grouping:by:)</code>.',
    '<code>items[5]</code> crashes if out of range; check <code>indices.contains(5)</code> or use <code>first</code>/<code>last</code> (optionals).'
  ],
  deep: [
    ['Which loop?', `<div class="tw"><table><tr><th>Goal</th><th>Swift</th></tr>
      <tr><td>Each item</td><td><code>for item in items</code></td></tr>
      <tr><td>With index</td><td><code>for (i, item) in items.enumerated()</code></td></tr>
      <tr><td>Count up to n (exclusive)</td><td><code>for i in 0..&lt;n</code></td></tr>
      <tr><td>Count down / step</td><td><code>for i in stride(from: 10, through: 0, by: -2)</code></td></tr>
      <tr><td>Repeat until a condition</td><td><code>while</code> / <code>repeat-while</code></td></tr>
      <tr><td>Find the first match</td><td><code>items.first(where:)</code></td></tr>
      <tr><td>Transform</td><td><code>map</code>, <code>filter</code>, <code>reduce</code></td></tr></table></div>`]
  ],
  code: [
    { label: 'switch', lang: 'swift', code: src`
      enum Status { case pending, paid, shipped(trackingId: String), cancelled(reason: String) }

      func badge(_ s: Status) -> String {
          switch s {
          case .pending: return "Awaiting payment"
          case .paid: return "Paid"
          case .shipped(let id): return "On the way (\(id))"
          case .cancelled(let reason) where reason.isEmpty: return "Cancelled"
          case .cancelled(let reason): return "Cancelled: \(reason)"
          }
      }

      func grade(_ score: Int) -> String {
          switch score {
          case 90...: return "A"
          case 75..<90: return "B"
          case 50..<75: return "C"
          default: return "Fail"
          }
      }` },
    { label: 'Collections', lang: 'swift', code: src`
      struct Item { let name: String; let priceMinor: Int; let qty: Int; let category: String }

      let cart: [Item] = []
      let total = cart.reduce(0) { $0 + $1.priceMinor * $1.qty }
      let names = cart.filter { $0.priceMinor > 1000 }.map(\.name)
      let byCategory = Dictionary(grouping: cart, by: \.category)
      let ages = ["21", "x", "40"].compactMap { Int($0) }      // [21, 40]

      var selected: Set<String> = []
      selected.insert("p-1")
      if selected.contains("p-1") { print("selected") }

      let stock: [String: Int] = ["p-1": 4]
      let left = stock["p-2", default: 0]                        // 0 instead of nil

      for (i, item) in cart.enumerated() where item.qty > 0 { print(i, item.name) }` }
  ],
  say: 'Swift switch is exhaustive with no fall-through and matches ranges and enum values. I use for-in with ranges or enumerated, Arrays for ordered data, Sets for uniqueness, Dictionaries for lookups with default values, and map, filter, compactMap and reduce instead of manual loops.',
  trap: 'Reading <code>array[index]</code> without checking. Swift crashes with "Index out of range" rather than returning nil.',
  tryit: 'Group a list of orders by status with <code>Dictionary(grouping:by:)</code> and print the count for each.',
  iq: 'What is the difference between 0..<5 and 0...5? Why are Swift arrays called value types?',
  quiz: [
    ['How many times does for i in 0..<5 run?', ['4', '5', '6', 'Infinite'], 1, 'The half-open range excludes 5.'],
    ['Reading a missing Dictionary key returns…', ['Crash', 'nil', '0', 'Empty string'], 1, 'Dictionary subscripts return optionals.'],
    ['Does Swift switch fall through to the next case?', ['Yes', 'No, unless you write fallthrough', 'Only for ints', 'Only for enums'], 1, 'No implicit fall-through.'],
    ['compactMap does what?', ['Sorts', 'Maps and removes nil results', 'Groups', 'Removes duplicates'], 1, 'Useful for failable conversions.']
  ],
  res: [['Swift book: Control Flow', 'https://docs.swift.org/swift-book/documentation/the-swift-programming-language/controlflow/'], ['Swift book: Collection Types', 'https://docs.swift.org/swift-book/documentation/the-swift-programming-language/collectiontypes/']]
}, {
  id: 'swift-types', module: 'swift-basics', title: 'Swift types: struct vs class, enums, protocols and error handling',
  why: 'Choosing struct or class changes how your data behaves when copied. Protocols and enums with values are the backbone of SwiftUI and clean iOS code.',
  minutes: 15, level: 'Beginner',
  eli5: 'A <b>struct</b> is a photocopy: give it to a friend and they get their own copy. A <b>class</b> is a shared Google Doc: everyone holding it sees the same changes. A <b>protocol</b> is a job description. An <b>enum</b> is a fixed menu, and each dish can come with its own extras.',
  points: [
    '<b>struct</b> = value type (copied on assignment). Default choice for models and SwiftUI views. Methods that change it are marked <code>mutating</code>.',
    '<b>class</b> = reference type (shared). Use when you need identity, shared mutable state, inheritance, or Objective-C/UIKit APIs. View models are usually classes.',
    '<b>enum</b> with associated values models states: <code>case loaded([Order])</code>, <code>case failed(Error)</code>.',
    '<b>protocol</b> defines what a type can do; extensions can add default implementations. Common ones: <code>Codable</code> (JSON), <code>Identifiable</code>, <code>Equatable</code>, <code>Hashable</code>.',
    'Errors: <code>throws</code>, <code>try</code>, <code>do { } catch { }</code>. <code>try?</code> turns an error into nil (use with care).',
    'Access control: <code>private</code>, <code>fileprivate</code>, <code>internal</code> (default, same module), <code>public</code>, <code>open</code>.',
    'Classes can form <b>retain cycles</b> (two objects holding each other strongly). Break them with <code>weak</code> references, and <code>[weak self]</code> in escaping closures.'
  ],
  deep: [
    ['struct or class?', `<div class="tw"><table><tr><th>Use struct when</th><th>Use class when</th></tr>
      <tr><td>It is plain data (an order, a user, a setting)</td><td>Several places must see and change the same instance</td></tr>
      <tr><td>It is a SwiftUI View</td><td>It is an <code>@Observable</code> / <code>ObservableObject</code> view model</td></tr>
      <tr><td>You want thread-safe copies without locks</td><td>You subclass UIKit types (UIViewController)</td></tr>
      <tr><td>Equality means "same values"</td><td>Equality means "same object" (identity)</td></tr></table></div>`],
    ['Codable in one minute', `<p>Mark a struct <code>Codable</code> and Swift writes the JSON code for you. Use <code>CodingKeys</code> to map <code>snake_case</code> keys, or set <code>decoder.keyDecodingStrategy = .convertFromSnakeCase</code>. Make fields optional if the server may leave them out; otherwise decoding the whole object fails.</p>`]
  ],
  code: [
    { label: 'struct vs class', lang: 'swift', code: src`
      struct Point { var x: Int; var y: Int }
      var a = Point(x: 1, y: 1)
      var b = a            // copy
      b.x = 99
      print(a.x)           // 1: a is unchanged

      final class Counter { var value = 0 }
      let c1 = Counter()
      let c2 = c1          // same object
      c2.value = 5
      print(c1.value)      // 5: shared` },
    { label: 'Models, enums, protocols', lang: 'swift', code: src`
      struct Order: Codable, Identifiable, Equatable {
          let id: String
          let totalMinor: Int
          let status: Status
          enum Status: String, Codable { case pending, paid, shipped }

          enum CodingKeys: String, CodingKey {
              case id, status
              case totalMinor = "total_minor"
          }
      }

      enum LoadState<T> {
          case idle, loading
          case loaded(T)
          case failed(String)
      }

      protocol OrderRepository {
          func fetchOrders() async throws -> [Order]
      }

      enum APIError: Error { case offline, server(code: Int), decoding }

      struct HTTPOrderRepository: OrderRepository {
          func fetchOrders() async throws -> [Order] {
              let url = URL(string: "https://api.example.com/orders")!
              let (data, response) = try await URLSession.shared.data(from: url)
              guard let http = response as? HTTPURLResponse else { throw APIError.offline }
              guard http.statusCode == 200 else { throw APIError.server(code: http.statusCode) }
              do { return try JSONDecoder().decode([Order].self, from: data) }
              catch { throw APIError.decoding }
          }
      }` },
    { label: 'weak self', lang: 'swift', code: src`
      final class TimerViewModel {
          private var timer: Timer?
          var seconds = 0

          func start() {
              timer = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { [weak self] _ in
                  self?.seconds += 1          // no strong cycle between timer and view model
              }
          }

          deinit { timer?.invalidate() }
      }` }
  ],
  say: 'I use structs for data and SwiftUI views because they are copied and safe, classes when identity or shared state matters such as view models, enums with associated values for states, protocols like Codable and Identifiable for behaviour, throws and do/catch for errors, and weak self in escaping closures to avoid retain cycles.',
  trap: 'Capturing <code>self</code> strongly in a long-lived closure (a timer, a notification observer). The screen closes but its view model never gets freed: a memory leak.',
  tryit: 'Decode a small JSON array into a <code>Codable</code> struct with snake_case keys, then add a field the server does not send and see the error. Make it optional to fix it.',
  iq: 'What is the difference between a struct and a class in Swift? What is a retain cycle and how do you break it?',
  quiz: [
    ['Assigning a struct to a new variable…', ['Shares it', 'Copies it', 'Is not allowed', 'Makes it nil'], 1, 'Structs are value types.'],
    ['SwiftUI views are usually…', ['classes', 'structs', 'enums', 'protocols'], 1, 'Cheap value types describing the UI.'],
    ['What breaks a retain cycle in a closure?', ['[weak self]', 'static', 'final', 'lazy'], 0, 'A weak capture does not keep self alive.'],
    ['Which protocol gives automatic JSON encoding and decoding?', ['Equatable', 'Codable', 'Hashable', 'Identifiable'], 1, 'Codable = Encodable & Decodable.'],
    ['try? on a throwing call gives…', ['A crash on error', 'nil on error', 'An Error value', 'A Result'], 1, 'It hides the error, so use carefully.']
  ],
  res: [['Swift book: Structures and Classes', 'https://docs.swift.org/swift-book/documentation/the-swift-programming-language/classesandstructures/'], ['Swift book: Enumerations', 'https://docs.swift.org/swift-book/documentation/the-swift-programming-language/enumerations/'], ['Swift book: Error Handling', 'https://docs.swift.org/swift-book/documentation/the-swift-programming-language/errorhandling/'], ['Swift book: Automatic Reference Counting', 'https://docs.swift.org/swift-book/documentation/the-swift-programming-language/automaticreferencecounting/'], ['Apple: Encoding and decoding custom types', 'https://developer.apple.com/documentation/foundation/encoding-and-decoding-custom-types']]
}, {
  id: 'swiftui-basics', module: 'swift-basics', title: 'SwiftUI basics: views, stacks, @State and lists',
  why: 'SwiftUI is Apple\'s modern UI framework, and it works very much like Compose and Flutter. Knowing it makes you useful on iOS screens and helps in cross-platform interviews.',
  minutes: 13, level: 'Beginner',
  eli5: 'Just like Flutter and Compose: you describe what the screen should look like for the current data, and SwiftUI redraws when the data changes.',
  points: [
    'A view is a struct with a <code>body</code>. Stacks: <code>VStack</code> (vertical), <code>HStack</code> (horizontal), <code>ZStack</code> (layers). <code>Spacer()</code> pushes things apart.',
    'Modifiers style views and order matters: <code>.padding().background(.blue)</code> differs from <code>.background(.blue).padding()</code>.',
    '<code>@State</code> for local view state; <code>@Binding</code> to let a child change the parent\'s state.',
    'For screen data use an <code>@Observable</code> class (iOS 17+) held with <code>@State</code>, or <code>ObservableObject</code> + <code>@StateObject</code> on older iOS.',
    '<code>List</code> and <code>ForEach</code> need stable ids (<code>Identifiable</code>). <code>NavigationStack</code> + <code>NavigationLink</code> move between screens.',
    'Load data with <code>.task { await vm.load() }</code>: it runs when the view appears and is cancelled when it goes away.',
    'Concept map: <code>VStack</code> = Column, <code>HStack</code> = Row, <code>ZStack</code> = Stack/Box, <code>@State</code> = setState/remember, <code>List</code> = ListView/LazyColumn.'
  ],
  deep: [
    ['Which property wrapper?', `<div class="tw"><table><tr><th>Wrapper</th><th>Use for</th></tr>
      <tr><td><code>@State</code></td><td>Simple local values owned by this view (toggle, text), or holding an <code>@Observable</code> model the view creates</td></tr>
      <tr><td><code>@Binding</code></td><td>A child editing a value the parent owns</td></tr>
      <tr><td><code>@Observable</code> class (iOS 17+)</td><td>View models with several properties</td></tr>
      <tr><td><code>@StateObject</code> / <code>@ObservedObject</code></td><td>Older <code>ObservableObject</code> view models (create vs receive)</td></tr>
      <tr><td><code>@Environment</code></td><td>Values from above: colour scheme, dismiss action, shared models</td></tr>
      <tr><td><code>@AppStorage</code></td><td>Small settings saved in UserDefaults</td></tr></table></div>`]
  ],
  code: [
    { label: 'View model', lang: 'swift', code: src`
      import SwiftUI

      @Observable
      final class OrdersViewModel {
          var orders: [Order] = []
          var isLoading = false
          var error: String?
          private let repo: OrderRepository
          init(repo: OrderRepository) { self.repo = repo }

          func load() async {
              isLoading = true
              defer { isLoading = false }
              do { orders = try await repo.fetchOrders() }
              catch { self.error = "Could not load orders" }
          }
      }` },
    { label: 'View', lang: 'swift', code: src`
      struct OrdersView: View {
          @State private var vm = OrdersViewModel(repo: HTTPOrderRepository())

          var body: some View {
              NavigationStack {
                  Group {
                      if vm.isLoading { ProgressView() }
                      else if let error = vm.error { Text(error) }
                      else if vm.orders.isEmpty { Text("No orders yet") }
                      else {
                          List(vm.orders) { order in
                              NavigationLink(value: order.id) {
                                  HStack {
                                      Text(order.id).font(.headline)
                                      Spacer()
                                      Text(order.status.rawValue.capitalized).foregroundStyle(.secondary)
                                  }
                              }
                          }
                      }
                  }
                  .navigationTitle("Orders")
                  .navigationDestination(for: String.self) { id in OrderDetailView(orderId: id) }
                  .task { await vm.load() }
                  .refreshable { await vm.load() }
              }
          }
      }

      struct QuantityStepper: View {
          @Binding var value: Int                 // parent owns it
          var body: some View { Stepper("Qty: \(value)", value: $value, in: 1...10) }
      }` }
  ],
  say: 'SwiftUI views are structs that describe the UI for the current state. I use stacks and modifiers for layout, @State and @Binding for local state, an @Observable view model for screen data, List with Identifiable models, NavigationStack for navigation, and .task to load data tied to the view\'s lifetime.',
  trap: 'Creating an <code>ObservableObject</code> with <code>@ObservedObject var vm = ViewModel()</code>. SwiftUI may recreate it on every parent update and lose the data; use <code>@StateObject</code> (or <code>@State</code> with <code>@Observable</code>) for objects the view owns.',
  tryit: 'Build the same "orders list → detail" screen in SwiftUI that you built in Compose or Flutter and compare how state works in each.',
  iq: 'What is the difference between @State and @Binding? How does SwiftUI compare to Jetpack Compose and Flutter?',
  quiz: [
    ['HStack is like which Flutter widget?', ['Column', 'Row', 'Stack', 'ListView'], 1, 'Horizontal layout.'],
    ['A child that edits its parent\'s value uses…', ['@State', '@Binding', '@Environment', 'let'], 1, 'A two-way reference to the parent\'s state.'],
    ['Where should you start loading data for a view?', ['init', '.task modifier', 'body', 'deinit'], 1, 'It is cancelled automatically when the view disappears.'],
    ['List items should conform to…', ['Codable', 'Identifiable', 'Comparable', 'Error'], 1, 'Stable ids for diffing.']
  ],
  res: [['Apple: SwiftUI tutorials', 'https://developer.apple.com/tutorials/swiftui'], ['Apple: managing model data in your app', 'https://developer.apple.com/documentation/swiftui/managing-model-data-in-your-app'], ['Apple: Observation framework', 'https://developer.apple.com/documentation/observation']]
});

/* ========== Low and slow network ========== */
L.push({
  id: 'low-network-handling', module: 'network', title: 'Handling a slow or weak network: timeouts, retries, smaller data and honest UI',
  why: 'Many users are on 2G/3G, crowded Wi-Fi, lifts, basements or trains. "No internet" is easy to handle; a connection that is there but very slow is where most apps feel broken.',
  minutes: 18, level: 'Intermediate',
  eli5: 'A slow network is a narrow, bumpy road. You cannot widen the road, but you can send smaller parcels, send the important ones first, stop waiting for a parcel that is clearly lost, try again calmly, and tell the person waiting what is going on.',
  points: [
    '<b>Offline</b> (no connection), <b>slow</b> (connected but very little speed) and <b>flaky</b> (drops in and out) are three different problems. Plan for all three.',
    'Being "connected" does not mean the internet works. Treat connectivity APIs as a hint; trust the real result of your request.',
    'Set <b>separate timeouts</b>: connect (about 10-15 s), read/receive (15-30 s), and a total call timeout. Uploads need longer write timeouts. Never wait forever.',
    'Retry only <b>safe</b> requests (GET, or POST with an idempotency key) with <b>exponential backoff and jitter</b> (1 s, 2 s, 4 s plus a random bit), a small max number of tries, and no retry for 4xx errors.',
    'Send less: paging with small pages, only needed fields, gzip, thumbnails instead of full images, WebP/AVIF, and batch many small calls into one.',
    'Cancel requests the user no longer needs (they left the screen or typed a new search). Kotlin <code>flatMapLatest</code>, dio <code>CancelToken</code>, Swift task cancellation.',
    'Show cached data first, then refresh. Use skeletons, and after a few seconds show a gentle "Slow connection, still trying…" message instead of a spinner that spins forever.',
    'Respect data saver: Android Data Saver and metered networks, iOS Low Data Mode (<code>isConstrained</code>). Delay big downloads, prefetching and auto-play videos.',
    'Big uploads: compress first, upload in chunks so they can resume, and run them in WorkManager / background URLSession with a "network connected" condition.',
    'Test on purpose: Android emulator network speed settings, the iOS Network Link Conditioner, Charles/Proxyman throttling, or Chrome DevTools throttling for web.'
  ],
  deep: [
    ['Offline, slow or flaky: what to do', `<div class="tw"><table><tr><th>Situation</th><th>Signs</th><th>What the app should do</th></tr>
      <tr><td>Offline</td><td>Request fails fast with no connection / host lookup error</td><td>Show cached data + an "offline" banner; queue changes; retry when the network returns</td></tr>
      <tr><td>Slow</td><td>Requests work but take 5-30 s</td><td>Keep showing cached data, show "still loading" after about 3 s, load smaller pages and images, cancel what is not needed</td></tr>
      <tr><td>Flaky</td><td>Some requests succeed, some time out</td><td>Retry safe requests with backoff; make writes idempotent; resume uploads</td></tr>
      <tr><td>Captive portal (hotel Wi-Fi login)</td><td>Connected but every request returns HTML or redirects</td><td>Detect unexpected responses; tell the user to finish the Wi-Fi login</td></tr></table></div>`],
    ['Timeout values that work in practice', `<div class="tw"><table><tr><th>Request</th><th>Connect</th><th>Read</th><th>Retries</th></tr>
      <tr><td>Normal API (lists, details)</td><td>10-15 s</td><td>15-20 s</td><td>Up to 2-3 with backoff (GET)</td></tr>
      <tr><td>Search as you type</td><td>10 s</td><td>10 s</td><td>None: cancel and send the latest query</td></tr>
      <tr><td>File upload</td><td>15 s</td><td>Long write timeout or chunked</td><td>Resume the failed chunk</td></tr>
      <tr><td>Payment confirm</td><td>15 s</td><td>30-60 s</td><td>Never blind retry: check status (see the payments lesson)</td></tr></table></div>
      <p>These are starting points. Look at real numbers from your analytics (how long requests take for your slowest 5% of users) and adjust.</p>`],
    ['How to send less data', `<ul><li>Ask the backend for page sizes of 20, not 500.</li><li>Request image sizes that match the screen (for example <code>?w=300</code> from your image CDN).</li><li>Turn on gzip/brotli on the server (OkHttp, URLSession and dio accept it automatically).</li><li>Use ETag / If-None-Match so unchanged data returns a tiny 304.</li><li>Combine screen data into one endpoint when the screen always needs it together.</li><li>Prefetch the next page only on Wi-Fi or when the user is near the end of the list.</li></ul>`],
    ['UI rules for a slow network', `<ol><li>Never block the whole screen if you have cached data to show.</li><li>Show progress for long actions (upload percentage).</li><li>After about 3 seconds, change the message ("Taking longer than usual").</li><li>Always give a Retry button on errors.</li><li>Keep what the user typed: never clear a form because a request failed.</li><li>Disable the submit button while sending, so a slow response does not lead to double taps.</li></ol>`],
    ['Common mistakes', `<ul><li>Default timeouts that are too long (60 s or more): the user gives up first.</li><li>Retrying everything, including POST without an idempotency key: duplicate orders.</li><li>Retrying instantly in a tight loop: makes the slow network even slower and drains the battery.</li><li>Downloading full-size images for small thumbnails.</li><li>Showing "No internet" when the internet is just slow.</li><li>Only testing on office Wi-Fi.</li></ul>`]
  ],
  code: [
    { label: 'Kotlin (OkHttp)', lang: 'kotlin', code: src`
      val client = OkHttpClient.Builder()
          .connectTimeout(15, TimeUnit.SECONDS)
          .readTimeout(20, TimeUnit.SECONDS)
          .writeTimeout(60, TimeUnit.SECONDS)       // uploads
          .callTimeout(45, TimeUnit.SECONDS)        // whole call, including retries by OkHttp
          .cache(Cache(File(context.cacheDir, "http"), 20L * 1024 * 1024))
          .build()

      // Retry safe calls with exponential backoff + jitter
      suspend fun <T> retrying(times: Int = 3, block: suspend () -> T): T {
          var delayMs = 1_000L
          repeat(times - 1) {
              try { return block() }
              catch (e: IOException) {                 // network problem: try again
                  delay(delayMs + Random.nextLong(0, 500))
                  delayMs *= 2
              }                                        // HttpException (4xx) is not caught: no retry
          }
          return block()                               // last try: let the error reach the UI
      }

      val orders = retrying { api.getOrders(page = 1, pageSize = 20) }` },
    { label: 'Kotlin (network type)', lang: 'kotlin', code: src`
      val cm = context.getSystemService(ConnectivityManager::class.java)

      fun isMeteredOrSaver(): Boolean =
          cm.isActiveNetworkMetered ||
              cm.restrictBackgroundStatus == ConnectivityManager.RESTRICT_BACKGROUND_STATUS_ENABLED

      fun roughSpeedKbps(): Int? =
          cm.getNetworkCapabilities(cm.activeNetwork)?.linkDownstreamBandwidthKbps   // an estimate only

      // Upload only when connected, retry automatically with backoff
      val upload = OneTimeWorkRequestBuilder<UploadWorker>()
          .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
          .setBackoffCriteria(BackoffPolicy.EXPONENTIAL, 30, TimeUnit.SECONDS)
          .build()
      WorkManager.getInstance(context).enqueue(upload)` },
    { label: 'Dart (dio)', lang: 'dart', code: src`
      final dio = Dio(BaseOptions(
        baseUrl: 'https://api.example.com',
        connectTimeout: const Duration(seconds: 15),
        receiveTimeout: const Duration(seconds: 20),
        sendTimeout: const Duration(seconds: 60),
      ));

      Future<T> retrying<T>(Future<T> Function() call, {int times = 3}) async {
        var wait = const Duration(seconds: 1);
        for (var i = 1; ; i++) {
          try {
            return await call();
          } on DioException catch (e) {
            final isNetwork = e.type != DioExceptionType.badResponse && e.type != DioExceptionType.cancel;
            if (!isNetwork || i == times) rethrow;          // no retry for 4xx/5xx or last try
            await Future.delayed(wait + Duration(milliseconds: Random().nextInt(500)));
            wait *= 2;
          }
        }
      }

      // Cancel the old search when the user types again
      CancelToken? _searchToken;
      Future<List<Product>> search(String q) async {
        _searchToken?.cancel();
        _searchToken = CancelToken();
        final res = await dio.get('/search', queryParameters: {'q': q, 'limit': 20}, cancelToken: _searchToken);
        return (res.data as List).map((j) => Product.fromJson(j)).toList();
      }` },
    { label: 'Dart (slow banner)', lang: 'dart', code: src`
      class _OrdersPageState extends State<OrdersPage> {
        bool _slow = false;
        Timer? _slowTimer;

        Future<void> _load() async {
          setState(() => _slow = false);
          _slowTimer = Timer(const Duration(seconds: 3), () {
            if (mounted) setState(() => _slow = true);       // still waiting after 3 s
          });
          try {
            await cubit.refresh();                            // cached list is already on screen
          } finally {
            _slowTimer?.cancel();
            if (mounted) setState(() => _slow = false);
          }
        }

        @override
        Widget build(BuildContext context) => Column(children: [
              if (_slow) const MaterialBanner(
                content: Text('Slow connection. Still trying…'),
                actions: [SizedBox.shrink()],
              ),
              const Expanded(child: OrdersList()),
            ]);
      }` },
    { label: 'Swift', lang: 'swift', code: src`
      import Network

      let config = URLSessionConfiguration.default
      config.timeoutIntervalForRequest = 20          // max gap between bytes
      config.timeoutIntervalForResource = 60         // whole request
      config.waitsForConnectivity = true             // wait instead of failing at once when offline
      config.allowsConstrainedNetworkAccess = true   // set false for big optional downloads (Low Data Mode)
      let session = URLSession(configuration: config)

      let monitor = NWPathMonitor()
      monitor.pathUpdateHandler = { path in
          let online = path.status == .satisfied
          let lowData = path.isConstrained              // user turned on Low Data Mode
          let cellular = path.isExpensive
          Task { @MainActor in NetworkState.shared.update(online: online, saveData: lowData || cellular) }
      }
      monitor.start(queue: DispatchQueue(label: "net-monitor"))` }
  ],
  say: 'I treat offline, slow and flaky networks differently: cached data first, sensible connect and read timeouts, retries only for safe or idempotent requests with exponential backoff and jitter, smaller pages and images, cancelling stale requests, a "still trying" message after a few seconds, respecting data saver modes, resumable uploads in background work, and I test with network throttling tools.',
  trap: 'Retrying a POST (create order, send money) after a timeout without an idempotency key. The first request may have reached the server; the retry creates a second order or charge.',
  tryit: 'Turn on the emulator\'s "EDGE" network speed (or the iOS Network Link Conditioner "3G" profile), open your app from cold and write down every screen that freezes, spins forever or loses typed text. Fix the worst two.',
  iq: 'How would you make an app work well on a slow 2G/3G network? Which requests is it safe to retry?',
  quiz: [
    ['A request is safe to retry automatically when…', ['It is any POST', 'It is a GET, or a write that carries an idempotency key', 'The server returned 400', 'Always'], 1, 'Retrying a write without an idempotency key can create duplicates.'],
    ['Why add jitter (a random delay) to backoff?', ['To look busy', 'So thousands of phones do not retry at the same moment', 'It makes requests smaller', 'It is required by HTTP'], 1, 'It spreads retries out and protects the server.'],
    ['The phone says it is connected to Wi-Fi. Does the internet work?', ['Yes, always', 'Not necessarily (captive portal, dead router): trust the real request', 'Only on Android', 'Only if the signal is full'], 1, 'Connectivity is a hint, not a promise.'],
    ['Best behaviour for search-as-you-type on a slow network?', ['Retry every request 5 times', 'Cancel the old request and send only the latest query', 'Wait for all results', 'Disable search'], 1, 'Old results are useless once the user typed more.'],
    ['iOS Low Data Mode shows up in code as…', ['NWPath.isConstrained', 'isExpensive only', 'A notification', 'It cannot be detected'], 0, 'isConstrained is true when the user turned on Low Data Mode.'],
    ['Which should you NOT retry automatically?', ['Timeout on GET /orders', 'Connection reset on GET /profile', '422 validation error on POST /address', 'DNS failure on GET /config'], 2, 'A 4xx error will fail the same way again; show it to the user.']
  ],
  res: [['Android: monitor connectivity status', 'https://developer.android.com/develop/connectivity/network-ops/reading-network-state'], ['Android: optimize network data usage (Data Saver)', 'https://developer.android.com/develop/connectivity/network-ops/data-saver'], ['Apple: URLSessionConfiguration', 'https://developer.apple.com/documentation/foundation/urlsessionconfiguration'], ['Apple: NWPath isConstrained', 'https://developer.apple.com/documentation/network/nwpath/isconstrained'], ['Flutter: dio package', 'https://pub.dev/packages/dio'], ['AWS: exponential backoff and jitter', 'https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/']]
}, {
  id: 'payments-poor-network', module: 'payments', title: 'Payments on a poor network: never charge twice, never lose a payment',
  why: 'The worst payment bugs happen on bad networks: the user is charged but the app says "failed", or taps again and pays twice. A few simple rules prevent both.',
  minutes: 18, level: 'Intermediate',
  eli5: 'Imagine paying at a shop by posting a cheque. If you do not hear back, you do not post a second cheque. You phone the shop and ask "did my cheque arrive?". In apps, the "phone call" is asking your server for the payment status.',
  points: [
    'A timeout does <b>not</b> mean the payment failed. The request may have reached the bank. Treat it as <b>unknown</b>, never as failed.',
    'Create an <b>idempotency key</b> (a unique id for this payment attempt) <b>before</b> the first request, save it, and send the same key on every retry. The server and gateway then charge at most once.',
    'Save a <b>pending payment</b> record locally (order id, key, amount, time) before calling the gateway, so the app can recover if it is killed or the phone loses signal.',
    'The truth comes from the <b>server</b>, updated by the gateway <b>webhook</b>. The app asks <code>GET /payments/{id}/status</code> and polls with backoff until the state is final.',
    'Disable the Pay button after the first tap and show "Processing your payment, please do not close the app".',
    'On app start and on resume, look for pending payments and check their status. The same goes for 3-D Secure / bank redirect flows where the return to the app can be lost.',
    'Show three different screens: <b>success</b>, <b>failed</b> (with the reason and "try again"), and <b>still checking</b> ("We will update you; you have not been charged twice").',
    'In-app purchases: Google Play can return <code>PENDING</code> purchases (cash, slow methods): do not unlock or acknowledge until <code>PURCHASED</code>, and query purchases in <code>onResume</code>. StoreKit 2: listen to <code>Transaction.updates</code> from app launch and call <code>finish()</code> only after your server has recorded the purchase.',
    'Use longer read timeouts for the payment confirm call (30-60 s) than for normal API calls.'
  ],
  deep: [
    ['Payment states on a bad network', `<div class="tw"><table><tr><th>What happened</th><th>State to show</th><th>What the app does</th></tr>
      <tr><td>Got a clear success from the server</td><td>Success</td><td>Clear the pending record, show receipt</td></tr>
      <tr><td>Got a clear decline (card declined, insufficient funds)</td><td>Failed</td><td>Show the reason, allow another try with a <b>new</b> idempotency key</td></tr>
      <tr><td>Timeout / connection lost after sending</td><td>Checking</td><td>Poll the status endpoint with backoff; keep the same key</td></tr>
      <tr><td>App killed during payment</td><td>Checking (on next launch)</td><td>Read the pending record, ask the server</td></tr>
      <tr><td>Status still unknown after a few minutes</td><td>Pending</td><td>Tell the user you will notify them (push) and show it in order history</td></tr></table></div>`],
    ['Step-by-step safe flow', `<ol><li>User taps Pay → disable the button.</li><li>App asks <b>your server</b> to create the payment (server sets the amount). Server returns <code>paymentId</code>.</li><li>App generates an idempotency key and saves <code>{paymentId, key, status: "pending"}</code> locally.</li><li>App confirms the payment through the gateway SDK or your server, sending the key.</li><li>Gateway sends a webhook to your server → server marks the payment paid or failed.</li><li>App gets the result, or if it timed out, polls <code>GET /payments/{id}/status</code> (2 s, 4 s, 8 s… up to about a minute).</li><li>Final state → update UI, clear the local pending record.</li><li>On every app start: check any pending records left over.</li></ol>`],
    ['Retry: same key or new key?', `<div class="tw"><table><tr><th>Case</th><th>Key</th></tr>
      <tr><td>Timeout or connection error on the same attempt</td><td><b>Same</b> key (so it cannot charge twice)</td></tr>
      <tr><td>The payment clearly failed and the user tries again (maybe another card)</td><td><b>New</b> key</td></tr>
      <tr><td>User changed the amount or cart</td><td>New payment on the server, new key</td></tr></table></div>`],
    ['Server side (what to ask your backend team)', `<ul><li>Store idempotency keys and return the first result for repeats.</li><li>Expose a status endpoint for each payment.</li><li>Handle gateway webhooks, check their signature, and process them only once.</li><li>Run a reconciliation job that compares your records with the gateway every day.</li><li>Send a push notification when a pending payment becomes final.</li></ul>`],
    ['Common mistakes', `<ul><li>Showing "Payment failed" on a timeout: the user pays again and is charged twice.</li><li>Making a new idempotency key on every retry: the protection is gone.</li><li>Trusting the app callback instead of the server webhook.</li><li>Not handling the app being killed during a bank redirect.</li><li>Acknowledging or unlocking a Google Play purchase while it is still PENDING.</li><li>Calling StoreKit <code>finish()</code> before the server saved the purchase: if the server call fails, the purchase is lost.</li></ul>`]
  ],
  code: [
    { label: 'Dart (flow)', lang: 'dart', code: src`
      Future<PaymentResult> pay(Order order) async {
        final created = await api.createPayment(orderId: order.id);        // server sets the amount
        final key = const Uuid().v4();                                     // once per attempt
        await pendingStore.save(PendingPayment(created.paymentId, key));   // survives app kill

        try {
          final r = await api.confirmPayment(created.paymentId, idempotencyKey: key)
              .timeout(const Duration(seconds: 45));
          await pendingStore.remove(created.paymentId);
          return r;
        } on TimeoutException {
          return checkStatus(created.paymentId);                           // unknown, not failed
        } on DioException catch (e) {
          if (e.response != null) rethrow;                                 // server answered: real error
          return checkStatus(created.paymentId);                           // connection lost
        }
      }

      Future<PaymentResult> checkStatus(String paymentId) async {
        var wait = const Duration(seconds: 2);
        for (var i = 0; i < 6; i++) {
          try {
            final s = await api.paymentStatus(paymentId);
            if (s.isFinal) { await pendingStore.remove(paymentId); return s; }
          } catch (_) { /* still offline: keep waiting */ }
          await Future.delayed(wait);
          wait *= 2;
        }
        return PaymentResult.pending(paymentId);                           // show "still checking"
      }` },
    { label: 'Kotlin (on app start)', lang: 'kotlin', code: src`
      class PendingPaymentChecker(
          private val store: PendingPaymentDao,
          private val api: PaymentApi
      ) {
          // Call from Application start and when the app returns to foreground
          suspend fun checkAll() {
              for (p in store.getAll()) {
                  val status = runCatching { api.status(p.paymentId) }.getOrNull() ?: continue
                  when (status.state) {
                      "succeeded" -> { store.delete(p); notifySuccess(p) }
                      "failed" -> { store.delete(p); notifyFailed(p, status.reason) }
                      else -> Unit                     // still processing: check again later
                  }
              }
          }
      }

      // Pay button: only one tap
      Button(onClick = { vm.pay() }, enabled = state !is PayState.Processing) {
          Text(if (state is PayState.Processing) "Processing…" else "Pay")
      }` },
    { label: 'Kotlin (Play pending)', lang: 'kotlin', code: src`
      fun handlePurchase(purchase: Purchase) {
          when (purchase.purchaseState) {
              Purchase.PurchaseState.PURCHASED -> {
                  // send purchase.purchaseToken to your server; server verifies,
                  // grants access and acknowledges (within 3 days)
                  viewModelScope.launch { backend.verifyAndGrant(purchase.purchaseToken) }
              }
              Purchase.PurchaseState.PENDING -> {
                  showMessage("Your payment is pending. We will unlock it once it is complete.")
                  // do NOT grant or acknowledge yet
              }
              else -> Unit
          }
      }

      override fun onResume() {
          super.onResume()
          billing.queryPurchasesAsync(
              QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build()
          ) { _, purchases -> purchases.forEach(::handlePurchase) }   // catches purchases finished while away
      }` },
    { label: 'Swift (StoreKit 2)', lang: 'swift', code: src`
      @MainActor
      final class Store {
          private var updates: Task<Void, Never>?

          func start() {                                   // call at app launch
              updates = Task {
                  for await result in Transaction.updates {
                      await self.handle(result)            // purchases that finished later or on another device
                  }
              }
          }

          func handle(_ result: VerificationResult<Transaction>) async {
              guard case .verified(let tx) = result else { return }
              do {
                  try await backend.recordPurchase(tx.id, product: tx.productID)   // server first
                  await tx.finish()                                                 // then finish
              } catch {
                  // network failed: do not finish; StoreKit will deliver it again
              }
          }
      }` }
  ],
  say: 'On a bad network I treat a payment timeout as unknown, not failed. I create an idempotency key before the first attempt and reuse it on retries, save a pending record locally, poll the server status endpoint with backoff, and check pending payments on every app start. The server, updated by the gateway webhook, is the source of truth. For in-app purchases I do not unlock or acknowledge PENDING Play purchases and only finish StoreKit transactions after my server has stored them.',
  trap: 'Showing "Payment failed, try again" after a timeout. The money often went through; the user pays again and you now have a refund and an angry review.',
  tryit: 'In a test build, make the confirm call wait 60 seconds on the server, turn on airplane mode while it is waiting, kill the app, turn the network back on and reopen. Does the app find the payment and show the right result?',
  iq: 'A user taps Pay, the request times out, and the app does not know if the payment succeeded. What do you do?',
  quiz: [
    ['The confirm call times out. What should the app show?', ['Payment failed', 'Checking payment status…', 'Success', 'Nothing'], 1, 'The money may have moved; ask the server.'],
    ['When retrying the same attempt after a timeout, the idempotency key should be…', ['New', 'The same', 'Removed', 'The card number'], 1, 'Same key = the server returns the first result instead of charging again.'],
    ['Where does the final truth about a payment come from?', ['The app UI', 'Your server, updated by the gateway webhook', 'The phone\'s notification', 'The user'], 1, 'App callbacks can be lost on bad networks.'],
    ['A Google Play purchase is PENDING. You should…', ['Unlock and acknowledge it', 'Tell the user it is pending and wait for PURCHASED', 'Consume it', 'Refund it'], 1, 'Acknowledge only after it becomes PURCHASED.'],
    ['When should you call finish() on a StoreKit transaction?', ['Immediately', 'After your server has recorded it', 'Never', 'On app close'], 1, 'If you finish first and the server call fails, the purchase is lost.'],
    ['The app was killed in the middle of a bank (3-D Secure) redirect. On next launch you…', ['Do nothing', 'Read the saved pending payment and check its status', 'Charge again', 'Delete the order'], 1, 'That is why you save the pending record before paying.']
  ],
  res: [['Stripe: idempotent requests', 'https://docs.stripe.com/api/idempotent_requests'], ['Android: integrate Play Billing (pending purchases)', 'https://developer.android.com/google/play/billing/integrate'], ['Apple: Transaction.updates', 'https://developer.apple.com/documentation/storekit/transaction/updates'], ['Apple: In-App Purchase (StoreKit)', 'https://developer.apple.com/documentation/storekit/in-app-purchase']]
});

/* ========== In-depth sections for intermediate and senior lessons ========== */
var DEEP = {
  'android-architecture': [
    ['The layers in plain words', `<div class="tw"><table><tr><th>Layer</th><th>What it does</th><th>Example</th></tr>
      <tr><td>UI (Compose / Views)</td><td>Shows state, sends user actions up</td><td><code>OrdersScreen</code></td></tr>
      <tr><td>ViewModel</td><td>Holds screen state, survives rotation, calls use cases or repositories</td><td><code>OrdersViewModel</code> with a <code>StateFlow</code></td></tr>
      <tr><td>Domain (optional)</td><td>Business rules shared by screens</td><td><code>CalculateCartTotal</code></td></tr>
      <tr><td>Data (repository)</td><td>Decides where data comes from: network, database, cache</td><td><code>OrderRepository</code></td></tr>
      <tr><td>Data sources</td><td>Retrofit API, Room DAO, DataStore</td><td><code>OrderApi</code>, <code>OrderDao</code></td></tr></table></div>
      <p>The rule: each layer only knows the one below it. The UI never calls Retrofit directly; the repository never touches a View.</p>`],
    ['When is a domain layer worth it?', `<p>Skip it for small apps: ViewModel → Repository is enough. Add use cases when the same rule (pricing, permissions, validation) is needed by several ViewModels, or when a ViewModel grows past a few hundred lines of logic.</p>`],
    ['Modules: when to split', `<ul><li><b>One module</b>: small app, one or two developers.</li><li><b>Feature modules</b> (<code>:feature:orders</code>, <code>:core:network</code>): bigger teams, faster incremental builds, clear ownership.</li><li>Rule: feature modules depend on core modules, never on each other.</li></ul>`]
  ],
  'ios-architecture': [
    ['Common iOS patterns compared', `<div class="tw"><table><tr><th>Pattern</th><th>Idea</th><th>Good for</th></tr>
      <tr><td>MVC (UIKit)</td><td>ViewController does a lot</td><td>Small screens; grows into "Massive View Controller"</td></tr>
      <tr><td>MVVM</td><td>View model holds state; view observes it</td><td>SwiftUI and most modern apps</td></tr>
      <tr><td>MVVM + Coordinator</td><td>A coordinator object owns navigation</td><td>UIKit apps with complex flows</td></tr>
      <tr><td>TCA / Redux-like</td><td>One state, actions, reducers</td><td>Teams that want strict, testable state</td></tr>
      <tr><td>Clean / VIPER</td><td>Many small roles per screen</td><td>Very large teams; heavy for small apps</td></tr></table></div>`],
    ['Folder structure that scales', `<pre>App/            (entry, DI setup)
      Features/Orders/ (OrdersView, OrdersViewModel, OrderDetailView)
      Core/Networking/ (APIClient, Endpoint, errors)
      Core/Storage/    (SwiftData / Core Data, Keychain)
      Shared/UI/       (buttons, styles)</pre><p>Large apps move features into Swift packages so each can build and test on its own.</p>`]
  ],
  'app-lifecycles': [
    ['What to do at each stage', `<div class="tw"><table><tr><th>Moment</th><th>Android</th><th>iOS (SwiftUI)</th><th>Flutter</th><th>Do this</th></tr>
      <tr><td>Screen visible</td><td><code>onStart</code>/<code>onResume</code></td><td><code>.onAppear</code>, scenePhase <code>.active</code></td><td><code>AppLifecycleState.resumed</code></td><td>Start camera, location, refresh data</td></tr>
      <tr><td>Leaving</td><td><code>onPause</code>/<code>onStop</code></td><td>scenePhase <code>.inactive</code>/<code>.background</code></td><td><code>inactive</code>/<code>paused</code></td><td>Save drafts, stop sensors, pause video</td></tr>
      <tr><td>Destroyed</td><td><code>onDestroy</code> (not guaranteed)</td><td>No reliable callback</td><td><code>detached</code></td><td>Do not rely on it for saving</td></tr></table></div>`],
    ['Process death', `<p>When the app is in the background, the system can kill the process to free memory. When the user comes back, Android recreates the last screen, but your in-memory variables are gone. Save small UI state with <code>SavedStateHandle</code> / <code>rememberSaveable</code> (Android) or <code>RestorationMixin</code> (Flutter); keep real data in a database. Test it: Developer options → "Don\'t keep activities", or <code>adb shell am kill your.package</code>.</p>`]
  ],
  'main-thread': [
    ['What blocks the main thread?', `<div class="tw"><table><tr><th>Work</th><th>Where it belongs</th></tr>
      <tr><td>Network calls</td><td>Coroutines on <code>Dispatchers.IO</code> / async URLSession / Dart async (I/O does not block)</td></tr>
      <tr><td>Database queries</td><td>Room suspend functions, background context, Dart async</td></tr>
      <tr><td>Big JSON parsing, image resizing, encryption</td><td><code>Dispatchers.Default</code> / Task.detached / <code>Isolate.run</code></td></tr>
      <tr><td>Reading large files</td><td>Background I/O</td></tr>
      <tr><td>Updating the UI</td><td>Always the main thread</td></tr></table></div>`],
    ['Budgets to remember', `<ul><li>60 Hz screen: about <b>16 ms</b> per frame; 120 Hz: about <b>8 ms</b>.</li><li>Android shows an ANR dialog when the main thread is blocked about <b>5 seconds</b> for input.</li><li>iOS watchdog kills apps that take too long to launch or resume.</li></ul><p>Find problems with StrictMode (Android), the Main Thread Checker (Xcode) and the Flutter performance overlay.</p>`]
  ],
  'flutter-three-trees': [
    ['The three trees in one table', `<div class="tw"><table><tr><th>Tree</th><th>What it is</th><th>Lives</th><th>Cost</th></tr>
      <tr><td>Widget</td><td>Your description (config)</td><td>Recreated on every build</td><td>Very cheap</td></tr>
      <tr><td>Element</td><td>The live link between widget and render object; holds State</td><td>Kept while the type and key match</td><td>Medium</td></tr>
      <tr><td>RenderObject</td><td>Does layout and painting</td><td>Kept and updated</td><td>Expensive to create</td></tr></table></div>`],
    ['Why keys matter', `<p>When rebuilding, Flutter matches old and new widgets by <b>type and key</b>. Without keys in a reorderable list, State (like a checkbox or text field) can stay at the old position while the data moves. Use <code>ValueKey(item.id)</code> for list items, <code>UniqueKey</code> to force a fresh state, and <code>GlobalKey</code> only when you really need to reach a State from outside (forms), because it is costly.</p>`]
  ],
  'flutter-rendering': [
    ['One frame step by step', `<ol><li><b>Vsync</b> signal arrives.</li><li><b>Animate</b>: tickers update animation values.</li><li><b>Build</b>: dirty widgets rebuild.</li><li><b>Layout</b>: render objects measure (constraints down, sizes up).</li><li><b>Paint</b>: draw commands recorded into layers.</li><li><b>Composite</b>: layers sent to the raster thread.</li><li><b>Raster</b>: the engine (Impeller or Skia) draws on the GPU.</li></ol>
      <p>In DevTools, a slow <b>UI thread</b> bar means too much build/layout work in Dart; a slow <b>raster</b> bar means drawing is too heavy (big shadows, blur, saveLayer, huge images).</p>`],
    ['Cheap vs expensive to draw', `<div class="tw"><table><tr><th>Usually cheap</th><th>Can be expensive</th></tr>
      <tr><td>Solid colours, simple borders, text</td><td><code>Opacity</code> on big subtrees (use <code>FadeTransition</code> or colour alpha)</td></tr>
      <tr><td>Transforms, <code>RepaintBoundary</code> around animations</td><td><code>BackdropFilter</code> blur, large shadows, <code>ClipPath</code> with anti-aliasing</td></tr>
      <tr><td>Images decoded at display size</td><td>4000px photos shown in a 100px avatar</td></tr></table></div>`]
  ],
  'dart-event-loop': [
    ['Order of execution', `<ol><li>Run the current synchronous code to the end.</li><li>Run <b>all</b> microtasks (<code>scheduleMicrotask</code>, completed Future callbacks).</li><li>Take the next <b>event</b> (timer, I/O, tap, frame) and repeat.</li></ol><p>Because microtasks all run before the next event, an endless chain of microtasks can starve the UI just like a long loop.</p>`],
    ['Isolates: when and how', `<div class="tw"><table><tr><th>Need</th><th>Use</th></tr>
      <tr><td>One heavy job (parse big JSON, compress an image)</td><td><code>Isolate.run(() =&gt; work(data))</code> or <code>compute</code></td></tr>
      <tr><td>Long-lived worker receiving many messages</td><td><code>Isolate.spawn</code> with <code>SendPort</code>/<code>ReceivePort</code></td></tr>
      <tr><td>Waiting for network or disk</td><td>Nothing extra: plain async is enough</td></tr></table></div><p>Isolates do not share memory; data is copied (or moved) between them, so sending huge objects back and forth has a cost.</p>`]
  ],
  'flutter-rebuilds': [
    ['Ways to rebuild less', `<div class="tw"><table><tr><th>Technique</th><th>What it does</th></tr>
      <tr><td><code>const</code> widgets</td><td>Same instance, skipped on rebuild</td></tr>
      <tr><td>Split into small widgets</td><td>Only the part that changed rebuilds</td></tr>
      <tr><td>Push state down</td><td>Keep <code>setState</code> in the smallest widget that needs it</td></tr>
      <tr><td><code>BlocSelector</code>, <code>context.select</code>, Riverpod <code>select</code></td><td>Rebuild only when one field changes</td></tr>
      <tr><td><code>ValueListenableBuilder</code> / <code>AnimatedBuilder</code> with <code>child</code></td><td>Rebuild only the changing part; pass static parts as <code>child</code></td></tr>
      <tr><td><code>RepaintBoundary</code></td><td>Stops repaint spreading (for animations)</td></tr></table></div>`],
    ['How to find extra rebuilds', `<p>Turn on "Track widget rebuilds" in Flutter DevTools (Inspector), scroll and tap, and look for widgets rebuilding hundreds of times. Rebuilding is often fine; fix it only when the frame chart shows slow frames.</p>`]
  ],
  'state-options': [
    ['Which state management for which app?', `<div class="tw"><table><tr><th>Situation</th><th>Good fit</th></tr>
      <tr><td>Learning, tiny app, local UI state</td><td><code>setState</code>, <code>ValueNotifier</code></td></tr>
      <tr><td>Small to medium app, simple sharing</td><td>Provider or Riverpod</td></tr>
      <tr><td>Medium to large app, team wants strict events and easy tests</td><td>BLoC / Cubit</td></tr>
      <tr><td>Lots of async data, caching, dependency injection built in</td><td>Riverpod</td></tr>
      <tr><td>Quick prototypes, all-in-one (routing, DI, state)</td><td>GetX (popular, but many teams avoid it for large codebases)</td></tr></table></div>
      <p>The tool matters less than the rules: one source of truth, immutable state, no business logic in widgets, and tests for the logic.</p>`],
    ['Questions to ask before choosing', `<ul><li>What does the team already know?</li><li>How will we test it?</li><li>How do we handle loading, error and empty states consistently?</li><li>How do screens share data (cart, user)?</li><li>Is the package actively maintained?</li></ul>`]
  ],
  'bloc-cubit': [
    ['Cubit or Bloc?', `<div class="tw"><table><tr><th></th><th>Cubit</th><th>Bloc</th></tr>
      <tr><td>Input</td><td>Method calls: <code>cubit.load()</code></td><td>Events: <code>bloc.add(LoadOrders())</code></td></tr>
      <tr><td>Code size</td><td>Small</td><td>More classes</td></tr>
      <tr><td>Event transformers (debounce search, drop duplicate taps)</td><td>Manual</td><td>Built in (<code>bloc_concurrency</code>)</td></tr>
      <tr><td>Trace of what happened</td><td>State changes</td><td>Events and transitions</td></tr>
      <tr><td>Use when</td><td>Most screens</td><td>Search, complex flows, need for event history</td></tr></table></div>`],
    ['Widget cheat sheet', `<ul><li><code>BlocBuilder</code>: rebuild UI from state.</li><li><code>BlocListener</code>: one-time actions (navigate, snackbar), no rebuild.</li><li><code>BlocConsumer</code>: both.</li><li><code>BlocSelector</code>: rebuild only when one value changes.</li><li><code>buildWhen</code> / <code>listenWhen</code>: filter changes.</li></ul>`],
    ['Common mistakes', `<ul><li>Emitting the same mutable list after changing it: no rebuild. Emit a new list.</li><li>Showing a snackbar inside <code>BlocBuilder</code>: it shows again on every rebuild. Use a listener.</li><li>Calling <code>emit</code> after <code>close()</code> (async work finished late): check <code>isClosed</code>.</li></ul>`]
  ],
  'native-state': [
    ['Same idea, three platforms', `<div class="tw"><table><tr><th>Concept</th><th>Android (Compose)</th><th>iOS (SwiftUI)</th><th>Flutter</th></tr>
      <tr><td>Local state</td><td><code>remember { mutableStateOf() }</code></td><td><code>@State</code></td><td><code>setState</code></td></tr>
      <tr><td>Survives rotation / restore</td><td><code>rememberSaveable</code></td><td><code>@SceneStorage</code></td><td><code>RestorationMixin</code></td></tr>
      <tr><td>Screen state holder</td><td>ViewModel + StateFlow</td><td><code>@Observable</code> class</td><td>Cubit / Notifier</td></tr>
      <tr><td>Child edits parent value</td><td>value + onValueChange</td><td><code>@Binding</code></td><td>value + ValueChanged</td></tr>
      <tr><td>App-wide values</td><td>CompositionLocal / DI</td><td><code>@Environment</code></td><td>InheritedWidget / Provider</td></tr></table></div>`]
  ],
  'kotlin-coroutines': [
    ['Which dispatcher?', `<div class="tw"><table><tr><th>Dispatcher</th><th>For</th></tr>
      <tr><td><code>Dispatchers.Main</code></td><td>Updating UI (default in <code>viewModelScope</code>)</td></tr>
      <tr><td><code>Dispatchers.IO</code></td><td>Blocking I/O: files, old blocking libraries (Retrofit and Room suspend functions already switch for you)</td></tr>
      <tr><td><code>Dispatchers.Default</code></td><td>CPU work: sorting big lists, parsing, image work</td></tr></table></div>`],
    ['launch vs async, scopes', `<ul><li><code>launch</code>: fire and forget, returns a <code>Job</code>. <code>async</code>: returns a <code>Deferred</code> you <code>await</code>, for parallel results.</li>
      <li><code>viewModelScope</code> cancels when the ViewModel is cleared; <code>lifecycleScope</code> when the Activity/Fragment is destroyed. Avoid <code>GlobalScope</code>.</li>
      <li><code>coroutineScope { }</code>: if one child fails, all fail. <code>supervisorScope { }</code>: children fail on their own.</li>
      <li>Catching <code>Exception</code> also catches <code>CancellationException</code>; rethrow it so cancellation still works.</li></ul>`],
    ['Flow in one minute', `<p><code>Flow</code> is a stream of values (like a Dart Stream). <code>StateFlow</code> always has a current value (good for UI state). <code>SharedFlow</code> is for events. Useful operators: <code>map</code>, <code>filter</code>, <code>debounce</code> (search box), <code>flatMapLatest</code> (cancel old search), <code>combine</code> (merge two sources), <code>catch</code>, <code>retry</code>.</p>`]
  ],
  'swift-concurrency': [
    ['Tools and when to use them', `<div class="tw"><table><tr><th>Tool</th><th>Use for</th></tr>
      <tr><td><code>async</code>/<code>await</code></td><td>Any call that waits (network, disk)</td></tr>
      <tr><td><code>async let</code></td><td>A few calls in parallel</td></tr>
      <tr><td><code>TaskGroup</code></td><td>Many parallel calls (download 20 images)</td></tr>
      <tr><td><code>Task { }</code></td><td>Start async work from sync code (a button tap)</td></tr>
      <tr><td><code>.task { }</code> in SwiftUI</td><td>Work tied to a view\'s lifetime (auto-cancelled)</td></tr>
      <tr><td><code>actor</code></td><td>Protect shared mutable state (a cache) from data races</td></tr>
      <tr><td><code>@MainActor</code></td><td>Code that must run on the main thread (view models, UI)</td></tr></table></div>`],
    ['Cancellation', `<p>Swift tasks are cancelled cooperatively: the task gets a flag, and your code must check <code>Task.isCancelled</code> or call <code>try Task.checkCancellation()</code> in long loops. URLSession calls stop on their own when cancelled.</p>`]
  ],
  'callbacks-async': [
    ['Turning callbacks into async code', `<div class="tw"><table><tr><th>Platform</th><th>Bridge</th></tr>
      <tr><td>Kotlin</td><td><code>suspendCancellableCoroutine</code> (one result), <code>callbackFlow</code> (many results)</td></tr>
      <tr><td>Swift</td><td><code>withCheckedThrowingContinuation</code> (one), <code>AsyncStream</code> (many)</td></tr>
      <tr><td>Dart</td><td><code>Completer</code> (one), <code>StreamController</code> (many)</td></tr></table></div>
      <p>Rules: resume exactly once (twice crashes in Swift), always handle the error path, and remove listeners when the caller cancels.</p>`],
    ['Common callback bugs', `<ul><li>Callback called twice (success then error): guard with a flag.</li><li>Callback never called (timeout missing): add a timeout.</li><li>Callback arrives on a background thread and touches UI: switch to main.</li><li>Callback keeps a screen alive after it closed: unregister or use weak references.</li></ul>`]
  ]
};
Object.assign(DEEP, {
  'storage-options': [
    ['Where should this data live?', `<div class="tw"><table><tr><th>Data</th><th>Android</th><th>iOS</th><th>Flutter</th></tr>
      <tr><td>Small settings (theme, onboarding seen)</td><td>DataStore</td><td>UserDefaults / <code>@AppStorage</code></td><td>shared_preferences</td></tr>
      <tr><td>Tokens, passwords, keys</td><td>Keystore + EncryptedFile / encrypted DataStore</td><td>Keychain</td><td>flutter_secure_storage</td></tr>
      <tr><td>Lists you search, sort, filter, sync</td><td>Room</td><td>SwiftData / Core Data / GRDB</td><td>drift, sqflite, Isar, ObjectBox</td></tr>
      <tr><td>Photos, PDFs, downloads</td><td>App files dir / cache dir</td><td>Documents / Caches</td><td>path_provider + File</td></tr>
      <tr><td>Temporary API responses</td><td>OkHttp cache or a DB table with timestamps</td><td>URLCache</td><td>dio cache interceptor or DB</td></tr></table></div>`],
    ['Simple rules', `<ul><li>Never store secrets in plain preferences.</li><li>Do not put big JSON blobs in preferences; they are loaded into memory all at once.</li><li>Cache folders can be cleared by the system: only put re-downloadable things there.</li><li>Plan migrations from day one: every schema change needs one.</li></ul>`]
  ],
  'room-sqlite': [
    ['Room building blocks', `<div class="tw"><table><tr><th>Piece</th><th>Job</th></tr>
      <tr><td><code>@Entity</code></td><td>A table (a data class)</td></tr>
      <tr><td><code>@Dao</code></td><td>Queries: <code>@Query</code>, <code>@Insert</code>, <code>@Upsert</code>, <code>@Delete</code></td></tr>
      <tr><td><code>@Database</code></td><td>Lists entities and the version number</td></tr>
      <tr><td><code>Flow&lt;List&lt;T&gt;&gt;</code> return type</td><td>Screen updates automatically when the table changes</td></tr>
      <tr><td><code>@Transaction</code></td><td>Several writes succeed or fail together</td></tr>
      <tr><td>Migrations / AutoMigration</td><td>Change the schema without deleting user data</td></tr></table></div>`],
    ['Migration checklist', `<ol><li>Bump the database version.</li><li>Add an <code>AutoMigration</code> (simple adds) or a manual <code>Migration</code> with SQL (renames, data moves).</li><li>Export the schema (<code>exportSchema = true</code>) and commit the JSON files.</li><li>Test with <code>MigrationTestHelper</code> from the oldest version you still support.</li><li>Never use <code>fallbackToDestructiveMigration()</code> in production unless losing local data is truly fine.</li></ol>`]
  ],
  'caching-strategies': [
    ['Which caching strategy?', `<div class="tw"><table><tr><th>Strategy</th><th>How it works</th><th>Good for</th></tr>
      <tr><td>Cache first</td><td>Show cache; fetch only if missing or expired</td><td>Country lists, categories, config</td></tr>
      <tr><td>Network first</td><td>Try network; fall back to cache on failure</td><td>Balances, order status</td></tr>
      <tr><td>Stale while revalidate</td><td>Show cache now, refresh in background, update the screen</td><td>Feeds, product lists, dashboards</td></tr>
      <tr><td>Network only</td><td>Never cache</td><td>Payments, OTP, one-time tokens</td></tr>
      <tr><td>Cache only</td><td>Read local data only</td><td>Offline mode, drafts</td></tr></table></div>`],
    ['Deciding when the cache is old', `<ul><li>Store a <code>fetchedAt</code> timestamp with each cached item and a max age per type.</li><li>Respect HTTP <code>Cache-Control</code> / <code>ETag</code> when the server sends them (OkHttp and URLCache can do this for you).</li><li>Clear user-specific caches on logout.</li><li>Memory cache (LRU) for things used again in seconds (images); disk cache for things used again tomorrow.</li></ul>`]
  ],
  'offline-first': [
    ['The basic flow', `<ol><li>UI reads only from the local database (single source of truth).</li><li>A repository fetches from the network and writes to the database.</li><li>User changes are saved locally first with a <code>pending</code> flag, then put in an outbox.</li><li>A background job (WorkManager / BGTaskScheduler / workmanager plugin) sends the outbox when online.</li><li>The server answer updates the local row (status <code>synced</code> or <code>failed</code>).</li></ol>`],
    ['Conflicts and failure cases', `<div class="tw"><table><tr><th>Case</th><th>What to do</th></tr>
      <tr><td>Same item edited on two devices</td><td>Pick a rule: last write wins (simple), server wins, or merge fields; show the user when it matters</td></tr>
      <tr><td>Request sent but reply lost</td><td>Use an idempotency key so the retry does not create a duplicate</td></tr>
      <tr><td>Server rejects the change (validation)</td><td>Mark the item failed, show it, let the user fix it</td></tr>
      <tr><td>Item deleted on server</td><td>Use soft deletes or a "deleted ids" list in sync responses</td></tr>
      <tr><td>App killed mid-sync</td><td>Outbox in the database survives; the job resumes</td></tr></table></div>`]
  ],
  'db-optimization': [
    ['Quick wins', `<ul><li>Add an <b>index</b> on columns you filter or sort by (<code>WHERE status = ?</code>, <code>ORDER BY created_at</code>).</li><li>Select only the columns you need.</li><li>Use <b>paging</b> (LIMIT/OFFSET or keyset) for long lists.</li><li>Wrap many inserts in <b>one transaction</b>: hundreds of times faster than separate inserts.</li><li>Avoid N+1: load related rows with a JOIN or <code>@Relation</code>, not a query per item.</li><li>Run <code>EXPLAIN QUERY PLAN</code> to see whether an index is used.</li></ul>`],
    ['When an index hurts', `<p>Every index makes inserts and updates a bit slower and uses space. Do not index every column; index the ones in your real slow queries.</p>`]
  ],
  'memory-management': [
    ['Common leaks by platform', `<div class="tw"><table><tr><th>Platform</th><th>Typical leak</th><th>Fix</th></tr>
      <tr><td>Android</td><td>Activity/Context kept in a singleton or static field</td><td>Use <code>applicationContext</code>; clear references</td></tr>
      <tr><td>Android</td><td>Listener registered, never unregistered</td><td>Unregister in the matching lifecycle callback</td></tr>
      <tr><td>iOS</td><td>Closure captures <code>self</code> strongly</td><td><code>[weak self]</code></td></tr>
      <tr><td>iOS</td><td>Delegate declared strong</td><td><code>weak var delegate</code></td></tr>
      <tr><td>Flutter</td><td>Controller or StreamSubscription not disposed</td><td><code>dispose()</code> / <code>cancel()</code></td></tr>
      <tr><td>All</td><td>Huge images decoded at full size</td><td>Decode at display size; use image libraries</td></tr></table></div>`],
    ['Tools', `<ul><li>Android: LeakCanary (debug builds), Android Studio Memory Profiler, heap dumps.</li><li>iOS: Xcode Memory Graph Debugger, Instruments Leaks and Allocations.</li><li>Flutter: DevTools Memory tab, leak_tracker.</li></ul><p>Test by opening and closing a screen ten times; memory should go back down.</p>`]
  ],
  'jank-and-startup': [
    ['Startup checklist', `<ol><li>Measure first: cold start time in release mode (Android vitals, Xcode Organizer, <code>flutter run --profile --trace-startup</code>).</li><li>Move SDK setup out of <code>Application.onCreate</code>/<code>main()</code> when it can wait (analytics, chat SDK).</li><li>Do not block the first frame on network calls; show cached or skeleton UI.</li><li>Android: add Baseline Profiles; use the SplashScreen API.</li><li>Flutter: defer heavy plugin init; consider deferred loading for rarely used features.</li></ol>`],
    ['Cold, warm and hot start', `<div class="tw"><table><tr><th>Type</th><th>Meaning</th></tr>
      <tr><td>Cold</td><td>Process not running; everything loads from zero. The slowest and most important to measure.</td></tr>
      <tr><td>Warm</td><td>Process alive but the screen must be recreated.</td></tr>
      <tr><td>Hot</td><td>App was in the background; just brought to front.</td></tr></table></div>`]
  ],
  'cpu-battery': [
    ['Battery drainers and fixes', `<div class="tw"><table><tr><th>Drainer</th><th>Better approach</th></tr>
      <tr><td>High-accuracy GPS all the time</td><td>Balanced accuracy, distance filter, stop when not needed</td></tr>
      <tr><td>Polling the server every few seconds</td><td>Push notifications or a socket while on screen; WorkManager for periodic sync</td></tr>
      <tr><td>Wake locks held too long</td><td>Let WorkManager manage them</td></tr>
      <tr><td>Animations running off screen</td><td>Pause tickers/animations when hidden</td></tr>
      <tr><td>Many small network requests</td><td>Batch them; the radio stays awake after each request</td></tr></table></div>`]
  ],
  'lists-images': [
    ['Image checklist', `<ul><li>Ask the server for the size you need (thumbnails), not the original photo.</li><li>Decode at display size: Coil/Glide do this; in Flutter set <code>cacheWidth</code>/<code>memCacheWidth</code>.</li><li>Use memory + disk caching (Coil, Glide, Kingfisher/SDWebImage, cached_network_image).</li><li>Show placeholders with a fixed size so the list does not jump.</li><li>Prefer WebP/AVIF for smaller downloads.</li></ul>`],
    ['List checklist', `<ul><li>Lazy lists only (LazyColumn, RecyclerView, List, ListView.builder).</li><li>Stable keys / ids.</li><li>Keep row layouts flat and simple.</li><li>No heavy work inside the row build/bind.</li><li>Paging for long server lists.</li></ul>`]
  ],
  'responsive-layouts': [
    ['Breakpoints that work', `<div class="tw"><table><tr><th>Width</th><th>Typical device</th><th>Layout</th></tr>
      <tr><td>&lt; 600dp</td><td>Phone portrait</td><td>One column, bottom navigation</td></tr>
      <tr><td>600 – 840dp</td><td>Small tablet, foldable open, phone landscape</td><td>Two columns or navigation rail</td></tr>
      <tr><td>&gt; 840dp</td><td>Large tablet, desktop</td><td>List + detail side by side, navigation drawer</td></tr></table></div>
      <p>These follow Material "window size classes". Base layout on the <b>window</b> size, not the device type, because of split screen and foldables.</p>`],
    ['Tools per platform', `<ul><li>Compose: <code>currentWindowAdaptiveInfo()</code>, <code>ListDetailPaneScaffold</code>, <code>NavigationSuiteScaffold</code>.</li><li>SwiftUI: size classes (<code>horizontalSizeClass</code>), <code>NavigationSplitView</code>, <code>ViewThatFits</code>.</li><li>Flutter: <code>LayoutBuilder</code>, <code>MediaQuery.sizeOf</code>, <code>NavigationRail</code>.</li></ul>`]
  ],
  'ui-packages': [
    ['Choosing a package safely', `<ol><li>Check last release date and open issues.</li><li>Check pub.dev score / GitHub stars, but also who maintains it.</li><li>Check platform support (Android, iOS, web).</li><li>Read the licence.</li><li>Wrap it behind your own small widget or interface so you can replace it later.</li></ol>`]
  ],
  'localization-rtl': [
    ['Localization checklist', `<ul><li>No hard-coded user-visible text.</li><li>Use plurals and placeholders, never string concatenation.</li><li>Format dates, numbers and currency with the locale (<code>intl</code>, <code>NumberFormat</code>, <code>DateFormatter</code>).</li><li>Use start/end instead of left/right; mirror directional icons (back arrow).</li><li>Leave room: German and Russian text is often 30% longer than English.</li><li>Test with a pseudo-locale (Android) or double-length strings.</li></ul>`],
    ['Per-app language', `<p>Android 13+ and iOS let users choose a language per app in system settings. Support it with <code>locales_config.xml</code> on Android and by listing localizations on iOS; in Flutter, read the system locale and offer an in-app picker as well.</p>`]
  ],
  'http-interceptors': [
    ['What interceptors are used for', `<div class="tw"><table><tr><th>Job</th><th>Interceptor</th></tr>
      <tr><td>Add <code>Authorization</code> header</td><td>Auth interceptor</td></tr>
      <tr><td>Refresh token on 401 and retry once</td><td>Authenticator (OkHttp) / dio <code>QueuedInterceptor</code></td></tr>
      <tr><td>Add app version, language, device id headers</td><td>Header interceptor</td></tr>
      <tr><td>Log requests in debug only</td><td>Logging interceptor (hide tokens)</td></tr>
      <tr><td>Retry on timeouts for safe requests</td><td>Retry interceptor (GET only, with backoff)</td></tr></table></div>`],
    ['Token refresh race', `<p>If five requests get 401 at once, you must refresh the token <b>once</b>, make the others wait, then retry all five. Use a lock or a queued interceptor. If refresh fails, log out cleanly.</p>`]
  ],
  'sockets': [
    ['Socket, SSE, polling or push?', `<div class="tw"><table><tr><th>Need</th><th>Use</th></tr>
      <tr><td>Two-way live chat, live tracking while on screen</td><td>WebSocket</td></tr>
      <tr><td>Server-to-client updates only (live scores, order status)</td><td>Server-Sent Events or WebSocket</td></tr>
      <tr><td>Updates when the app is closed</td><td>Push notifications (FCM / APNs)</td></tr>
      <tr><td>Rare checks</td><td>Polling with a sensible interval</td></tr></table></div>`],
    ['Reconnect rules', `<ul><li>Reconnect with exponential backoff and jitter (1s, 2s, 4s… up to a cap).</li><li>Send heartbeats (ping/pong) to detect dead connections.</li><li>After reconnecting, fetch missed messages (send the last message id you saw).</li><li>Close the socket when the app goes to background; rely on push instead.</li></ul>`]
  ],
  'network-failures': [
    ['Failure → what the user sees', `<div class="tw"><table><tr><th>Failure</th><th>Show</th><th>Do</th></tr>
      <tr><td>No internet</td><td>"You are offline" + cached data</td><td>Retry when connectivity returns</td></tr>
      <tr><td>Timeout</td><td>"Taking longer than usual" + Retry</td><td>Retry safe requests with backoff</td></tr>
      <tr><td>401</td><td>Nothing, if refresh works; else "Please log in again"</td><td>Refresh token</td></tr>
      <tr><td>4xx validation</td><td>Server message next to the field</td><td>Do not retry</td></tr>
      <tr><td>5xx</td><td>"Something went wrong" + Retry</td><td>Report to crash/analytics</td></tr>
      <tr><td>Payment request timeout</td><td>"Checking payment status…"</td><td>Ask the server for the status; never just resend</td></tr></table></div>`],
    ['Connectivity is not internet', `<p>Being connected to Wi-Fi does not mean the internet works (captive portals, dead routers). Use connectivity APIs as a hint, but trust the actual request result.</p>`]
  ]
});
Object.assign(DEEP, {
  'platform-channels': [
    ['Which channel type?', `<div class="tw"><table><tr><th>Channel</th><th>Direction</th><th>Use for</th></tr>
      <tr><td><code>MethodChannel</code></td><td>Call and get one answer</td><td>"Get battery level", "start NFC scan"</td></tr>
      <tr><td><code>EventChannel</code></td><td>Native sends many events to Dart</td><td>Sensor data, scan results, connection status</td></tr>
      <tr><td><code>BasicMessageChannel</code></td><td>Free-form messages both ways</td><td>Custom protocols (rare)</td></tr>
      <tr><td>Pigeon</td><td>Generated, type-safe method calls</td><td>Anything non-trivial: no string method names, no casting maps</td></tr>
      <tr><td>FFI (<code>dart:ffi</code>)</td><td>Direct calls into C</td><td>Fast native libraries (crypto, image codecs)</td></tr></table></div>`],
    ['Rules that prevent crashes', `<ul><li>Always reply exactly once (<code>result.success</code>, <code>result.error</code> or <code>notImplemented</code>).</li><li>Reply on the main thread on Android.</li><li>Do heavy native work on a background thread, then reply.</li><li>Use only supported types (numbers, strings, lists, maps, byte arrays) or Pigeon classes.</li><li>Handle <code>PlatformException</code> and <code>MissingPluginException</code> in Dart.</li></ul>`]
  ],
  'flutter-plugins': [
    ['Plugin anatomy', `<pre>my_plugin/
        lib/my_plugin.dart          (Dart API users call)
        android/src/main/kotlin/... (Android code)
        ios/Classes/...             (Swift code)
        example/                    (a demo app for testing)
        pubspec.yaml                (flutter: plugin: platforms: ...)</pre>
      <p>Bigger plugins use the <b>federated</b> layout: an app-facing package, a platform interface package, and one package per platform, so others can add platforms later.</p>`],
    ['Before adding any plugin', `<ul><li>Is it from a verified publisher or the Flutter team?</li><li>Does it support your min Android / iOS versions?</li><li>Does it add permissions to your Manifest or Info.plist (check the merged manifest)?</li><li>Is it updated for the latest Flutter and Android Gradle Plugin?</li></ul>`]
  ],
  'building-sdks': [
    ['SDK design checklist', `<ul><li>Small public API; everything else <code>internal</code>/private.</li><li>One clear init call with a config object; no hidden network calls at start.</li><li>No forced dependencies on big libraries (or keep versions flexible).</li><li>Never crash the host app: catch errors and report through callbacks.</li><li>Semantic versioning: breaking changes only in major versions; write a changelog.</li><li>Ship a sample app and a migration guide.</li></ul>`],
    ['How SDKs are shipped', `<div class="tw"><table><tr><th>Platform</th><th>Format</th><th>Channel</th></tr>
      <tr><td>Android</td><td>AAR</td><td>Maven Central / private Maven</td></tr>
      <tr><td>iOS</td><td>XCFramework or source</td><td>Swift Package Manager (CocoaPods is in maintenance mode)</td></tr>
      <tr><td>Flutter</td><td>Dart package / plugin</td><td>pub.dev or a private git dependency</td></tr></table></div>`]
  ],
  'platform-fallbacks': [
    ['Examples of fallbacks', `<div class="tw"><table><tr><th>Feature</th><th>Fallback</th></tr>
      <tr><td>NFC missing or turned off</td><td>QR code or manual entry; link to NFC settings</td></tr>
      <tr><td>Biometrics not enrolled</td><td>Device PIN or app password</td></tr>
      <tr><td>Google Play Services missing (some devices)</td><td>Non-GMS push/maps provider, or a reduced feature</td></tr>
      <tr><td>Web build has no plugin</td><td>Conditional import with a web implementation or a "not available" message</td></tr>
      <tr><td>Camera permission denied</td><td>Pick a photo from the gallery instead</td></tr></table></div>
      <p>Always check capability first (<code>isAvailable</code>), then permission, then use the feature, and design the "no" path as a real screen.</p>`]
  ],
  'third-party-libs': [
    ['Popular choices by job', `<div class="tw"><table><tr><th>Job</th><th>Android</th><th>iOS</th><th>Flutter</th></tr>
      <tr><td>Networking</td><td>Retrofit + OkHttp, Ktor</td><td>URLSession, Alamofire</td><td>dio, http</td></tr>
      <tr><td>Images</td><td>Coil, Glide</td><td>Kingfisher, SDWebImage</td><td>cached_network_image</td></tr>
      <tr><td>DI</td><td>Hilt, Koin</td><td>Factory, manual DI</td><td>get_it, Riverpod</td></tr>
      <tr><td>Local DB</td><td>Room</td><td>SwiftData, GRDB</td><td>drift, sqflite, Isar</td></tr>
      <tr><td>JSON</td><td>kotlinx.serialization, Moshi</td><td>Codable</td><td>json_serializable, freezed</td></tr></table></div>`]
  ],
  'permissions': [
    ['Permission flow that users accept', `<ol><li>Explain first, in your own UI, why you need it (at the moment the feature is used, not at app start).</li><li>Ask the system dialog.</li><li>If denied once: keep the app usable; offer the fallback.</li><li>If permanently denied: show a button that opens app settings.</li><li>Re-check every time (users can revoke in settings).</li></ol>`],
    ['Permissions that changed recently', `<ul><li>Android 13: <code>POST_NOTIFICATIONS</code> is a runtime permission; photo access split into media permissions.</li><li>Android 10+: background location is a separate request, usually granted in settings.</li><li>Android 14: users can grant access to <b>selected photos</b> only.</li><li>iOS: every permission needs a usage description string in Info.plist or the app crashes when asking.</li></ul>`]
  ],
  'location': [
    ['Accuracy vs battery', `<div class="tw"><table><tr><th>Need</th><th>Setting</th></tr>
      <tr><td>City / country (weather, store list)</td><td>Coarse / approximate, one-time</td></tr>
      <tr><td>Address autofill</td><td>Balanced, one fix</td></tr>
      <tr><td>Live delivery tracking on screen</td><td>High accuracy, distance filter 10-20 m</td></tr>
      <tr><td>Tracking with app in background</td><td>Foreground service (Android) / background mode (iOS), clear user notice</td></tr>
      <tr><td>Arrive at a place</td><td>Geofencing instead of constant GPS</td></tr></table></div>`],
    ['Store review warnings', `<p>Both stores review background location closely. You need a clear user-facing reason, a privacy policy entry, and on Google Play a declaration form. If you only need location while the app is open, do not request background access.</p>`]
  ],
  'nfc-hardware': [
    ['NFC uses by platform', `<div class="tw"><table><tr><th>Use</th><th>Android</th><th>iPhone</th></tr>
      <tr><td>Read NDEF tags (URLs, text)</td><td>Yes</td><td>Yes (Core NFC)</td></tr>
      <tr><td>Write tags</td><td>Yes</td><td>Yes (newer iPhones)</td></tr>
      <tr><td>Read cards (ISO-DEP) for your own cards</td><td>Yes</td><td>Limited, needs entitlements</td></tr>
      <tr><td>Card emulation (tap to pay with your app)</td><td>HCE</td><td>Only in some regions and with Apple approval</td></tr></table></div>
      <p>Check availability and whether NFC is switched on, and always provide a non-NFC way (QR, manual).</p>`]
  ],
  'background-work': [
    ['Which background API?', `<div class="tw"><table><tr><th>Need</th><th>Android</th><th>iOS</th><th>Flutter</th></tr>
      <tr><td>Guaranteed later work (upload, sync)</td><td>WorkManager</td><td>BGProcessingTask / URLSession background</td><td>workmanager plugin</td></tr>
      <tr><td>Periodic refresh</td><td>Periodic WorkManager (min 15 min)</td><td>BGAppRefreshTask (system decides when)</td><td>workmanager / background_fetch</td></tr>
      <tr><td>User-visible ongoing task</td><td>Foreground service with type</td><td>Background modes (audio, location)</td><td>Native service + plugin</td></tr>
      <tr><td>Exact time alarm</td><td>AlarmManager (exact alarms need permission)</td><td>Local notification</td><td>flutter_local_notifications</td></tr></table></div>
      <p>iOS gives far less background time than Android. Design so the app still works if background work runs late or not at all.</p>`]
  ],
  'notifications': [
    ['Push notification pipeline', `<ol><li>App gets a device token (FCM on Android, APNs on iOS, FCM wraps both).</li><li>App sends the token to your server with the user id.</li><li>Server sends a message to FCM/APNs.</li><li>Phone shows it (notification message) or wakes the app (data message).</li><li>Tap opens the app with a payload; route to the right screen.</li></ol>`],
    ['Checklist', `<ul><li>Android 8+: create notification channels (users can mute each one).</li><li>Android 13+ / iOS: ask permission at a sensible moment.</li><li>Tokens change: update the server on refresh; remove on logout.</li><li>Handle taps when the app is killed, in background and in foreground.</li><li>Do not put sensitive data in the notification text.</li></ul>`]
  ]
});
Object.assign(DEEP, {
  'payment-flows': [
    ['Payment states to model', `<div class="tw"><table><tr><th>State</th><th>Meaning</th><th>UI</th></tr>
      <tr><td>created</td><td>Order exists, not paid</td><td>Pay button</td></tr>
      <tr><td>processing</td><td>Sent to gateway, waiting (3-D Secure, bank)</td><td>Spinner, "do not close"</td></tr>
      <tr><td>succeeded</td><td>Confirmed by your server (webhook)</td><td>Success screen</td></tr>
      <tr><td>failed</td><td>Declined or error</td><td>Reason + try again</td></tr>
      <tr><td>unknown</td><td>Timeout or app killed mid-payment</td><td>"Checking…" then ask the server</td></tr></table></div>`],
    ['Golden rules', `<ul><li>The server creates the payment and decides the amount; never trust a price from the app.</li><li>Trust the gateway <b>webhook</b> to your server, not the app\'s callback.</li><li>Use idempotency keys so retries never charge twice.</li><li>Use the gateway\'s SDK or hosted page; never handle raw card numbers in your app.</li><li>Digital goods inside the app usually must use Apple/Google in-app purchase.</li></ul>`]
  ],
  'in-app-subscriptions': [
    ['Subscription lifecycle', `<div class="tw"><table><tr><th>Event</th><th>What to do</th></tr>
      <tr><td>Purchase</td><td>Send receipt/token to your server, verify, unlock</td></tr>
      <tr><td>Renewal</td><td>Server gets a store notification; extend access</td></tr>
      <tr><td>Grace period / billing retry</td><td>Keep access briefly; ask user to fix payment</td></tr>
      <tr><td>Cancel</td><td>Access continues until the period ends</td></tr>
      <tr><td>Refund / revoke</td><td>Remove access</td></tr>
      <tr><td>Restore (new phone)</td><td>"Restore purchases" button</td></tr></table></div>
      <p>Google Play: acknowledge purchases within 3 days or they are refunded. Apple: use App Store Server Notifications; Google: Real-time developer notifications.</p>`]
  ],
  'env-secrets': [
    ['What is safe in the app?', `<div class="tw"><table><tr><th>Item</th><th>In the app?</th></tr>
      <tr><td>API base URL, environment name</td><td>Yes</td></tr>
      <tr><td>Public keys (Maps key restricted to your app, publishable payment key)</td><td>Yes, with restrictions set in the provider console</td></tr>
      <tr><td>Secret API keys, database passwords, signing keys</td><td><b>Never</b>: keep them on the server</td></tr>
      <tr><td>Third-party secret needed by a feature</td><td>Call it through your own backend</td></tr></table></div>
      <p>Anything shipped in an APK or IPA can be extracted. <code>.env</code> files, <code>--dart-define</code> and BuildConfig only keep values out of git; they do not hide them from attackers.</p>`],
    ['Keeping secrets out of git', `<ul><li>Add <code>.env</code>, <code>key.properties</code>, keystores and <code>GoogleService-Info.plist</code> (if private) to <code>.gitignore</code>.</li><li>Commit a <code>.env.example</code> with dummy values.</li><li>Store real values in CI secrets.</li><li>If a secret was ever committed, rotate it: deleting the file does not remove it from history.</li></ul>`]
  ],
  'secure-storage': [
    ['How each platform protects data', `<div class="tw"><table><tr><th>Platform</th><th>Mechanism</th><th>Notes</th></tr>
      <tr><td>iOS</td><td>Keychain</td><td>Survives app reinstall unless you clear it; choose accessibility (e.g. after first unlock)</td></tr>
      <tr><td>Android</td><td>Keystore (keys in hardware when available) + encryption</td><td>Data lost on uninstall; EncryptedSharedPreferences is deprecated, use Keystore-backed encryption (Tink) or the plugin</td></tr>
      <tr><td>Flutter</td><td>flutter_secure_storage</td><td>Wraps Keychain and Keystore</td></tr></table></div>`],
    ['What to store and what not', `<ul><li>Store: refresh token, access token, encryption keys.</li><li>Do not store: card numbers, passwords (use tokens instead).</li><li>On logout: delete tokens.</li><li>On iOS first launch after reinstall: clear old Keychain items if needed (keep a flag in UserDefaults).</li></ul>`]
  ],
  'app-security': [
    ['Mobile security checklist (OWASP MASVS style)', `<ul><li><b>Storage</b>: secrets only in Keychain/Keystore; no tokens in logs.</li><li><b>Network</b>: HTTPS only; consider certificate pinning for high-risk apps (with a backup pin).</li><li><b>Auth</b>: short-lived access tokens, refresh tokens, server-side session revoke.</li><li><b>Code</b>: R8/obfuscation on Android; no debug flags in release.</li><li><b>Platform</b>: export only needed components; validate deep link input; lock WebViews to your domains.</li><li><b>Resilience</b>: Play Integrity / App Attest for sensitive actions; root/jailbreak checks only as a signal.</li></ul>`]
  ],
  'flavors-variants': [
    ['Typical setup', `<div class="tw"><table><tr><th>Flavor</th><th>App id</th><th>API</th><th>Name on phone</th></tr>
      <tr><td>dev</td><td><code>com.example.shop.dev</code></td><td>dev server</td><td>Shop DEV</td></tr>
      <tr><td>staging</td><td><code>com.example.shop.stg</code></td><td>staging server</td><td>Shop STG</td></tr>
      <tr><td>prod</td><td><code>com.example.shop</code></td><td>live server</td><td>Shop</td></tr></table></div>
      <p>Different app ids let all three be installed side by side. Each needs its own Firebase app and config file.</p>`],
    ['Per platform', `<ul><li>Android: <code>productFlavors</code> × <code>buildTypes</code> = variants (devDebug, prodRelease).</li><li>iOS: build configurations + schemes + xcconfig files.</li><li>Flutter: <code>flutter run --flavor dev -t lib/main_dev.dart</code>, plus <code>--dart-define-from-file</code> for values.</li></ul>`]
  ],
  'android-signing': [
    ['Keys explained simply', `<div class="tw"><table><tr><th>Key</th><th>Who holds it</th><th>If lost</th></tr>
      <tr><td>App signing key</td><td>Google (Play App Signing)</td><td>Google keeps it safe</td></tr>
      <tr><td>Upload key</td><td>You</td><td>Ask Google to reset it (takes time)</td></tr>
      <tr><td>Debug key</td><td>Android Studio, per computer</td><td>No problem; but its SHA-1 changes for Firebase / Maps</td></tr></table></div>
      <p>Add the SHA-1/SHA-256 of the <b>app signing</b> key (from Play Console) to Firebase and Google APIs, otherwise Google Sign-In fails only in the Play Store build.</p>`]
  ],
  'ios-signing': [
    ['The pieces', `<div class="tw"><table><tr><th>Piece</th><th>What it is</th></tr>
      <tr><td>Certificate</td><td>Proves who you (the team) are: Development or Distribution</td></tr>
      <tr><td>App ID / bundle id</td><td>The app\'s unique id, with capabilities (push, Sign in with Apple)</td></tr>
      <tr><td>Provisioning profile</td><td>Ties certificate + app id (+ devices for development)</td></tr>
      <tr><td>Entitlements</td><td>Capabilities the app actually uses</td></tr></table></div>
      <p>Automatic signing in Xcode handles most of this. For CI, use App Store Connect API keys with fastlane or Xcode Cloud. Push notifications use an APNs auth key (.p8) on your server, which must stay private.</p>`]
  ],
  'crash-reporting': [
    ['Making crash reports useful', `<ul><li>Upload mapping files (R8) and dSYMs (iOS), and Flutter debug symbols if you use <code>--split-debug-info</code>; otherwise stack traces are unreadable.</li><li>Set a user id (an internal id, not an email) and custom keys (screen, flavor).</li><li>Log breadcrumbs before risky steps.</li><li>Record non-fatal errors (caught exceptions) too.</li><li>Flutter: send <code>FlutterError.onError</code> and <code>PlatformDispatcher.instance.onError</code> to Crashlytics.</li><li>Watch crash-free users per release and stop a staged rollout if it drops.</li></ul>`]
  ],
  'version-upgrades': [
    ['Yearly upgrade checklist', `<ol><li>Read the platform behaviour changes for the new target SDK / iOS version.</li><li>Upgrade build tools (AGP, Gradle, Kotlin, Xcode, Flutter) on a branch.</li><li>Update libraries; replace abandoned ones.</li><li>Run tests and test on the newest OS version.</li><li>Raise <code>targetSdk</code> before the Play deadline (usually each August for updates).</li><li>Roll out in stages.</li></ol>`],
    ['Recent changes worth knowing', `<ul><li>Android 15 (API 35): edge-to-edge is enforced for apps targeting it.</li><li>Google Play: from 1 November 2025, new apps and updates targeting Android 15+ must support 16 KB memory page sizes (mainly affects apps with native libraries; rebuild with an up-to-date NDK and update SDKs).</li><li>Android 14: foreground services must declare a type.</li><li>Firebase Dynamic Links has shut down: use App Links / Universal Links.</li></ul>`]
  ],
  'ai-integration': [
    ['On-device or cloud AI?', `<div class="tw"><table><tr><th></th><th>On-device</th><th>Cloud API</th></tr>
      <tr><td>Privacy</td><td>Data stays on the phone</td><td>Data sent to a server</td></tr>
      <tr><td>Works offline</td><td>Yes</td><td>No</td></tr>
      <tr><td>Model power</td><td>Smaller models</td><td>Large, latest models</td></tr>
      <tr><td>Cost</td><td>Free per call</td><td>Pay per call</td></tr>
      <tr><td>Examples</td><td>ML Kit (text, barcode), Core ML, Gemini Nano, Apple Foundation Models</td><td>LLM APIs through your backend</td></tr></table></div>`],
    ['Rules for LLM features', `<ul><li>Call the model through your backend; never ship the API key in the app.</li><li>Stream responses so users see text quickly.</li><li>Add timeouts, retries and a clear error state.</li><li>Do not send personal data you do not need; tell users what is sent.</li><li>Treat model output as untrusted text: validate before acting on it.</li></ul>`]
  ]
});
Object.assign(DEEP, {
  'compare-overview': [
    ['Pick by situation', `<div class="tw"><table><tr><th>Situation</th><th>Strong choice</th></tr>
      <tr><td>Android-only app, deep OS features (widgets, wear, auto)</td><td>Kotlin + Compose</td></tr>
      <tr><td>iOS-only app, Apple features (widgets, watch, Live Activities)</td><td>Swift + SwiftUI</td></tr>
      <tr><td>One team, both platforms, custom branded UI</td><td>Flutter</td></tr>
      <tr><td>Team knows React/TypeScript, wants native-looking UI</td><td>React Native</td></tr>
      <tr><td>Existing web app, want it in the stores fast</td><td>Capacitor</td></tr>
      <tr><td>Share business logic only, keep native UI</td><td>Kotlin Multiplatform</td></tr>
      <tr><td>Website or web app (not a store app)</td><td>Next.js</td></tr></table></div>`]
  ],
  'compare-tradeoffs': [
    ['Questions that decide it', `<ul><li>What does the team know today?</li><li>How custom is the design? (Custom: Flutter shines. Platform look: native or React Native.)</li><li>How many native features (Bluetooth, NFC, background, widgets)?</li><li>Do we need a website from the same code?</li><li>How long will the app live, and who will maintain it?</li><li>Hiring: how easy is it to find developers locally?</li></ul><p>There is rarely a wrong answer among the mainstream options; there are wrong fits for a team.</p>`]
  ],
  'cross-platform-internals': [
    ['How each one draws the screen', `<div class="tw"><table><tr><th>Framework</th><th>Your code runs as</th><th>UI drawn by</th></tr>
      <tr><td>Flutter</td><td>Compiled Dart (AOT machine code)</td><td>Its own engine (Impeller/Skia)</td></tr>
      <tr><td>React Native</td><td>JavaScript on Hermes</td><td>Real native views (via JSI and Fabric in the New Architecture)</td></tr>
      <tr><td>Capacitor</td><td>JavaScript in a WebView</td><td>HTML/CSS in the WebView</td></tr>
      <tr><td>Kotlin Multiplatform</td><td>Native code per platform</td><td>Native UI, or Compose Multiplatform</td></tr></table></div>`]
  ],
  'pattern-factory': [
    ['Where you meet factories in mobile code', `<ul><li><code>fromJson</code> factory constructors picking a subtype from a <code>type</code> field.</li><li><code>ViewModelProvider.Factory</code> on Android.</li><li>Choosing a payment provider or map provider by country or flavor.</li><li>Creating API clients per environment.</li></ul><p>Use a factory when the caller should not care which concrete class it gets.</p>`]
  ],
  'pattern-singleton-di': [
    ['Singleton vs dependency injection', `<div class="tw"><table><tr><th></th><th>Hand-made singleton</th><th>DI container scope</th></tr>
      <tr><td>Swap for tests</td><td>Hard</td><td>Easy</td></tr>
      <tr><td>Hidden dependencies</td><td>Yes (called from anywhere)</td><td>No (passed in constructors)</td></tr>
      <tr><td>Lifetime control</td><td>Forever</td><td>App, screen, or per request</td></tr></table></div>
      <p>Single instances are fine (one HTTP client, one database). The problem is <i>reaching</i> them globally. Create them once and inject them.</p>`]
  ],
  'pattern-repository-adapter': [
    ['Repository responsibilities', `<ul><li>Hide where data comes from (API, DB, cache).</li><li>Map DTOs (API shape) to domain models (app shape).</li><li>Turn low-level errors into app errors.</li><li>Decide caching and refresh rules.</li></ul><p>An <b>adapter</b> wraps a third-party SDK behind your own interface so the rest of the app never imports it; switching SDKs then touches one file.</p>`]
  ],
  'pattern-observer-strategy': [
    ['Everyday examples', `<div class="tw"><table><tr><th>Pattern</th><th>You already use it as</th></tr>
      <tr><td>Observer</td><td>StateFlow / LiveData, Dart Streams, ChangeNotifier, Combine, <code>@Observable</code></td></tr>
      <tr><td>Strategy</td><td>Different pricing rules, sort orders, payment methods, retry policies chosen at runtime</td></tr></table></div>`]
  ],
  'lld-round': [
    ['A 45-minute LLD answer plan', `<ol><li><b>5 min</b>: ask questions, list features in and out of scope.</li><li><b>5 min</b>: name the main classes/entities.</li><li><b>15 min</b>: draw relationships and key interfaces; show where patterns help.</li><li><b>15 min</b>: write the core code for one or two flows.</li><li><b>5 min</b>: talk about edge cases, threading, tests and how you would extend it.</li></ol>`],
    ['Common mobile LLD questions', `<ul><li>Image loader with memory and disk cache.</li><li>Shopping cart with coupons.</li><li>Offline-capable notes app.</li><li>Rate limiter / retry policy for an API client.</li><li>Download manager with pause and resume.</li><li>Parking lot, elevator, or vending machine (classic OOP).</li></ul>`]
  ],
  'mobile-system-design': [
    ['Answer template', `<ol><li>Requirements: features, users, scale, offline needs.</li><li>High-level diagram: app layers, backend, push, CDN.</li><li>API design: endpoints, pagination, real-time channel.</li><li>Client data: local DB schema, cache rules, sync.</li><li>Key flows step by step (with failure cases).</li><li>Performance, battery, security, analytics, release plan.</li></ol>`],
    ['Numbers worth knowing', `<ul><li>Frame budget: 16 ms (60 Hz).</li><li>Good cold start: under about 1-2 seconds on mid-range phones.</li><li>Mobile round trip: 100-500 ms, worse on weak networks.</li><li>Keep app download small; large size lowers install rates.</li></ul>`]
  ],
  'design-chat-tracking': [
    ['Chat app key decisions', `<ul><li>Messages stored locally first (show instantly, status "sending").</li><li>WebSocket while open, push when closed.</li><li>Each message has a client id for de-duplication.</li><li>Sync missed messages using the last seen id or timestamp.</li><li>Paging for history; media uploaded separately and linked by URL.</li></ul>`],
    ['Live tracking key decisions', `<ul><li>Driver app sends location every few seconds or every N metres (not constantly).</li><li>Customer app subscribes only while the screen is open.</li><li>Smooth the marker between points (animate) instead of jumping.</li><li>Show "last updated" when updates stop.</li></ul>`]
  ]
});
['case-flutter-payments-seller', 'case-flutter-food-seller', 'case-capacitor-buyers', 'case-flutter-consumer', 'case-native-kotlin'].forEach(function (id) {
  DEEP[id] = [['How to study a real codebase', `<ol><li>Start at the entry point (<code>main.dart</code>, <code>Application</code>, <code>App.swift</code>) and follow the startup path.</li><li>Find the router and list all screens.</li><li>Pick one feature and trace a tap all the way to the API and back.</li><li>Look at how errors and loading are shown.</li><li>Check where tokens and settings are stored.</li><li>Write down three things you would keep and three you would change, with reasons.</li></ol>`]];
});
L.forEach(function (l) { if (DEEP[l.id] && !l.deep) l.deep = DEEP[l.id]; });

/* ========== Flutter local storage, Firebase, testing ========== */
L.push({
  id: 'flutter-local-storage', module: 'data', title: 'Flutter local storage in practice: shared_preferences, Hive and SQLite (sqflite)',
  why: 'Almost every Flutter job asks for Hive, SQLite and Shared Preferences. Each one is right for a different kind of data, and picking the wrong one causes slow screens or lost data.',
  minutes: 18, level: 'Intermediate',
  eli5: '<b>shared_preferences</b> is a sticky note on the fridge: a few small values. <b>Hive</b> is a set of labelled boxes: quick to open and grab things by key. <b>SQLite</b> is a filing cabinet with an index: slower to set up, but you can search, sort and join anything.',
  points: [
    '<b>shared_preferences</b>: small key-value settings (theme, language, "onboarding seen"). Not for lists, not for secrets. New code can use <code>SharedPreferencesAsync</code> or <code>SharedPreferencesWithCache</code>.',
    '<b>Hive</b>: a fast key-value / object store written in pure Dart. Good for caching API responses, drafts and simple offline data. The original <code>hive</code> package is no longer maintained; use the community version <code>hive_ce</code>.',
    '<b>SQLite via sqflite</b>: a real SQL database. Use it when you need queries (filter, sort, search, joins), relations, or large data. <b>drift</b> adds type-safe queries and reactive streams on top of SQLite.',
    'Secrets (tokens, keys) go in <code>flutter_secure_storage</code>, not in any of the above.',
    'Hive stores Dart objects with <b>type adapters</b> (generated with build_runner). Every type needs a unique <code>typeId</code> that you never change.',
    'SQLite needs <b>migrations</b>: bump the version and alter tables in <code>onUpgrade</code>, or users lose data or crash after an update.',
    'Open storage once at startup (or lazily), keep a single instance, and close it only when the app ends.',
    'Heavy reads or writes on big data can still slow the UI: batch writes, use transactions, and avoid loading everything into memory.'
  ],
  deep: [
    ['Which one should I use?', `<div class="tw"><table><tr><th>Data</th><th>shared_preferences</th><th>Hive (hive_ce)</th><th>SQLite (sqflite / drift)</th></tr>
      <tr><td>Theme, language, flags</td><td><b>Best</b></td><td>OK</td><td>Overkill</td></tr>
      <tr><td>Cached API response, drafts</td><td>No</td><td><b>Best</b></td><td>Good</td></tr>
      <tr><td>Cart items, favourites (simple)</td><td>No</td><td><b>Good</b></td><td>Good</td></tr>
      <tr><td>Orders with search, filter, sort by date</td><td>No</td><td>Possible but manual</td><td><b>Best</b></td></tr>
      <tr><td>Related data (orders → items → products)</td><td>No</td><td>Hard</td><td><b>Best</b> (joins)</td></tr>
      <tr><td>Thousands of rows with paging</td><td>No</td><td>OK</td><td><b>Best</b></td></tr>
      <tr><td>Tokens, passwords</td><td><b>Never</b></td><td>Only encrypted box, key from secure storage</td><td>No</td></tr></table></div>`],
    ['Hive in four steps', `<ol><li>Add <code>hive_ce</code>, <code>hive_ce_flutter</code> and the generator.</li><li>Annotate your model and run <code>dart run build_runner build</code> to create the adapter.</li><li>At startup: <code>await Hive.initFlutter()</code>, register adapters, open boxes.</li><li>Read and write with <code>box.get(key)</code> / <code>box.put(key, value)</code>; listen with <code>box.listenable()</code>.</li></ol>
      <p>Encrypted box: generate a 32-byte key, keep it in flutter_secure_storage, and open the box with <code>HiveAesCipher(key)</code>.</p>`],
    ['SQLite tips', `<ul><li>Use <code>?</code> placeholders, never build SQL with string concatenation (SQL injection, quote bugs).</li><li>Wrap many inserts in <code>db.transaction</code> or a <code>batch</code>: much faster.</li><li>Add indexes on columns you search or sort by.</li><li>Test migrations from your oldest released version.</li><li>For large apps, drift gives compile-time checked queries and streams that update the UI.</li></ul>`],
    ['Common mistakes', `<ul><li>Saving a whole JSON list in shared_preferences: it is loaded into memory every time and is slow.</li><li>Changing a Hive <code>typeId</code> or field index after release: old data cannot be read.</li><li>Opening the database in every screen.</li><li>Forgetting to clear user data on logout.</li><li>Storing the auth token in shared_preferences.</li></ul>`]
  ],
  code: [
    { label: 'shared_preferences', lang: 'dart', code: src`
      import 'package:shared_preferences/shared_preferences.dart';

      class SettingsStore {
        final _prefs = SharedPreferencesAsync();

        Future<void> setDarkMode(bool on) => _prefs.setBool('dark_mode', on);
        Future<bool> isDarkMode() async => await _prefs.getBool('dark_mode') ?? false;

        Future<void> setLanguage(String code) => _prefs.setString('lang', code);
        Future<String> language() async => await _prefs.getString('lang') ?? 'en';

        Future<void> clear() => _prefs.clear(allowList: {'dark_mode', 'lang'});
      }` },
    { label: 'Hive (hive_ce)', lang: 'dart', code: src`
      import 'package:hive_ce_flutter/hive_flutter.dart';
      part 'cart_item.g.dart';

      @HiveType(typeId: 1)                 // never change after release
      class CartItem {
        @HiveField(0) final String productId;
        @HiveField(1) final int qty;
        @HiveField(2) final int priceMinor;
        CartItem(this.productId, this.qty, this.priceMinor);
      }

      Future<void> initStorage() async {
        await Hive.initFlutter();
        Hive.registerAdapter(CartItemAdapter());       // generated by build_runner
        await Hive.openBox<CartItem>('cart');
      }

      final cart = Hive.box<CartItem>('cart');
      await cart.put('p-42', CartItem('p-42', 2, 12999));     // key = product id
      final item = cart.get('p-42');
      final total = cart.values.fold<int>(0, (s, i) => s + i.qty * i.priceMinor);

      // Rebuild UI when the box changes
      ValueListenableBuilder(
        valueListenable: cart.listenable(),
        builder: (context, Box<CartItem> box, _) => Text('\${box.length} items'),
      );` },
    { label: 'SQLite (sqflite)', lang: 'dart', code: src`
      import 'package:sqflite/sqflite.dart';
      import 'package:path/path.dart';

      Future<Database> openDb() async => openDatabase(
            join(await getDatabasesPath(), 'shop.db'),
            version: 2,
            onCreate: (db, v) async {
              await db.execute('CREATE TABLE orders(id TEXT PRIMARY KEY, total_minor INTEGER, status TEXT, created_at INTEGER)');
              await db.execute('CREATE INDEX idx_orders_created ON orders(created_at)');
            },
            onUpgrade: (db, oldV, newV) async {
              if (oldV < 2) await db.execute('ALTER TABLE orders ADD COLUMN note TEXT');   // migration
            },
          );

      Future<void> saveAll(Database db, List<Order> orders) => db.transaction((tx) async {
            final batch = tx.batch();
            for (final o in orders) {
              batch.insert('orders', o.toMap(), conflictAlgorithm: ConflictAlgorithm.replace);
            }
            await batch.commit(noResult: true);
          });

      Future<List<Order>> recentPaid(Database db) async {
        final rows = await db.query('orders',
            where: 'status = ?', whereArgs: ['paid'],         // placeholders, never string concat
            orderBy: 'created_at DESC', limit: 20);
        return rows.map(Order.fromMap).toList();
      }` }
  ],
  say: 'I use shared_preferences for small settings, Hive (hive_ce today, since the original package is unmaintained) for fast key-value and cached objects, SQLite through sqflite or drift when I need queries, sorting, relations or large data, and flutter_secure_storage for tokens. I plan migrations and never change Hive type ids after release.',
  trap: 'Keeping the access token in shared_preferences or a plain Hive box. On a rooted phone or from a backup it can be read in seconds.',
  tryit: 'Build a favourites feature three times: with shared_preferences (list of ids), with Hive, and with sqflite. Add 2,000 items and compare how easy filtering and sorting is in each.',
  iq: 'When would you choose Hive over SQLite in Flutter? Where do you store an auth token?',
  quiz: [
    ['Best place for the user\'s chosen theme?', ['SQLite', 'shared_preferences', 'Hive encrypted box', 'Secure storage'], 1, 'A small, non-secret setting.'],
    ['Orders that must be filtered by status and sorted by date belong in…', ['shared_preferences', 'SQLite (sqflite/drift)', 'A global variable', 'Assets'], 1, 'SQL handles where/order by/index.'],
    ['Why use hive_ce rather than hive today?', ['It is faster', 'The original hive package is no longer maintained; hive_ce continues it', 'It is required by Flutter', 'It supports SQL'], 1, 'hive_ce is the community continuation.'],
    ['In sqflite, how should values be put into a WHERE clause?', ['String concatenation', '? placeholders with whereArgs', 'toString()', 'JSON'], 1, 'Prevents SQL injection and quoting bugs.'],
    ['What happens if you change a Hive typeId after release?', ['Nothing', 'Existing stored objects can no longer be read correctly', 'It speeds up reads', 'Only the web build breaks'], 1, 'typeIds are part of the stored format.']
  ],
  res: [['shared_preferences', 'https://pub.dev/packages/shared_preferences'], ['hive_ce', 'https://pub.dev/packages/hive_ce'], ['sqflite', 'https://pub.dev/packages/sqflite'], ['Flutter cookbook: persist data with SQLite', 'https://docs.flutter.dev/cookbook/persistence/sqlite'], ['drift', 'https://drift.simonbinder.eu/']]
}, {
  id: 'firebase-services', module: 'release', title: 'Firebase for mobile: Analytics, Crashlytics, Cloud Messaging and Remote Config',
  why: 'Most mobile jobs list Firebase. These four services answer "what are users doing", "what crashed", "how do we reach them" and "how do we change things without a release".',
  minutes: 16, level: 'Intermediate',
  eli5: 'Firebase is a toolbox. <b>Analytics</b> is a visitor counter with notes. <b>Crashlytics</b> is a black box recorder for crashes. <b>Cloud Messaging</b> is the postman for push notifications. <b>Remote Config</b> is a remote control to switch features on and off.',
  points: [
    'Setup: create one Firebase project per environment (dev, prod), add the Android and iOS apps, and in Flutter run <code>flutterfire configure</code> to generate <code>firebase_options.dart</code>. Call <code>Firebase.initializeApp</code> before using any service.',
    '<b>Analytics</b>: log events with clear names and a few parameters (<code>add_to_cart</code>, <code>purchase</code>). Use recommended event names when they fit. Set a user id only as an internal id, never an email or phone number.',
    'Screens: log screen views (or use a navigator observer). Build funnels: viewed product → added to cart → started checkout → purchased.',
    '<b>Crashlytics</b>: catches native and Dart crashes, plus non-fatal errors you record. Upload symbols (dSYM, R8 mapping, Dart debug info) so traces are readable.',
    '<b>Cloud Messaging (FCM)</b>: get the device token, send it to your server, handle messages in foreground, background and when the app was killed, and handle the tap.',
    '<b>Remote Config</b>: set in-app defaults, fetch and activate values, use them for feature flags, kill switches, and gradual rollouts. Cache and fetch interval prevent too many calls.',
    'Privacy: ask for consent where the law needs it (for example the EU), and on iOS update the privacy details and App Tracking Transparency only if you track across apps.',
    'Use DebugView (Analytics) and test crashes in a dev project, not production.'
  ],
  deep: [
    ['Which Firebase service for which question?', `<div class="tw"><table><tr><th>Question</th><th>Service</th></tr>
      <tr><td>How many users finish checkout?</td><td>Analytics (funnels)</td></tr>
      <tr><td>Why did version 2.3 crash on Samsung phones?</td><td>Crashlytics</td></tr>
      <tr><td>Tell the user their order shipped</td><td>Cloud Messaging</td></tr>
      <tr><td>Turn off a broken feature now, without a release</td><td>Remote Config (kill switch)</td></tr>
      <tr><td>Show a new screen to 10% of users</td><td>Remote Config (+ A/B Testing)</td></tr>
      <tr><td>Is the app slow to start for real users?</td><td>Performance Monitoring</td></tr></table></div>`],
    ['Good analytics event naming', `<ul><li>snake_case, verb_object: <code>add_to_cart</code>, <code>start_checkout</code>, <code>apply_coupon</code>.</li><li>Keep a shared list (tracking plan) so Android, iOS and web use the same names.</li><li>Parameters: ids, amounts, currency, screen. No personal data.</li><li>Do not log an event in <code>build()</code>: it fires on every rebuild.</li></ul>`],
    ['FCM message states', `<div class="tw"><table><tr><th>App state</th><th>Notification message</th><th>Data message</th></tr>
      <tr><td>Foreground</td><td><code>onMessage</code>; you decide whether to show it (local notification)</td><td><code>onMessage</code></td></tr>
      <tr><td>Background</td><td>Shown by the system; tap → <code>onMessageOpenedApp</code></td><td>Background handler (top-level function)</td></tr>
      <tr><td>Killed</td><td>Shown by the system; tap → <code>getInitialMessage()</code></td><td>Background handler (may be delayed or dropped by the OS)</td></tr></table></div>`]
  ],
  code: [
    { label: 'Setup + Crashlytics', lang: 'dart', code: src`
      Future<void> main() async {
        WidgetsFlutterBinding.ensureInitialized();
        await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);

        FlutterError.onError = FirebaseCrashlytics.instance.recordFlutterFatalError;   // widget errors
        PlatformDispatcher.instance.onError = (error, stack) {                         // async errors
          FirebaseCrashlytics.instance.recordError(error, stack, fatal: true);
          return true;
        };
        FirebaseMessaging.onBackgroundMessage(onBackgroundMessage);
        runApp(const ShopApp());
      }

      // Non-fatal: caught but worth knowing about
      try { await repo.sync(); } catch (e, st) {
        FirebaseCrashlytics.instance.recordError(e, st, reason: 'sync failed');
      }` },
    { label: 'Analytics', lang: 'dart', code: src`
      final analytics = FirebaseAnalytics.instance;

      Future<void> onAddToCart(Product p, int qty) => analytics.logAddToCart(
            currency: 'AED',
            value: p.priceMinor * qty / 100,
            items: [AnalyticsEventItem(itemId: p.id, itemName: p.name, quantity: qty)],
          );

      Future<void> onCouponApplied(String code) =>
          analytics.logEvent(name: 'apply_coupon', parameters: {'coupon': code});

      // Internal id only, never email/phone
      Future<void> onLogin(String userId) => analytics.setUserId(id: userId);

      // MaterialApp(navigatorObservers: [FirebaseAnalyticsObserver(analytics: analytics)])` },
    { label: 'Messaging + Remote Config', lang: 'dart', code: src`
      @pragma('vm:entry-point')
      Future<void> onBackgroundMessage(RemoteMessage m) async {
        await Firebase.initializeApp(options: DefaultFirebaseOptions.currentPlatform);
        // update local data; keep it short
      }

      Future<void> setupPush() async {
        final fcm = FirebaseMessaging.instance;
        await fcm.requestPermission();
        final token = await fcm.getToken();
        if (token != null) await api.saveDeviceToken(token);
        fcm.onTokenRefresh.listen(api.saveDeviceToken);

        FirebaseMessaging.onMessage.listen(showLocalNotification);            // foreground
        FirebaseMessaging.onMessageOpenedApp.listen((m) => openFromPush(m.data));
        final initial = await fcm.getInitialMessage();                         // opened from killed state
        if (initial != null) openFromPush(initial.data);
      }

      Future<bool> newCheckoutEnabled() async {
        final rc = FirebaseRemoteConfig.instance;
        await rc.setDefaults({'new_checkout': false});
        await rc.setConfigSettings(RemoteConfigSettings(
            fetchTimeout: const Duration(seconds: 10), minimumFetchInterval: const Duration(hours: 1)));
        await rc.fetchAndActivate();
        return rc.getBool('new_checkout');
      }` }
  ],
  say: 'I set up Firebase per environment with flutterfire configure, send Flutter and platform errors to Crashlytics with symbols uploaded, log a small set of well-named Analytics events for funnels without personal data, handle FCM tokens and messages in foreground, background and killed states, and use Remote Config with defaults for feature flags and kill switches.',
  trap: 'Using the production Firebase project for development: test events and test crashes pollute real dashboards and alerts.',
  tryit: 'Add a <code>start_checkout</code> and <code>purchase</code> event, watch them arrive in DebugView, then add a Remote Config flag that hides a button and flip it from the console.',
  iq: 'How do you handle a push notification tap when the app was killed? How would you use Remote Config safely?',
  quiz: [
    ['Which service lets you switch a feature off without a new release?', ['Crashlytics', 'Remote Config', 'Analytics', 'Hosting'], 1, 'A kill switch flag.'],
    ['Which user id is OK to send to Analytics?', ['Email', 'Phone number', 'An internal random user id', 'Full name'], 2, 'No personal data.'],
    ['App killed, user taps a notification. Where do you read it?', ['onMessage', 'getInitialMessage()', 'onTokenRefresh', 'build()'], 1, 'It returns the message that opened the app.'],
    ['Why upload dSYMs / mapping files / Dart debug info?', ['Smaller app', 'So crash stack traces are readable', 'Required for push', 'For analytics'], 1, 'Otherwise traces are obfuscated addresses.'],
    ['Logging an analytics event inside build() causes…', ['Nothing', 'Duplicate events on every rebuild', 'A crash', 'Faster UI'], 1, 'Log on user actions instead.']
  ],
  res: [['FlutterFire overview', 'https://firebase.google.com/docs/flutter/setup'], ['Firebase Analytics events', 'https://firebase.google.com/docs/analytics/events'], ['Crashlytics for Flutter', 'https://firebase.google.com/docs/crashlytics/get-started?platform=flutter'], ['FCM for Flutter: receive messages', 'https://firebase.google.com/docs/cloud-messaging/flutter/receive'], ['Remote Config for Flutter', 'https://firebase.google.com/docs/remote-config/get-started?platform=flutter']]
}, {
  id: 'flutter-unit-widget-tests', module: 'testing', title: 'Flutter testing: unit tests, widget tests, mocks and integration tests',
  why: 'Tests let you change code without fear. Interviewers ask "how do you test a Cubit?" and "what is a widget test?", and good teams will not merge code without them.',
  minutes: 18, level: 'Intermediate',
  eli5: 'A <b>unit test</b> checks one small machine part on the bench. A <b>widget test</b> checks one screen in a fake room, pressing its buttons. An <b>integration test</b> drives the real app on a phone like a user would.',
  points: [
    '<b>Unit tests</b> (<code>test</code> package): pure Dart logic: validators, price calculations, repositories with fake APIs, Cubits/BLoCs. Fast; you can run thousands in seconds.',
    '<b>Widget tests</b> (<code>flutter_test</code>): build a widget with <code>tester.pumpWidget</code>, find things with <code>find.text</code>/<code>find.byKey</code>, tap with <code>tester.tap</code>, then <code>pump</code> or <code>pumpAndSettle</code> and check with <code>expect</code>.',
    '<b>Integration tests</b> (<code>integration_test</code>): run the whole app on a device or emulator. Slower; keep a few for the most important flows (login, checkout).',
    '<b>Mocks and fakes</b>: replace the API or database with a fake so tests are fast and repeatable. <code>mocktail</code> creates mocks without code generation.',
    'Testing Cubits: <code>bloc_test</code> gives <code>blocTest(build:, act:, expect:)</code> to check the exact list of states emitted.',
    'Structure each test as <b>Arrange, Act, Assert</b>, one behaviour per test, with a name that reads like a sentence.',
    'Use <code>Key</code>s on important widgets to find them reliably. Golden tests compare screenshots of widgets to catch visual changes.',
    'Run <code>flutter test --coverage</code> in CI on every pull request. Aim for good coverage of logic, not 100% of everything.'
  ],
  deep: [
    ['Test pyramid: how many of each?', `<div class="tw"><table><tr><th>Type</th><th>Speed</th><th>How many</th><th>Test things like</th></tr>
      <tr><td>Unit</td><td>Milliseconds</td><td>Many (most of your tests)</td><td>Validators, money maths, mappers, Cubits, repositories</td></tr>
      <tr><td>Widget</td><td>Fast (no device)</td><td>Some</td><td>A screen shows loading/error/data; a button is disabled while sending</td></tr>
      <tr><td>Golden</td><td>Fast</td><td>A few</td><td>Design-sensitive widgets (cards, receipts)</td></tr>
      <tr><td>Integration</td><td>Slow (real device)</td><td>Few</td><td>Login → browse → checkout end to end</td></tr></table></div>`],
    ['What to test first in a real app', `<ol><li>Money and pricing logic (totals, discounts, tax, rounding).</li><li>Form validation.</li><li>State changes of key Cubits/Notifiers (loading → data, loading → error).</li><li>JSON parsing of API models (with a saved sample response).</li><li>Critical screens show the right state.</li><li>One integration test for the main purchase flow.</li></ol>`],
    ['Widget test helpers', `<div class="tw"><table><tr><th>Helper</th><th>Use</th></tr>
      <tr><td><code>pump()</code></td><td>Draw one frame</td></tr>
      <tr><td><code>pump(Duration)</code></td><td>Move time forward (timers, debounce)</td></tr>
      <tr><td><code>pumpAndSettle()</code></td><td>Wait until animations finish (never use with endless animations like a spinner)</td></tr>
      <tr><td><code>enterText(finder, text)</code></td><td>Type into a field</td></tr>
      <tr><td><code>find.byType</code>, <code>find.byKey</code>, <code>find.text</code></td><td>Locate widgets</td></tr>
      <tr><td><code>findsOneWidget</code>, <code>findsNothing</code>, <code>findsNWidgets(n)</code></td><td>Matchers</td></tr></table></div>`],
    ['Common mistakes', `<ul><li>Calling the real network in tests: slow and flaky. Inject a fake.</li><li><code>pumpAndSettle</code> with a <code>CircularProgressIndicator</code> on screen: times out, because it never settles.</li><li>Testing private implementation details instead of behaviour.</li><li>One giant test that checks ten things: when it fails you do not know why.</li></ul>`]
  ],
  code: [
    { label: 'Unit test', lang: 'dart', code: src`
      import 'package:test/test.dart';

      int cartTotal(List<CartItem> items, {int discountPercent = 0}) {
        final sum = items.fold<int>(0, (s, i) => s + i.priceMinor * i.qty);
        return sum - (sum * discountPercent ~/ 100);
      }

      void main() {
        group('cartTotal', () {
          test('adds price times quantity', () {
            final items = [CartItem('a', 2, 1000), CartItem('b', 1, 550)];
            expect(cartTotal(items), 2550);
          });

          test('applies a percentage discount', () {
            expect(cartTotal([CartItem('a', 1, 1000)], discountPercent: 10), 900);
          });

          test('empty cart is zero', () => expect(cartTotal([]), 0));
        });
      }` },
    { label: 'Cubit + mocktail', lang: 'dart', code: src`
      import 'package:bloc_test/bloc_test.dart';
      import 'package:mocktail/mocktail.dart';

      class MockOrderRepo extends Mock implements OrderRepository {}

      void main() {
        late MockOrderRepo repo;
        setUp(() => repo = MockOrderRepo());

        blocTest<OrdersCubit, OrdersState>(
          'emits loading then loaded when the API succeeds',
          setUp: () => when(() => repo.fetch()).thenAnswer((_) async => [Order(id: 'o1', totalMinor: 500)]),
          build: () => OrdersCubit(repo),
          act: (cubit) => cubit.load(),
          expect: () => [isA<OrdersLoading>(), isA<OrdersLoaded>()],
          verify: (_) => verify(() => repo.fetch()).called(1),
        );

        blocTest<OrdersCubit, OrdersState>(
          'emits error when the API fails',
          setUp: () => when(() => repo.fetch()).thenThrow(const AppError('offline')),
          build: () => OrdersCubit(repo),
          act: (cubit) => cubit.load(),
          expect: () => [isA<OrdersLoading>(), isA<OrdersError>()],
        );
      }` },
    { label: 'Widget test', lang: 'dart', code: src`
      import 'package:flutter_test/flutter_test.dart';

      void main() {
        testWidgets('login button is disabled while sending and shows errors', (tester) async {
          await tester.pumpWidget(const MaterialApp(home: Scaffold(body: LoginForm())));

          await tester.tap(find.text('Log in'));          // submit empty form
          await tester.pump();
          expect(find.text('Please enter a valid email'), findsOneWidget);

          await tester.enterText(find.byKey(const Key('email')), 'a@b.com');
          await tester.enterText(find.byKey(const Key('password')), 'secret123');
          await tester.tap(find.text('Log in'));
          await tester.pump();                              // one frame: request is running

          expect(find.byType(CircularProgressIndicator), findsOneWidget);
          final button = tester.widget<FilledButton>(find.byType(FilledButton));
          expect(button.onPressed, isNull);                 // disabled
        });
      }` },
    { label: 'Integration test', lang: 'dart', code: src`
      // integration_test/checkout_test.dart   run: flutter test integration_test
      import 'package:integration_test/integration_test.dart';
      import 'package:flutter_test/flutter_test.dart';
      import 'package:shop/main.dart' as app;

      void main() {
        IntegrationTestWidgetsFlutterBinding.ensureInitialized();

        testWidgets('user can add a product and reach checkout', (tester) async {
          app.main();
          await tester.pumpAndSettle();
          await tester.tap(find.byKey(const Key('product-p-42')));
          await tester.pumpAndSettle();
          await tester.tap(find.text('Add to cart'));
          await tester.tap(find.byIcon(Icons.shopping_cart));
          await tester.pumpAndSettle();
          expect(find.text('Checkout'), findsOneWidget);
        });
      }` }
  ],
  say: 'I follow the test pyramid: many fast unit tests for logic and Cubits with mocktail and bloc_test, widget tests for screen states and interactions, a few golden tests, and a small number of integration tests for the main flows, all running in CI on every pull request.',
  trap: 'Writing only integration tests. They are slow and flaky, so the team stops running them, and bugs come back.',
  tryit: 'Pick one Cubit in your app and write two blocTests (success and error) with a mocktail repository. Then write one widget test for its screen\'s error state with a Retry button.',
  iq: 'What is the difference between a unit test, a widget test and an integration test in Flutter? How do you test a Cubit?',
  quiz: [
    ['Which test runs without a device and checks a single screen\'s behaviour?', ['Unit test', 'Widget test', 'Integration test', 'Manual test'], 1, 'Widget tests run in a test environment.'],
    ['Why replace the API with a mock in tests?', ['To hide bugs', 'Fast, repeatable tests that do not depend on the network', 'It is required', 'To reduce APK size'], 1, 'Tests should not fail because of Wi-Fi.'],
    ['pumpAndSettle with an endless spinner on screen will…', ['Pass', 'Time out', 'Crash the app', 'Skip the test'], 1, 'Use pump() instead.'],
    ['Which package helps check the exact states a Cubit emits?', ['mocktail', 'bloc_test', 'dio', 'hive'], 1, 'blocTest(build, act, expect).'],
    ['Most of your tests should be…', ['Integration tests', 'Unit tests', 'Golden tests', 'Manual'], 1, 'Fast and cheap: the base of the pyramid.']
  ],
  res: [['Flutter: testing overview', 'https://docs.flutter.dev/testing/overview'], ['Flutter cookbook: widget testing', 'https://docs.flutter.dev/cookbook/testing/widget/introduction'], ['Flutter: integration testing', 'https://docs.flutter.dev/testing/integration-tests'], ['mocktail', 'https://pub.dev/packages/mocktail'], ['bloc_test', 'https://pub.dev/packages/bloc_test']]
}, {
  id: 'native-tests', module: 'testing', title: 'Native testing: JUnit, MockK and Compose tests on Android; XCTest and Swift Testing on iOS',
  why: 'Native and plugin code needs tests too, and interviews for Android or iOS roles always include "how do you test a ViewModel?".',
  minutes: 14, level: 'Intermediate',
  eli5: 'Same idea as Flutter tests, with each platform\'s own tools: test the logic on its own, then test the screen.',
  points: [
    'Android unit tests live in <code>src/test</code> and run on your computer (JUnit). UI/instrumented tests live in <code>src/androidTest</code> and run on a device.',
    '<b>MockK</b> creates fakes in Kotlin (<code>coEvery { repo.fetch() } returns list</code>). Many teams prefer hand-written fakes for repositories.',
    'Coroutines: use <code>runTest</code> from <code>kotlinx-coroutines-test</code> and replace <code>Dispatchers.Main</code> with a test dispatcher. <b>Turbine</b> makes testing Flows easy.',
    'Compose UI tests: <code>createComposeRule()</code>, <code>onNodeWithText</code>, <code>performClick</code>, <code>assertIsDisplayed</code>.',
    'iOS: <b>XCTest</b> (classic) and <b>Swift Testing</b> (<code>@Test</code>, <code>#expect</code>, Xcode 16+). UI tests with <code>XCUIApplication</code>.',
    'Inject dependencies through constructors so a test can pass a fake. Code that creates its own dependencies inside is hard to test.'
  ],
  deep: [
    ['Tools side by side', `<div class="tw"><table><tr><th>Need</th><th>Android</th><th>iOS</th><th>Flutter</th></tr>
      <tr><td>Unit test framework</td><td>JUnit 4/5</td><td>XCTest / Swift Testing</td><td>test</td></tr>
      <tr><td>Mocks</td><td>MockK, Mockito</td><td>Protocols + fakes</td><td>mocktail</td></tr>
      <tr><td>Async</td><td>runTest, Turbine</td><td>async test functions</td><td>async tests, fakeAsync</td></tr>
      <tr><td>UI tests</td><td>Compose test rule, Espresso</td><td>XCUITest</td><td>widget tests</td></tr>
      <tr><td>End to end</td><td>UI Automator, Maestro</td><td>XCUITest, Maestro</td><td>integration_test, Patrol, Maestro</td></tr></table></div>`]
  ],
  code: [
    { label: 'Kotlin ViewModel test', lang: 'kotlin', code: src`
      class OrdersViewModelTest {
          @get:Rule val mainRule = MainDispatcherRule()          // swaps Dispatchers.Main for a test one

          private val repo = mockk<OrderRepository>()

          @Test
          fun loadShowsOrders() = runTest {
              coEvery { repo.fetchOrders() } returns listOf(Order("o1", 500))
              val vm = OrdersViewModel(repo)

              advanceUntilIdle()                                 // let init { load() } finish

              val state = vm.state.value
              assertFalse(state.loading)
              assertEquals(1, state.orders.size)
              coVerify(exactly = 1) { repo.fetchOrders() }
          }

          @Test
          fun errorStateWhenOffline() = runTest {
              coEvery { repo.fetchOrders() } throws IOException("offline")
              OrdersViewModel(repo).state.test {                 // Turbine
                  assertNotNull(expectMostRecentItem().error)
              }
          }
      }` },
    { label: 'Compose UI test', lang: 'kotlin', code: src`
      class LoginScreenTest {
          @get:Rule val compose = createComposeRule()

          @Test
          fun showsErrorForBadEmail() {
              compose.setContent { LoginScreen(onLogin = {}) }
              compose.onNodeWithText("Email").performTextInput("not-an-email")
              compose.onNodeWithText("Log in").performClick()
              compose.onNodeWithText("Please enter a valid email").assertIsDisplayed()
          }
      }` },
    { label: 'Swift Testing', lang: 'swift', code: src`
      import Testing
      @testable import Shop

      struct FakeRepo: OrderRepository {
          var result: Result<[Order], Error>
          func fetchOrders() async throws -> [Order] { try result.get() }
      }

      @MainActor
      struct OrdersViewModelTests {
          @Test func loadsOrders() async {
              let vm = OrdersViewModel(repo: FakeRepo(result: .success([Order(id: "o1", totalMinor: 500, status: .paid)])))
              await vm.load()
              #expect(vm.orders.count == 1)
              #expect(vm.error == nil)
          }

          @Test func showsErrorWhenOffline() async {
              let vm = OrdersViewModel(repo: FakeRepo(result: .failure(URLError(.notConnectedToInternet))))
              await vm.load()
              #expect(vm.error != nil)
          }
      }` }
  ],
  say: 'On Android I unit-test ViewModels with JUnit, MockK or fakes, runTest with a main-dispatcher rule and Turbine for flows, and Compose UI tests for screens. On iOS I use Swift Testing or XCTest with protocol-based fakes and XCUITest for flows. Constructor injection is what makes all of this possible.',
  trap: 'Forgetting to replace <code>Dispatchers.Main</code> in Android unit tests: tests crash with "Module with the Main dispatcher is missing".',
  tryit: 'Write one success and one error test for a ViewModel on the platform you use most.',
  iq: 'How do you unit test a ViewModel that uses coroutines and StateFlow?',
  quiz: [
    ['Android tests that run on your computer live in…', ['src/androidTest', 'src/test', 'src/main', 'res/test'], 1, 'androidTest runs on a device.'],
    ['Which library helps test Kotlin Flows?', ['Turbine', 'Glide', 'Room', 'Retrofit'], 0, 'test { awaitItem() }.'],
    ['Swift Testing uses which macro to check a condition?', ['XCTAssert', '#expect', 'assert!', '@check'], 1, '#expect(condition).'],
    ['What makes a class easy to test?', ['Singletons', 'Dependencies passed in through the constructor', 'Static methods', 'Global state'], 1, 'You can pass fakes.']
  ],
  res: [['Android: test apps', 'https://developer.android.com/training/testing'], ['Android: testing coroutines', 'https://developer.android.com/kotlin/coroutines/test'], ['Android: test your Compose layout', 'https://developer.android.com/develop/ui/compose/testing'], ['Apple: Swift Testing', 'https://developer.apple.com/xcode/swift-testing/'], ['MockK', 'https://mockk.io/']]
});

// Dart SSL pinning sample for the existing security lesson
(function () {
  var sec = L.filter(function (l) { return l.id === 'app-security'; })[0];
  if (sec) sec.code.push({ label: 'Dart SSL pinning (dio)', lang: 'dart', note: 'Pins the server certificate fingerprint. Ship the next fingerprint too, and update the app before the certificate rotates.', code: src`
    import 'dart:io';
    import 'package:crypto/crypto.dart';
    import 'package:dio/io.dart';

    const allowedSha256 = {
      'AA:BB:...current-cert-fingerprint',
      'CC:DD:...next-cert-fingerprint',           // backup so rotation does not break the app
    };

    String fingerprint(X509Certificate c) =>
        sha256.convert(c.der).bytes.map((b) => b.toRadixString(16).padLeft(2, '0')).join(':').toUpperCase();

    void enablePinning(Dio dio) {
      dio.httpClientAdapter = IOHttpClientAdapter(
        validateCertificate: (cert, host, port) =>
            cert != null && allowedSha256.contains(fingerprint(cert)),
      );
    }` });
})();

/* ========== Git, CI/CD and teamwork ========== */
L.push({
  id: 'git-branching', module: 'devops', title: 'Git for mobile teams: branches, pull requests and branching models',
  why: 'Every team uses Git. Knowing a branching model, writing good pull requests and fixing merge conflicts calmly is expected from day one.',
  minutes: 15, level: 'Intermediate',
  eli5: 'The main branch is the clean master copy of a book. Each person writes their chapter on a photocopy (a branch). When the chapter is ready, a reviewer reads it (pull request) and it is glued back into the master copy (merge).',
  points: [
    'Everyday commands: <code>git switch -c feature/cart-coupon</code>, <code>git add -p</code>, <code>git commit</code>, <code>git push -u origin HEAD</code>, <code>git pull --rebase</code>.',
    'Never work directly on <code>main</code>. One branch per task; keep it short-lived (days, not weeks) so merges stay easy.',
    'Commit messages: a short summary line in the imperative ("Add coupon field to checkout"), then why if needed. Many teams use Conventional Commits (<code>feat:</code>, <code>fix:</code>, <code>chore:</code>).',
    '<b>Pull requests</b>: small, one purpose, a clear description, screenshots for UI changes, tests passing in CI, at least one reviewer.',
    '<b>Merge vs rebase</b>: merge keeps history as it happened; rebase replays your commits on top of the latest main for a straight line. Never rebase a branch other people are using.',
    'Tag every store release (<code>v1.4.0+12</code>) so you can find exactly what shipped and hotfix it.',
    'Never commit secrets, keystores, <code>.env</code> files or large binaries. Use <code>.gitignore</code>; if a secret leaks, rotate it.'
  ],
  deep: [
    ['Branching models compared', `<div class="tw"><table><tr><th>Model</th><th>How it works</th><th>Good for</th></tr>
      <tr><td><b>GitHub Flow</b></td><td><code>main</code> is always releasable; short feature branches → PR → merge</td><td>Most app teams today, with CI</td></tr>
      <tr><td><b>Git Flow</b></td><td><code>main</code> + <code>develop</code> + <code>feature/*</code>, <code>release/*</code>, <code>hotfix/*</code></td><td>Apps with fixed, scheduled store releases and QA phases</td></tr>
      <tr><td><b>Trunk-based</b></td><td>Everyone merges small changes to <code>main</code> daily, unfinished work hidden behind feature flags</td><td>Experienced teams with strong tests</td></tr>
      <tr><td><b>Release branches</b></td><td>Cut <code>release/1.4</code> when feature-complete; only fixes go there</td><td>Mobile, because store review means you cannot ship instantly</td></tr></table></div>`],
    ['A typical mobile Git Flow', `<ol><li><code>feature/login-otp</code> from <code>develop</code> → PR → merge to <code>develop</code>.</li><li>At code freeze: <code>release/1.5.0</code> from <code>develop</code>; QA tests it; only bug fixes go in.</li><li>Release: merge <code>release/1.5.0</code> into <code>main</code>, tag <code>v1.5.0</code>, build and upload.</li><li>Merge the release branch back into <code>develop</code>.</li><li>Urgent bug in production: <code>hotfix/1.5.1</code> from <code>main</code> → fix → merge into <code>main</code> and <code>develop</code>.</li></ol>`],
    ['Fixing a merge conflict calmly', `<ol><li><code>git pull --rebase origin main</code> (or merge).</li><li>Open each conflicted file; keep the right parts between <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code> and <code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code>.</li><li>Build and run tests.</li><li><code>git add</code> the files, then <code>git rebase --continue</code> (or commit the merge).</li><li>Generated files (pubspec.lock, project.pbxproj): regenerate rather than hand-edit when possible.</li></ol>`],
    ['Useful rescue commands', `<ul><li><code>git stash</code> / <code>git stash pop</code>: park unfinished work.</li><li><code>git commit --amend</code>: fix the last commit (before pushing).</li><li><code>git revert &lt;sha&gt;</code>: undo a pushed commit safely with a new commit.</li><li><code>git reflog</code>: find "lost" commits after a bad reset.</li><li><code>git cherry-pick &lt;sha&gt;</code>: copy one fix to a release branch.</li></ul>`]
  ],
  code: [
    { label: 'Daily flow', lang: 'bash', code: src`
      git switch main && git pull                  # start from the latest main
      git switch -c feature/coupon-field           # one branch per task

      # ...work...
      git add -p                                   # review each change before staging
      git commit -m "feat(checkout): add coupon field with validation"
      git push -u origin HEAD                      # then open a pull request

      # main moved on while you worked
      git fetch origin
      git rebase origin/main                       # replay your commits on top
      # fix conflicts, then:
      git add . && git rebase --continue
      git push --force-with-lease                  # safe force push for YOUR branch only` },
    { label: 'Release and hotfix', lang: 'bash', code: src`
      git switch -c release/1.5.0 develop
      # ...QA fixes only...
      git switch main && git merge --no-ff release/1.5.0
      git tag -a v1.5.0 -m "Release 1.5.0 (build 42)"
      git push origin main --tags

      # urgent production bug
      git switch -c hotfix/1.5.1 v1.5.0
      git commit -am "fix(payments): handle timeout as pending"
      git switch main && git merge --no-ff hotfix/1.5.1 && git tag v1.5.1
      git switch develop && git merge --no-ff hotfix/1.5.1` },
    { label: '.gitignore (Flutter)', lang: 'text', code: src`
      # build output
      build/
      .dart_tool/
      # secrets and signing: never commit
      .env
      *.jks
      *.keystore
      android/key.properties
      ios/Runner/GoogleService-Info.plist   # if your team treats it as private
      *.p8
      *.p12
      *.mobileprovision` }
  ],
  say: 'I work on short-lived feature branches with small, reviewed pull requests and CI checks, use GitHub Flow or Git Flow with release branches depending on the release rhythm, rebase my own branches but never shared ones, tag every store release, and keep secrets and keystores out of Git.',
  trap: '<code>git push --force</code> on a shared branch. It silently deletes teammates\' commits. Use <code>--force-with-lease</code>, and only on your own branch.',
  tryit: 'In a practice repo, create two branches that edit the same line, merge one, then rebase the other and resolve the conflict by hand.',
  iq: 'Which branching strategy would you use for a mobile app and why? What is the difference between merge and rebase?',
  quiz: [
    ['Which model keeps main always releasable with short feature branches?', ['Git Flow', 'GitHub Flow', 'SVN', 'Forking only'], 1, 'Feature branch → PR → main.'],
    ['Safe way to undo a commit that is already pushed to main?', ['git reset --hard', 'git revert', 'Delete the repo', 'git commit --amend'], 1, 'revert adds a new commit that undoes it.'],
    ['Why tag each store release?', ['Git requires it', 'To know exactly what code shipped and hotfix from it', 'It makes builds faster', 'For Play Console'], 1, 'Tags mark the released commit.'],
    ['Why are release branches common in mobile?', ['Store review means you cannot ship fixes instantly, so you stabilise a branch', 'They are faster', 'Required by Apple', 'No reason'], 0, 'You freeze and test before submitting.'],
    ['Which file should never be committed?', ['pubspec.yaml', 'The release keystore (.jks)', 'README.md', 'lib/main.dart'], 1, 'Signing keys are secrets.']
  ],
  res: [['Pro Git book (free)', 'https://git-scm.com/book/en/v2'], ['GitHub flow', 'https://docs.github.com/en/get-started/using-github/github-flow'], ['Conventional Commits', 'https://www.conventionalcommits.org/']]
}, {
  id: 'ci-cd-pipelines', module: 'devops', title: 'Mobile CI/CD: GitHub Actions and Fastlane from pull request to store',
  why: 'Building, signing and uploading by hand is slow and error-prone. A pipeline tests every pull request and ships builds to testers and stores with one push.',
  minutes: 18, level: 'Intermediate',
  eli5: 'CI/CD is a factory line. Every time you push code, robots check it (tests), build it, sign it and deliver it to testers or the store, the same way every time.',
  points: [
    '<b>CI</b> (continuous integration): on every pull request, run format check, analyze/lint and tests. Block merging if they fail.',
    '<b>CD</b> (continuous delivery): on merge to main or on a tag, build signed release files and send them to testers (Firebase App Distribution, TestFlight, Play internal track) or the store.',
    '<b>GitHub Actions</b>: YAML workflows in <code>.github/workflows/</code>. Android and Flutter Android builds run on Linux runners; iOS builds need <b>macOS</b> runners (more expensive).',
    '<b>Fastlane</b>: Ruby tool with "lanes" that wrap signing and store uploads: <code>match</code> (iOS certificates), <code>gym</code> (build), <code>pilot</code>/<code>upload_to_testflight</code>, <code>supply</code>/<code>upload_to_play_store</code>.',
    'Secrets (keystore as base64, passwords, App Store Connect API key, Play service account JSON) go in <b>GitHub Secrets</b>, never in the repo.',
    'Version numbers: set the build number from the CI run number so every upload is higher.',
    'Cache dependencies (Gradle, pub, CocoaPods) to make builds faster.',
    'Other options: Codemagic and Bitrise (mobile-focused), Xcode Cloud (Apple), GitLab CI, Azure DevOps.'
  ],
  deep: [
    ['A good pipeline, stage by stage', `<div class="tw"><table><tr><th>Trigger</th><th>Steps</th><th>Result</th></tr>
      <tr><td>Pull request</td><td>format check, analyze, unit + widget tests, debug build</td><td>Green check needed to merge</td></tr>
      <tr><td>Merge to <code>develop</code></td><td>Build staging flavor, sign</td><td>Firebase App Distribution / TestFlight internal for QA</td></tr>
      <tr><td>Tag <code>v*</code></td><td>Build prod AAB + IPA, upload symbols</td><td>Play internal track + TestFlight</td></tr>
      <tr><td>Manual approval</td><td>Promote</td><td>Play production (staged) / App Store submission</td></tr></table></div>`],
    ['Secrets you will need', `<ul><li>Android: keystore file (base64), store password, key alias, key password, Google Play service account JSON.</li><li>iOS: App Store Connect API key (.p8 content, key id, issuer id), match repo password or certificates.</li><li>Firebase: service account or token for App Distribution.</li><li>Rule: decode them into files only inside the CI job; never print them in logs.</li></ul>`],
    ['Common pipeline problems', `<ul><li>"Works on my machine": pin Flutter, Java and Xcode versions in the workflow.</li><li>Version code not increasing: use the run number.</li><li>iOS signing errors: use match or the API key; avoid personal Apple ID logins in CI.</li><li>Slow builds: cache, and run iOS only on tags or main.</li><li>Flaky tests: fix or quarantine them; a pipeline people ignore is useless.</li></ul>`]
  ],
  code: [
    { label: 'PR checks (GitHub Actions)', lang: 'yaml', code: src`
      # .github/workflows/ci.yml
      name: CI
      on:
        pull_request:
        push:
          branches: [main]

      jobs:
        test:
          runs-on: ubuntu-latest
          steps:
            - uses: actions/checkout@v4
            - uses: subosito/flutter-action@v2
              with:
                channel: stable
                cache: true
            - run: flutter pub get
            - run: dart format --output=none --set-exit-if-changed .
            - run: flutter analyze
            - run: flutter test --coverage` },
    { label: 'Release Android (GitHub Actions)', lang: 'yaml', code: src`
      # .github/workflows/release-android.yml
      name: Release Android
      on:
        push:
          tags: ['v*']

      jobs:
        android:
          runs-on: ubuntu-latest
          steps:
            - uses: actions/checkout@v4
            - uses: actions/setup-java@v4
              with: { distribution: temurin, java-version: '17' }
            - uses: subosito/flutter-action@v2
              with: { channel: stable, cache: true }
            - name: Restore keystore
              run: |
                echo "\${{ secrets.KEYSTORE_BASE64 }}" | base64 -d > android/app/upload.jks
                echo "storeFile=upload.jks" > android/key.properties
                echo "storePassword=\${{ secrets.KEYSTORE_PASSWORD }}" >> android/key.properties
                echo "keyAlias=\${{ secrets.KEY_ALIAS }}" >> android/key.properties
                echo "keyPassword=\${{ secrets.KEY_PASSWORD }}" >> android/key.properties
            - run: flutter build appbundle --release --build-number=\${{ github.run_number }}
            - uses: actions/upload-artifact@v4
              with:
                name: app-release
                path: build/app/outputs/bundle/release/app-release.aab` },
    { label: 'Fastfile', lang: 'ruby', code: src`
      # fastlane/Fastfile
      platform :android do
        lane :internal do
          upload_to_play_store(
            track: "internal",
            aab: "../build/app/outputs/bundle/release/app-release.aab",
            json_key_data: ENV["PLAY_SERVICE_ACCOUNT_JSON"]
          )
        end
      end

      platform :ios do
        lane :beta do
          api_key = app_store_connect_api_key(
            key_id: ENV["ASC_KEY_ID"], issuer_id: ENV["ASC_ISSUER_ID"], key_content: ENV["ASC_KEY_P8"]
          )
          match(type: "appstore", readonly: true, api_key: api_key)
          build_app(workspace: "Runner.xcworkspace", scheme: "Runner", export_method: "app-store")
          upload_to_testflight(api_key: api_key, skip_waiting_for_build_processing: true)
        end
      end` }
  ],
  say: 'I run format, analyze and tests on every pull request in GitHub Actions, build signed release artifacts on tags with the build number from the run number, keep keystores and API keys in GitHub Secrets, and use Fastlane lanes for match, TestFlight and Play uploads, with a manual approval before production.',
  trap: 'Committing the keystore or the App Store Connect key "just for CI". Anyone with repo access can now sign or upload builds as you.',
  tryit: 'Add the CI workflow above to a Flutter project, open a pull request with a deliberately failing test, and see the red check block the merge.',
  iq: 'Describe a CI/CD pipeline you would set up for a Flutter app. Where do signing keys live?',
  quiz: [
    ['iOS builds in GitHub Actions need…', ['ubuntu-latest', 'A macOS runner', 'Windows', 'Any runner'], 1, 'Xcode only runs on macOS.'],
    ['Where should the Android upload keystore live for CI?', ['In the repo', 'GitHub Secrets (e.g. base64) decoded during the job', 'In the README', 'On a public URL'], 1, 'Never commit signing keys.'],
    ['Which Fastlane tool syncs iOS certificates and profiles for a team?', ['supply', 'match', 'gym', 'scan'], 1, 'match stores them encrypted in a shared repo or bucket.'],
    ['Easy way to make every upload\'s build number higher?', ['Edit by hand', 'Use the CI run number', 'Random number', 'Date of birth'], 1, '--build-number=$run_number.'],
    ['What should a pull request pipeline run?', ['Store upload', 'Format check, analyze and tests', 'Nothing', 'Only a release build'], 1, 'Fast feedback before merge.']
  ],
  res: [['GitHub Actions documentation', 'https://docs.github.com/en/actions'], ['subosito/flutter-action', 'https://github.com/subosito/flutter-action'], ['Flutter: continuous delivery with fastlane', 'https://docs.flutter.dev/deployment/cd'], ['fastlane docs', 'https://docs.fastlane.tools/']]
}, {
  id: 'store-deployment', module: 'devops', title: 'Store deployment: Play Console tracks, TestFlight, App Store review and staged rollouts',
  why: 'Getting a build to users safely is its own skill: testing tracks, store listings, privacy forms, review rules and the ability to stop a bad release.',
  minutes: 15, level: 'Intermediate',
  eli5: 'Releasing an app is like opening a new dish in a restaurant: first the kitchen tastes it (internal testers), then a few regular customers (beta), then everyone, but you serve it to tables slowly so you can stop if someone gets sick.',
  points: [
    '<b>Google Play tracks</b>: internal testing (up to 100 testers, available in minutes), closed testing, open testing, and production.',
    '<b>Personal</b> Play developer accounts created after 13 November 2023 must run a closed test with at least 12 testers, opted in for 14 days in a row, before they can apply for production access. Check the current rules for your account type in Play Console.',
    '<b>Staged rollout</b> on Play: release to a percentage (for example 5% → 20% → 50% → 100%), watch crashes and ANRs, and halt if something is wrong.',
    '<b>TestFlight</b>: internal testers (up to 100 team members, no review) and external testers (up to 10,000, needs a short beta review).',
    '<b>App Store review</b> checks guidelines, privacy and payments. Common rejections: crashes, broken login (give reviewers a demo account), missing privacy text, selling digital goods without in-app purchase, apps that are just websites.',
    'Apple <b>phased release</b> spreads an automatic update over 7 days; you can pause it. Users can still download it manually.',
    'Store forms to keep up to date: Play Data safety, Apple App Privacy details, content rating, target audience, and permission declarations (location, SMS, accessibility).',
    'Each upload needs a higher build number. You cannot "replace" a release: you fix forward with a new build (or halt the rollout).'
  ],
  deep: [
    ['Release checklist', `<ol><li>Version name and build number bumped; changelog written.</li><li>Release build tested on real devices (old and new OS versions, small and big screens).</li><li>Crash reporting and symbol upload working.</li><li>Feature flags set for anything risky (kill switch ready).</li><li>Store screenshots and "What\'s new" text updated (and translated).</li><li>Privacy forms match what the app really collects.</li><li>Demo account and notes for App Review.</li><li>Upload → internal/TestFlight → QA sign-off → staged production.</li><li>Watch crash-free users, ANRs and reviews for 48 hours.</li></ol>`],
    ['Play vs App Store at a glance', `<div class="tw"><table><tr><th></th><th>Google Play</th><th>Apple App Store</th></tr>
      <tr><td>Upload format</td><td>AAB (App Bundle)</td><td>IPA via Xcode / Transporter / fastlane</td></tr>
      <tr><td>Test channel</td><td>Internal / closed / open tracks</td><td>TestFlight internal / external</td></tr>
      <tr><td>Review</td><td>Automated + manual, often hours to a few days</td><td>Manual, often within a day or two</td></tr>
      <tr><td>Gradual release</td><td>Staged rollout by percentage, can halt</td><td>Phased release over 7 days, can pause</td></tr>
      <tr><td>Hot fix speed</td><td>Upload new build, can be live quickly</td><td>New build + review (expedited review can be requested for critical bugs)</td></tr></table></div>`],
    ['Force update and kill switch', `<p>Keep a "minimum supported version" in Remote Config or your API. On startup, if the app is older, show a screen asking the user to update (with a store link). Use this for security fixes and breaking API changes, and use it rarely.</p>`]
  ],
  code: [
    { label: 'Build commands', lang: 'bash', code: src`
      # Flutter
      flutter build appbundle --release --flavor prod --obfuscate --split-debug-info=build/symbols
      flutter build ipa --release --flavor prod --export-options-plist=ios/ExportOptions.plist

      # Native Android
      ./gradlew bundleRelease

      # Native iOS (archive + export)
      xcodebuild -workspace Shop.xcworkspace -scheme Shop -configuration Release archive -archivePath build/Shop.xcarchive
      xcodebuild -exportArchive -archivePath build/Shop.xcarchive -exportOptionsPlist ExportOptions.plist -exportPath build/` },
    { label: 'Force update check (Dart)', lang: 'dart', code: src`
      Future<bool> mustUpdate() async {
        final info = await PackageInfo.fromPlatform();
        final current = int.parse(info.buildNumber);
        final rc = FirebaseRemoteConfig.instance;
        await rc.fetchAndActivate();
        final minBuild = rc.getInt(Platform.isIOS ? 'min_build_ios' : 'min_build_android');
        return current < minBuild;
      }

      // On startup
      if (await mustUpdate()) {
        navigator.pushAndRemoveUntil(MaterialPageRoute(builder: (_) => const UpdateRequiredPage()), (_) => false);
      }` }
  ],
  say: 'I ship through test tracks first: Play internal or closed testing and TestFlight, then a staged rollout or phased release to production while watching crash-free users and ANRs, ready to halt. I keep privacy forms accurate, give App Review a demo account, bump build numbers on every upload, and keep a minimum-version check for emergencies.',
  trap: 'Releasing to 100% of users at once on a Friday evening. If it crashes, everyone has it and nobody is around to fix it.',
  tryit: 'Upload a build to the Play internal testing track and to TestFlight internal testing, install both from the store apps, and write down every step and form you had to fill.',
  iq: 'How do you release a mobile app safely? What would you do if a new release starts crashing?',
  quiz: [
    ['Play feature to release to 5% of users first?', ['Internal track', 'Staged rollout', 'Phased release', 'Pre-launch report'], 1, 'Staged rollout by percentage, which you can halt.'],
    ['Do TestFlight internal testers need a beta review?', ['Yes', 'No, external testers do', 'Only on iPad', 'Only for games'], 1, 'Internal = your team, no review.'],
    ['A release has a crash bug. On Play you can…', ['Delete the release from phones', 'Halt the staged rollout and upload a fixed build', 'Edit the APK', 'Nothing'], 1, 'Fix forward with a higher build number.'],
    ['Common App Store rejection reason?', ['Dark mode', 'Reviewer cannot log in (no demo account)', 'Using Flutter', 'Too many tests'], 1, 'Always give review notes and a demo account.'],
    ['What does every new upload need?', ['A new app id', 'A higher build number', 'A new keystore', 'A new developer account'], 1, 'Stores reject equal or lower build numbers.']
  ],
  res: [['Play Console: set up testing tracks', 'https://support.google.com/googleplay/android-developer/answer/9845334'], ['Play Console: testing requirements for new personal accounts', 'https://support.google.com/googleplay/android-developer/answer/14151465'], ['Play Console: staged rollouts', 'https://support.google.com/googleplay/android-developer/answer/6346149'], ['Apple: TestFlight', 'https://developer.apple.com/testflight/'], ['Apple: App Review Guidelines', 'https://developer.apple.com/app-store/review/guidelines/'], ['Flutter: deploy to Android', 'https://docs.flutter.dev/deployment/android'], ['Flutter: deploy to iOS', 'https://docs.flutter.dev/deployment/ios']]
}, {
  id: 'agile-scrum', module: 'devops', title: 'Agile and Scrum for developers: sprints, stories, estimates and ceremonies',
  why: 'Most mobile teams work in sprints. Knowing how stories, estimates, stand-ups and retros work makes you easier to work with and is often asked about in interviews.',
  minutes: 11, level: 'Beginner',
  eli5: 'Instead of planning a whole house at once, the team builds one room every two weeks, shows it to the owner, and adjusts the plan for the next room.',
  points: [
    '<b>Agile</b> is a way of working: small steps, frequent delivery, feedback, and changing the plan when you learn something. <b>Scrum</b> and <b>Kanban</b> are two common ways to do it.',
    '<b>Scrum roles</b>: Product Owner (decides what is most valuable), Scrum Master (helps the team work well and removes blockers), Developers (build and test).',
    '<b>Sprint</b>: a fixed time box, usually 1-4 weeks (two is common). Ceremonies: <b>planning</b>, daily <b>stand-up</b> (about 15 minutes: what I did, what I will do, blockers), <b>review/demo</b>, <b>retrospective</b>.',
    '<b>User story</b>: "As a buyer, I want to save my card so I can pay faster." Each needs <b>acceptance criteria</b> (what must be true to call it done).',
    '<b>Estimates</b>: story points (relative size, often Fibonacci 1, 2, 3, 5, 8) or time. Planning poker helps the team agree. Split anything above about 8 points.',
    '<b>Definition of Done</b>: for mobile often code reviewed, tests passing, works on Android and iOS, analytics added, translations, QA checked.',
    '<b>Kanban</b>: no sprints; a board (To do, In progress, Review, Done) with limits on work in progress. Good for support and maintenance teams.',
    'Tools: Jira, Linear, Azure Boards, GitHub Projects. Link branches and pull requests to tickets (<code>feature/SHOP-123-save-card</code>).'
  ],
  deep: [
    ['Scrum vs Kanban', `<div class="tw"><table><tr><th></th><th>Scrum</th><th>Kanban</th></tr>
      <tr><td>Rhythm</td><td>Fixed sprints</td><td>Continuous flow</td></tr>
      <tr><td>Planning</td><td>At the start of each sprint</td><td>Whenever a slot frees up</td></tr>
      <tr><td>Roles</td><td>PO, Scrum Master, Developers</td><td>No fixed roles</td></tr>
      <tr><td>Measure</td><td>Velocity (points per sprint)</td><td>Cycle time (how long one item takes)</td></tr>
      <tr><td>Good for</td><td>Feature teams with a roadmap</td><td>Support, bug fixing, ops</td></tr></table></div>`],
    ['A good user story for a mobile feature', `<p><b>Story</b>: As a returning buyer, I want to pay with a saved card so checkout is faster.</p>
      <p><b>Acceptance criteria</b>:</p><ul><li>The user can tick "Save this card" when paying.</li><li>Saved cards show the brand and last 4 digits only.</li><li>The user can delete a saved card.</li><li>Works on Android and iOS, in English and Arabic (RTL).</li><li>Payment timeout shows "Checking payment status", never "Failed".</li><li>Analytics event <code>save_card</code> is logged.</li></ul>`],
    ['Mobile-specific tips', `<ul><li>Store review takes time: plan the release date with a buffer.</li><li>Keep a "release train": for example, a build every two weeks, whatever is ready goes.</li><li>Include QA on real devices in the definition of done.</li><li>In stand-up, mention blockers early (waiting for an API, design, or store approval).</li></ul>`]
  ],
  code: [
    { label: 'Ticket and branch naming', lang: 'text', code: src`
      Ticket:   SHOP-123  Save card at checkout           (5 points)
      Branch:   feature/SHOP-123-save-card
      Commit:   feat(checkout): save card option (SHOP-123)
      PR title: SHOP-123 Save card at checkout

      Stand-up:
        Yesterday: finished the save-card UI and widget tests
        Today:     connect to the tokenization API
        Blocker:   waiting for the staging API key from the backend team` }
  ],
  say: 'I have worked in two-week Scrum sprints with planning, daily stand-ups, demos and retros, estimating stories in points with clear acceptance criteria and a definition of done that includes tests and QA on both platforms, and I link branches and pull requests to tickets.',
  trap: 'Starting work on a story with no acceptance criteria. Half-way through you find out the designer, the backend and you each imagined a different feature.',
  tryit: 'Take one feature from your current app and write it as a user story with five acceptance criteria and an estimate. Split it if it is bigger than 8 points.',
  iq: 'What happens in a sprint retrospective? How do you estimate a story?',
  quiz: [
    ['Who decides the priority of the backlog in Scrum?', ['Scrum Master', 'Product Owner', 'The newest developer', 'The client\'s lawyer'], 1, 'The PO owns the backlog order.'],
    ['What is the daily stand-up for?', ['Long design debates', 'A short sync on progress, plans and blockers', 'Code review', 'Performance reviews'], 1, 'About 15 minutes.'],
    ['Acceptance criteria are…', ['Code style rules', 'Conditions that must be true for a story to be done', 'Test coverage numbers', 'Sprint length'], 1, 'They define "done" for that story.'],
    ['Kanban differs from Scrum mainly because it…', ['Has no board', 'Uses continuous flow instead of fixed sprints', 'Forbids estimates', 'Needs a Scrum Master'], 1, 'Work is pulled as capacity frees up.']
  ],
  res: [['The Scrum Guide', 'https://scrumguides.org/scrum-guide.html'], ['Atlassian: Agile coach', 'https://www.atlassian.com/agile'], ['Atlassian: Kanban', 'https://www.atlassian.com/agile/kanban']]
});

/* ========== Backend basics for mobile developers ========== */
L.push({
  id: 'rest-api-basics', module: 'backend', title: 'REST APIs and JSON from both sides: methods, status codes, auth and pagination',
  why: 'Mobile developers spend much of their time talking to APIs. Understanding how a good REST API is designed lets you integrate faster and argue for better endpoints.',
  minutes: 15, level: 'Beginner',
  eli5: 'A REST API is a restaurant menu. Each <b>URL</b> is a dish (<code>/orders</code>), the <b>method</b> says what you want to do with it (look, order, change, cancel), and the <b>status code</b> is the waiter\'s answer ("here you go", "we do not have that", "kitchen problem").',
  points: [
    '<b>Resources</b> are nouns in the URL: <code>/orders</code>, <code>/orders/42</code>, <code>/orders/42/items</code>. Avoid verbs like <code>/getOrders</code>.',
    '<b>Methods</b>: GET (read), POST (create), PUT (replace), PATCH (change some fields), DELETE (remove). GET, PUT and DELETE should be idempotent (repeating gives the same result).',
    '<b>Status codes</b>: 200 OK, 201 Created, 204 No Content, 400 Bad Request, 401 Unauthorized (not logged in), 403 Forbidden (logged in but not allowed), 404 Not Found, 409 Conflict, 422 validation error, 429 Too Many Requests, 500 server error, 503 unavailable.',
    '<b>JSON</b>: pick one naming style (camelCase or snake_case) and stick to it; send dates as ISO 8601 in UTC (<code>2026-12-02T10:30:00Z</code>); send money as integer minor units with a currency code.',
    '<b>Auth</b>: usually a short-lived access token (often a JWT) in <code>Authorization: Bearer …</code> plus a refresh token to get a new one.',
    '<b>Pagination</b>: offset (<code>?page=2&amp;limit=20</code>, simple) or cursor (<code>?after=abc&amp;limit=20</code>, stable when new items arrive). Feeds should use cursors.',
    '<b>Versioning</b>: <code>/v1/orders</code> or a header. Old app versions stay installed for years, so never break an endpoint they use.',
    'A consistent <b>error format</b> helps the app show the right message: <code>{"error": {"code": "COUPON_EXPIRED", "message": "...", "field": "coupon"}}</code>.'
  ],
  deep: [
    ['Which method and status?', `<div class="tw"><table><tr><th>Action</th><th>Request</th><th>Success</th><th>Typical errors</th></tr>
      <tr><td>List orders</td><td><code>GET /v1/orders?limit=20</code></td><td>200 + list</td><td>401</td></tr>
      <tr><td>Get one order</td><td><code>GET /v1/orders/42</code></td><td>200</td><td>404</td></tr>
      <tr><td>Create order</td><td><code>POST /v1/orders</code> + <code>Idempotency-Key</code></td><td>201 + new order</td><td>400 / 422 validation</td></tr>
      <tr><td>Change address</td><td><code>PATCH /v1/orders/42</code></td><td>200</td><td>409 (already shipped)</td></tr>
      <tr><td>Cancel</td><td><code>DELETE /v1/orders/42</code> or <code>POST /v1/orders/42/cancel</code></td><td>204 / 200</td><td>409</td></tr></table></div>`],
    ['What a mobile developer should ask the backend for', `<ul><li>One endpoint per screen when it always needs the same data (fewer round trips on slow networks).</li><li>Pagination on every list.</li><li>Stable error codes, not only English messages.</li><li>Idempotency keys on payment and order creation.</li><li>A minimum supported app version endpoint or header.</li><li>Field-level validation errors (which field is wrong).</li><li>API docs (OpenAPI/Swagger) and a staging server with test data.</li></ul>`],
    ['REST, GraphQL or gRPC?', `<div class="tw"><table><tr><th></th><th>REST</th><th>GraphQL</th><th>gRPC</th></tr>
      <tr><td>Shape</td><td>Fixed responses per URL</td><td>Client asks for exactly the fields it needs</td><td>Binary, typed contracts (protobuf)</td></tr>
      <tr><td>Good for</td><td>Most apps, simple caching</td><td>Many screens needing different slices of data</td><td>Fast service-to-service, some mobile use</td></tr>
      <tr><td>Watch out</td><td>Over- or under-fetching</td><td>Caching and query cost</td><td>Harder to debug and to use from the browser</td></tr></table></div>`]
  ],
  code: [
    { label: 'Request and responses', lang: 'text', code: src`
      POST /v1/orders HTTP/1.1
      Authorization: Bearer eyJhbGciOi...
      Idempotency-Key: 7f3c2c1e-9a4b-4f0e-8a51-2d6b1f0c9e11
      Content-Type: application/json

      {"items": [{"productId": "p-42", "qty": 2}], "couponCode": "SAVE10"}

      HTTP/1.1 201 Created
      {"id": "o-981", "status": "pending_payment", "totalMinor": 23398, "currency": "AED",
       "createdAt": "2026-12-02T10:30:00Z"}

      HTTP/1.1 422 Unprocessable Entity
      {"error": {"code": "COUPON_EXPIRED", "message": "This coupon has expired.", "field": "couponCode"}}

      GET /v1/orders?limit=20&after=o-950
      {"items": [ ... ], "nextCursor": "o-930"}` }
  ],
  say: 'I think of REST APIs as resources with standard methods and status codes: GET to read, POST to create with an idempotency key, PATCH to update, 401 versus 403 versus 422 for different errors. I prefer cursor pagination for feeds, ISO UTC dates, money in minor units, versioned endpoints because old app versions live for years, and a consistent error format with codes.',
  trap: 'Changing or removing a field in an existing endpoint. The new app works, but every user on last month\'s version crashes when parsing the response.',
  tryit: 'Open Swagger/OpenAPI docs for any public API, pick three endpoints and write down the method, the success code and two error codes the app must handle.',
  iq: 'What is the difference between 401 and 403? PUT and PATCH? Offset and cursor pagination?',
  quiz: [
    ['User is logged in but not allowed to see this order. Status?', ['401', '403', '404', '500'], 1, '401 = not authenticated, 403 = not allowed.'],
    ['Which method changes only some fields?', ['PUT', 'PATCH', 'GET', 'HEAD'], 1, 'PUT replaces the whole resource.'],
    ['Best pagination for a feed where new posts keep arriving?', ['Offset (page=2)', 'Cursor (after=id)', 'No pagination', 'Random'], 1, 'Offsets shift when new items are inserted, causing duplicates.'],
    ['Why version an API (/v1)?', ['Looks professional', 'Old app versions keep calling it for years', 'Faster', 'Required by HTTP'], 1, 'You cannot force every user to update.'],
    ['Created a new order successfully. Best status?', ['200', '201', '204', '302'], 1, '201 Created.']
  ],
  res: [['MDN: HTTP request methods', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods'], ['MDN: HTTP status codes', 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Status'], ['OpenAPI specification', 'https://swagger.io/specification/']]
}, {
  id: 'node-express-api', module: 'backend', title: 'A small REST API in Node.js with Express',
  why: 'Many mobile teams use Node.js backends, and being able to read or write a simple endpoint lets you fix integration issues and build quick mock servers.',
  minutes: 15, level: 'Beginner',
  eli5: 'Express is a receptionist for your server. You tell it "when someone asks for GET /orders, run this function", and it handles the rest.',
  points: [
    '<b>Node.js</b> runs JavaScript on the server with an event loop (like Dart): one thread that never waits for I/O, so it handles many requests at once.',
    '<b>Express</b> is a small web framework: <code>app.get(path, handler)</code>, <code>app.post(...)</code>, <code>req.params</code>, <code>req.query</code>, <code>req.body</code>, <code>res.status(201).json(...)</code>.',
    '<b>Middleware</b> runs before your handlers: parse JSON (<code>express.json()</code>), log, check auth tokens, rate limit, handle errors.',
    'Validate every input (zod, joi or express-validator). Never trust what the app sends, including prices.',
    'Use async/await. In Express 5, errors thrown inside async handlers go to the error middleware automatically.',
    'Config and secrets come from environment variables (<code>process.env.DATABASE_URL</code>), never from code.',
    'Popular extras: TypeScript, NestJS (a structured framework on top), Prisma or Mongoose for databases, JWT libraries for auth.'
  ],
  deep: [
    ['How a request flows', `<ol><li>Request arrives: <code>POST /v1/orders</code>.</li><li>Middleware: JSON body parsed → token checked → user attached to <code>req</code>.</li><li>Router finds the handler.</li><li>Handler validates input, calls a service, which talks to the database.</li><li>Response sent with a status code and JSON.</li><li>If anything throws: the error middleware returns a consistent error JSON.</li></ol>`],
    ['Folder structure', `<pre>src/
        app.js              (express app, middleware)
        routes/orders.js    (URLs → controller functions)
        controllers/        (read req, send res)
        services/           (business rules)
        models/ or prisma/  (database)
        middleware/auth.js
      .env                  (not committed)</pre>`],
    ['Why this helps you as a mobile developer', `<ul><li>Write a quick mock server to build screens before the real API is ready.</li><li>Read backend code to understand why an error is returned.</li><li>Suggest better endpoints with confidence.</li><li>Build small backends for side projects or for your own push notifications and webhooks.</li></ul>`]
  ],
  code: [
    { label: 'Setup + auth', lang: 'javascript', code: src`
      // npm install express zod
      import express from 'express';
      import { z } from 'zod';

      const app = express();
      app.use(express.json());

      const orders = new Map();                         // in-memory, for learning

      function auth(req, res, next) {
        const token = req.headers.authorization?.replace('Bearer ', '');
        if (!token) return res.status(401).json({ error: { code: 'NO_TOKEN', message: 'Please log in.' } });
        req.userId = verifyToken(token);                // throws if invalid
        next();
      }` },
    { label: 'Routes + errors', lang: 'javascript', code: src`
      const CreateOrder = z.object({
        items: z.array(z.object({ productId: z.string(), qty: z.number().int().min(1) })).min(1),
      });

      app.get('/v1/orders', auth, (req, res) => {
        const limit = Math.min(Number(req.query.limit ?? 20), 50);
        const mine = [...orders.values()].filter(o => o.userId === req.userId).slice(0, limit);
        res.json({ items: mine });
      });

      app.post('/v1/orders', auth, async (req, res) => {
        const body = CreateOrder.safeParse(req.body);
        if (!body.success) return res.status(422).json({ error: { code: 'INVALID', message: body.error.message } });
        const order = await createOrder(req.userId, body.data.items);   // server calculates the price
        orders.set(order.id, order);
        res.status(201).json(order);
      });

      app.use((err, req, res, next) => {                 // error middleware
        console.error(err);
        res.status(err.status ?? 500).json({ error: { code: 'SERVER_ERROR', message: 'Something went wrong.' } });
      });

      app.listen(process.env.PORT ?? 3000);` }
  ],
  say: 'Node.js handles many requests on one event loop, similar to Dart. With Express I define routes, use middleware for JSON parsing, auth and errors, validate every request body, let the server calculate prices, read secrets from environment variables, and return consistent status codes and error JSON.',
  trap: 'Trusting the price sent by the app (<code>req.body.total</code>). Anyone can change the request and pay 1 cent. The server must look up prices itself.',
  tryit: 'Run the sample with <code>node</code>, call it from your Flutter or Android app on the emulator (Android emulator reaches your computer at <code>10.0.2.2</code>), and show the 422 error message under the right field.',
  iq: 'What is middleware in Express? Why must the server re-validate data the app already validated?',
  quiz: [
    ['What does express.json() do?', ['Sends JSON', 'Parses JSON request bodies into req.body', 'Validates JSON', 'Connects to MongoDB'], 1, 'It is body-parsing middleware.'],
    ['Where should the database password come from?', ['Hard-coded', 'An environment variable / secret manager', 'The mobile app', 'A query parameter'], 1, 'Never in code or the app.'],
    ['Node.js handles many requests at once mainly because…', ['It creates one thread per request', 'Its event loop does not block while waiting for I/O', 'It is compiled to C', 'It caches everything'], 1, 'Same idea as Dart\'s event loop.'],
    ['From the Android emulator, your computer\'s localhost is…', ['127.0.0.1', '10.0.2.2', '192.168.0.1', 'localhost'], 1, '127.0.0.1 is the emulator itself.']
  ],
  res: [['Express: getting started', 'https://expressjs.com/en/starter/installing.html'], ['Express: using middleware', 'https://expressjs.com/en/guide/using-middleware.html'], ['Node.js: introduction', 'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs'], ['zod', 'https://zod.dev/']]
}, {
  id: 'spring-boot-api', module: 'backend', title: 'A small REST API in Java Spring Boot',
  why: 'Banks, payment companies and large enterprises often run Java Spring Boot backends. Reading a controller and an entity helps you integrate and debug with those teams.',
  minutes: 15, level: 'Beginner',
  eli5: 'Spring Boot is a well-organised office: <b>controllers</b> answer the door, <b>services</b> do the thinking, <b>repositories</b> fetch files from the archive (database). Spring connects everyone automatically.',
  points: [
    '<b>Spring Boot</b> builds on the Spring framework with sensible defaults and an embedded server, so a JAR runs on its own. Spring Boot 3 needs Java 17 or newer.',
    'Layers: <code>@RestController</code> (HTTP) → <code>@Service</code> (business rules) → <code>Repository</code> (database) → <code>@Entity</code> (table).',
    '<b>Dependency injection</b>: Spring creates objects (beans) and passes them through constructors, just like Hilt on Android.',
    'Annotations: <code>@GetMapping</code>, <code>@PostMapping</code>, <code>@PathVariable</code>, <code>@RequestParam</code>, <code>@RequestBody</code>, <code>@Valid</code> with <code>@NotBlank</code>, <code>@Min</code>.',
    '<b>Spring Data JPA</b>: write an interface <code>extends JpaRepository&lt;Order, Long&gt;</code> and get save/find/delete; methods like <code>findByUserIdOrderByCreatedAtDesc</code> are generated from their names.',
    'Use <b>DTOs</b> (records) for requests and responses instead of returning entities directly, so database changes do not break the app.',
    'Config in <code>application.yml</code> with environment-specific profiles (<code>dev</code>, <code>prod</code>); secrets from environment variables.',
    'Spring Security handles JWT/OAuth2 auth; <code>@ControllerAdvice</code> turns exceptions into consistent error JSON.'
  ],
  deep: [
    ['Spring Boot vs Node/Express', `<div class="tw"><table><tr><th></th><th>Spring Boot (Java/Kotlin)</th><th>Express (Node.js)</th></tr>
      <tr><td>Style</td><td>Structured, many conventions, annotations</td><td>Minimal, you choose the structure</td></tr>
      <tr><td>Typing</td><td>Strong (Java/Kotlin)</td><td>JavaScript, or TypeScript if added</td></tr>
      <tr><td>Common in</td><td>Banks, payments, large companies</td><td>Startups, real-time apps, full-stack JS teams</td></tr>
      <tr><td>Database</td><td>JPA/Hibernate, JDBC</td><td>Prisma, Sequelize, Mongoose</td></tr>
      <tr><td>Concurrency</td><td>Thread per request (virtual threads in newer Java), or reactive WebFlux</td><td>Single event loop</td></tr></table></div>`],
    ['Familiar ideas for Android developers', `<ul><li>Spring DI ≈ Hilt/Dagger.</li><li>Spring Data repository ≈ Room DAO.</li><li><code>@Entity</code> ≈ Room <code>@Entity</code>.</li><li>Kotlin works with Spring Boot too, so you can write backends in the language you already know.</li></ul>`]
  ],
  code: [
    { label: 'Entity + repository', lang: 'java', code: src`
      @Entity
      @Table(name = "orders")
      public class Order {
          @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
          private Long id;
          private Long userId;
          private long totalMinor;
          private String status;
          private Instant createdAt = Instant.now();
          // getters and setters
      }

      public interface OrderRepository extends JpaRepository<Order, Long> {
          List<Order> findTop20ByUserIdOrderByCreatedAtDesc(Long userId);   // query from the name
      }

      public record OrderDto(Long id, long totalMinor, String status, Instant createdAt) {
          static OrderDto from(Order o) { return new OrderDto(o.getId(), o.getTotalMinor(), o.getStatus(), o.getCreatedAt()); }
      }` },
    { label: 'Controller + service', lang: 'java', code: src`
      public record CreateOrderRequest(@NotEmpty List<@Valid Item> items) {
          public record Item(@NotBlank String productId, @Min(1) int qty) {}
      }

      @RestController
      @RequestMapping("/v1/orders")
      public class OrderController {
          private final OrderService service;
          public OrderController(OrderService service) { this.service = service; }   // injected

          @GetMapping
          public List<OrderDto> mine(@AuthenticationPrincipal Jwt jwt) {
              return service.recent(Long.valueOf(jwt.getSubject()));
          }

          @PostMapping
          @ResponseStatus(HttpStatus.CREATED)
          public OrderDto create(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody CreateOrderRequest req) {
              return service.create(Long.valueOf(jwt.getSubject()), req);         // server prices the items
          }

          @GetMapping("/{id}")
          public OrderDto one(@PathVariable Long id) {
              return service.find(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
          }
      }` },
    { label: 'application.yml', lang: 'yaml', code: src`
      spring:
        datasource:
          url: \${DATABASE_URL}            # from environment, never committed
          username: \${DATABASE_USER}
          password: \${DATABASE_PASSWORD}
        jpa:
          hibernate:
            ddl-auto: validate            # use Flyway/Liquibase migrations in real projects
      server:
        port: 8080` }
  ],
  say: 'A Spring Boot API is layered: a RestController maps HTTP to methods, a Service holds the rules, a Spring Data JPA repository talks to the database, and entities map to tables. Spring injects dependencies through constructors, @Valid checks request DTOs, and secrets come from environment variables via application.yml.',
  trap: 'Returning JPA entities straight from controllers. Adding a column or a relation then changes the JSON the app receives, and lazy-loaded relations can cause errors or huge responses.',
  tryit: 'Generate a project at start.spring.io (Web, Data JPA, Validation, H2), add the Order entity and controller, run it, and call it from Postman or your app.',
  iq: 'What do @RestController, @Service and JpaRepository do? Why use DTOs?',
  quiz: [
    ['Which annotation turns a class into a REST endpoint handler?', ['@Entity', '@RestController', '@Repository', '@Bean'], 1, 'It combines @Controller and @ResponseBody.'],
    ['findTop20ByUserIdOrderByCreatedAtDesc is…', ['A typo', 'A query generated from the method name by Spring Data', 'A SQL file', 'A controller'], 1, 'Derived query methods.'],
    ['What triggers validation of @NotBlank fields in a request body?', ['@Valid', '@Id', '@Service', 'Nothing'], 0, '@Valid on the @RequestBody parameter.'],
    ['Spring Boot 3 needs Java…', ['8', '11', '17 or newer', 'Any'], 2, 'Java 17 is the baseline.'],
    ['Spring dependency injection is most like which Android tool?', ['Retrofit', 'Hilt/Dagger', 'Room', 'Glide'], 1, 'Both inject constructor dependencies.']
  ],
  res: [['Spring: building a RESTful web service', 'https://spring.io/guides/gs/rest-service'], ['Spring Boot reference', 'https://docs.spring.io/spring-boot/index.html'], ['Spring Data JPA: query methods', 'https://docs.spring.io/spring-data/jpa/reference/jpa/query-methods.html'], ['Spring Initializr', 'https://start.spring.io/']]
}, {
  id: 'sql-basics', module: 'backend', title: 'SQL basics: tables, queries, joins, indexes and transactions (MySQL and Oracle)',
  why: 'SQL is used on the server (MySQL, Oracle, PostgreSQL) and on the phone (SQLite, Room, sqflite). The same basics help you everywhere.',
  minutes: 16, level: 'Beginner',
  eli5: 'A SQL database is a set of spreadsheets (tables) with strict columns. You ask it questions in a special language: "give me all orders from this user, newest first".',
  points: [
    'Tables have columns with types and a <b>primary key</b> (unique id). A <b>foreign key</b> links rows in different tables (an order belongs to a user).',
    'CRUD: <code>INSERT</code>, <code>SELECT</code>, <code>UPDATE</code>, <code>DELETE</code>. Always use <code>WHERE</code> with UPDATE and DELETE, or you change every row.',
    'Read data: <code>SELECT … FROM … WHERE … ORDER BY … LIMIT</code>. Summaries: <code>COUNT</code>, <code>SUM</code>, <code>AVG</code> with <code>GROUP BY</code> and <code>HAVING</code>.',
    '<b>JOINs</b>: <code>INNER JOIN</code> (only matching rows), <code>LEFT JOIN</code> (all left rows, even without a match).',
    '<b>Indexes</b> make searches and sorting fast on large tables, but slow down writes a little. Index columns you filter, join or sort by.',
    '<b>Transactions</b> (<code>BEGIN … COMMIT / ROLLBACK</code>) make several changes succeed or fail together: take money from one account and add it to another.',
    '<b>Normalisation</b>: store each fact once (user name in <code>users</code>, not copied in every order).',
    'Always use parameters (<code>?</code> / <code>:id</code>) from code, never string concatenation, to prevent SQL injection.',
    'MySQL and Oracle differ in details: auto ids (<code>AUTO_INCREMENT</code> vs <code>GENERATED … AS IDENTITY</code>), limiting rows (<code>LIMIT 20</code> vs <code>FETCH FIRST 20 ROWS ONLY</code>), text types (<code>VARCHAR</code> vs <code>VARCHAR2</code>).'
  ],
  deep: [
    ['MySQL vs Oracle vs SQLite: small differences', `<div class="tw"><table><tr><th>Thing</th><th>MySQL</th><th>Oracle</th><th>SQLite (phone)</th></tr>
      <tr><td>Auto id</td><td><code>AUTO_INCREMENT</code></td><td><code>GENERATED ALWAYS AS IDENTITY</code> (12c+) or a sequence</td><td><code>INTEGER PRIMARY KEY</code></td></tr>
      <tr><td>First 20 rows</td><td><code>LIMIT 20</code></td><td><code>FETCH FIRST 20 ROWS ONLY</code> (12c+)</td><td><code>LIMIT 20</code></td></tr>
      <tr><td>Text</td><td><code>VARCHAR(255)</code></td><td><code>VARCHAR2(255)</code></td><td><code>TEXT</code></td></tr>
      <tr><td>Current time</td><td><code>NOW()</code></td><td><code>SYSTIMESTAMP</code></td><td><code>CURRENT_TIMESTAMP</code></td></tr>
      <tr><td>Boolean column</td><td><code>BOOLEAN</code> (TINYINT)</td><td><code>NUMBER(1)</code> in older versions</td><td><code>INTEGER</code> 0/1</td></tr></table></div>`],
    ['Which JOIN?', `<div class="tw"><table><tr><th>Question</th><th>JOIN</th></tr>
      <tr><td>Orders with their user\'s name (every order has a user)</td><td><code>INNER JOIN</code></td></tr>
      <tr><td>All users and how many orders they have (including zero)</td><td><code>LEFT JOIN</code> + <code>COUNT</code> + <code>GROUP BY</code></td></tr>
      <tr><td>Users who never ordered</td><td><code>LEFT JOIN … WHERE o.id IS NULL</code></td></tr></table></div>`],
    ['SQL or NoSQL?', `<p>Choose <b>SQL</b> when data is related and must stay consistent (orders, payments, inventory) and you need flexible queries and transactions. Choose <b>NoSQL</b> (like MongoDB) when data is document-shaped, changes shape often, or needs very simple horizontal scaling. Many systems use both. See the MongoDB lesson.</p>`]
  ],
  code: [
    { label: 'Create and query (MySQL)', lang: 'sql', code: src`
      CREATE TABLE users (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE
      );

      CREATE TABLE orders (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        user_id BIGINT NOT NULL,
        total_minor BIGINT NOT NULL,
        status VARCHAR(20) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      );
      CREATE INDEX idx_orders_user_created ON orders(user_id, created_at);

      -- latest 20 paid orders for one user
      SELECT id, total_minor, created_at FROM orders
      WHERE user_id = ? AND status = 'paid'
      ORDER BY created_at DESC
      LIMIT 20;

      -- every user with order count and total spent (including users with 0 orders)
      SELECT u.name, COUNT(o.id) AS orders, COALESCE(SUM(o.total_minor), 0) AS spent
      FROM users u
      LEFT JOIN orders o ON o.user_id = u.id AND o.status = 'paid'
      GROUP BY u.id, u.name
      HAVING COUNT(o.id) > 0
      ORDER BY spent DESC;` },
    { label: 'Transaction + Oracle', lang: 'sql', code: src`
      -- move money: both updates or neither
      START TRANSACTION;
      UPDATE wallets SET balance_minor = balance_minor - 5000 WHERE user_id = 1 AND balance_minor >= 5000;
      UPDATE wallets SET balance_minor = balance_minor + 5000 WHERE user_id = 2;
      COMMIT;          -- or ROLLBACK if the first update changed 0 rows

      -- Oracle versions of the same ideas
      CREATE TABLE orders (
        id NUMBER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        user_id NUMBER NOT NULL,
        status VARCHAR2(20) NOT NULL,
        created_at TIMESTAMP DEFAULT SYSTIMESTAMP
      );

      SELECT id, status FROM orders
      WHERE user_id = :userId
      ORDER BY created_at DESC
      FETCH FIRST 20 ROWS ONLY;` }
  ],
  say: 'I design tables with primary and foreign keys, query with WHERE, ORDER BY and pagination, use INNER and LEFT JOINs with GROUP BY for summaries, add indexes on columns I filter and sort by, wrap related changes in transactions, and always use parameters. I know the small dialect differences between MySQL, Oracle and SQLite.',
  trap: 'Running <code>UPDATE orders SET status = \'cancelled\'</code> and forgetting the <code>WHERE</code>. Every order in the table is cancelled.',
  tryit: 'Create the two tables in SQLite (DB Browser for SQLite, or <code>sqlite3</code> in a terminal), insert a few rows, and write the "users with zero orders" query.',
  iq: 'What is the difference between INNER JOIN and LEFT JOIN? What is an index and when can it hurt?',
  quiz: [
    ['Which JOIN keeps users who have no orders?', ['INNER JOIN', 'LEFT JOIN (users on the left)', 'CROSS JOIN', 'No join can'], 1, 'Unmatched right-side columns become NULL.'],
    ['Why use a transaction for a wallet transfer?', ['Speed', 'Both updates succeed or neither does', 'To add an index', 'It is required by MySQL'], 1, 'No money is created or lost halfway.'],
    ['First 20 rows in Oracle 12c+?', ['LIMIT 20', 'FETCH FIRST 20 ROWS ONLY', 'TOP 20', 'ROWS 20'], 1, 'MySQL and SQLite use LIMIT.'],
    ['Main downside of adding many indexes?', ['Reads get slower', 'Writes get slower and use more storage', 'Data is lost', 'Joins stop working'], 1, 'Every index must be updated on write.'],
    ['How should user input go into a query?', ['String concatenation', 'Bound parameters (? or :name)', 'Base64', 'Not at all'], 1, 'Prevents SQL injection.']
  ],
  res: [['SQLBolt: interactive SQL lessons', 'https://sqlbolt.com/'], ['MySQL reference manual', 'https://dev.mysql.com/doc/refman/8.0/en/'], ['Oracle Database SQL language reference', 'https://docs.oracle.com/en/database/oracle/oracle-database/19/sqlrf/'], ['SQLite: query language', 'https://www.sqlite.org/lang.html']]
}, {
  id: 'nosql-mongodb', module: 'backend', title: 'NoSQL basics with MongoDB: documents, queries, indexes and when to use it',
  why: 'Many startups and Node.js backends use MongoDB, and Firebase Firestore follows similar document ideas. Knowing how documents are modelled explains the shape of the JSON your app receives.',
  minutes: 14, level: 'Beginner',
  eli5: 'A SQL database is a set of strict spreadsheets. MongoDB is a filing cabinet of folders: each folder (document) is a JSON-like page that can hold lists and nested details, and folders in the same drawer do not need identical shapes.',
  points: [
    'MongoDB stores <b>documents</b> (BSON, like JSON) in <b>collections</b>. Every document has a unique <code>_id</code>.',
    'Documents can contain arrays and nested objects, so one read can return an order with its items and address.',
    '<b>Embed or reference?</b> Embed data you always read together and that does not grow without limit (order items in an order). Reference data that is shared or large (the user in an order: store <code>userId</code>).',
    'Queries: <code>find({status: "paid"})</code>, operators <code>$gt</code>, <code>$in</code>, sorting, <code>limit</code>; updates with <code>$set</code>, <code>$inc</code>, <code>$push</code>.',
    '<b>Indexes</b> matter as much as in SQL: without them queries scan the whole collection.',
    '<b>Aggregation pipeline</b> (<code>$match</code>, <code>$group</code>, <code>$sort</code>, <code>$lookup</code>) does reports and joins-like work.',
    'Multi-document <b>transactions</b> exist (since 4.0) but are slower; design so most changes touch one document.',
    'In Node.js, <b>Mongoose</b> adds schemas and validation on top of MongoDB.'
  ],
  deep: [
    ['SQL vs MongoDB words', `<div class="tw"><table><tr><th>SQL</th><th>MongoDB</th></tr>
      <tr><td>Database</td><td>Database</td></tr><tr><td>Table</td><td>Collection</td></tr><tr><td>Row</td><td>Document</td></tr>
      <tr><td>Column</td><td>Field</td></tr><tr><td>Primary key</td><td><code>_id</code></td></tr>
      <tr><td>JOIN</td><td>Embedding, or <code>$lookup</code> in aggregation</td></tr>
      <tr><td>GROUP BY</td><td><code>$group</code> stage</td></tr></table></div>`],
    ['When to choose which', `<div class="tw"><table><tr><th>Need</th><th>Better fit</th></tr>
      <tr><td>Payments, wallets, inventory with strict consistency</td><td>SQL</td></tr>
      <tr><td>Product catalogue with different fields per category</td><td>MongoDB</td></tr>
      <tr><td>Chat messages, activity logs, events</td><td>MongoDB (or a time-series store)</td></tr>
      <tr><td>Complex reports joining many tables</td><td>SQL</td></tr>
      <tr><td>Fast prototyping with changing data shape</td><td>MongoDB</td></tr></table></div>`],
    ['Same ideas in Firestore', `<p>Firebase Firestore is also a document database: collections → documents → subcollections. The same "embed vs reference" thinking applies, and you also design around how many document reads each screen costs, because Firestore bills per read.</p>`]
  ],
  code: [
    { label: 'Documents and queries', lang: 'javascript', code: src`
      // A document in the "orders" collection
      {
        _id: ObjectId("6760a1..."),
        userId: ObjectId("675f9e..."),                 // reference: users are shared
        status: "paid",
        totalMinor: 23398,
        currency: "AED",
        items: [                                        // embedded: always read with the order
          { productId: "p-42", name: "Phone case", qty: 2, priceMinor: 11699 }
        ],
        address: { city: "Dubai", line1: "..." },
        createdAt: ISODate("2026-12-02T10:30:00Z")
      }

      // mongosh
      db.orders.createIndex({ userId: 1, createdAt: -1 })
      db.orders.find({ userId: uid, status: "paid" }).sort({ createdAt: -1 }).limit(20)
      db.orders.updateOne({ _id: id, status: "pending" }, { $set: { status: "paid", paidAt: new Date() } })

      // total paid per user
      db.orders.aggregate([
        { $match: { status: "paid" } },
        { $group: { _id: "$userId", spent: { $sum: "$totalMinor" }, orders: { $sum: 1 } } },
        { $sort: { spent: -1 } }
      ])` },
    { label: 'Mongoose (Node.js)', lang: 'javascript', code: src`
      import mongoose from 'mongoose';
      await mongoose.connect(process.env.MONGODB_URI);

      const OrderSchema = new mongoose.Schema({
        userId: { type: mongoose.Types.ObjectId, ref: 'User', required: true, index: true },
        status: { type: String, enum: ['pending', 'paid', 'shipped'], default: 'pending' },
        totalMinor: { type: Number, required: true, min: 0 },
        items: [{ productId: String, qty: { type: Number, min: 1 }, priceMinor: Number }],
      }, { timestamps: true });

      const Order = mongoose.model('Order', OrderSchema);

      const recent = await Order.find({ userId }).sort({ createdAt: -1 }).limit(20).lean();` }
  ],
  say: 'MongoDB stores JSON-like documents in collections. I embed data that is read together and bounded, like order items, and reference shared data like users. I add indexes for my query patterns, use the aggregation pipeline for reports, and pick SQL instead when strong consistency across many records, like payments, matters most.',
  trap: 'Embedding an ever-growing list (every message of a chat inside one chat document). Documents have a 16 MB limit and become slow to read and update.',
  tryit: 'Create a free MongoDB Atlas cluster or run MongoDB locally, insert five orders, add the index, and write the aggregation that totals spending per user.',
  iq: 'When would you embed data in a MongoDB document and when would you reference it? When would you choose SQL over MongoDB?',
  quiz: [
    ['In MongoDB, a row is called a…', ['Collection', 'Document', 'Schema', 'Index'], 1, 'Documents live in collections.'],
    ['Order items that are always shown with the order should be…', ['Referenced in another collection', 'Embedded in the order document', 'Stored in SQL', 'Not stored'], 1, 'Read together, bounded size.'],
    ['Which stage groups documents to calculate totals?', ['$match', '$group', '$sort', '$limit'], 1, 'Like GROUP BY.'],
    ['What is the maximum size of one MongoDB document?', ['1 MB', '16 MB', '1 GB', 'Unlimited'], 1, 'Unbounded arrays hit this limit.'],
    ['Best fit for a wallet with transfers that must never be inconsistent?', ['A NoSQL document per transfer without transactions', 'A SQL database with transactions', 'shared_preferences', 'A log file'], 1, 'Strong consistency and transactions.']
  ],
  res: [['MongoDB manual: introduction', 'https://www.mongodb.com/docs/manual/introduction/'], ['MongoDB: data modeling', 'https://www.mongodb.com/docs/manual/data-modeling/'], ['MongoDB: aggregation', 'https://www.mongodb.com/docs/manual/aggregation/'], ['Mongoose docs', 'https://mongoosejs.com/docs/']]
});
