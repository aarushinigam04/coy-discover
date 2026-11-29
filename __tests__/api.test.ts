import fs from "fs";
import os from "os";
import path from "path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { GET as getFeedRoute } from "@/app/api/feed/route";
import { GET as getMatchesRoute } from "@/app/api/matches/route";
import { POST as postSwipeRoute } from "@/app/api/swipe/route";
import { CURRENT_USER_ID, getDb, SEEDED_LIKERS } from "@/lib/db";
import {
  PUBLIC_PROFILE_KEYS,
  type FeedResponse,
  type MatchesResponse,
  type PublicProfile,
  type SwipeResponse,
} from "@/lib/types";

const SEEDED_LIKER_SET = new Set<string>(SEEDED_LIKERS);
const usedTargets = new Set<string>();

let tempDir: string;
let originalDbPath: string | undefined;

function firstNonLiker(profiles: readonly PublicProfile[]): PublicProfile {
  const found = profiles.find(
    (p) => !SEEDED_LIKER_SET.has(p.id) && !usedTargets.has(p.id)
  );
  if (!found) {
    throw new Error("No unused non-liker profile available in feed");
  }
  usedTargets.add(found.id);
  return found;
}

function firstLiker(profiles: readonly PublicProfile[]): PublicProfile {
  const found = profiles.find(
    (p) => SEEDED_LIKER_SET.has(p.id) && !usedTargets.has(p.id)
  );
  if (!found) {
    throw new Error("No unused seeded liker profile available in feed");
  }
  usedTargets.add(found.id);
  return found;
}

function collectKeysRecursive(value: unknown, keys: string[] = []): string[] {
  if (Array.isArray(value)) {
    for (const item of value) {
      collectKeysRecursive(item, keys);
    }
  } else if (value !== null && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      keys.push(k);
      collectKeysRecursive(v, keys);
    }
  }
  return keys;
}

function makeSwipeRequest(rawBody: string): Request {
  return new Request("http://localhost:3000/api/swipe", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: rawBody,
  });
}

