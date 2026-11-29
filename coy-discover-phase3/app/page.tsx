"use client";

import { useState } from "react";
import TabBar, { type TabId } from "@/components/TabBar";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<TabId>("discover");

  return (
    <div className="h-[100dvh] w-full max-w-md mx-auto flex flex-col overflow-hidden bg-[#08080c] text-[#f5f5f7] sm:border-x sm:border-white/[0.06]">
      {activeTab !== "home" && (
        <header className="shrink-0 flex items-center justify-between px-5 pt-4 pb-3 border-b border-white/[0.06]">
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
            className="flex-1 flex flex-col items-center justify-center px-6 text-center"
          >
            <div className="w-full max-w-[300px] aspect-[3/4] rounded-3xl border border-dashed border-white/15 bg-white/[0.02] flex flex-col items-center justify-center px-6">
              <p className="text-sm font-medium text-white/80">
                Discover deck
              </p>
              <p className="mt-1.5 text-xs text-white/45">
                Coming soon in Phase 4
              </p>
            </div>
          </section>
        )}

        {activeTab === "matches" && (
          <section
            id="panel-matches"
            role="tabpanel"
            aria-labelledby="tab-matches"
            className="flex-1 flex flex-col items-center justify-center px-6 text-center"
          >
            <p className="text-sm font-medium text-white/80">Matches</p>
            <p className="mt-1.5 text-xs text-white/45">
              Coming soon in Phase 5
            </p>
          </section>
        )}
      </main>

      <TabBar activeTab={activeTab} onChange={setActiveTab} />
    </div>
  );
}
