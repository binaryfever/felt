import { useEffect, useId, useRef, useState } from "react";
import { VideoOff } from "lucide-react";
import { WatchFeedback, type CameraStatus } from "../felt/components";

const ANNOUNCEMENTS: Record<CameraStatus, string> = {
  loading: "Starting camera",
  reading: "Camera on",
  smiling: "Camera on",
  "no-face": "Camera on. Can't see your face",
  off: "Camera off",
};

export function CameraPill({
  state,
  count,
  onTurnOff,
  onTurnOn,
}: {
  state: CameraStatus;
  count?: string;
  onTurnOff?: () => void;
  onTurnOn?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const expanded = open && Boolean(onTurnOff);

  useEffect(() => {
    if (!onTurnOff) setOpen(false);
  }, [onTurnOff]);

  useEffect(() => {
    if (!expanded) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [expanded]);

  return (
    <div
      ref={rootRef}
      className="viewer-camera-pill"
      tabIndex={-1}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <span className="viewer-sr-only" role="status">
        {ANNOUNCEMENTS[state]}
      </span>
      <WatchFeedback
        state={state}
        count={count}
        onClick={onTurnOff ? () => setOpen((value) => !value) : undefined}
        expanded={expanded}
        controls={expanded ? menuId : undefined}
        buttonRef={buttonRef}
        onTurnOn={
          onTurnOn &&
          (() => {
            rootRef.current?.focus({ preventScroll: true });
            onTurnOn();
          })
        }
      />
      {expanded && (
        <div id={menuId} className="viewer-camera-menu">
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              rootRef.current?.focus({ preventScroll: true });
              onTurnOff?.();
            }}
          >
            <VideoOff size={16} strokeWidth={2} aria-hidden />
            Turn off camera
          </button>
        </div>
      )}
    </div>
  );
}
