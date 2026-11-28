/* Databases & SQL track */

L('db-sql', {
  track: 'db',
  title: 'SQL from scratch: joins, filtering and grouping',
  why: 'A live SQL task asked for delivered orders with customer details across three tables. You need joins to feel automatic.',
  topics: [
    {
      t: 'Tables, keys and relationships',
      k: 'Three notebooks: one lists customers, one lists orders, one lists deliveries. Each order writes down the customer\'s number so you can find who placed it.',
      simple: [
        'A <b>primary key</b> is a column that uniquely identifies a row, usually <code>id</code>.',
        'A <b>foreign key</b> is a column that points to another table\'s primary key, for example <code>orders.customer_id</code> points to <code>customers.id</code>.',
        'The database enforces it: you cannot create an order for a customer that does not exist, and you cannot delete a customer who still has orders (unless you choose a cascade rule).',
        'Shipping status belongs to the <b>order</b>, not the customer, because one customer can have many orders, each shipped differently. So <code>shippings.order_id</code> references <code>orders.id</code>.'
      ],
      say: 'Primary keys identify rows; foreign keys link tables and let the database protect those links. Shipping status attaches to the order, because one customer has many orders.',
      trap: 'Linking shipping to customer_id, which cannot tell which order was delivered.'
    },
    {
      t: 'INNER JOIN vs LEFT JOIN',
      k: 'Matching socks. INNER JOIN keeps only socks that found a partner. LEFT JOIN keeps every sock from the left pile, partner or not.',
      simple: [
        '<b>INNER JOIN</b> returns only rows that have a match in both tables.',
        '<b>LEFT JOIN</b> returns every row from the left table, and fills the right side with <code>NULL</code> when there is no match.',
        'Use LEFT JOIN when you want "all customers, and their orders if any". Use INNER JOIN when you only care about rows that exist on both sides.',
        'To find customers with <b>no</b> orders: LEFT JOIN and keep rows where <code>orders.id IS NULL</code>.'
      ],
      code: `-- Customers with no orders at all
SELECT c.id, c.first_name
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
WHERE o.id IS NULL;`,
      say: 'INNER JOIN keeps only matching rows; LEFT JOIN keeps all rows from the left table with NULLs where nothing matches.',
      trap: 'Putting a condition on the right table in WHERE after a LEFT JOIN, which silently turns it back into an INNER JOIN. Put it in the ON clause instead.'
    },
    {
      t: 'The three-table query from the real round',
      k: 'First find the deliveries that say "delivered", then look up which order each one belongs to, then look up who placed that order.',
      simple: [
        'Start from the table you are filtering on or the main thing you are listing (orders).',
        'JOIN customers on the customer foreign key; JOIN shippings on the order foreign key.',
        'Filter with WHERE on the shipping status.',
        'Select only the columns you need.'
      ],
      code: `SELECT
  o.order_id,
  o.item,
  o.amount,
  c.first_name,
  c.last_name
FROM orders o
INNER JOIN customers c ON c.customer_id = o.customer_id
INNER JOIN shippings s ON s.order_id = o.order_id
WHERE s.status = 'Delivered';`,
      say: 'I join orders to customers on customer_id and to shippings on order_id, then filter on shipping status. INNER JOIN, because I only want orders that have a delivered shipping row.',
      deeper: [
        'Duplicate rows appear when one side has many matches, for example several shipping rows per order (one per status change). Fix it at the source (join only the latest shipping row) or with <code>DISTINCT</code> or <code>EXISTS</code>, not by blindly adding DISTINCT everywhere.',
        '<code>WHERE EXISTS (SELECT 1 FROM shippings s WHERE s.order_id = o.order_id AND s.status = \'Delivered\')</code> never duplicates rows.'
      ],
      trap: 'Joining shippings on customer_id.'
    },
    {
      t: 'GROUP BY, HAVING and order of execution',
      k: 'Sorting coins into piles by type (GROUP BY), counting each pile (COUNT), then keeping only the piles with more than 10 coins (HAVING).',
      simple: [
        '<code>GROUP BY</code> collapses rows into one row per group so you can use <code>COUNT</code>, <code>SUM</code>, <code>AVG</code>.',
        '<code>WHERE</code> filters rows <b>before</b> grouping; <code>HAVING</code> filters groups <b>after</b> grouping.',
        'The logical order: FROM and JOIN, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT. That is why you cannot use a SELECT alias inside WHERE.'
      ],
      code: `-- Customers who spent more than 10,000 on delivered orders
SELECT c.customer_id, SUM(o.amount) AS total_spent
FROM orders o
JOIN customers c ON c.customer_id = o.customer_id
JOIN shippings s ON s.order_id = o.order_id
WHERE s.status = 'Delivered'
GROUP BY c.customer_id
HAVING SUM(o.amount) > 10000
ORDER BY total_spent DESC;`,
      say: 'WHERE filters rows before grouping, HAVING filters aggregated groups after. Logical order is FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY.',
      trap: 'Using HAVING where WHERE would do, which groups more rows than needed.'
    }
  ],
  qs: [
    ['INNER JOIN vs LEFT JOIN?', 'INNER returns only rows matching in both tables. LEFT returns all rows from the left table and NULLs for missing matches on the right.'],
    ['How do you join three tables?', 'Chain joins: FROM orders JOIN customers ON customers.id = orders.customer_id JOIN shippings ON shippings.order_id = orders.id, then filter with WHERE.'],
    ['Why use foreign keys?', 'They link tables and let the database guarantee that references are valid, so you cannot have an order pointing to a customer that does not exist.'],
    ['Should shipping status be linked to customer id or order id?', 'Order id. Shipping describes one order, and a customer can have many orders.'],
    ['How do you prevent duplicate rows when joining?', 'Understand which join multiplies rows, join only the row you need (like the latest status), or use EXISTS instead of a join for filtering. DISTINCT is a last resort.'],
    ['WHERE vs HAVING?', 'WHERE filters individual rows before grouping; HAVING filters groups after aggregation.']
  ],
  res: [['PostgreSQL tutorial: Joins between tables', 'https://www.postgresql.org/docs/current/tutorial-join.html']]
});

