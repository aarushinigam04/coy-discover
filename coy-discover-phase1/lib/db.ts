import fs from "fs";
import path from "path";
import Database from "better-sqlite3";

export const CURRENT_USER_ID = "me" as const;

export interface SeedProfile {
  id: string;
  name: string;
  age: number;
  photoUrl: string;
  bio: string;
  city: string;
  college: string;
  interests: string[];
  isMe: 0 | 1;
}

export const CURRENT_USER_PROFILE: SeedProfile = {
  id: CURRENT_USER_ID,
  name: "Aarushi",
  age: 22,
  photoUrl: "https://randomuser.me/api/portraits/women/44.jpg",
  bio: "Late-night filter coffee, quiet bookstores, and spontaneous weekend drives.",
  city: "Lucknow",
  college: "IIIT Lucknow",
  interests: ["chai runs", "films", "indie music", "badminton", "street food"],
  isMe: 1,
};

export const SEED_DECK_PROFILES: readonly SeedProfile[] = [
  {
    id: "u01",
    name: "Aarav",
    age: 23,
    photoUrl: "https://randomuser.me/api/portraits/men/11.jpg",
    bio: "Third-floor library person. Will argue about Nolan for free.",
    city: "Prayagraj",
    college: "IIT BHU",
    interests: ["films", "sci-fi novels", "chai runs"],
    isMe: 0,
  },
  {
    id: "u02",
    name: "Ananya",
    age: 22,
    photoUrl: "https://randomuser.me/api/portraits/women/12.jpg",
    bio: "Trying to keep three pothos alive while finishing my thesis on urban transit.",
    city: "Bengaluru",
    college: "Christ University",
    interests: ["houseplants", "sketching", "filter coffee", "indie music"],
    isMe: 0,
  },
  {
    id: "u03",
    name: "Kabir",
    age: 24,
    photoUrl: "https://randomuser.me/api/portraits/men/15.jpg",
    bio: "Weekend badminton regular and unapologetic momos snob. Ask me for the best tapri near campus.",
    city: "Delhi",
    college: "IIT Delhi",
    interests: ["badminton", "street food", "chai runs", "stand-up comedy"],
    isMe: 0,
  },
  {
    id: "u04",
    name: "Meera",
    age: 21,
    photoUrl: "https://randomuser.me/api/portraits/women/18.jpg",
    bio: "Collects postcards from train stations I barely stepped out of.",
    city: "Pune",
    college: "COEP Pune",
    interests: ["rail travel", "photography", "journaling"],
    isMe: 0,
  },
  {
    id: "u05",
    name: "Rohan",
    age: 25,
    photoUrl: "https://randomuser.me/api/portraits/men/22.jpg",
    bio: "Built a mechanical keyboard last month and now I have opinions about switches.",
    city: "Hyderabad",
    college: "IIIT Hyderabad",
    interests: ["keyboards", "chess", "cycling", "podcasts"],
    isMe: 0,
  },
  {
    id: "u06",
    name: "Diya",
    age: 23,
    photoUrl: "https://randomuser.me/api/portraits/women/24.jpg",
    bio: "Rewatching old Hindi cinema on rainy Sundays and rating every soundtrack out of ten.",
    city: "Mumbai",
    college: "NMIMS Mumbai",
    interests: ["films", "indie music", "baking", "thrift shopping"],
    isMe: 0,
  },
  {
    id: "u07",
    name: "Vikram",
    age: 26,
    photoUrl: "https://randomuser.me/api/portraits/men/27.jpg",
    bio: "Running a 10K slowly so I can justify two plates of chole bhature afterwards.",
    city: "Chandigarh",
    college: "PEC Chandigarh",
    interests: ["running", "street food", "cricket", "road trips"],
    isMe: 0,
  },
  {
    id: "u08",
    name: "Ishita",
    age: 22,
    photoUrl: "https://randomuser.me/api/portraits/women/29.jpg",
    bio: "Architecture student who judges cafes entirely by their ceiling height and lighting.",
    city: "Ahmedabad",
    college: "CEPT University",
    interests: ["architecture", "espresso", "museums", "ceramics"],
    isMe: 0,
  },
  {
    id: "u09",
    name: "Siddharth",
    age: 24,
    photoUrl: "https://randomuser.me/api/portraits/men/31.jpg",
    bio: "Guitarist in a band that has practised four times and still has no name.",
    city: "Kolkata",
    college: "Jadavpur University",
    interests: ["guitar", "indie music", "football", "vinyl records"],
    isMe: 0,
  },
  {
    id: "u10",
    name: "Naina",
    age: 23,
    photoUrl: "https://randomuser.me/api/portraits/women/33.jpg",
    bio: "Always down for 2 AM chai runs, terrible puns, and fiercely competitive Uno.",
    city: "Lucknow",
    college: "IIM Lucknow",
    interests: ["chai runs", "board games", "films", "poetry"],
    isMe: 0,
  },
  {
    id: "u11",
    name: "Arjun",
    age: 27,
    photoUrl: "https://randomuser.me/api/portraits/men/36.jpg",
    bio: "Former hostel mess secretary; I can still cook dal tadka for twelve people without measuring.",
    city: "Jaipur",
    college: "MNIT Jaipur",
    interests: ["cooking", "trekking", "documentaries", "astronomy"],
    isMe: 0,
  },
  {
    id: "u12",
    name: "Kavya",
    age: 21,
    photoUrl: "https://randomuser.me/api/portraits/women/38.jpg",
    bio: "Reads two chapters of a novel, skips to the back to check the mood, then starts over.",
    city: "Chennai",
    college: "IIT Madras",
    interests: ["fiction", "classical dance", "filter coffee", "crosswords"],
    isMe: 0,
  },
  {
    id: "u13",
    name: "Dev",
    age: 24,
    photoUrl: "https://randomuser.me/api/portraits/men/41.jpg",
    bio: "Half my camera roll is stray dogs I met on evening walks and named immediately.",
    city: "Indore",
    college: "IIM Indore",
    interests: ["dogs", "film photography", "swimming", "podcasts"],
    isMe: 0,
  },
  {
    id: "u14",
    name: "Riya",
    age: 22,
    photoUrl: "https://randomuser.me/api/portraits/women/47.jpg",
    bio: "Obsessed with indie playlists, monsoon drives, and finding the crispiest dosa in town.",
    city: "Bengaluru",
    college: "IISc Bengaluru",
    interests: ["indie music", "street food", "cycling", "stargazing"],
    isMe: 0,
  },
  {
    id: "u15",
    name: "Pranav",
    age: 25,
    photoUrl: "https://randomuser.me/api/portraits/men/45.jpg",
    bio: "Will gladly spend an hour explaining why Test cricket is superior to every other sport.",
    city: "Nagpur",
    college: "VNIT Nagpur",
    interests: ["cricket", "history", "table tennis"],
    isMe: 0,
  },
  {
    id: "u16",
    name: "Tara",
    age: 24,
    photoUrl: "https://randomuser.me/api/portraits/women/50.jpg",
    bio: "Textile design grad turning old sarees into jackets and hoarding vintage brass earrings.",
    city: "Delhi",
    college: "NIFT Delhi",
    interests: ["fashion", "handloom", "art galleries", "chai runs"],
    isMe: 0,
  },
  {
    id: "u17",
    name: "Neel",
    age: 23,
    photoUrl: "https://randomuser.me/api/portraits/men/52.jpg",
    bio: "Night owl who peaks after midnight and makes questionable Maggi experiments.",
    city: "Noida",
    college: "JIIT Noida",
    interests: ["coding", "anime", "late-night drives", "gaming"],
    isMe: 0,
  },
  {
    id: "u18",
    name: "Sanya",
    age: 25,
    photoUrl: "https://randomuser.me/api/portraits/women/54.jpg",
    bio: "Pottery beginner making slightly lopsided mugs for everyone I care about.",
    city: "Pune",
    college: "Symbiosis Pune",
    interests: ["pottery", "hiking", "documentaries"],
    isMe: 0,
  },
  {
    id: "u19",
    name: "Aditya",
    age: 26,
    photoUrl: "https://randomuser.me/api/portraits/men/56.jpg",
    bio: "Product designer by day, amateur sourdough baker fighting humidity by night.",
    city: "Mumbai",
    college: "IIT Bombay",
    interests: ["typography", "sourdough", "squash", "films"],
    isMe: 0,
  },
  {
    id: "u20",
    name: "Shruti",
    age: 22,
    photoUrl: "https://randomuser.me/api/portraits/women/58.jpg",
    bio: "Always has an opinion on the best bookstore in any city we visit.",
    city: "Delhi",
    college: "St. Stephen's College",
    interests: ["bookstores", "theatre", "essays", "cold brew"],
    isMe: 0,
  },
  {
    id: "u21",
    name: "Karan",
    age: 24,
    photoUrl: "https://randomuser.me/api/portraits/men/60.jpg",
    bio: "Can beat you at badminton, lose gracefully at Catan, and still bring snacks for both.",
    city: "Gurugram",
    college: "BITS Pilani",
    interests: ["badminton", "board games", "street food", "travel"],
    isMe: 0,
  },
  {
    id: "u22",
    name: "Aisha",
    age: 23,
    photoUrl: "https://randomuser.me/api/portraits/women/62.jpg",
    bio: "Writes short scripts on metro commutes and eavesdrops strictly for character research.",
    city: "Kolkata",
    college: "Presidency University",
    interests: ["screenwriting", "films", "old cafes", "jazz"],
    isMe: 0,
  },
  {
    id: "u23",
    name: "Varun",
    age: 25,
    photoUrl: "https://randomuser.me/api/portraits/men/64.jpg",
    bio: "Spent last winter trekking in Uttarakhand and now every weekend plan involves hills.",
    city: "Dehradun",
    college: "IIT Roorkee",
    interests: ["trekking", "camping", "landscape photo", "acoustic guitar"],
    isMe: 0,
  },
  {
    id: "u24",
    name: "Neha",
    age: 21,
    photoUrl: "https://randomuser.me/api/portraits/women/66.jpg",
    bio: "Econometrics student who still flips a coin to pick dinner every single Friday.",
    city: "Delhi",
    college: "SRCC",
    interests: ["podcasts", "pilates", "chai runs", "thrillers"],
    isMe: 0,
  },
  {
    id: "u25",
    name: "Rishabh",
    age: 26,
    photoUrl: "https://randomuser.me/api/portraits/men/68.jpg",
    bio: "Collector of regional snacks, obscure Tamil cinema recs, and mildly sarcastic T-shirts.",
    city: "Hyderabad",
    college: "NIT Warangal",
    interests: ["films", "street food", "chai runs", "basketball"],
    isMe: 0,
  },
  {
    id: "u26",
    name: "Pooja",
    age: 24,
    photoUrl: "https://randomuser.me/api/portraits/women/70.jpg",
    bio: "Learning Malayalam one song lyric at a time while living dangerously close to the beach.",
    city: "Kochi",
    college: "CUSAT Kochi",
    interests: ["languages", "kayaking", "seafood", "indie music"],
    isMe: 0,
  },
  {
    id: "u27",
    name: "Harsh",
    age: 22,
    photoUrl: "https://randomuser.me/api/portraits/men/72.jpg",
    bio: "Robotics lab survivor. Mostly powered by ginger chai and lo-fi beats.",
    city: "Vellore",
    college: "VIT Vellore",
    interests: ["robotics", "f1", "lo-fi", "table tennis"],
    isMe: 0,
  },
  {
    id: "u28",
    name: "Tanvi",
    age: 23,
    photoUrl: "https://randomuser.me/api/portraits/women/74.jpg",
    bio: "If there is live acoustic music, fairy lights, and hot kulhad chai nearby, I am already there.",
    city: "Jaipur",
    college: "Ashoka University",
    interests: ["indie music", "chai runs", "badminton", "sketching", "films"],
    isMe: 0,
  },
  {
    id: "u29",
    name: "Yash",
    age: 27,
    photoUrl: "https://randomuser.me/api/portraits/men/76.jpg",
    bio: "Restoring an old Royal Enfield one Sunday afternoon and three YouTube tutorials at a time.",
    city: "Surat",
    college: "SVNIT Surat",
    interests: ["motorcycles", "road trips", "rock music"],
    isMe: 0,
  },
  {
    id: "u30",
    name: "Zoya",
    age: 25,
    photoUrl: "https://randomuser.me/api/portraits/women/78.jpg",
    bio: "Food writer hunting down century-old bakeries, kebabs, and family-run sweet shops across North India.",
    city: "Lucknow",
    college: "Aligarh Muslim University",
    interests: ["food writing", "street food", "heritage walks", "photography"],
    isMe: 0,
  },
  {
    id: "u31",
    name: "Nikhil",
    age: 24,
    photoUrl: "https://randomuser.me/api/portraits/men/80.jpg",
    bio: "Film club projectionist who believes every good conversation starts over cutting chai.",
    city: "Tiruchirappalli",
    college: "NIT Trichy",
    interests: ["films", "chai runs", "chess", "cycling"],
    isMe: 0,
  },
  {
    id: "u32",
    name: "Simran",
    age: 22,
    photoUrl: "https://randomuser.me/api/portraits/women/82.jpg",
    bio: "Bhangra team alumnus, matcha convert, and eternal optimist about monsoon traffic.",
    city: "Manipal",
    college: "MIT Manipal",
    interests: ["dance", "matcha", "beach walks", "podcasts"],
    isMe: 0,
  },
] as const;

