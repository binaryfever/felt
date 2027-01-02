import { FeltButton, FeltHeader } from "../felt/components";

export function Done({
  layout,
  onHome,
  onWatch,
  onPrivacy,
  onMenu,
  onStartOver,
  onHow,
}: {
  layout: "desktop" | "mobile";
  onHome: () => void;
  onWatch: () => void;
  onPrivacy: () => void;
  onMenu: () => void;
  onStartOver: () => void;
  onHow: () => void;
}) {
  return (
    <div className="viewer-page">
      <FeltHeader
        layout={layout}
        onLogoClick={onHome}
        onWatch={onWatch}
        onPrivacy={onPrivacy}
        onMenu={onMenu}
      />
      <main className="viewer-done">
        <div className="viewer-done-inner">
          <h1>That was real.</h1>
          <p>Come back anytime for another good moment.</p>
          <div className="viewer-done-actions">
            <FeltButton label="Start over" onClick={onStartOver} className="viewer-full-btn" />
            <FeltButton label="How Felt works" style="text" onClick={onHow} />
          </div>
        </div>
      </main>
    </div>
  );
}
