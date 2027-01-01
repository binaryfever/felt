import { VideoOff } from "lucide-react";
import { useEffect, useState } from "react";
import {
  FeltButton,
  FeltHeader,
  MomentRow,
  SmileCount,
  VideoCard,
} from "../components";
import type { WatchSession } from "./types";
import {
  formatDurationSeconds,
  formatSmileCount,
  formatSmileSeconds,
  formatVideoTime,
} from "./format";

const base = import.meta.env.BASE_URL;
const fallbackThumb = `${base}preview/thumb.png`;

export function SummaryScreen({
  session,
  onWatchAgain,
  onDone,
  onPrivacy,
}: {
  session: WatchSession;
  onWatchAgain: () => void;
  onDone: () => void;
  onPrivacy: () => void;
}) {
  const [mobile, setMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 800px)").matches
  );
  const detectionOff = session.detection === "off";

  useEffect(() => {
    const mql = window.matchMedia("(max-width: 800px)");
    const update = () => setMobile(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, []);

  return (
    <div className="felt-summary-page">
      <FeltHeader layout={mobile ? "mobile" : "desktop"} />
      <div className="felt-summary-host">
        <div className="felt-summary-title">
          <h1>{detectionOff ? "You watched this" : "You felt this"}</h1>
          <p className="felt-summary-video-title">Sunday Morning, Unedited · Clara Osei</p>
        </div>

        {detectionOff ? (
          <div className="felt-detection-off">
            <VideoOff size={20} strokeWidth={2} />
            <p>
              Detection was off, so there are no smile moments for this video. Allow the camera next
              time to see yours.
            </p>
          </div>
        ) : (
          <>
            <div className="felt-summary-stats">
              <SmileCount
                count={formatSmileCount(session.smileCount)}
                size="stat"
                detail={formatSmileSeconds(session.totalSmileDurationMs)}
              />
            </div>
            <div className="felt-summary-moments">
              {session.moments.map((moment, index) => (
                <MomentRow
                  key={`${moment.videoTime}-${index}`}
                  src={moment.thumbUrl ?? fallbackThumb}
                  time={formatVideoTime(moment.videoTime)}
                  duration={formatDurationSeconds(moment.durationMs)}
                  first={index === 0}
                />
              ))}
            </div>
          </>
        )}

        <div className="felt-summary-up-next">
          <span className="felt-summary-eyebrow">Up next</span>
          <VideoCard src={`${base}preview/thumb.png`} layout="row" />
          <FeltButton label="Next video" onClick={onWatchAgain} />
        </div>
        <div className="felt-summary-secondary">
          <FeltButton label="Watch again" style="text" onClick={onWatchAgain} />
          <FeltButton label="Done for now" style="text" onClick={onDone} />
        </div>
        {detectionOff ? (
          <button type="button" className="felt-summary-link" onClick={onPrivacy}>
            What Felt reads and shares
          </button>
        ) : (
          <div className="felt-summary-privacy">
            <p>These smiles were shared with Clara Osei, without your name.</p>
            <button type="button" className="felt-summary-link" onClick={onPrivacy}>
              What is shared
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
