# PLAN — Coy Discover (Part B)

Repository target (managed solely by user — agent runs zero `git` commands):
`https://github.com/aarushinigam04/coy-discover`

---

## Phase 1 — Backend Foundation (Scaffold, Schema, Seed)

Status: **COMPLETE AND VERIFIED**

### 0. Pre-flight Root Check
- [x] Run `pwd` and `ls -a` at workspace root (`/home/user`) and confirm no nested project folder (`coy-discover/`, `my-app/`, etc.) exists.
- [x] Removed `docs/` (`Coy-Discover-Architecture.pdf` and `Coy-Discover-Implementation.pdf`) per user request (personal reference only — excluded from repo).

### 1. Files to Create / Touch
- `package.json` (single root manifest, `"name": "coy-discover"`, Next.js 15, Tailwind 4, TypeScript 5.7.3, `framer-motion`, `better-sqlite3`, `@types/better-sqlite3`, `vitest`)
- `package-lock.json` (generated at repo root)
- `next.config.mjs` (at depth 1, with `serverExternalPackages: ["better-sqlite3"]`)
- `postcss.config.mjs` (Tailwind CSS 4 PostCSS config from scaffold)
- `tsconfig.json` (alias `"@/*": ["./*"]`)
- `.gitignore` (covering `node_modules`, `.next`, `out`, `*.db`, `*.db-wal`, `*.db-shm`, `.env`, `.env*.local`, `.DS_Store`, `uploads/`)
- `app/layout.tsx`, `app/page.tsx`, `app/globals.css` (default scaffold files only — NO custom UI and NO API routes in Phase 1)
- `components/.gitkeep` (empty `components/` directory so repo layout matches acceptance listing)
- `lib/db.ts` (SQLite connection cached on `globalThis`, WAL mode enabled, `CURRENT_USER_ID = "me"`, `SEEDED_LIKERS` export, `migrate()`, idempotent `seed()`, `getDb()`, and `resetDemo()`)

### 2. Schema & Seed Design (`lib/db.ts`)
- [x] Database path: `process.env.COY_DB_PATH || path.join(process.cwd(), "coy.db")`.
- [x] Connection cache on `globalThis` (aware of resolved DB path so hot reload reuses one handle and Phase 2 temp-DB tests stay isolated).
- [x] Enable `PRAGMA journal_mode = WAL;`.
- [x] `migrate()` creates the four tables:
  - `profiles(id TEXT PRIMARY KEY, name TEXT NOT NULL, age INTEGER NOT NULL, photo_url TEXT NOT NULL, bio TEXT NOT NULL, city TEXT NOT NULL, college TEXT NOT NULL, interests TEXT NOT NULL, is_me INTEGER NOT NULL DEFAULT 0)`
  - `swipes(actor_id TEXT NOT NULL, target_id TEXT NOT NULL, direction TEXT NOT NULL CHECK (direction IN ('like', 'pass')), created_at TEXT NOT NULL, PRIMARY KEY (actor_id, target_id))`
  - `matches(id TEXT PRIMARY KEY, user_a TEXT NOT NULL, user_b TEXT NOT NULL, created_at TEXT NOT NULL, UNIQUE (user_a, user_b))`
  - `incoming_likes(from_id TEXT NOT NULL, to_id TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY (from_id, to_id))` — preceded by explicit privacy comment stating it is read in exactly one place (match decision in `POST /api/swipe`) and never serialised or joined into responses.
