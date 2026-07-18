import { Outfit } from "next/font/google";
import "./globals.css";

// Only load the weights actually used — reduces font payload significantly
const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  display: "swap",   // Prevents FOIT — text shows immediately with fallback font
  preload: true,
});

export const metadata = {
  title: "LuminaDown - Premium YouTube & Instagram Downloader",
  description:
    "Download YouTube videos, shorts, and audio alongside Instagram Reels, Stories, and posts in high quality. Fast, free, and secure online downloader.",
  keywords: [
    "youtube downloader",
    "instagram downloader",
    "download instagram reels",
    "download youtube mp4",
    "free video downloader",
    "luminadown",
  ],
  // Helps Lighthouse with document charset and viewport
  other: {
    "theme-color": "#030712",
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#030712",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${outfit.variable} h-full antialiased`}
    >
      <head>
        {/* Preconnect to Google Fonts for faster font loading */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* DNS prefetch for YouTube thumbnail CDN */}
        <link rel="dns-prefetch" href="https://i.ytimg.com" />
        <link rel="dns-prefetch" href="https://img.youtube.com" />
      </head>
      <body className="min-h-full flex flex-col bg-[#030712] text-slate-100 font-sans">
        {children}
      </body>
    </html>
  );
}