L('db-tx', {
  track: 'db',
  title: 'Transactions, ACID and isolation levels',
  why: '"What is a transaction, when do you use one in Node, explain ACID with an example, what are isolation levels" appeared in several rounds.',
  topics: [
    {
      t: 'What a transaction is',
      k: 'Moving money between two piggy banks. Either you take the coin out of one AND put it in the other, or you do nothing at all. Never half.',
      simple: [
        'A <b>transaction</b> groups several database statements so they either <b>all</b> happen or <b>none</b> do.',
        'You start with <code>BEGIN</code>, run your statements, then <code>COMMIT</code> to save everything, or <code>ROLLBACK</code> to undo everything.',
        'Use one whenever several writes must stay consistent together: debit one account and credit another; create an order and reduce stock; save a payment and its ledger entries.',
        'In Node with the <code>pg</code> library, all statements of a transaction must run on the <b>same client</b> taken from the pool, and you must always release it.'
      ],
      code: `async function transfer(pool, fromId, toId, amount) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('UPDATE accounts SET balance = balance - $1 WHERE id = $2', [amount, fromId]);
    await client.query('UPDATE accounts SET balance = balance + $1 WHERE id = $2', [amount, toId]);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release(); // always give the connection back
  }
}`,
      say: 'A transaction makes several statements all-or-nothing. In Node I take one client from the pool, BEGIN, run the statements, COMMIT, ROLLBACK on error, and release the client in finally.',
      trap: 'Running BEGIN with pool.query and the next statement on a different connection.'
    },
    {
      t: 'ACID with one example',
      k: 'A bank transfer of 500 rupees from Asha to Ravi.',
      simple: [
        '<b>Atomicity</b>: both the debit and the credit happen, or neither. No money vanishes halfway.',
        '<b>Consistency</b>: rules hold before and after, for example "balance can never go below zero" (a CHECK constraint).',
        '<b>Isolation</b>: someone checking balances at the same moment never sees the half-done state where money left Asha but has not reached Ravi.',
        '<b>Durability</b>: once COMMIT returns, the transfer survives a power cut, because it was written to the database log on disk.'
      ],
      say: 'With a transfer: atomic means both updates or neither, consistent means constraints like non-negative balance hold, isolated means others never see the half-done state, durable means it survives a crash after commit.',
      trap: 'Reciting the four words without an example.'
    },
    {
      t: 'Why you never call a third-party API inside a transaction',
      k: 'You cannot un-send a letter by tearing up your copy of it.',
      simple: [
        'A transaction can only undo changes <b>inside that database</b>.',
        'If you call a payment provider inside the transaction and then the transaction rolls back, the money still moved. Now your database and reality disagree.',
        'Also, the external call can take seconds. During that time your transaction holds locks and a connection, blocking other requests and draining the pool.',
        'The fix: commit your database work first (including a "to do" record, called an outbox row), then call the external API after commit.'
      ],
      say: 'A rollback cannot undo an external side effect, and a slow API call inside a transaction holds locks and a pool connection. I commit first, recording the intent in an outbox, then call the API outside the transaction.',
      trap: '"We wrapped the payout in a transaction so it rolls back if it fails."'
    },
    {
      t: 'Isolation levels, gently',
      k: 'How much do you see of what other people are writing at the same time? Read Committed: you see pages they finished. Repeatable Read: you get a photo of the notebook at your first query and keep using it. Serializable: as if everyone took turns.',
      simple: [
        'When two transactions run at the same time, odd things can happen. The main ones:',
        '<b>Dirty read</b>: seeing someone\'s change before they commit. PostgreSQL never allows this.',
        '<b>Non-repeatable read</b>: you read a row twice in one transaction and get different values, because someone committed in between.',
        '<b>Phantom read</b>: you run the same query twice and new rows appear.',
        '<b>Lost update</b>: two transactions read the same balance, both calculate in code, both write; one change disappears.',
        'PostgreSQL levels: <b>Read Committed</b> (the default; each statement sees the latest committed data), <b>Repeatable Read</b> (one snapshot for the whole transaction), <b>Serializable</b> (behaves as if transactions ran one at a time; may abort one, and you retry).'
      ],
      say: 'Isolation controls what concurrent transactions see. Postgres defaults to Read Committed. Higher levels give stronger guarantees but can abort transactions with a serialization error that the app must retry. For money I usually stay on Read Committed and protect the critical update with a row lock or an atomic conditional update.',
      deeper: [
        'Read Uncommitted behaves like Read Committed in PostgreSQL.',
        'At Repeatable Read, if you try to update a row someone else changed after your snapshot, you get error 40001 and must retry the transaction.'
      ],
      trap: 'Saying a higher isolation level makes the second transaction simply wait and continue.'
    }
  ],
  qs: [
    ['What is a database transaction and when should you use one in Node?', 'A group of statements that commit or roll back together. Use it when several writes must stay consistent, like debit plus credit, or order plus stock update. Use one pool client for the whole transaction.'],
    ['Explain ACID with a practical example.', 'Bank transfer: atomic (both updates or neither), consistent (balance never negative), isolated (nobody sees the half-done transfer), durable (survives a crash after commit).'],
    ['How do you ensure multiple DB operations succeed or fail together?', 'BEGIN, run them on the same connection, COMMIT if all succeed, ROLLBACK on any error, release the connection in finally.'],
    ['Why avoid calling third-party APIs inside a transaction?', 'Rollback cannot undo the external call, and the slow call holds locks and a pool connection. Commit first, then call the API, using an outbox to never lose the intent.'],
    ['What is transaction isolation and what are the levels?', 'It controls what concurrent transactions can see. Levels: Read Uncommitted, Read Committed (Postgres default), Repeatable Read and Serializable, each preventing more anomalies at the cost of more retries or waiting.']
  ],
  res: [['PostgreSQL docs: Transaction isolation', 'https://www.postgresql.org/docs/current/transaction-iso.html']]
});

