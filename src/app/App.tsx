import { useEffect, useMemo, useRef, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, matchPath, useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { FeltMenuOverlay } from "../felt/components";
import StudioApp from "../felt/studio/StudioApp";
import { DEMO_VIDEO_ID, figmaSession, readSession } from "../viewer/data";
import { Done } from "../viewer/Done";
import { Landing } from "../viewer/Landing";
import { Privacy } from "../viewer/Privacy";
import { Summary } from "../viewer/Summary";
import { Watch } from "../viewer/Watch";
import { isKnownVideo, watchPath } from "../viewer/videos";
import { useScreenFocus } from "./useScreenFocus";
import "../styles/viewer.css";

function useLayout() {
  const [layout, setLayout] = useState<"desktop" | "mobile">(
    typeof window !== "undefined" && window.innerWidth < 800 ? "mobile" : "desktop",
  );
  useEffect(() => {
    const onResize = () => setLayout(window.innerWidth < 800 ? "mobile" : "desktop");
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return layout;
}

function ViewerShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const layout = useLayout();
  const [menuOpen, setMenuOpen] = useState(false);
  const previewFigma = new URLSearchParams(location.search).get("preview") === "figma";
  const session = previewFigma ? figmaSession() : readSession();
  const fromWatchModal = Boolean((location.state as { fromWatchModal?: boolean } | null)?.fromWatchModal);
  const currentVideoId = videoIdFor(location.pathname, location.state, session?.videoId);
  const rootRef = useRef<HTMLDivElement>(null);
  useScreenFocus(rootRef, location.pathname);

  const currentMenu = useMemo(() => {
    if (location.pathname.startsWith("/watch")) return "Watch" as const;
    if (location.pathname.startsWith("/privacy")) return "Privacy" as const;
    return "Home" as const;
  }, [location.pathname]);

  const go = (path: string) => {
    setMenuOpen(false);
    const carriesVideo = currentVideoId && (path === "/privacy" || path === "/done");
    navigate(path, carriesVideo ? { state: { videoId: currentVideoId } } : undefined);
  };

  const shared = {
    layout,
    onHome: () => go("/"),
    onWatch: () => go(watchPath(currentVideoId)),
    onPrivacy: () => go("/privacy"),
    onMenu: () => setMenuOpen(true),
  };

  return (
    <div ref={rootRef} className="felt-root viewer-root">
      <Routes>
        <Route
          path="/"
          element={
            <Landing
              onWatch={() => go(`/watch/${DEMO_VIDEO_ID}`)}
              onCreators={() => go("/studio")}
            />
          }
        />
        <Route
          path="/watch/:videoId"
          element={
            <WatchRoute
              previewFigma={previewFigma}
              {...shared}
              onBack={() => (hasInAppHistory() ? navigate(-1) : navigate("/", { replace: true }))}
              onHowThisWorks={() => navigate("/privacy", { state: { fromWatchModal: true, videoId: currentVideoId } })}
              onFinished={() => go("/summary")}
            />
          }
        />
        <Route
          path="/summary"
          element={
            session ? (
              <Summary
                session={session}
                {...shared}
                onAgain={() => go(watchPath(session.videoId))}
                onDone={() => go("/done")}
                onShared={() => go("/privacy")}
              />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/done"
          element={<Done {...shared} onStartOver={() => go("/")} onHow={() => go("/privacy")} />}
        />
        <Route
          path="/privacy"
          element={
            <Privacy
              {...shared}
              onStart={() => (fromWatchModal ? navigate(-1) : go(watchPath(currentVideoId)))}
              onBack={() => (window.history.length > 1 ? navigate(-1) : go("/"))}
            />
          }
        />
        <Route path="/studio/*" element={<StudioApp />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {menuOpen && layout === "mobile" && (
        <FeltMenuOverlay
          screen
          current={currentMenu}
          onClose={() => setMenuOpen(false)}
          onNavigate={(item) => {
            if (item === "Home") go("/");
            if (item === "Watch") go(watchPath(currentVideoId));
            if (item === "Privacy") go("/privacy");
          }}
        />
      )}
    </div>
  );
}

// The video the viewer is on, or came from, so Watch links stay with it.
function videoIdFor(pathname: string, state: unknown, sessionVideoId: string | undefined) {
  const watching = matchPath("/watch/:videoId", pathname)?.params.videoId;
  if (watching) return watching;
  if (matchPath("/summary", pathname)) return sessionVideoId;
  return (state as { videoId?: string } | null)?.videoId;
}

// React Router stores the position in this app's history on each entry.
function hasInAppHistory() {
  return (window.history.state?.idx ?? 0) > 0;
}

function WatchRoute({
  previewFigma,
  layout,
  onHome,
  onWatch,
  onPrivacy,
  onMenu,
  onBack,
  onHowThisWorks,
  onFinished,
}: {
  previewFigma: boolean;
  layout: "desktop" | "mobile";
  onHome: () => void;
  onWatch: () => void;
  onPrivacy: () => void;
  onMenu: () => void;
  onBack: () => void;
  onHowThisWorks: () => void;
  onFinished: () => void;
}) {
  const { videoId = DEMO_VIDEO_ID } = useParams();
  const [params] = useSearchParams();
  if (!isKnownVideo(videoId)) return <Navigate to="/" replace />;
  return (
    <Watch
      key={videoId}
      videoId={videoId}
      previewFigma={previewFigma || params.get("preview") === "figma"}
      failVideo={params.has("failVideo")}
      layout={layout}
      onHome={onHome}
      onWatch={onWatch}
      onPrivacy={onPrivacy}
      onMenu={onMenu}
      onBack={onBack}
      onHowThisWorks={onHowThisWorks}
      onFinished={onFinished}
    />
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ViewerShell />
    </BrowserRouter>
  );
}