- [x] `seed()`:
  - Idempotent guard: if `SELECT COUNT(*) FROM profiles` > 0, return immediately.
  - Insert 1 logged-in user row (`id = "me"`, `is_me = 1`) with realistic interests overlapping the deck.
  - Insert 32 deck profiles (`u01`–`u32`, `is_me = 0`): realistic Indian names, ages 21–27, short human bios, cities, colleges, 3–5 interests each, gender-matched `https://randomuser.me/api/portraits/<men|women>/<n>.jpg` URLs.
  - Insert 9 rows in `incoming_likes` (`from_id`, `to_id = 'me'`, `created_at`), spread through the deck (default: `u03, u06, u10, u14, u18, u21, u25, u28, u31` so matches occur mid-deck rather than card #1; adjustable if user wants `u01` included to match §15 curl snippet).
- [x] `resetDemo()`: clears `swipes`, `matches`, `incoming_likes`, `profiles` in one transaction and re-runs `seed()`, returning `{ ok: true, seededLikes: 9, profiles: 32 }`.

### 3. Commands to Run During Build
```bash
# 1. Copy reference PDFs into ./docs/
mkdir -p docs components
cp uploads/Coy-Discover-Architecture.pdf docs/
cp uploads/Coy-Discover-Implementation.pdf docs/

# 2. Scaffold Next.js 15 into a temp dir outside repo (because uploads/ & .cache exist in root)
#    and move all scaffold files flat into /home/user, removing the temp dir cleanly
TMP_SCAFFOLD=$(mktemp -d /tmp/coy-scaffold-XXXXXX)
npx --yes create-next-app@15.5.29 "$TMP_SCAFFOLD" \
  --typescript --tailwind --app --no-src-dir --import-alias "@/*" \
  --eslint --no-turbopack --skip-install --yes
rm -rf "$TMP_SCAFFOLD/.git"
shopt -s dotglob && cp -a "$TMP_SCAFFOLD"/* /home/user/ && rm -rf "$TMP_SCAFFOLD"

# 3. Install required dependencies (no extra unapproved packages) and pin TypeScript 5.7.3
npm install
npm install framer-motion better-sqlite3
npm install -D @types/better-sqlite3 vitest typescript@5.7.3
```
*(Will ensure `"name": "coy-discover"` in `package.json`, rename/keep `next.config.mjs` at root depth 1 with `serverExternalPackages: ["better-sqlite3"]`, and update `.gitignore`.)*

### 4. Verification / Acceptance Commands
```bash
# Layout & root checks
pwd && ls -a
find . -name package.json -not -path "./node_modules/*"
find . -maxdepth 2 -name "next.config.*" -not -path "./node_modules/*"

# TypeScript & production build check
npx tsc --noEmit
npm run build

# Start dev server detached, verify HTTP 200 on localhost:3000, stop cleanly
nohup npx next dev -p 3000 > /tmp/dev.log 2>&1 &
for i in $(seq 1 45); do curl -sf -o /dev/null http://localhost:3000 && echo "DEV_UP" && break; sleep 1; done
# Trigger getDb() to initialize coy.db, then inspect counts & swipes PK with better-sqlite3 one-liner
npx vitest run --version >/dev/null # (or compile/invoke lib/db.ts via tsc into /tmp and run getDb())
node -e '
const Database = require("better-sqlite3");
const db = new Database("./coy.db");
console.log("deck_profiles:", db.prepare("SELECT COUNT(*) AS c FROM profiles WHERE is_me = 0").get().c);
console.log("total_profiles:", db.prepare("SELECT COUNT(*) AS c FROM profiles").get().c);
console.log("incoming_likes:", db.prepare("SELECT COUNT(*) AS c FROM incoming_likes").get().c);
console.log("swipes_columns:", db.prepare("PRAGMA table_info(swipes)").all());
'
# Stop dev server, restart detached, re-invoke getDb(), and re-check counts (idempotent seeding)
```

### 5. Scope Boundary Confirmation
- [x] Zero `git` commands executed.
- [x] Zero API routes created in Phase 1.
- [x] Zero custom UI components built in Phase 1.
- [x] No deployment steps or external hosting touched.

---

## Phase 2 — Backend APIs + Tests

Status: **COMPLETE AND VERIFIED**

### 1. Files to Create / Touch
- `vitest.config.ts` (Vitest configuration at repo root with `@/*` path alias and `node` test environment)
- `lib/types.ts` (`PublicProfile` with exact 8 keys, `SwipeDirection`, `MatchRecord`, `FeedResponse`, `SwipeResponse`, `MatchesResponse`, `ResetResponse`)
- `lib/repo.ts`:
  - `toPublicProfile(row)` — explicit 8-key allow-list mapper (no row spread, no `SELECT *` passthrough)
  - `getFeed()` — queries `profiles` where `is_me = 0` AND `id NOT IN (SELECT target_id FROM swipes WHERE actor_id = ?)`, ordered by `id ASC`; maps each row via `toPublicProfile`; never references `incoming_likes`
  - `recordSwipe(targetId, direction)` — single `better-sqlite3` transaction:
    - unknown target (or self) → no write, returns `{ matched: false }`
    - `INSERT OR IGNORE INTO swipes` → if `changes === 0` (duplicate), returns `{ matched: false }`
    - `direction !== 'like'` (pass) → returns `{ matched: false }`
    - `SELECT 1 FROM incoming_likes WHERE from_id = ? AND to_id = ?` ← **only read of `incoming_likes` in the entire codebase**
    - miss (one-sided like) → returns `{ matched: false }`
    - hit (mutual like) → sorts `[userA, userB]`, inserts into `matches` with `ON CONFLICT(user_a, user_b) DO NOTHING`, computes `sharedInterests`, returns `{ matched: true, match: { id, matchedAt, profile, sharedInterests } }`
  - `getMatches()` — joins `matches` to `profiles` for mutual rows involving `CURRENT_USER_ID`, newest first, projecting partner through `toPublicProfile` + computing `sharedInterests`; never references `incoming_likes`
- `app/api/feed/route.ts` (`GET`, `dynamic = "force-dynamic"`, `Cache-Control: no-store`, thin wrapper over `getFeed()`)
- `app/api/swipe/route.ts` (`POST`, `dynamic = "force-dynamic"`, `Cache-Control: no-store`, strict JSON/body validation returning 400 only for malformed JSON or missing/invalid direction/targetId, thin wrapper over `recordSwipe()`)
- `app/api/matches/route.ts` (`GET`, `dynamic = "force-dynamic"`, `Cache-Control: no-store`, thin wrapper over `getMatches()`)
- `app/api/reset/route.ts` (`POST`, `dynamic = "force-dynamic"`, `Cache-Control: no-store`, thin wrapper over `resetDemo()`)
- `__tests__/api.test.ts` — 9 Vitest tests calling route handlers directly against a temp DB (`COY_DB_PATH`), using explicit `SEEDED_LIKERS` + `firstNonLiker()` helper and disjoint targets per test:
  1. Exact 8-key set on `/api/feed` profiles (32 seeded profiles)
  2. No key matching `/like/i` anywhere in `/api/feed` payload
  3. Swiped profile excluded from `/api/feed` and `remaining` decrements by 1
  4. Pass and one-sided like return deeply equal (and byte-identical) `{ matched: false }` bodies
  5. Mutual like creates a match that appears in `/api/matches` with `sharedInterests`
  6. One-sided like never appears in `/api/matches`
  7. Duplicate swipe returns `{ matched: false }` and creates no second swipe or match row
  8. Malformed JSON / missing or invalid `direction` returns HTTP `400`
  9. Unknown `targetId` returns HTTP `200` with `{ matched: false }` (not 404/error)

### 2. Commands to Run During Build
- No new npm dependencies required (all Phase 2 packages — `better-sqlite3`, `vitest`, `typescript@5.7.3` — are already installed).

### 3. Verification / Acceptance Commands
```bash
# 1. Typecheck & unit/integration test suite (9 tests)
npx tsc --noEmit
npx vitest run

# 2. Production build check
npm run build

# 3. Detached dev server + full curl transcript against localhost:3000
#    - POST /api/reset
#    - GET /api/feed (first 200 chars + exact key list of first profile)
#    - curl -s localhost:3000/api/feed | grep -i like  (must return nothing / exit 1)
#    - POST /api/swipe: pass (u01), one-sided like (u02), mutual like (u03),
#      duplicate (u03), malformed JSON / missing direction (400), unknown target (u999 -> 200 {matched:false})
#    - GET /api/matches (only u03 appears)
#    - grep proving swiped ids (u01, u02, u03) are absent from GET /api/feed
#    - POST /api/reset at end to leave coy.db clean
```

### 4. Scope Boundary Confirmation
- [x] Zero `git` commands executed.
- [x] Zero UI changes in Phase 2.
- [x] Zero SQL inside `app/api/**/route.ts`.
- [x] `incoming_likes` read in exactly one place (`recordSwipe` in `lib/repo.ts`).

---

## Phase 3 — App Shell (Layout, Tabs, Placeholder Home)

Status: **COMPLETE AND VERIFIED**

### 1. Files to Create / Touch
- `app/layout.tsx` (metadata with page title & description, viewport with `viewportFit: "cover"` and `themeColor: "#08080c"`, dark base `#08080c` on `<html>`/`<body>`)
- `app/globals.css` (`@import "tailwindcss";`, dark base `#08080c`, `overscroll-behavior: none`, `@media (prefers-reduced-motion: reduce)` block collapsing animation and transition durations)
- `components/TabBar.tsx` (Home / Discover / Matches bottom navigation bar, inline SVG icons with zero icon library, clear active indicator, `env(safe-area-inset-bottom)` padding)
- `app/page.tsx` (`"use client"` shell using `h-[100dvh]` — not `100vh` — `max-w-md mx-auto`, local state for 3 tabs defaulting to `"discover"`; deliberately blank Home tab with faint `"HOME"` label; `"coming soon"` placeholders for Discover and Matches in Phase 3)
- Remove `components/.gitkeep` (no longer needed once `components/TabBar.tsx` exists)

### 2. Commands to Run During Build
- No new npm dependencies added to `package.json`.
- For Phase 3 browser verification screenshots only (not added to repo or `package.json`), use headless Chromium via Python Playwright in the sandbox to capture 390×844 screenshots and verify DOM/console/375px scroll width.

### 3. Verification / Acceptance Commands
```bash
# 1. Typecheck, backend tests still green, production build
npx tsc --noEmit
npx vitest run
npm run build

# 2. Start dev server on localhost:3000 and run headless Chromium verification:
#    - Capture 390x844 screenshots of all 3 tabs:
#        /tmp/phase3-discover-390x844.png (default tab)
#        /tmp/phase3-home-390x844.png
#        /tmp/phase3-matches-390x844.png
#    - Assert document.title is set and non-empty
#    - Assert zero console errors and zero uncaught page errors
#    - Assert no horizontal scroll at 375px width (document.documentElement.scrollWidth <= 375)
#    - Assert theme-color meta tag is #08080c
```

### 4. Scope Boundary Confirmation
- [x] Zero `git` commands executed.
- [x] Zero swipe deck or matches list built in Phase 3 (placeholders only).
- [x] Zero new npm packages or icon libraries added.
- [x] Home tab remains a deliberately blank placeholder with a faint `"HOME"` label.

---

## Phase 4 — Swipe Deck (Gestures, Buttons, Keyboard, Feedback)

Status: **COMPLETE AND VERIFIED**

### 1. Files to Create / Touch
- `components/SwipeCard.tsx` (created):
  - Framer Motion draggable card (`drag="x"`, `dragElastic={0.7}`, `dragMomentum={false}`).
  - `x` motion value with `rotate = useTransform(x, [-720, -260, 0, 260, 720], [-33, -16, 0, 16, 33])` (exact `[-260, 0, 260] -> [-16, 0, 16]` during drag and smooth `±33°` fly-off).
  - `LIKE` and `NOPE` stamps with opacity driven via `useTransform` on `x`.
  - Commit threshold: `offset.x > 110 || velocity.x > 600` (right/like), mirrored for left/pass (`offset.x < -110 || velocity.x < -600`); otherwise spring back to center.
  - Unified `flyOff(dir)` animation (`x` → `±720`, `rotate` → `±33`, `opacity` → `0`, `280ms`), guarded by a `decided` ref so `onSwiped` can never fire twice.
  - Accepts `programmatic: { dir: SwipeDirection; nonce: number } | null` prop so ✕ / ♥ buttons and ArrowLeft / ArrowRight shortcuts drive the exact same `flyOff` animation path as drag.
  - Plain `<img>` (`draggable={false}`, `object-cover`) — no `next/image`.
  - Profile metadata: name, age, city, college, bio (`line-clamp-3`), wrapped interest chips.
- `components/DiscoverDeck.tsx` (created):
  - Fetches `GET /api/feed` (`cache: "no-store"`) on mount.
  - Renders the top interactive `<SwipeCard />` plus one peeking card behind it at `94%` scale and `70%` opacity (`scale-[0.94] opacity-70`).
  - Desktop/tap action buttons (`✕` Pass and `♥` Like) below the card + `ArrowLeft` / `ArrowRight` keyboard shortcuts, driving `SwipeCard`'s `programmatic: { dir, nonce }` prop.
  - Optimistic removal on swipe completion → `POST /api/swipe`; on network or non-2xx failure, restores the card back to the head of the deck and displays an error toast.
  - Loading skeleton state, error state with Retry button, and empty state with a **"Reset demo deck"** button (`POST /api/reset` → reload `/api/feed`).
- `app/page.tsx` (modified):
  - Mount `<DiscoverDeck />` inside the Discover tab panel (Home remains blank placeholder; Matches remains Phase 5 placeholder).

### 2. Commands to Run During Build
- No new npm packages added to `package.json` (`framer-motion` is already installed).

### 3. Verification / Acceptance Commands
```bash
# 1. Typecheck, backend tests, production build
npx tsc --noEmit
npx vitest run
npm run build

# 2. Headless Chromium verification at 390x844 against localhost:3000:
#    - Reset demo deck via POST /api/reset
#    - Verify /api/feed loads 32 profiles, top card + peeking card visible
#    - Perform mid-drag pointer hold (>130px right) and capture screenshot showing rotation + LIKE stamp
#    - Complete 10 swipes via pointer drag, 5 via ✕ / ♥ buttons, and 3 via ArrowLeft / ArrowRight keys (18 total -> 14 remaining)
#    - Enable offline mode (network failure), swipe a card, verify card is restored to head of deck + error toast visible, capture screenshot
#    - Re-enable network, reload page, verify the 18 swiped cards do NOT return (remaining === 14)
#    - Assert zero console errors, zero hydration warnings, zero "missing key" warnings
#    - Reset demo deck at end so coy.db starts clean
```

### 4. Scope Boundary Confirmation
- [x] Zero `git` commands executed.
- [x] No MatchOverlay or MatchesList built yet (Phase 5 scope).
- [x] Plain `<img>` only (no `next/image`).
- [x] Exclusion remains SQL-driven in `/api/feed` (no client-side "seen" list).

---

## Phase 5 — Match Overlay, Matches View, Empty State & Tab Badge

Status: **COMPLETE AND VERIFIED**

### 1. Files to Create / Touch
- `components/MatchOverlay.tsx` (created):
  - Full-screen dark frosted overlay (`role="dialog"`, `aria-modal="true"`), triggered **only** when `POST /api/swipe` returns `{ matched: true, match }`.
  - Displays both avatars (the logged-in user's avatar is a client constant matching the seeded user) bridged by a heart icon, **"It's a match!"**, the matched person's name, and shared interests chips if any exist.
  - **"Say hi"** button showing a non-chat stub toast, and **"Keep swiping"** button (plus `Escape` key) to close.
  - Plain `<img>` tags; respects `prefers-reduced-motion`.
- `components/MatchesList.tsx` (created):
  - Fetches `GET /api/matches` (`cache: "no-store"`).
  - Two-column grid (`grid-cols-2`) of matched profiles showing portrait, name, age, and relative matched-at time (`Just now`, `2m ago`, `3h ago`, etc.).
  - Tapping a card opens a bottom detail sheet showing full portrait, name, age, college/city, bio, shared interests, and all interests.
  - Empty state clearly restating Coy's double-blind product promise (*nobody learns who liked them unless it's mutual*), plus a CTA back to Discover.
  - Loading skeleton (2-column card placeholders) and error state with Retry button.
- `components/TabBar.tsx` (modified):
  - Accepts `matchCount?: number` and renders a numeric badge on the **Matches** tab when `matchCount > 0`.
- `components/DiscoverDeck.tsx` (modified):
  - Adds optional `onReset?: () => void` callback (to sync TabBar badge after demo reset) and `keyboardDisabled?: boolean` (to pause arrow-key swiping while `MatchOverlay` is open).
- `app/page.tsx` (modified):
  - Holds `activeMatch` and `matchCount` state; fetches `/api/matches` on mount and whenever `activeTab` changes (plus on new match / deck reset).
  - Mounts `<MatchesList />` in the Matches tab and `<MatchOverlay />` when `activeMatch !== null`.

### 2. Commands to Run During Build
- No new npm packages added to `package.json`.

### 3. Verification / Acceptance Commands
```bash
# 1. Typecheck, backend tests, production build
npx tsc --noEmit
npx vitest run
npm run build

# 2. Headless Chromium verification at 390x844 against localhost:3000:
#    - Reset demo deck via POST /api/reset
#    - Swipe right on non-liker u01 (Aarav) -> verify NO MatchOverlay appears; capture screenshot proving difference
#    - Pass u02 (Ananya), then swipe right on seeded liker u03 (Kabir) -> verify MatchOverlay appears ("It's a match!", Kabir, shared interests, both avatars); test "Say hi" stub toast; capture screenshot
#    - Click "Keep swiping", verify TabBar Matches badge shows "1"
#    - Switch to Matches tab -> verify 2-column grid lists Kabir with age & relative time; capture screenshot
#    - Tap Kabir's card -> verify detail sheet opens with bio, IIT Delhi · Delhi, and shared interests; capture screenshot
#    - Reload page -> switch to Matches tab -> verify Kabir is STILL listed and badge is still "1"
#    - Return to Discover, swipe remaining 29 cards to empty state -> capture empty-state screenshot -> click "Reset demo deck" -> verify 32 profiles return and badge resets to 0
#    - Assert zero console errors and zero uncaught page errors
```

### 4. Scope Boundary Confirmation
- [x] Zero `git` commands executed.
- [x] No real chat built ("Say hi" is a stub toast only).
- [x] MatchOverlay triggers exclusively from `POST /api/swipe` returning `matched: true`.
- [x] Plain `<img>` only (no `next/image`).

---

## Phase 6 — Polish & Edge Cases

Status: **COMPLETE AND VERIFIED**

### 1. Files to Create / Touch
- `app/layout.tsx` (modified):
  - Inline `#08080c` background on `<html>`/`<body>` to prevent any white flash on first paint.
  - Complete `metadata` with page title, description, `openGraph`, and `twitter` summary_large_image metadata.
- `app/icon.svg` (created) & `app/favicon.ico` (updated):
  - Custom Coy obsidian + coral mark replacing the starter Next.js triangle favicon.
- `app/opengraph-image.tsx` (created):
  - Next.js 15 `ImageResponse` (`next/og`) 1200×630 Open Graph card presenting Coy Discover & its double-blind privacy promise (auto-wired into `<meta property="og:image">`).
- `app/not-found.tsx` (created):
  - Branded dark 404 page with a link back to Discover (`/`).
- `app/error.tsx` (created):
  - Branded `"use client"` error boundary with retry (`reset()`) action.
- `components/TabBar.tsx` (modified):
  - Adds `badgeLoading?: boolean` prop rendering a subtle pulsing badge skeleton on initial load before `/api/matches` resolves.
- `components/SwipeCard.tsx` (modified):
  - Ensures snap-back spring also collapses under `prefers-reduced-motion: reduce`.
  - Refines responsive spacing so long 3-line clamped bios + wrapped interests never overflow at 360px width.
- `components/DiscoverDeck.tsx` (modified):
  - Keeps `✕`/`♥` buttons and keyboard shortcuts locked while `POST /api/swipe` is in flight (not only during the 280ms fly-off) alongside the `decided` ref guard, guaranteeing rapid multi-clicks can produce at most one swipe row.
  - Responsive spacing so action buttons never collide with the TabBar at 360px, 390px, or 430px.
- `components/MatchesList.tsx` (modified):
  - Polish relative-time phrasing (`"Matched just now"`, `"Matched yesterday"`).
- `app/page.tsx` (modified):
  - Wraps app shell in Framer Motion `<MotionConfig reducedMotion="user">`.
  - Tracks initial `badgeLoading` state for `TabBar` skeleton.
  - Applies top safe-area inset (`env(safe-area-inset-top)`) on the header alongside bottom safe-area inset on `TabBar`.

### 2. Commands to Run During Build
- No new npm packages added to `package.json` (`next/og` is built into Next.js 15).

### 3. Verification / Acceptance Commands
```bash
# 1. Typecheck, backend tests, production build
npx tsc --noEmit
npx vitest run
npm run build

# 2. Headless Chromium verification against localhost:3000:
#    - Screenshots at 360x780, 390x844, and 430x932 widths; assert zero horizontal overflow and action buttons strictly above TabBar (btn.bottom <= tabBar.top)
#    - Emulate Slow 3G (CDP Network.emulateNetworkConditions + delayed /api/feed & /api/matches) and screenshot loading skeletons (feed skeleton + TabBar badge skeleton)
#    - Rapidly click ♥ button 5 times in quick succession on u03 (seeded liker), then inspect GET /api/matches and query coy.db swipes count proving EXACTLY ONE swipe row and ONE match row
#    - Emulate prefers-reduced-motion: reduce, verify app swipes cleanly with animations collapsed and buttons/keyboard still work
#    - Verify custom /not-found route renders 404 surface, /opengraph-image returns 200 image/png, and /api/feed error surface renders with retry button when /api/feed returns 500
#    - Assert zero unexpected console errors and zero page errors
```

### 4. Scope Boundary Confirmation
- [x] Zero `git` commands executed.
- [x] No new npm packages added.
- [x] No unasked product scope (no chat, auth, profile editing, dark/light toggle).
- [x] All 5 Non-Negotiables preserved (re-verified via `npx vitest run`).

---

## Phase 7 — README, Deployment & End-to-End Smoke Test

Status: **COMPLETE (Local Production Verified — Deployed URL Awaiting User Deploy)**

### 1. Files to Create / Touch
- `public/screenshots/discover-deck.png` (created — clean production-build 390×844 screenshot of Discover deck)
- `public/screenshots/mid-drag-like.png` (created — clean production-build 390×844 screenshot of mid-drag card with `LIKE` stamp)
- `public/screenshots/match-overlay.png` (created — clean production-build 390×844 screenshot of `"It's a match!"` overlay)
- `public/screenshots/matches-grid.png` (created — clean production-build 390×844 screenshot of Matches 2-column grid + badge)
- `public/screenshots/deck-empty.png` (created — clean production-build 390×844 screenshot of Discover empty state)
- `README.md` (replaced — full engineering README in exact required section order):
  1. One-line pitch
  2. Live demo link (live URL if provided, or clean placeholder ready for user's Render/Railway URL)
  3. 20-second GIF placeholder
  4. Screenshots (`public/screenshots/*.png`)
  5. Local setup (copy-paste `npm install` then `npm run dev` from repo root — zero `cd` into a subfolder)
  6. Architecture diagram (ASCII showing Feed read path & atomic Swipe reciprocity gate)
  7. API reference with exact request/response JSON examples (`GET /api/feed`, `POST /api/swipe`, `GET /api/matches`, `POST /api/reset`)
  8. **How privacy is enforced** (three explicit bullets: separate `incoming_likes` table; 8-key allow-list; identical non-match responses)
  9. Data model (all 4 SQLite tables, keys, constraints, WAL mode)
  10. Tests and what they cover (`npm test` — all 9 Vitest tests documented)
  11. **Deployment** (explicitly rejecting read-only Vercel for SQLite and documenting attached-disk deployment on Render / Railway using `COY_DB_PATH=/data/coy.db`)
  12. Limitations
  13. What I'd do next

### 2. Commands to Run During Build
- No new npm packages added to `package.json`.

### 3. Verification / Acceptance Commands
```bash
# 1. Full test suite, typecheck, and production build at HEAD
npx tsc --noEmit
npm test
npm run build

# 2. Production server (`npm run start`) end-to-end smoke test & clean screenshots:
#    - Capture production 390x844 screenshots into public/screenshots/
#    - Smoke flow: reset -> swipe 3 cards (u01 pass, u02 one-sided like, u03 mutual like) ->
#      reload -> confirm swiped cards do NOT return (29 remaining) AND match (Kabir) persists
#    - Verify README table of contents / section headings in exact required order
#    - If user provides a live deployed URL (Render / Railway), run the identical Playwright + curl
#      smoke test and feed screenshot against the DEPLOYED URL as well; otherwise record under UNVERIFIED
#      until user triggers deployment (per guardrail: deployment signup/publish is user-triggered).
```

### 4. Scope Boundary Confirmation
- [x] Zero `git` commands executed.
- [x] Zero hosting signups or external deploys triggered by agent (user triggers deployment per guardrail).
- [x] No extra root config files added outside the allowed root file list.
- [x] All 5 Non-Negotiables preserved.

---

## Phase 8 — Adversarial Privacy Audit

Status: **COMPLETE AND VERIFIED (8/8 PASS — 0 EXPLOITS)**

### 1. Files Touched
- `PLAN.md` (updated with Phase 8 plan and verified audit status)
- Application code (`lib/*`, `app/api/**`, `components/*`, `__tests__/api.test.ts`): **unchanged** — zero exploits discovered across all 8 required checks + bonus probes (Chromium DevTools storage/DOM scan, SSR HTML scan, `.next/static/` client JS bundle scan, retroactive pass-then-like probe, SQLi/self-swipe/extra-field probes, and 5× concurrent race-condition probe).

### 2. Commands Run During Audit (Adversarial — Goal: Break the Build)
1. **Build & launch production server:** `npx tsc --noEmit` (exit 0), `npm test` (9/9 passed), `npm run build` (0 warnings) + detached `npm run start` (PID 2114, later restarted cleanly as PID 2410).
2. **Check 1 — `/api/feed` wire & DevTools inspection:** Captured live `GET /api/feed` via Chromium DevTools network listener on `GET /` and direct `curl` across all 32 profiles; verified exact 8 profile keys, `Cache-Control: no-store`, zero suspicious keys/substrings, zero leaks in SSR HTML / DOM / `localStorage` / `sessionStorage` / cookies.
3. **Check 2 — `POST /api/swipe` differential body & status diff:** `curl /api/swipe` on seeded liker (`u03`) vs non-liker (`u01`) with `pass`, one-sided `like` on non-liker (`u02`), and retroactive `like` on passed liker (`u03`); all byte-identical `HTTP 200 {"matched":false}`.
4. **Check 3 — Duplicate swipe & duplicate match check:** Duplicate sequential swipes on `u06` (liker) and `u04` (non-liker) plus 5× parallel race-condition requests on `u10` (liker); strictly 1 swipe row and 1 match row in `/api/matches` and SQLite.
5. **Check 4 — Unknown ID, self-swipe, SQLi & missing/invalid direction probes:** `u999`, `me`, SQLi payload, empty string, and injected `likedMe: true` all returned `HTTP 200 {"matched":false}`; missing/invalid `direction`, malformed JSON, non-object JSON, and non-string `targetId` all returned `HTTP 400` identically across liker, non-liker, and unknown IDs before touching SQLite.
6. **Check 5 — `remaining` counter side-channel test:** Verified identical `-1` decrement after passing liker (`u03`), passing non-liker (`u01`), liking non-liker (`u02`), and liking liker (`u06`), and `0` decrement on unknown/duplicate swipes.
7. **Check 6 — Exhaustive `incoming_likes` & privacy-term grep:** Verified strictly ONE read site (`lib/repo.ts:144`) in the entire codebase and zero matches in `.next/static/` client JS bundles.
8. **Check 7 — Endpoint & SQL join audit:** Verified strictly 4 API routes (`feed`, `matches`, `reset`, `swipe`), `HTTP 404` on `/api/likes` & `/api/incoming-likes`, zero SQL outside `lib/`, and zero `JOIN`s involving `incoming_likes`.
9. **Check 8 — Full server restart persistence & seed idempotency:** Stopped PID 2114, launched PID 2410 against the same `coy.db`; verified identical `remaining: 27`, excluded swiped IDs, persisted matches (`m_me_u10`, `m_me_u06`), and non-duplicated table counts (`profiles: 33`, `incoming_likes: 9`, `swipes: 5`, `matches: 2`). Reset demo DB cleanly afterward.

### 3. Verification / Acceptance Output
- Raw pasted outputs for all 8 adversarial probes recorded in Phase 8 report.
- Verdict: **8/8 PASS, 0 EXPLOITED**.

### 4. Scope Boundary Confirmation
- [x] Zero `git` commands executed.
- [x] Zero unasked feature additions (strictly audit; zero code mutations required).
- [x] All 5 Non-Negotiables verified adversarially.







