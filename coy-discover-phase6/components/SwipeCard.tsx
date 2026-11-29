"use client";

import { useCallback, useEffect, useRef } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from "framer-motion";
import type { PublicProfile, SwipeDirection } from "@/lib/types";

export interface ProgrammaticSwipe {
  dir: SwipeDirection;
  nonce: number;
}

interface SwipeCardProps {
  profile: PublicProfile;
  isTop: boolean;
  programmatic: ProgrammaticSwipe | null;
  onSwiped: (profile: PublicProfile, direction: SwipeDirection) => void;
  onDragStateChange?: (dragging: boolean) => void;
}

const COMMIT_OFFSET = 110;
const COMMIT_VELOCITY = 600;
const FLY_OFF_X = 720;
const FLY_OFF_DURATION = 0.28;

export default function SwipeCard({
  profile,
  isTop,
  programmatic,
  onSwiped,
  onDragStateChange,
}: SwipeCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const x = useMotionValue(0);
  const flyOpacity = useMotionValue(1);
  // Exact [-260, 0, 260] -> [-16, 0, 16] tilt during drag, gliding smoothly to +/-33 on fly-off
  const rotate = useTransform(x, [-720, -260, 0, 260, 720], [-33, -16, 0, 16, 33]);
  const likeStampOpacity = useTransform(x, [24, 110], [0, 1]);
  const nopeStampOpacity = useTransform(x, [-110, -24], [1, 0]);

  const decidedRef = useRef(false);
  const lastNonceRef = useRef<number | null>(null);

  const flyOff = useCallback(
    (dir: SwipeDirection) => {
      if (decidedRef.current) return;
      decidedRef.current = true;

      const targetX = dir === "like" ? FLY_OFF_X : -FLY_OFF_X;
      const duration = prefersReducedMotion ? 0.01 : FLY_OFF_DURATION;

      const xAnim = animate(x, targetX, { duration, ease: "easeOut" });
      const opacityAnim = animate(flyOpacity, 0, { duration, ease: "easeOut" });

      Promise.all([xAnim, opacityAnim]).then(() => {
        onSwiped(profile, dir);
      });
    },
    [flyOpacity, onSwiped, prefersReducedMotion, profile, x]
  );

  useEffect(() => {
    if (!isTop || !programmatic) return;
    if (lastNonceRef.current === programmatic.nonce) return;
    lastNonceRef.current = programmatic.nonce;
    flyOff(programmatic.dir);
  }, [flyOff, isTop, programmatic]);

  const handleDragStart = () => {
    onDragStateChange?.(true);
  };

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    onDragStateChange?.(false);
    if (decidedRef.current) return;

    const { offset, velocity } = info;
    if (offset.x > COMMIT_OFFSET || velocity.x > COMMIT_VELOCITY) {
      flyOff("like");
    } else if (offset.x < -COMMIT_OFFSET || velocity.x < -COMMIT_VELOCITY) {
      flyOff("pass");
    } else {
      animate(
        x,
        0,
        prefersReducedMotion
          ? { duration: 0.01 }
          : {
              type: "spring",
              stiffness: 500,
              damping: 34,
            }
      );
    }
  };

  return (
    <motion.div
      data-testid={isTop ? "swipe-card-top" : "swipe-card-peek"}
      data-profile-id={profile.id}
      className={`absolute inset-0 rounded-[28px] overflow-hidden border border-white/10 bg-[#14141e] shadow-[0_20px_50px_rgba(0,0,0,0.55)] select-none touch-none ${
        isTop ? "z-20 cursor-grab active:cursor-grabbing" : "z-10 pointer-events-none"
      }`}
      style={{
        x: isTop ? x : 0,
        rotate: isTop ? rotate : 0,
        opacity: isTop ? flyOpacity : 0.7,
        scale: isTop ? 1 : 0.94,
        y: isTop ? 0 : 12,
        willChange: isTop ? "transform, opacity" : "auto",
      }}
      drag={isTop ? "x" : false}
      dragElastic={0.7}
      dragMomentum={false}
      onDragStart={isTop ? handleDragStart : undefined}
      onDragEnd={isTop ? handleDragEnd : undefined}
    >
      {/* Portrait photo — plain <img> per spec */}
      <img
        src={profile.photoUrl}
        alt={`${profile.name}, ${profile.age}`}
        draggable={false}
        className="h-full w-full object-cover object-center pointer-events-none select-none"
      />

      {/* Bottom readability scrim */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08080c] via-[#08080c]/55 via-38% to-transparent"
        aria-hidden="true"
      />

      {/* LIKE stamp (top-left) */}
      {isTop && (
        <motion.div
          data-testid="stamp-like"
          style={{ opacity: likeStampOpacity }}
          className="pointer-events-none absolute top-7 left-6 -rotate-12 rounded-xl border-[3px] border-emerald-400 bg-emerald-500/15 px-4 py-1.5 backdrop-blur-[2px]"
          aria-hidden="true"
        >
          <span className="text-2xl font-extrabold tracking-[0.18em] text-emerald-300 drop-shadow">
            LIKE
          </span>
        </motion.div>
      )}

      {/* NOPE stamp (top-right) */}
      {isTop && (
        <motion.div
          data-testid="stamp-nope"
          style={{ opacity: nopeStampOpacity }}
          className="pointer-events-none absolute top-7 right-6 rotate-12 rounded-xl border-[3px] border-[#ff4d6d] bg-[#ff4d6d]/15 px-4 py-1.5 backdrop-blur-[2px]"
          aria-hidden="true"
        >
          <span className="text-2xl font-extrabold tracking-[0.18em] text-[#ff6b85] drop-shadow">
            NOPE
          </span>
        </motion.div>
      )}

      {/* Profile info footer */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 sm:p-5 space-y-2 overflow-hidden">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2 min-w-0">
            <h2 className="text-[22px] sm:text-2xl font-bold tracking-tight text-white truncate">
              {profile.name}
            </h2>
            <span className="text-lg sm:text-xl font-normal text-white/80 shrink-0">
              {profile.age}
            </span>
          </div>
          <p className="mt-0.5 text-xs font-medium text-white/70 truncate">
            {profile.college} · {profile.city}
          </p>
        </div>

        <p className="text-[13px] sm:text-[13.5px] leading-snug text-white/90 line-clamp-3 break-words">
          {profile.bio}
        </p>

        {profile.interests.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {profile.interests.map((interest) => (
              <span
                key={interest}
                className="max-w-full truncate rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 sm:py-1 text-[11px] font-medium text-white/90 backdrop-blur-sm"
              >
                {interest}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
