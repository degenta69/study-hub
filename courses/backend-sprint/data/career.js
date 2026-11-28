/* Story & leadership track */

L('career-story', {
  track: 'career',
  title: 'Your introduction and project deep dive',
  why: 'Every round starts here, and interviewers dig into every resume line. Only claim what you can explain three questions deep.',
  topics: [
    {
      t: 'The 90-second introduction',
      k: 'A short movie trailer about you: who you are, what you do best, one proud moment.',
      simple: [
        'Line 1: your role and years of experience.',
        'Line 2: what you work on now and what you own, in plain words.',
        'Line 3: one or two strongest technical areas with a concrete example.',
        'Line 4: one earlier role or project that adds range.',
        'Line 5: what you are looking for next.',
        'No "and all", no list of 20 technologies.'
      ],
      say: 'I am a backend-heavy full-stack engineer with about five years of experience. Currently I own payment integrations, webhooks, settlements and refunds on a fintech platform. Before that I built event-driven AWS services. I am strongest on systems that must stay correct when external services fail or retry.',
      trap: 'Reading your resume aloud.'
    },
    {
      t: 'Story cards for every project line',
      k: 'For every sticker on your resume, be ready to explain the picture behind it.',
      simple: [
        'For each claim, prepare: the problem, your exact part (not "we"), the design, what you rejected and why, two failure cases and how you handled them, and how you measured the result.',
        'If you cannot explain how a number was measured ("80% faster"), soften it or drop it.',
        'If you said something wrong in an earlier round, correct it early yourself: "Small correction from last time...". It reads as careful.',
        'When you do not know a detail: "I did not build that part, but here is how I would reason about it."'
      ],
      say: 'Problem, my part, design, rejected option, failure handling, measured result.',
      trap: 'Claiming technology you cannot defend for three follow-ups.'
    },
    {
      t: 'Behavioural questions and questions to ask',
      k: 'Tell a short true story with a beginning, a choice you made, and what happened.',
      simple: [
        'Use STAR (situation, task, action, result) but spend most time on the action and the trade-off.',
        'Prepare: biggest technical decision (and what it cost), a production incident you handled, a disagreement solved with data, a mistake and what you changed.',
        '"Why are you leaving?": neutral and forward-looking; never criticise your employer.',
        'Ask them: "What would success look like for this role in the first three to six months?" and "What is the hardest reliability or scale problem the team has right now?"'
      ],
      say: 'I chose X over Y because of Z; it cost us W; looking back I would also do V.',
      trap: 'Stories where "we" did everything and "I" did nothing.'
    }
  ],
  qs: [
    ['Tell me about yourself.', 'Role and years, current ownership, strongest areas with one example, earlier range, what you want next, in about 90 seconds.'],
    ['What is the biggest technical decision you made?', 'Context, options, choice, rejected option and why, cost, risk mitigation, result.']
  ],
  res: []
});

