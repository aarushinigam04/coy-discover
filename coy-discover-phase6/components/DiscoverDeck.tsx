"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import SwipeCard, { type ProgrammaticSwipe } from "@/components/SwipeCard";
import type {
  FeedResponse,
  MatchRecord,
  PublicProfile,
  SwipeDirection,
  SwipeResponse,
} from "@/lib/types";

interface DiscoverDeckProps {
  onMatch?: (match: MatchRecord) => void;
  onReset?: () => void;
  keyboardDisabled?: boolean;
}

export default function DiscoverDeck({
  onMatch,
  onReset,
  keyboardDisabled = false,
}: DiscoverDeckProps) {
  const [profiles, setProfiles] = useState<PublicProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [programmatic, setProgrammatic] = useState<ProgrammaticSwipe | null>(
    null
  );
  const [isBusy, setIsBusy] = useState(false);

  const busyRef = useRef(false);
  const draggingRef = useRef(false);
  const nonceRef = useRef(0);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const loadFeed = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/feed", { cache: "no-store" });
      if (!res.ok) {
        throw new Error(`Feed request failed (${res.status})`);
      }
      const data = (await res.json()) as FeedResponse;
      setProfiles(data.profiles);
    } catch {
      setError("Couldn't load profiles right now. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  const handleReset = useCallback(async () => {
    if (resetting) return;
    setResetting(true);
    try {
      const res = await fetch("/api/reset", {
        method: "POST",
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error(`Reset failed (${res.status})`);
      }
      onReset?.();
      await loadFeed();
    } catch {
      showToast("Couldn't reset the demo deck. Please try again.");
    } finally {
      setResetting(false);
    }
  }, [loadFeed, onReset, resetting, showToast]);

  const handleSwiped = useCallback(
    async (profile: PublicProfile, direction: SwipeDirection) => {
      busyRef.current = true;
      setIsBusy(true);
      setProgrammatic(null);

      // Optimistically remove the card immediately
      setProfiles((prev) => prev.filter((p) => p.id !== profile.id));

      try {
        const res = await fetch("/api/swipe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ targetId: profile.id, direction }),
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error(`Swipe failed (${res.status})`);
        }

        const data = (await res.json()) as SwipeResponse;
        if (data.matched && onMatch) {
          onMatch(data.match);
        }
      } catch {
        // Restore card to the head of the deck and notify the user
        setProfiles((prev) =>
          prev.some((p) => p.id === profile.id) ? prev : [profile, ...prev]
        );
        showToast("Couldn't save swipe. Check your connection and try again.");
      } finally {
        busyRef.current = false;
        setIsBusy(false);
      }
    },
    [onMatch, showToast]
  );

  const triggerProgrammatic = useCallback(
    (dir: SwipeDirection) => {
      if (
        loading ||
        error !== null ||
        profiles.length === 0 ||
        busyRef.current ||
        draggingRef.current
      ) {
        return;
      }
      busyRef.current = true;
      setIsBusy(true);
      nonceRef.current += 1;
      setProgrammatic({ dir, nonce: nonceRef.current });
    },
    [error, loading, profiles.length]
  );

  useEffect(() => {
    if (keyboardDisabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        triggerProgrammatic("pass");
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        triggerProgrammatic("like");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [keyboardDisabled, triggerProgrammatic]);

  const handleDragStateChange = useCallback((dragging: boolean) => {
    draggingRef.current = dragging;
  }, []);

  if (loading) {
    return (
      <div
        data-testid="deck-loading"
        className="flex-1 min-h-0 flex flex-col px-4 pt-3 pb-3"
      >
        <div className="flex-1 min-h-0 relative w-full rounded-[28px] bg-[#14141e] border border-white/[0.06] overflow-hidden animate-pulse">
          <div className="absolute inset-x-0 bottom-0 p-5 space-y-3">
            <div className="h-7 w-40 rounded-lg bg-white/10" />
            <div className="h-3.5 w-48 rounded-md bg-white/[0.07]" />
            <div className="space-y-1.5 pt-1">
              <div className="h-3.5 w-full rounded bg-white/[0.07]" />
              <div className="h-3.5 w-4/5 rounded bg-white/[0.07]" />
            </div>
            <div className="flex gap-2 pt-1">
              <div className="h-6 w-16 rounded-full bg-white/[0.08]" />
              <div className="h-6 w-20 rounded-full bg-white/[0.08]" />
              <div className="h-6 w-14 rounded-full bg-white/[0.08]" />
            </div>
          </div>
        </div>
        <div className="shrink-0 flex items-center justify-center gap-7 pt-4 pb-1">
          <div className="h-14 w-14 rounded-full bg-white/[0.06] animate-pulse" />
          <div className="h-14 w-14 rounded-full bg-white/[0.06] animate-pulse" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div
        data-testid="deck-error"
        className="flex-1 flex flex-col items-center justify-center px-6 text-center"
      >
        <div className="w-full max-w-[300px] rounded-3xl border border-white/10 bg-[#12121b] p-6 space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#ff4d6d]/15 text-[#ff4d6d]">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v5" />
              <path d="M12 16.5h.01" />
            </svg>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-white">
              Unable to load Discover
            </p>
            <p className="text-xs leading-relaxed text-white/55">{error}</p>
          </div>
          <button
            type="button"
            onClick={loadFeed}
            className="w-full rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-[#08080c] transition-opacity hover:opacity-90 active:scale-[0.98]"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (profiles.length === 0) {
    return (
      <div
        data-testid="deck-empty"
        className="relative flex-1 flex flex-col items-center justify-center px-6 text-center"
      >
        {toast && (
          <div
            role="status"
            data-testid="deck-toast"
            className="absolute top-3 inset-x-4 z-30 flex items-center justify-between gap-3 rounded-2xl border border-[#ff4d6d]/35 bg-[#1b1218]/95 px-4 py-3 text-left text-xs text-white shadow-lg backdrop-blur-md"
          >
            <span>{toast}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="shrink-0 text-white/60 hover:text-white"
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        )}

        <div className="w-full max-w-[310px] rounded-3xl border border-white/10 bg-[#12121b] p-7 space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/[0.05] text-[#ff4d6d]">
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
              <rect x="4" y="4" width="13" height="16" rx="2.5" />
              <path d="M17 7h1.5A2.5 2.5 0 0 1 21 9.5v9A2.5 2.5 0 0 1 18.5 21H10" />
            </svg>
          </div>
          <div className="space-y-1.5">
            <h2 className="text-base font-semibold text-white">
              You&apos;ve seen everyone for now
            </h2>
            <p className="text-xs leading-relaxed text-white/55">
              Every swipe is saved — profiles you pass or like won&apos;t come back
              until you reset the demo deck.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            disabled={resetting}
            className="w-full rounded-full bg-[#ff4d6d] px-5 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-95 active:scale-[0.98] disabled:opacity-50"
          >
            {resetting ? "Resetting deck..." : "Reset demo deck"}
          </button>
        </div>
      </div>
    );
  }

  const topProfile = profiles[0];
  const peekProfile = profiles[1] ?? null;

  return (
    <div className="relative flex-1 min-h-0 flex flex-col px-4 pt-3 pb-3">
      {/* Failure toast */}
      {toast && (
        <div
          role="alert"
          data-testid="deck-toast"
          className="absolute top-3 inset-x-4 z-40 flex items-center justify-between gap-3 rounded-2xl border border-[#ff4d6d]/40 bg-[#1e1218]/95 px-4 py-3 text-xs text-white shadow-xl backdrop-blur-md"
        >
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="shrink-0 text-white/60 hover:text-white"
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      )}

      {/* Card stack stage: peeking card behind + interactive top card */}
      <div className="relative flex-1 min-h-0 w-full">
        {peekProfile && (
          <SwipeCard
            key={peekProfile.id}
            profile={peekProfile}
            isTop={false}
            programmatic={null}
            onSwiped={handleSwiped}
          />
        )}
        <SwipeCard
          key={topProfile.id}
          profile={topProfile}
          isTop={true}
          programmatic={programmatic}
          onSwiped={handleSwiped}
          onDragStateChange={handleDragStateChange}
        />
      </div>

      {/* Action buttons + remaining counter */}
      <div className="shrink-0 flex flex-col items-center pt-3 sm:pt-4 pb-1">
        <div className="flex items-center justify-center gap-7 sm:gap-8">
          <button
            type="button"
            data-testid="btn-pass"
            aria-label="Pass"
            disabled={isBusy}
            onClick={() => triggerProgrammatic("pass")}
            className="flex h-[52px] w-[52px] sm:h-14 sm:w-14 items-center justify-center rounded-full border border-white/15 bg-[#14141e] text-[#ff6b85] shadow-lg transition-transform hover:scale-105 hover:border-[#ff4d6d]/50 active:scale-95 disabled:opacity-50"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6L6 18" />
              <path d="M6 6l12 12" />
            </svg>
          </button>

          <button
            type="button"
            data-testid="btn-like"
            aria-label="Like"
            disabled={isBusy}
            onClick={() => triggerProgrammatic("like")}
            className="flex h-[52px] w-[52px] sm:h-14 sm:w-14 items-center justify-center rounded-full border border-emerald-400/25 bg-[#14141e] text-emerald-400 shadow-lg transition-transform hover:scale-105 hover:border-emerald-400/60 active:scale-95 disabled:opacity-50"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 20.5s-7.5-4.7-9.2-9.2C1.6 8.2 3.5 5 6.8 5c1.9 0 3.5 1 4.4 2.4L12 8.6l.8-1.2C13.7 6 15.3 5 17.2 5c3.3 0 5.2 3.2 4 6.3-1.7 4.5-9.2 9.2-9.2 9.2z" />
            </svg>
          </button>
        </div>

        <p
          data-testid="deck-remaining"
          className="mt-2 text-[11px] tracking-wide text-white/35"
        >
          {profiles.length} remaining · ← pass · like →
        </p>
      </div>
    </div>
  );
}
