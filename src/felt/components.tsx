import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Link,
  Lock,
  Menu,
  Smile,
  TriangleAlert,
  Upload,
  Video,
  VideoOff,
  X,
} from "lucide-react";
import { FeltLogo } from "./Logo";

export function FeltButton({
  label,
  style = "primary",
  size = "large",
  disabled,
  onClick,
  type = "button",
  className,
}: {
  label: string;
  style?: "primary" | "secondary" | "text";
  size?: "large" | "small";
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
}) {
  return (
    <button
      type={type}
      className={`felt-btn felt-btn-${style} felt-btn-${size === "large" ? "lg" : "sm"}${className ? ` ${className}` : ""}`}
      disabled={disabled}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

export function FeltIconButton({
  icon,
  tone = "light",
  label,
  onClick,
}: {
  icon: "x" | "menu" | "arrow-left" | "link";
  tone?: "light" | "on-video";
  label: string;
  onClick?: () => void;
}) {
  const Icon = { x: X, menu: Menu, "arrow-left": ArrowLeft, link: Link }[icon];
  return (
    <button
      type="button"
      className={`felt-icon-btn${tone === "on-video" ? " felt-icon-btn-on-video" : ""}`}
      aria-label={label}
      onClick={onClick}
    >
      <Icon size={24} strokeWidth={2} />
    </button>
  );
}

export function FeltAvatar({
  src,
  alt = "",
  onVideo = false,
  size = 40,
}: {
  src: string;
  alt?: string;
  onVideo?: boolean;
  size?: number;
}) {
  return (
    <img
      className={`felt-avatar${onVideo ? " felt-avatar-on-video" : ""}`}
      src={src}
      alt={alt}
      width={size}
      height={size}
      style={{ width: size, height: size }}
    />
  );
}

export function FeltHeader({
  layout = "desktop",
  space = "viewer",
  tone = "light",
  page = "default",
  avatarSrc,
  showUpload = true,
  current,
  onLogoClick,
  onYourVideos,
  onViewAsViewer,
  onWatch,
  onPrivacy,
  onMenu,
}: {
  layout?: "desktop" | "mobile";
  space?: "viewer" | "studio";
  tone?: "light" | "on-video";
  page?: "default" | "upload";
  avatarSrc?: string;
  showUpload?: boolean;
  current?: "watch" | "privacy";
  onLogoClick?: () => void;
  onYourVideos?: () => void;
  onViewAsViewer?: () => void;
  onWatch?: () => void;
  onPrivacy?: () => void;
  onMenu?: () => void;
}) {
  const logoColor = tone === "on-video" ? "white" : "primary";
  const logoHeight = layout === "desktop" ? 56 : 48;
  const logo = <FeltLogo color={logoColor} height={logoHeight} />;
  return (
    <header
      className={`felt-header felt-header-${layout}${tone === "on-video" ? " felt-header-on-video" : ""}`}
    >
      <div className="felt-header-brand">
        {onLogoClick ? (
          <button
            type="button"
            className="felt-header-logo"
            onClick={onLogoClick}
            aria-label={space === "studio" ? "Studio home" : "Home"}
          >
            {logo}
          </button>
        ) : (
          logo
        )}
        {space === "studio" && <span className="felt-header-studio-label">Studio</span>}
      </div>
      {layout === "mobile" && space === "viewer" ? (
        <FeltIconButton icon="menu" tone={tone} label="Open menu" onClick={onMenu} />
      ) : (
        <nav className="felt-header-nav">
          {space === "viewer" ? (
            <>
              {onWatch ? (
                <button type="button" className={current === "watch" ? "felt-header-current" : undefined} onClick={onWatch}>
                  Watch
                </button>
              ) : (
                <span>Watch</span>
              )}
              {onPrivacy ? (
                <button type="button" className={current === "privacy" ? "felt-header-current" : undefined} onClick={onPrivacy}>
                  Privacy
                </button>
              ) : (
                <span>Privacy</span>
              )}
            </>
          ) : (
            <>
              {layout === "desktop" && (
                <>
                  {onYourVideos ? (
                    <button
                      type="button"
                      className="felt-header-link"
                      style={{ color: page === "default" ? "var(--color-ink)" : undefined, fontWeight: page === "default" ? 600 : 500 }}
                      onClick={onYourVideos}
                    >
                      Your videos
                    </button>
                  ) : (
                    <span style={{ color: page === "default" ? "var(--color-ink)" : undefined, fontWeight: page === "default" ? 600 : 500 }}>
                      Your videos
                    </span>
                  )}
                  {onViewAsViewer ? (
                    <button type="button" className="felt-header-link" onClick={onViewAsViewer}>
                      View as viewer
                    </button>
                  ) : (
                    <span>View as viewer</span>
                  )}
                </>
              )}
              {layout === "mobile" && onViewAsViewer && (
                <button type="button" className="felt-header-link" onClick={onViewAsViewer}>
                  View as viewer
                </button>
              )}
              {showUpload && (
                <FeltButton
                  label="Upload"
                  size="small"
                  style={page === "upload" ? "secondary" : "primary"}
                />
              )}
              {avatarSrc && (
                <span className="felt-header-account">
                  <FeltAvatar src={avatarSrc} size={32} />
                  {layout === "desktop" && "@claraosei"}
                </span>
              )}
            </>
          )}
        </nav>
      )}
    </header>
  );
}

export function FeltMenuOverlay({
  current = "Watch",
  onClose,
  onNavigate,
  screen = false,
}: {
  current?: "Home" | "Watch" | "Privacy";
  onClose?: () => void;
  onNavigate?: (item: "Home" | "Watch" | "Privacy") => void;
  screen?: boolean;
}) {
  return (
    <div className={`felt-menu${screen ? " felt-menu-screen" : ""}`}>
      <div className="felt-menu-top">
        <FeltLogo height={48} />
        <FeltIconButton icon="x" label="Close menu" onClick={onClose} />
      </div>
      <div className="felt-menu-items">
        {(["Home", "Watch", "Privacy"] as const).map((item) => (
          <button
            key={item}
            type="button"
            className={`felt-menu-item${item === current ? " felt-menu-item-current" : ""}`}
            onClick={() => onNavigate?.(item)}
          >
            {item === current && <span className="felt-menu-marker" />}
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}

export function DurationBadge({ duration }: { duration: string }) {
  return <span className="felt-duration">{duration}</span>;
}

export function ProgressBar({
  value = 0.47,
  tone = "light",
}: {
  value?: number;
  tone?: "light" | "on-video";
}) {
  return (
    <div className="felt-progress">
      <div className="felt-progress-fill" style={{ width: `${Math.round(value * 100)}%` }} />
      <div className={tone === "on-video" ? "felt-progress-track-video" : "felt-progress-track-light"} />
    </div>
  );
}

export type CameraStatus = "reading" | "smiling" | "no-face" | "off" | "loading";

export function CameraDot({ state = "reading" }: { state?: CameraStatus }) {
  const label = {
    reading: "Camera on",
    smiling: "Camera on",
    "no-face": "Camera on",
    off: "Camera off",
    loading: "Starting camera",
  }[state];
  const Icon = state === "off" ? VideoOff : Video;
  return (
    <span className={`felt-camera-dot felt-camera-${state}`}>
      <Icon size={16} strokeWidth={2} aria-hidden />
      <span className="felt-camera-text">
        {label}
        {state === "smiling" && <span className="felt-camera-detail">You're smiling</span>}
        {state === "no-face" && <span className="felt-camera-detail">Can't see your face</span>}
      </span>
    </span>
  );
}

export function SmileCount({
  count,
  size = "inline",
  detail,
}: {
  count: string;
  size?: "inline" | "stat";
  detail?: string;
}) {
  if (size === "stat") {
    return (
      <div className="felt-smile-stat">
        <strong>{count}</strong>
        {detail && <span>{detail}</span>}
      </div>
    );
  }
  return (
    <span className="felt-smile-inline">
      <Smile size={16} strokeWidth={2} />
      {count}
    </span>
  );
}

export function WatchFeedback({
  state = "reading",
  count,
  onClick,
  expanded,
  controls,
  buttonRef,
  onTurnOn,
}: {
  state?: CameraStatus;
  count?: string;
  onTurnOn?: () => void;
  onClick?: () => void;
  expanded?: boolean;
  controls?: string;
  buttonRef?: React.Ref<HTMLButtonElement>;
}) {
  const live = state !== "off" && state !== "loading";
  const shownCount = count ?? (live ? (state === "reading" ? "1 smile" : "2 smiles") : undefined);
  const content = (
    <>
      <CameraDot state={state} />
      {shownCount && (
        <>
          <span className="felt-watch-divider" />
          <SmileCount count={shownCount} />
        </>
      )}
      {onClick && <ChevronDown className="felt-watch-chevron" size={14} strokeWidth={2} aria-hidden />}
    </>
  );
  if (onClick) {
    return (
      <button
        ref={buttonRef}
        type="button"
        className={`felt-watch-feedback felt-watch-feedback-button felt-watch-feedback-${state}`}
        aria-expanded={expanded}
        aria-controls={controls}
        onClick={onClick}
      >
        {content}
      </button>
    );
  }
  if (onTurnOn) {
    return (
      <div className={`felt-watch-feedback felt-watch-feedback-${state} felt-watch-feedback-action`}>
        {content}
        <span className="felt-watch-divider" />
        <button type="button" className="felt-watch-turn-on" onClick={onTurnOn}>
          Turn on camera
        </button>
      </div>
    );
  }
  return <div className={`felt-watch-feedback felt-watch-feedback-${state}`}>{content}</div>;
}

const CAMERA_ERRORS = {
  denied: ["Camera access was denied", "Allow it in your browser settings, then try again."],
  missing: ["No camera found", "Felt couldn't find a camera on this device. You can still watch."],
  busy: ["Camera is busy", "Your camera is in use by another app. Close it and try again."],
  models: ["Smile detection couldn't load", "Check your connection and try again."],
};

export function CameraFallbackBanner({
  reason = "denied",
  onRetry,
  onDismiss,
}: {
  reason?: keyof typeof CAMERA_ERRORS;
  onRetry?: () => void;
  onDismiss?: () => void;
}) {
  const [title, body] = CAMERA_ERRORS[reason];
  return (
    <div className="felt-fallback">
      <VideoOff size={20} strokeWidth={2} aria-hidden />
      <div className="felt-fallback-copy" role="status">
        <strong>{title}</strong>
        <span>{body}</span>
      </div>
      <div className="felt-fallback-actions">
        <FeltButton label="Try again" style="text" size="small" onClick={onRetry} />
        <FeltIconButton icon="x" label="Dismiss" onClick={onDismiss} />
      </div>
    </div>
  );
}

export function CameraModal({
  waiting = false,
  onBack,
  onAllow,
  onWatchWithout,
  onHowThisWorks,
}: {
  waiting?: boolean;
  onBack?: () => void;
  onAllow?: () => void;
  onWatchWithout?: () => void;
  onHowThisWorks?: () => void;
} = {}) {
  return (
    <div className="felt-modal">
      <button type="button" className="felt-modal-back" onClick={onBack}>
        <ArrowLeft size={18} strokeWidth={2} />
        Back
      </button>
      <FeltLogo kind="symbol" color="pink" height={36} />
      <h2>Watch with your smile</h2>
      <p className="felt-modal-lead">Watch one video and see the moments that made you smile.</p>
      <div>
        <div className="felt-modal-privacy">
          <Lock size={18} strokeWidth={2} />
          <p>
            Felt notices when you smile while you watch. Those moments are shared with the creator.
            Your camera video is never recorded or saved.
          </p>
        </div>
        <button type="button" className="felt-modal-how" onClick={onHowThisWorks}>
          How this works
        </button>
      </div>
      <div className="felt-modal-actions">
        <FeltButton
          label={waiting ? "Waiting for camera…" : "Allow camera"}
          disabled={waiting}
          onClick={onAllow}
        />
        <FeltButton label="Watch without camera" style="text" onClick={onWatchWithout} />
      </div>
    </div>
  );
}

export function MomentRow({
  src,
  time = "0:04",
  label = "You smiled",
  duration = "4s",
  first = false,
}: {
  src: string;
  time?: string;
  label?: string;
  duration?: string;
  first?: boolean;
}) {
  return (
    <div className="felt-moment" style={first ? { borderTop: 0 } : undefined}>
      <img src={src} alt="" />
      <div className="felt-moment-copy">
        <span className="felt-moment-time">{time}</span>
        <span className="felt-moment-label">{label}</span>
      </div>
      <span className="felt-moment-duration">{duration}</span>
    </div>
  );
}

export function StatTile({
  value,
  label,
  detail,
  emphasis = "headline",
}: {
  value: string;
  label: string;
  detail: string;
  emphasis?: "headline" | "default";
}) {
  return (
    <div className={`felt-stat felt-stat-${emphasis}`}>
      <div className="felt-stat-value">{value}</div>
      <div className="felt-stat-label">{label}</div>
      <div className="felt-stat-detail">{detail}</div>
    </div>
  );
}

export function StudioVideoRow({
  src,
  title = "Sunday Morning, Unedited",
  date = "Published Dec 29",
  duration = "0:05",
  sessions = "214",
  feltRate = "71%",
  avgSmiles = "2.4",
  layout = "desktop",
  onOpen,
  onCopy,
}: {
  src: string;
  title?: string;
  date?: string;
  duration?: string;
  sessions?: string;
  feltRate?: string;
  avgSmiles?: string;
  layout?: "desktop" | "mobile";
  onOpen?: () => void;
  onCopy?: () => void;
}) {
  const sessionsLabel = sessions.includes("session") ? sessions : `${sessions} sessions`;
  const rateLabel = feltRate.includes("felt") ? feltRate : `${feltRate} felt rate`;
  return (
    <div
      className={`felt-studio-row felt-studio-${layout}${onOpen ? " felt-studio-row-interactive" : ""}`}
      onClick={onOpen}
      onKeyDown={
        onOpen
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onOpen();
              }
            }
          : undefined
      }
      role={onOpen ? "link" : undefined}
      tabIndex={onOpen ? 0 : undefined}
    >
      <div className="felt-studio-thumb">
        <img src={src} alt="" />
        <DurationBadge duration={duration} />
      </div>
      <div className="felt-studio-info">
        <div className="felt-studio-title">{title}</div>
        <div className="felt-studio-date">{date}</div>
        {layout === "mobile" && (
          <div className="felt-studio-metrics">
            <span>{sessionsLabel}</span>
            <span>·</span>
            <span className="felt-rate">{rateLabel}</span>
          </div>
        )}
      </div>
      {layout === "desktop" && (
        <>
          <div className="felt-studio-metric">{sessions}</div>
          <div className="felt-studio-metric felt-rate">{feltRate}</div>
          <div className="felt-studio-metric">{avgSmiles}</div>
          <span
            className="felt-copy-tip"
            onClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
          >
            <FeltIconButton
              icon="link"
              label={`Copy link for ${title}`}
              onClick={onCopy}
            />
            <span className="felt-copy-tip-label">Copy link</span>
          </span>
        </>
      )}
      <span className="felt-studio-open" aria-hidden>
        <ChevronRight size={20} strokeWidth={2} />
      </span>
    </div>
  );
}

export function VideoCard({
  src,
  title = "Golden Hour, Last Light",
  meta = "Clara Osei · 2:38",
  layout = "stacked",
}: {
  src: string;
  title?: string;
  meta?: string;
  layout?: "stacked" | "row";
}) {
  if (layout === "row") {
    return (
      <div className="felt-video-row">
        <div className="felt-video-row-thumb">
          <img src={src} alt="" />
          <DurationBadge duration="2:38" />
        </div>
        <div>
          <h3>{title}</h3>
          <p className="felt-video-meta">{meta}</p>
        </div>
      </div>
    );
  }
  return (
    <div className="felt-video-stack">
      <div className="felt-video-stack-thumb">
        <img src={src} alt="" />
        <DurationBadge duration="2:38" />
      </div>
      <h3>{title}</h3>
      <p className="felt-video-meta">{meta}</p>
    </div>
  );
}

export function CopyShareLink({
  copied = false,
  url = "felt.app/watch/sunday-morning",
  onCopy,
}: {
  copied?: boolean;
  url?: string;
  onCopy?: () => void;
}) {
  return (
    <div className="felt-copy-link">
      <div className="felt-copy-field">
        <Link size={16} strokeWidth={2} />
        <span>{url}</span>
      </div>
      <FeltButton
        label={copied ? "Link copied" : "Copy share link"}
        size="small"
        style={copied ? "secondary" : "primary"}
        onClick={onCopy}
      />
    </div>
  );
}

export function FeltToast({ message = "Link copied" }: { message?: string }) {
  return (
    <div className="felt-toast">
      <Check size={18} strokeWidth={2} />
      {message}
    </div>
  );
}

export function TextField({
  label = "Title",
  value = "Sunday Morning, Unedited",
  hint = "Viewers see this above the video.",
  lines = "single",
}: {
  label?: string;
  value?: string;
  hint?: string;
  lines?: "single" | "multi";
}) {
  return (
    <div className="felt-field">
      <label>{label}</label>
      {lines === "multi" ? <textarea defaultValue={value} /> : <input defaultValue={value} />}
      <span className="felt-hint">{hint}</span>
    </div>
  );
}

export function UploadDropZone({ error = false }: { error?: boolean }) {
  return (
    <div className={`felt-drop${error ? " felt-drop-error" : ""}`}>
      {error ? <TriangleAlert size={32} /> : <Upload size={32} />}
      <div>
        <h3>{error ? "That file can't be uploaded" : "Drop a video here"}</h3>
        <p>
          {error
            ? "Felt takes MP4, MOV or WebM videos up to 2 GB. This one is a .pdf."
            : "or choose one from your computer"}
        </p>
      </div>
      <FeltButton label={error ? "Choose another file" : "Choose a file"} style="secondary" size="small" />
      {!error && <p className="felt-limit">MP4, MOV or WebM · up to 2 GB</p>}
    </div>
  );
}

export function UploadFileRow({ state = "uploading" }: { state?: "uploading" | "processing" }) {
  return (
    <div className="felt-upload-row">
      <div className="felt-upload-file">
        <Video size={24} strokeWidth={2} />
        <div className="felt-studio-info">
          <strong>sunday-morning.mov</strong>
          <span>
            {state === "processing"
              ? "Uploaded · Processing, usually under a minute"
              : "48 MB · 62% uploaded · about 20 seconds left"}
          </span>
        </div>
        <FeltButton label="Cancel" style="text" size="small" />
      </div>
      {state === "uploading" ? (
        <ProgressBar value={0.62} />
      ) : (
        <div className="felt-indeterminate">
          <span />
        </div>
      )}
    </div>
  );
}

export function CreatorRow({
  src,
  tone = "light",
}: {
  src: string;
  tone?: "light" | "on-video";
}) {
  return (
    <div className={`felt-creator felt-creator-${tone === "light" ? "light" : "video"}`}>
      <FeltAvatar src={src} onVideo={tone === "on-video"} />
      <div>
        <strong>Clara Osei</strong>
        <span>@claraosei</span>
      </div>
    </div>
  );
}

export function Annotation({ note = "Add a note." }: { note?: string }) {
  return <div className="felt-annotation">{note}</div>;
}

const BLOB_PATHS = [
  "M0.52,0.02 C0.74,0.00 0.95,0.10 0.98,0.36 C1.00,0.58 0.93,0.84 0.72,0.94 C0.52,1.02 0.26,0.99 0.12,0.84 C-0.01,0.70 0.00,0.44 0.06,0.26 C0.13,0.08 0.32,0.04 0.52,0.02 Z",
  "M0.44,0.03 C0.66,0.00 0.90,0.06 0.97,0.28 C1.03,0.48 0.98,0.74 0.82,0.88 C0.66,1.01 0.38,1.00 0.20,0.90 C0.04,0.80 -0.01,0.56 0.03,0.36 C0.07,0.16 0.24,0.06 0.44,0.03 Z",
  "M0.50,0.01 C0.76,0.01 0.98,0.16 0.99,0.42 C1.00,0.66 0.90,0.90 0.66,0.97 C0.44,1.03 0.18,0.96 0.07,0.78 C-0.03,0.60 0.01,0.34 0.12,0.18 C0.22,0.04 0.32,0.01 0.50,0.01 Z",
  "M0.40,0.02 C0.62,0.02 0.86,0.02 0.95,0.22 C1.03,0.40 0.99,0.66 0.90,0.82 C0.80,0.98 0.56,1.00 0.36,0.98 C0.16,0.96 0.02,0.82 0.01,0.60 C0.00,0.38 0.06,0.16 0.20,0.07 C0.26,0.03 0.33,0.02 0.40,0.02 Z",
];

export function PhotoBlob({
  src,
  shape = 0,
  cast = "pink",
  size = 220,
  width,
  height,
  objectPosition,
  clipId,
}: {
  src: string;
  shape?: 0 | 1 | 2 | 3;
  cast?: "pink" | "peach" | "mint" | "coral";
  size?: number;
  width?: number | string;
  height?: number | string;
  objectPosition?: string;
  clipId?: string;
}) {
  const id = clipId ?? `blob-${shape}-${cast}`;
  return (
    <div className="felt-blob" style={{ width: width ?? size, height: height ?? size * 1.1 }}>
      <svg width="0" height="0" aria-hidden>
        <clipPath id={id} clipPathUnits="objectBoundingBox">
          <path d={BLOB_PATHS[shape]} />
        </clipPath>
      </svg>
      <div className="felt-blob-cast" style={{ background: `var(--cast-${cast})`, clipPath: `url(#${id})` }} />
      <img
        className="felt-blob-photo"
        src={src}
        alt=""
        style={{
          width: "91%",
          height: "88%",
          objectFit: "cover",
          objectPosition,
          clipPath: `url(#${id})`,
        }}
      />
    </div>
  );
}
