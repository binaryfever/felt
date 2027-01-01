import { useEffect, useState } from "react";
import { FeltButton, FeltHeader } from "../components";

export function PrivacyScreen({ onBack }: { onBack: () => void }) {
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
    <div className="felt-privacy-page">
      <FeltHeader layout={mobile ? "mobile" : "desktop"} />
      <article className="felt-privacy-body">
        <h1>What Felt reads and shares</h1>
        <p className="felt-privacy-lead">
          Felt uses your camera for one thing: noticing when you smile while you watch.
        </p>
        <section>
          <h2>What Felt reads</h2>
          <p>While a video plays, Felt checks for a single signal: whether you are smiling.</p>
        </section>
        <section>
          <h2>What is recorded</h2>
          <p>Your camera video is never recorded or saved.</p>
        </section>
        <section>
          <h2>What the creator sees</h2>
          <p>
            When you smiled, how long, and at which moments in the video. Never your face, your
            video, or your name.
          </p>
        </section>
        <section>
          <h2>Watching without the camera</h2>
          <p>
            You can always choose Watch without camera. Felt reads nothing, and your summary says
            detection was off.
          </p>
        </section>
        <div className="felt-privacy-actions">
          <FeltButton label="Start watching" onClick={onBack} />
          <FeltButton label="Back" style="text" onClick={onBack} />
        </div>
      </article>
    </div>
  );
}
