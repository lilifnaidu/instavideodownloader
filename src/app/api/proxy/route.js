import { NextResponse } from "next/server";

/**
 * GET /api/proxy?target=...&filename=...
 *
 * Proxies a remote media URL through our server so the user
 * downloads the file from our domain, not from a third-party CDN.
 * Used primarily for Instagram downloads fetched via Cobalt.
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const target = searchParams.get("target");
  const filename = searchParams.get("filename") || "download.mp4";

  if (!target) {
    return new NextResponse("Missing target URL parameter.", { status: 400 });
  }

  let decodedTarget;
  try {
    decodedTarget = decodeURIComponent(target);
    // Basic domain allow-list to prevent abuse
    const parsedUrl = new URL(decodedTarget);
    const allowedHosts = [
      "cdninstagram.com",
      "instagram.com",
      "fbcdn.net",
      "rapidcdn.app",
      "cobalt.tools",
      "api.cobalt.tools",
    ];
    const isAllowed = allowedHosts.some((h) => parsedUrl.hostname.endsWith(h));

    if (!isAllowed) {
      return new NextResponse("Target domain is not whitelisted.", {
        status: 403,
      });
    }
  } catch {
    return new NextResponse("Invalid target URL.", { status: 400 });
  }

  try {
    const upstream = await fetch(decodedTarget, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Linux; Android 11; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Mobile Safari/537.36",
        Referer: "https://www.instagram.com/",
        Origin: "https://www.instagram.com",
        Accept: "video/webm,video/mp4,video/*,*/*;q=0.9",
        "Accept-Language": "en-US,en;q=0.5",
        "Sec-Fetch-Dest": "video",
        "Sec-Fetch-Mode": "no-cors",
        "Sec-Fetch-Site": "cross-site",
      },
    });

    if (!upstream.ok) {
      return new NextResponse("Failed to fetch media from upstream source.", {
        status: upstream.status,
      });
    }

    const contentType =
      upstream.headers.get("content-type") || "video/mp4";
    const contentLength = upstream.headers.get("content-length");

    const rawName = filename.replace(/[^a-z0-9\s.\-_]/gi, "").trim() || "download.mp4";
    const safeFilename = rawName.startsWith("LuminaDown_") ? rawName : "LuminaDown_" + rawName;
    const headers = new Headers({
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${safeFilename}"; filename*=UTF-8''${encodeURIComponent(safeFilename)}`,
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
    });

    if (contentLength) {
      headers.set("Content-Length", contentLength);
    }

    // Stream through our server
    return new NextResponse(upstream.body, { status: 200, headers });
  } catch (error) {
    console.error("Proxy route error:", error);
    return new NextResponse("Failed to proxy the media file.", { status: 500 });
  }
}