L('career-lead', {
  track: 'career',
  title: 'Team leadership and ownership questions',
  why: 'A 4-5 year round asked seven leadership questions. Answer honestly: lead through ownership and influence, even without a manager title.',
  topics: [
    {
      t: 'Have you led a team? Be honest and specific',
      k: 'You may not be the captain, but you can still be the player who organises the team on the field.',
      simple: [
        'If you have not formally managed people, say so, then describe technical leadership you have done: owning a module, mentoring juniors, leading a feature across frontend, backend and QA, running code reviews, making design decisions.',
        'Give one concrete example with size: "I led the gateway integration with two developers and one QA over six weeks."'
      ],
      say: 'I have not been a people manager, but I have led features technically: breaking down the work, reviewing code, unblocking teammates and owning the design and release.',
      trap: 'Inflating a title, then failing the follow-up questions.'
    },
    {
      t: 'Distributing work, reviewing code, tracking delivery',
      k: 'Split the big puzzle into pieces, give each person pieces that fit their skills, and check together every day that the pieces join up.',
      simple: [
        '<b>Distributing tasks</b>: break the feature into small tickets with clear acceptance criteria, match tasks to skills while giving people room to grow, agree on interfaces (API contracts) early so frontend and backend can work in parallel.',
        '<b>Technical challenges</b>: timebox investigation, pair on hard problems, write a short design note with options and trade-offs, escalate early with options rather than just problems.',
        '<b>Code quality</b>: small pull requests, a review checklist (correctness, concurrency, error handling, tests, security), linting and tests in CI, review for design not just style.',
        '<b>Coordination</b>: shared API contract (OpenAPI), daily stand-up, a test plan with QA before coding ends, demo early.',
        '<b>Tracking delivery</b>: a visible board, flag risks early, cut scope rather than quality when dates are fixed.'
      ],
      say: 'I break features into small tickets with acceptance criteria, agree API contracts early so people work in parallel, keep PRs small with a review checklist and CI, involve QA early, and surface risks with options rather than surprises.',
      trap: 'Generic answers like "I use Jira".'
    },
    {
      t: 'Taking ownership of technical decisions',
      k: 'When you choose the path, you also carry the map and say sorry if it was wrong.',
      simple: [
        'Pick a real decision: the problem, the options, why you chose one, what it cost, what happened, what you learned.',
        'Show you wrote it down, asked for feedback, and measured the result afterwards.'
      ],
      say: 'I proposed the gateway adapter design, documented the options, got feedback, implemented it, and measured that adding the next provider did not touch core logic.',
      trap: 'Describing a decision someone else made.'
    }
  ],
  qs: [
    ['Have you managed or led a development team?', 'Honestly state your role, then concrete technical leadership: features you led, people you unblocked or mentored, decisions you owned.'],
    ['How do you distribute tasks?', 'Small tickets with acceptance criteria, matched to skills with growth in mind, API contracts agreed early to enable parallel work.'],
    ['How do you review code and keep quality high?', 'Small PRs, a checklist (correctness, concurrency, errors, tests, security), CI with lint and tests, and reviewing design, not just style.'],
    ['How do you coordinate frontend, backend and QA?', 'Shared API contracts, early QA test plans, daily sync, early demos.'],
    ['How do you track progress and ensure delivery?', 'Visible board, early risk flags, scope cuts instead of quality cuts.']
  ],
  res: []
});

L('career-ai', {
  track: 'career',
  title: 'AI features: reducing hallucinations',
  why: '"How would you reduce hallucinations in an AI-powered app?" came up in a scaling round. Treat it as a system design question.',
  topics: [
    {
      t: 'Why models make things up',
      k: 'A very confident student who, when unsure, guesses instead of saying "I don\'t know".',
      simple: [
        'A language model predicts likely text. When it lacks the facts, it can produce fluent but wrong answers. That is a <b>hallucination</b>.',
        'You cannot remove it fully; you design the system so wrong answers are rare, detectable and safe.'
      ],
      say: 'Hallucinations come from the model generating plausible text without grounding. I treat it as a system design problem: ground, constrain, verify and measure.',
      trap: '"Just write a better prompt."'
    },
    {
      t: 'The layers that reduce it',
      k: 'Give the student the textbook, tell them to answer only from it, check the answer, and keep score.',
      simple: [
        '<b>Ground it (RAG)</b>: fetch relevant, trusted documents or database rows and give them to the model with the question. Tell it to answer only from them and to say "I don\'t know" otherwise.',
        '<b>Use tools for facts</b>: for numbers like balances or order status, call your API and let the model only phrase the answer.',
        '<b>Constrain output</b>: structured output (JSON schema), low temperature for factual tasks, and citations back to the sources used.',
        '<b>Verify</b>: check the answer against sources (rules or a second model as a judge), validate fields, and block unsafe or unsupported answers.',
        '<b>Measure</b>: a test set of real questions with expected answers, run on every prompt or model change; log production answers and user feedback.',
        '<b>Product design</b>: show sources, let users report errors, and keep a human in the loop for high-stakes actions.'
      ],
      say: 'Ground answers in retrieved, trusted data and tool calls, constrain the output with schemas and citations, verify before showing, evaluate continuously with a test set, and design the UI to show sources and allow feedback.',
      trap: 'Letting the model compute money values itself.'
    }
  ],
  qs: [
    ['How would you reduce hallucinations in an AI-powered application?', 'Ground with RAG and tool calls, require citations and "I don\'t know", constrain output with schemas and low temperature, verify against sources, run evaluation sets on every change, and show sources with human review for high-stakes actions.']
  ],
  res: []
});
