// Server Component — renders static HTML instantly, zero client JS for above-the-fold
import { Sparkles, Zap, Shield, Layers, FolderDown } from "lucide-react";
import DownloaderWrapper from "./DownloaderWrapper";

// ─── Inline SVG icons (server-rendered, no hydration cost) ──────────────────
const YoutubeIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 text-rose-500" aria-hidden="true">
    <path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.108C19.516 3.5 12 3.5 12 3.5s-7.516 0-9.388.555A3.002 3.002 0 0 0 .5 6.163C0 8.07 0 12 0 12s0 3.93.5 5.837a3.002 3.002 0 0 0 2.11 2.108C4.483 20.5 12 20.5 12 20.5s7.516 0 9.388-.555a3.003 3.003 0 0 0 2.11-2.108C24 15.93 24 12 24 12s0-3.93-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const InstagramIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5 text-pink-500" aria-hidden="true">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

// ─── Static sections (SSR'd, appear instantly) ──────────────────────────────

function HowItWorksSection() {
  const steps = [
    {
      num: "1",
      title: "Copy URL",
      desc: "Copy the URL of the YouTube video, short, or Instagram Reel/Story from the browser address bar or share button.",
      color: "indigo",
    },
    {
      num: "2",
      title: "Paste into LuminaDown",
      desc: 'Paste the copied URL in the input box above and click the "Fetch Video" button to begin extraction.',
      color: "purple",
    },
    {
      num: "3",
      title: "Download File",
      desc: 'Choose your desired quality resolution (e.g. 1080p, 720p, or MP3 Audio) and click "Save" to download directly.',
      color: "pink",
    },
  ];

  return (
    <section id="how-it-works" className="pt-12 sm:pt-16 pb-12 border-t border-white/[0.05]">
      <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-200 mb-3 sm:mb-4 text-center">
        How to Download Videos?
      </h2>
      <p className="text-slate-400 text-sm max-w-md mx-auto mb-8 sm:mb-10 text-center">
        Follow these three simple steps to extract and download video formats.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 text-left">
        {steps.map((step) => (
          <div
            key={step.num}
            className={`glass-panel p-6 rounded-2xl relative hover:border-${step.color}-500/20 transition-colors`}
          >
            <div
              className={`absolute -top-4 -left-2 w-8 h-8 rounded-lg bg-${step.color}-500/10 border border-${step.color}-500/20 flex items-center justify-center text-xs font-bold text-${step.color}-400`}
              aria-hidden="true"
            >
              {step.num}
            </div>
            <h3 className="font-bold text-slate-200 mb-2 mt-1">{step.title}</h3>
            <p className="text-xs text-slate-400 leading-relaxed">{step.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function FeaturesSection() {
  const features = [
    {
      icon: <Zap className="w-5 h-5" aria-hidden="true" />,
      title: "Instant Conversion",
      desc: "Fast parser extraction without delays or waiting cycles.",
      color: "indigo",
    },
    {
      icon: <Shield className="w-5 h-5" aria-hidden="true" />,
      title: "100% Safe & Secure",
      desc: "No software installations, no invasive trackers, no registrations required.",
      color: "pink",
    },
    {
      icon: <Layers className="w-5 h-5" aria-hidden="true" />,
      title: "Multiple Resolutions",
      desc: "Extract 1080p, 720p, 480p videos or high bitrate MP3 audios.",
      color: "purple",
    },
  ];

  return (
    <section id="features" className="pt-12 sm:pt-16 pb-12 border-t border-white/[0.05]">
      <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-200 mb-3 sm:mb-4 text-center">
        Supercharged Features
      </h2>
      <p className="text-slate-400 text-sm max-w-md mx-auto mb-8 sm:mb-10 text-center">
        Designed for speed, efficiency, and aesthetics. Here is why we stand out.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 text-left">
        {features.map((f) => (
          <div
            key={f.title}
            className="p-6 rounded-2xl bg-white/[0.01] border border-white/[0.03] flex gap-4"
          >
            <div
              className={`w-10 h-10 rounded-xl bg-${f.color}-500/10 border border-${f.color}-500/20 flex items-center justify-center text-${f.color}-400 shrink-0`}
            >
              {f.icon}
            </div>
            <div>
              <h4 className="font-bold text-slate-200 text-sm mb-1">{f.title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function SupportedSection() {
  return (
    <section id="supported" className="pt-12 sm:pt-16 pb-12 border-t border-white/[0.05] text-center">
      <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-200 mb-3 sm:mb-4">
        Supported Sources
      </h2>
      <p className="text-slate-400 text-sm max-w-md mx-auto mb-6 sm:mb-8">
        Extract high-definition media from these major social networks.
      </p>

      <div className="flex flex-wrap justify-center gap-4 sm:gap-6">
        <div className="glass-panel px-6 py-4 rounded-xl flex items-center gap-3 hover:border-rose-500/30 transition-colors">
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6 text-rose-500" aria-hidden="true">
            <path d="M23.498 6.163a3.003 3.003 0 0 0-2.11-2.108C19.516 3.5 12 3.5 12 3.5s-7.516 0-9.388.555A3.002 3.002 0 0 0 .5 6.163C0 8.07 0 12 0 12s0 3.93.5 5.837a3.002 3.002 0 0 0 2.11 2.108C4.483 20.5 12 20.5 12 20.5s7.516 0 9.388-.555a3.003 3.003 0 0 0 2.11-2.108C24 15.93 24 12 24 12s0-3.93-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
          </svg>
          <div>
            <p className="text-xs font-bold text-slate-200 text-left">YouTube</p>
            <p className="text-[10px] text-slate-500 font-semibold text-left">Videos, Shorts, Music</p>
          </div>
        </div>

        <div className="glass-panel px-6 py-4 rounded-xl flex items-center gap-3 hover:border-pink-500/30 transition-colors">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6 text-pink-500" aria-hidden="true">
            <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
          </svg>
          <div>
            <p className="text-xs font-bold text-slate-200 text-left">Instagram</p>
            <p className="text-[10px] text-slate-500 font-semibold text-left">Reels, Stories, Posts</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Main Page (Server Component) ───────────────────────────────────────────
export default function Home() {
  return (
    <div className="relative min-h-screen overflow-x-hidden pb-20">
      {/* Decorative Glow — CSS only, no JS, uses contain for paint isolation */}
      <div className="glow-bg" aria-hidden="true">
        <div className="glow glow-purple" />
        <div className="glow glow-blue" />
        <div className="glow glow-rose" />
      </div>

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6 flex items-center justify-between border-b border-white/[0.05]">
        <div className="flex items-center gap-2 sm:gap-3">
          <div
            className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 shrink-0"
            aria-hidden="true"
          >
            <FolderDown className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          <div>
            <span className="font-extrabold text-lg sm:text-xl tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
              Lumina
            </span>
            <span className="font-semibold text-lg sm:text-xl tracking-tight text-indigo-400">Down</span>
          </div>
        </div>

        <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-slate-400" aria-label="Main navigation">
          <a href="#how-it-works" className="hover:text-white transition-colors">How it Works</a>
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#supported" className="hover:text-white transition-colors">Supported Sites</a>
        </nav>

        <a
          href="#downloader"
          className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-semibold text-slate-200 transition-colors hover:border-indigo-500/30"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" aria-hidden="true" />
          <span>Fast DL</span>
        </a>
      </header>

      {/* ── Hero + Downloader ───────────────────────────────────────────── */}
      <main id="downloader" className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-12 sm:pt-24 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-medium text-indigo-300 mb-5 sm:mb-6">
          <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Download YouTube &amp; Instagram Content instantly</span>
        </div>

        {/* H1 — critical for LCP, server-rendered */}
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight mb-4 sm:mb-6 leading-tight px-2">
          Save Videos in{" "}
          <span className="gradient-text font-black">Super Quality</span>
        </h1>

        <p className="text-slate-400 text-sm sm:text-base lg:text-lg max-w-xl mx-auto mb-8 sm:mb-10 px-2">
          The ultimate utility to download YouTube Videos, Shorts, MP3, and Instagram Reels, Stories,
          or IGTV posts in seconds.
        </p>

        {/* Interactive form — client island */}
        <DownloaderWrapper />

        {/* Static content sections — SSR */}
        <HowItWorksSection />
        <FeaturesSection />
        <SupportedSection />
      </main>

      {/* ── Footer ─────────────────────────────────────────────────────── */}
      <footer className="w-full max-w-7xl mx-auto px-4 sm:px-6 mt-12 sm:mt-16 pt-6 sm:pt-8 border-t border-white/[0.05] flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-xs text-slate-500 text-center sm:text-left">
        <p>&copy; 2026 LuminaDown. For personal evaluation purposes.</p>
        <p className="flex items-center gap-1">
          Made with <span className="text-rose-500" aria-hidden="true">♥</span> using Next.js
        </p>
      </footer>
    </div>
  );
}
