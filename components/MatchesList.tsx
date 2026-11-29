"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { MatchesResponse, MatchRecord } from "@/lib/types";

interface MatchesListProps {
  onCountChange?: (count: number) => void;
  onGoDiscover?: () => void;
}

function formatRelativeTime(isoString: string, lowercase = false): string {
  const timestamp = Date.parse(isoString);
  if (Number.isNaN(timestamp)) {
    return lowercase ? "recently" : "Recently";
  }

  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSeconds < 45) return lowercase ? "just now" : "Just now";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return lowercase ? "yesterday" : "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;

  return new Date(timestamp).toLocaleDateString("en-IN", {
    month: "short",
    day: "numeric",
  });
}

export default function MatchesList({
  onCountChange,
  onGoDiscover,
}: MatchesListProps) {
  const prefersReducedMotion = useReducedMotion();
  const [matches, setMatches] = useState<MatchRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<MatchRecord | null>(null);
  const [sheetToast, setSheetToast] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadMatches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/matches", { cache: "no-store" });
      if (!res.ok) {
        throw new Error(`Matches fetch failed (${res.status})`);
      }
      const data = (await res.json()) as MatchesResponse;
      setMatches(data.matches);
      onCountChange?.(data.matches.length);
    } catch {
      setError("Couldn't load your matches right now. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [onCountChange]);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  useEffect(() => {
    if (!selectedMatch) {
      setSheetToast(null);
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setSelectedMatch(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedMatch]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleSheetSayHi = (name: string) => {
    setSheetToast(
      `Chat isn't in this MVP — messaging with ${name} is coming next.`
    );
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setSheetToast(null);
    }, 3500);
  };

  if (loading) {
    return (
      <div
        data-testid="matches-loading"
        className="flex-1 min-h-0 overflow-y-auto px-4 py-4"
      >
        <div className="h-3.5 w-28 rounded bg-white/[0.07] animate-pulse mb-3" />
        <div className="grid grid-cols-2 gap-3">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="aspect-[3/4] rounded-2xl border border-white/[0.06] bg-[#14141e] animate-pulse relative overflow-hidden"
            >
              <div className="absolute inset-x-0 bottom-0 p-3 space-y-1.5">
                <div className="h-4 w-24 rounded bg-white/10" />
                <div className="h-3 w-16 rounded bg-white/[0.06]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        data-testid="matches-error"
        className="flex-1 flex flex-col items-center justify-center px-6 text-center"
      >
        <div className="w-full max-w-[300px] rounded-3xl border border-white/10 bg-[#12121b] p-6 space-y-4">
          <p className="text-sm font-semibold text-white">
            Unable to load matches
          </p>
          <p className="text-xs leading-relaxed text-white/55">{error}</p>
          <button
            type="button"
            onClick={loadMatches}
            className="w-full rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-[#08080c] transition-opacity hover:opacity-90"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <div
        data-testid="matches-empty"
        className="flex-1 flex flex-col items-center justify-center px-6 text-center"
      >
        <div className="w-full max-w-[310px] rounded-3xl border border-white/10 bg-[#12121b] p-7 space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#ff4d6d]/12 text-[#ff4d6d]">
            <svg
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 20.5s-7.5-4.7-9.2-9.2C1.6 8.2 3.5 5 6.8 5c1.9 0 3.5 1 4.4 2.4L12 8.6l.8-1.2C13.7 6 15.3 5 17.2 5c3.3 0 5.2 3.2 4 6.3-1.7 4.5-9.2 9.2-9.2 9.2z" />
            </svg>
          </div>
          <div className="space-y-1.5">
            <h2 className="text-base font-semibold text-white">
              No matches yet
            </h2>
            <p className="text-xs leading-relaxed text-white/55">
              Coy keeps every like private until it&apos;s mutual. Nobody learns
              who liked them unless both of you swipe right.
            </p>
          </div>
          {onGoDiscover && (
            <button
              type="button"
              onClick={onGoDiscover}
              className="w-full rounded-full bg-[#ff4d6d] px-5 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-95"
            >
              Back to Discover
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4">
        <p className="mb-3 text-xs font-medium text-white/45">
          {matches.length} mutual {matches.length === 1 ? "match" : "matches"}
        </p>

        <div data-testid="matches-grid" className="grid grid-cols-2 gap-3 pb-4">
          {matches.map((match) => (
            <button
              key={match.id}
              type="button"
              data-testid={`match-card-${match.profile.id}`}
              onClick={() => setSelectedMatch(match)}
              className="group relative aspect-[3/4] w-full rounded-2xl overflow-hidden border border-white/10 bg-[#14141e] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff4d6d]"
            >
              <img
                src={match.profile.photoUrl}
                alt={`${match.profile.name}, ${match.profile.age}`}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08080c] via-[#08080c]/30 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 p-3">
                <p className="text-sm font-semibold text-white truncate">
                  {match.profile.name},{" "}
                  <span className="font-normal text-white/80">
                    {match.profile.age}
                  </span>
                </p>
                <p className="mt-0.5 text-[11px] text-white/65 truncate">
                  Matched {formatRelativeTime(match.matchedAt, true)}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Match detail bottom sheet */}
      {selectedMatch && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="match-sheet-title"
          data-testid="match-detail-sheet"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm"
          onClick={() => setSelectedMatch(null)}
        >
          <motion.div
            initial={prefersReducedMotion ? { y: 0 } : { y: "100%" }}
            animate={{ y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.24,
              ease: "easeOut",
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[85dvh] flex flex-col overflow-hidden rounded-t-3xl border-t border-x border-white/10 bg-[#111119] shadow-2xl"
            style={{
              paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))",
            }}
          >
            <div className="relative h-60 w-full shrink-0 bg-[#181824]">
              <img
                src={selectedMatch.profile.photoUrl}
                alt={`${selectedMatch.profile.name}, ${selectedMatch.profile.age}`}
                className="h-full w-full object-cover"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111119] via-transparent to-black/30"
                aria-hidden="true"
              />
              <button
                type="button"
                data-testid="match-sheet-close"
                onClick={() => setSelectedMatch(null)}
                aria-label="Close match details"
                className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white/90 backdrop-blur-md hover:bg-black/75"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto px-5 pt-3 pb-2 space-y-4">
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3
                    id="match-sheet-title"
                    className="text-2xl font-bold text-white truncate"
                  >
                    {selectedMatch.profile.name}{" "}
                    <span className="font-normal text-white/75">
                      {selectedMatch.profile.age}
                    </span>
                  </h3>
                  <span className="shrink-0 text-xs text-white/50">
                    {formatRelativeTime(selectedMatch.matchedAt)}
                  </span>
                </div>
                <p className="mt-0.5 text-xs font-medium text-white/65">
                  {selectedMatch.profile.college} · {selectedMatch.profile.city}
                </p>
              </div>

              <p className="text-sm leading-relaxed text-white/85">
                {selectedMatch.profile.bio}
              </p>

              {selectedMatch.sharedInterests.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#ff8aa1]">
                    Shared interests
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedMatch.sharedInterests.map((interest) => (
                      <span
                        key={interest}
                        className="rounded-full border border-[#ff4d6d]/40 bg-[#ff4d6d]/15 px-3 py-1 text-xs font-medium text-[#ff9bb0]"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/45">
                  Interests
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedMatch.profile.interests.map((interest) => (
                    <span
                      key={interest}
                      className="rounded-full border border-white/12 bg-white/[0.06] px-3 py-1 text-xs text-white/80"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>

              {sheetToast && (
                <div
                  role="status"
                  className="rounded-2xl border border-white/12 bg-white/[0.06] px-3.5 py-2.5 text-xs text-white/85"
                >
                  {sheetToast}
                </div>
              )}

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => handleSheetSayHi(selectedMatch.profile.name)}
                  className="w-full rounded-full bg-[#ff4d6d] px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-95"
                >
                  Say hi
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
