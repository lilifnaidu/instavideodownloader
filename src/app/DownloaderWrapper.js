"use client";
// This tiny client wrapper is the only boundary needed for `ssr: false`
// It keeps DownloaderClient (the real form) fully out of the server bundle.
import dynamic from "next/dynamic";

const DownloaderClient = dynamic(() => import("./DownloaderClient"), {
  ssr: false,
  loading: () => (
    <div className="w-full max-w-3xl mx-auto mb-10 sm:mb-16">
      <div
        className="glass-panel p-2 rounded-2xl shadow-2xl"
        style={{ minHeight: 108 }}
        aria-hidden="true"
      />
      <div className="mt-5 h-4 w-48 mx-auto rounded bg-white/[0.03] animate-pulse-slow" />
    </div>
  ),
});

export default function DownloaderWrapper() {
  return <DownloaderClient />;
}
