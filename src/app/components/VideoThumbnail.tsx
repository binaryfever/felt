import { useEffect, useState } from "react";
import { projectId, publicAnonKey } from "/utils/supabase/info";

interface VideoThumbnailProps {
  src: string;
  /** Timestamp in seconds to capture */
  time: number;
  width?: number;
  height?: number;
  className?: string;
}

/**
 * Captures a real video frame at the given timestamp.
 * Routes the video through our edge-function proxy so the browser
 * treats it as same-origin — allowing canvas.toDataURL() without a CORS taint.
 */
export function VideoThumbnail({ src, time, width = 96, height = 54, className = "" }: VideoThumbnailProps) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);

  // Build the proxy URL — the edge function fetches the video server-side
  // and streams it back with open CORS headers.
  // We append `apikey` as a query param because the browser's <video> element
  // cannot set custom headers (like Authorization), and Supabase accepts
  // the anon key via query param as an alternative to the header.
  const proxyUrl =
    `https://${projectId}.supabase.co/functions/v1/make-server-869581c5/video-proxy` +
    `?url=${encodeURIComponent(src)}&apikey=${publicAnonKey}`;

  useEffect(() => {
    let cancelled = false;
    setDataUrl(null);
    setError(false);

    const video = document.createElement("video");
    // crossOrigin MUST be set before src — the proxy returns ACAO:* headers,
    // and this attribute tells the browser to honour them so canvas.toDataURL()
    // won't throw a security error. The proxy is still cross-origin from the
    // browser's perspective (supabase.co ≠ app domain).
    video.crossOrigin = "anonymous";
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;

    const canvas = document.createElement("canvas");
    canvas.width = width * 2;  // 2× for retina sharpness
    canvas.height = height * 2;
    const ctx = canvas.getContext("2d");

    const capture = () => {
      if (cancelled || !ctx) return;
      try {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const url = canvas.toDataURL("image/jpeg", 0.85);
        if (!cancelled) setDataUrl(url);
      } catch (e) {
        console.error("[VideoThumbnail] canvas capture failed:", e);
        if (!cancelled) setError(true);
      }
      video.src = "";
    };

    video.addEventListener("seeked", capture, { once: true });
    video.addEventListener("error", (e) => {
      console.error("[VideoThumbnail] video error:", e);
      if (!cancelled) setError(true);
    }, { once: true });

    // Attach loadedmetadata BEFORE setting src/load to avoid a race condition
    // where metadata loads from cache before the listener is registered.
    video.addEventListener("loadedmetadata", () => {
      video.currentTime = Math.min(time, video.duration - 0.1);
    }, { once: true });

    video.src = proxyUrl;
    video.load();

    return () => {
      cancelled = true;
      video.src = "";
    };
  }, [proxyUrl, time, width, height]);

  if (error) {
    return (
      <div
        className={`shrink-0 rounded-[6px] flex items-center justify-center ${className}`}
        style={{
          width,
          height,
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, color: "rgba(107,107,107,0.4)" }}>
          {Math.floor(time / 60)}:{String(Math.floor(time % 60)).padStart(2, "0")}
        </span>
      </div>
    );
  }

  if (!dataUrl) {
    return (
      <div
        className={`shrink-0 rounded-[6px] animate-pulse ${className}`}
        style={{
          width,
          height,
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      />
    );
  }

  return (
    <img
      src={dataUrl}
      alt={`Frame at ${time.toFixed(1)}s`}
      className={`shrink-0 rounded-[6px] object-cover ${className}`}
      style={{ width, height, border: "1px solid rgba(255,255,255,0.08)" }}
    />
  );
}