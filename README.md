# Coy Discover

Swipe-based profile discovery with **double-blind matching** — nobody learns who liked them unless the interest is mutual, enforced strictly in the database and API contract rather than hidden in client UI.

---

## Live Demo

- **Live URL:** _[Pending deployment — see Deployment below for Render / Railway persistent-disk setup]_
- **Repository:** [https://github.com/aarushinigam04/coy-discover](https://github.com/aarushinigam04/coy-discover)

---

## 20-Second Demo GIF

<!-- Replace this placeholder with a 20-second screen recording showing: drag swipe -> DevTools Network 8-key check -> mutual match overlay -> Matches tab -> reload persistence -->
> _[20-second demo GIF placeholder — record at 390×844 showing drag swipe, DevTools Network tab inspection of `GET /api/feed`, mutual match overlay, Matches persistence across reload, and empty-state reset.]_

---

## Screenshots

| Discover Deck | Mid-Drag Feedback (`LIKE`) | Match Overlay | Matches Grid | Empty State |
| :---: | :---: | :---: | :---: | :---: |
| ![Discover Deck](public/screenshots/discover-deck.png) | ![Mid-Drag Like](public/screenshots/mid-drag-like.png) | ![Match Overlay](public/screenshots/match-overlay.png) | ![Matches Grid](public/screenshots/matches-grid.png) | ![Empty State](public/screenshots/deck-empty.png) |

---

## Local Setup

Requirements: **Node.js 20+**. No external services, no API keys, and no separate backend process.

Run directly from the repository root (the repo root is the app root):

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The SQLite database (`./coy.db`, WAL mode) is created and idempotently seeded on the first request with 32 deck profiles, 1 logged-in user (`"me"`), and 9 seeded incoming likes spread mid-deck.

### Useful commands

```bash
npm test         # Run all 9 Vitest contract & privacy tests against an isolated temp DB
npm run build    # Verify TypeScript compilation and production bundle
npm start        # Run the compiled production server on http://localhost:3000
```

---

## Architecture Diagram

```text
  Mobile Client (390px, Next.js 15 / React 19 / Framer Motion)
  ============================================================
       |                                      |
       | 1. GET /api/feed                     | 2. POST /api/swipe
       |    (read-only, cannot leak)          |    { targetId, direction }
       v                                      v
  +-------------------------------+      +------------------------------------+
  | app/api/feed/route.ts         |      | app/api/swipe/route.ts             |
  | (thin, no SQL, no-store)      |      | (validate JSON & direction only)   |
  +-------------------------------+      +------------------------------------+
       |                                      |
       v                                      v
  +-------------------------------+      +------------------------------------+
  | lib/repo.ts :: getFeed()      |      | lib/repo.ts :: recordSwipe()       |
  |  - WHERE is_me = 0            |      |  BEGIN TRANSACTION                 |
  |  - AND id NOT IN (swipes)     |      |   1. Verify target exists (is_me=0)|
  |  - toPublicProfile() allowlist|      |   2. INSERT OR IGNORE swipes       |
  |  - NEVER reads incoming_likes |      |   3. If pass/dup/unknown -> false  |
  +-------------------------------+      |   4. SOLE READ of incoming_likes   |
       |                                 |   5. If mutual -> INSERT matches   |
       v                                 |  COMMIT                            |
  PublicProfile[] (exact 8 keys)         +------------------------------------+
                                              |
                            +-----------------+-----------------+
                            | Not mutual / pass / dup / unknown | Mutual like
                            v                                   v
                   {"matched": false}               {"matched": true, "match": {...}}
                   (byte-identical body)              -> MatchOverlay + GET /api/matches
```

---

## API Reference

All endpoints export `dynamic = "force-dynamic"` and return `Cache-Control: no-store`. Acting user identity is a server constant (`CURRENT_USER_ID = "me"`) — no endpoint accepts a `userId` parameter.

| Method & Endpoint | Purpose | Status Codes |
| :--- | :--- | :--- |
| `GET /api/feed` | Return unswiped deck profiles (SQL exclusion, 8-key allow-list) | `200`, `500` |
| `POST /api/swipe` | Record a `"like"` or `"pass"` atomically and check reciprocity | `200`, `400`, `500` |
| `GET /api/matches` | Return persisted mutual matches only, newest first | `200`, `500` |
| `POST /api/reset` | Demo helper: clear swipes/matches and re-seed 32 profiles + 9 likers | `200`, `500` |

### `GET /api/feed`

```json
{
  "profiles": [
    {
      "id": "u01",
      "name": "Aarav",
      "age": 23,
      "photoUrl": "https://randomuser.me/api/portraits/men/11.jpg",
      "bio": "Third-floor library person. Will argue about Nolan for free.",
      "city": "Prayagraj",
      "college": "IIT BHU",
      "interests": ["films", "sci-fi novels", "chai runs"]
    }
  ],
  "remaining": 32
}
```

### `POST /api/swipe`

**Request:**

```json
{ "targetId": "u03", "direction": "like" }
```

**Response — pass, one-sided like, duplicate swipe, or unknown `targetId` (HTTP `200`, byte-identical):**

```json
{ "matched": false }
```

**Response — mutual like only (HTTP `200`):**

```json
{
  "matched": true,
  "match": {
    "id": "m_me_u03",
    "matchedAt": "2026-11-29T15:41:41.102Z",
    "profile": {
      "id": "u03",
      "name": "Kabir",
      "age": 24,
      "photoUrl": "https://randomuser.me/api/portraits/men/15.jpg",
      "bio": "Weekend badminton regular and unapologetic momos snob. Ask me for the best tapri near campus.",
      "city": "Delhi",
      "college": "IIT Delhi",
      "interests": ["badminton", "street food", "chai runs", "stand-up comedy"]
    },
    "sharedInterests": ["badminton", "chai runs", "street food"]
  }
}
```

**Response — malformed JSON or missing/invalid `direction` (HTTP `400`):**

```json
{ "error": "Invalid targetId or direction" }
```

### `GET /api/matches`

```json
{
  "matches": [
    {
      "id": "m_me_u03",
      "matchedAt": "2026-11-29T15:41:41.102Z",
      "profile": {
        "id": "u03",
        "name": "Kabir",
        "age": 24,
        "photoUrl": "https://randomuser.me/api/portraits/men/15.jpg",
        "bio": "Weekend badminton regular and unapologetic momos snob. Ask me for the best tapri near campus.",
        "city": "Delhi",
        "college": "IIT Delhi",
        "interests": ["badminton", "street food", "chai runs", "stand-up comedy"]
      },
      "sharedInterests": ["badminton", "chai runs", "street food"]
    }
  ]
}
```

### `POST /api/reset`

```json
{ "ok": true, "seededLikes": 9, "profiles": 32 }
```

---

## How Privacy Is Enforced

- **Separate `incoming_likes` table with a single read site:** One-sided likes toward the current user are isolated in `incoming_likes(from_id, to_id, created_at)` — never stored as a `liked_me` column on `profiles`. It is queried in **one place** across the entire codebase (`recordSwipe()` in `lib/repo.ts`) and is never joined into feed queries, counts, or sort orders.
- **Explicit 8-key allow-list (`toPublicProfile`):** Every profile leaving the server passes through `toPublicProfile()` in `lib/repo.ts`, which constructs a fresh object containing exclusively `id`, `name`, `age`, `photoUrl`, `bio`, `city`, `college`, and `interests` — no `SELECT *` passthrough, no object spread, and zero like-related keys in any spelling.
- **Byte-identical non-match responses:** `POST /api/swipe` returns the exact same `200 {"matched":false}` payload for all four non-match outcomes — a pass, a one-sided like, a duplicate swipe, and an unknown `targetId` — preventing status-code or payload oracle probing. Feed exclusion is enforced in SQL (`NOT IN swipes`), never via client memory.

---

## Data Model

SQLite via `better-sqlite3` (`PRAGMA journal_mode = WAL`), connection cached on `globalThis` across Next.js hot reloads, configured via `COY_DB_PATH` (default `./coy.db`).

| Table | Columns | Constraints & Role |
| :--- | :--- | :--- |
| `profiles` | `id`, `name`, `age`, `photo_url`, `bio`, `city`, `college`, `interests` (JSON), `is_me` | `PRIMARY KEY (id)`. Holds 32 deck profiles (`is_me = 0`) + 1 logged-in user (`is_me = 1`). Zero like columns. |
| `swipes` | `actor_id`, `target_id`, `direction`, `created_at` | `PRIMARY KEY (actor_id, target_id)`, `CHECK (direction IN ('like','pass'))`. Drives SQL feed exclusion and idempotency. |
| `matches` | `id`, `user_a`, `user_b`, `created_at` | `PRIMARY KEY (id)`, `UNIQUE (user_a, user_b)`. Pair IDs stored sorted so a pair can never match twice. |
| `incoming_likes` | `from_id`, `to_id`, `created_at` | `PRIMARY KEY (from_id, to_id)`. Holds 9 seeded likers (`u03, u06, u10, u14, u18, u21, u25, u28, u31`). Read once inside `recordSwipe()`. |

---

## Tests and What They Cover

Run `npm test` (`vitest run`) to execute **9 automated tests** in `__tests__/api.test.ts` directly against the Next.js route handlers using an isolated temporary SQLite database (`COY_DB_PATH` in `os.tmpdir()`):

1. **Exact 8-key contract:** `GET /api/feed` returns 32 seeded profiles, `Cache-Control: no-store`, and strictly the 8 allow-listed keys per profile.
2. **Zero `/like/i` leakage:** Recursive key inspection and raw payload regex confirm no like-related field appears anywhere in `/api/feed`.
3. **SQL exclusion & count decrement:** Swiping a profile removes it from subsequent `/api/feed` calls and decrements `remaining` by exactly 1.
4. **Uniform non-match bodies:** A pass and a one-sided like produce deeply equal and byte-identical `{"matched":false}` responses.
5. **Mutual match persistence:** Liking a seeded liker returns `{ matched: true, match }` with `sharedInterests` and persists to `GET /api/matches`.
6. **One-sided like isolation:** A one-sided like never appears in `GET /api/matches`.
7. **Duplicate swipe idempotency:** Swiping the same target twice returns `{ matched: false }` on the second call and writes zero duplicate rows in `swipes` or `matches`.
8. **Strict `400` validation:** Malformed JSON, missing `direction`, and invalid `direction` return HTTP `400`.
9. **No ID oracle:** Swiping an unknown `targetId` returns `200 {"matched":false}` (never `404`) and writes no row to `swipes`.

---

## Deployment

**Storage choice: Attached persistent disk on Render (or Railway) with `COY_DB_PATH=/data/coy.db`.**

> **Why not Vercel?** Vercel's serverless runtime has a read-only/ephemeral filesystem, so a local SQLite file (`better-sqlite3`) cannot persist swipes or matches across invocations. Do not deploy SQLite to Vercel.

### Deploying to Render (recommended for SQLite + persistent disk)

1. Push this repository to GitHub (`aarushinigam04/coy-discover`).
2. In Render, click **New → Web Service** and connect the repository.
3. Configure service settings:
   - **Runtime:** Node (Node 20+)
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm run start`
4. Attach a **Persistent Disk** mounted at `/data` (1 GB is plenty).
5. Add environment variables:
   - `COY_DB_PATH=/data/coy.db`
   - `NEXT_PUBLIC_APP_URL=https://<your-render-service>.onrender.com`
6. Deploy and verify on the live URL: swipe 3 cards → reload (confirm they do not return) → like a seeded liker → reload (confirm the match persists in the Matches tab).

*(Railway works identically by attaching a Volume mounted at `/data` and setting `COY_DB_PATH=/data/coy.db`. To deploy to a serverless host like Vercel later, swap `lib/db.ts` and `lib/repo.ts` from `better-sqlite3` to libSQL/Turso or hosted Postgres.)*

---

## Limitations

- **Single assumed user:** No authentication or sessions; actor identity is fixed to `CURRENT_USER_ID = "me"`.
- **Demo reciprocity model:** The 9 seeded likers automatically reciprocate a like from `"me"`, rather than deriving reciprocity from two independent authenticated users' swipe tables.
- **No chat or moderation:** "Say hi" is a non-functional stub toast; no real-time messaging, reporting, blocking, or photo moderation.
- **Plaintext SQLite at rest:** `coy.db` and its WAL files are unencrypted on disk with no automated backup or retention policy.
- **Timing side-channels:** Response payloads and status codes are byte-identical across non-match branches, though sub-millisecond timing differences are not formally masked.

---

## What I'd Do Next

1. **Real identity & symmetric reciprocity:** Replace `CURRENT_USER_ID` with authenticated sessions/JWTs and compute matches from mutual rows in a shared `swipes` table rather than a seeded `incoming_likes` table.
2. **Hosted database & encryption:** Migrate from single-disk SQLite to managed Postgres or Turso/libSQL with encryption at rest, automated backups, and point-in-time recovery.
3. **Trust & safety controls:** Add report/block flows, profile access controls, edge rate limiting on `/api/swipe`, and photo moderation.
4. **Match messaging & deck pagination:** Add real-time chat scoped strictly to mutual match rows, cursor-based feed pagination for larger catalogues, and optional undo/filter controls.
