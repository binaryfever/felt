import { VideoOff } from "lucide-react";
import {
  FeltButton,
  FeltHeader,
  MomentRow,
  SmileCount,
  VideoCard,
} from "../felt/components";
import { formatSmileCount, formatSmileSeconds } from "../felt/camera";
import { DEMO_VIDEO, NEXT_VIDEO, asset, type ViewerSession } from "./data";

export function Summary({
  session,
  layout,
  onHome,
  onWatch,
  onPrivacy,
  onMenu,
  onNext,
  onAgain,
  onDone,
  onShared,
}: {
  session: ViewerSession;
  layout: "desktop" | "mobile";
  onHome: () => void;
  onWatch: () => void;
  onPrivacy: () => void;
  onMenu: () => void;
  onNext: () => void;
  onAgain: () => void;
  onDone: () => void;
  onShared: () => void;
}) {
  const detectionOff = session.detection === "off";
  const hasSmiles = !detectionOff && session.smileCount > 0;
  // "No smiles this time" is proposed copy, pending approval.
  const heading = detectionOff ? "You watched this" : hasSmiles ? "You felt this" : "No smiles this time";

  return (
    <div className="viewer-page">
      <FeltHeader
        layout={layout}
        onLogoClick={onHome}
        onWatch={onWatch}
        onPrivacy={onPrivacy}
        onMenu={onMenu}
      />
      <main className="viewer-summary">
        <div className="viewer-summary-inner">
          <div className="viewer-summary-title">
            <h1>{heading}</h1>
            <p>
              {DEMO_VIDEO.title} · {DEMO_VIDEO.creator}
            </p>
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
              <SmileCount
                size="stat"
                count={formatSmileCount(session.smileCount)}
                detail={formatSmileSeconds(session.totalSmileDurationMs)}
              />
              {hasSmiles && (
                <div className="viewer-moments">
                  {session.moments.map((moment, index) => (
                    <MomentRow
                      key={`${moment.time}-${index}`}
                      src={moment.src}
                      time={moment.time}
                      label={moment.label}
                      duration={moment.duration}
                      first={index === 0}
                    />
                  ))}
                </div>
              )}
            </>
          )}
          <div className="viewer-up-next">
            <p>Up next</p>
            <VideoCard
              src={asset("preview/golden-hour.png")}
              title={NEXT_VIDEO.title}
              meta={NEXT_VIDEO.meta}
              layout="row"
            />
            <FeltButton label="Next video" onClick={onNext} className="viewer-full-btn" />
          </div>
          <div className="viewer-summary-actions">
            <FeltButton label="Watch again" style="text" onClick={onAgain} />
            <FeltButton label="Done for now" style="text" onClick={onDone} />
          </div>
          <div className="viewer-summary-privacy">
            {hasSmiles && <p>These smiles were shared with Clara Osei, without your name.</p>}
            <button type="button" onClick={onShared}>
              {hasSmiles ? "What is shared" : "What Felt reads and shares"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
