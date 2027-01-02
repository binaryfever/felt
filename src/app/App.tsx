import { useEffect, useMemo, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { FeltMenuOverlay } from "../felt/components";
import StudioApp from "../felt/studio/StudioApp";
import { DEMO_VIDEO_ID, NEXT_VIDEO_ID } from "../viewer/data";
import { Done } from "../viewer/Done";
import { Landing } from "../viewer/Landing";
import { Privacy } from "../viewer/Privacy";
import { Summary } from "../viewer/Summary";
import { Watch } from "../viewer/Watch";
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

  const currentMenu = useMemo(() => {
    if (location.pathname.startsWith("/watch")) return "Watch" as const;
    if (location.pathname.startsWith("/privacy")) return "Privacy" as const;
    return "Home" as const;
  }, [location.pathname]);

  const go = (path: string) => {
    setMenuOpen(false);
    navigate(path);
  };

  const shared = {
    layout,
    onHome: () => go("/"),
    onWatch: () => go(`/watch/${DEMO_VIDEO_ID}`),
    onPrivacy: () => go("/privacy"),
    onMenu: () => setMenuOpen(true),
  };

  return (
    <div className="felt-root viewer-root">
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
        <Route path="/watch/:videoId" element={<WatchRoute previewFigma={previewFigma} {...shared} onFinished={() => go("/summary")} />} />
        <Route
          path="/summary"
          element={
            <Summary
              {...shared}
              onNext={() => go(`/watch/${NEXT_VIDEO_ID}`)}
              onAgain={() => go(`/watch/${DEMO_VIDEO_ID}`)}
              onDone={() => go("/done")}
              onShared={() => go("/privacy")}
            />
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
              onStart={() => go(`/watch/${DEMO_VIDEO_ID}`)}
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
            if (item === "Watch") go(`/watch/${DEMO_VIDEO_ID}`);
            if (item === "Privacy") go("/privacy");
          }}
        />
      )}
    </div>
  );
}

function WatchRoute({
  previewFigma,
  layout,
  onHome,
  onWatch,
  onPrivacy,
  onMenu,
  onFinished,
}: {
  previewFigma: boolean;
  layout: "desktop" | "mobile";
  onHome: () => void;
  onWatch: () => void;
  onPrivacy: () => void;
  onMenu: () => void;
  onFinished: () => void;
}) {
  const { videoId = DEMO_VIDEO_ID } = useParams();
  const [params] = useSearchParams();
  return (
    <Watch
      videoId={videoId}
      previewFigma={previewFigma || params.get("preview") === "figma"}
      layout={layout}
      onHome={onHome}
      onWatch={onWatch}
      onPrivacy={onPrivacy}
      onMenu={onMenu}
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