L('db-locks', {
  track: 'db',
  title: 'Race conditions, locking and overselling',
  why: 'Asked as "prevent two requests updating one balance", "inventory is 1, two buyers click", "optimistic vs pessimistic", and "two refunds at once".',
  topics: [
    {
      t: 'What a race condition is',
      k: 'Two kids see one cookie left on the plate. Both say "it\'s still there!" and both grab. One cookie, two kids, a fight.',
      simple: [
        'A race condition happens when two requests read the same data, both decide based on what they read, and both write.',
        'The dangerous pattern in code: <b>read</b>, <b>check</b> in JavaScript, <b>write</b>. Between your read and your write, someone else can do the same.',
        'Example: stock is 1. Request A reads 1, request B reads 1, both see "in stock", both create an order. You sold 2 of 1 item.'
      ],
      say: 'A race happens when two requests read, check in code and write based on stale data. The fix is to make the check and the write one atomic step in the database.',
      trap: 'Thinking "Node is single-threaded, so no race conditions". The race is between requests and between servers, at the database.'
    },
    {
      t: 'Fix 1: atomic conditional update (simplest, best)',
      k: 'Instead of "look, then grab", you say to the plate: "give me a cookie only if there is one". The plate answers yes or no in one go.',
      simple: [
        'Put the check inside the UPDATE itself.',
        'The database does the check and the change as one step, so two requests cannot both pass.',
        'Then look at how many rows were changed. 1 means you got it; 0 means sold out.'
      ],
      code: `-- Inventory: sell one only if stock is left
UPDATE products
SET stock = stock - 1
WHERE id = $1 AND stock >= 1;
-- rowCount 1 = success, rowCount 0 = sold out

-- Balance: debit only if enough money
UPDATE accounts
SET balance = balance - $1
WHERE id = $2 AND balance >= $1;`,
      say: 'For overselling or overdraft I use one conditional UPDATE with the check in the WHERE clause and look at the affected row count. Two concurrent buyers: one gets rowCount 1, the other gets 0.',
      trap: 'SELECT stock, if stock > 0 in JavaScript, then UPDATE.'
    },
    {
      t: 'Fix 2: pessimistic locking with SELECT ... FOR UPDATE',
      k: 'Putting your hand on the cookie jar. Anyone else who wants it has to wait until you let go.',
      simple: [
        'When the logic is too complex for one UPDATE, lock the row first.',
        '<code>SELECT ... FOR UPDATE</code> inside a transaction locks the selected rows until COMMIT or ROLLBACK.',
        'A second transaction that tries to lock or update the same row waits. When the first commits, the second continues and sees the new value.',
        'Always do your check <b>after</b> getting the lock, and keep the transaction short. Never call an external API while holding the lock.'
      ],
      code: `BEGIN;
SELECT captured, refunded FROM payments WHERE id = $1 FOR UPDATE;
-- in code: check (captured - refunded) >= requested
UPDATE payments SET refunded = refunded + $2 WHERE id = $1;
INSERT INTO refunds (payment_id, amount, status) VALUES ($1, $2, 'REQUESTED');
COMMIT;
-- call the payment provider AFTER commit`,
      say: 'Pessimistic locking: SELECT FOR UPDATE inside a short transaction, check after the lock, write, commit. Others wait for the lock. That is how I prevent two concurrent refunds from exceeding the paid amount.',
      trap: 'Using FOR UPDATE outside a transaction, where the lock is released immediately.'
    },
    {
      t: 'Fix 3: optimistic locking with a version number',
      k: 'You write the page number on your note. When you hand it in, if the page number has changed, someone else edited first, so you start again.',
      simple: [
        'Add a <code>version</code> column to the table.',
        'Read the row including its version. When you update, require the version to still be the same, and increase it.',
        'If 0 rows were updated, someone else changed it first. Re-read and try again, or tell the user.',
        'Good when conflicts are rare (editing a profile). Bad for very busy rows (one popular wallet), because you retry a lot.'
      ],
      code: `UPDATE profiles
SET name = $1, version = version + 1
WHERE id = $2 AND version = $3;
-- rowCount 0 means conflict: re-read and retry`,
      say: 'Optimistic locking takes no lock; it detects conflicts at write time with a version check and retries. Pessimistic locking takes a lock up front and makes others wait. Optimistic for rare conflicts, pessimistic or atomic updates for hot rows.',
      trap: 'Calling FOR UPDATE "optimistic".'
    },
    {
      t: 'Constraints and deadlocks',
      k: 'Build the rule into the box so the box itself refuses a second cookie. And if two kids each hold one toy and wait for the other\'s, the teacher must step in.',
      simple: [
        'Database <b>constraints</b> are the strongest protection, because they work no matter which server or script writes: <code>UNIQUE</code> (no duplicate order number), <code>CHECK (stock &gt;= 0)</code>, foreign keys.',
        '<code>INSERT ... ON CONFLICT DO NOTHING</code> turns "check if exists, then insert" into one safe step.',
        'A <b>deadlock</b> happens when transaction A locks row 1 and wants row 2, while B locked row 2 and wants row 1. PostgreSQL notices and kills one of them.',
        'Prevent it by always locking rows in the same order (for example lowest id first) and keeping transactions short.'
      ],
      say: 'Constraints make bad states impossible, not just unlikely. For deadlocks I lock rows in a consistent order, keep transactions short, and retry the one Postgres aborts.',
      trap: 'A "check if exists" query followed by INSERT, with no unique constraint.'
    }
  ],
  qs: [
    ['How would you prevent two concurrent requests from updating the same account balance wrongly?', 'Do it in one atomic statement: UPDATE accounts SET balance = balance - $1 WHERE id = $2 AND balance >= $1, and check the row count. Or lock the row with SELECT FOR UPDATE inside a transaction.'],
    ['Optimistic vs pessimistic locking?', 'Optimistic: no lock, detect conflicts with a version column and retry; best when conflicts are rare. Pessimistic: lock the row first so others wait; best for busy rows.'],
    ['Inventory is one and two users buy at the same moment. How do you prevent overselling?', 'UPDATE products SET stock = stock - 1 WHERE id = $1 AND stock >= 1, and only create the order if one row was updated. Add CHECK (stock >= 0) as a safety net.'],
    ['What does SELECT FOR UPDATE do?', 'Locks the selected rows until the transaction ends. Other transactions trying to lock or update them wait, then see the committed new value.'],
    ['Two refunds for the same payment arrive together and exceed the paid amount. What do you do?', 'Lock the payment row (or use one conditional update), check captured minus already refunded after the lock, record the refund, commit, then call the provider outside the transaction with an idempotency key.'],
    ['What is a deadlock and how do you avoid it?', 'Two transactions each waiting for a lock the other holds. Postgres aborts one. Avoid by locking in a consistent order and keeping transactions short; retry the aborted one.']
  ],
  res: [['PostgreSQL docs: Explicit locking', 'https://www.postgresql.org/docs/current/explicit-locking.html']]
});

