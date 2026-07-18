import ytdl from "@distube/ytdl-core";
import { NextResponse } from "next/server";
import ffmpegPath from "ffmpeg-static";
import { exec } from "child_process";
import { promisify } from "util";
import path from "path";
import fs from "fs";

const execAsync = promisify(exec);

/**
 * GET /api/stream
 *
 * Parameters:
 * - videoId: YouTube Video ID
 * - title: Clean file title
 * - audioOnly: Set to true if requesting audio stream only
 * - itag: Set if video is a pre-muxed container (e.g. 360p)
 * - videoItag & audioItag: Set if video is adaptive and needs merging on-the-fly
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const videoId = searchParams.get("videoId");
  const title = searchParams.get("title") || "video";
  const audioOnly = searchParams.get("audioOnly") === "true";
  const itag = searchParams.get("itag");
  const videoItag = searchParams.get("videoItag");
  const audioItag = searchParams.get("audioItag");

  if (!videoId) {
    return new NextResponse("Missing videoId parameter.", { status: 400 });
  }

  const videoUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const safeTitle = "LuminaDown_" + (title.replace(/[^a-z0-9\s\-_]/gi, "").trim() || "download");

  try {
    if (!ytdl.validateURL(videoUrl)) {
      return new NextResponse("Invalid video URL.", { status: 400 });
    }

    const info = await ytdl.getInfo(videoUrl, {
      requestOptions: {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0 Safari/537.36",
        },
      },
    });

    // ─────────────────────────────────────────────────────────────────────────
    // Case A: Adaptive Muxing (Requires combining video and audio tracks)
    // ─────────────────────────────────────────────────────────────────────────
    if (videoItag && audioItag) {
      const tempDir = path.join(process.cwd(), "tmp");
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }

      const id = Math.random().toString(36).slice(2, 9);
      const videoPath = path.join(tempDir, `video_${id}.mp4`);
      const audioPath = path.join(tempDir, `audio_${id}.mp4`);
      const outputPath = path.join(tempDir, `output_${id}.mp4`);

      const videoFormat = ytdl.chooseFormat(info.formats, { quality: parseInt(videoItag) });
      const audioFormat = ytdl.chooseFormat(info.formats, { quality: parseInt(audioItag) });

      if (!videoFormat || !audioFormat) {
        return new NextResponse("Requested adaptive formats not found.", { status: 404 });
      }

      // Download streams to temporary files
      const videoStream = ytdl.downloadFromInfo(info, { format: videoFormat });
      const audioStream = ytdl.downloadFromInfo(info, { format: audioFormat });

      await Promise.all([
        new Promise((resolve, reject) => {
          const w = fs.createWriteStream(videoPath);
          videoStream.pipe(w);
          w.on("finish", resolve);
          w.on("error", reject);
        }),
        new Promise((resolve, reject) => {
          const w = fs.createWriteStream(audioPath);
          audioStream.pipe(w);
          w.on("finish", resolve);
          w.on("error", reject);
        }),
      ]);

      // Mux the two tracks together without re-encoding (copy audio and video directly)
      const command = `"${ffmpegPath}" -y -i "${videoPath}" -i "${audioPath}" -c:v copy -c:a copy "${outputPath}"`;
      await execAsync(command);

      // Verify the output file exists
      if (!fs.existsSync(outputPath)) {
        throw new Error("FFmpeg muxing failed to generate output file.");
      }

      const stats = fs.statSync(outputPath);
      const fileStream = fs.createReadStream(outputPath);

      // Set up cleanup events once the stream finishes or gets cancelled
      fileStream.on("close", () => {
        try { fs.unlinkSync(videoPath); } catch (_) {}
        try { fs.unlinkSync(audioPath); } catch (_) {}
        try { fs.unlinkSync(outputPath); } catch (_) {}
      });

      // Construct stream response
      const readable = new ReadableStream({
        start(controller) {
          fileStream.on("data", (chunk) => controller.enqueue(chunk));
          fileStream.on("end", () => controller.close());
          fileStream.on("error", (err) => controller.error(err));
        },
      });

      const headers = new Headers({
        "Content-Type": "video/mp4",
        "Content-Disposition": `attachment; filename="${safeTitle}.mp4"; filename*=UTF-8''${encodeURIComponent(safeTitle + ".mp4")}`,
        "Content-Length": stats.size.toString(),
        "Cache-Control": "no-cache",
        "X-Content-Type-Options": "nosniff",
      });

      return new NextResponse(readable, { status: 200, headers });
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Case B: Direct Muxed Stream or Audio-Only
    // ─────────────────────────────────────────────────────────────────────────
    const formatItag = itag ? parseInt(itag) : null;
    const format = formatItag
      ? ytdl.chooseFormat(info.formats, { quality: formatItag })
      : info.formats.find((f) => (audioOnly ? !f.hasVideo && f.hasAudio : f.hasVideo && f.hasAudio));

    if (!format) {
      return new NextResponse("Requested formats not found.", { status: 404 });
    }

    const ext = audioOnly ? "mp3" : "mp4";
    const readable = new ReadableStream({
      start(controller) {
        const stream = ytdl.downloadFromInfo(info, { format });
        stream.on("data", (chunk) => controller.enqueue(chunk));
        stream.on("end", () => controller.close());
        stream.on("error", (err) => controller.error(err));
      },
    });

    const headers = new Headers({
      "Content-Type": audioOnly ? "audio/mpeg" : "video/mp4",
      "Content-Disposition": `attachment; filename="${safeTitle}.${ext}"; filename*=UTF-8''${encodeURIComponent(safeTitle + "." + ext)}`,
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
    });

    if (format.contentLength) {
      headers.set("Content-Length", format.contentLength);
    }

    return new NextResponse(readable, { status: 200, headers });
  } catch (error) {
    console.error("Stream route error:", error);
    return new NextResponse(
      "Failed to stream media. It may be private or restricted.",
      { status: 500 }
    );
  }
}
