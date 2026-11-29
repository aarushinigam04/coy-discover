export const PUBLIC_PROFILE_KEYS = [
  "id",
  "name",
  "age",
  "photoUrl",
  "bio",
  "city",
  "college",
  "interests",
] as const;

export interface PublicProfile {
  id: string;
  name: string;
  age: number;
  photoUrl: string;
  bio: string;
  city: string;
  college: string;
  interests: string[];
}

export type SwipeDirection = "like" | "pass";

export interface MatchRecord {
  id: string;
  matchedAt: string;
  profile: PublicProfile;
  sharedInterests: string[];
}

export interface FeedResponse {
  profiles: PublicProfile[];
  remaining: number;
}

export type SwipeResponse =
  | { matched: false }
  | { matched: true; match: MatchRecord };

export interface MatchesResponse {
  matches: MatchRecord[];
}

export interface ResetResponse {
  ok: true;
  seededLikes: number;
  profiles: number;
}
