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
