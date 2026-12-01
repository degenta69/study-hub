/* Visual Lab: Mobile apps. Worked example of a lesson file: copy this to start a new one.
   Android lifecycle facts follow the official Activity lifecycle docs. Numbers are teaching examples. */
(function () {
  'use strict';
  /* play a scripted sequence of { p: [path], k: kind, note, chips, fn, d } items (see ADDING-A-RESOURCE.md) */
  function play(ctx, seq, opts) {
    opts = opts || {};
    var i = 0, run = ctx.sim.run = (ctx.sim.run || 0) + 1;
    function step() {
      if (ctx.sim.run !== run) return;
      if (i >= seq.length) { if (opts.loop) ctx.later(opts.pause || 2400, function () { if (ctx.sim.run !== run) return; i = 0; if (opts.reset) opts.reset(ctx); step(); }); return; }
      var it = seq[i++];
      if (it.note !== undefined) ctx.note(it.note);
      if (it.cb != null && opts.callbacks) ctx.card({ title: opts.title || 'Lifecycle callbacks', icon: 'list', rows: opts.callbacks, hi: it.cb });
      if (it.chips) for (var k in it.chips) ctx.chip(k, it.chips[k][0], it.chips[k][1]);
      if (it.node) for (var id in it.node) ctx.node(id, it.node[id]);
      if (it.fn) it.fn(ctx);
      if (it.p) ctx.send(it.p, it.k || 'evt', function () { if (it.fx) ctx.fx(it.fx[0], it.fx[1]); ctx.later(it.gap || 120, step); }, it.speed || 1.3);
      else ctx.later(it.d || 650, step);
    }
    step();
  }

  var CB = ['onCreate()', 'onStart()', 'onResume()     ← the user can interact', 'onPause()', 'onStop()', 'onRestart()', 'onSaveInstanceState()', 'onDestroy()'];
  function status(ctx, cb, extra) { ctx.chip('cb', cb, cb === 'RESUMED' ? 'good' : cb === 'DESTROYED' ? 'bad' : 'warn'); }
  function counters(ctx) { var s = ctx.sim; ctx.chip('field', s.field, ''); ctx.chip('vm', s.vm, ''); ctx.chip('saved', s.saved == null ? '–' : s.saved, ''); }
  function init(ctx, o) {
    var s = ctx.sim; o = o || {}; s.field = o.field != null ? o.field : 5; s.vm = o.vm != null ? o.vm : 5; s.saved = o.saved != null ? o.saved : null; counters(ctx);
    s.busy = false;
    s.tap = function () { s.field++; s.vm++; ctx.fx('act', 'ok'); counters(ctx); };
    s.act = function (name) {
      if (s.busy) return; s.busy = true;
      var done = function () { s.busy = false; };
      var seq = [];
      if (name === 'home') seq = [
        { p: ['sys', 'act'], cb: 3, note: 'User presses Home: the system calls onPause()', chips: { cb: ['PAUSED', 'warn'] }, node: { act: { bar: 0.5 } } },
        { p: ['sys', 'act'], cb: 4, note: 'The screen is no longer visible: onStop()', chips: { cb: ['STOPPED', 'warn'] }, node: { act: { bar: 0 } } },
        { p: ['act', 'sv'], cb: 6, note: 'Since Android 9 onSaveInstanceState() runs after onStop()', fn: function (c) { s.saved = s.field; counters(c); } }, { d: 400, fn: function () { s.stopped = true; done(); } }];
      else if (name === 'back') seq = [
        { p: ['sys', 'act'], cb: 5, note: 'User returns: onRestart()', chips: { cb: ['RESTARTED', 'warn'] } }, { p: ['sys', 'act'], cb: 1, note: 'onStart(): visible again' , chips: { cb: ['STARTED', 'warn'] }, node: { act: { bar: 0.5 } } },
        { p: ['sys', 'act'], cb: 2, note: 'onResume(): interactive again. Nothing was lost.', chips: { cb: ['RESUMED', 'good'] }, node: { act: { bar: 1 } } }, { d: 300, fn: function () { s.stopped = false; done(); } }];
      else if (name === 'rotate') seq = [
        { p: ['sys', 'act'], cb: 3, note: 'Rotation is a configuration change: onPause()…', chips: { cb: ['PAUSED', 'warn'] }, node: { act: { bar: 0.5 } } },
        { p: ['sys', 'act'], cb: 4, note: '…onStop()…', chips: { cb: ['STOPPED', 'warn'] }, node: { act: { bar: 0 } } },
        { p: ['act', 'sv'], cb: 6, note: 'The system asks the old Activity to save its state', fn: function (c) { s.saved = s.field; counters(c); } },
        { p: ['sys', 'act'], cb: 7, note: '…and destroys the old instance. Plain fields die with it.', chips: { cb: ['DESTROYED', 'bad'] }, fn: function (c) { s.field = 0; counters(c); c.fx('act', 'bad'); } },
        { p: ['sys', 'act'], cb: 0, note: 'A NEW Activity: onCreate(savedInstanceState)', chips: { cb: ['CREATED', 'warn'] } },
        { p: ['vm', 'act'], k: 'ok', note: 'The ViewModel is the same object: it survived the rotation', node: { vm: { hot: true } } },
        { p: ['sys', 'act'], cb: 1, chips: { cb: ['STARTED', 'warn'] }, note: 'onStart()' }, { p: ['sys', 'act'], cb: 2, chips: { cb: ['RESUMED', 'good'] }, note: 'onResume(): field = 0 (lost), ViewModel = ' + s.vm + ' (kept)', node: { act: { bar: 1 }, vm: { hot: false } } }, { d: 300, fn: done }];
      else if (name === 'kill') seq = [
        { p: ['sys', 'act'], cb: 3, note: 'App goes to the background first…', chips: { cb: ['PAUSED', 'warn'] }, node: { act: { bar: 0.5 } } }, { p: ['sys', 'act'], cb: 4, chips: { cb: ['STOPPED', 'warn'] }, node: { act: { bar: 0 } } },
        { p: ['act', 'sv'], cb: 6, note: 'State saved before the app can be killed', fn: function (c) { s.saved = s.field; counters(c); } },
        { fn: function (c) { c.node('act', { down: true }); c.node('vm', { down: true }); s.field = 0; s.vm = 0; counters(c); c.chip('cb', 'PROCESS KILLED', 'bad'); c.note('Low memory: the system kills the whole process. No onDestroy(), nothing in memory survives, even the ViewModel.'); c.fx('sys', 'bad'); }, d: 1500 },
        { fn: function (c) { c.node('act', { down: false }); c.node('vm', { down: false }); c.note('User reopens the app: a new process, a new Activity, a new ViewModel'); }, d: 900 },
        { p: ['sys', 'act'], cb: 0, note: 'onCreate(savedInstanceState): the saved Bundle came back with the Activity', chips: { cb: ['CREATED', 'warn'] } },
        { p: ['sv', 'act'], k: 'ok', note: 'Restore from the saved state: ' + (s.saved), fn: function (c) { s.field = s.saved; s.vm = s.saved; counters(c); } },
        { p: ['sys', 'act'], cb: 2, chips: { cb: ['RESUMED', 'good'] }, node: { act: { bar: 1 } }, note: 'Back to ' + s.saved + ': the user never noticed' }, { d: 300, fn: done }];
      play(ctx, seq, { callbacks: CB });
    };
    ctx.card({ title: 'Lifecycle callbacks', icon: 'list', rows: CB });
  }
  var ctrls = [
    { type: 'btn', label: '+1 on screen', run: function (ctx) { ctx.sim.tap && ctx.sim.tap(); } },
    { type: 'btn', label: 'Rotate the phone', run: function (ctx) { ctx.sim.act && ctx.sim.act('rotate'); } },
    { type: 'btn', label: 'Press Home', run: function (ctx) { ctx.sim.act && ctx.sim.act('home'); } },
    { type: 'btn', label: 'Reopen the app', run: function (ctx) { ctx.sim.act && ctx.sim.act('back'); } },
    { type: 'btn', label: 'System kills the process', run: function (ctx) { ctx.sim.act && ctx.sim.act('kill'); } }];

  var life = {
    id: 'activity-lifecycle', title: 'Android Activity lifecycle and state', module: 'Mobile apps', minutes: 9, level: 'Intermediate',
    summary: 'The callbacks the system calls as a screen appears, hides, rotates and is killed, and which kind of state survives each of them.',
    alt: 'The Android system sends lifecycle callbacks to an Activity screen; a ViewModel and a saved-state bundle sit beside it',
    legend: [['evt', 'system callback'], ['ok', 'state restored'], ['bad', 'state lost']],
    padRight: 300,
    scene: {
      nodes: [{ id: 'sys', at: [0, 4.2], kind: 'server', label: 'Android', sub: 'system', color: 'green' }, { id: 'act', at: [5.6, 4.2], kind: 'screen', label: 'Activity' },
        { id: 'vm', at: [11, 0.8], kind: 'cache', label: 'ViewModel', sub: 'in memory' }, { id: 'sv', at: [11, 7.4], kind: 'db', label: 'Saved state', sub: 'Bundle' }],
      links: [{ id: 'sys-act', a: 'sys', b: 'act', label: 'callbacks', dy: 8 }, { id: 'act-vm', a: 'act', b: 'vm', label: 'reads', dy: -6 }, { id: 'act-sv', a: 'act', b: 'sv', label: 'onSaveInstanceState', dx: 40 }]
    },
    chips: [{ k: 'cb', icon: 'bolt', label: 'State', init: '–' }, { k: 'field', icon: 'x', label: 'Plain field', init: 5 }, { k: 'vm', icon: 'check', label: 'ViewModel', init: 5 }, { k: 'saved', icon: 'db', label: 'Saved state', init: '–' }],
    goals: [['Create, start, resume', 0], ['Pause is not stop', 1], ['Stop and restart', 2], ['Rotation recreates the Activity', 3], ['Process death', 4]],
    controls: ctrls,
    steps: [
      { t: 'Launch', tag: 'Concept', title: 'Create, start, resume', links: ['sys-act'], hide: ['vm', 'sv'],
        body: '<p>The system, not your code, drives an Activity. It calls <code>onCreate()</code> once to build the screen, <code>onStart()</code> when it becomes visible, and <code>onResume()</code> when the user can interact with it.</p><p>Only after <code>onResume()</code> is the screen in the foreground.</p>',
        card: { title: 'Lifecycle callbacks', icon: 'list', rows: CB, hi: 2 }, tip: 'Do heavy setup in onCreate (once), not in onResume (every time the user returns).',
        enter: function (ctx) { init(ctx); play(ctx, [{ node: { act: { bar: 0 } }, chips: { cb: ['CREATED', 'warn'] } }, { p: ['sys', 'act'], cb: 0, note: 'onCreate(): inflate the layout, create the ViewModel' }, { p: ['sys', 'act'], cb: 1, chips: { cb: ['STARTED', 'warn'] }, node: { act: { bar: 0.5 } }, note: 'onStart(): the screen is visible' }, { p: ['sys', 'act'], cb: 2, chips: { cb: ['RESUMED', 'good'] }, node: { act: { bar: 1 } }, note: 'onResume(): the user can tap' }], { callbacks: CB, loop: true }); } },
      { t: 'Pause', tag: 'Concept', title: 'Paused means partly covered, not gone', links: ['sys-act'], hide: ['vm', 'sv'],
        body: '<p>A permission dialog or a translucent screen on top leaves your Activity <b>visible but not focused</b>. The system calls only <code>onPause()</code>. When the dialog closes, <code>onResume()</code> follows.</p><p><code>onPause()</code> must be quick: the next screen cannot appear until it returns.</p>', trap: 'Saving to disk or releasing big resources in onPause. It runs on the main thread and delays the next screen.',
        enter: function (ctx) { init(ctx); play(ctx, [{ p: ['sys', 'act'], cb: 3, note: 'A permission dialog appears: onPause()', chips: { cb: ['PAUSED', 'warn'] }, node: { act: { bar: 0.5 } } }, { d: 1100, note: 'Still visible behind the dialog. No onStop().' }, { p: ['sys', 'act'], cb: 2, note: 'Dialog dismissed: onResume()', chips: { cb: ['RESUMED', 'good'] }, node: { act: { bar: 1 } } }], { callbacks: CB, loop: true }); ctx.chip('cb', 'RESUMED', 'good'); } },
      { t: 'Stop', tag: 'Concept', title: 'Stopped: invisible, but still in memory', links: ['sys-act', 'act-sv'], hide: ['vm'],
        body: '<p>Press Home: <code>onPause()</code>, then <code>onStop()</code>. The screen is invisible, but the Activity object and everything in it is still in memory. Returning calls <code>onRestart()</code>, <code>onStart()</code>, <code>onResume()</code>.</p><p>Since Android 9, <code>onSaveInstanceState()</code> runs after <code>onStop()</code>.</p>', changed: ['+Stop releases camera, location and animations', '~Memory is kept, so returning is instant'],
        enter: function (ctx) { init(ctx); ctx.chip('cb', 'RESUMED', 'good'); ctx.note('Use the Try it bar: Press Home, then Reopen the app'); } },
      { t: 'Rotate', tag: 'Failure mode', title: 'Rotation destroys the Activity and builds a new one', links: ['sys-act', 'act-vm', 'act-sv'],
        body: '<p>A configuration change (rotation, dark mode, language, font size) <b>recreates</b> the Activity. The old instance gets <code>onDestroy()</code>; a new one starts from <code>onCreate(savedInstanceState)</code>.</p><p>A plain field is gone. A <b>ViewModel</b> is the same object in the new Activity, which is exactly why it exists.</p>', trap: 'Holding screen state in Activity fields, then wondering why the counter resets when the phone turns.',
        card: { title: 'What survives rotation', icon: 'list', rows: ['plain Activity field        lost', 'remember { } in Compose     lost', 'rememberSaveable / Bundle   kept', 'ViewModel                   kept'], hi: 3 },
        enter: function (ctx) { init(ctx); ctx.chip('cb', 'RESUMED', 'good'); ctx.note('Press +1 a few times, then Rotate the phone'); ctx.sim.tap(); } },
      { t: 'Process death', tag: 'Failure mode', title: 'The system can kill your whole app in the background', links: ['sys-act', 'act-vm', 'act-sv'],
        body: '<p>While your app is stopped, the system may <b>kill the process</b> to free memory. No <code>onDestroy()</code> is guaranteed, and the ViewModel dies too.</p><p>Only state saved through <code>onSaveInstanceState()</code> (or <code>SavedStateHandle</code> / <code>rememberSaveable</code>) comes back, because the system keeps that Bundle for you.</p>', tip: 'Test it: turn on "Don’t keep activities" in Developer options, or run <code>adb shell am kill &lt;package&gt;</code> while the app is in the background.',
        card: { title: 'What survives process death', icon: 'list', rows: ['plain field                 lost', 'ViewModel                   lost', 'SavedStateHandle / Bundle  kept', 'database / DataStore        kept'], hi: 2 },
        enter: function (ctx) { init(ctx); ctx.chip('cb', 'RESUMED', 'good'); ctx.note('Press Home, then System kills the process, then reopen'); } },
      { t: 'Recap', tag: 'Recap', title: 'What to say in an interview', links: ['sys-act', 'act-vm', 'act-sv'],
        body: '<ul><li>The system drives the lifecycle: <b>create → start → resume</b>, and <b>pause → stop → destroy</b> on the way out.</li><li>Paused = partly covered; stopped = invisible but alive.</li><li>Rotation <b>recreates</b> the Activity: keep UI state in a <b>ViewModel</b>.</li><li>The process can be <b>killed</b>: keep what users would hate to lose in <b>saved state</b> or a database.</li></ul>',
        card: { title: 'State survival', icon: 'list', rows: ['                   rotate  killed', 'plain field         no      no', 'remember { }        no      no', 'ViewModel           yes     no', 'SavedState          yes     yes', 'database            yes     yes'], hi: 4 },
        enter: function (ctx) { init(ctx); ctx.chip('cb', 'RESUMED', 'good'); } }
    ]
  };

  if (window.VMODULES && !window.VMODULES.some(function (m) { return m[0] === 'Mobile apps'; })) window.VMODULES.push(['Mobile apps']);
  window.VLESSONS.push(life);
})();
