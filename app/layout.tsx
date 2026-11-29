import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ),
  title: "Coy — Discover",
  description:
    "Swipe discovery with double-blind matching. Nobody learns who liked them unless it is mutual.",
  openGraph: {
    title: "Coy — Discover",
    description:
      "Swipe discovery with double-blind matching. Nobody learns who liked them unless it is mutual.",
    siteName: "Coy Discover",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Coy — Discover",
    description:
      "Swipe discovery with double-blind matching. Nobody learns who liked them unless it is mutual.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#08080c",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="dark bg-[#08080c]"
      style={{ backgroundColor: "#08080c" }}
    >
      <body
        className="bg-[#08080c] text-[#f5f5f7] antialiased"
        style={{ backgroundColor: "#08080c" }}
      >
        {children}
      </body>
    </html>
  );
}
