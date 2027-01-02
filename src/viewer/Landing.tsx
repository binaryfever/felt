import { FeltButton, PhotoBlob } from "../felt/components";
import { FeltLogo } from "../felt/Logo";
import { asset } from "./data";

const DESKTOP_BLOBS = [
  { id: "p13", src: "photos/p13.png", shape: 0 as const, cast: "pink" as const, left: "-7.01%", top: "-9%", width: "30%", height: "33%", delay: 0 },
  { id: "p04", src: "photos/p04.png", shape: 1 as const, cast: "mint" as const, left: "37.01%", top: "-8%", width: "25.97%", height: "29%", delay: 1 },
  { id: "p08", src: "photos/p08.png", shape: 2 as const, cast: "peach" as const, left: "77.99%", top: "-8%", width: "30%", height: "33%", delay: 2 },
  { id: "p05", src: "photos/p05.png", shape: 3 as const, cast: "coral" as const, left: "-9.03%", top: "35%", width: "27.01%", height: "32%", delay: 3 },
  { id: "p06", src: "photos/p06.png", shape: 0 as const, cast: "mint" as const, left: "82.01%", top: "34%", width: "27.01%", height: "32%", delay: 4 },
  { id: "p10", src: "photos/p10.png", shape: 2 as const, cast: "peach" as const, left: "-5.97%", top: "74%", width: "29.03%", height: "33%", delay: 5 },
  { id: "p17", src: "photos/p17.png", shape: 3 as const, cast: "pink" as const, left: "37.99%", top: "79%", width: "25%", height: "29%", delay: 6 },
  { id: "p16", src: "photos/p16.png", shape: 1 as const, cast: "coral" as const, left: "77.01%", top: "74%", width: "30%", height: "33%", delay: 7 },
];

const MOBILE_BLOBS = [
  { id: "p15", src: "photos/p15.png", shape: 0 as const, cast: "peach" as const, left: "-17.95%", top: "-6.04%", width: "65.9%", height: "27.01%", delay: 0 },
  { id: "p06m", src: "photos/p06.png", shape: 1 as const, cast: "pink" as const, left: "54.1%", top: "-4.98%", width: "64.1%", height: "25.95%", delay: 1 },
  { id: "p05m", src: "photos/p05.png", shape: 2 as const, cast: "coral" as const, left: "-20%", top: "77.01%", width: "67.95%", height: "27.96%", delay: 2 },
  { id: "p10m", src: "photos/p10.png", shape: 3 as const, cast: "mint" as const, left: "54.1%", top: "77.96%", width: "65.9%", height: "27.01%", delay: 3 },
];

export function Landing({
  onWatch,
  onCreators,
}: {
  onWatch: () => void;
  onCreators: () => void;
}) {
  return (
    <div className="viewer-landing">
      <div className="viewer-blobs viewer-blobs-desktop" aria-hidden>
        {DESKTOP_BLOBS.map((blob) => (
          <div
            key={blob.id}
            className="viewer-blob"
            style={{
              left: blob.left,
              top: blob.top,
              width: blob.width,
              height: blob.height,
              animationDuration: `${20 + blob.delay * 3}s`,
            }}
          >
            <PhotoBlob
              src={asset(blob.src)}
              shape={blob.shape}
              cast={blob.cast}
              width="100%"
              height="100%"
              clipId={`landing-${blob.id}`}
            />
          </div>
        ))}
      </div>
      <div className="viewer-blobs viewer-blobs-mobile" aria-hidden>
        {MOBILE_BLOBS.map((blob) => (
          <div
            key={blob.id}
            className="viewer-blob"
            style={{
              left: blob.left,
              top: blob.top,
              width: blob.width,
              height: blob.height,
              animationDuration: `${20 + blob.delay * 3}s`,
            }}
          >
            <PhotoBlob
              src={asset(blob.src)}
              shape={blob.shape}
              cast={blob.cast}
              width="100%"
              height="100%"
              clipId={`landing-${blob.id}`}
            />
          </div>
        ))}
      </div>
      <div className="viewer-landing-hero">
        <FeltLogo height={76} />
        <h1>
          Just you and the <span>moment.</span>
        </h1>
        <p>Watch one video with your camera on. Felt shows you the moments that made you smile.</p>
        <div className="viewer-landing-actions">
          <FeltButton label="Watch now" onClick={onWatch} className="viewer-full-btn" />
          <FeltButton label="For creators" style="text" onClick={onCreators} />
        </div>
      </div>
    </div>
  );
}
