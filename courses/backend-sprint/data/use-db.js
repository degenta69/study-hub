/* "In your projects" for the database and backend lessons: db-sql, db-tx, db-locks, db-index,
   db-pool, db-choose, db-internals, be-http, be-redis, be-security, be-api-design, and the
   labs race, index, pool, lsm, isolation. Built from the code dossiers and checked in the code. */

U('db-sql', [
  { // Tables, keys and relationships
    items: [
      { p: 'kanzpay', k: 'used', h: 'Commission ledger points at the seller with a foreign key',
        x: 'Every paid store sale gets one row in <code>seller_commission_ledgers</code>. Its <code>seller_profile_id</code> is a foreign key to <code>seller_profiles.id</code>, so a ledger row can never belong to a seller who does not exist. The payment request itself lives in another service (safegold-service), so <code>origin_payment_request_id</code> cannot be a foreign key; instead it is <code>NOT NULL UNIQUE</code>, which also makes the webhook safe to receive twice.',
        flow: ['seller_profiles (1)', 'seller_commission_ledgers (many)', 'origin_payment_request_id → PR in safegold-service'],
        f: ['kanzPay_Backend/src/db/app/seller-commission-ledgers.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Money rows use ON DELETE CASCADE',
        x: 'The append-only custody book <code>seller_custody_ledger_entries</code> and the <code>payouts</code> table both reference the seller with <code>onDelete: "cascade"</code>. Deleting one seller profile would silently delete its money history. The internal schema review flags this. Better: <code>ON DELETE RESTRICT</code> plus a soft-delete flag on the seller, because financial records must outlive the account.',
        f: ['kanzPay_Backend/src/db/app/seller-custody-ledger.ts', 'kanzPay_Backend/src/db/app/payouts.ts', 'kanzPay_Backend/docs/DATABASE SCHEMA REVIEW.md'] },
      { p: 'tripfolio', k: 'used', h: 'One user, many sessions and linked accounts',
        x: 'The auth tables are a textbook one-to-many design: <code>session.user_id</code> and <code>account.user_id</code> point to <code>user.id</code> with cascade (deleting a user should log them out everywhere). A hand-written migration adds a unique index on <code>(provider_id, account_id)</code> so one Google account can belong to only one TripFolio user, and a CHECK that a verified phone must have a number.',
        f: ['tripfolio/packages/db/src/schema/auth.ts', 'tripfolio/packages/db/migrations/0001_auth_constraints.sql'] },
      { p: 'tripfolio', k: 'could', h: 'Trips, members and expenses as the next tables',
        x: 'Planned in ADR-0010: <code>trips</code> (1) → <code>trip_members</code> (many, with a role) → <code>expenses</code> (many) → <code>expense_splits</code> (many per expense). The split rows point to both the expense and the member. Like the "shipping belongs to the order" rule, the paid-by person belongs to the expense, not to the trip.',
        f: ['tripfolio/docs/adr/0010-personal-vs-group-expenses.md'] }
    ],
    say: 'In KanzPay the commission ledger references the seller with a foreign key, but the payment request lives in another service, so I used a unique column instead of a foreign key, and that unique column doubles as the webhook idempotency key. One thing I would change is the cascade on payout and custody rows: money history should be RESTRICT plus soft delete.'
  },
  { // INNER JOIN vs LEFT JOIN
    items: [
      { p: 'kanzpay', k: 'used', h: 'LEFT JOIN to find buyers with no KYC yet',
        x: 'The KYC reminder cron needs buyers who have <b>not</b> finished KYC, including buyers who never started (no KYC row at all). So it uses <code>users LEFT JOIN buyer_kyc_verifications</code> and keeps rows where the KYC status <code>IS NULL</code> or is not "verified". An INNER JOIN would silently drop every buyer who never opened the KYC screen, which is exactly the group that needs the reminder most.',
        f: ['kanzPay_Backend/src/modules/buyer-kyc/kyc-reminder.cron.ts'],
        code: "db.select({ userId: users.id, kycStatus: buyerKycVerifications.status })\n  .from(users)\n  .leftJoin(buyerKycVerifications, eq(buyerKycVerifications.userId, users.id))\n  .where(and(eq(users.userType, 'BUYER'),\n    or(isNull(buyerKycVerifications.status), ne(buyerKycVerifications.status, 'verified'))))" },
      { p: 'kanzpay', k: 'used', h: 'INNER JOIN when both sides must exist',
        x: 'The payment-success recon job reads ledger rows and needs the seller\'s user id to call safegold as that seller. It uses <code>seller_commission_ledgers INNER JOIN seller_profiles</code>: a ledger without a seller is useless here, so dropping it is correct.',
        f: ['kanzPay_Backend/src/modules/webhook/payment-success-recon.service.ts'] },
      { p: 'tripfolio', k: 'used', h: 'INNER JOIN as a security filter',
        x: 'To decide if a network is "trusted" for OTP, <code>otp-guard.ts</code> joins <code>otp_events</code> to <code>user</code> on <code>user_id</code> and also requires <code>user.phone_number = phone</code>. The INNER JOIN means: if the account was deleted or the number moved to someone else, the old success no longer counts. The join is doing authorisation work, not just fetching columns.',
        f: ['tripfolio/apps/api/src/auth/otp-guard.ts'] }
    ],
    say: 'In KanzPay\'s KYC reminder cron I used a LEFT JOIN from users to KYC rows and filtered on a NULL status, because the buyers who never started KYC have no row at all and an INNER JOIN would drop exactly the people we wanted to remind.'
  },
  { // The three-table query
    items: [
      { p: 'kanzpay', k: 'used', h: 'Auto-gold retry: history + seller + settings',
        x: 'The seller auto-gold cron retries failed gold buys from the last 7 days. It starts from <code>seller_auto_gold_history</code> (the thing being filtered), INNER JOINs <code>seller_profiles</code> (must exist to act as the seller) and LEFT JOINs <code>seller_auto_gold_settings</code> (settings may be missing; then a default frequency is used). WHERE filters <code>status = \'BUY_FAILED\'</code> and the date. Same shape as the interview\'s orders → customers → shippings query.',
        flow: ['seller_auto_gold_history (BUY_FAILED, last 7 days)', 'INNER JOIN seller_profiles', 'LEFT JOIN seller_auto_gold_settings'],
        f: ['kanzPay_Backend/src/modules/seller/seller-auto-gold.cron.ts'] },
      { p: 'safegold', k: 'could', h: 'Admin view: payment request, sessions and webhook events',
        x: 'A support screen for "why did this payment fail?" is a natural three-table query: <code>payment_requests</code> JOIN <code>payment_sessions</code> on the request id, LEFT JOIN <code>webhook_events_raw</code> on the session (some sessions never got a PSP webhook). Filter by the request id, order by event time. Today payment detail already returns <code>providerEvents</code>; the LEFT JOIN is what keeps sessions with zero events visible.',
        f: ['safegold/apps/safegold-service/src/db/safegold/schema.ts'] },
      { p: 'tripfolio', k: 'could', h: '"Who owes in this trip" report',
        x: 'Planned: <code>expenses</code> JOIN <code>expense_splits</code> on expense id JOIN <code>trip_members</code> on member id, WHERE <code>trip_id = $1 AND visibility = \'shared\'</code>. The visibility filter matters: personal expenses (ADR-0010) must never appear in a group report.',
        f: ['tripfolio/docs/adr/0010-personal-vs-group-expenses.md'] }
    ],
    say: 'A real three-table query I wrote is KanzPay\'s auto-gold retry: failed history rows, inner joined to the seller because we must act as them, left joined to settings because those can be missing, filtered on BUY_FAILED in the last seven days.'
  },
  { // GROUP BY, HAVING and order of execution
    items: [
      { p: 'kanzpay', k: 'used', h: 'Custody balance per seller with GROUP BY and HAVING',
        x: 'The custody book is append-only, so a seller\'s balance is a sum, not a stored number. <code>listSellersWithPositiveCustodyBalance</code> groups entries by <code>seller_profile_id</code>, sums <code>amount_aed</code>, and uses HAVING to keep only sellers at or above the minimum. HAVING, not WHERE, because the condition is on the SUM, which only exists after grouping.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody.service.ts'],
        code: "select seller_profile_id, coalesce(sum(amount_aed), 0) as available\nfrom seller_custody_ledger_entries\ngroup by seller_profile_id\nhaving coalesce(sum(amount_aed), 0) >= $1" },
      { p: 'kanzpay', k: 'used', h: 'Loyalty points: WHERE first, then HAVING',
        x: 'The buyer\'s loyalty wallet filters rows with WHERE (this buyer, entry type EARN, inside the period), then GROUP BY seller, then HAVING <code>sum(points) &gt; 0</code>, then ORDER BY the sum. It shows the logical order exactly: filter rows, group, filter groups, sort.',
        f: ['kanzPay_Backend/src/modules/seller-loyalty/seller-loyalty.service.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Billing totals summed in JavaScript floats',
        x: 'The daily commission billing cron loads ledger rows and adds <code>parseFloat(commissionAmount)</code> in a JS <code>reduce</code>. A SQL <code>SUM(commission_amount) ... GROUP BY seller_profile_id</code> would do it in one query, exactly, in <code>numeric</code>, instead of with binary floats and one query per seller.',
        f: ['kanzPay_Backend/src/modules/seller/seller-commission.cron.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Trusted networks: GROUP BY with max() and LIMIT',
        x: 'For OTP trust, the guard groups successful verifications by <code>ip_bucket</code>, orders groups by <code>max(created_at) desc</code> and keeps the 3 most recent networks. Grouping first and limiting after is what bounds how many networks can ever be trusted.',
        f: ['tripfolio/apps/api/src/auth/otp-guard.ts'] }
    ],
    say: 'KanzPay\'s custody balance is derived, not stored: I group the append-only entries by seller and use HAVING on the sum, because WHERE runs before the groups exist. I would also move the billing cron\'s JavaScript float sum into a SQL SUM over numeric.'
  }
]);

U('db-tx', [
  { // What a transaction is
    items: [
      { p: 'kanzpay', k: 'used', h: 'Overdue-commission recovery runs in one transaction',
        x: 'When a delinquent seller gets a new card payment, KanzPay skims the overdue commission from it. <code>recoverOverdueCommissionFromCard</code> wraps the custody debit, the invoice balance updates and the audit row in one <code>db.transaction(async (tx) =&gt; ...)</code>. If any step throws, Drizzle rolls back everything and releases the pool client for us.',
        f: ['kanzPay_Backend/src/modules/seller/seller-commission-recovery.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'One helper works inside or outside a transaction',
        x: '<code>DbClient</code> is typed as "the global db or a transaction handle". <code>postCustodyEntry(input, client = globalDb)</code> takes it as a parameter, so the same function can post a custody entry on its own or join the caller\'s transaction. This is how you keep reusable functions without losing atomicity.',
        f: ['kanzPay_Backend/src/db/client.ts', 'kanzPay_Backend/src/modules/seller/seller-custody.service.ts'] },
      { p: 'tripfolio', k: 'used', h: 'reserveSend: check and record in one transaction',
        x: 'The OTP send guard opens one transaction, takes advisory locks, reads the last 24 hours of <code>otp_events</code>, decides, and inserts the <code>send</code> row before COMMIT. The comment "Sequential: a transaction holds one connection" is the Node rule from this lesson: every statement of a transaction must use the same client.',
        f: ['tripfolio/apps/api/src/auth/otp-guard.ts'] }
    ],
    say: 'In KanzPay the commission recovery writes the custody debit, invoice balances and audit row inside one Drizzle transaction, and I typed helpers with a DbClient parameter so a function like postCustodyEntry can join the caller\'s transaction instead of committing on its own.'
  },
  { // ACID with one example
    items: [
      { p: 'kanzpay', k: 'fix', h: 'Payment-success side effects are not atomic',
        x: 'On a <code>payment.success</code> webhook, <code>accrueSellerCommission</code> inserts the ledger row, then a separate statement adds to <code>lifetime_gross_sales_aed</code>, then the custody entries are posted later. These are separate commits. A crash in between leaves a DEDUCTED ledger with no custody money, and the redelivered webhook takes the "duplicate" path and never posts it. That breaks <b>A</b>tomicity. Fix: ledger + counter + custody entries in one transaction (no HTTP inside).',
        flow: ['safegold-service webhook', 'insert ledger (commit)', 'update lifetime sales (commit)', 'custody entries (commit)'],
        f: ['kanzPay_Backend/src/modules/seller/commission-accrual.service.ts', 'kanzPay_Backend/src/modules/webhook/oxy-webhook.service.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Consistency: no CHECK for non-negative money',
        x: 'The schema review notes there are no CHECK constraints such as <code>remaining_amount_aed &gt;= 0</code> or <code>amount &gt; 0</code> on payouts. Consistency then depends on every code path being right. A CHECK makes the database itself refuse a bad state.',
        f: ['kanzPay_Backend/docs/DATABASE SCHEMA REVIEW.md'] },
      { p: 'safegold', k: 'used', h: 'Refund intent and status change commit together',
        x: '<code>enqueuePrepaidBuyRefund</code> updates the gold transaction status and inserts the <code>REFUND_REQUESTED</code> outbox row in one <code>db.transaction</code>. Either the order is marked "refund pending" and the refund job exists, or neither. Durability then means that once committed, the refund will happen even if the process dies.',
        f: ['safegold/apps/safegold-service/src/services/gold-buy.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Expense + splits + ledger rows as one unit',
        x: 'Planned (ADR-0010, money-ledger rule): adding a shared expense writes the expense, its split rows and the ledger entries in one transaction, so Σ splits = total is never seen half-written by another member\'s balance screen.',
        f: ['tripfolio/docs/adr/0010-personal-vs-group-expenses.md', 'tripfolio/.claude/rules/money-ledger.md'] }
    ],
    say: 'SafeGold\'s refund path is the good example: the status change and the refund outbox row commit together. The weak spot I found was KanzPay\'s webhook accrual, where the ledger insert and custody entries are separate commits, so a crash in between can leave a seller unpaid; I would put them in one transaction.'
  },
  { // Never call a third-party API inside a transaction
    items: [
      { p: 'kanzpay', k: 'used', h: 'Phase 1 DB, Phase 2 HTTP',
        x: 'The recovery code says it in comments: "Phase 1 — Atomic DB writes (no HTTP)" and "Phase 2 — Payment-service reissue only (safe to fail/retry; balances already committed)". The invoice payment request is reissued on safegold-service only after COMMIT, so row locks are never held across a network call. A jest test proves it does not double-skim when the reissue fails.',
        flow: ['BEGIN + lock seller row', 'write balances', 'COMMIT', 'HTTP reissue to safegold-service'],
        f: ['kanzPay_Backend/src/modules/seller/seller-commission-recovery.service.ts', 'kanzPay_Backend/src/modules/seller/__tests__/seller-commission-recovery.test.ts'] },
      { p: 'safegold', k: 'fix', h: 'The self-deadlock: a second connection inside the lock',
        x: 'Card capture wrote <code>payment_sessions.payment_method_id</code> through the global pool while the transaction holding <code>FOR UPDATE</code> on that same row was still open. The second connection waited for the first, which was waiting for it, until the 2-minute statement timeout. It was moved after commit. Lesson: inside a transaction, use only <code>tx</code>, and do side work after commit.',
        f: ['safegold/apps/safegold-service/src/services/payment-session-lifecycle.service.ts'] },
      { p: 'tripfolio', k: 'used', h: 'SMS is sent after the OTP transaction commits',
        x: '<code>reserveSend</code> commits the <code>send</code> row first; only then does Better Auth call <code>sendOTP</code>, which fires the MSG91 request without awaiting it. The advisory locks are never held while MSG91 is slow. Trade-off: if MSG91 fails, the quota is already used and nothing retries; an outbox job (pg-boss, ADR-0003) would fix that.',
        f: ['tripfolio/apps/api/src/auth/otp-guard.ts', 'tripfolio/apps/api/src/auth/auth.ts'] }
    ],
    say: 'In KanzPay\'s commission recovery I split the work into a locked database phase and a separate HTTP phase after commit, so we never hold a row lock while safegold-service is slow, and a failed reissue is just retried. In SafeGold we learned the hard way: a write through a second pool connection inside a FOR UPDATE transaction deadlocked on our own lock.'
  },
  { // Isolation levels, gently
    items: [
      { p: 'kanzpay', k: 'fix', h: 'Lost update on invoice payments',
        x: 'Everything runs at Postgres\'s default READ COMMITTED. <code>applySellerCommissionPayment</code> reads the invoice state, computes <code>paid + amount</code> in JavaScript, then writes the result. A concurrent card-recovery skim that updated the same row in between is overwritten: a classic lost update, which READ COMMITTED allows. Fix: <code>SELECT ... FOR UPDATE</code> in a transaction, or <code>SET paid = paid + $1</code> in SQL, plus a "payment applied" row per payment request so a redelivered webhook cannot add it twice.',
        f: ['kanzPay_Backend/src/modules/seller/seller-commission-invoice.service.ts'],
        code: "// today: read, add in JS, write\nconst state = await findInvoiceStateByActiveOrRootPrId(prId);\nconst paidTotal = Number(state.paidBySellerAmountAed) + paidAmountAed;\nawait db.update(sellerCommissionInvoiceState)\n  .set({ paidBySellerAmountAed: paidTotal.toFixed(2) })\n  .where(eq(sellerCommissionInvoiceState.id, state.id));" },
      { p: 'tripfolio', k: 'used', h: 'READ COMMITTED plus an advisory lock, not SERIALIZABLE',
        x: 'The OTP guard could have used SERIALIZABLE and retried on serialization errors. Instead it stays on READ COMMITTED and serialises only the requests that conflict (same phone, same IP) with <code>pg_advisory_xact_lock</code>. Unrelated phones never wait for each other and there is no retry loop.',
        f: ['tripfolio/apps/api/src/auth/otp-guard.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Trip balance snapshot at REPEATABLE READ',
        x: 'A planned PDF trip report (BRD M12) reads expenses, splits and settlements in several queries. Running it in a REPEATABLE READ (read-only) transaction gives one consistent snapshot, so a settlement added mid-report cannot make totals disagree.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md'] }
    ],
    say: 'Our services run on READ COMMITTED. I found a lost update in KanzPay\'s invoice payment code, read then add in JavaScript then write, and the fix is a row lock or an in-SQL increment with a dedupe row. In TripFolio I deliberately chose an advisory lock on the conflicting key over SERIALIZABLE, so there are no retries.'
  }
]);

U('db-locks', [
  { // What a race condition is
    items: [
      { p: 'auth', k: 'fix', h: 'OTP attempt counter: GET, add 1, SET',
        x: 'In Oxy Auth, <code>incrementAttempts</code> reads the OTP record from Redis, adds 1 to <code>attempts</code> in JavaScript and writes it back. Ten parallel wrong guesses can all read "2 attempts" and all write "3", so the max-attempts limit is passed. Fix: a separate counter key with <code>INCR</code> (atomic in Redis) or a small Lua script.',
        flow: ['guess A: GET attempts=2', 'guess B: GET attempts=2', 'A: SET 3', 'B: SET 3 (one attempt lost)'],
        f: ['oxy-auth/src/adapters/redis/otp-store.redis.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'SSO handoff token read, then deleted',
        x: 'The seller-to-buyer app handoff token is one-time: <code>redis.get(key)</code> then <code>redis.del(key)</code>. Two exchanges at the same moment can both read it before either deletes it. <code>GETDEL</code> does both in one command.',
        f: ['kanzPay_Backend/src/modules/seller/seller-buyer-handoff.service.ts'] },
      { p: 'food', k: 'fix', h: 'Payment success: check status in code, then act',
        x: '<code>handleFoodPaymentSuccess</code> runs the success steps only if <code>masterOrder.paymentStatus !== SUCCESS</code>. Two duplicate webhooks arriving together both see "not SUCCESS" and both continue, so seller notifications or liens can double. Better gate: <code>UPDATE master_orders SET payment_status = \'SUCCESS\' WHERE id = $1 AND payment_status &lt;&gt; \'SUCCESS\' RETURNING id</code>, and only the caller that gets a row continues.',
        f: ['Food_app_APIs/src/modules/payments/services/PaymentCompletion.service.ts'] }
    ],
    say: 'A race I found is Oxy Auth\'s OTP attempt counter: it reads, increments in JavaScript and writes back, so parallel guesses can exceed the limit. The fix is to let the store do the increment atomically, INCR in Redis or a conditional UPDATE in Postgres.'
  },
  { // Fix 1: atomic conditional update
    items: [
      { p: 'food', k: 'used', h: 'First driver to accept wins',
        x: 'When an order is offered to several drivers, <code>assignDriver</code> runs one UPDATE with the check inside: set the driver only <code>WHERE driver_status = \'UNASSIGNED\' OR driver_status IS NULL</code>, <code>RETURNING id</code>. One driver gets a row back; the others get nothing and are told <code>order:already_taken</code> over Socket.IO.',
        f: ['Food_app_APIs/src/modules/orders/orders.repository.ts'],
        code: "UPDATE orders\nSET driver_id = $driver, driver_status = 'ACCEPTED'\nWHERE id = $order\n  AND (driver_status = 'UNASSIGNED' OR driver_status IS NULL)\nRETURNING id" },
      { p: 'kanzpay', k: 'used', h: 'Claiming a ledger before a Lean payout',
        x: '<code>settleCommissionLedgerPayout</code> first runs <code>UPDATE seller_commission_ledgers SET settlement_status = \'CLAIMED\' WHERE id = $1 AND status = \'DEDUCTED\' AND (settlement_status IS NULL OR ... ) RETURNING id</code>. No row back means 409 "already settled". This is the atomic claim that stops two payout runs.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'The claim still lets a second run in',
        x: 'The WHERE also accepts <code>settlement_status = \'CLAIMED\' AND settlement_payout_id IS NULL</code> with no age limit (meant for crash recovery). Between one run\'s claim and its payout insert, a second run (admin button + cron) can claim the same ledger, mint a different idempotency key and call Lean twice. Fix: only reclaim when <code>settlement_claimed_at &lt; now() - interval \'15 minutes\'</code>, or claim and insert the payout in one transaction.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Settlement "confirm" as a conditional update',
        x: 'Planned (ADR-0005): the payee confirms a UPI payment. <code>UPDATE settlements SET status = \'confirmed\' WHERE id = $1 AND status = \'claimed\' AND payee_id = $me RETURNING id</code> makes a double tap or two devices harmless.',
        f: ['tripfolio/docs/adr/0005-non-custodial-upi.md'] }
    ],
    say: 'In the Food app, driver accept is one conditional UPDATE with RETURNING, so exactly one driver wins. KanzPay\'s payout claim uses the same idea, and I found its reclaim condition had no age bound, so two runs could both claim; adding a staleness check closes it.'
  },
  { // Fix 2: SELECT ... FOR UPDATE
    items: [
      { p: 'kanzpay', k: 'used', h: 'Loyalty points reserve under a row lock',
        x: 'Redeeming loyalty points reads the buyer\'s balance row with <code>.for("update")</code> inside a transaction, checks there are enough points, then moves them to reserved. Two checkouts spending the same points queue on that row, and the second sees the new balance.',
        f: ['kanzPay_Backend/src/modules/seller-loyalty/seller-loyalty-redeem.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'A per-seller mutex with FOR UPDATE',
        x: 'The recovery transaction starts with <code>SELECT id FROM seller_profiles WHERE id = $1 FOR UPDATE</code>. Nothing on that row changes; the lock is used as a mutex so two recoveries for the same seller run one after another, then the invoice rows are locked too.',
        f: ['kanzPay_Backend/src/modules/seller/seller-commission-recovery.service.ts'] },
      { p: 'safegold', k: 'used', h: 'Completing a payment session once',
        x: '<code>completeSession</code> locks the <code>payment_sessions</code> row with FOR UPDATE and returns <code>completedNow</code>. The PSP webhook and the buyer app\'s status poll can arrive together; only the one that flipped the state runs side effects such as buying the gold.',
        f: ['safegold/apps/safegold-service/src/services/payment-session-lifecycle.service.ts'] },
      { p: 'food', k: 'used', h: 'Last offer slot: lock the offer row',
        x: '<code>recordRedemption</code> locks the offer with <code>.for("update")</code> and then counts total, daily and hourly redemptions. Two checkouts racing for the last slot get exactly one success.',
        f: ['Food_app_APIs/src/modules/offers/offers.usage.repository.ts'] }
    ],
    say: 'In KanzPay I lock the buyer\'s loyalty balance row with FOR UPDATE before reserving points, and use a FOR UPDATE on the seller row as a per-seller mutex in commission recovery. In SafeGold, completing a payment session under a row lock with a completedNow flag means the webhook and the poll can never both buy gold.'
  },
  { // Fix 3: optimistic locking with a version number
    items: [
      { p: 'kanzpay', k: 'used', h: 'Push delivery claim uses attempt_count as a version',
        x: 'Before sending a push, <code>claimPushDeliveryAttempt</code> runs <code>UPDATE notifications SET attempt_count = attempt_count + 1, next_attempt_at = parkUntil WHERE id = $1 AND attempt_count = $expected AND next_attempt_at &lt;= now()</code>. <code>attempt_count</code> works like a version number: if someone else already claimed, 0 rows change and this caller backs off. No lock is held while FCM is called.',
        f: ['kanzPay_Backend/src/services/push/notification-outbox.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Cron lease id as a fencing token',
        x: 'The cron dispatcher only clears a lease <code>WHERE lease_id = $myLease</code>. If an old, slow run finishes after a newer run took over, its update matches 0 rows and it cannot overwrite the newer status. Same idea as a version check.',
        f: ['kanzPay_Backend/src/modules/cron/cron-schedule.service.ts'] },
      { p: 'food', k: 'fix', h: 'Menu drafts: two tabs overwrite each other',
        x: 'Menu drafts live in Redis and <code>mutate()</code> reads the JSON, changes it and writes it back with no version. A seller editing in two tabs loses one tab\'s changes. Fix: a <code>version</code> field checked on write (or Redis <code>WATCH</code>/Lua), returning 409 so the UI can reload.',
        f: ['Food_app_APIs/src/modules/menu/services/menu-draft-cache.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Itinerary edits with a version column',
        x: 'Planned trip itinerary editing by several organisers (ADR-0010 roles) is a perfect optimistic case: conflicts are rare, so add <code>version int</code>, send it as an ETag, update <code>WHERE id = $1 AND version = $2</code>, reply 412 on 0 rows.',
        f: ['tripfolio/docs/adr/0010-personal-vs-group-expenses.md'] }
    ],
    say: 'KanzPay\'s push outbox uses attempt_count as a version: the claim only succeeds if the count is what I read, so two workers never double-send and no lock is held during the FCM call. For the Food app\'s Redis menu drafts I would add the same version check, because two tabs currently overwrite each other.'
  },
  { // Constraints and deadlocks
    items: [
      { p: 'kanzpay', k: 'used', h: 'Unique keys make webhook retries safe',
        x: 'Duplicates are stopped by the database, not by "check first" code: <code>origin_payment_request_id UNIQUE</code> with <code>ON CONFLICT DO NOTHING</code> for the ledger, a unique <code>idempotency_key</code> on custody entries (<code>custody:gross:&lt;pr&gt;</code>, <code>custody:mdr:&lt;pr&gt;</code>) and on payouts, and unique <code>(payment_request_id, entry_type)</code> on the loyalty ledger.',
        f: ['kanzPay_Backend/src/modules/seller/commission-accrual.service.ts', 'kanzPay_Backend/src/db/app/seller-custody-ledger.ts', 'kanzPay_Backend/src/db/app/payouts.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Fixed lock order: phone, then IP',
        x: 'Every OTP send takes the phone lock first and the IP lock second. Because all requests use the same order, two requests can never hold one lock each and wait for the other, so no deadlock cycle is possible. Locks are transaction-scoped, so they are released at COMMIT even through Neon\'s PgBouncer.',
        f: ['tripfolio/apps/api/src/auth/otp-guard.ts'],
        code: "-- inside one transaction, always in this order\nselect pg_advisory_xact_lock(hashtextextended('otp:phone:' || $phone, 0));\nselect pg_advisory_xact_lock(hashtextextended('otp:ip:' || $ip, 0));\n-- read otp_events, decide, insert 'send', COMMIT releases both" },
      { p: 'food', k: 'fix', h: 'Settlement junction is not unique',
        x: '<code>settlement_ledger_orders</code> is meant to stop an order being settled twice, but <code>order_id</code> only has an index (<code>idx_slo_order_id</code>), not a unique constraint, and the settlement cron runs on every replica with only an in-process flag. A unique constraint on <code>order_id</code> would make a double settlement impossible rather than unlikely.',
        f: ['Food_app_APIs/src/database/schema.ts', 'Food_app_APIs/src/modules/payments/services/settlement.service.ts'] }
    ],
    say: 'Across KanzPay, idempotency is enforced by unique constraints with ON CONFLICT DO NOTHING, so a redelivered webhook is harmless no matter which server handles it. In TripFolio I always take the phone lock before the IP lock, so the two OTP locks can never deadlock.'
  }
]);

U('db-index', [
  { // What an index is
    items: [
      { p: 'kanzpay', k: 'used', h: 'Migration 0055: two finance indexes after seq scans',
        x: 'The KanzPay admin finance screens read one seller\'s ledgers by date and platform-wide sums by date. The ledger table\'s only index was <code>(settlement_status, status)</code>, so both were sequential scans. Migration 0055 added <code>(seller_profile_id, created_at DESC)</code> and <code>(created_at)</code>. Its header is a mini-lesson: Postgres does not index the referencing column of a foreign key, each index costs one extra write per sale, and plain <code>CREATE INDEX</code> blocks writes while it builds (use <code>CONCURRENTLY</code> on a big table).',
        f: ['kanzPay_Backend/drizzle/0055_seller_commission_ledgers_finance_indexes.sql'] },
      { p: 'safegold', k: 'fix', h: 'Outbox lookups filter inside JSONB with no index',
        x: '<code>hasPaymentSuccessForSession</code> searches <code>outbox_events</code> by <code>payload-&gt;&gt;...</code>. No index covers that expression, so every call scans the whole outbox, which only grows. Fix: an expression index on the JSON path, or better, a real <code>payment_session_id</code> column with a normal B-tree index.',
        f: ['safegold/apps/safegold-service/src/repositories/outbox-events.repository.ts'] },
      { p: 'safegold', k: 'could', h: 'The missing index the code admits to',
        x: 'The PSP probe job says in a comment that <code>payment_sessions</code> has no <code>(gateway, created_at)</code> index, so it only looks up the newest MBME order every 30 minutes instead of every tick. Adding that composite index would let the health probe run each minute cheaply.',
        f: ['safegold/apps/safegold-service/src/jobs/psp-probe.job.ts'] }
    ],
    say: 'In KanzPay the finance screens were doing sequential scans on the commission ledger because Postgres does not index foreign-key columns automatically; I added a composite index on seller and created_at descending and noted the write cost and the CONCURRENTLY option for large tables.'
  },
  { // Composite indexes and the leftmost rule
    items: [
      { p: 'tripfolio', k: 'used', h: 'otp_events indexes match the WHERE clauses exactly',
        x: 'The OTP guard asks "sends for this phone in the last 24 h" and "sends from this IP in the last 24 h". The indexes are <code>(phone_e164, kind, created_at)</code> and <code>(ip_bucket, kind, created_at)</code>: equality columns first, the time range last. A query on <code>created_at</code> alone could not use them (leftmost rule), and none is needed.',
        f: ['tripfolio/packages/db/src/schema/otp-events.ts', 'tripfolio/apps/api/src/auth/otp-guard.ts'],
        code: "index('otp_events_phone_kind_created_idx').on(t.phoneE164, t.kind, t.createdAt)\n-- serves: WHERE phone_e164 = $1 AND kind = 'send' AND created_at > $2" },
      { p: 'kanzpay', k: 'used', h: 'Seller first, then time',
        x: 'The 0055 index is <code>(seller_profile_id, created_at DESC)</code> because the query is "this seller, in this date range, newest first". The separate <code>(created_at)</code> index exists because the platform-wide sums do not filter by seller, and the composite one cannot help a query that skips its first column.',
        f: ['kanzPay_Backend/drizzle/0055_seller_commission_ledgers_finance_indexes.sql'] },
      { p: 'safegold', k: 'used', h: 'Gold price lookup index with DESC time',
        x: '<code>gold_rate_snapshots_lookup_idx</code> is <code>(provider, metal, currency, effective_from DESC)</code>: three equality columns, then the time column in the order the query sorts.',
        f: ['safegold/apps/safegold-service/drizzle/0016_gold_rate_snapshots.sql'] }
    ],
    say: 'In TripFolio I designed the otp_events indexes from the queries: phone or IP bucket, then kind, then created_at, equality columns first and the range last. In KanzPay I kept a separate created_at index for platform-wide reports, because the seller-first composite index cannot serve a query without the seller.'
  },
  { // Fixing the 5-second "latest reading" query
    items: [
      { p: 'safegold', k: 'used', h: '"Latest gold price" is the latest-reading query',
        x: 'A rates snapshot cron stores gold prices every minute (only when they change). After a deploy, Home reads the newest snapshot from Postgres instead of waiting 4–7 s for SafeGold UAE. That is <code>WHERE provider = ? AND metal = ? AND currency = ? ORDER BY effective_from DESC LIMIT 1</code>, and the lookup index lets Postgres read one index entry instead of scanning and sorting all snapshots.',
        flow: ['Buyer app Home', 'safegold-service getGoldRates', 'memory cache miss after deploy', 'newest gold_rate_snapshots row (index)'],
        f: ['safegold/apps/safegold-service/src/modules/market-data/trend.service.ts', 'safegold/apps/safegold-service/drizzle/0016_gold_rate_snapshots.sql'] },
      { p: 'safegold', k: 'fix', h: 'Unscoped list query that ended in nginx 504',
        x: 'The CHANGELOG records a real incident: a guest payment-request list with only <code>status=PAID</code> and no <code>payerUserId</code> could full-scan the table until nginx gave up at 60 s. Fix: non-admin callers are always scoped by <code>payerUserId</code>, plus a 30 s <code>statement_timeout</code> to kill runaway SQL.',
        f: ['safegold/apps/safegold-service/CHANGELOG.md'] },
      { p: 'kanzpay', k: 'used', h: 'Seller home went from 4–6 s TTFB to cached',
        x: 'The seller app home took 4–6 s and fired the same URL about 10 times in parallel. The fixes in <code>docs/seller-api-latency.md</code> follow this lesson: measure, push the <code>storeId</code> filter down to safegold-service instead of filtering after fetching, add <code>payer_user_id</code> as a real column (migration 0060) instead of paging 20×100 rows to find buyer names, and cache with single-flight.',
        f: ['kanzPay_Backend/docs/seller-api-latency.md', 'kanzPay_Backend/drizzle/0060_seller_commission_ledgers_payer_user.sql'] }
    ],
    say: 'SafeGold\'s cold-start gold price is exactly the latest-reading problem: newest snapshot per provider, metal and currency, served by an index ending in effective_from descending. We also had an incident where an unscoped PAID list full-scanned until nginx 504, fixed by always scoping by payer and adding a statement timeout.'
  },
  { // N+1 queries and pagination
    items: [
      { p: 'kanzpay', k: 'fix', h: 'Payout cron runs one SUM query per ledger',
        x: '<code>listUnsettledCustodyLedgers</code> loads candidate ledgers, then calls <code>getCustodyPayableForOriginPr</code> in a loop: one SUM query per ledger (N+1). One grouped query, <code>SELECT origin_pr, SUM(amount_aed) ... WHERE origin_pr = ANY($1) GROUP BY origin_pr</code>, returns all payables in one round trip.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Batch fetch by ids and skip COUNT(*)',
        x: 'List endpoints take <code>ids=</code> (max 50) so the Flutter seller app can fetch many payment requests in one call, <code>limit</code> is capped at 100 by Zod, and <code>includeTotal=false</code> skips the expensive <code>COUNT(*)</code>. Pagination is still offset-based (<code>page</code> + <code>limit</code>).',
        f: ['kanzPay_Backend/src/modules/payments/payments.validation.ts', 'kanzPay_Backend/docs/seller-api-latency.md'] },
      { p: 'tripfolio', k: 'could', h: 'Keyset cursors for expense lists and the feed',
        x: 'The API rule already says cursor pagination, max 100, no offset on growing tables. For a trip\'s expense list that means <code>WHERE trip_id = $1 AND (created_at, id) &lt; ($2, $3) ORDER BY created_at DESC, id DESC LIMIT 50</code> with an index on <code>(trip_id, created_at DESC, id DESC)</code>.',
        f: ['tripfolio/.claude/rules/api.md'] }
    ],
    say: 'I found an N+1 in KanzPay\'s payout cron, one SUM per ledger, which should be one grouped query with ANY. On the API side we added ids batch fetch and an option to skip COUNT, and for TripFolio I planned keyset cursors on created_at and id from day one.'
  }
]);

U('db-pool', [
  { // What a pool is and why we need it
    items: [
      { p: 'kanzpay', k: 'used', h: 'Two pg Pools, created once at boot',
        x: '<code>src/db/client.ts</code> creates one <code>Pool</code> for the app database (<code>DATABASE_URL</code>) and one for the identity database (<code>USERS_DATABASE_URL</code>), each with <code>max: 20</code>, <code>connectionTimeoutMillis: 10_000</code> ("fail fast instead of hanging HTTP handlers") and <code>idleTimeoutMillis: 30_000</code>. Drizzle wraps them and every module imports the same <code>db</code>.',
        flow: ['Express handler', 'Drizzle db', 'pg Pool (max 20)', 'Supabase pooler :6543', 'Postgres'],
        f: ['kanzPay_Backend/src/db/client.ts'] },
      { p: 'safegold', k: 'used', h: 'postgres.js pool with prepare: false',
        x: 'safegold-service uses postgres.js with <code>max</code> from <code>DATABASE_POOL_MAX</code>, <code>idle_timeout</code> 20 s and <code>prepare: false</code>, because prepared statements do not work through Supabase\'s transaction pooler (a different server connection may run each statement).',
        f: ['safegold/apps/safegold-service/src/db/index.ts'] },
      { p: 'tripfolio', k: 'used', h: 'createDb: one pool per process, max 1 for migrations',
        x: '<code>createDb(url, { max })</code> builds one <code>pg.Pool</code> (default 10). The migration runner asks for <code>max: 1</code> because migrations are sequential, and tests use 5. The API pool is ended in graceful shutdown.',
        f: ['tripfolio/packages/db/src/index.ts', 'tripfolio/packages/db/src/migrate.ts', 'tripfolio/apps/api/src/server.ts'] }
    ],
    say: 'In KanzPay we create the pg pools once at boot with a max of 20 and a 10-second connection timeout so a request fails fast instead of hanging when the pool is exhausted; in SafeGold we turned prepared statements off because the Supabase transaction pooler cannot keep them.'
  },
  { // Too small, too large
    items: [
      { p: 'food', k: 'used', h: 'Pool cut to 10 because the pooler allowed 16',
        x: 'A real incident in the Food API: Supabase\'s session pooler allowed 16 clients and refused the 17th with <code>EMAXCONNSESSION max clients reached</code>. With a pool of 20, one rider opening the app fired half a dozen calls at once, several came back 500, and a failed profile call signed the rider out. The fix was <code>DB_POOL_MAX</code> default 10, with room left for scripts and other sessions. Too large broke things, not made them faster.',
        f: ['Food_app_APIs/src/database/db.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'No visibility into pool waiting',
        x: 'KanzPay never logs <code>pool.totalCount</code>, <code>idleCount</code> or <code>waitingCount</code>, and sets no <code>application_name</code>. When requests slow down, you cannot tell "pool too small" from "slow query". A small gauge every 10 s (or on each request over 1 s) would answer it.',
        f: ['kanzPay_Backend/src/db/client.ts'] }
    ],
    say: 'In the Food app a pool of 20 against a 16-client Supabase session pooler caused random 500s that signed riders out; we dropped it to 10. Bigger pools are not faster, and in KanzPay I would add pool waiting-count metrics so we can tell pool starvation from slow queries.'
  },
  { // Sizing across many instances
    items: [
      { p: 'safegold', k: 'used', h: 'PM2 math: 2 API × 8 + 1 worker × 5',
        x: '<code>ecosystem.config.cjs</code> runs the API as a PM2 cluster (default 2 instances, <code>API_DATABASE_POOL_MAX</code> 8 each) and one worker (<code>WORKER_DATABASE_POOL_MAX</code> 5). That is 21 connections per host, and the worker has its own pool so outbox and cron work cannot starve HTTP requests.',
        f: ['safegold/ecosystem.config.cjs'] },
      { p: 'kanzpay', k: 'fix', h: '40 connections per process before scaling out',
        x: 'Each KanzPay process opens up to 20 + 20 = 40 connections. With today\'s single EC2 instance that is fine, but 3 instances would be 120 against the Supabase pooler. Before scaling out, lower the per-process max or size it from the pooler limit divided by the instance count.',
        f: ['kanzPay_Backend/src/db/client.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Neon pooled URL for the app, direct URL for migrations',
        x: '<code>DATABASE_URL</code> is Neon\'s pooled (PgBouncer) endpoint for the API; <code>DATABASE_URL_DIRECT</code> is used by <code>migrate.ts</code> and drizzle-kit, because DDL should not go through transaction pooling. KanzPay does the same with Supabase: runtime on 6543, migrations rewritten to 5432 in <code>drizzle.config.ts</code>.',
        f: ['tripfolio/packages/db/src/migrate.ts', 'tripfolio/packages/db/drizzle.config.ts', 'kanzPay_Backend/drizzle.config.ts'] }
    ],
    say: 'In SafeGold the total is two API processes times eight plus a worker with five, 21 per host, and the worker has its own pool so background jobs cannot starve HTTP. In KanzPay each process can open 40, so before adding instances I would divide the pooler limit by the instance count.'
  },
  { // Leaks and safe release
    items: [
      { p: 'kanzpay', k: 'used', h: 'Drizzle transactions release the client for you',
        x: 'KanzPay never calls <code>pool.connect()</code> by hand. <code>db.transaction(async (tx) =&gt; ...)</code> takes a client, runs BEGIN/COMMIT or ROLLBACK, and releases it in its own finally. That removes the classic "forgot release on error" leak.',
        f: ['kanzPay_Backend/src/modules/seller/seller-commission-recovery.service.ts'] },
      { p: 'food', k: 'used', h: 'Pool error listener stopped the API from dying',
        x: 'The Supabase pooler reaps idle connections. <code>pg</code> then emits <code>error</code> on the Pool, and with no listener Node treats it as an uncaught exception and exits: the API shut down every time a connection sat idle long enough. <code>makeResilient</code> attaches a listener that treats <code>ECONNRESET</code>, class 08 and <code>57P01</code>–<code>57P03</code> as transient, so the pool just drops that client.',
        f: ['Food_app_APIs/src/database/pool-resilience.ts'] },
      { p: 'food', k: 'fix', h: 'Session advisory lock on a pooled connection',
        x: '<code>withAdvisoryLock</code> in the offers cron calls <code>pg_try_advisory_lock</code> and later <code>pg_advisory_unlock</code> through the pool. The two calls can land on different connections, so the unlock may do nothing and the lock stays held by an idle connection. Fix: <code>pg_try_advisory_xact_lock</code> inside one transaction, or take one client and release it in finally.',
        f: ['Food_app_APIs/src/modules/offers/services/offers.cron.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Pools are not closed on shutdown',
        x: 'KanzPay\'s SIGTERM handler closes the HTTP server but never calls <code>pool.end()</code>; TripFolio\'s does. Ending the pool lets Postgres close sessions cleanly instead of waiting for them to time out.',
        f: ['kanzPay_Backend/src/server.ts', 'tripfolio/apps/api/src/server.ts'] }
    ],
    say: 'In the Food API the Supabase pooler reaping idle connections crashed the process because the pg Pool had no error listener; I added one that treats those errors as transient. The subtler bug was a session-level advisory lock taken and released through the pool, which can land on two different connections; transaction-scoped locks avoid it.'
  },
  { // Slow API but Node CPU is low
    items: [
      { p: 'safegold', k: 'used', h: 'The 502/504 incident: everyone was waiting',
        x: 'KanzPay saw nginx HTML 504s from safegold-service while CPU was not the problem. The causes were waits: the outbox worker and crons shared the API\'s event loop and DB pool, and an unscoped query held connections. Fixes: split <code>PROCESS_ROLE=api</code> and <code>worker</code> with separate pools, a 30 s <code>DATABASE_STATEMENT_TIMEOUT_MS</code>, per-event outbox timeouts, an event-loop lag probe and request-debug logs. The runbook <code>ops-pinpoint-504.md</code> teaches reading aborts at ~20 s (the caller\'s timeout) vs ~60 s (nginx).',
        flow: ['KanzPay API', 'nginx (60 s)', 'safegold-service API', 'pool shared with outbox', 'slow SQL'],
        f: ['safegold/apps/safegold-service/docs/ops-pinpoint-504.md', 'safegold/CHANGELOG.md', 'safegold/ecosystem.config.cjs'] },
      { p: 'kanzpay', k: 'fix', h: 'No timeout on calls to safegold-service',
        x: '<code>callPaymentService</code> never passes an AbortSignal, so if safegold-service hangs, the KanzPay request (and a payout cron) waits with near-zero CPU. Add <code>AbortSignal.timeout()</code> per call type and a <code>statement_timeout</code> on KanzPay\'s pools too.',
        f: ['kanzPay_Backend/src/services/payment/payment-requests.client.ts', 'kanzPay_Backend/src/services/payment/payment-service-http.ts'] }
    ],
    say: 'SafeGold had a production 504 incident where CPU was fine but requests were waiting on a pool shared with the outbox worker and on an unscoped query; we split API and worker processes with separate pools, added a statement timeout, and wrote a runbook for reading abort timings.'
  }
]);

U('db-choose', [
  { // SQL vs NoSQL without hype
    items: [
      { p: 'kanzpay', k: 'used', h: 'Postgres for business data, Redis for short-lived keys',
        x: 'KanzPay keeps sellers, ledgers, payouts and loyalty in PostgreSQL (Supabase) because they need joins, transactions and unique constraints. Redis (a container next to the API) holds things that are looked up by one key and expire: multi-step signup sessions, one-time SSO handoff tokens and cache entries. Each store matches its access pattern.',
        f: ['kanzPay_Backend/src/db/client.ts', 'kanzPay_Backend/src/services/redis/client.ts', 'kanzPay_Backend/docker-compose.prod.yml'] },
      { p: 'food', k: 'used', h: 'Menu drafts are documents in Redis, published to Postgres',
        x: 'A restaurant\'s menu draft is one JSON document that is always read and written whole, so it lives in Redis at <code>menu:draft:{id}</code> with a 14-day sliding TTL. When the seller publishes, it is written once into relational tables. That is a document-style workload next to a relational source of truth. Trade-off the code states: Redis down means 503, there is no second copy.',
        f: ['Food_app_APIs/src/modules/menu/services/menu-draft-cache.service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Editorial content in a document CMS',
        x: '<code>kanzpay_cms</code> is a Sanity studio: marketing and help content is flexible, nested and edited by non-engineers, so a document store fits. TripFolio made the same split in ADR-0007: Sanity for editorial only, all core data in Postgres.',
        f: ['kanzpay_cms/sanity.config.ts', 'tripfolio/docs/adr/0007-headless-cms.md'] }
    ],
    say: 'I pick stores by access pattern: KanzPay\'s ledgers and sellers are relational because they need transactions and constraints, while Redis holds things read by one key with a TTL, like signup sessions. In the Food app menu drafts are whole JSON documents in Redis that are published once into Postgres.'
  },
  { // Why PostgreSQL is the source of truth for money
    items: [
      { p: 'kanzpay', k: 'used', h: 'Custody balance is always summed from Postgres',
        x: 'The seller\'s custody balance used to approve a Lean payout comes from <code>SUM(amount_aed)</code> over the append-only <code>seller_custody_ledger_entries</code> in Postgres, protected by a unique idempotency key per entry. Seller home lists are cached in Redis for 15 s, but the payout check never reads the cache.',
        f: ['kanzPay_Backend/src/modules/seller/seller-custody.service.ts', 'kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
      { p: 'safegold', k: 'used', h: 'Cached gold prices are display-only',
        x: 'Gold rates are cached in memory for up to 30 s and can be served stale. When a stale value is served, <code>scrubRatesForStaleFallback</code> blanks <code>rate_id</code> and validity so it can never be used to transact. Buying always calls SafeGold UAE\'s live <code>buy-gold-verify</code>, which locks the price.',
        f: ['safegold/apps/safegold-service/src/modules/market-data/trend.service.ts', 'safegold/apps/safegold-service/src/services/gold-buy.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Ledger in Postgres as bigint paise',
        x: 'Planned (ADR-0003, ADR-0011, money-ledger rule): every money row is <code>amount_minor bigint</code> + <code>currency</code>, the ledger is append-only and balances are derived. No Redis in the money path at all. The domain maths that will feed it (<code>Money</code>, <code>allocate</code>, <code>settleUp</code>) is already built and property-tested.',
        f: ['tripfolio/docs/adr/0011-multi-currency.md', 'tripfolio/packages/domain/src/money/money.ts'] }
    ],
    say: 'In KanzPay the payout approval reads the balance as a SUM over the append-only custody ledger in Postgres, never from the Redis cache. In SafeGold cached gold prices are display-only: a stale price has its rate id removed so it cannot be used to buy.'
  },
  { // Time-series and search databases
    items: [
      { p: 'safegold', k: 'could', h: 'Gold price history is time-series data',
        x: '<code>gold_rate_snapshots</code> gets a row every minute the price changes and feeds trend charts by period. A plain table with a time index is fine today. At years of history, monthly partitions with a retention rule, or TimescaleDB with continuous aggregates for daily candles, would keep charts fast.',
        f: ['safegold/apps/safegold-service/drizzle/0016_gold_rate_snapshots.sql'] },
      { p: 'kanzpay', k: 'could', h: 'Partition the audit and ledger logs by month',
        x: 'The schema review notes no partitioning or retention for <code>audit_logs</code>, the loyalty ledger and the custody ledger. They are append-only and read by time range, so monthly partitions (and dropping old partitions where the law allows) are the Postgres-native time-series answer.',
        f: ['kanzPay_Backend/src/db/app/audit-logs.ts', 'kanzPay_Backend/docs/DATABASE SCHEMA REVIEW.md'] },
      { p: 'tripfolio', k: 'could', h: 'Expense and place search with Postgres first',
        x: 'BRD asks for expense search and discovery search. At bootstrap scale Postgres full-text search (<code>tsvector</code> + GIN) or <code>pg_trgm</code> is enough; OpenSearch only when ranking, typos across many fields or volume demand it, fed from Postgres.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md'] }
    ],
    say: 'SafeGold\'s gold price snapshots are a small time-series; today an index on effective_from is enough, and at scale I would partition by month or use TimescaleDB aggregates. For TripFolio search I would start with Postgres full-text and only add OpenSearch when measurements show the need.'
  }
]);

U('db-internals', [
  { // The write-ahead log
    items: [
      { p: 'kanzpay', k: 'used', h: 'Redis with AOF is the same idea',
        x: 'KanzPay\'s Redis runs with <code>redis-server --appendonly yes</code> on a volume. The append-only file logs every write command, so after a restart Redis replays it and signup sessions and handoff tokens survive. Postgres does the same with its WAL for every committed ledger row.',
        f: ['kanzPay_Backend/docker-compose.prod.yml'] },
      { p: 'tripfolio', k: 'could', h: 'Neon is built around the WAL',
        x: 'Neon separates compute from storage: the Postgres compute streams WAL to Neon\'s storage layer, which is why branches (planned one per PR in ADR-0004) and point-in-time restore are cheap. A good interview line: on Neon, "durable" means the WAL reached the storage layer, not a local disk.',
        f: ['tripfolio/docs/adr/0004-hosting.md'] },
      { p: 'safegold', k: 'could', h: 'Outbox as an application-level log',
        x: 'The <code>outbox_events</code> table plays the same role as a WAL at the business level: the intent ("refund this", "tell KanzPay payment.success") is written durably first, and a worker replays it later. Postgres logical replication or CDC (reading the real WAL) could feed consumers without polling.',
        f: ['safegold/apps/safegold-service/src/repositories/outbox-events.repository.ts'] }
    ],
    say: 'I think of SafeGold\'s outbox as a business-level write-ahead log: we durably record the intent first and a worker applies it later. At the storage level, Postgres\'s WAL makes our commits durable, and KanzPay\'s Redis uses the same idea with append-only mode.'
  },
  { // B-trees
    items: [
      { p: 'kanzpay', k: 'fix', h: 'Random UUIDv4 keys on append-only tables',
        x: 'Ledger, custody and notification tables use random UUIDv4 primary keys. In a B-tree, each new random key lands on a random leaf page, causing page splits and poor cache use. The schema review suggests UUIDv7 (time-ordered), so new rows go to the right edge of the index like an auto-increment.',
        f: ['kanzPay_Backend/docs/DATABASE SCHEMA REVIEW.md', 'kanzPay_Backend/src/db/app/seller-custody-ledger.ts'] },
      { p: 'tripfolio', k: 'fix', h: 'Rule says uuid v7, tables use gen_random_uuid()',
        x: 'TripFolio\'s database rule asks for uuid v7 PKs, but the built tables use <code>gen_random_uuid()</code> (v4). Fine for auth tables, but the planned expense and ledger tables should start with v7 to keep their B-tree inserts sequential.',
        f: ['tripfolio/.claude/rules/database.md', 'tripfolio/packages/db/src/schema/otp-events.ts'] },
      { p: 'kanzpay', k: 'used', h: 'B-tree range scan for date-range finance reads',
        x: 'The <code>(seller_profile_id, created_at DESC)</code> B-tree lets Postgres walk down to one seller and then read a contiguous range of leaf pages for the date window, already sorted. That is the "great for range queries" property of B-trees.',
        f: ['kanzPay_Backend/drizzle/0055_seller_commission_ledgers_finance_indexes.sql'] }
    ],
    say: 'Our indexes are B-trees, which is why the seller and date index serves range reads already sorted. The cost side I would fix is random UUIDv4 keys on append-only ledgers in KanzPay and TripFolio; UUIDv7 keeps inserts at the right edge of the tree.'
  },
  { // LSM trees
    items: [
      { p: 'safegold', k: 'could', h: 'Webhook and health events if volume explodes',
        x: 'No project uses an LSM store today; all are Postgres B-trees, which is right at current volume. The tables with LSM-like workloads are <code>webhook_events_raw</code> and <code>psp_health_events</code>: append-heavy, read by key and recent time. If they reached millions of rows a day, a wide-column LSM store (Cassandra/ScyllaDB) keyed by provider and time would absorb writes cheaply.',
        f: ['safegold/apps/safegold-service/drizzle/0042_psp_health.sql'] },
      { p: 'food', k: 'could', h: 'Driver GPS history',
        x: 'Driver <code>location:update</code> events are only relayed over Socket.IO, not stored. If the Food app kept full GPS trails for disputes, that is a classic write-heavy, append-only time series where an LSM-based store beats updating B-tree pages.',
        f: ['Food_app_APIs/src/shared/services/socket.ts'] }
    ],
    say: 'We do not use an LSM store, and at our volume Postgres is the right call. The place I would consider one is high-volume append-only data like webhook or GPS events, where memtables and sequential SSTable writes absorb writes much better than B-tree page updates.'
  },
  { // Amplification
    items: [
      { p: 'kanzpay', k: 'used', h: 'Every index is a write cost',
        x: 'Migration 0055 states the write amplification honestly: "one extra index write per sale on the accrual path". Each insert into the commission ledger now writes the table row plus an entry in every index on it (six, counting the primary key and the unique <code>origin_payment_request_id</code>). That was accepted because the finance reads needed it.',
        f: ['kanzPay_Backend/drizzle/0055_seller_commission_ledgers_finance_indexes.sql'] },
      { p: 'kanzpay', k: 'could', h: 'In-place status updates create dead row versions',
        x: '<code>seller_commission_ledgers</code> is updated in place many times (PENDING → BILLED → PAID, settlement CLAIMED → PAID). In Postgres every UPDATE writes a new row version and leaves a dead one for VACUUM: space amplification. The append-only custody book avoids that by only inserting.',
        f: ['kanzPay_Backend/src/db/app/seller-commission-ledgers.ts', 'kanzPay_Backend/src/db/app/seller-custody-ledger.ts'] },
      { p: 'tripfolio', k: 'fix', h: 'otp_events grows forever',
        x: '<code>otp_events</code>, <code>rate_limit</code> and expired <code>verification</code> rows are never cleaned. Old rows still cost disk and index pages (space amplification) and slow index scans. Fix: a daily job (keep <code>verify_ok</code> 90 days for trust, the rest 24 h) or monthly partitions you can drop.',
        f: ['tripfolio/packages/db/src/schema/otp-events.ts'] }
    ],
    say: 'In KanzPay I accepted one extra index write per sale to make finance reads fast, and wrote that cost into the migration. In TripFolio the open amplification issue is the OTP event log with no retention, which I would fix with a daily cleanup or droppable monthly partitions.'
  },
  { // NoSQL families
    items: [
      { p: 'auth', k: 'used', h: 'Key-value: sessions in Redis',
        x: 'Oxy Auth stores each session at <code>auth:session:{id}</code> with a sliding TTL and keeps a set <code>auth:user-sessions:{uid}</code> to list or revoke all of a user\'s sessions. Lookup is always by key, which is exactly the key-value family.',
        f: ['oxy-auth/src/adapters/redis/session-store.redis.ts'] },
      { p: 'food', k: 'fix', h: 'A leftover document-DB dependency',
        x: 'The Food API still lists <code>mongoose</code> in its dependencies although data lives in Postgres. Unused drivers add install size and confusion; remove it or document what still uses it.',
        f: ['Food_app_APIs/package.json'] },
      { p: 'tripfolio', k: 'could', h: 'Graph-shaped questions stay in Postgres',
        x: 'Planned social features (followers, "friends who visited this place", BRD M22) are graph-like. At bootstrap scale recursive CTEs in Postgres are enough; a graph database is only worth it for deep multi-hop queries at scale.',
        f: ['tripfolio/docs/brd/BRD_TripFolio.md'] }
    ],
    say: 'Oxy Auth is a clean key-value use: sessions are Redis keys with a sliding TTL plus a per-user set for revoke-all. For TripFolio\'s planned social graph I would stay on Postgres with recursive queries until the access pattern really needs a graph database.'
  }
]);

U('be-http', [
  { // The full journey of one request
    items: [
      { p: 'kanzpay', k: 'used', h: 'A buyer paying a store bill, hop by hop',
        x: 'The buyer app (axios, 20 s default timeout) resolves the API domain with DNS, opens TCP + TLS to the load balancer, which ends TLS and forwards plain HTTP/1.1 to Express on port 4000 (<code>trust proxy</code> = 1 so rate limits see the real IP). Express runs CORS, helmet, JSON parsing (keeping the raw body for HMAC), auth, Zod validation, then <code>payments.service.ts</code> calls safegold-service, which picks a card gateway and returns the hosted payment page.',
        flow: ['Buyer app', 'DNS + TLS at load balancer', 'KanzPay API :4000', 'safegold-service', 'N-Genius / MBME'],
        f: ['kanzPay_Buyer/lib/api/http-client.ts', 'kanzPay_Backend/src/app.ts', 'kanzPay_Backend/src/services/payment/payment-requests.client.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'One hop has no timeout',
        x: 'Each hop needs a timeout: the buyer app has 20 s, KanzPay → Oxy Auth has 5 s (AbortController), but KanzPay → safegold-service has none, and safegold → SafeGold UAE defaults to 60 s, the same as nginx. Set deadlines that shrink as you go inward (e.g. 15 s, 10 s, 8 s) so the inner call gives up before the outer one.',
        f: ['kanzPay_Backend/src/services/oxy-auth-client.ts', 'kanzPay_Backend/src/services/payment/payment-service-http.ts', 'safegold/packages/safegold-sdk/src/http/SafeGoldHttpClient.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Render edge to Fastify with an exact proxy hop count',
        x: 'TLS ends at Render\'s edge; Fastify listens on plain HTTP. <code>trustProxy</code> trusts exactly <code>TRUST_PROXY_HOPS</code> hops, so <code>request.ip</code> is the real client from <code>X-Forwarded-For</code>. The auth route then deletes any client-sent <code>x-tripfolio-client-ip</code> and sets it itself, and a test proves a client cannot spoof it.',
        flow: ['Expo app (planned)', 'Render edge (TLS)', 'Fastify /api/auth/*', 'Better Auth', 'Neon Postgres'],
        f: ['tripfolio/apps/api/src/app.ts', 'tripfolio/apps/api/src/http/auth-routes.ts'] }
    ],
    say: 'I can walk a KanzPay payment from the buyer app through DNS, TLS at the load balancer, Express middleware, safegold-service and the card gateway. The gap I would fix is timeouts: KanzPay to safegold-service has none, so I would set shrinking deadlines per hop.'
  },
  { // Methods, idempotency and status codes
    items: [
      { p: 'kanzpay', k: 'used', h: 'Payment session POST requires an idempotency key',
        x: 'Creating a payment session is a POST, so it is not idempotent by itself. KanzPay requires an <code>x-idempotency-key</code> UUID, rejects a missing one, and forwards it to safegold-service; the comment says "client must send a stable UUID; never mint on the BFF". The buyer app reuses one key across retries of the same pay attempt.',
        f: ['kanzPay_Backend/src/modules/payments/payments.controller.ts', 'kanzPay_Backend/src/modules/payments/payments.validation.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Status codes that mean something',
        x: '202 for an accepted webhook, 409 for "already settled" or idempotency conflicts, 410 for the retired PSP webhook route, 499 for a client that disconnected, 502 when safegold-service fails, 503 when a dependency is not configured or times out.',
        f: ['kanzPay_Backend/src/modules/webhook/webhook.controller.ts', 'kanzPay_Backend/src/common/middlewares/error.middleware.ts'] },
      { p: 'tripfolio', k: 'used', h: '429 with Retry-After, 401 vs 403',
        x: 'OTP cooldowns return 429 with a <code>Retry-After</code> header and <code>retryAfterSec</code>. <code>requireSession</code> returns 401 (not logged in); <code>requireVerifiedPhone</code> returns 403 <code>phone_verification_required</code> (logged in, not allowed yet).',
        f: ['tripfolio/apps/api/src/auth/auth.ts', 'tripfolio/apps/api/src/http/session.ts'] },
      { p: 'safegold', k: 'used', h: '202 first for the SafeGold callback',
        x: 'SafeGold UAE\'s callback gets 202 immediately and is processed after. The weakness: it acks before saving the raw event, so a crash in between loses it. Save first, then 202.',
        f: ['safegold/apps/safegold-service/src/webhooks/safegold.webhook.route.ts'] }
    ],
    say: 'In KanzPay the payment-session POST requires a client-generated UUID idempotency key that the backend never invents, so a retry after a timeout replays instead of opening a second checkout. We use 202 for webhooks, 409 for already-settled, 502 and 503 for upstream problems.'
  },
  { // TCP vs UDP and HTTP versions
    items: [
      { p: 'safegold', k: 'fix', h: 'Keep-alive turned off to SafeGold UAE',
        x: 'The SafeGold SDK\'s mTLS agent has <code>keepAlive: false</code> with the comment "Disabled due to ECONNRESET from server dropping idle connections". So every gold call pays a new TCP handshake and a full mutual-TLS handshake. Better: keep-alive on with a short idle timeout below the server\'s, and retry once on ECONNRESET for safe (idempotent) calls.',
        f: ['safegold/packages/safegold-sdk/src/utils/mtlsAgent.ts'] },
      { p: 'kanzpay', k: 'used', h: 'fetch reuses connections by default',
        x: 'KanzPay\'s outbound calls use Node\'s built-in <code>fetch</code> (undici), which keeps connections alive and pools them by default, so repeated calls to safegold-service skip the TCP + TLS setup. Everything is HTTP/1.1; HTTP/2 would only exist at the load balancer.',
        f: ['kanzPay_Backend/src/services/payment/payment-service-http.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Server keep-alive shorter than the load balancer\'s',
        x: 'Express runs with Node\'s default <code>keepAliveTimeout</code> of 5 s, while a load balancer usually keeps idle connections for 60 s. The LB can reuse a socket Node just closed and return an intermittent 502. Set <code>server.keepAliveTimeout</code> above the LB idle timeout.',
        f: ['kanzPay_Backend/src/server.ts'] },
      { p: 'food', k: 'used', h: 'WebSocket over TCP with a polling fallback',
        x: 'The Food app\'s kitchen updates use Socket.IO: a WebSocket on one long-lived TCP connection, falling back to HTTP long-polling, with ping every 25 s to detect dead connections.',
        f: ['Food_app_APIs/src/shared/services/socket.ts'] }
    ],
    say: 'One networking trade-off in SafeGold: keep-alive to the SafeGold UAE API is off because their server dropped idle sockets, so every call pays a new mutual-TLS handshake. I would turn keep-alive back on with an idle timeout shorter than theirs and a single retry on ECONNRESET for idempotent calls.'
  }
]);

U('be-redis', [
  { // What Redis is
    items: [
      { p: 'kanzpay', k: 'used', h: 'Redis 7 next to the API, with AOF',
        x: 'Each environment runs <code>redis:7-alpine</code> in the same docker compose as the API, with append-only persistence. KanzPay uses it for multi-step signup sessions (written with <code>MULTI</code>), one-time SSO handoff tokens with a TTL, the partner app allowlist cache and API response caches.',
        f: ['kanzPay_Backend/docker-compose.prod.yml', 'kanzPay_Backend/src/services/redis/client.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Redis port open on the host without a password',
        x: 'The compose file publishes <code>6379:6379</code> on the host with no <code>requirepass</code>; safety depends only on the EC2 security group. The API reaches Redis over the compose network, so drop the host port mapping and add a password or ACL.',
        f: ['kanzPay_Backend/docker-compose.prod.yml'] },
      { p: 'auth', k: 'used', h: 'Sessions and OTPs with TTLs',
        x: 'Oxy Auth keeps OTPs and sessions in Redis via ioredis, created with <code>MULTI</code> (set with expiry + add to the user\'s set + expire). Every request checks the session key, so logout is instant.',
        f: ['oxy-auth/src/adapters/redis/session-store.redis.ts'] }
    ],
    say: 'In KanzPay Redis holds short-lived things like signup sessions, one-time handoff tokens and caches, never money. One thing I flagged is that the compose file exposes Redis on the host with no password, which I would close.'
  },
  { // Cache-aside
    items: [
      { p: 'kanzpay', k: 'used', h: 'Two-level cache with single-flight',
        x: '<code>loadWithCoalescedTtlCache</code> checks an in-process Map (L1, max 300 entries), then Redis (L2), then calls the loader and stores the result with a TTL. Concurrent requests for the same key share one in-flight Promise. This took the seller home\'s ~10 parallel identical calls to safegold-service down to one, with TTLs like 15 s for payment-request lists and 30 s for POS lists.',
        flow: ['Seller app', 'L1 memory Map', 'L2 Redis GET', 'loader → safegold-service', 'SET EX + return'],
        f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts', 'kanzPay_Backend/docs/seller-api-latency.md'] },
      { p: 'safegold', k: 'used', h: 'Gold balance cached for 5 minutes',
        x: 'The SafeGold UAE vendor balance per user is cached in Redis with <code>EX 300</code>. If Redis is down it falls back to the database, so the cache is an accelerator, not a dependency.',
        f: ['safegold/apps/safegold-service/src/services/redis/gold-balance-cache.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Cache daily FX rates',
        x: 'Planned (ADR-0011): daily FX rates from Frankfurter are fetched once and stored in an <code>fx_rates</code> table, a database-level cache-aside. Each expense still stores its own FX snapshot, so the cache can never change an old expense.',
        f: ['tripfolio/docs/adr/0011-multi-currency.md'] }
    ],
    say: 'For KanzPay\'s slow seller home I built a two-level cache-aside, memory then Redis then the loader, with single-flight so ten identical parallel requests cause one call to safegold-service. It cut the 4 to 6 second responses to cached reads with short TTLs.'
  },
  { // Invalidation
    items: [
      { p: 'kanzpay', k: 'used', h: 'Write to the DB, then delete the key',
        x: 'When a seller edits a store, the service writes Postgres and then calls <code>cacheDel(key)</code>, which removes the local entry and the Redis key. Subscription plans are cleared when commission config changes. TTLs are short so a missed delete heals itself.',
        f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Other processes keep their L1 copy',
        x: '<code>cacheDel</code> only clears this process\'s memory. With two API instances, the other keeps serving its L1 copy until the TTL ends. Same for the 10 s device-session "OK" map, so a revoked device can work for up to 10 s on another instance. Fix: publish invalidations over Redis pub/sub, or drop L1 for data that must be fresh.',
        f: ['kanzPay_Backend/src/services/cache/coalesced-ttl-cache.ts', 'kanzPay_Backend/src/modules/auth/device-session/device-session.service.ts'] },
      { p: 'tripfolio', k: 'used', h: 'No session cookie cache on purpose',
        x: 'Better Auth can cache the session inside the cookie. TripFolio sets <code>cookieCache: { enabled: false }</code> because a cached cookie would show stale data (a phone just verified) and keep a revoked session alive until the cache expires. One indexed lookup per request is the price.',
        f: ['tripfolio/apps/api/src/auth/auth.ts'] }
    ],
    say: 'In KanzPay we write Postgres then delete the cache key, with short TTLs as a safety net. The gap is that the in-process layer is not invalidated on other instances, so I would add pub/sub invalidation; in TripFolio I disabled the session cookie cache so revocation is instant.'
  },
  { // When not to use Redis
    items: [
      { p: 'tripfolio', k: 'used', h: 'No Redis at all, by decision',
        x: 'TripFolio runs on one Postgres: sessions, rate-limit counters (Better Auth <code>storage: "database"</code>) and the OTP event log. ADR-0013 accepts one indexed DB lookup per request to avoid running and securing another server at bootstrap. Redis is the planned next step only if load requires it.',
        f: ['tripfolio/apps/api/src/auth/auth.ts', 'tripfolio/docs/adr/0013-better-auth.md'] },
      { p: 'food', k: 'used', h: 'In-process cache for public menus',
        x: 'Public buyer routes use a small in-memory response cache keyed by URL (30–120 s). No network hop, but each process has its own copy and the comment says "for multi-instance deployments, replace with Redis". Right choice for one container today.',
        f: ['Food_app_APIs/src/shared/middleware/cache.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Rate limits should move to Redis',
        x: 'Here Redis is the right tool but is not used: <code>express-rate-limit</code> keeps OTP and PIN limits in process memory, so with N instances the limit is N times higher and resets on every deploy. A Redis store (<code>INCR</code> + <code>EXPIRE</code>) shares one counter.',
        f: ['kanzPay_Backend/src/app.ts', 'kanzPay_Backend/docs/otp-send-rate-limits.md'] }
    ],
    say: 'In TripFolio I chose not to run Redis yet: sessions and rate limits live in Postgres, which costs one lookup per request but is one less system to secure. In KanzPay the opposite applies: rate limits in process memory break with more than one instance, so that is where I would add Redis.'
  }
]);

U('be-security', [
  { // Authentication vs authorisation, JWT
    items: [
      { p: 'auth', k: 'used', h: 'JWT plus a Redis session check on every request',
        x: 'Oxy Auth signs short access JWTs (<code>sub</code>, <code>sid</code>, <code>role</code>) and rotating refresh tokens. <code>requireAuth</code> verifies the signature <b>and</b> checks that session <code>sid</code> still exists in Redis, so logout and "sign out all devices" take effect at once. Only a SHA-256 hash of the refresh token is stored; the code documents a real bug where bcrypt\'s 72-byte limit made every refresh token of a user match one hash, so rotation did nothing.',
        f: ['oxy-auth/src/http/middleware/authenticate.ts', 'oxy-auth/src/services/session-service.ts', 'oxy-auth/src/services/token-service.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Authorisation: roles, scopes and step-up PIN',
        x: 'After authentication, KanzPay authorises with <code>requireRole([...])</code>, data scoping in <code>payments-scope.ts</code> (payer vs merchant vs cashier) and <code>requireAmr(["pin"])</code> for sensitive actions after <code>verify-pin</code>. Roles are inside the JWT, so a role change waits for the next token refresh.',
        f: ['kanzPay_Backend/src/common/middlewares/auth.middleware.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'One shared HS256 secret across three services',
        x: 'KanzPay, Oxy Auth and safegold-service verify with the same <code>JWT_SECRET</code>, and KanzPay mints 15-minute "proxy" tokens for any user to call safegold-service as them. Anyone holding the secret can mint any user\'s token. Better: Oxy Auth signs with a private key (RS256/EdDSA) and publishes JWKS; services only verify; service-to-service calls use their own credential with an audience claim.',
        f: ['kanzPay_Backend/src/modules/payments/payments-proxy-options.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Opaque DB sessions instead of JWT',
        x: 'ADR-0013 picks opaque session tokens stored in Postgres over JWTs: revocation is instant (logout, delete account) at the cost of one indexed lookup. Feature routes chain <code>requireSession</code> then <code>requireVerifiedPhone</code>; roles will live in TripFolio\'s own tables, never in the session.',
        f: ['tripfolio/docs/adr/0013-better-auth.md', 'tripfolio/apps/api/src/http/session.ts'] }
    ],
    say: 'Oxy Auth uses short JWTs but still checks the session in Redis on every request, so revocation is instant, and I fixed a bcrypt 72-byte bug that made refresh rotation a no-op by hashing refresh tokens with SHA-256. The design point I would change is the shared HS256 secret across services; asymmetric keys with JWKS mean services can verify without being able to mint.'
  },
  { // OWASP basics
    items: [
      { p: 'safegold', k: 'fix', h: 'Check that the user in the URL is the user in the token',
        x: 'Some gold routes take a user id from the URL path. Every such route must check that it matches the user in the token, otherwise it is broken access control (IDOR). Fix: one middleware that requires the path user to equal <code>req.user.userId</code> (or an admin/system role), applied to all user-scoped routes, plus a test for it.',
        f: ['safegold/apps/safegold-service/src/routes/user.routes.ts', 'safegold/apps/safegold-service/src/controllers/gold-buy.controller.ts'] },
      { p: 'kanzpay', k: 'used', h: 'SSRF guard on partner document downloads',
        x: 'When a partner (Fooyum) sends seller document URLs, KanzPay only fetches hosts on <code>PARTNER_SELLER_DOCUMENT_HOSTS</code>, with <code>redirect: "error"</code> (so an allowed host cannot bounce to an internal address) and a 15 s timeout.',
        f: ['kanzPay_Backend/src/modules/partner-seller/partner-seller.service.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Validation runs but its output is thrown away',
        x: '<code>validate(schema)</code> parses <code>{ body, query, params }</code> with Zod but does not put the parsed result back on <code>req</code>. Handlers read the raw input, so defaults, coercions and stripping of unknown fields never apply. Fix: assign the parsed values (or <code>res.locals.validated</code>) and use strict objects.',
        f: ['kanzPay_Backend/src/common/middlewares/validate.middleware.ts'] },
      { p: 'safegold', k: 'fix', h: 'One card gateway webhook is not verified',
        x: 'Lean (HMAC), MBME (signature), TrySpare (JWT/JWKS) and VaultsPay (our own token in the URL) webhooks are verified, but the N-Genius route still has a "sandbox, add auth before live" comment. Every payment webhook should prove who sent it, and the amount should be re-checked with the gateway before completing a session.',
        f: ['safegold/apps/safegold-service/src/services/webhook-payment-resolver.service.ts'] },
      { p: 'tripfolio', k: 'used', h: 'OTP codes HMAC-hashed at rest',
        x: 'A 6-digit OTP has only a million values, so a plain SHA-256 is brute-forced instantly. <code>otp-hash.ts</code> stores <code>HMAC(key, phone + ":" + code)</code> with a key derived from <code>BETTER_AUTH_SECRET</code>; a test checks the DB value never contains the code.',
        f: ['tripfolio/apps/api/src/auth/otp-hash.ts'] }
    ],
    say: 'The most important OWASP issue I found was an IDOR in SafeGold: routes take the user id from the URL without comparing it to the token, which I would fix in one middleware. On the good side, KanzPay\'s partner document fetch has an SSRF guard with a host allowlist and no redirects, and TripFolio stores OTPs as keyed HMACs.'
  },
  { // Observability
    items: [
      { p: 'food', k: 'used', h: 'Correlation id per request with AsyncLocalStorage',
        x: 'The Food API stores a <code>correlationId</code> in <code>AsyncLocalStorage</code> at the start of each request, and the winston JSON logger adds it to every line, even deep inside services, without passing it around.',
        f: ['Food_app_APIs/src/shared/utils/logger.ts', 'Food_app_APIs/src/app.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'A payment cannot be traced across three services',
        x: 'KanzPay logs with <code>console.*</code> and bracket prefixes, Sentry has <code>tracesSampleRate: 0</code> (errors only), and no <code>x-request-id</code> is created or forwarded to safegold-service or Oxy Auth. Following one payment means grepping payment-request ids. Next steps: pino JSON logs, a request id generated at the edge and forwarded, OpenTelemetry traces, and alerts on webhook 5xx rate, payouts stuck INITIATED and cron <code>last_status = \'error\'</code>.',
        flow: ['Buyer app', 'KanzPay API (no request id)', 'safegold-service', 'PSP'],
        f: ['kanzPay_Backend/src/instrument.ts', 'kanzPay_Backend/src/common/request-log.ts'] },
      { p: 'tripfolio', k: 'used', h: 'Structured logs with redaction and masked phones',
        x: 'Fastify\'s pino logger redacts <code>cookie</code>, <code>authorization</code> and <code>set-cookie</code>; SMS failures log <code>{ provider, phone: maskPhone(to), err }</code>, never the code. Missing: metrics on OTP deny reasons and SMS failure rate, needed to spot an MSG91 outage.',
        f: ['tripfolio/apps/api/src/app.ts', 'tripfolio/apps/api/src/auth/sms/types.ts'] },
      { p: 'safegold', k: 'used', h: 'Event-loop lag probe and request-debug logs',
        x: 'After the 504 incident, safegold-service added an event-loop lag probe and request-debug logs that record slow requests and client aborts, plus a runbook. Breaker flips are logged to <code>psp_health_events</code>, the closest thing to alerts today.',
        f: ['safegold/apps/safegold-service/src/utils/request-debug.ts', 'safegold/apps/safegold-service/docs/ops-pinpoint-504.md'] }
    ],
    say: 'Our honest gap in KanzPay is tracing: no request id crosses from KanzPay to safegold-service, and Sentry only captures errors. I would add an edge request id, structured logs and OpenTelemetry, and alert on stuck payouts and webhook failures; the Food app already shows the pattern with an AsyncLocalStorage correlation id.'
  }
]);

U('be-api-design', [
  { // An API is a contract
    items: [
      { p: 'kanzpay', k: 'used', h: 'An endpoint inventory kept in sync',
        x: 'KanzPay documents its 182 method + path pairs in <code>docs/api-endpoints.md</code> and serves OpenAPI at <code>/api/openapi.json</code> with Swagger UI. A Cursor rule imported by the repo\'s <code>CLAUDE.md</code> (<code>swagger-sync.mdc</code>) makes the AI assistant update both whenever a route changes, so the Flutter seller app and admin team can rely on it.',
        f: ['kanzPay_Backend/docs/api-endpoints.md', 'kanzPay_Backend/CLAUDE.md'] },
      { p: 'tripfolio', k: 'used', h: '/v1/me returns an app-owned shape',
        x: '<code>/v1/me</code> maps Better Auth\'s user object to TripFolio\'s own shape (<code>providers</code>, <code>onboarding.needsPhoneVerification</code>, email hidden when it is a placeholder). If the auth library changes, the contract with the app does not.',
        f: ['tripfolio/apps/api/src/app.ts'] },
      { p: 'safegold', k: 'used', h: 'Consumer guides for the webhook contract',
        x: 'safegold-service is consumed by KanzPay, the Food app and partners, so it ships consumer docs (webhook guide, payment status dictionary, frontend payment integration guide) next to the code.',
        f: ['safegold/apps/safegold-service/docs'] }
    ],
    say: 'KanzPay\'s API is a contract for the Flutter seller app and the admin team, so we keep an endpoint inventory and OpenAPI spec in sync with a rule the AI assistant follows on every route change. In TripFolio I map the auth library\'s user to our own response shape so the library can change without breaking the app.'
  },
  { // Resources, methods and errors
    items: [
      { p: 'kanzpay', k: 'used', h: 'One error envelope with i18n keys',
        x: 'Every KanzPay response uses <code>{ success, statusCode, message, data }</code>; errors add <code>issues</code> or <code>details</code>. <code>message</code> is a key like <code>errors.auto.invalidAccessToken</code>, translated per request to English or Arabic. Resources are nouns under clear prefixes: <code>/api/v1/payments/payment-requests/:id</code>, <code>/payment-sessions</code>.',
        f: ['kanzPay_Backend/src/common/api-response.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Three services, three error shapes',
        x: 'KanzPay returns <code>{ success:false, statusCode, message }</code>, Oxy Auth <code>{ success:false, error: { code, message } }</code>, safegold-service <code>{ status, data }</code> with its own codes. KanzPay has to translate each. A shared error schema with a stable machine code (<code>BUYER_DAILY_SPEND_LIMIT_EXCEEDED</code>) and a request id would simplify every client.',
        f: ['kanzPay_Backend/src/common/api-response.ts', 'kanzPay_Backend/src/services/oxy-auth-client.ts'] },
      { p: 'tripfolio', k: 'fix', h: 'problem+json, but not everywhere yet',
        x: 'TripFolio\'s own errors use RFC 9457 <code>application/problem+json</code> with a stable <code>code</code>, but Better Auth errors and Fastify\'s default errors have different shapes. One <code>setErrorHandler</code> mapping all three to problem+json is planned in the API rule.',
        f: ['tripfolio/apps/api/src/http/session.ts', 'tripfolio/.claude/rules/api.md'] }
    ],
    say: 'KanzPay has one success and error envelope with translatable message keys, but across our three services there are three error shapes; I would standardise on one schema with a machine-readable code and request id. TripFolio uses problem+json and still needs one error handler to cover library errors.'
  },
  { // Pagination, filtering and limits
    items: [
      { p: 'kanzpay', k: 'used', h: 'Capped limits and lean responses',
        x: 'List endpoints take <code>page</code> and <code>limit</code> (Zod caps it at 100), filters such as <code>storeId</code> and status, <code>fields=lean</code> to drop heavy fields, <code>includeQr=false</code> (the POS list was 604 KB of QR images) and <code>includeTotal=false</code> to skip <code>COUNT(*)</code>.',
        f: ['kanzPay_Backend/src/modules/payments/payments.validation.ts', 'kanzPay_Backend/docs/seller-api-latency.md'] },
      { p: 'kanzpay', k: 'fix', h: 'Offset pages on growing lists',
        x: 'Payment-request lists grow forever and new payments arrive while a seller scrolls, so offset pages get slower and can skip or repeat rows. A <code>nextCursor</code> built from <code>(created_at, id)</code> would be stable.',
        f: ['kanzPay_Backend/src/modules/payments/payments.validation.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Cursor-only from day one',
        x: 'TripFolio\'s API rule: cursor pagination <code>?cursor=&amp;limit=</code>, max 100, no offset on growing tables. It will apply to the planned expense list, media gallery and feed.',
        f: ['tripfolio/.claude/rules/api.md'] }
    ],
    say: 'In KanzPay every list has a capped limit, and for the slow seller app we added lean field sets and an option to skip COUNT. Lists still use offsets, which I would move to cursors, and in TripFolio cursor pagination is the rule from the start.'
  },
  { // Versioning and backward compatibility
    items: [
      { p: 'kanzpay', k: 'fix', h: 'Only payments are versioned',
        x: 'KanzPay versions only <code>/api/v1/payments</code> and <code>/api/v1/external-payments</code>; <code>/api/seller/*</code> and <code>/api/buyer/*</code> have no version. Old Flutter and Capacitor app builds stay installed for months, so a breaking change on an unversioned route breaks them. Rule: additive changes only, and a new version (or dated version header) for anything breaking.',
        f: ['kanzPay_Backend/src/app.ts'] },
      { p: 'kanzpay', k: 'used', h: 'Additive flags instead of breaking changes',
        x: 'The latency work added optional parameters (<code>fields=lean</code>, <code>includeTotal</code>, <code>ids=</code>) rather than changing default responses, so old app versions kept working while new ones got faster.',
        f: ['kanzPay_Backend/docs/seller-api-latency.md'] },
      { p: 'tripfolio', k: 'used', h: '/v1 prefix from the first route',
        x: 'TripFolio\'s own routes start at <code>/v1/</code> (<code>/v1/me</code>) before any mobile app exists, so a future <code>/v2</code> can live next to old Android builds.',
        f: ['tripfolio/apps/api/src/app.ts'] }
    ],
    say: 'For KanzPay\'s seller app speed-up we only added optional parameters, so old app builds kept working. The gap is that only payment routes are versioned; with mobile clients that update slowly, I would version every public prefix.'
  },
  { // Reliability built into the API
    items: [
      { p: 'kanzpay', k: 'used', h: 'Mandatory idempotency key, never invented by the BFF',
        x: 'Payment-session creation rejects requests without a UUID <code>x-idempotency-key</code>; KanzPay passes it through and safegold-service returns 409 <code>IDEMPOTENCY_KEY_CONFLICT</code> if the same key comes with a different body. The buyer app keeps one key per pay attempt across retries.',
        f: ['kanzPay_Backend/src/modules/payments/payments.validation.ts', 'kanzPay_Backend/src/modules/payments/payments.controller.ts'] },
      { p: 'kanzpay', k: 'fix', h: 'Seller payment-request creation key is optional',
        x: 'For creating the bill itself, <code>idempotencyKey</code> is an optional body field, so a seller\'s double tap on a slow network can create two bills. Make it required (header, like sessions) once the Flutter app always sends one.',
        f: ['kanzPay_Backend/src/modules/payments/payments.validation.ts'] },
      { p: 'safegold', k: 'used', h: 'Sell gold: idempotent replay or 409 in progress',
        x: '<code>POST /:appUserId/sell</code> requires <code>x-idempotency-key</code>, stored in a unique column. A replay of a finished sell returns the original result; a replay while it is still running returns 409 <code>SELL_IN_PROGRESS</code>; the Lean payout uses a stable key <code>sell-payout:{id}</code>.',
        f: ['safegold/apps/safegold-service/src/services/gold-sell.service.ts'] },
      { p: 'tripfolio', k: 'could', h: 'Idempotency-Key on every financial write',
        x: 'Planned (golden rule 2, BRD NFR-008): store <code>(scope, key)</code> UNIQUE with a request hash and the original response, so a retried "add expense" on a bad network replays instead of duplicating. The header is already allowed in CORS.',
        f: ['tripfolio/CLAUDE.md', 'tripfolio/.claude/rules/money-ledger.md'] }
    ],
    say: 'In KanzPay a payment session cannot be created without a client UUID idempotency key, and SafeGold\'s sell endpoint replays a finished sell or returns 409 while one is in progress. The gap I would close is that seller bill creation still accepts no key, so a double tap can create two bills.'
  },
  { // REST vs GraphQL vs gRPC
    items: [
      { p: 'kanzpay', k: 'used', h: 'REST + JSON everywhere, BFF in the middle',
        x: 'All services talk REST over HTTP/1.1 with JSON. KanzPay acts as a backend-for-frontend: it calls safegold-service and Oxy Auth, adds store names, gift and loyalty data, and returns one shaped response to the apps. <code>fields=lean|full</code> is a small, REST-friendly step toward "client picks the fields".',
        flow: ['Seller Flutter app', 'KanzPay BFF (REST)', 'safegold-service (REST)', 'Oxy Auth (REST)'],
        f: ['kanzPay_Backend/src/app.ts', 'kanzPay_Backend/src/services/payment/payment-requests.client.ts'] },
      { p: 'kanzpay', k: 'could', h: 'gRPC between KanzPay and safegold-service?',
        x: 'The KanzPay → safegold-service hop is internal, typed and chatty, which is where gRPC (Protobuf contracts, HTTP/2, built-in deadlines) shines. Honest trade-off: the buyer app also calls safegold-service directly from the browser, which gRPC cannot serve without a proxy, and the team\'s tooling is JSON. A typed JSON contract (shared Zod or OpenAPI-generated client) gives most of the benefit first.',
        f: ['kanzPay_Backend/src/services/payment/payment-service-http.ts'] },
      { p: 'tripfolio', k: 'could', h: 'REST with shared Zod contracts',
        x: 'ADR-0003 picks REST with Zod schemas shared between app and API (<code>packages/contracts</code>, planned) instead of GraphQL: one client, simple caching, end-to-end types without a GraphQL server.',
        f: ['tripfolio/docs/adr/0003-fastify-drizzle-postgres.md'] }
    ],
    say: 'Everything we run is REST and JSON, with KanzPay as a backend-for-frontend that shapes safegold-service and Oxy Auth data for the apps. gRPC would fit the internal KanzPay to safegold hop, but because the browser also calls safegold directly, I would start with a typed shared JSON contract.'
  }
]);

UL('race', {
  items: [
    { p: 'kanzpay', k: 'fix', h: 'Two payout runs on one ledger = two withdrawals',
      x: 'The lab\'s "two withdrawals at once" is KanzPay\'s custody payout. The admin button and the payout cron can both pass the claim (it re-accepts CLAIMED rows with no payout id), each mints a different idempotency key (<code>cron:ledger:&lt;id&gt;:&lt;Date.now()&gt;</code>), and both ask Lean to pay. The balance check sums entries but INITIATED payouts are not subtracted yet. Fix: age-bounded reclaim or claim + payout insert in one locked transaction, and a stable key per ledger.',
      flow: ['Admin: claim ledger', 'Cron: claim same ledger', 'two payout rows', 'two Lean payouts via safegold-service'],
      f: ['kanzPay_Backend/src/modules/seller/seller-custody-payout.service.ts'] },
    { p: 'kanzpay', k: 'used', h: 'Loyalty redeem done right with FOR UPDATE',
      x: 'Spending loyalty points is a withdrawal too, and it is safe: the balance row is locked with <code>.for("update")</code>, checked after the lock, then reserved, and ledger rows are unique per <code>(payment_request_id, entry_type)</code>.',
      f: ['kanzPay_Backend/src/modules/seller-loyalty/seller-loyalty-redeem.service.ts'] },
    { p: 'tripfolio', k: 'used', h: 'OTP sends: lock, check, insert, commit',
      x: 'Two OTP sends for one phone at the same moment would both pass a "fewer than 5 this hour" check. <code>reserveSend</code> takes an advisory lock on the phone (then the IP), reads, decides and inserts before commit, so the second request sees the first one\'s row.',
      f: ['tripfolio/apps/api/src/auth/otp-guard.ts'] }
  ],
  say: 'The real version of this lab in my work is KanzPay\'s custody payout: an admin trigger and the cron could both claim one ledger and each send a payout with a different key. Our loyalty redemption shows the correct pattern, lock the balance row, check after the lock, write, commit.'
});

UL('index', {
  items: [
    { p: 'tripfolio', k: 'used', h: 'Leftmost prefix in the OTP indexes',
      x: '<code>(phone_e164, kind, created_at)</code> serves "this phone, sends, last 24 h". It would not help a query on <code>created_at</code> alone, which is fine because no query does that.',
      f: ['tripfolio/packages/db/src/schema/otp-events.ts'] },
    { p: 'kanzpay', k: 'used', h: 'Seq scan to B-tree in migration 0055',
      x: 'Finance reads by seller and date were sequential scans; <code>(seller_profile_id, created_at DESC)</code> turned them into index range scans, and a separate <code>(created_at)</code> index serves platform-wide date sums that skip the seller column.',
      f: ['kanzPay_Backend/drizzle/0055_seller_commission_ledgers_finance_indexes.sql'] }
  ],
  say: 'In KanzPay I replaced sequential scans on the commission ledger with a seller-then-date composite index, and kept a separate date index because the platform-wide reports skip the seller column and the leftmost rule means the composite one cannot help them.'
});

UL('pool', {
  items: [
    { p: 'food', k: 'used', h: 'Pool bigger than the pooler: random 500s',
      x: 'A pool of 20 against Supabase\'s 16-client session pooler meant bursts got <code>EMAXCONNSESSION</code> and 500s, signing riders out. Pool max 10 fixed it.',
      f: ['Food_app_APIs/src/database/db.ts'] },
    { p: 'safegold', k: 'used', h: 'Waiting, not computing: the 504 incident',
      x: 'Requests queued behind a pool shared with the outbox worker and an unscoped query until nginx timed out. Separate API and worker pools, a statement timeout and request-debug logs fixed and explained it.',
      f: ['safegold/apps/safegold-service/docs/ops-pinpoint-504.md', 'safegold/ecosystem.config.cjs'] },
    { p: 'kanzpay', k: 'used', h: 'Fail fast when the pool is empty',
      x: '<code>connectionTimeoutMillis: 10_000</code> makes a request fail after 10 s waiting for a connection instead of hanging forever, which is what the lab\'s timeout knob shows.',
      f: ['kanzPay_Backend/src/db/client.ts'] }
  ],
  say: 'I have seen both failure modes in this lab in production: in the Food app a pool larger than the Supabase pooler allowed caused random 500s, and in SafeGold a pool shared with background work caused 504s with low CPU. Separate pools, sane sizes and timeouts fixed them.'
});

UL('lsm', {
  items: [
    { p: 'kanzpay', k: 'used', h: 'The log part: Redis append-only file',
      x: 'An LSM tree starts with a log plus an in-memory table. KanzPay\'s Redis is the closest thing we run: everything in memory, with <code>--appendonly yes</code> so every write is appended to disk first and replayed after a restart.',
      f: ['kanzPay_Backend/docker-compose.prod.yml'] },
    { p: 'safegold', k: 'could', h: 'Where an LSM store would fit',
      x: 'Not used today; Postgres B-trees are right at our volume. Append-heavy event tables such as <code>webhook_events_raw</code> and <code>psp_health_events</code> are the workload where memtables, SSTables and Bloom filters would pay off if they grew to millions of rows a day.',
      f: ['safegold/apps/safegold-service/drizzle/0042_psp_health.sql'] }
  ],
  say: 'We run Postgres B-trees everywhere, which suits our read-heavy payment data. If SafeGold\'s webhook and health event logs grew to millions of rows a day, that append-only, key-plus-time workload is where an LSM store like Cassandra would earn its place.'
});

UL('isolation', {
  items: [
    { p: 'kanzpay', k: 'fix', h: 'Lost update at READ COMMITTED',
      x: '<code>applySellerCommissionPayment</code> reads the invoice, adds the payment in JavaScript and writes the total. A concurrent recovery skim on the same row is lost: the lab\'s "lost update" anomaly, which READ COMMITTED does not prevent. Fix: <code>FOR UPDATE</code> or an in-SQL increment.',
      f: ['kanzPay_Backend/src/modules/seller/seller-commission-invoice.service.ts'] },
    { p: 'tripfolio', k: 'used', h: 'Avoiding write skew without SERIALIZABLE',
      x: 'Two OTP sends each reading "4 sends this hour" and both inserting is write skew (each insert is fine alone, together they break the cap). Instead of SERIALIZABLE plus retries, <code>reserveSend</code> serialises just the conflicting key with <code>pg_advisory_xact_lock</code>.',
      f: ['tripfolio/apps/api/src/auth/otp-guard.ts'] }
  ],
  say: 'All our services run at READ COMMITTED. I found a lost update in KanzPay\'s invoice payment path, and in TripFolio I prevented a write-skew style OTP cap race with an advisory lock on the phone instead of raising the isolation level.'
});
