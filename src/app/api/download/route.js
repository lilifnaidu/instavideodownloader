import ytdl from "@distube/ytdl-core";
import { NextResponse } from "next/server";
import vm from "vm";

/* ─────────────────────────────────────────────
   Helpers
───────────────────────────────────────────── */
function formatSize(bytes) {
  if (!bytes) return "Unknown";
  const mb = bytes / (1024 * 1024);
  return mb > 1 ? `~${mb.toFixed(0)} MB` : `~${(bytes / 1024).toFixed(0)} KB`;
}

function formatDuration(seconds) {
  if (!seconds) return null;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/* ─────────────────────────────────────────────
   Instagram scraper
   Uses snapsave.app's obfuscated JavaScript
   unpacker running inside a secure Node VM.
───────────────────────────────────────────── */
async function scrapeInstagram(url) {
  const shortcodeMatch = url.match(/(?:p|reel|tv)\/([A-Za-z0-9-_]+)/);
  const shortcode = shortcodeMatch?.[1] ?? "post";

  const MOBILE_UA =
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0 Safari/537.36";

  let authorName = "Instagram Creator";
  let thumbnailUrl = null;
  try {
    const oRes = await fetch(
      `https://www.instagram.com/api/v1/oembed/?url=https://www.instagram.com/reel/${shortcode}/&maxwidth=320`,
      {
        headers: { "User-Agent": MOBILE_UA, Accept: "application/json" },
        signal: AbortSignal.timeout(6000),
      }
    );
    if (oRes.ok) {
      const oData = await oRes.json();
      authorName = oData.author_name || authorName;
      thumbnailUrl = oData.thumbnail_url || null;
    }
  } catch (_) {}

  try {
    const mainRes = await fetch("https://snapsave.app/", {
      headers: {
        "User-Agent": MOBILE_UA,
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
      signal: AbortSignal.timeout(6000),
    });
    const cookies = mainRes.headers.get("set-cookie") || "";

    const res = await fetch("https://snapsave.app/action.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
        "User-Agent": MOBILE_UA,
        Referer: "https://snapsave.app/",
        Origin: "https://snapsave.app",
        Cookie: cookies,
        Accept: "*/*",
        "X-Requested-With": "XMLHttpRequest",
      },
      body: `url=${encodeURIComponent(url)}&lang=en&aio=1`,
      signal: AbortSignal.timeout(10000),
    });

    if (res.ok) {
      const jsCode = (await res.text()).trim();
      const lastEvalIndex = jsCode.lastIndexOf("eval(");
      
      if (lastEvalIndex !== -1) {
        let innerCode = jsCode.slice(lastEvalIndex + 5);
        if (innerCode.endsWith(";")) innerCode = innerCode.slice(0, -1);
        if (innerCode.endsWith(")")) innerCode = innerCode.slice(0, -1);

        const prefix = jsCode.slice(0, lastEvalIndex);
        const scriptToRun = prefix + "\nglobalThis.decodedHTML = " + innerCode + ";";

        const context = { globalThis: {} };
        context.window = context;
        
        vm.runInNewContext(scriptToRun, context);
        const decodedHTML = context.decodedHTML || context.globalThis.decodedHTML || "";

        const hrefMatch = decodedHTML.match(/href=\\"(https?:\/\/[^\\"]+)\\"/);
        const thumbMatch = decodedHTML.match(/src=\\"(https?:\/\/[^\\"]+)\\"/);
        
        const videoUrl = hrefMatch ? hrefMatch[1].replace(/\\/g, "") : null;
        const thumbnail = thumbMatch ? thumbMatch[1].replace(/\\/g, "") : thumbnailUrl;

        if (videoUrl) {
          return {
            shortcode,
            author: authorName,
            thumbnail,
            videoUrl,
          };
        }
      }
    }
  } catch (err) {
    console.error("Snapsave scraper strategy failed:", err.message);
  }

  try {
    const r = await fetch(`https://dlpanda.com/api?url=${encodeURIComponent(url)}&token=`, {
      headers: {
        "User-Agent": "Mozilla/5.0",
        Accept: "application/json",
        Referer: "https://dlpanda.com/instagram",
      },
      signal: AbortSignal.timeout(8000),
    });
    if (r.ok) {
      const data = await r.json();
      const videoUrl = data?.medias?.[0]?.url || data?.url;
      if (videoUrl) {
        return {
          shortcode,
          author: authorName,
          thumbnail: thumbnailUrl,
          videoUrl,
        };
      }
    }
  } catch (err) {
    console.error("Dlpanda scraper fallback failed:", err.message);
  }

  return null;
}

