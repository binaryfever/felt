import { TriangleAlert } from "lucide-react";
import { FeltButton, FeltHeader } from "../components";

export function VideoErrorScreen({
  layout,
  cameraWasOn,
  onHome,
  onWatch,
  onPrivacy,
  onMenu,
  onRetry,
  onBack,
}: {
  layout: "desktop" | "mobile";
  cameraWasOn: boolean;
  onHome?: () => void;
  onWatch?: () => void;
  onPrivacy?: () => void;
  onMenu?: () => void;
  onRetry: () => void;
  onBack: () => void;
}) {
  return (
    <div className="felt-video-error-host">
      <FeltHeader
        layout={layout}
        tone="on-video"
        current="watch"
        onLogoClick={onHome}
        onWatch={onWatch}
        onPrivacy={onPrivacy}
        onMenu={onMenu}
      />
      <div className="felt-video-error-card">
        <TriangleAlert size={26} strokeWidth={2} />
        <h2>This video won&apos;t play</h2>
        <p>
          Check your connection and try again.
          {cameraWasOn && " Your camera is paused until the video plays."}
        </p>
        <div className="felt-video-error-actions">
          <FeltButton label="Try again" onClick={onRetry} />
          <FeltButton label="Back to start" style="text" onClick={onBack} />
        </div>
      </div>
    </div>
  );
}
