import { TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";
import { FeltButton, FeltHeader } from "../components";

export function VideoErrorScreen({
  onRetry,
  onBack,
}: {
  onRetry: () => void;
  onBack: () => void;
}) {
  const [mobile, setMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 800px)").matches
  );

  useEffect(() => {
    const mql = window.matchMedia("(max-width: 800px)");
    const update = () => setMobile(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, []);

  return (
    <div className="felt-video-error-host">
      <FeltHeader layout={mobile ? "mobile" : "desktop"} tone="on-video" />
      <div className="felt-video-error-card">
        <TriangleAlert size={26} strokeWidth={2} />
        <h2>This video won&apos;t play</h2>
        <p>Check your connection and try again. Your camera is paused until the video plays.</p>
        <div className="felt-video-error-actions">
          <FeltButton label="Try again" onClick={onRetry} />
          <FeltButton label="Back to start" style="text" onClick={onBack} />
        </div>
      </div>
    </div>
  );
}