L('db-index', {
  track: 'db',
  title: 'Indexes and slow queries',
  why: 'A real round: "1 million telemetry rows; getting the latest reading for one vehicle takes 5 seconds. Find and fix it."',
  topics: [
    {
      t: 'What an index is',
      k: 'The index at the back of a textbook. Instead of reading every page to find "photosynthesis", you look it up and jump to page 142.',
      simple: [
        'Without an index, the database reads every row to find matches. That is called a <b>sequential scan</b> (Seq Scan). Fine for 1,000 rows, painful for 10 million.',
        'An index is a separate sorted structure (usually a B-tree) that points to rows. Finding a value takes a few steps instead of millions.',
        'Indexes make reads faster but writes a little slower, and use disk and memory. So index what you actually query.'
      ],
      say: 'An index is a sorted lookup structure that lets the database jump to matching rows instead of scanning the table. It speeds reads and costs some write speed and space.',
      trap: '"Add an index on every column."'
    },
    {
      t: 'Composite indexes and the leftmost rule',
      k: 'A phone book sorted by surname, then first name. Great for "Sharma, Ravi". Useless for "everyone named Ravi".',
      simple: [
        'An index on <code>(vehicle_id, recorded_at)</code> is sorted by vehicle first, then by time inside each vehicle.',
        'It helps queries that filter on <code>vehicle_id</code>, or on <code>vehicle_id</code> and a time range, and it can return them already sorted by time.',
        'It cannot jump straight to rows when you filter only on <code>recorded_at</code>. That is the <b>leftmost prefix</b> rule. (PostgreSQL 18 and MySQL 8 can sometimes "skip scan" when vehicle_id has only a few distinct values, but do not rely on it: create the index that matches the query.)',
        'Rule of thumb: columns you compare with <code>=</code> first, the range or sort column last.'
      ],
      say: 'Composite indexes work left to right: equality columns first, then the range or ORDER BY column. A query that skips the first column cannot use it.',
      trap: 'Creating two single-column indexes and expecting the same speed.'
    },
    {
      t: 'Fixing the 5-second "latest reading" query',
      k: 'To find the newest page about one car, go straight to that car\'s section in the sorted index and read the last entry.',
      simple: [
        'The slow query: <code>SELECT * FROM telemetry WHERE vehicle_id = 42 ORDER BY recorded_at DESC LIMIT 1</code>.',
        'Step 1: run <code>EXPLAIN ANALYZE</code> on it. You will likely see a Seq Scan reading a million rows and a Sort.',
        'Step 2: add an index on <code>(vehicle_id, recorded_at DESC)</code>. Now the database jumps to vehicle 42 and reads the first entry. Milliseconds.',
        'Step 3, even better for dashboards: keep a small <code>vehicle_latest_state</code> table with one row per vehicle, updated on each new reading. Reading current state becomes one primary-key lookup.',
        'Also check: are statistics stale (run ANALYZE)? Is the query selecting huge columns it does not need?'
      ],
      code: `EXPLAIN ANALYZE
SELECT * FROM telemetry
WHERE vehicle_id = 42
ORDER BY recorded_at DESC
LIMIT 1;

CREATE INDEX CONCURRENTLY idx_telemetry_vehicle_time
  ON telemetry (vehicle_id, recorded_at DESC);`,
      say: 'I would EXPLAIN ANALYZE it, expect a sequential scan plus sort, and add a composite index on vehicle_id and recorded_at descending so it reads one index entry. For a live dashboard I would also keep a latest-state table per vehicle.',
      deeper: [
        '<code>CREATE INDEX CONCURRENTLY</code> builds the index without blocking writes on a live table.',
        'For time-series data at scale, partition the table by time (for example monthly) so old data can be dropped cheaply.'
      ],
      trap: 'Guessing at fixes without looking at the query plan.'
    },
    {
      t: 'N+1 queries and pagination',
      k: 'N+1 is going to the shop 100 times for 100 eggs. Offset pagination is counting from page 1 every time you want page 500.',
      simple: [
        '<b>N+1</b>: load a list (1 query), then run one more query per item (N queries). 500 orders means 501 round trips. Fix with a JOIN or one <code>WHERE id = ANY($1)</code> query.',
        '<b>Offset pagination</b> (<code>OFFSET 100000</code>) still reads and throws away 100,000 rows. It gets slower the deeper you go.',
        '<b>Cursor (keyset) pagination</b> remembers where you stopped: <code>WHERE (created_at, id) &lt; ($1, $2) ORDER BY created_at DESC, id DESC LIMIT 50</code>. Same speed on every page.'
      ],
      say: 'I batch per-item lookups into one query to kill N+1, and use keyset cursors on (created_at, id) for deep pagination.',
      trap: 'A cursor on created_at alone, which skips or repeats rows with the same timestamp.'
    }
  ],
  qs: [
    ['How would you find why a query is slow?', 'Run EXPLAIN ANALYZE, look for sequential scans on big tables, expensive sorts and estimated rows far from actual rows, then fix with the right index, a rewrite, or fresh statistics.'],
    ['One million telemetry rows; the latest reading for one vehicle takes 5 seconds. Fix it.', 'Index (vehicle_id, recorded_at DESC) so the query reads one index entry; verify with EXPLAIN ANALYZE. For dashboards, keep a latest-state table per vehicle.'],
    ['What is the leftmost prefix rule?', 'A composite index on (a, b) helps filters on a, or a and b, but usually not on b alone (newer Postgres and MySQL can sometimes skip scan when a has few values).'],
    ['What is N+1 and how do you fix it?', 'One query for a list plus one per item. Replace with a JOIN or a single batched query.'],
    ['Offset vs cursor pagination?', 'Offset re-reads skipped rows and slows down on deep pages; cursor pagination continues from the last seen key and stays fast.']
  ],
  res: [['Use The Index, Luke', 'https://use-the-index-luke.com/'], ['PostgreSQL docs: Using EXPLAIN', 'https://www.postgresql.org/docs/current/using-explain.html']]
});

