import { findStudioVideo } from "../felt/studio/data";
import { DEMO_VIDEO, DEMO_VIDEO_ID } from "./data";

export function isKnownVideo(id: string | undefined): id is string {
  return Boolean(id && findStudioVideo(id));
}

// Every video plays the shared demo clip, so only the title differs.
export function videoTitle(id: string) {
  return findStudioVideo(id)?.title ?? DEMO_VIDEO.title;
}

export function watchPath(id: string | undefined) {
  return `/watch/${isKnownVideo(id) ? id : DEMO_VIDEO_ID}`;
}
