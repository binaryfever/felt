export function captureWatchThumb(video: HTMLVideoElement): string | undefined {
  if (video.readyState < 2 || video.videoWidth === 0) return undefined;
  const canvas = document.createElement("canvas");
  canvas.width = 192;
  canvas.height = 108;
  const ctx = canvas.getContext("2d");
  if (!ctx) return undefined;
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.72);
}