describe("Coy Discover API contract and privacy boundary", () => {
  beforeAll(() => {
    originalDbPath = process.env.COY_DB_PATH;
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "coy-api-test-"));
    process.env.COY_DB_PATH = path.join(tempDir, "test.db");
    getDb();
  });

  afterAll(() => {
    try {
      const db = getDb();
      if (db.open) {
        db.close();
      }
    } finally {
      if (originalDbPath === undefined) {
        delete process.env.COY_DB_PATH;
      } else {
        process.env.COY_DB_PATH = originalDbPath;
      }
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it("1. returns profiles from GET /api/feed with the exact 8-key allow-list", async () => {
    const res = await getFeedRoute();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");

    const data = (await res.json()) as FeedResponse;
    expect(data.profiles.length).toBe(32);
    expect(data.remaining).toBe(32);

    const expectedKeys = [...PUBLIC_PROFILE_KEYS].sort();
    for (const profile of data.profiles) {
      expect(Object.keys(profile).sort()).toEqual(expectedKeys);
      expect(typeof profile.id).toBe("string");
      expect(typeof profile.name).toBe("string");
      expect(typeof profile.age).toBe("number");
      expect(typeof profile.photoUrl).toBe("string");
      expect(typeof profile.bio).toBe("string");
      expect(typeof profile.city).toBe("string");
      expect(typeof profile.college).toBe("string");
      expect(Array.isArray(profile.interests)).toBe(true);
    }
  });

  it("2. contains no /like/i key anywhere in the GET /api/feed payload", async () => {
    const res = await getFeedRoute();
    const rawText = await res.text();
    const parsed: unknown = JSON.parse(rawText);

    const allKeys = collectKeysRecursive(parsed);
    const leakyKeys = allKeys.filter((k) => /like/i.test(k));
    expect(leakyKeys).toEqual([]);
    expect(/like/i.test(rawText)).toBe(false);
  });

  it("3. excludes a swiped profile from GET /api/feed and decrements remaining by 1", async () => {
    const before = (await (await getFeedRoute()).json()) as FeedResponse;
    const target = firstNonLiker(before.profiles);

    const swipeRes = await postSwipeRoute(
      makeSwipeRequest(JSON.stringify({ targetId: target.id, direction: "pass" }))
    );
    expect(swipeRes.status).toBe(200);

    const after = (await (await getFeedRoute()).json()) as FeedResponse;
    expect(after.remaining).toBe(before.remaining - 1);
    expect(after.profiles.some((p) => p.id === target.id)).toBe(false);
  });

  it("4. returns deeply equal and byte-identical bodies for a pass and a one-sided like", async () => {
    const feed = (await (await getFeedRoute()).json()) as FeedResponse;
    const passTarget = firstNonLiker(feed.profiles);
    const oneSidedTarget = firstNonLiker(feed.profiles);

    const passRes = await postSwipeRoute(
      makeSwipeRequest(
        JSON.stringify({ targetId: passTarget.id, direction: "pass" })
      )
    );
    const likeRes = await postSwipeRoute(
      makeSwipeRequest(
        JSON.stringify({ targetId: oneSidedTarget.id, direction: "like" })
      )
    );

    expect(passRes.status).toBe(200);
    expect(likeRes.status).toBe(200);

    const passText = await passRes.text();
    const likeText = await likeRes.text();
    expect(passText).toBe(likeText);
    expect(JSON.parse(passText)).toEqual({ matched: false });
    expect(JSON.parse(likeText)).toEqual(JSON.parse(passText));
  });

  it("5. creates a persisted mutual match that appears in GET /api/matches", async () => {
    const feed = (await (await getFeedRoute()).json()) as FeedResponse;
    const liker = firstLiker(feed.profiles);

    const swipeRes = await postSwipeRoute(
      makeSwipeRequest(JSON.stringify({ targetId: liker.id, direction: "like" }))
    );
    expect(swipeRes.status).toBe(200);

    const body = (await swipeRes.json()) as SwipeResponse;
    expect(body.matched).toBe(true);
    if (!body.matched) {
      throw new Error("Expected mutual match");
    }

    expect(body.match.profile.id).toBe(liker.id);
    expect(Object.keys(body.match.profile).sort()).toEqual(
      [...PUBLIC_PROFILE_KEYS].sort()
    );
    expect(Array.isArray(body.match.sharedInterests)).toBe(true);

    const matchesRes = await getMatchesRoute();
    expect(matchesRes.status).toBe(200);
    expect(matchesRes.headers.get("cache-control")).toBe("no-store");

    const matchesBody = (await matchesRes.json()) as MatchesResponse;
    const persisted = matchesBody.matches.find((m) => m.profile.id === liker.id);
    expect(persisted).toBeDefined();
    expect(persisted?.id).toBe(body.match.id);
  });

  it("6. never lists a one-sided like in GET /api/matches", async () => {
    const feed = (await (await getFeedRoute()).json()) as FeedResponse;
    const nonLiker = firstNonLiker(feed.profiles);

    const swipeRes = await postSwipeRoute(
      makeSwipeRequest(
        JSON.stringify({ targetId: nonLiker.id, direction: "like" })
      )
    );
    expect(swipeRes.status).toBe(200);
    expect(await swipeRes.json()).toEqual({ matched: false });

    const matchesBody = (await (await getMatchesRoute()).json()) as MatchesResponse;
    expect(matchesBody.matches.some((m) => m.profile.id === nonLiker.id)).toBe(
      false
    );
  });

  it("7. ignores duplicate swipes without creating a second swipe or match row", async () => {
    const feed = (await (await getFeedRoute()).json()) as FeedResponse;
    const liker = firstLiker(feed.profiles);

    const firstRes = await postSwipeRoute(
      makeSwipeRequest(JSON.stringify({ targetId: liker.id, direction: "like" }))
    );
    expect(firstRes.status).toBe(200);
    const firstBody = (await firstRes.json()) as SwipeResponse;
    expect(firstBody.matched).toBe(true);

    const secondRes = await postSwipeRoute(
      makeSwipeRequest(JSON.stringify({ targetId: liker.id, direction: "like" }))
    );
    expect(secondRes.status).toBe(200);
    expect(await secondRes.json()).toEqual({ matched: false });

    const db = getDb();
    const swipeCount = (
      db
        .prepare(
          "SELECT COUNT(*) AS c FROM swipes WHERE actor_id = ? AND target_id = ?"
        )
        .get(CURRENT_USER_ID, liker.id) as { c: number }
    ).c;
    const [userA, userB] = [CURRENT_USER_ID, liker.id].sort();
    const matchCount = (
      db
        .prepare(
          "SELECT COUNT(*) AS c FROM matches WHERE user_a = ? AND user_b = ?"
        )
        .get(userA, userB) as { c: number }
    ).c;

    expect(swipeCount).toBe(1);
    expect(matchCount).toBe(1);

    const matchesBody = (await (await getMatchesRoute()).json()) as MatchesResponse;
    expect(
      matchesBody.matches.filter((m) => m.profile.id === liker.id)
    ).toHaveLength(1);
  });

  it("8. returns 400 for malformed JSON or missing/invalid direction", async () => {
    const malformed = await postSwipeRoute(makeSwipeRequest("{not valid json"));
    expect(malformed.status).toBe(400);

    const missingDir = await postSwipeRoute(
      makeSwipeRequest(JSON.stringify({ targetId: "u01" }))
    );
    expect(missingDir.status).toBe(400);

    const badDir = await postSwipeRoute(
      makeSwipeRequest(JSON.stringify({ targetId: "u01", direction: "superlike" }))
    );
    expect(badDir.status).toBe(400);
  });

  it("9. returns { matched: false } with status 200 for an unknown targetId", async () => {
    const unknownId = "u999_does_not_exist";
    const res = await postSwipeRoute(
      makeSwipeRequest(JSON.stringify({ targetId: unknownId, direction: "like" }))
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ matched: false });

    const db = getDb();
    const written = (
      db
        .prepare(
          "SELECT COUNT(*) AS c FROM swipes WHERE actor_id = ? AND target_id = ?"
        )
        .get(CURRENT_USER_ID, unknownId) as { c: number }
    ).c;
    expect(written).toBe(0);
  });
});
