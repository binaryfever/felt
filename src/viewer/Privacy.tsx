import { FeltButton, FeltHeader } from "../felt/components";

const SECTIONS = [
  {
    title: "What Felt reads",
    body: "While a video plays, Felt checks for a single signal: whether you are smiling.",
  },
  {
    title: "What is recorded",
    body: "Your camera video is never recorded or saved.",
  },
  {
    title: "What the creator sees",
    body: "When you smiled, how long, and at which moments in the video. Never your face, your video, or your name.",
  },
  {
    title: "Watching without the camera",
    body: "You can always choose Watch without camera. Felt reads nothing, and your summary says detection was off.",
  },
];

export function Privacy({
  layout,
  onHome,
  onWatch,
  onPrivacy,
  onMenu,
  onStart,
  onBack,
}: {
  layout: "desktop" | "mobile";
  onHome: () => void;
  onWatch: () => void;
  onPrivacy: () => void;
  onMenu: () => void;
  onStart: () => void;
  onBack: () => void;
}) {
  return (
    <div className="viewer-page">
      <FeltHeader
        layout={layout}
        current="privacy"
        onLogoClick={onHome}
        onWatch={onWatch}
        onPrivacy={onPrivacy}
        onMenu={onMenu}
      />
      <main className="viewer-privacy">
        <article className="viewer-privacy-article">
          <div className="viewer-privacy-intro">
            <h1>What Felt reads and shares</h1>
            <p>Felt uses your camera for one thing: noticing when you smile while you watch.</p>
          </div>
          {SECTIONS.map((section) => (
            <section key={section.title}>
              <h2>{section.title}</h2>
              <p>{section.body}</p>
            </section>
          ))}
          <div className="viewer-privacy-actions">
            <FeltButton label="Start watching" onClick={onStart} />
            <FeltButton label="Back" style="text" onClick={onBack} />
          </div>
        </article>
      </main>
    </div>
  );
}