L('db-pool', {
  track: 'db',
  title: 'Database connection pools',
  why: 'A full section of one real round: why pools exist, too small, too large, leaks, safe release, sizing across instances, and "slow API but low CPU".',
  topics: [
    {
      t: 'What a pool is and why we need it',
      k: 'A taxi stand with 10 taxis. Instead of building a new car for every passenger, people take a waiting taxi and return it when done.',
      simple: [
        'Opening a database connection is slow: a network handshake, TLS, login. Doing that on every request would add a lot of delay.',
        'A <b>connection pool</b> keeps a set of open connections ready. A request borrows one, runs its queries, and returns it.',
        'In Node with <code>pg</code>, you create one <code>Pool</code> when the app starts, with a <code>max</code> size, and reuse it everywhere.',
        '<code>pool.query()</code> borrows and returns a connection for you automatically. <code>pool.connect()</code> gives you a client you must release yourself (needed for transactions).'
      ],
      code: `import pg from 'pg';

const pool = new pg.Pool({
  max: 10,                       // at most 10 connections from this process
  idleTimeoutMillis: 30000,      // close connections idle for 30s
  connectionTimeoutMillis: 2000, // wait at most 2s for a free connection
  statement_timeout: 5000        // Postgres cancels queries over 5s
});`,
      say: 'A pool keeps a fixed number of open connections that requests borrow and return, so we skip the connection setup cost and cap the load on the database.',
      trap: 'Creating a new Pool inside each request handler.'
    },
    {
      t: 'Too small, too large',
      k: 'Too few taxis: a long queue of passengers. Too many taxis: the roads (the database) jam.',
      simple: [
        '<b>Too small</b>: requests wait in line for a free connection. Response times rise, but the CPU looks idle because everyone is waiting. Under load you get timeouts.',
        '<b>Too large</b>: each PostgreSQL connection is a separate server process using memory. Hundreds of connections make the database slower overall, and you can hit the database\'s <code>max_connections</code> limit and get "too many clients" errors.',
        'More connections does not mean more speed. A database with 8 cores can only truly run about that many queries at once.'
      ],
      say: 'Too small and requests queue for connections with low CPU; too large and the database spends memory and context switching on idle connections and can hit max_connections. I size it from load tests.',
      trap: 'Raising the pool to 200 to "fix" slowness.'
    },
    {
      t: 'Sizing across many instances',
      k: 'If 10 taxi companies each keep 20 taxis on the same small road, there are 200 taxis on it.',
      simple: [
        'Total connections = <b>number of app processes × pool max</b>. Count every process: PM2 workers, pods, background workers, cron jobs, migration scripts.',
        'That total must stay safely below the database\'s <code>max_connections</code>, with room for admin tools.',
        'Example: database allows 200. 8 pods × 4 PM2 workers × 10 = 320. Too many. Lower the pool to 5 (160 total) or add <b>PgBouncer</b>, a proxy that lets many app connections share a few real database connections.',
        'Serverless (Lambda) can open thousands of connections suddenly; that is what RDS Proxy solves.'
      ],
      say: 'I multiply instances by pool size and keep it below max_connections with headroom. If that does not fit, I lower per-process pools or put PgBouncer or RDS Proxy in front.',
      trap: 'Scaling pods from 5 to 50 without changing pool size.'
    },
    {
      t: 'Leaks and safe release',
      k: 'Someone takes a taxi and never brings it back. Do that ten times and there are no taxis left.',
      simple: [
        'A <b>leak</b> happens when you call <code>pool.connect()</code> and never call <code>client.release()</code>, usually because an error skipped the release line.',
        'After a few leaks, the pool is empty, every request waits, and the API hangs.',
        'The fix: always release in a <code>finally</code> block, so it runs on success and on error.',
        'If a client had a broken connection, release it with an error (<code>client.release(err)</code>) so the pool throws it away instead of reusing it.'
      ],
      code: `const client = await pool.connect();
try {
  await client.query('BEGIN');
  // ... queries ...
  await client.query('COMMIT');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  client.release();
}`,
      say: 'Leaks come from a connect without a guaranteed release. I release in finally, prefer pool.query for single statements, and watch the pool\'s waiting count to spot leaks.',
      trap: 'Releasing only in the success path.'
    },
    {
      t: 'Slow API but Node CPU is low: how to debug',
      k: 'The chef is not busy, yet food is slow. He must be waiting for something: ingredients, an oven, a delivery.',
      simple: [
        'Low CPU with high latency means the process is mostly <b>waiting</b>, not computing.',
        'Check the pool: <code>pool.waitingCount</code> above 0 means requests are queuing for connections (pool too small or leaking).',
        'Check the database: slow queries (<code>pg_stat_statements</code>), lock waits (<code>pg_stat_activity</code> with <code>wait_event_type = \'Lock\'</code>), long transactions holding locks.',
        'Check downstream APIs: are they slow or timing out? Do you have timeouts set?',
        'Use tracing to see where time goes inside one request: queue for a connection, query, external call.'
      ],
      say: 'Low CPU plus high latency means waiting. I check pool waiting count and leaks, slow queries and lock waits in Postgres, slow downstream calls and missing timeouts, ideally with a trace per request.',
      trap: 'Adding more Node instances, which adds more connections and makes a database bottleneck worse.'
    }
  ],
  qs: [
    ['What is a DB connection pool and why do we need it?', 'A set of open connections that requests borrow and return. It avoids the cost of opening a connection per request and limits how many connections hit the database.'],
    ['What happens if the pool is too small?', 'Requests queue waiting for a connection: latency rises and timeouts appear even though CPU looks low.'],
    ['What happens if the pool is too large?', 'The database uses memory and CPU on many connections, gets slower overall, and may hit max_connections ("too many clients").'],
    ['How can connections leak in Node?', 'pool.connect() without release, often because an error skipped the release line or a code path returned early.'],
    ['How do you release a connection safely?', 'Call client.release() in a finally block; release with the error if the connection is broken.'],
    ['How do you size pools across multiple Node instances?', 'Instances times pool max must stay below the database max_connections with headroom. Lower the pool or use PgBouncer/RDS Proxy if not.'],
    ['API response time rises but Node CPU is low. How do you debug?', 'It is waiting: check pool waiting count and leaks, slow queries and lock waits in Postgres, slow downstream APIs and missing timeouts; use tracing to see where time goes.']
  ],
  res: [['node-postgres: Pooling', 'https://node-postgres.com/features/pooling']]
});

