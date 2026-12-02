/* {{TITLE}}: lesson data. Rendered by shared/course.js.
   Fields marked (optional) can be left out. All HTML strings are trusted: you write them.
   Delete the two example lessons once you have written real ones. */
window.COURSE = {
  title: '{{TITLE}}',
  kicker: '{{KICKER}}',
  intro: 'One or two sentences on who this course is for and what they can do after it.',
  modules: [
    { id: 'start', title: 'Getting started', blurb: 'What this module covers, in one line.' }
  ],
  lessons: [
    {
      id: 'example-state',               // unique, lowercase, dashes; becomes the URL #/example-state
      module: 'start',                   // must match a module id above
      title: 'EXAMPLE: What is state?',
      why: 'One sentence on why a learner or an interviewer cares about this.',
      minutes: 8, level: 'Beginner',     // level: Beginner | Intermediate | Advanced
      eli5: 'A whiteboard in a classroom. Whatever is written on it is the <b>state</b>. When someone rubs out a number and writes a new one, everyone looking at the board sees the change.',
      points: [
        'State is data that can change over time and that the screen depends on.',
        'The UI is a <b>function of state</b>: same state in, same screen out.',
        'Keep one source of truth, and let everything else read from it.'
      ],
      code: [                            // (optional) one tab per language or approach
        { label: 'Kotlin (Compose)', lang: 'kotlin', note: 'remember keeps the value across recompositions.',
          code: '@Composable\nfun Counter() {\n    var count by remember { mutableStateOf(0) }\n    Button(onClick = { count++ }) {\n        Text("Clicked $count times")\n    }\n}' },
        { label: 'Dart (Flutter)', lang: 'dart', note: 'setState tells Flutter to call build() again.',
          code: 'class CounterState extends State<Counter> {\n  int count = 0;\n\n  @override\n  Widget build(BuildContext context) {\n    return ElevatedButton(\n      onPressed: () => setState(() => count++),\n      child: Text(\'Clicked $count times\'),\n    );\n  }\n}' }
      ],
      deep: [                            // (optional) longer "In depth" section: [heading, html]. Plain HTML; wrap tables in <div class="tw">.
        ['Where should state live?', '<p>Local UI state stays in the widget; shared or server data goes in a state holder such as a ViewModel.</p>']
      ],
      say: 'State is the data the UI depends on. I keep a single source of truth and render the screen as a function of it, so the UI can never disagree with the data.',   // (optional) the one line to say aloud
      trap: 'Copying the same value into two places, so they drift apart.',   // (optional)
      tryit: 'Add a second button that resets the counter, then add a "double" button. Which parts of the screen redraw each time?',   // (optional)
      visual: null,                      // (optional) id of a Visual Lab lesson, e.g. 'activity-lifecycle'
      iq: 'What is state, and where should it live?',   // (optional) the interview question this answers
      quiz: [                            // (optional) [question, [options], correctIndex, explanation]
        ['Which statement is true?', ['State never changes', 'The UI is a function of state', 'State belongs in the view', 'Two copies of state are safer'], 1, 'Same state in, same UI out. That is what makes UI predictable.']
      ],
      res: [['Official docs: managing state', 'https://developer.android.com/develop/ui/compose/state']]   // (optional) [title, url]
    },
    {
      id: 'example-lifecycle',
      module: 'start',
      title: 'EXAMPLE: Why does my screen reset on rotate?',
      why: 'Configuration changes destroy and recreate the screen, taking its in-memory state with it.',
      minutes: 10, level: 'Beginner',
      eli5: 'Turning the phone is like moving to a bigger desk: the teacher clears the old desk and sets up a new one. Anything you only kept <i>on the desk</i> is gone unless you put it in a locker first.',
      points: ['Rotation, dark mode and language changes recreate the Activity by default.', 'Hold UI state in a <code>ViewModel</code> (survives rotation) or <code>rememberSaveable</code> (survives process death too).'],
      say: 'A configuration change recreates the Activity, so I keep screen state in a ViewModel and anything the user would be angry to lose in saved state.',
      quiz: [['What survives a screen rotation?', ['A plain field in the Activity', 'A ViewModel', 'A local variable', 'A Compose remember {}'], 1, 'ViewModels are kept across configuration changes; plain fields and remember {} are not.']]
    }
  ]
};
