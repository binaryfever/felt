import type { ReactNode } from "react";
import { feltTokens } from "./tokens";
import { FeltLogo } from "./Logo";
import { DEMO_MOMENT_STILLS, DEMO_VIDEO_DURATION, DEMO_VIDEO_POSTER } from "./demoVideo";
import {
  Annotation,
  CameraDot,
  CameraFallbackBanner,
  CameraModal,
  CopyShareLink,
  CreatorRow,
  DurationBadge,
  FeltButton,
  FeltHeader,
  FeltIconButton,
  FeltMenuOverlay,
  FeltToast,
  MomentRow,
  PhotoBlob,
  ProgressBar,
  SmileCount,
  StatTile,
  StudioVideoRow,
  TextField,
  UploadDropZone,
  UploadFileRow,
  VideoCard,
  WatchFeedback,
} from "./components";

const base = import.meta.env.BASE_URL;

function Pair({
  title,
  figma,
  children,
}: {
  title: string;
  figma: string;
  children: ReactNode;
}) {
  return (
    <section
      className={`felt-pair${/Header|Studio|Upload|Menu|Fallback|Foundations/.test(title) ? " felt-pair-stack" : ""}`}
      id={title.toLowerCase().replace(/\s+/g, "-")}
    >
      <div>
        <h2>{title}</h2>
        <p>Figma</p>
        <img src={`${base}figma-ref/${figma}`} alt={`${title} in Figma`} />
      </div>
      <div>
        <p>Built</p>
        <div className="felt-built">{children}</div>
      </div>
    </section>
  );
}

