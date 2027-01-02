import { useEffect, type RefObject } from "react";
import { matchPath } from "react-router";
import { findStudioVideo } from "../felt/studio/data";

const PAGE_TITLES: Record<string, string> = {
  "/": "Home",
  "/summary": "Summary",
  "/done": "Done",
  "/privacy": "Privacy",
  "/studio": "Studio",
};

export function screenTitle(pathname: string) {
  const path = pathname.replace(/\/+$/, "") || "/";
  const page = PAGE_TITLES[path];
  if (page) return `${page} · Felt`;
  const watching = matchPath("/watch/:videoId", path);
  const watched = watching && findStudioVideo(watching.params.videoId ?? "");
  if (watched) return `${watched.title} · Felt`;
  const detail = matchPath("/studio/videos/:videoId", path);
  if (detail) {
    const video = findStudioVideo(detail.params.videoId ?? "");
    return `${video?.title ?? "Video not found"} · Studio · Felt`;
  }
  return "Felt";
}

function screenHeading(root: HTMLElement) {
  // An open consent dialog owns focus while it is up.
  if (root.querySelector("dialog.felt-modal-shell")) return null;
  return root.querySelector<HTMLElement>("h1") ?? root.querySelector<HTMLElement>("h2");
}

/**
 * Sets the page title and moves focus to the main heading whenever the screen
 * changes, including changes inside one route such as consent to player.
 */
export function useScreenFocus(rootRef: RefObject<HTMLElement>, pathname: string) {
  useEffect(() => {
    document.title = screenTitle(pathname);
  }, [pathname]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let current = screenHeading(root);
    const observer = new MutationObserver(() => {
      const next = screenHeading(root);
      if (next === current) return;
      current = next;
      if (!next) return;
      next.tabIndex = -1;
      next.focus({ preventScroll: true });
    });
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [rootRef]);
}
