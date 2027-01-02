import { useLayoutEffect, type RefObject } from "react";

// Shape of the demo clip and its poster, used until metadata loads.
const DEFAULT_ASPECT = 16 / 10;
const GAP = 12;

/**
 * Crops to fill only when the video and the player share an orientation.
 * Otherwise the full frame shows, letterboxed on the player's ink background.
 */
export function useVideoFit(videoRef: RefObject<HTMLVideoElement>) {
  useLayoutEffect(() => {
    const video = videoRef.current;
    const root = video?.parentElement;
    if (!video || !root) return;
    const top = root.querySelector<HTMLElement>(".viewer-watch-top");
    const bottom = root.querySelector<HTMLElement>(".viewer-watch-bottom");

    const update = () => {
      const aspect = video.videoWidth && video.videoHeight ? video.videoWidth / video.videoHeight : DEFAULT_ASPECT;
      const width = root.clientWidth;
      const height = root.clientHeight;
      if (!width || !height) return;

      const videoPortrait = aspect < 1;
      const screenPortrait = height >= width;
      if (videoPortrait === screenPortrait) {
        delete root.dataset.fit;
        video.style.removeProperty("--fit-top");
        video.style.removeProperty("--fit-bottom");
        return;
      }
      // Keep a letterboxed frame clear of the overlays, centered on screen when it fits.
      let insetTop = 0;
      let insetBottom = 0;
      let clear = false;
      if (!videoPortrait && top && bottom) {
        const start = top.offsetHeight + GAP;
        const end = height - bottom.offsetHeight - GAP;
        const frame = width / aspect;
        if (end - start >= frame) {
          insetTop = Math.min(Math.max((height - frame) / 2, start), end - frame);
          insetBottom = height - insetTop - frame;
          clear = true;
        } else if (end - start >= height / 4) {
          insetTop = start;
          insetBottom = height - end;
          clear = true;
        }
      }
      root.dataset.fit = clear ? "contain-clear" : "contain";
      video.style.setProperty("--fit-top", `${insetTop}px`);
      video.style.setProperty("--fit-bottom", `${insetBottom}px`);
    };

    update();
    const observer = new ResizeObserver(update);
    [root, top, bottom].forEach((element) => element && observer.observe(element));
    video.addEventListener("loadedmetadata", update);
    video.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      video.removeEventListener("loadedmetadata", update);
      video.removeEventListener("resize", update);
    };
  }, [videoRef]);
}