// Nine deck profiles that already like CURRENT_USER_ID ("me"), spread through the deck
// so a demo produces matches mid-deck rather than on the very first card.
export const SEEDED_LIKERS = [
  "u03",
  "u06",
  "u10",
  "u14",
  "u18",
  "u21",
  "u25",
  "u28",
  "u31",
] as const;

type GlobalWithCoyDb = typeof globalThis & {
  __coyDb?: Database.Database;
  __coyDbPath?: string;
};

function resolveDbPath(): string {
  const configured = process.env.COY_DB_PATH?.trim();
  if (configured) {
    return path.resolve(configured);
  }
  return path.join(process.cwd(), "coy.db");
}

export function migrate(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      age INTEGER NOT NULL,
      photo_url TEXT NOT NULL,
      bio TEXT NOT NULL,
      city TEXT NOT NULL,
      college TEXT NOT NULL,
      interests TEXT NOT NULL,
      is_me INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS swipes (
      actor_id TEXT NOT NULL,
      target_id TEXT NOT NULL,
      direction TEXT NOT NULL CHECK (direction IN ('like', 'pass')),
      created_at TEXT NOT NULL,
      PRIMARY KEY (actor_id, target_id)
    );

    CREATE TABLE IF NOT EXISTS matches (
      id TEXT PRIMARY KEY,
      user_a TEXT NOT NULL,
      user_b TEXT NOT NULL,
      created_at TEXT NOT NULL,
      UNIQUE (user_a, user_b)
    );

    -- PRIVACY BOUNDARY: incoming_likes holds seeded one-sided likes toward the current user.
    -- It is read in EXACTLY ONE place — the reciprocity check inside POST /api/swipe — and
    -- is never serialised, joined into feed/matches queries, or exposed in counts/sort order.
    CREATE TABLE IF NOT EXISTS incoming_likes (
      from_id TEXT NOT NULL,
      to_id TEXT NOT NULL,
      created_at TEXT NOT NULL,
      PRIMARY KEY (from_id, to_id)
    );
  `);
}

export function seed(db: Database.Database): void {
  const existing = db
    .prepare("SELECT COUNT(*) AS count FROM profiles")
    .get() as { count: number };

  if (existing.count > 0) {
    return;
  }

  const insertProfile = db.prepare(`
    INSERT INTO profiles (id, name, age, photo_url, bio, city, college, interests, is_me)
    VALUES (@id, @name, @age, @photoUrl, @bio, @city, @college, @interests, @isMe)
  `);

  const insertIncomingLike = db.prepare(`
    INSERT INTO incoming_likes (from_id, to_id, created_at)
    VALUES (?, ?, ?)
  `);

  const now = new Date().toISOString();

  const runSeed = db.transaction(() => {
    const allProfiles: readonly SeedProfile[] = [
      CURRENT_USER_PROFILE,
      ...SEED_DECK_PROFILES,
    ];

    for (const profile of allProfiles) {
      insertProfile.run({
        id: profile.id,
        name: profile.name,
        age: profile.age,
        photoUrl: profile.photoUrl,
        bio: profile.bio,
        city: profile.city,
        college: profile.college,
        interests: JSON.stringify(profile.interests),
        isMe: profile.isMe,
      });
    }

    for (const likerId of SEEDED_LIKERS) {
      insertIncomingLike.run(likerId, CURRENT_USER_ID, now);
    }
  });

  runSeed();
}

export function getDb(): Database.Database {
  const dbPath = resolveDbPath();
  const g = globalThis as GlobalWithCoyDb;

  if (g.__coyDb && g.__coyDb.open && g.__coyDbPath === dbPath) {
    return g.__coyDb;
  }

  if (g.__coyDb && g.__coyDb.open) {
    g.__coyDb.close();
  }

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  migrate(db);
  seed(db);

  g.__coyDb = db;
  g.__coyDbPath = dbPath;

  return db;
}

export function resetDemo(dbInstance?: Database.Database): {
  ok: true;
  seededLikes: number;
  profiles: number;
} {
  const db = dbInstance ?? getDb();

  const runReset = db.transaction(() => {
    db.prepare("DELETE FROM swipes").run();
    db.prepare("DELETE FROM matches").run();
    db.prepare("DELETE FROM incoming_likes").run();
    db.prepare("DELETE FROM profiles").run();
    seed(db);
  });

  runReset();

  return {
    ok: true,
    seededLikes: SEEDED_LIKERS.length,
    profiles: SEED_DECK_PROFILES.length,
  };
}
