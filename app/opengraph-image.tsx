import { ImageResponse } from "next/og";

export const alt = "Coy Discover — Swipe Discovery with Double-Blind Matching";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          backgroundColor: "#08080c",
          backgroundImage:
            "radial-gradient(circle at 85% 20%, rgba(255, 77, 109, 0.24), transparent 48%), radial-gradient(circle at 15% 85%, rgba(52, 211, 153, 0.14), transparent 45%)",
          color: "#f5f5f7",
          fontFamily: "sans-serif",
        }}
      >
        {/* Top brand mark */}
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span
            style={{
              fontSize: "44px",
              fontWeight: 700,
              letterSpacing: "-0.03em",
              color: "#ffffff",
            }}
          >
            coy
          </span>
          <div
            style={{
              width: "12px",
              height: "12px",
              borderRadius: "9999px",
              backgroundColor: "#ff4d6d",
              marginTop: "6px",
            }}
          />
          <span
            style={{
              marginLeft: "16px",
              fontSize: "20px",
              letterSpacing: "0.24em",
              textTransform: "uppercase",
              color: "rgba(255,255,255,0.48)",
            }}
          >
            DISCOVER
          </span>
        </div>

        {/* Center headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "64px",
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              maxWidth: "940px",
            }}
          >
            Swipe discovery with double-blind matching.
          </div>
          <div
            style={{
              fontSize: "26px",
              lineHeight: 1.4,
              color: "rgba(245, 245, 247, 0.68)",
              maxWidth: "820px",
            }}
          >
            Nobody learns who liked them unless the interest is mutual — enforced
            in the database and API contract, never hidden in client UI.
          </div>
        </div>

        {/* Bottom privacy pillars */}
        <div style={{ display: "flex", gap: "16px" }}>
          {[
            "8-key feed allow-list",
            "Isolated incoming_likes table",
            "Uniform non-match responses",
          ].map((pill) => (
            <div
              key={pill}
              style={{
                display: "flex",
                alignItems: "center",
                padding: "12px 22px",
                borderRadius: "9999px",
                border: "1px solid rgba(255,255,255,0.14)",
                backgroundColor: "rgba(255,255,255,0.06)",
                fontSize: "20px",
                color: "rgba(255,255,255,0.88)",
              }}
            >
              {pill}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