/* ─────────────────────────────────────────────
   Main handler
───────────────────────────────────────────── */
export async function POST(request) {
  try {
    const { url } = await request.json();

    if (!url || !url.trim()) {
      return NextResponse.json({ error: "URL is required." }, { status: 400 });
    }

    const isYoutube = url.includes("youtube.com") || url.includes("youtu.be");
    const isInstagram = url.includes("instagram.com");

    if (!isYoutube && !isInstagram) {
      return NextResponse.json(
        { error: "Only YouTube and Instagram links are supported." },
        { status: 400 }
      );
    }

    /* ── YouTube ──────────────────────────────────────────────────────────── */
    if (isYoutube) {
      if (!ytdl.validateURL(url)) {
        return NextResponse.json(
          { error: "Invalid YouTube URL. Please check the link and try again." },
          { status: 400 }
        );
      }

      const info = await ytdl.getInfo(url, {
        requestOptions: {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0 Safari/537.36",
          },
        },
      });

      const details = info.videoDetails;
      const videoId = details.videoId;
      const allFormats = info.formats;

      // Find the best audio format (prefers mp4 audio, e.g. itag 140)
      const bestAudio = allFormats
        .filter((f) => !f.hasVideo && f.hasAudio && f.container === "mp4")
        .sort((a, b) => (b.audioBitrate || 0) - (a.audioBitrate || 0))[0] || allFormats.find(f => !f.hasVideo && f.hasAudio);

      const targetQualities = ["1080p", "720p", "480p", "360p"];
      const links = [];

      for (const label of targetQualities) {
        // Find all formats matching the quality label
        const matches = allFormats.filter((f) => f.hasVideo && f.qualityLabel === label);
        if (matches.length === 0) continue;

        // Prioritize mp4 container formats
        const videoFmt = matches.find((f) => f.container === "mp4") || matches[0];

        // Check if there is a muxed format with this quality label
        const muxedFmt = matches.find((f) => f.hasVideo && f.hasAudio && f.container === "mp4");

        if (muxedFmt) {
          links.push({
            quality: label,
            format: "MP4",
            size: formatSize(muxedFmt.contentLength),
            type: "video",
            itag: muxedFmt.itag,
            url: `/api/stream?videoId=${videoId}&itag=${muxedFmt.itag}&title=${encodeURIComponent(details.title)}`,
          });
        } else if (videoFmt) {
          // If adaptive, construct dual itag url for dynamic muxing on our server
          const sizeBytes = parseInt(videoFmt.contentLength || 0) + parseInt(bestAudio?.contentLength || 0);
          links.push({
            quality: label,
            format: "MP4",
            size: sizeBytes ? formatSize(sizeBytes) : "Varies",
            type: "video",
            videoItag: videoFmt.itag,
            audioItag: bestAudio?.itag || null,
            url: `/api/stream?videoId=${videoId}&videoItag=${videoFmt.itag}&audioItag=${bestAudio?.itag || ""}&title=${encodeURIComponent(details.title)}`,
          });
        }
      }

      if (bestAudio) {
        links.push({
          quality: `Audio ${bestAudio.audioBitrate || "HQ"}kbps`,
          format: "MP4 Audio",
          size: formatSize(bestAudio.contentLength),
          type: "audio",
          itag: bestAudio.itag,
          url: `/api/stream?videoId=${videoId}&itag=${bestAudio.itag}&title=${encodeURIComponent(details.title + " (Audio)")}&audioOnly=true`,
        });
      }

      if (links.length === 0) {
        return NextResponse.json(
          { error: "No downloadable formats found. The video may be restricted or age-gated." },
          { status: 400 }
        );
      }

      return NextResponse.json({
        title: details.title,
        thumbnail: details.thumbnails?.sort((a, b) => b.width - a.width)[0]?.url || "",
        author: details.author?.name || "YouTube Creator",
        duration: formatDuration(parseInt(details.lengthSeconds)),
        source: "youtube",
        links,
      });
    }

    /* ── Instagram ────────────────────────────────────────────────────────── */
    if (isInstagram) {
      const igData = await scrapeInstagram(url);

      if (!igData || !igData.videoUrl) {
        return NextResponse.json(
          {
            error:
              "Could not retrieve the Instagram video. Please check if the link is correct and the account is public.",
          },
          { status: 400 }
        );
      }

      const { shortcode, author, thumbnail, videoUrl } = igData;

      const proxyUrl = `/api/proxy?target=${encodeURIComponent(videoUrl)}&filename=${encodeURIComponent(shortcode + ".mp4")}`;

      return NextResponse.json({
        title: `Instagram Reel by @${author}`,
        thumbnail:
          thumbnail ||
          "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?q=80&w=600&auto=format&fit=crop",
        author,
        duration: null,
        source: "instagram",
        links: [
          {
            quality: "Best Available",
            format: "MP4",
            size: "Varies",
            type: "video",
            url: proxyUrl,
          },
        ],
      });
    }
  } catch (error) {
    console.error("Download route error:", error);
    return NextResponse.json(
      {
        error:
          "An unexpected error occurred. The video may be private, restricted, or unavailable.",
      },
      { status: 500 }
    );
  }
}
