"use client";

import { useCallback, useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";
import DiscoverDeck from "@/components/DiscoverDeck";
import MatchesList from "@/components/MatchesList";
import MatchOverlay from "@/components/MatchOverlay";
import TabBar, { type TabId } from "@/components/TabBar";
import type { MatchesResponse, MatchRecord } from "@/lib/types";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<TabId>("discover");
  const [activeMatch, setActiveMatch] = useState<MatchRecord | null>(null);
  const [matchCount, setMatchCount] = useState<number>(0);
  const [badgeLoading, setBadgeLoading] = useState<boolean>(true);

  const refreshMatchCount = useCallback(async () => {
    try {
      const res = await fetch("/api/matches", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as MatchesResponse;
      setMatchCount(data.matches.length);
    } catch {
      // Badge count is non-blocking; retry on next tab switch or match event
    } finally {
      setBadgeLoading(false);
    }
  }, []);

  // Refresh the Matches badge count on mount and whenever the active tab changes
  useEffect(() => {
    refreshMatchCount();
  }, [activeTab, refreshMatchCount]);

  const handleMatch = useCallback(
    (match: MatchRecord) => {
      setActiveMatch(match);
      refreshMatchCount();
    },
    [refreshMatchCount]
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="h-[100dvh] w-full max-w-md mx-auto flex flex-col overflow-hidden bg-[#08080c] text-[#f5f5f7] sm:border-x sm:border-white/[0.06]">
        {activeTab !== "home" && (
          <header
            className="shrink-0 flex items-center justify-between px-5 pb-3 border-b border-white/[0.06]"
            style={{ paddingTop: "max(0.875rem, env(safe-area-inset-top))" }}
          >
            <div className="flex items-center gap-1.5">
              <span className="text-xl font-semibold tracking-tight text-white">
                coy
              </span>
              <span
                className="h-1.5 w-1.5 rounded-full bg-[#ff4d6d]"
                aria-hidden="true"
              />
            </div>
            <span className="text-xs font-medium uppercase tracking-[0.2em] text-white/45">
              {activeTab === "discover" ? "Discover" : "Matches"}
            </span>
          </header>
        )}

        <main className="flex-1 min-h-0 flex flex-col overflow-hidden">
          {activeTab === "home" && (
            <section
              id="panel-home"
              role="tabpanel"
              aria-labelledby="tab-home"
              className="flex-1 flex items-center justify-center"
            >
              <span className="text-xs font-medium tracking-[0.35em] uppercase text-white/20 select-none">
                HOME
              </span>
            </section>
          )}

          {activeTab === "discover" && (
            <section
              id="panel-discover"
              role="tabpanel"
              aria-labelledby="tab-discover"
              className="flex-1 min-h-0 flex flex-col overflow-hidden"
            >
              <DiscoverDeck
                onMatch={handleMatch}
                onReset={refreshMatchCount}
                keyboardDisabled={activeMatch !== null}
              />
            </section>
          )}

          {activeTab === "matches" && (
            <section
              id="panel-matches"
              role="tabpanel"
              aria-labelledby="tab-matches"
              className="flex-1 min-h-0 flex flex-col overflow-hidden"
            >
              <MatchesList
                onCountChange={(count) => {
                  setMatchCount(count);
                  setBadgeLoading(false);
                }}
                onGoDiscover={() => setActiveTab("discover")}
              />
            </section>
          )}
        </main>

        <TabBar
          activeTab={activeTab}
          onChange={setActiveTab}
          matchCount={matchCount}
          badgeLoading={badgeLoading}
        />

        {activeMatch && (
          <MatchOverlay
            match={activeMatch}
            onClose={() => setActiveMatch(null)}
          />
        )}
      </div>
    </MotionConfig>
  );
}
