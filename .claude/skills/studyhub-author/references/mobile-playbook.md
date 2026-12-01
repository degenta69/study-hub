# Android native + Flutter playbook

Goal: an interview-ready path a mobile developer can finish in order, each lesson with correct facts, Kotlin/Dart code, one visual where motion helps, and a quiz. Suggested courses: `android-native` (Kotlin, Jetpack) and `flutter` (Dart). Scaffold each with `new-course.mjs`; add visual lessons under module names like "Android" and "Flutter" (the module name is free text, `lessons-mobile.js` uses "Mobile apps").

**Accuracy**: verify against official docs before writing. State version-sensitive facts with the version ("since API 33", "Flutter 3.x") or avoid them. Mark anything you are not sure of in the PR description for human review. The repo owner's friend (mobile specialist) reviews mobile content before it ships.

## Android native roadmap (suggested module -> lessons)
- **App fundamentals**: Activity lifecycle (visual: `activity-lifecycle` exists), tasks and back stack, launch modes, Intents and intent filters, Fragments and their view lifecycle, Services (started, bound, foreground), BroadcastReceivers, Content providers.
- **State and architecture**: configuration changes and `savedInstanceState`, ViewModel scope and SavedStateHandle, process death, MVVM/MVI, UDF, repository pattern, Hilt/DI scopes.
- **Jetpack Compose**: recomposition and what triggers it, `remember` vs `rememberSaveable`, state hoisting, side effects (`LaunchedEffect`, `DisposableEffect`), stability and skipping, `LazyColumn` keys, Modifier order.
- **Concurrency**: main thread and ANR, coroutines (scopes, dispatchers, structured concurrency, cancellation), Flow vs StateFlow vs SharedFlow, `viewModelScope`/`lifecycleScope`, WorkManager vs foreground service.
- **Data**: Room (entities, DAO, migrations), DataStore vs SharedPreferences, Retrofit/OkHttp (interceptors, timeouts, caching), offline-first and sync.
- **Quality**: memory leaks (context, listeners, static refs, LeakCanary), ProGuard/R8, testing pyramid (JUnit, Espresso, Compose tests), performance (overdraw, jank, baseline profiles), security (keystore, network security config).

## Flutter roadmap
- **Core**: widget tree vs element tree vs render tree, Stateless vs Stateful, build/rebuild and `const`, keys, BuildContext, layout constraints ("constraints go down, sizes go up, parent sets position").
- **State**: setState, InheritedWidget, Provider/Riverpod, Bloc/Cubit, when to lift state, `ValueNotifier`.
- **Dart**: null safety, async/await, Futures, Streams, isolates (and why no shared memory), event loop (microtask vs event queue), `late`, extension methods, records/patterns.
- **Rendering/perf**: 60/120 fps budget, jank, rebuild cost, `RepaintBoundary`, `ListView.builder`, Impeller vs Skia (state version/platform), DevTools.
- **Platform**: platform channels, method channel flow, plugins, FFI, flavors, navigation (Navigator 2 / go_router), testing (unit, widget, integration).

## Visual lesson ideas (with the components to use)
| Lesson | Nodes | Key steps |
|---|---|---|
| Compose recomposition | screen, widget x4, cache (state), worker (scheduler) | state changes -> only readers recompose; skipping; unstable param forces extra work |
| Flutter three trees | widget, widget, screen, server (engine) | widget rebuilt cheaply, element reused, render object updated; key change replaces element |
| Dart event loop and isolates | server x2 (isolates), queue (event), queue (microtask), worker | microtasks drain before events; heavy compute blocks UI isolate; `compute()` offloads |
| Coroutines and cancellation | phone, worker, queue | structured scope cancels children; `viewModelScope` ends with ViewModel |
| Process death | screen, cache, db, server | system kills app; ViewModel gone; SavedStateHandle/db survive |
| Main thread and ANR | screen, queue, worker | 5 s input timeout budget (state the threshold per Android docs) |
| Offline-first sync | phone, db, queue, server | write local, queue, retry with backoff, conflict case |
| Navigation back stack | screen x3, queue | launch modes change which instance receives the intent |

Follow `references/visual-lessons.md` for the format and `lessons-mobile.js` for a finished one.

## Lesson skeleton (code course)
`why` (interviewer's angle) -> `eli5` (analogy) -> `points` (exact rules) -> Kotlin tab + Dart tab if both apply -> `say` -> `trap` -> `tryit` -> `iq` -> quiz of 3-5 with explanations -> `res` (official docs).

## Ordering and ids
Use module ids like `android-basics`, `compose`, `flutter-core`, `dart`. Lesson ids are permanent (progress is saved by id). Set `visual: '<visual-lesson-id>'` on a course lesson to link its animation.
