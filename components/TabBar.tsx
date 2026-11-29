"use client";

export type TabId = "home" | "discover" | "matches";

interface TabBarProps {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
  matchCount?: number;
  badgeLoading?: boolean;
}

function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill={active ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={active ? 1.8 : 1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 10.5L12 3l9 7.5" />
      <path d="M5 9.5V20a1 1 0 0 0 1 1h4.5v-5.5a1.5 1.5 0 0 1 3 0V21H18a1 1 0 0 0 1-1V9.5" />
    </svg>
  );
}

function DiscoverIcon({ active }: { active: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={active ? 2 : 1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect
        x="4"
        y="4"
        width="13"
        height="16"
        rx="2.5"
        fill={active ? "currentColor" : "none"}
        fillOpacity={active ? 0.18 : 0}
      />
      <path d="M17 7h1.5A2.5 2.5 0 0 1 21 9.5v9A2.5 2.5 0 0 1 18.5 21H10" />
      <path d="M10.5 9.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8.8-1.9z" />
    </svg>
  );
}

function MatchesIcon({ active }: { active: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill={active ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={active ? 1.8 : 1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20.5s-7.5-4.7-9.2-9.2C1.6 8.2 3.5 5 6.8 5c1.9 0 3.5 1 4.4 2.4L12 8.6l.8-1.2C13.7 6 15.3 5 17.2 5c3.3 0 5.2 3.2 4 6.3-1.7 4.5-9.2 9.2-9.2 9.2z" />
    </svg>
  );
}

const TABS: readonly {
  id: TabId;
  label: string;
  renderIcon: (active: boolean) => React.ReactNode;
}[] = [
  {
    id: "home",
    label: "Home",
    renderIcon: (active) => <HomeIcon active={active} />,
  },
  {
    id: "discover",
    label: "Discover",
    renderIcon: (active) => <DiscoverIcon active={active} />,
  },
  {
    id: "matches",
    label: "Matches",
    renderIcon: (active) => <MatchesIcon active={active} />,
  },
];

export default function TabBar({
  activeTab,
  onChange,
  matchCount = 0,
  badgeLoading = false,
}: TabBarProps) {
  return (
    <nav
      aria-label="Primary navigation"
      role="tablist"
      data-testid="tab-bar"
      className="shrink-0 w-full border-t border-white/10 bg-[#0d0d13]/95 backdrop-blur-md"
      style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
    >
      <div className="grid grid-cols-3">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          const showBadgeSkeleton = tab.id === "matches" && badgeLoading;
          const showBadge =
            tab.id === "matches" && !badgeLoading && matchCount > 0;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`panel-${tab.id}`}
              id={`tab-${tab.id}`}
              onClick={() => onChange(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-1 pt-2.5 pb-1 text-[11px] font-medium tracking-wide transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#ff4d6d] ${
                isActive
                  ? "text-[#ff4d6d]"
                  : "text-white/45 hover:text-white/75"
              }`}
            >
              <span
                className={`absolute top-0 h-0.5 w-8 rounded-full transition-opacity ${
                  isActive ? "bg-[#ff4d6d] opacity-100" : "opacity-0"
                }`}
                aria-hidden="true"
              />
              <span className="relative inline-flex items-center justify-center">
                {tab.renderIcon(isActive)}
                {showBadgeSkeleton && (
                  <span
                    data-testid="matches-badge-skeleton"
                    aria-hidden="true"
                    className="absolute -top-1.5 -right-2.5 h-[16px] w-[16px] rounded-full bg-white/15 animate-pulse ring-2 ring-[#0d0d13]"
                  />
                )}
                {showBadge && (
                  <span
                    data-testid="matches-badge"
                    aria-label={`${matchCount} matches`}
                    className="absolute -top-1.5 -right-3 flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-[#ff4d6d] px-1 text-[10px] font-bold leading-none text-white ring-2 ring-[#0d0d13]"
                  >
                    {matchCount > 99 ? "99+" : matchCount}
                  </span>
                )}
              </span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
