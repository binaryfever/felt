import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowLeft, Eye, Play, Upload } from "lucide-react";
import {
  CopyShareLink,
  FeltHeader,
  FeltToast,
  MomentRow,
  StatTile,
  StudioVideoRow,
} from "../components";
import { DEMO_VIDEO_SRC } from "../demoVideo";
import {
  STUDIO_AVATAR,
  STUDIO_VIDEOS,
  findStudioVideo,
  formatCount,
  shareDisplay,
  shareUrl,
  studioTotals,
  type StudioVideo,
} from "./data";

type StudioRoute =
  | { name: "list"; empty: boolean }
  | { name: "detail"; id: string }
  | { name: "missing" };

function readRoute(): StudioRoute {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  const empty = new URLSearchParams(window.location.search).get("empty") === "1";
  if (path === "/studio") return { name: "list", empty };
  const match = path.match(/^\/studio\/videos\/([^/]+)$/);
  if (match && match[1] !== "new") return { name: "detail", id: decodeURIComponent(match[1]) };
  return { name: "missing" };
}

function navigate(to: string) {
  window.history.pushState({}, "", to);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

function useStudioRoute() {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    const onPop = () => setRoute(readRoute());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  return route;
}

function useIsMobile() {
  const [mobile, setMobile] = useState(() => window.matchMedia("(max-width: 800px)").matches);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 800px)");
    const onChange = () => setMobile(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);
  return mobile;
}

async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    const input = document.createElement("textarea");
    input.value = value;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.left = "-9999px";
    document.body.appendChild(input);
    input.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(input);
    return ok;
  }
}

function StudioChrome({
  mobile,
  children,
}: {
  mobile: boolean;
  children: ReactNode;
}) {
  return (
    <div className="felt-root studio-root">
      <FeltHeader
        layout={mobile ? "mobile" : "desktop"}
        space="studio"
        avatarSrc={STUDIO_AVATAR}
        showUpload={false}
        onLogoClick={() => navigate("/studio")}
        onYourVideos={() => navigate("/studio")}
        onViewAsViewer={() => {
          window.location.href = "/";
        }}
      />
      {children}
    </div>
  );
}

function StudioList({ empty, mobile }: { empty: boolean; mobile: boolean }) {
  const videos = empty ? [] : STUDIO_VIDEOS;
  const totals = studioTotals(videos);
  const [toast, setToast] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(false), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const copyLink = async (video: StudioVideo) => {
    await copyText(shareUrl(video.slug));
    setToast(true);
  };

  return (
    <StudioChrome mobile={mobile}>
      <main className={`studio-body${mobile ? " studio-body-mobile" : ""}`}>
        <div className={`studio-column${mobile ? " studio-column-mobile" : ""}`}>
          <div className="studio-title-block">
            <h1>Your videos</h1>
            <p>{empty ? "No videos yet" : totals.summary}</p>
          </div>
          {empty ? (
            <div className={`studio-empty${mobile ? " studio-empty-mobile" : ""}`}>
              <Upload size={32} strokeWidth={2} />
              <h2>Upload your first video</h2>
              <p>You'll get a share link to send to viewers. Once they watch, this page shows when they smiled.</p>
            </div>
          ) : (
            <>
              <div className={`studio-list${mobile ? " studio-list-mobile" : ""}`}>
                {!mobile && (
                  <div className="studio-list-header">
                    <span>Video</span>
                    <span>Sessions</span>
                    <span>Felt rate</span>
                    <span>Avg smiles</span>
                    <span className="studio-list-spacer" />
                    <span className="studio-list-spacer" />
                  </div>
                )}
                {videos.map((video) => (
                  <StudioVideoRow
                    key={video.id}
                    src={video.thumb}
                    title={video.title}
                    date={video.date}
                    duration={video.duration}
                    sessions={formatCount(video.sessions)}
                    feltRate={`${video.feltRate}%`}
                    avgSmiles={video.avgSmiles.toFixed(1)}
                    layout={mobile ? "mobile" : "desktop"}
                    onOpen={() => navigate(`/studio/videos/${video.id}`)}
                    onCopy={() => copyLink(video)}
                  />
                ))}
              </div>
              <p className="studio-footnote">Felt rate is the share of sessions with at least one smile.</p>
            </>
          )}
        </div>
      </main>
      {toast && (
        <div className="studio-toast">
          <FeltToast message="Link copied" />
        </div>
      )}
    </StudioChrome>
  );
}

