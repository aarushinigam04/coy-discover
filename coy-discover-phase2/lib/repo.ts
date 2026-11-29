import type Database from "better-sqlite3";
import { CURRENT_USER_ID, getDb } from "@/lib/db";
import type {
  FeedResponse,
  MatchesResponse,
  MatchRecord,
  PublicProfile,
  SwipeDirection,
  SwipeResponse,
} from "@/lib/types";

interface ProfileRow {
  id: string;
  name: string;
  age: number;
  photo_url: string;
  bio: string;
  city: string;
  college: string;
  interests: string;
}

interface MatchJoinRow extends ProfileRow {
  match_id: string;
  matched_at: string;
}

function parseInterests(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

function computeSharedInterests(
  myInterests: readonly string[],
  theirInterests: readonly string[]
): string[] {
  const mine = new Set(myInterests.map((item) => item.trim().toLowerCase()));
  const seen = new Set<string>();
  const shared: string[] = [];

  for (const interest of theirInterests) {
    const normalized = interest.trim().toLowerCase();
    if (mine.has(normalized) && !seen.has(normalized)) {
      seen.add(normalized);
      shared.push(interest);
    }
  }

  return shared.sort((a, b) => a.localeCompare(b));
}

function getCurrentUserInterests(db: Database.Database): string[] {
  const row = db
    .prepare("SELECT interests FROM profiles WHERE id = ? AND is_me = 1")
    .get(CURRENT_USER_ID) as { interests: string } | undefined;

  return row ? parseInterests(row.interests) : [];
}

/**
 * The ONLY function allowed to project a database profile row into a JSON-safe
 * PublicProfile. Uses an explicit 8-key allow-list with no spread and no passthrough.
 */
export function toPublicProfile(row: ProfileRow): PublicProfile {
  return {
    id: row.id,
    name: row.name,
    age: row.age,
    photoUrl: row.photo_url,
    bio: row.bio,
    city: row.city,
    college: row.college,
    interests: parseInterests(row.interests),
  };
}

export function getFeed(): FeedResponse {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT p.id, p.name, p.age, p.photo_url, p.bio, p.city, p.college, p.interests
       FROM profiles p
       WHERE p.is_me = 0
         AND p.id NOT IN (
           SELECT target_id FROM swipes WHERE actor_id = ?
         )
       ORDER BY p.id ASC`
    )
    .all(CURRENT_USER_ID) as ProfileRow[];

  const profiles = rows.map(toPublicProfile);
  return {
    profiles,
    remaining: profiles.length,
  };
}

export function recordSwipe(
  targetId: string,
  direction: SwipeDirection
): SwipeResponse {
  const db = getDb();

  const runTransaction = db.transaction((): SwipeResponse => {
    const targetRow = db
      .prepare(
        `SELECT id, name, age, photo_url, bio, city, college, interests
         FROM profiles
         WHERE id = ? AND is_me = 0`
      )
      .get(targetId) as ProfileRow | undefined;

    if (!targetRow) {
      return { matched: false };
    }

    const now = new Date().toISOString();

    const swipeInsert = db
      .prepare(
        `INSERT OR IGNORE INTO swipes (actor_id, target_id, direction, created_at)
         VALUES (?, ?, ?, ?)`
      )
      .run(CURRENT_USER_ID, targetId, direction, now);

    if (swipeInsert.changes === 0) {
      return { matched: false };
    }

    if (direction !== "like") {
      return { matched: false };
    }

    // SOLE READ SITE of incoming_likes in the entire codebase.
    const reciprocal = db
      .prepare(
        "SELECT 1 AS ok FROM incoming_likes WHERE from_id = ? AND to_id = ?"
      )
      .get(targetId, CURRENT_USER_ID) as { ok: number } | undefined;

    if (!reciprocal) {
      return { matched: false };
    }

    const [userA, userB] = [CURRENT_USER_ID, targetId].sort();
    const matchId = `m_${userA}_${userB}`;

    db.prepare(
      `INSERT INTO matches (id, user_a, user_b, created_at)
       VALUES (?, ?, ?, ?)
       ON CONFLICT (user_a, user_b) DO NOTHING`
    ).run(matchId, userA, userB, now);

    const profile = toPublicProfile(targetRow);
    const myInterests = getCurrentUserInterests(db);
    const sharedInterests = computeSharedInterests(
      myInterests,
      profile.interests
    );

    const match: MatchRecord = {
      id: matchId,
      matchedAt: now,
      profile,
      sharedInterests,
    };

    return { matched: true, match };
  });

  return runTransaction();
}

export function getMatches(): MatchesResponse {
  const db = getDb();
  const myInterests = getCurrentUserInterests(db);

  const rows = db
    .prepare(
      `SELECT
         m.id AS match_id,
         m.created_at AS matched_at,
         p.id,
         p.name,
         p.age,
         p.photo_url,
         p.bio,
         p.city,
         p.college,
         p.interests
       FROM matches m
       INNER JOIN profiles p
         ON p.id = CASE
           WHEN m.user_a = ? THEN m.user_b
           ELSE m.user_a
         END
       WHERE (m.user_a = ? OR m.user_b = ?)
         AND p.is_me = 0
       ORDER BY m.created_at DESC, m.id DESC`
    )
    .all(CURRENT_USER_ID, CURRENT_USER_ID, CURRENT_USER_ID) as MatchJoinRow[];

  const matches: MatchRecord[] = rows.map((row) => {
    const profile = toPublicProfile(row);
    return {
      id: row.match_id,
      matchedAt: row.matched_at,
      profile,
      sharedInterests: computeSharedInterests(myInterests, profile.interests),
    };
  });

  return { matches };
}
