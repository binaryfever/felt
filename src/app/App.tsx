import { useState, useEffect, useRef, useCallback } from "react";
import svgPaths from "../imports/svg-tndr1lml7l";
import { useFaceDetection } from "./hooks/useFaceDetection";
import type { SmileData, SmileEvent } from "./hooks/useFaceDetection";
import {
  DEMO_MOMENTS,
  DEMO_VIDEO_DURATION,
  DEMO_VIDEO_POSTER,
  DEMO_VIDEO_SRC,
} from "../felt/demoVideo";

const VIDEO_ID = "sunday-morning";
const VIDEO_URL = DEMO_VIDEO_SRC;
const FELT_MOMENTS = DEMO_MOMENTS;

type Screen = "login" | "video" | "summary" | "closure" | "creator";
type CameraAccess = "prompt" | "granted" | "denied" | "unavailable";

interface SmileSession {
  smileCount: number;
  totalSmileDurationMs: number;
  smileEvents: SmileEvent[];
  frames: string[];
}

interface AggregateStats {
  totalSessions: number;
  totalSmileCount: number;
  totalSmileDurationMs: number;
  avgSmileCount: number;
  avgSmileDurationMs: number;
}

function sessionStats(session: SmileSession | null): AggregateStats | null {
  if (!session) return null;
  return {
    totalSessions: 1,
    totalSmileCount: session.smileCount,
    totalSmileDurationMs: session.totalSmileDurationMs,
    avgSmileCount: session.smileCount,
    avgSmileDurationMs: session.totalSmileDurationMs,
  };
}

function cameraFailure(err: unknown): CameraAccess {
  const name = err instanceof DOMException ? err.name : "";
  if (
    name === "NotFoundError" ||
    name === "DevicesNotFoundError" ||
    name === "OverconstrainedError" ||
    name === "NotReadableError" ||
    name === "TrackStartError"
  ) {
    return "unavailable";
  }
  return "denied";
}

// ─── Shared: Felt Logo Button ─────────────────────────────────────────
function FeltLogo({ onClick, size = 24 }: { onClick?: () => void; size?: number }) {
  const el = (
    <p
      style={{
        fontFamily: "'Playfair Display', serif",
        fontStyle: "italic",
        fontWeight: 400,
        fontSize: size,
        lineHeight: 1,
        letterSpacing: "0.6px",
        color: "rgba(242,237,230,0.6)",
      }}
    >
      felt
    </p>
  );

  if (onClick) {
    return (
      <button
        onClick={onClick}
        className="absolute top-6 left-6 z-30 transition-opacity hover:opacity-70 cursor-pointer"
        aria-label="Open menu"
      >
        {el}
      </button>
    );
  }

  return <div className="absolute top-6 left-6 z-30">{el}</div>;
}

// ─── Navigation Menu Overlay ──────────────────────────────────────────
const NAV_ITEMS = [
  { label: "Home", action: "login" as Screen },
  { label: "Watch", action: "video" as Screen },
  { label: "Studio", action: "creator" as Screen },
];

function MenuOverlay({ onNavigate, onClose }: { onNavigate: (screen: Screen) => void; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-40 flex flex-col overflow-hidden"
      style={{ background: "#0a0a0a" }}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-8 right-8 z-10 flex items-center gap-1.5 transition-opacity hover:opacity-60"
        style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 400, fontSize: 14, color: "rgba(242,237,230,0.45)" }}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <g opacity="0.6">
            <path d="M1.5 1.5L10.5 10.5" stroke="#F2EDE6" strokeWidth="1.2" strokeLinecap="round"/>
            <path d="M10.5 1.5L1.5 10.5" stroke="#F2EDE6" strokeWidth="1.2" strokeLinecap="round"/>
          </g>
        </svg>
        close
      </button>

      {/* Centered nav */}
      <div className="flex-1 flex items-center justify-center">
        <div className="flex flex-col gap-10 items-center">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.label}
              onClick={() => onNavigate(item.action)}
              className="group"
            >
              <span
                className="transition-opacity group-hover:opacity-60"
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 400,
                  fontSize: "clamp(32px, 7vw, 48px)",
                  letterSpacing: "-0.03em",
                  lineHeight: 1,
                  color: "rgba(242,237,230,0.7)",
                }}
              >
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* felt wordmark bottom */}
      <div className="flex justify-center pb-8">
        <p
          className="text-[18px] tracking-[0.45px]"
          style={{
            fontFamily: "'Playfair Display', serif",
            fontStyle: "italic",
            fontWeight: 400,
            color: "rgba(242,237,230,0.2)",
          }}
        >
          felt
        </p>
      </div>
    </div>
  );
}

// ─── Camera Access Modal ─────────────────────────────────────────────
function CameraModal({
  onAllow,
  onDenied,
  onUnavailable,
  onDismiss,
}: {
  onAllow: () => void;
  onDenied: () => void;
  onUnavailable: () => void;
  onDismiss: () => void;
}) {
  const [status, setStatus] = useState<"idle" | "requesting">("idle");

  const handleAllow = async () => {
    setStatus("requesting");
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      onUnavailable();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      // Stop tracks immediately — we just needed the permission grant
      stream.getTracks().forEach((t) => t.stop());
      onAllow();
    } catch (err) {
      if (cameraFailure(err) === "unavailable") onUnavailable();
      else onDenied();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
      <div
        className="relative rounded-[16px] overflow-hidden w-full"
        style={{
          maxWidth: 384,
          background: "#141414",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div className="px-8 pt-8 pb-8 flex flex-col items-center">
          {/* Camera icon */}
          <div className="mb-5 mt-1">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <g opacity="0.6">
                <path d={svgPaths.p36e1b380} stroke="#F2EDE6" strokeWidth="1.2" />
                <path d={svgPaths.p8110600} stroke="#F2EDE6" strokeLinejoin="round" strokeWidth="1.2" />
                <path d={svgPaths.p37f569f0} stroke="#F2EDE6" strokeWidth="1.2" />
              </g>
            </svg>
          </div>

          <h3
            className="text-[#f2ede6] text-[18px] text-center mb-6"
            style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, lineHeight: "28px" }}
          >
            Felt reads your face
          </h3>

          <div className="flex flex-col gap-1.5 mb-6 w-full items-center">
            {["One video at a time.", "Your face is the only signal.", "No likes. No counts. Just moments."].map((t) => (
              <p
                key={t}
                className="text-[14px] text-center"
                style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 400, color: "rgba(242,237,230,0.52)" }}
              >
                {t}
              </p>
            ))}
          </div>

          <p
            className="text-[12px] text-center mb-6"
            style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 400, color: "rgba(242,237,230,0.35)" }}
          >
            Nothing is recorded or stored.
          </p>

          <button
            onClick={handleAllow}
            disabled={status === "requesting"}
            className="w-full h-[48px] rounded-[12px] text-[#0a0a0a] text-[14px] mb-4 transition-opacity hover:opacity-90 active:opacity-80 disabled:opacity-50"
            style={{ background: "linear-gradient(180deg, #f0bb92 0%, #d4905e 100%)", boxShadow: "inset 0 1px 1px rgba(255,255,255,0.25), 0 0 12px rgba(232,168,124,0.3)", fontFamily: "'DM Sans', sans-serif", fontWeight: 500 }}
          >
            {status === "requesting" ? "Requesting…" : "Allow camera access"}
          </button>

          <button
            onClick={onDismiss}
            className="flex items-center gap-1.5 text-[12px] text-center transition-opacity hover:opacity-70"
            style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 400, color: "rgba(242,237,230,0.42)" }}
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <g opacity="0.5">
                <path d="M1.5 1.5L8.5 8.5" stroke="#F2EDE6" strokeWidth="1.2" strokeLinecap="round"/>
                <path d="M8.5 1.5L1.5 8.5" stroke="#F2EDE6" strokeWidth="1.2" strokeLinecap="round"/>
              </g>
            </svg>
            not now
          </button>
        </div>
      </div>
    </div>
  );
}

