import {
  FeltButton,
  FeltHeader,
  MomentRow,
  SmileCount,
  VideoCard,
} from "../felt/components";
import {
  DEMO_VIDEO,
  NEXT_VIDEO,
  asset,
  figmaSession,
  formatSmileDuration,
  readSession,
} from "./data";

export function Summary({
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
  const session = readSession() ?? figmaSession();
  const smileLabel = `${session.smileCount} ${session.smileCount === 1 ? "smile" : "smiles"}`;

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
            <h1>You felt this</h1>
            <p>
              {DEMO_VIDEO.title} · {DEMO_VIDEO.creator}
            </p>
          </div>
          <SmileCount
            size="stat"
            count={smileLabel}
            detail={formatSmileDuration(session.totalSmileDurationMs)}
          />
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
            <p>These smiles were shared with Clara Osei, without your name.</p>
            <button type="button" onClick={onShared}>
              What is shared
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