L('db-choose', {
  track: 'db',
  title: 'Choosing a database: SQL, MongoDB, Redis, time-series, search',
  why: '"Why PostgreSQL for financial data?", "when Elasticsearch instead of Redis?" and telemetry storage questions.',
  topics: [
    {
      t: 'SQL vs NoSQL without hype',
      k: 'A filing cabinet with strict labelled folders (SQL) vs a box of envelopes you can stuff anything into (document store). Each is right for different things.',
      simple: [
        '<b>Relational (PostgreSQL)</b>: tables with fixed columns, joins, transactions across many rows, constraints. The default for money, orders, users.',
        '<b>Document (MongoDB)</b>: each record is a JSON-like document; good when you read and write a whole object together and its shape changes often.',
        '<b>Key-value (Redis, DynamoDB)</b>: look up by key, extremely fast; great for caches, sessions, counters.',
        'Choose by how you read and write the data and how strict the consistency must be, not by "which is faster".'
      ],
      say: 'I choose from access patterns and consistency needs. Money needs transactions and constraints, so relational. Documents fit aggregates read together; key-value fits lookups by key at high speed.',
      trap: '"NoSQL is faster and scales better."'
    },
    {
      t: 'Why PostgreSQL is the source of truth for money',
      k: 'The official signed ledger kept in the bank vault, not the sticky note on the cashier\'s desk.',
      simple: [
        'Financial data needs: multi-row transactions (debit and credit together), constraints (no negative balance, no duplicate payment id), and durable writes.',
        'PostgreSQL gives all of these. Redis is in memory and can lose recent writes; caches can be stale.',
        'So the database is the <b>source of truth</b>. Redis can speed things up around it, but a balance used to approve a payment is always read from the database.'
      ],
      say: 'Money needs ACID transactions, constraints and durability, so Postgres is the source of truth. Redis may cache or rate-limit around it but never decides a balance.',
      trap: 'Checking a wallet balance from a Redis cache before approving a debit.'
    },
    {
      t: 'Time-series and search databases',
      k: 'A diary sorted by time for sensor readings, and a library catalogue for searching words.',
      simple: [
        '<b>Time-series data</b> (telemetry, metrics) is mostly appends with timestamps, read by time range. A plain PostgreSQL table with time partitioning works up to a point; <b>TimescaleDB</b> (a Postgres extension) adds automatic partitioning, compression and pre-computed rollups.',
        '<b>Elasticsearch / OpenSearch</b> are for full-text search (typos, ranking, filters on many fields) and log analytics. Redis is not a search engine.',
        'These usually sit <b>next to</b> your main database, fed from it, not replacing it.'
      ],
      say: 'Telemetry goes into time-partitioned storage such as TimescaleDB with retention and rollups. Full-text search and log analytics go to Elasticsearch or OpenSearch, kept in sync from the main database.',
      trap: 'Using Redis for search or long-term history.'
    }
  ],
  qs: [
    ['Why should PostgreSQL be the source of truth for financial transactions?', 'It provides ACID transactions, constraints and durable storage, so money can never be half-moved or duplicated. Caches like Redis can be stale or lose recent writes.'],
    ['When would you use Elasticsearch/OpenSearch instead of Redis?', 'For full-text search, fuzzy matching, ranking and filtering across many fields, or log analytics. Redis is for fast key lookups and caching.'],
    ['Where would you store vehicle telemetry?', 'A time-partitioned table or TimescaleDB for history, with retention and rollups, plus a small latest-state table for dashboards.']
  ],
  res: [['MongoDB: Data modeling introduction', 'https://www.mongodb.com/docs/manual/data-modeling/']]
});