function CameraFallback({
  cameraAccess,
  onWatch,
}: {
  cameraAccess: CameraAccess;
  onWatch: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
      <div
        className="relative rounded-[16px] overflow-hidden w-full"
        style={{
          maxWidth: 384,
          background: "#141414",
          border: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div className="px-8 pt-8 pb-8 flex flex-col items-center">
          <div className="mb-5 mt-1">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <g opacity="0.6">
                <path d={svgPaths.p36e1b380} stroke="#F2EDE6" strokeWidth="1.2" />
                <path d={svgPaths.p8110600} stroke="#F2EDE6" strokeLinejoin="round" strokeWidth="1.2" />
                <path d={svgPaths.p37f569f0} stroke="#F2EDE6" strokeWidth="1.2" />
              </g>
            </svg>
          </div>

          <h3
            className="text-[#f2ede6] text-[18px] text-center mb-6"
            style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, lineHeight: "28px" }}
          >
            Felt reads your face
          </h3>

          <div className="flex flex-col gap-1.5 mb-6 w-full items-center">
            {["One video at a time.", "Your face is the only signal.", "No likes. No counts. Just moments."].map((t) => (
              <p
                key={t}
                className="text-[14px] text-center"
                style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 400, color: "rgba(242,237,230,0.52)" }}
              >
                {t}
              </p>
            ))}
          </div>

          {cameraAccess === "denied" && (
            <p
              className="text-[12px] text-center mb-4"
              style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 400, color: "rgba(232,168,124,0.7)" }}
            >
              Camera access was denied. Please allow it in your browser settings and try again.
            </p>
          )}

          <p
            className="text-[12px] text-center mb-6"
            style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 400, color: "rgba(242,237,230,0.35)" }}
          >
            Nothing is recorded or stored.
          </p>

          <button
            onClick={onWatch}
            className="w-full h-[48px] rounded-[12px] text-[#0a0a0a] text-[14px] transition-opacity hover:opacity-90 active:opacity-80"
            style={{ background: "linear-gradient(180deg, #f0bb92 0%, #d4905e 100%)", boxShadow: "inset 0 1px 1px rgba(255,255,255,0.25), 0 0 12px rgba(232,168,124,0.3)", fontFamily: "'DM Sans', sans-serif", fontWeight: 500 }}
          >
            Watch Now
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Login Screen ────────────────────────────────────────────────────
const IMG_FILTER = "grayscale(60%) brightness(0.8)";

const BG_IMAGES = [
  "https://images.unsplash.com/photo-1648569825935-1c1d459cdb08?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1766186616153-67879dcfc992?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1718606446696-04540094f959?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1638459603296-6ad128bd1a64?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1771942690809-49605caf6ec5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1739124885026-ecf75fb4a409?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1588496444520-4708e2c133a3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1556139930-c23fa4a4f934?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1613854105381-0e137a548e88?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1764197943107-3fbc3a10f8cd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1770745560263-a8fc696de90b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1761055922689-d76dd2853ba1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1758461848768-49bfa6904a69?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1561714099-e24328457705?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1634114236822-9d0a72cc94a2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1694903631966-f0e5d06cd703?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1628015893843-5f7f6f6ccb01?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1756564800880-7a24d6c6cc15?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1759693520563-0be256155be0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1758670335648-8277bcf1b9df?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1764384700065-304c92b11e9c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1738788785829-702d07c28711?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1584680683972-5251aff64fc2?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1723726354421-ea2051bd9921?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1596743301729-1c46d90e7e8a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1636894290355-e05f59eb8f37?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1699326131278-2398bab73ec4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1761931379807-a22a5c0ec911?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1652960088178-dc33ec25474d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1621010967351-ccec7c4ccb50?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1662773536726-441dc91aae73?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1770172482872-0ebf06cff5f7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1761888351161-c3beb14e9377?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1767634043707-b7a0189dfc21?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1635387271075-7187f64a245a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1758200988734-8ffcc3d3210b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1616049997556-524fbfe276db?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1608543743884-aa344af34e18?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1557735587-58e316c41219?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1758403623611-305384f455af?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1648270777322-68e329ff5e7a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1662906047226-971b484f5056?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1629823607559-1e499b76a2d8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1771611173227-b2cf4f534119?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1737661406177-c88ddc35d364?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1682987228796-cdc66c167dcd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1659187313514-b1f72b4e3d08?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1606771785615-4e14815867be?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1646579352833-cb46fb461f64?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1706445198145-c2e6aad7ff13?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1760146933340-d7697ffb0fd6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1729785847017-5ed58542f6ea?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1762113396353-73ed13d2b98c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1764084248068-8da9eed5ac75?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1686315179220-978ef343b9f8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1768584705031-02adeec27399?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1765110851197-386d44287926?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1627582025611-dde533937133?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1761762503565-6c0e5855c40d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1738695607481-36eebc66adb8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1746558071238-219455092103?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1756209903816-b0f511701e4d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1760333333994-c9e96421c936?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1719919409211-ea5f75a1361c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1557775301-7e19abb783e1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1655070099422-7356952d19c8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1686005232738-3dd6c18b4ada?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1750810908078-a4729905bf4b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1650511503558-8b09e75641da?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1631551437792-ae5a0fb41c49?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1664913449036-3d454a89508c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1657197962569-1d8a2d62ce11?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1611836072694-65f493dbfac7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1723566424162-3f0ce22a99a3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1621590901453-d0391f78508b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1767050198317-5672089280c9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1682965739155-475bc1ac7e04?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1599926720612-9c4774375a9f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1628188770759-20257c795867?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1694100381966-5cf52917d452?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1586972161369-9661ee10aae9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1714412192114-61dca8f15f68?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1765192681431-c91428e3cb27?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1655212215188-45393808a91b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1739631404417-d464123d0dfd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1543811303-5f6310068938?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1625887803552-9a80d55f37fd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1634247341298-3be1094197c5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1558571196-0b0152de294c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1648062532199-bf3b8b14a190?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1617836250803-24873f080562?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1544706652-81a41ee863d6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1637572177881-8650be30a539?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1594492003163-52d7dfc3583d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1654799564991-663428f6bcf3?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
  "https://images.unsplash.com/photo-1597889790884-2bb63cfbd4f6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixlib=rb-4.1.0&q=80&w=400",
];
function LoginScreen({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden" style={{ background: "#0a0a0a" }}>

      {/* ── Full-screen masonry background ─────────────────────── */}
      <style>{`
        @keyframes bg-drift {
          0% { transform: translateY(0); }
          100% { transform: translateY(-50%); }
        }
      `}</style>
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <div
          style={{
            position: "absolute",
            top: "-40%",
            left: 0,
            right: 0,
            columns: "8 200px",
            columnGap: 10,
            padding: 10,
            animation: "bg-drift 480s linear infinite",
          }}
        >
          {[...BG_IMAGES, ...BG_IMAGES, ...BG_IMAGES].map((url, i) => (
            <div
              key={i}
              style={{
                breakInside: "avoid",
                marginBottom: 10,
                borderRadius: 12,
                overflow: "hidden",
                aspectRatio: "16/9",
              }}
            >
              <img
                src={url}
                alt=""
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                  filter: IMG_FILTER,
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* ── Radial center fade — hides images in center, reveals at edges ── */}
      <div
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background: "radial-gradient(ellipse 98% 88% at 50% 46%, #0a0a0a 0%, #0a0a0a 36%, rgba(10,10,10,0.95) 46%, rgba(10,10,10,0.78) 54%, rgba(10,10,10,0.48) 66%, rgba(10,10,10,0.18) 78%, rgba(10,10,10,0.04) 90%, transparent 100%)",
        }}
      />

      {/* ── Top + bottom vignette ──────────────────────────────── */}
      <div
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{ background: "linear-gradient(to bottom, #0a0a0a 0%, rgba(10,10,10,0.7) 12%, transparent 22%, transparent 78%, #0a0a0a 100%)" }}
      />

      {/* ── Warm ambient glow ───────────────────────────────────── */}
      <div
        className="pointer-events-none absolute inset-0 z-[3]"
        style={{
          background:
            "radial-gradient(ellipse 55% 40% at 0% 50%, rgba(232,168,124,0.07) 0%, transparent 60%), radial-gradient(ellipse 55% 40% at 100% 50%, rgba(232,168,124,0.07) 0%, transparent 60%)",
        }}
      />

      <div className="relative z-10 flex flex-col items-center w-full max-w-[560px] px-6">
        {/* Logo — centered on login, not clickable as menu trigger */}
        <p
          className="text-[#f2ede6] text-center mb-8"
          style={{
            fontFamily: "'Playfair Display', serif",
            fontStyle: "italic",
            fontWeight: 400,
            fontSize: "clamp(36px, 8vw, 48px)",
            letterSpacing: "1.2px",
            lineHeight: 1,
          }}
        >
          felt
        </p>

        <div className="text-center mb-10 w-full">
          <p
            className="text-[#f2ede6] leading-[1.1] tracking-[-1.3px]"
            style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: "clamp(36px, 9vw, 64px)" }}
          >Just you and the</p>
          <p
            className="leading-[1.1] tracking-[-1.3px]"
            style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: "clamp(36px, 9vw, 64px)" }}
          >
            <span className="italic" style={{ color: "rgba(232,168,124,0.9)" }}>
              moment.
            </span>
          </p>
        </div>

        <button
          onClick={onLogin}
          className="w-full max-w-[240px] h-[48px] rounded-[12px] text-[#0a0a0a] text-[14px] transition-opacity hover:opacity-90 active:opacity-80"
          style={{ background: "linear-gradient(180deg, #f0bb92 0%, #d4905e 100%)", boxShadow: "inset 0 1px 1px rgba(255,255,255,0.25), 0 0 12px rgba(232,168,124,0.3)", fontFamily: "'DM Sans', sans-serif", fontWeight: 500 }}
        >
          Watch Now
        </button>
      </div>
    </div>
  );
}

