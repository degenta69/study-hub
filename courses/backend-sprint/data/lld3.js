/* Low-level design, part 3: more classic machine-coding problems. */

L('lld-more', {
  track: 'lld',
  title: 'More LLD classics: library, tic-tac-toe, ATM, logger',
  why: 'Machine-coding rounds pick from a short list of classics. Having a ready skeleton for each, and knowing its one tricky part, lets you spend the round on quality instead of panic.',
  topics: [
    {
      t: 'Library management system',
      k: 'A library has many copies of each book. Members borrow copies, return them, and pay a fine if late. The tricky part: a "book" and a "copy" are different things.',
      simple: [
        'Book is the title (ISBN, author). BookCopy is one physical copy with a barcode and a status (AVAILABLE, BORROWED, LOST).',
        'Member has borrowing limits; Loan links a copy, a member, a due date and a return date.',
        'FinePolicy is a Strategy (per-day fine, capped), so rules can change.',
        'Reservation queue per book: when a copy returns, the next member in line is notified (Observer).',
        'Concurrency: two members borrowing the last copy → conditional update on the copy status.'
      ],
      dia: {
        w: 700, h: 260,
        classes: [
          { id: 'svc', name: 'LibraryService', x: 250, y: 15, w: 220, m: ['+ borrow(memberId, copyId)', '+ returnCopy(copyId)'], note: 'Coordinates borrowing and returning, checks member limits, and creates or closes loans.' },
          { id: 'book', name: 'Book', x: 20, y: 120, w: 170, f: ['- isbn, title, author'], note: 'The title. One Book has many copies.' },
          { id: 'copy', name: 'BookCopy', x: 20, y: 200, w: 200, f: ['- barcode', '- status'], note: 'One physical copy. Its status is the contested state.' },
          { id: 'loan', name: 'Loan', x: 260, y: 130, w: 200, f: ['- copy, member', '- dueAt, returnedAt?'], note: 'A borrowing record. Closed on return; used to compute fines.' },
          { id: 'member', name: 'Member', x: 500, y: 130, w: 180, f: ['- id, maxLoans'], note: 'Has limits on how many copies at once.' },
          { id: 'fine', name: 'FinePolicy', kind: 'interface', x: 500, y: 20, w: 180, m: ['+ fineFor(loan)'], note: 'Strategy: per-day fine, capped fine, waived for staff.' }
        ],
        rels: [
          { a: 'book', b: 'copy', type: 'has', label: '1..*' },
          { a: 'svc', b: 'loan', type: 'uses', label: 'creates' },
          { a: 'loan', b: 'copy', type: 'uses' },
          { a: 'loan', b: 'member', type: 'uses' },
          { a: 'svc', b: 'fine', type: 'uses' }
        ]
      },
      code: `class LibraryService {
  constructor(tx, copies, loans, reservations, finePolicy, clock) {
    this.tx = tx;                  // runs a function inside one DB transaction
    this.copies = copies;          // repository
    this.loans = loans;            // repository
    this.reservations = reservations;
    this.finePolicy = finePolicy;
    this.clock = clock;
  }

  // One transaction: a crash or a double click can't leave a copy
  // borrowed with no loan, or a member over the limit.
  borrow(member, copyId) {
    return this.tx.run(async () => {
      await this.loans.lockMember(member.id);    // SELECT ... FOR UPDATE on the member row
      const activeLoans = await this.loans.countActive(member.id);
      if (activeLoans >= member.maxLoans) {
        throw new Error('Borrowing limit reached');
      }
      // only one borrower can win: change status only if still AVAILABLE
      const claimed = await this.copies.markBorrowedIfAvailable(copyId);
      if (!claimed) {
        throw new Error('Copy is not available');
      }
      const dueAt = this.clock.now() + 14 * 24 * 60 * 60 * 1000;
      return this.loans.create({ copyId, memberId: member.id, dueAt });
    });
  }

  returnCopy(copyId) {
    return this.tx.run(async () => {
      const loan = await this.loans.findActiveByCopy(copyId);
      if (!loan) {
        throw new Error('No active loan for this copy');
      }
      const returnedAt = this.clock.now();
      await this.loans.close(loan.id, returnedAt);

      // someone reserved this title? hold the copy for them
      const nextInLine = await this.reservations.popNext(copyId);
      if (nextInLine) {
        await this.copies.markReserved(copyId, nextInLine.memberId);
      } else {
        await this.copies.markAvailable(copyId);
      }
      return this.finePolicy.fineFor(loan, returnedAt);
    });
  }
}`,
      say: 'I separate Book (the title) from BookCopy (the physical item with a status), record Loans with due dates, put fines behind a FinePolicy strategy, and claim a copy with a conditional status update so two members can\'t borrow the same copy. The limit check, the claim and the loan insert share one transaction with the member row locked, so a double click can\'t go over the limit; a returned copy goes to the next reservation first.',
      trap: 'One Book class with a quantity counter: you lose track of which copy is where.'
    },
    {
      t: 'Tic-tac-toe with an O(1) win check',
      k: 'Instead of looking at the whole board after every move, keep a running score for each row, column and diagonal: +1 for X, −1 for O. If any score reaches +3 or −3, someone won.',
      simple: [
        'Classes: Game (board size, players, current turn, status), Board, Player, Move.',
        'Validate moves: inside the board, empty cell, game not finished, correct player\'s turn.',
        'Counter trick: rows[r], cols[c], diagonal, antiDiagonal += (X ? 1 : −1). Win when the absolute value equals n.',
        'Draw when all cells are filled with no winner.',
        'Extension questions: n × n board, more players, undo (Command pattern with a move stack).'
      ],
      code: `class TicTacToe {
  constructor(size) {
    this.size = size;
    this.rows = new Array(size).fill(0);
    this.cols = new Array(size).fill(0);
    this.diagonal = 0;
    this.antiDiagonal = 0;
    this.cells = new Set();
    this.winner = 0;
  }

  // player is 1 (X) or -1 (O); returns the winner (1 or -1) or 0
  move(row, col, player) {
    if (row < 0 || row >= this.size || col < 0 || col >= this.size) {
      throw new Error('Move is outside the board');
    }
    if (this.winner !== 0) {
      throw new Error('Game is already over');
    }
    const key = row + ',' + col;
    if (this.cells.has(key)) {
      throw new Error('Cell already taken');
    }
    this.cells.add(key);
    this.rows[row] += player;
    this.cols[col] += player;
    if (row === col) {
      this.diagonal += player;
    }
    if (row + col === this.size - 1) {
      this.antiDiagonal += player;
    }
    const target = player * this.size;
    const won = this.rows[row] === target || this.cols[col] === target ||
      this.diagonal === target || this.antiDiagonal === target;
    if (won) {
      this.winner = player;
    }
    return this.winner;   // turn order is checked by the Game class
  }
}`,
      say: 'I keep running sums per row, column and both diagonals, adding +1 for X and −1 for O, so checking a win after a move is O(1) instead of scanning the board.',
      trap: 'Scanning the whole board after every move, and missing the anti-diagonal condition row + col = n − 1.'
    },
    {
      t: 'ATM: states plus a chain for cash',
      k: 'An ATM has moods (no card, card inserted, PIN ok, dispensing). To give ₹2,800 it asks the ₹500 tray first, which passes the leftover to the ₹200 tray, then the ₹100 tray. If that does not work out, it tries using fewer big notes.',
      simple: [
        'States: Idle → CardInserted → Authenticated → Dispensing → Idle (State pattern). Invalid actions per state are rejected.',
        'Cash dispensing: Chain of Responsibility: each denomination handler takes some notes and passes the rest on. Taking "as many as possible" is not enough: if a tray runs low it must try fewer notes (see code).',
        'Check before dispensing: can the remaining trays make the exact amount? If not, refuse the whole withdrawal.',
        'Bank calls: debit the account with an idempotency key before dispensing; if dispensing fails, reverse.',
        'Lock the card after 3 wrong PINs.'
      ],
      code: `// trays: [{ note: 500, count: 20 }, { note: 200, count: 30 }, { note: 100, count: 50 }], largest first.
// Try the most notes of each tray first, then fewer, so we never refuse
// an amount the trays can actually make. Only 3 or 4 trays, so this is fast.
function planNotes(amount, trays, index = 0) {
  if (amount === 0) {
    return [];
  }
  if (index === trays.length) {
    return null;                    // ran out of trays: can't make it
  }
  const tray = trays[index];
  const most = Math.min(Math.floor(amount / tray.note), tray.count);
  for (let used = most; used >= 0; used--) {
    const rest = planNotes(amount - used * tray.note, trays, index + 1);
    if (rest !== null) {
      if (used > 0) {
        rest.unshift({ note: tray.note, count: used });
      }
      return rest;
    }
  }
  return null;
}

// planNotes(600, [{ note: 500, count: 5 }, { note: 200, count: 5 }])
// -> [{ note: 200, count: 3 }]   (greedy "biggest first" would refuse this)`,
      say: 'The ATM is a state machine for the session, and cash dispensing is a chain of denomination handlers; I plan the notes first and only debit and dispense if the plan makes the exact amount, with the bank debit carrying an idempotency key and a reversal on dispense failure.',
      trap: 'Debiting the account before checking the machine can actually give that amount. And greedy "biggest note first" planning: with ₹500 and ₹200 trays it refuses ₹600 even though 3 × ₹200 works.'
    },
    {
      t: 'Logger library',
      k: 'A post room: every message gets a priority stamp; messages below today\'s minimum priority are thrown away; the rest are copied to each destination (screen, file, a remote service).',
      simple: [
        'Levels: DEBUG < INFO < WARN < ERROR. The logger drops anything below its configured level.',
        'Appenders (Strategy/Observer): ConsoleAppender, FileAppender, HttpAppender; each can have its own format.',
        'Formatter: JSON for machines, text for humans.',
        'Don\'t block the caller: buffer messages and write in batches; flush on shutdown.',
        'Singleton per process is fine, but allow child loggers with extra context (requestId).'
      ],
      code: `const LEVELS = { DEBUG: 10, INFO: 20, WARN: 30, ERROR: 40 };

class Logger {
  constructor(minLevel, appenders, context = {}) {
    this.minLevel = minLevel;
    this.appenders = appenders;
    this.context = context;
  }

  child(extraContext) {
    return new Logger(this.minLevel, this.appenders, { ...this.context, ...extraContext });
  }

  log(level, message, fields = {}) {
    if (LEVELS[level] < LEVELS[this.minLevel]) {
      return;
    }
    const entry = { time: new Date().toISOString(), level, message, ...this.context, ...fields };
    for (const appender of this.appenders) {
      appender.append(entry);
    }
  }

  info(message, fields) { this.log('INFO', message, fields); }
  error(message, fields) { this.log('ERROR', message, fields); }
}`,
      say: 'The logger filters by level, fans entries out to pluggable appenders, supports child loggers that carry context like a request id, and buffers writes so logging never blocks the request path.',
      trap: 'Synchronous file writes on every log call inside a busy server.'
    },
    {
      t: 'How to run any machine-coding round',
      k: 'Same recipe every time, so nerves don\'t matter.',
      simple: [
        '5 min: clarify requirements and write them as a short list. Confirm what "done" means.',
        '5 min: entities and relationships; name the one or two things that vary (strategies) and the one contested resource (concurrency).',
        '25–35 min: code the core flow end to end first, then add rules. Keep classes small, names clear.',
        '5 min: a few tests or a demo main() with normal and edge cases.',
        'Last minutes: say what you\'d add next (persistence, concurrency control, extensions) and how your design absorbs it.'
      ],
      say: 'I clarify, sketch the entities and extension points, get a working end-to-end flow first, then rules and edge cases, then a quick test run, and finish by explaining how the design handles the next likely requirement.',
      trap: 'Spending 30 minutes on a perfect class diagram and running out of time with no working code.'
    }
  ],
  qs: [
    ['Library system: why separate Book and BookCopy?', 'A title can have many physical copies, each with its own status and borrower; tracking copies individually is what makes borrowing, returns and losses correct.'],
    ['How do you check a tic-tac-toe win in O(1)?', 'Keep running sums for each row, column and both diagonals (+1 for one player, −1 for the other); a sum of ±n after a move is a win.'],
    ['Which patterns fit an ATM?', 'State for the session (idle, card inserted, authenticated, dispensing) and Chain of Responsibility for dispensing denominations.'],
    ['How do you stop logging from slowing requests?', 'Filter by level early, buffer entries and write in batches or asynchronously, and flush on shutdown.'],
    ['What do you do first in a machine-coding round?', 'Clarify requirements and the definition of done, then sketch entities, then get an end-to-end flow working before polishing.']
  ],
  res: [['Refactoring.Guru: Chain of Responsibility', 'https://refactoring.guru/design-patterns/chain-of-responsibility'], ['LeetCode 348: Design Tic-Tac-Toe', 'https://leetcode.com/problems/design-tic-tac-toe/']]
});