export default function Preview() {
  return (
    <div className="felt-root felt-preview">
      <FeltLogo height={28} />
      <h1>Felt tokens and base components</h1>
      <p>
        Tokens follow DESIGN.md and the Figma Felt · Tokens collection. Figma currently has 49
        variables. The ticket counted 33 before the v1.4 spacing scale.
      </p>

      <h2 id="token-table">Token table</h2>
      <table>
        <thead>
          <tr>
            <th>Token</th>
            <th>DESIGN.md</th>
            <th>Code</th>
            <th>Figma</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {feltTokens.map((token) => (
            <tr key={token.name}>
              <td>
                <span className="felt-swatch" style={{ background: token.value, display: "inline-block" }} />{" "}
                {token.name}
              </td>
              <td>{token.design}</td>
              <td>
                <code>{token.cssVar}</code> {token.value}
              </td>
              <td>{token.figma}</td>
              <td>{token.note ?? (token.design === "not listed" ? "Mismatch: missing from DESIGN.md" : "Match")}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <Pair title="Foundations" figma="foundations.png">
        <img src={`${base}figma-ref/foundations.png`} alt="Foundations reference" />
      </Pair>

      <Pair title="Button" figma="button.png">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <FeltButton label="Start watching" />
          <FeltButton label="Start watching" size="small" />
          <FeltButton label="Start watching" disabled />
          <FeltButton label="Start watching" size="small" disabled />
          <FeltButton label="Start watching" style="secondary" />
          <FeltButton label="Start watching" style="secondary" size="small" />
          <FeltButton label="Start watching" style="text" />
          <FeltButton label="Start watching" style="text" size="small" />
        </div>
      </Pair>

      <Pair title="Moment Row" figma="moment-row.png">
        <MomentRow src={DEMO_MOMENT_STILLS[0]} time="0:04" label="They lock eyes" duration="4s" />
      </Pair>

      <Pair title="Video Card Row" figma="video-card-row.png">
        <VideoCard src={`${base}preview/thumb.png`} layout="row" />
      </Pair>

      <Pair title="Studio Video Row" figma="studio-video-row.png">
        <StudioVideoRow src={DEMO_VIDEO_POSTER} />
        <StudioVideoRow src={DEMO_VIDEO_POSTER} layout="mobile" />
      </Pair>

      <Pair title="Stat Tile" figma="stat-tile.png">
        <div style={{ display: "flex", gap: 24 }}>
          <StatTile value="71%" label="Felt rate" detail="of sessions had at least one smile" />
          <StatTile
            value="71%"
            label="Felt rate"
            detail="of sessions had at least one smile"
            emphasis="default"
          />
        </div>
      </Pair>

      <Pair title="Camera Modal" figma="camera-modal.png">
        <CameraModal />
      </Pair>

      <Pair title="Smile Count" figma="smile-count.png">
        <div style={{ display: "flex", gap: 24 }}>
          <SmileCount count="2 smiles" />
          <SmileCount count="2 smiles" size="stat" detail="across 10 seconds" />
        </div>
      </Pair>

      <Pair title="Logo" figma="logo.png">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
          <FeltLogo height={64} />
          <span style={{ background: "var(--color-accent)", padding: 12, display: "inline-flex" }}>
            <FeltLogo color="white" height={64} />
          </span>
          <FeltLogo kind="lockup-stacked" height={64} />
          <FeltLogo kind="symbol" height={40} />
          <FeltLogo kind="symbol-small" height={24} />
        </div>
      </Pair>

      <Pair title="Icon Button" figma="icon-button.png">
        <div style={{ display: "flex", gap: 8 }}>
          <FeltIconButton icon="x" label="Close" />
          <FeltIconButton icon="menu" label="Menu" />
          <FeltIconButton icon="arrow-left" label="Back" />
          <FeltIconButton icon="link" label="Copy link" />
        </div>
      </Pair>

      <Pair title="Header Desktop" figma="header-desktop.png">
        <FeltHeader avatarSrc={`${base}preview/avatar.png`} />
        <FeltHeader space="studio" avatarSrc={`${base}preview/avatar.png`} />
        <FeltHeader space="studio" page="upload" avatarSrc={`${base}preview/avatar.png`} />
      </Pair>

      <Pair title="Header Mobile" figma="header-mobile.png">
        <FeltHeader layout="mobile" />
        <FeltHeader layout="mobile" space="studio" avatarSrc={`${base}preview/avatar.png`} />
      </Pair>

      <Pair title="Toast" figma="toast.png">
        <FeltToast />
      </Pair>

      <Pair title="Text Field" figma="text-field.png">
        <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
          <TextField />
          <TextField lines="multi" />
        </div>
      </Pair>

      <Pair title="Video Card" figma="video-card.png">
        <VideoCard src={`${base}preview/thumb.png`} />
        <VideoCard src={`${base}preview/thumb.png`} layout="row" />
      </Pair>

      <Pair title="Watch Feedback" figma="watch-feedback.png">
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", background: "#5e5e68", padding: 16 }}>
          <WatchFeedback />
          <WatchFeedback state="smiling" />
          <WatchFeedback state="no-face" count="0 smiles" />
          <WatchFeedback state="off" />
          <WatchFeedback state="off" onTurnOn={() => {}} />
        </div>
      </Pair>

      <Pair title="Copy Share Link" figma="copy-share-link.png">
        <CopyShareLink />
        <CopyShareLink copied />
      </Pair>

      <Pair title="Camera Dot" figma="camera-dot.png">
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <CameraDot />
          <CameraDot state="smiling" />
          <CameraDot state="no-face" />
          <CameraDot state="off" />
          <CameraDot state="loading" />
        </div>
      </Pair>

      <Pair title="Camera Fallback" figma="camera-fallback.png">
        <div style={{ display: "grid", gap: 12 }}>
          <CameraFallbackBanner reason="denied" />
          <CameraFallbackBanner reason="missing" />
          <CameraFallbackBanner reason="busy" />
          <CameraFallbackBanner reason="models" />
        </div>
      </Pair>

      <Pair title="Creator Row" figma="creator-row.png">
        <div style={{ display: "flex", gap: 24 }}>
          <div style={{ background: "#17171a", padding: 16 }}>
            <CreatorRow src={`${base}preview/avatar.png`} tone="on-video" />
          </div>
          <CreatorRow src={`${base}preview/avatar.png`} />
        </div>
      </Pair>

      <Pair title="Upload Drop Zone" figma="upload-drop-zone.png">
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
          <UploadDropZone />
          <UploadDropZone error />
        </div>
      </Pair>

      <Pair title="Upload File Row" figma="upload-file-row.png">
        <UploadFileRow />
        <UploadFileRow state="processing" />
      </Pair>

      <Pair title="Menu Overlay" figma="menu-overlay.png">
        <FeltMenuOverlay />
      </Pair>

      <h2>Photo blob</h2>
      <PhotoBlob src={`${base}preview/thumb.png`} />
      <Annotation />
      <DurationBadge duration={DEMO_VIDEO_DURATION} />
      <ProgressBar />
    </div>
  );
}