function SmileChart({ video, mobile }: { video: StudioVideo; mobile: boolean }) {
  return (
    <section className="studio-chart-block">
      <h2>Where people felt it</h2>
      <p className="studio-chart-lead">Share of sessions smiling at each second</p>
      <div className={`studio-chart${mobile ? " studio-chart-mobile" : ""}`}>
        <div className="studio-chart-peak-line" />
        <p className="studio-chart-peak-label">{video.peakLabel}</p>
        {video.bars.map((bar, index) => (
          <div
            key={index}
            className={`studio-chart-bar${bar.peak ? " studio-chart-bar-peak" : ""}`}
            style={{ height: bar.height }}
            title={`${index}s`}
          />
        ))}
      </div>
      <div className="studio-chart-axis" />
      <div className="studio-chart-labels">
        <span>0:00</span>
        <span>0:04</span>
        <span>0:09</span>
        <span>0:13</span>
        <span>0:05</span>
      </div>
    </section>
  );
}

function StudioDetail({ video, mobile }: { video: StudioVideo; mobile: boolean }) {
  const [copied, setCopied] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2400);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    await copyText(shareUrl(video.slug));
    setCopied(true);
  };

  return (
    <StudioChrome mobile={mobile}>
      <main className={`studio-body studio-body-detail${mobile ? " studio-body-mobile" : ""}`}>
        <div className={`studio-column studio-detail${mobile ? " studio-column-mobile" : ""}`}>
          <button type="button" className="studio-back" onClick={() => navigate("/studio")}>
            <ArrowLeft size={18} strokeWidth={2} />
            Your videos
          </button>
          <div className={`studio-overview${mobile ? " studio-overview-mobile" : ""}`}>
            <div className={`studio-preview${mobile ? " studio-preview-mobile" : ""}`}>
              {playing && video.id === "sunday-morning" ? (
                <video
                  src={DEMO_VIDEO_SRC}
                  poster={video.preview}
                  controls
                  autoPlay
                  playsInline
                  muted
                />
              ) : (
                <img src={video.preview} alt="" />
              )}
              {!playing && (
                <button
                  type="button"
                  className="studio-play"
                  aria-label={`Play ${video.title}`}
                  onClick={() => setPlaying(true)}
                >
                  <Play size={24} strokeWidth={2} />
                </button>
              )}
              <span className="studio-preview-duration">{video.duration}</span>
            </div>
            <div className="studio-info">
              <h1>{video.title}</h1>
              <p className="studio-meta">{video.published}</p>
              <p className="studio-description">{video.description}</p>
              <div className="studio-share">
                <p className="studio-share-label">Share link</p>
                <CopyShareLink copied={copied} url={shareDisplay(video.slug)} onCopy={copy} />
                <p className="studio-share-hint">Viewers who open this link watch this video with the camera choice.</p>
              </div>
              <a className="studio-preview-viewer" href={`/watch/${video.slug}`}>
                <Eye size={18} strokeWidth={2} />
                Preview as viewer
              </a>
            </div>
          </div>
          <div className={`studio-metrics${mobile ? " studio-metrics-mobile" : ""}`}>
            <StatTile
              value={`${video.feltRate}%`}
              label="Felt rate"
              detail={`${video.smiledSessions} of ${formatCount(video.sessions)} sessions`}
            />
            {!mobile && <div className="studio-metric-divider" />}
            <div className={`studio-metrics-secondary${mobile ? " studio-metrics-secondary-mobile" : ""}`}>
              <StatTile
                value={formatCount(video.sessions)}
                label="Sessions"
                detail="last 30 days"
                emphasis="default"
              />
              <div className="studio-metric-divider" />
              <StatTile
                value={video.avgSmiles.toFixed(1)}
                label="Avg smiles"
                detail="per session"
                emphasis="default"
              />
              <div className="studio-metric-divider" />
              <StatTile
                value={video.avgSmileTime}
                label="Avg smile time"
                detail="per session"
                emphasis="default"
              />
            </div>
          </div>
          <SmileChart video={video} mobile={mobile} />
          <section className="studio-peaks">
            <h2>Peak moments</h2>
            <div>
              {video.peaks.map((peak, index) => (
                <MomentRow
                  key={peak.time}
                  src={peak.src}
                  time={peak.time}
                  label={peak.label}
                  duration={peak.duration}
                  first={index === 0}
                />
              ))}
            </div>
          </section>
        </div>
      </main>
    </StudioChrome>
  );
}

export default function StudioApp() {
  const route = useStudioRoute();
  const mobile = useIsMobile();
  const video = useMemo(
    () => (route.name === "detail" ? findStudioVideo(route.id) : undefined),
    [route],
  );

  useEffect(() => {
    if (route.name === "missing") navigate("/studio");
  }, [route.name]);

  if (route.name === "detail") {
    if (!video) {
      return (
        <StudioChrome mobile={mobile}>
          <main className="studio-body">
            <div className="studio-column">
              <h1>Your videos</h1>
              <p>That video is not in Studio.</p>
              <button type="button" className="studio-back" onClick={() => navigate("/studio")}>
                <ArrowLeft size={18} strokeWidth={2} />
                Your videos
              </button>
            </div>
          </main>
        </StudioChrome>
      );
    }
    return <StudioDetail video={video} mobile={mobile} />;
  }

  return <StudioList empty={route.name === "list" ? route.empty : false} mobile={mobile} />;
}
