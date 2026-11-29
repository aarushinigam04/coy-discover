"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { MatchRecord } from "@/lib/types";

const CURRENT_USER_AVATAR_URL =
  "https://randomuser.me/api/portraits/women/44.jpg";

interface MatchOverlayProps {
  match: MatchRecord;
  onClose: () => void;
}

export default function MatchOverlay({ match, onClose }: MatchOverlayProps) {
  const prefersReducedMotion = useReducedMotion();
  const [sayHiToast, setSayHiToast] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [onClose]);

  const handleSayHi = () => {
    setSayHiToast(
      `Chat isn't in this MVP — you'll be able to message ${match.profile.name} once chat launches.`
    );
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      setSayHiToast(null);
    }, 3500);
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-overlay-title"
      data-testid="match-overlay"
      initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#08080c]/92 backdrop-blur-lg p-6"
    >
      <motion.div
        initial={
          prefersReducedMotion
            ? { opacity: 1, scale: 1 }
            : { opacity: 0, scale: 0.92, y: 12 }
        }
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{
          duration: prefersReducedMotion ? 0.01 : 0.28,
          ease: "easeOut",
        }}
        className="relative w-full max-w-[340px] flex flex-col items-center text-center"
      >
        {/* Subtle rose ambient glow */}
        <div
          className="pointer-events-none absolute -top-8 h-40 w-40 rounded-full bg-[#ff4d6d]/25 blur-3xl"
          aria-hidden="true"
        />

        {/* Paired avatars + center heart */}
        <div className="relative flex items-center justify-center mb-7">
          <div className="h-24 w-24 rounded-full overflow-hidden border-2 border-white/25 bg-[#161622] shadow-2xl -mr-3">
            <img
              src={CURRENT_USER_AVATAR_URL}
              alt="You"
              className="h-full w-full object-cover"
            />
          </div>

          <div
            className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full bg-[#ff4d6d] text-white shadow-[0_0_24px_rgba(255,77,109,0.65)] ring-4 ring-[#08080c]"
            aria-hidden="true"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 20.5s-7.5-4.7-9.2-9.2C1.6 8.2 3.5 5 6.8 5c1.9 0 3.5 1 4.4 2.4L12 8.6l.8-1.2C13.7 6 15.3 5 17.2 5c3.3 0 5.2 3.2 4 6.3-1.7 4.5-9.2 9.2-9.2 9.2z" />
            </svg>
          </div>

          <div className="h-24 w-24 rounded-full overflow-hidden border-2 border-[#ff4d6d]/60 bg-[#161622] shadow-2xl -ml-3">
            <img
              src={match.profile.photoUrl}
              alt={match.profile.name}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        <h2
          id="match-overlay-title"
          className="text-3xl font-bold tracking-tight text-white"
        >
          It&apos;s a match!
        </h2>

        <p className="mt-2 text-sm text-white/75">
          You and{" "}
          <span className="font-semibold text-white">{match.profile.name}</span>{" "}
          liked each other.
        </p>

        {match.sharedInterests.length > 0 && (
          <div
            data-testid="match-shared-interests"
            className="mt-5 w-full space-y-2"
          >
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/45">
              You both like
            </p>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {match.sharedInterests.map((interest) => (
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

        {sayHiToast && (
          <div
            role="status"
            data-testid="match-say-hi-toast"
            className="mt-5 w-full rounded-2xl border border-white/15 bg-white/[0.08] px-4 py-2.5 text-xs leading-relaxed text-white/90"
          >
            {sayHiToast}
          </div>
        )}

        <div className="mt-7 w-full space-y-2.5">
          <button
            type="button"
            data-testid="match-btn-say-hi"
            onClick={handleSayHi}
            className="w-full rounded-full bg-[#ff4d6d] px-5 py-3 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(255,77,109,0.35)] transition-opacity hover:opacity-95 active:scale-[0.98]"
          >
            Say hi
          </button>

          <button
            type="button"
            data-testid="match-btn-keep-swiping"
            onClick={onClose}
            className="w-full rounded-full border border-white/15 bg-white/[0.05] px-5 py-3 text-sm font-medium text-white/85 transition-colors hover:bg-white/[0.1] active:scale-[0.98]"
          >
            Keep swiping
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