// ─── Video Player Screen ─────────────────────────────────────────────
function VideoScreen({ detectSmiles, onEnd, onSkip, onLogoClick }: { detectSmiles: boolean; onEnd: (data: SmileData, frames: string[]) => void; onSkip: (data: SmileData, frames: string[]) => void; onLogoClick: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const endedRef = useRef(false);
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showCenterIcon, setShowCenterIcon] = useState(false);
  const centerIconTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showControls, setShowControls] = useState(true);
  const controlsTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Capture a JPEG frame from the live video element at smile-start ──
  const smileFramesRef = useRef<string[]>([]);
  const captureFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) return;
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 180;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    try {
      ctx.drawImage(video, 0, 0, 320, 180);
      const url = canvas.toDataURL("image/jpeg", 0.85);
      smileFramesRef.current = [...smileFramesRef.current, url];
      console.log(`[captureFrame] ✓ Frame at ${video.currentTime.toFixed(2)}s (smile #${smileFramesRef.current.length})`);
    } catch (e) {
      console.warn("[captureFrame] canvas draw failed (CORS?), fallback:", e);
      smileFramesRef.current = [...smileFramesRef.current, ""];
    }
  }, []);

  // ── Face detection ────────────────────────────────────────────────
  const { status: faceStatus, isSmiling, smileConfidence, smileEvents, getSmileData } = useFaceDetection(videoRef, captureFrame, detectSmiles);

  // Flash "you smiled" for 1.5s on each new smile event
  const [smileFlash, setSmileFlash] = useState(false);
  const prevSmileCount = useRef(0);
  useEffect(() => {
    if (smileEvents.length > prevSmileCount.current) {
      prevSmileCount.current = smileEvents.length;
      setSmileFlash(true);
      const t = setTimeout(() => setSmileFlash(false), 1500);
      return () => clearTimeout(t);
    }
  }, [smileEvents.length]);

  // ── Save then navigate ────────────────────────────────────────────
  const finishSession = (navigate: (data: SmileData, frames: string[]) => void) => {
    const data = getSmileData();
    navigate(data, [...smileFramesRef.current]);
  };

  // ── Play / Pause ──────────────────────────────────────────────────
  const togglePlayPause = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) { video.play(); } else { video.pause(); }
    setShowCenterIcon(true);
    if (centerIconTimerRef.current) clearTimeout(centerIconTimerRef.current);
    centerIconTimerRef.current = setTimeout(() => setShowCenterIcon(false), 700);
  }, []);

  // Sync isPlaying with native video events
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);
    return () => { video.removeEventListener("play", onPlay); video.removeEventListener("pause", onPause); };
  }, []);

  // Spacebar shortcut
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.code === "Space" && (e.target === document.body || e.target === document.documentElement)) {
        e.preventDefault();
        togglePlayPause();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [togglePlayPause]);

  useEffect(() => () => { if (centerIconTimerRef.current) clearTimeout(centerIconTimerRef.current); }, []);

  // ── Auto-hide controls after 2s of inactivity ─────────────────────
  const resetControlsTimer = useCallback(() => {
    setShowControls(true);
    if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current);
    controlsTimerRef.current = setTimeout(() => setShowControls(false), 2000);
  }, []);

  useEffect(() => {
    const onMove = () => resetControlsTimer();
    window.addEventListener("mousemove", onMove);
    window.addEventListener("touchstart", onMove);
    resetControlsTimer();
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchstart", onMove);
      if (controlsTimerRef.current) clearTimeout(controlsTimerRef.current);
    };
  }, [resetControlsTimer]);

  // ── Video playback sync ───────────────────────────────────────────
  useEffect(() => {
    endedRef.current = false;
    setElapsed(0);
    const video = videoRef.current;
    if (!video) return;
    const onTimeUpdate = () => setElapsed(Math.floor(video.currentTime));
    const onLoadedMetadata = () => setDuration(Math.floor(video.duration));
    const onEnded = () => {
      if (!endedRef.current) { endedRef.current = true; finishSession(onEnd); }
    };
    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("loadedmetadata", onLoadedMetadata);
    video.addEventListener("ended", onEnded);
    return () => {
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("loadedmetadata", onLoadedMetadata);
      video.removeEventListener("ended", onEnded);
    };
  }, [onEnd]);

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  // ── Seek on progress bar click ────────────────────────────────
  const handleSeek = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current;
    if (!video || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    video.currentTime = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * duration;
  }, [duration]);

  const progress = duration > 0 ? (elapsed / duration) * 100 : 0;
  const dotColor = isSmiling ? "#f2ede6" : "#e8a87c";
  const dotShadow = isSmiling ? "0 0 8px 3px rgba(242,237,230,0.5)" : "none";
  const statusLabel = !detectSmiles ? "detection off" : faceStatus === "loading" ? "loading…" : faceStatus === "error" ? "detection off" : isSmiling ? "you're smiling" : "reading your face";

  return (
    <div className="fixed inset-0 overflow-hidden" style={{ background: "#0a0a0a" }}>
      {/* Fullscreen video */}
      <video
        ref={videoRef}
        src={VIDEO_URL}
        poster={DEMO_VIDEO_POSTER}
        crossOrigin="anonymous"
        autoPlay
        playsInline
        muted
        className="felt-demo-video absolute inset-0 w-full h-full object-cover z-0"
      />

      {/* Subtle overall darken */}
      <div className="absolute inset-0 z-[1] pointer-events-none" style={{ background: "rgba(0,0,0,0.15)" }} />
      {/* Top gradient — header legibility */}
      <div className="absolute top-0 left-0 right-0 z-[1] pointer-events-none" style={{ height: 160, background: "linear-gradient(to bottom, rgba(0,0,0,0.75) 0%, transparent 100%)", opacity: showControls ? 1 : 0, transition: "opacity 0.5s ease" }} />
      {/* Bottom gradient — control bar legibility */}
      <div className="absolute bottom-0 left-0 right-0 z-[1] pointer-events-none" style={{ height: 220, background: "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 45%, transparent 100%)", opacity: showControls ? 1 : 0, transition: "opacity 0.5s ease" }} />

      <div className="absolute inset-0 z-[2]">
        {/* Click-to-play/pause — covers full video area */}
        <div
          className="absolute inset-0 cursor-pointer"
          onClick={togglePlayPause}
        />

        {/* Center play/pause feedback icon */}
        <div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          style={{ opacity: showCenterIcon ? 1 : 0, transition: "opacity 0.25s ease" }}
        >
          <div
            className="flex items-center justify-center rounded-full"
            style={{ width: 72, height: 72, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.12)" }}
          >
            {isPlaying ? (
              <div className="flex gap-[5px]">
                <div style={{ width: 4, height: 18, background: "#f2ede6", borderRadius: 2 }} />
                <div style={{ width: 4, height: 18, background: "#f2ede6", borderRadius: 2 }} />
              </div>
            ) : (
              <svg width="18" height="20" viewBox="0 0 18 20" fill="none" style={{ marginLeft: 3 }}>
                <path d="M1.5 1.5L16.5 10L1.5 18.5V1.5Z" fill="#f2ede6" />
              </svg>
            )}
          </div>
        </div>

        {/* Top-left: felt logo */}
        <div style={{ opacity: showControls ? 1 : 0, transition: "opacity 0.5s ease" }}>
          <FeltLogo onClick={onLogoClick} />
        </div>

        {/* Top-right: face detection status pill */}
        <div className="absolute top-5 right-5 flex flex-col items-end gap-2" style={{ opacity: showControls ? 1 : 0, transition: "opacity 0.5s ease" }}>
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-full"
            style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.08)" }}
          >
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 400, fontSize: 11, letterSpacing: "0.15px", color: isSmiling ? "rgba(242,237,230,0.95)" : "rgba(242,237,230,0.52)", transition: "color 0.4s" }}>
              {statusLabel}
            </span>
            <span
              className="inline-block rounded-full shrink-0 transition-all duration-300"
              style={{ width: 7, height: 7, background: dotColor, boxShadow: dotShadow, animation: isSmiling ? "ping-soft 1s ease-in-out infinite" : "none" }}
            />
          </div>
          {detectSmiles && faceStatus === "ready" && (
            <div
              className="px-3 py-1.5 rounded-full"
              style={{ background: "rgba(0,0,0,0.45)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.06)", width: 96 }}
            >
              <div className="w-full rounded-full overflow-hidden" style={{ height: 2, background: "rgba(255,255,255,0.12)" }}>
                <div
                  className="h-full rounded-full transition-all duration-200"
                  style={{ width: `${Math.round(smileConfidence * 100)}%`, background: smileConfidence >= 0.65 ? "#f2ede6" : "#e8a87c", marginLeft: "auto" }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Top-center: smile count badge */}
        {smileEvents.length > 0 && (
          <div
            className="absolute top-5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1.5 rounded-full"
            style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(12px)", border: "1px solid rgba(232,168,124,0.35)", opacity: showControls ? 1 : 0, transition: "opacity 0.5s ease" }}
          >
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "#e8a87c" }}>
              {smileEvents.length} {smileEvents.length === 1 ? "smile" : "smiles"} felt
            </span>
          </div>
        )}

        {/* "You smiled" toast — floats above control bar */}
        <div
          className="absolute left-1/2 pointer-events-none"
          style={{
            bottom: 120,
            transform: `translateX(-50%) translateY(${smileFlash ? 0 : 6}px)`,
            opacity: smileFlash ? 1 : 0,
            transition: "opacity 0.35s ease, transform 0.35s ease",
          }}
        >
          <div
            className="px-4 py-2 rounded-full whitespace-nowrap"
            style={{ background: "rgba(232,168,124,0.18)", border: "1px solid rgba(232,168,124,0.4)", backdropFilter: "blur(12px)" }}
          >
            <p style={{ fontFamily: "'Playfair Display', serif", fontStyle: "italic", fontSize: 13, color: "rgba(242,237,230,0.95)" }}>
              you smiled
            </p>
          </div>
        </div>

        {/* ── Bottom overlay: creator info + skip (fades with controls) ── */}
        <div
          className="absolute bottom-0 left-0 right-0 px-6 pb-10 pointer-events-none"
          style={{ opacity: showControls ? 1 : 0, transition: "opacity 0.5s ease" }}
        >
          <div className="flex items-center justify-between pointer-events-auto">
            <div className="flex items-center gap-2.5">
              <div className="rounded-full overflow-hidden shrink-0" style={{ width: 34, height: 34, border: "1px solid rgba(242,237,230,0.2)" }}>
                <img
                  src="https://images.unsplash.com/photo-1556584129-16cf35d71100?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwb3J0cmFpdCUyMHdvbWFuJTIwZmlsbW1ha2VyJTIwY3JlYXRvcnxlbnwxfHx8fDE3NzIzMzE1NzV8MA&ixlib=rb-4.1.0&q=80&w=1080"
                  alt="Clara Osei"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
              <div className="flex flex-col gap-0.5">
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 500, fontSize: 13, color: "rgba(242,237,230,0.92)", lineHeight: 1 }}>
                  Clara Osei
                </p>
                <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "rgba(242,237,230,0.42)", lineHeight: 1 }}>
                  @claraosei
                </p>
              </div>
            </div>
            <button
              onClick={() => finishSession(onSkip)}
              className="transition-opacity hover:opacity-100"
              style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 400, fontSize: 12, color: "rgba(242,237,230,0.52)", letterSpacing: "0.3px" }}
            >
              skip →
            </button>
          </div>
        </div>

        {/* ── Minimal progress bar at very bottom (fades with controls) ── */}
        <div
          className="absolute bottom-0 left-0 right-0 z-[3]"
          style={{ opacity: showControls ? 1 : 0, transition: "opacity 0.5s ease" }}
        >
          {/* Time labels */}
          <div className="flex items-center justify-between px-3 pb-1.5">
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "rgba(255,255,255,0.5)" }}>
              {formatTime(elapsed)}
            </span>
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "rgba(255,255,255,0.35)" }}>
              {formatTime(duration)}
            </span>
          </div>
          {/* Thin seekable bar */}
          <div
            className="w-full cursor-pointer"
            style={{ height: 12, display: "flex", alignItems: "flex-end" }}
            onClick={handleSeek}
          >
            <div className="w-full relative" style={{ height: 2, background: "rgba(255,255,255,0.15)" }}>
              <div
                className="absolute top-0 left-0 h-full"
                style={{ width: `${progress}%`, background: "rgba(255,255,255,0.55)", transition: "width 0.5s linear" }}
              />
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes ping-soft {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(1.4); }
        }
      `}</style>
    </div>
  );
}

// ─── Reaction Summary Screen ─────────────────────────────────────────
function fmtDuration(ms: number) {
  const s = Math.ceil(ms / 1000);
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

function fmtVideoTime(secs: number) {
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function SummaryScreen({
  onWatchAgain, onNext, onDone, onLogoClick, smileData, smileFrames,
}: {
  onWatchAgain: () => void;
  onNext: () => void;
  onDone: () => void;
  onLogoClick: () => void;
  smileData: SmileData | null;
  smileFrames: string[];
}) {
  const hasSmiles = smileData && smileData.smileCount > 0;

  return (
    <div
      className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden"
      style={{ background: "#0a0a0a" }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(ellipse 80% 40% at 50% 50%, rgba(232,168,124,0.05) 0%, transparent 60%)" }}
      />
      <div className="absolute inset-0" style={{ background: "rgba(10,10,10,0.8)" }} />

      <FeltLogo onClick={onLogoClick} />

      <div className="relative z-10 flex flex-col items-center w-full max-w-[640px] px-8">
        <h1
          className="text-[#f2ede6] text-center mb-8"
          style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, lineHeight: 1, fontSize: "clamp(42px, 10vw, 72px)", letterSpacing: "-0.025em" }}
        >
          You felt this
        </h1>

        {/* Real smile stats */}
        {hasSmiles ? (
          <>
            <div className="flex flex-wrap justify-center gap-4 mb-7 w-full">
              <div
                className="flex flex-col items-center gap-1 px-8 py-4 rounded-[12px]"
                style={{ background: "rgba(232,168,124,0.07)", border: "1px solid rgba(232,168,124,0.15)" }}
              >
                <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 30, color: "#e8a87c" }}>
                  {smileData!.smileCount}
                </p>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, letterSpacing: "1.6px", color: "rgba(242,237,230,0.48)" }}>
                  SMILES
                </p>
              </div>
              <div
                className="flex flex-col items-center gap-1 px-8 py-4 rounded-[12px]"
                style={{ background: "rgba(232,168,124,0.07)", border: "1px solid rgba(232,168,124,0.15)" }}
              >
                <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 30, color: "#e8a87c" }}>
                  {fmtDuration(smileData!.totalSmileDurationMs)}
                </p>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 10, letterSpacing: "1.6px", color: "rgba(242,237,230,0.48)" }}>
                  SMILING
                </p>
              </div>
            </div>

            <div className="w-full mb-7 flex flex-col gap-3">
              {smileData!.smileEvents.slice(0, 5).map((ev, i) => {
                const frame = smileFrames[i];
                return (
                  <div
                    key={i}
                    className="flex items-center gap-3 px-3 py-3 rounded-[10px]"
                    style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.04)" }}
                  >
                    {/* Thumbnail captured live at the exact smile moment */}
                    {frame ? (
                      <img
                        src={frame}
                        alt={`Smile at ${fmtVideoTime(ev.videoTime)}`}
                        className="shrink-0 rounded-[6px] object-cover"
                        style={{ width: 80, height: 45, border: "1px solid rgba(255,255,255,0.08)" }}
                      />
                    ) : (
                      <div
                        className="shrink-0 rounded-[6px] flex items-center justify-center"
                        style={{ width: 80, height: 45, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.06)" }}
                      >
                        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, color: "rgba(242,237,230,0.38)" }}>
                          {fmtVideoTime(ev.videoTime)}
                        </span>
                      </div>
                    )}
                    {/* Info */}
                    <div className="flex flex-col gap-1 flex-1 min-w-0">
                      <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: "#e8a87c" }}>
                        {fmtVideoTime(ev.videoTime)}
                      </span>
                      <span style={{ fontFamily: "'DM Sans', sans-serif", fontStyle: "italic", fontSize: 12, color: "rgba(242,237,230,0.52)" }}>
                        you smiled
                      </span>
                    </div>
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "rgba(242,237,230,0.42)", flexShrink: 0 }}>
                      {fmtDuration(ev.durationMs)}
                    </span>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <p
            className="mb-8 text-center text-[14px]"
            style={{ fontFamily: "'DM Sans', sans-serif", fontStyle: "italic", color: "rgba(242,237,230,0.48)" }}
          >
            {smileData ? "No smiles detected this time." : "Watch a video to see your smile data."}
          </p>
        )}

        <div className="w-full mb-7 flex flex-col gap-3">
          {FELT_MOMENTS.map((moment) => (
            <div
              key={moment.time}
              className="flex items-center gap-3 px-3 py-3 rounded-[10px]"
              style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.04)" }}
            >
              <img
                src={moment.src}
                alt=""
                className="felt-demo-still shrink-0 rounded-[6px] object-cover"
                style={{ width: 80, height: 45, border: "1px solid rgba(255,255,255,0.08)" }}
              />
              <div className="flex flex-col gap-1 flex-1 min-w-0">
                <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: "#e8a87c" }}>
                  {moment.time}
                </span>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontStyle: "italic", fontSize: 12, color: "rgba(242,237,230,0.52)" }}>
                  {moment.label}
                </span>
              </div>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: "rgba(242,237,230,0.42)", flexShrink: 0 }}>
                {moment.duration}
              </span>
            </div>
          ))}
        </div>

        <p
          className="text-[14px] text-center mb-6 tracking-[0.35px]"
          style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 400, color: "rgba(242,237,230,0.48)" }}
        >
          Your reactions are shared anonymously with the creator
        </p>

        <button
          onClick={onNext}
          className="w-full max-w-[381px] h-[50px] rounded-[12px] text-[#0a0a0a] text-[14px] transition-opacity hover:opacity-90 active:opacity-80 mb-4"
          style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 500, background: "linear-gradient(180deg, #f0bb92 0%, #d4905e 100%)", boxShadow: "inset 0 1px 1px rgba(255,255,255,0.25), 0 0 12px rgba(232,168,124,0.3)" }}
        >
          Next
        </button>
        <div className="flex items-center gap-3 mb-6" style={{ fontFamily: "'DM Sans', sans-serif" }}>
          <button
            onClick={onWatchAgain}
            className="text-[13px] transition-opacity hover:opacity-70 bg-transparent border-none cursor-pointer"
            style={{ color: "rgba(242,237,230,0.4)", fontWeight: 400 }}
          >
            Watch again
          </button>
          <span className="text-[13px]" style={{ color: "rgba(242,237,230,0.25)" }}>·</span>
          <button
            onClick={onDone}
            className="text-[13px] transition-opacity hover:opacity-70 bg-transparent border-none cursor-pointer"
            style={{ color: "rgba(242,237,230,0.4)", fontWeight: 400 }}
          >
            Done for now
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Closure Screen ─────────────────────────────────────────────────
function ClosureScreen({ onStartOver, onLogoClick }: { onStartOver: () => void; onLogoClick: () => void }) {
  return (
    <div className="relative min-h-screen w-full flex flex-col overflow-hidden" style={{ background: "#0a0a0a" }}>
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "linear-gradient(180deg, #0d0c0b 0%, #0a0a0a 50%, #0a0a0a 100%)" }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(ellipse 60% 30% at 50% 30%, rgba(232,168,124,0.04) 0%, transparent 70%)" }}
      />

      <FeltLogo onClick={onLogoClick} />

      <div className="relative z-10 flex-1 flex items-center justify-center px-8 py-16">
        <div className="w-full max-w-[896px] flex flex-col md:flex-row md:items-end md:justify-between gap-10 md:gap-12">
          <div>
            <p
              className="text-[#f2ede6]"
              style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: "clamp(52px, 8vw, 96px)", lineHeight: 1.05, letterSpacing: "-0.025em" }}
            >
              That was<br />real.
            </p>
          </div>

          <div className="flex flex-col md:w-[309px]">
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 400, fontSize: "clamp(15px, 2vw, 18px)", lineHeight: 1.65, color: "rgba(242,237,230,0.52)", animation: "closureFadeUp 0.9s ease both", animationDelay: "0.2s" }}>
              No algorithm chose this for you.
            </p>
            <p className="mt-4" style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 400, fontSize: "clamp(15px, 2vw, 18px)", lineHeight: 1.65, color: "rgba(242,237,230,0.52)", animation: "closureFadeUp 0.9s ease both", animationDelay: "0.65s" }}>
              No metric measured your worth.
            </p>
            <div
              className="mt-4 mb-4 h-px"
              style={{ background: "rgba(232,168,124,0.3)", animation: "closureGrowLine 0.8s ease both", animationDelay: "1.1s" }}
            />
            <p className="text-[#f2ede6]" style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 400, fontSize: "clamp(15px, 2vw, 18px)", lineHeight: 1.65, animation: "closureFadeUp 0.9s ease both", animationDelay: "1.35s" }}>
              You just watched, and felt something.
            </p>
          </div>
        </div>
      </div>

      <div className="relative z-10 flex justify-center pb-8">
        <button
          onClick={onStartOver}
          className="flex items-center gap-1.5 transition-opacity hover:opacity-70 text-[14px]"
          style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 400, color: "rgba(232,168,124,0.88)" }}
        >
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <g opacity="0.7">
              <path d="M2 7A4.5 4.5 0 1 0 3.5 3.5" stroke="#E8A87C" strokeWidth="1.2" strokeLinecap="round"/>
              <path d="M2 1.5V4.5H5" stroke="#E8A87C" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
            </g>
          </svg>
          Start over
        </button>
      </div>
    </div>
  );
}

// ─── Creator View Screen ─────────────────────────────────────────────
interface VideoEntry {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  publishedAt: string;
  hasData: boolean;
  gradFrom: string;
  gradTo: string;
}

const CREATOR_VIDEO_THUMBS: Record<string, string> = {
  "golden-hour-walk": "https://images.unsplash.com/photo-1632937550089-eb502ac34df7?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaW5lbWF0aWMlMjBzdW5zZXQlMjBsYW5kc2NhcGUlMjBmaWxtfGVufDF8fHx8MTc3MjQxOTkwNXww&ixlib=rb-4.1.0&q=80&w=1080",
  "table-for-two": "https://images.unsplash.com/photo-1771837602967-5a4414883690?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpbnRpbWF0ZSUyMGNhbmRsZWxpdCUyMGRpbm5lciUyMGV2ZW5pbmd8ZW58MXx8fHwxNzcyNDE5OTA2fDA&ixlib=rb-4.1.0&q=80&w=1080",
};

const CREATOR_VIDEOS: VideoEntry[] = [
  { id: VIDEO_ID, title: "Sunday Morning, Unedited", subtitle: "A quiet morning in real time", duration: DEMO_VIDEO_DURATION, publishedAt: "3 days ago", hasData: true, gradFrom: "#211c15", gradTo: "#14100c" },
  { id: "golden-hour-walk", title: "Golden Hour, Last Light", subtitle: "The sky did something extraordinary", duration: "2:38", publishedAt: "1 week ago", hasData: false, gradFrom: "#1e1710", gradTo: "#100e0a" },
  { id: "table-for-two", title: "Table for Two", subtitle: "An evening in three courses", duration: "4:11", publishedAt: "2 weeks ago", hasData: false, gradFrom: "#1a1410", gradTo: "#0f0d0b" },
];

const FAKE_AVG_SMILES: Record<string, number> = {
  "golden-hour-walk": 2.4,
  "table-for-two": 0.9,
};

function FeltTimeline() {
  return (
    <div className="relative w-full" style={{ height: 82 }}>
      <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 704 82" fill="none">
        <line x1="0" y1="41" x2="704" y2="41" stroke="#6B6B6B" strokeWidth="2" opacity="0.3" />
        <line x1="0" y1="41" x2="41" y2="41" stroke="#E8A87C" strokeWidth="3" opacity="0.1" />
        <line x1="41" y1="41" x2="62" y2="41" stroke="#E8A87C" strokeWidth="4" opacity="0.2" />
        <line x1="62" y1="41" x2="104" y2="41" stroke="#E8A87C" strokeWidth="8" opacity="0.6" />
        <circle cx="72" cy="41" r="12.4" fill="#E8A87C" opacity="0.25" />
        <circle cx="72" cy="41" r="6.2" fill="#E8A87C" />
        <line x1="104" y1="41" x2="207" y2="41" stroke="#E8A87C" strokeWidth="3" opacity="0.1" />
        <line x1="207" y1="41" x2="311" y2="41" stroke="#E8A87C" strokeWidth="10" opacity="0.7" />
        <circle cx="260" cy="41" r="14.5" fill="#E8A87C" opacity="0.25" />
        <circle cx="260" cy="41" r="7.2" fill="#E8A87C" />
        <line x1="311" y1="41" x2="414" y2="41" stroke="#E8A87C" strokeWidth="3" opacity="0.1" />
        <line x1="476" y1="41" x2="580" y2="41" stroke="#E8A87C" strokeWidth="9.3" opacity="0.65" />
        <circle cx="542" cy="41" r="13.5" fill="#E8A87C" opacity="0.25" />
        <circle cx="542" cy="41" r="6.2" fill="#E8A87C" />
        <line x1="580" y1="41" x2="704" y2="41" stroke="#E8A87C" strokeWidth="2" opacity="0.1" />
      </svg>
    </div>
  );
}

function CreatorViewScreen({ onLogoClick, session }: { onLogoClick: () => void; session: SmileSession | null }) {
  const aggStats = sessionStats(session);
  const video = CREATOR_VIDEOS[0];

  return (
    <div className="fixed inset-0 flex flex-col" style={{ background: "#0a0a0a" }}>

      {/* ── Header ─────────────────────────────────────────────────── */}
      <div className="flex items-center gap-4 px-6 shrink-0" style={{ height: 58, borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <button
          onClick={onLogoClick}
          className="transition-opacity hover:opacity-70"
          style={{ fontFamily: "'Playfair Display', serif", fontStyle: "italic", fontWeight: 400, fontSize: 22, color: "rgba(242,237,230,0.65)", letterSpacing: "0.5px" }}
        >
          felt
        </button>
        <div className="px-2.5 py-1 rounded-[5px]" style={{ background: "rgba(232,168,124,0.1)", border: "1px solid rgba(232,168,124,0.22)" }}>
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "#e8a87c", letterSpacing: "1.6px" }}>STUDIO</span>
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-3">
          <button
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] transition-opacity hover:opacity-80 active:opacity-60"
            style={{ background: "rgba(232,168,124,0.1)", border: "1px solid rgba(232,168,124,0.25)" }}
            onClick={() => {
              const input = document.createElement("input");
              input.type = "file";
              input.accept = "video/*";
              input.click();
            }}
          >
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
              <path d="M5.5 7.5V1M5.5 1L2.5 4M5.5 1L8.5 4" stroke="#e8a87c" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M1 9.5H10" stroke="#e8a87c" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "#e8a87c", letterSpacing: "1px" }}>UPLOAD</span>
          </button>
          <div className="flex items-center gap-2.5">
            <div className="rounded-full overflow-hidden shrink-0" style={{ width: 28, height: 28, border: "1px solid rgba(242,237,230,0.15)" }}>
              <img
                src="https://images.unsplash.com/photo-1556584129-16cf35d71100?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwb3J0cmFpdCUyMHdvbWFuJTIwZmlsbW1ha2VyJTIwY3JlYXRvcnxlbnwxfHx8fDE3NzIzMzE1NzV8MA&ixlib=rb-4.1.0&q=80&w=1080"
                alt="Clara Osei"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "rgba(242,237,230,0.38)", letterSpacing: "0.5px" }}>@claraosei</p>
          </div>
        </div>
      </div>

      {/* ── Two-panel body ──────────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden">

        {/* Left sidebar — hidden on mobile, visible md+ */}
        <div className="hidden md:flex shrink-0 overflow-y-auto py-4 px-3" style={{ width: 252, borderRight: "1px solid rgba(255,255,255,0.06)" }}>
          <p className="px-2 pb-3" style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, color: "rgba(242,237,230,0.28)", letterSpacing: "1.6px", textTransform: "uppercase" }}>
            Uploads
          </p>
          <div className="flex flex-col gap-2.5 w-full">
            {CREATOR_VIDEOS.map((v, i) => (
              <div
                key={v.id}
                className="w-full rounded-[10px] p-2.5"
                style={i === 0
                  ? { background: "rgba(232,168,124,0.07)", border: "1px solid rgba(232,168,124,0.2)" }
                  : { background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)" }
                }
              >
                <div className="w-full rounded-[6px] mb-2 relative overflow-hidden" style={{ height: 70 }}>
                  {v.id === VIDEO_ID ? (
                    <video
                      src={VIDEO_URL}
                      poster={DEMO_VIDEO_POSTER}
                      muted
                      playsInline
                      preload="metadata"
                      className="felt-demo-video w-full h-full object-cover"
                      style={{ display: "block" }}
                    />
                  ) : (
                    <img
                      src={CREATOR_VIDEO_THUMBS[v.id]}
                      alt={v.title}
                      className="w-full h-full object-cover"
                      style={{ display: "block" }}
                    />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div
                      className="flex items-center justify-center rounded-full"
                      style={{ width: 24, height: 24, background: "rgba(232,168,124,0.22)", border: "1px solid rgba(232,168,124,0.3)" }}
                    >
                      <svg width="8" height="9" viewBox="0 0 8 9" fill="none" style={{ marginLeft: 1 }}>
                        <path d="M1 1L7 4.5L1 8V1Z" fill="#e8a87c" />
                      </svg>
                    </div>
                  </div>
                  <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded" style={{ background: "rgba(0,0,0,0.65)" }}>
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 8, color: "rgba(242,237,230,0.55)" }}>{v.duration}</span>
                  </div>
                </div>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 500, fontSize: 12, lineHeight: 1.35, color: i === 0 ? "rgba(242,237,230,0.9)" : "rgba(242,237,230,0.6)", marginBottom: 2 }}>
                  {v.title}
                </p>
                <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, color: "rgba(242,237,230,0.35)" }}>
                  {v.publishedAt}
                </p>
                <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 9, color: "rgba(232,168,124,0.55)", marginTop: 4 }}>
                  {v.id === VIDEO_ID
                    ? `${aggStats ? String(Math.round(aggStats.avgSmileCount * 10) / 10) : "—"} avg smiles`
                    : `${FAKE_AVG_SMILES[v.id] ?? "—"} avg smiles`}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Right panel — video + analytics */}
        <div className="flex-1 overflow-y-auto">
          <div className="px-5 md:px-10 pt-6 md:pt-8 pb-20" style={{ maxWidth: 960, margin: "0 auto" }}>

            {/* Actual video player */}
            <div className="w-full rounded-[14px] overflow-hidden mb-5" style={{ border: "1px solid rgba(255,255,255,0.07)" }}>
              <video
                src={VIDEO_URL}
                poster={DEMO_VIDEO_POSTER}
                controls
                muted
                playsInline
                className="felt-demo-video w-full"
                style={{ display: "block", aspectRatio: "16/9", background: "#0a0a0a" }}
              />
            </div>

            {/* Title + meta */}
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: 26, lineHeight: 1.25, color: "#f2ede6", marginBottom: 6 }}>
              {video.title}
            </h2>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(242,237,230,0.42)", marginBottom: 28 }}>
              {video.subtitle}
            </p>

            <div className="h-px w-full mb-8" style={{ background: "rgba(255,255,255,0.06)" }} />

            {/* Analytics */}
            <>
                {/* Two-column analytics grid on lg+ */}
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px] gap-x-10 gap-y-10">

                  {/* Column 1 — stats + timeline + insight */}
                  <div className="min-w-0">
                    {/* 4-stat row */}
                    <div className="grid grid-cols-2 md:grid-cols-4 mb-10 gap-y-6">
                      {[
                        { value: String(aggStats?.totalSessions ?? 0), label: "SESSIONS" },
                        { value: aggStats ? String(Math.round(aggStats.avgSmileCount * 10) / 10) : "0", label: "AVG SMILES" },
                        { value: aggStats && aggStats.avgSmileDurationMs > 0 ? `${(aggStats.avgSmileDurationMs / 1000).toFixed(1)}s` : "—", label: "AVG SMILE TIME" },
                        { value: aggStats && aggStats.totalSmileDurationMs > 0 ? fmtDuration(aggStats.totalSmileDurationMs) : "—", label: "COMBINED" },
                      ].map((stat, i) => (
                        <div
                          key={stat.label}
                          className="flex flex-col gap-2"
                          style={{
                            paddingRight: 16,
                            paddingLeft: i > 0 ? 16 : 0,
                            borderRight: i < 3 ? "1px solid rgba(255,255,255,0.06)" : "none",
                          }}
                        >
                          <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 28, lineHeight: 1, color: "#f2ede6" }}>{stat.value}</p>
                          <p style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 500, fontSize: 9, letterSpacing: "1.5px", color: "rgba(242,237,230,0.36)" }}>{stat.label}</p>
                        </div>
                      ))}
                    </div>

                    {/* Where people felt it */}
                    <div className="mb-8">
                      <h3 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 400, fontSize: 17, color: "rgba(242,237,230,0.8)", marginBottom: 20 }}>
                        Where people felt it
                      </h3>
                      <FeltTimeline />
                      <div className="flex flex-col gap-3 mt-5">
                        {FELT_MOMENTS.map((m) => (
                          <div key={m.time} className="flex items-center gap-4">
                            <img
                              src={m.src}
                              alt=""
                              className="felt-demo-still shrink-0 rounded-[6px] object-cover"
                              style={{ width: 72, height: 40, border: "1px solid rgba(255,255,255,0.08)" }}
                            />
                            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: "#e8a87c", minWidth: 36 }}>{m.time}</span>
                            <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(242,237,230,0.2)" }}>—</span>
                            <span style={{ fontFamily: "'DM Sans', sans-serif", fontStyle: "italic", fontSize: 13, color: "rgba(242,237,230,0.52)" }}>{m.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Insight callout */}
                    {aggStats && aggStats.totalSmileDurationMs > 0 && (
                      <div className="px-5 py-4 rounded-[12px]" style={{ background: "rgba(232,168,124,0.06)", border: "1px solid rgba(232,168,124,0.14)" }}>
                        <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, lineHeight: 1.65, color: "rgba(242,237,230,0.55)" }}>
                          Viewers smiled for a combined{" "}
                          <span style={{ fontFamily: "'DM Mono', monospace", color: "#e8a87c" }}>{fmtDuration(aggStats.totalSmileDurationMs)}</span>{" "}
                          watching this video.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Column 2 — felt rate + peak moments */}
                  <div className="min-w-0">
                    {/* Felt Rate card */}
                    <div
                      className="flex flex-col gap-2 mb-6"
                      style={{ background: "rgba(232,168,124,0.04)", border: "1px solid rgba(232,168,124,0.1)", borderRadius: 12, padding: "16px 20px" }}
                    >
                      <p style={{ fontFamily: "'DM Mono', monospace", fontSize: 30, lineHeight: 1, color: "#f2ede6" }}>
                        {aggStats && aggStats.totalSessions > 0
                          ? `${Math.min(100, Math.round((1 - Math.exp(-aggStats.avgSmileCount)) * 100))}%`
                          : "—"}
                      </p>
                      <p style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 500, fontSize: 9, letterSpacing: "1.5px", color: "rgba(242,237,230,0.36)", textTransform: "uppercase" }}>FELT RATE</p>
                      <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, lineHeight: 1.5, color: "rgba(242,237,230,0.38)", marginTop: 2 }}>
                        {aggStats && aggStats.totalSessions > 0
                          ? `${Math.min(100, Math.round((1 - Math.exp(-aggStats.avgSmileCount)) * 100))}% of sessions included at least one smile.`
                          : "No session data yet."}
                      </p>
                    </div>

                    {/* Peak moments */}
                    <div>
                      <p className="mb-4" style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 500, fontSize: 9, letterSpacing: "1.5px", color: "rgba(242,237,230,0.28)", textTransform: "uppercase" }}>
                        PEAK MOMENTS
                      </p>
                      <div className="flex flex-col gap-3">
                        {FELT_MOMENTS.map((m) => (
                          <div key={m.time} className="flex items-center gap-3">
                            <img
                              src={m.src}
                              alt=""
                              className="felt-demo-still shrink-0 rounded-[6px] object-cover"
                              style={{ width: 56, height: 32, border: "1px solid rgba(255,255,255,0.08)" }}
                            />
                            <span
                              className="shrink-0 flex items-center justify-center rounded-[6px]"
                              style={{ width: 42, height: 26, background: "rgba(232,168,124,0.08)", border: "1px solid rgba(232,168,124,0.15)", fontFamily: "'DM Mono', monospace", fontSize: 11, color: "#e8a87c" }}
                            >
                              {m.time}
                            </span>
                            <span style={{ fontFamily: "'DM Sans', sans-serif", fontStyle: "italic", fontSize: 12, color: "rgba(242,237,230,0.45)" }}>{m.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                </div>
            </>

          </div>
        </div>

      </div>
    </div>
  );
}

// ─── App ────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState<Screen>("login");
  const [cameraAccess, setCameraAccess] = useState<CameraAccess>("prompt");
  const [cameraFallback, setCameraFallback] = useState(false);
  const [watchRequested, setWatchRequested] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [session, setSession] = useState<SmileSession | null>(null);

  const openMenu = () => setShowMenu(true);
  const closeMenu = () => setShowMenu(false);

  const enterVideo = () => {
    setWatchRequested(false);
    setCameraFallback(false);
    setScreen("video");
  };

  const requestWatch = () => {
    if (cameraAccess === "granted") {
      enterVideo();
      return;
    }
    setWatchRequested(true);
    setCameraFallback(cameraAccess === "denied" || cameraAccess === "unavailable");
  };

  const handleNavigate = (s: Screen) => {
    setShowMenu(false);
    if (s === "video") {
      requestWatch();
      return;
    }
    setScreen(s);
  };

  const finishSession = (data: SmileData, frames: string[]) => {
    setSession({
      smileCount: data.smileCount,
      totalSmileDurationMs: data.totalSmileDurationMs,
      smileEvents: data.smileEvents,
      frames,
    });
    setScreen("summary");
  };

  const showCameraModal = watchRequested && cameraAccess === "prompt" && !cameraFallback;
  const showCameraFallback = watchRequested && cameraFallback;

  return (
    <div className="relative">
      {screen === "login" && (
        <LoginScreen onLogin={requestWatch} />
      )}
      {screen === "video" && (
        <VideoScreen detectSmiles={cameraAccess === "granted"} onEnd={finishSession} onSkip={finishSession} onLogoClick={openMenu} />
      )}
      {screen === "summary" && (
        <SummaryScreen
          onWatchAgain={() => setScreen("video")}
          onNext={() => setScreen("video")}
          onDone={() => setScreen("closure")}
          onLogoClick={openMenu}
          smileData={session}
          smileFrames={session?.frames ?? []}
        />
      )}
      {screen === "closure" && (
        <ClosureScreen onStartOver={() => setScreen("login")} onLogoClick={openMenu} />
      )}
      {screen === "creator" && (
        <CreatorViewScreen onLogoClick={openMenu} session={session} />
      )}

      {showMenu && (
        <MenuOverlay onNavigate={handleNavigate} onClose={closeMenu} />
      )}

      {showCameraModal && (
        <CameraModal
          onAllow={() => {
            setCameraAccess("granted");
            enterVideo();
          }}
          onDenied={() => {
            setCameraAccess("denied");
            setCameraFallback(true);
          }}
          onUnavailable={() => {
            setCameraAccess("unavailable");
            setCameraFallback(true);
          }}
          onDismiss={() => {
            setCameraFallback(true);
          }}
        />
      )}

      {showCameraFallback && (
        <CameraFallback cameraAccess={cameraAccess} onWatch={enterVideo} />
      )}
    </div>
  );
}