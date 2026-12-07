# Accounts, profiles and progress

Study Hub stays a static site on GitHub Pages. Sign-in and the database come from **Firebase** (free Spark plan):
Firebase Authentication (Google, GitHub, email + password, phone) and Cloud Firestore. There is no server to run.

## How it works

| Piece | File | What it does |
|---|---|---|
| Tracker | `shared/family.js` (top) | Runs on every page before any course script. Notices every write to a progress key, stamps the time (for sync) and the day (for streaks). |
| Scoring | `shared/progress.js` | Turns every course's saved state into points, level, streak, badges and per-course progress. Pure function, so every device computes the same numbers. |
| Accounts + sync | `shared/account.js` | Sign-in dialog, the profile button in the top bar, syncing progress to Firestore, the public profile record, leaderboard queries. |
| Profile page | `me/` | Your stats, course progress, activity heatmap, badges, leaderboard, settings, export/import, delete account. Public profiles at `me/#@handle`. |
| Config | `shared/account-config.js` | The Firebase web config. `null` = local mode (everything works, progress stays in the browser). |
| Security | `firestore.rules`, `firestore.indexes.json` | Who can read and write what. |
| Course builder | `create/`, `shared/usercourse.js` | Anyone signed in can make their own course (forms or pasted notes) and keep it private, share it by link, or make it public. |
| Course viewer | `u/?c=<id>` | Opens a learner-made course on the shared course engine (`shared/course.js`). |
| SDK | `shared/vendor/firebase.js` | Firebase Auth + Firestore Lite bundled locally (firebase@11), loaded only when accounts are configured. |

**Progress keys.** Anything in `localStorage` whose key starts with `studyhub-` or `studio:`, plus the two original courses' keys (`backend-sprint-v2`, `dotnet-zero-v1`), is progress. It is synced and scored automatically. Courses built on `shared/course.js` use `studyhub-course-<slug>` and need nothing else. A course with its own storage must use a `studyhub-` key and either follow the `{ done: {id: 1}, quiz: {...} }` shape (set `progressKey` in its catalog entry) or get an adapter in `shared/progress.js`.

**Sync rules.** The first time a browser signs in to an account, its guest progress is merged with the account's (union: nothing is lost). After that, the most recent write to each key wins, so undoing a lesson on one device undoes it everywhere. A page reloads once if sync brought new progress for it. Signing out removes the progress from that browser (it stays in the account).

**Learner-made courses.** Stored in `courses/{id}` with an `owner`, a `visibility` (`private`, `link` or `public`) and the sections and lessons (notes, key points, video, study links, quiz, practice). Only the owner can write; `link` courses can be opened by id, `public` ones are also listed under Community courses on the hub. Every piece of text is escaped and then given a small markdown subset (`shared/usercourse.js`), because the course engine renders lesson bodies as HTML. Progress lives under `studyhub-course-u-<id>` and scores like any course, at half the points per lesson (5, and 1 per right quiz answer) so self-made courses cannot outweigh the hub's own. They show on the private profile, not in the public profile record. Deleting an account deletes its courses.

**Data stored.** `progress/{uid}`: one private document with the saved progress. `profiles/{uid}`: name, handle, avatar URL, bio, stats; readable by others only if the user turns on "public". `handles/{handle}`: makes handles unique. Email addresses are never written to Firestore.

**Points are computed in the browser**, so a determined user could fake their own leaderboard score. The rules cap the values; for a free study site that is a fair trade. If it ever matters, move scoring into a Cloud Function.

## Current setup

- Firebase project: `study-hub-80cf7`, web app "Study Hub Web" (config in `shared/account-config.js`).
- Firestore: `(default)` database in `asia-south1`, rules and the leaderboard and community-course indexes deployed from this repo (`firebase deploy --only firestore`).
- Sign-in providers: Email/Password and Google on. GitHub and Phone are turned on in the console (steps below).
- Phone sign-in uses an invisible reCAPTCHA. Real SMS needs the Blaze (pay as you go) plan; on Spark, add test numbers under Authentication → Sign-in method → Phone.

## One-time setup (owner)

1. **Create a Firebase project** at https://console.firebase.google.com (Spark plan, no billing needed). Add a **Web app**; copy its config object into `shared/account-config.js`:
   ```js
   window.STUDYHUB_FIREBASE = { apiKey: '…', authDomain: '<project>.firebaseapp.com', projectId: '<project>', appId: '…' };
   ```
   These values identify the project; they are not secrets.
2. **Firestore**: Build → Firestore Database → Create database (production mode, any region). Then deploy rules and the leaderboard index:
   ```bash
   npm i -g firebase-tools && firebase login && firebase use --add <project-id> && firebase deploy --only firestore
   ```
3. **Authentication → Sign-in method**, enable:
   - **Email/Password**.
   - **Google** (pick a support email).
   - **GitHub**: create an OAuth app at https://github.com/settings/developers → New OAuth App. Homepage URL `https://degenta69.github.io/study-hub/`; Authorization callback URL is the one Firebase shows (`https://<project>.firebaseapp.com/__/auth/handler`). Paste the Client ID and a new Client secret into Firebase.
4. **Authentication → Settings → Authorized domains**: add `degenta69.github.io` (and any custom domain). `localhost` is there already for testing.
5. Optional: Authentication → Templates, set the sender name to "Study Hub" for verification and reset emails.

Test locally with `python3 -m http.server 8765` and open http://localhost:8765/me/.
