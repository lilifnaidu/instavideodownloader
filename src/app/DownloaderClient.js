"use client";

import { useState, useCallback } from "react";
import {
  Download,
  Link2,
  Play,
  FileVideo,
  Music,
  Sparkles,
  Clock,
  ArrowRight,
  AlertCircle,
  Shield,
  RefreshCw,
  FolderDown,
  Layers,
} from "lucide-react";
import Image from "next/image";

// ─── Inline SVG icons (no extra bundle cost) ────────────────────────────────
const YoutubeIcon = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.108C19.516 3.5 12 3.5 12 3.5s-7.516 0-9.388.555A3.002 3.002 0 0 0 .5 6.163C0 8.07 0 12 0 12s0 3.93.5 5.837a3.002 3.002 0 0 0 2.11 2.108C4.483 20.5 12 20.5 12 20.5s7.516 0 9.388-.555a3.003 3.003 0 0 0 2.11-2.108C24 15.93 24 12 24 12s0-3.93-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const InstagramIcon = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

// ─── Downloader Form (interactive island) ───────────────────────────────────
export default function DownloaderClient() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handlePaste = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      setUrl(text);
      setError("");
    } catch {
      setError("Clipboard access denied. Please paste manually using Ctrl+V.");
      setTimeout(() => setError(""), 4000);
    }
  }, []);

  const handleClear = useCallback(() => {
    setUrl("");
    setError("");
    setResult(null);
  }, []);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      if (!url.trim()) {
        setError("Please paste a valid video URL.");
        return;
      }

      const isYoutube = url.includes("youtube.com") || url.includes("youtu.be");
      const isInstagram = url.includes("instagram.com");

      if (!isYoutube && !isInstagram) {
        setError("Only YouTube and Instagram links are supported currently.");
        return;
      }

      setError("");
      setLoading(true);
      setResult(null);
      setStatusMessage("Connecting to stream services...");

      const t1 = setTimeout(() => setStatusMessage("Analyzing media formats..."), 1000);
      const t2 = setTimeout(() => setStatusMessage("Fetching downloadable links..."), 2000);

      try {
        const response = await fetch("/api/download", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
        });

        const data = await response.json();
        clearTimeout(t1);
        clearTimeout(t2);

        if (!response.ok || data.error) {
          throw new Error(
            data.error || "Failed to fetch download links. The server might be rate-limited."
          );
        }

        setResult(data);
      } catch (err) {
        setError(err.message || "An unexpected error occurred. Please try again.");
      } finally {
        setLoading(false);
        setStatusMessage("");
      }
    },
    [url]
  );

  return (
    <>
      {/* ── Downloader Form ─────────────────────────────────────────────── */}
      <div className="w-full max-w-3xl mx-auto mb-10 sm:mb-16">
        <form
          onSubmit={handleSubmit}
          className="glass-panel p-2 rounded-2xl flex flex-col gap-2 shadow-2xl"
          aria-label="Video downloader form"
        >
          {/* URL Input Row */}
          <div className="flex items-center px-4 gap-3 min-h-[52px]">
            <Link2 className="w-4 h-4 sm:w-5 sm:h-5 text-slate-500 shrink-0" aria-hidden="true" />
            <input
              id="video-url-input"
              type="url"
              inputMode="url"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck="false"
              placeholder="Paste YouTube or Instagram link..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={loading}
              className="w-full py-3 bg-transparent text-sm text-slate-200 placeholder-slate-500 outline-none min-w-0"
              aria-label="Video URL"
            />
            {url && (
              <button
                type="button"
                onClick={handleClear}
                disabled={loading}
                className="text-xs text-slate-500 hover:text-slate-300 px-1 py-0.5 rounded shrink-0"
                aria-label="Clear URL"
              >
                ✕
              </button>
            )}
          </div>

          {/* Action Buttons Row */}
          <div className="flex gap-2 px-1 pb-1">
            <button
              type="button"
              onClick={handlePaste}
              disabled={loading}
              className="flex-1 sm:flex-none px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-xs font-semibold text-slate-300 hover:bg-white/[0.08] hover:text-white transition-colors"
            >
              Paste
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 sm:flex-none px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-xs font-bold text-white hover:opacity-90 transition-opacity shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              aria-live="polite"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <>
                  <span>Fetch Video</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </>
              )}
            </button>
          </div>
        </form>

        {/* Error Message */}
        {error && (
          <div
            role="alert"
            className="mt-4 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-start gap-3 text-sm text-rose-300 text-left max-w-2xl mx-auto"
          >
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {/* Loading status */}
        {loading && statusMessage && (
          <div className="mt-6 flex flex-col items-center gap-2" aria-live="polite">
            <span className="text-xs text-slate-400 font-medium">{statusMessage}</span>
            <div className="w-32 h-1 bg-white/[0.05] rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-500 to-pink-500 rounded-full animate-progress" />
            </div>
          </div>
        )}

        {/* Platform tags */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <YoutubeIcon className="w-3.5 h-3.5 text-rose-500" />
            YouTube Video &amp; MP3
          </span>
          <span className="h-3 w-px bg-white/10 hidden sm:block" aria-hidden="true" />
          <span className="flex items-center gap-1.5">
            <InstagramIcon className="w-3.5 h-3.5 text-pink-500" />
            Instagram Reels &amp; Photos
          </span>
        </div>
      </div>

      {/* ── Results Panel ────────────────────────────────────────────────── */}
      {result && (
        <div
          className="w-full max-w-3xl mx-auto text-left glass-panel rounded-2xl p-4 sm:p-6 shadow-2xl border-white/[0.06] mb-10 sm:mb-16"
          aria-live="polite"
        >
          <div className="flex flex-col gap-5">
            {/* Thumbnail + Meta */}
            <div className="flex gap-4 items-start">
              <div className="relative rounded-xl overflow-hidden bg-black/40 border border-white/[0.08] shrink-0 w-24 h-16 sm:w-36 sm:h-24">
                {result.thumbnail ? (
                  <Image
                    src={result.thumbnail}
                    alt={result.title || "Video thumbnail"}
                    fill
                    sizes="(max-width: 640px) 96px, 144px"
                    className="object-cover"
                    loading="lazy"
                    unoptimized={result.source === "instagram"}
                  />
                ) : (
                  <div className="w-full h-full bg-white/5 flex items-center justify-center">
                    <Play className="w-6 h-6 text-white/20" aria-hidden="true" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/20 flex items-center justify-center pointer-events-none">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/20">
                    <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white fill-white ml-0.5" aria-hidden="true" />
                  </div>
                </div>
                {result.duration && (
                  <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/75 border border-white/10 text-[9px] font-semibold text-slate-200 flex items-center gap-0.5">
                    <Clock className="w-2.5 h-2.5" aria-hidden="true" />
                    {result.duration}
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold tracking-wide uppercase ${
                    result.source === "youtube"
                      ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                      : "bg-pink-500/10 text-pink-400 border border-pink-500/20"
                  }`}
                >
                  {result.source === "youtube" ? (
                    <YoutubeIcon className="w-2.5 h-2.5" />
                  ) : (
                    <InstagramIcon className="w-2.5 h-2.5" />
                  )}
                  {result.source}
                </span>
                <h3 className="font-bold text-slate-200 mt-1.5 text-sm sm:text-base leading-snug line-clamp-2">
                  {result.title}
                </h3>
                {result.author && (
                  <p className="text-xs text-slate-400 mt-1">
                    By <span className="text-slate-300">{result.author}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Download Options */}
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" />
                Available Downloads
              </h4>

              <ul className="space-y-2 max-h-[260px] overflow-y-auto pr-1" role="list">
                {result.links &&
                  result.links.map((link, index) => (
                    <li
                      key={index}
                      className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.05] hover:border-white/[0.08] transition-colors gap-2"
                    >
                      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                        <div
                          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center shrink-0 ${
                            link.type === "audio"
                              ? "bg-emerald-500/10 text-emerald-400"
                              : "bg-indigo-500/10 text-indigo-400"
                          }`}
                          aria-hidden="true"
                        >
                          {link.type === "audio" ? (
                            <Music className="w-3.5 h-3.5" />
                          ) : (
                            <FileVideo className="w-3.5 h-3.5" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-200 truncate">{link.quality}</p>
                          <p className="text-[10px] text-slate-500 font-semibold uppercase truncate">
                            {link.format} &bull; {link.size || "Unknown Size"}
                          </p>
                        </div>
                      </div>

                      <a
                        href={link.url}
                        download
                        className="flex items-center gap-1.5 px-3 py-2 sm:py-1.5 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-[11px] font-bold text-white transition-colors shadow-sm shadow-indigo-500/10 shrink-0"
                        aria-label={`Download ${link.quality} ${link.format}`}
                      >
                        <Download className="w-3 h-3" aria-hidden="true" />
                        <span>Save</span>
                      </a>
                    </li>
                  ))}
              </ul>

              <div className="mt-4 pt-3 border-t border-white/[0.05] text-[10px] text-slate-500 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-500 shrink-0" aria-hidden="true" />
                <span>Files streamed securely through our servers. No third-party redirects.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header nav shown only on mobile (client-side) */}
      <FolderDown className="hidden" aria-hidden="true" />
    </>
  );
}
