import { useEffect, useState, type ReactNode } from "react";
import { Link, Navigate, Route, Routes, useNavigate, useParams, useSearchParams } from "react-router";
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
  shareUrl,
  studioTotals,
  type StudioVideo,
} from "./data";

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
  viewerPath = `/watch/${STUDIO_VIDEOS[0].slug}`,
  children,
}: {
  mobile: boolean;
  viewerPath?: string;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  return (
    <div className="felt-root studio-root">
      <FeltHeader
        layout={mobile ? "mobile" : "desktop"}
        space="studio"
        avatarSrc={STUDIO_AVATAR}
        showUpload={false}
        onLogoClick={() => navigate("/studio")}
        onYourVideos={() => navigate("/studio")}
        onViewAsViewer={() => navigate(viewerPath)}
      />
      {children}
    </div>
  );
}

function StudioList({ empty, mobile }: { empty: boolean; mobile: boolean }) {
  const navigate = useNavigate();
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
            title={bar.time}
          />
        ))}
      </div>
      <div className="studio-chart-axis" />
      <div className="studio-chart-labels">
        {video.ticks.map((tick, index) => (
          <span
            key={tick.label}
            style={{
              left: `${tick.position * 100}%`,
              transform: `translateX(${index === 0 ? 0 : index === video.ticks.length - 1 ? -100 : -50}%)`,
            }}
          >
            {tick.label}
          </span>
        ))}
      </div>
    </section>
  );
}

function StudioDetail({ video, mobile }: { video: StudioVideo; mobile: boolean }) {
  const navigate = useNavigate();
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
    <StudioChrome mobile={mobile} viewerPath={`/watch/${video.slug}`}>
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
                <CopyShareLink copied={copied} url={shareUrl(video.slug)} onCopy={copy} />
                <p className="studio-share-hint">Viewers who open this link watch this video with the camera choice.</p>
              </div>
              <Link className="studio-preview-viewer" to={`/watch/${video.slug}`}>
                <Eye size={18} strokeWidth={2} />
                Preview as viewer
              </Link>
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

function StudioListRoute({ mobile }: { mobile: boolean }) {
  const [params] = useSearchParams();
  return <StudioList empty={params.get("empty") === "1"} mobile={mobile} />;
}

function StudioDetailRoute({ mobile }: { mobile: boolean }) {
  const navigate = useNavigate();
  const { videoId = "" } = useParams();
  if (videoId === "new") return <Navigate to="/studio" replace />;

  const video = findStudioVideo(videoId);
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
  return <StudioDetail key={video.id} video={video} mobile={mobile} />;
}

export default function StudioApp() {
  const mobile = useIsMobile();
  return (
    <Routes>
      <Route index element={<StudioListRoute mobile={mobile} />} />
      <Route path="videos/:videoId" element={<StudioDetailRoute mobile={mobile} />} />
      <Route path="*" element={<Navigate to="/studio" replace />} />
    </Routes>
  );
}
