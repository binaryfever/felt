import { useState, useEffect, useRef } from "react";
import * as faceapi from "face-api.js";

const MODEL_URL = `${import.meta.env.BASE_URL}models`;

const SMILE_THRESHOLD = 0.45;
const DETECTION_INTERVAL_MS = 300;

export interface SmileEvent {
  videoTime: number;   // seconds into the video when the smile started
  confidence: number;  // 0–1 happy score
  durationMs: number;  // how long this individual smile lasted (ms)
}

export interface SmileData {
  smileCount: number;
  totalSmileDurationMs: number;
  smileEvents: SmileEvent[];
}

export interface FaceDetectionState {
  status: "idle" | "loading" | "ready" | "error";
  isSmiling: boolean;
  smileConfidence: number;
  /** Running list of completed smile events (each has its own duration). */
  smileEvents: SmileEvent[];
  /** Total milliseconds the user was smiling so far this session. */
  totalSmileDurationMs: number;
  errorMessage: string | null;
  webcamStream: MediaStream | null;
  /** Call this at the end of a session to get the final tally. */
  getSmileData: () => SmileData;
}

export function useFaceDetection(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  onSmileStart?: () => void,
  enabled = true
): FaceDetectionState {
  const [state, setState] = useState<Omit<FaceDetectionState, "getSmileData">>({
    status: "idle",
    isSmiling: false,
    smileConfidence: 0,
    smileEvents: [],
    totalSmileDurationMs: 0,
    errorMessage: null,
    webcamStream: null,
  });

  // Refs for duration tracking (mutated in the detection loop, no re-render needed)
  const smileStartRef = useRef<number | null>(null);       // Date.now() when current smile started
  const totalDurationRef = useRef<number>(0);              // accumulated ms from *completed* smiles
  const smileEventsRef = useRef<SmileEvent[]>([]);         // mirror of state for in-loop reads
  const currentSmileVideoTimeRef = useRef<number>(0);      // videoTime at smile start
  const currentSmileConfidenceRef = useRef<number>(0);     // peak confidence of current smile

  // Keep onSmileStart in a ref so the detection loop never has a stale closure
  const onSmileStartRef = useRef(onSmileStart);
  useEffect(() => { onSmileStartRef.current = onSmileStart; });

  const getSmileData = (): SmileData => {
    // If currently smiling when called, count that ongoing smile too
    const ongoingMs =
      smileStartRef.current !== null ? Date.now() - smileStartRef.current : 0;
    return {
      smileCount: smileEventsRef.current.length,
      totalSmileDurationMs: totalDurationRef.current + ongoingMs,
      smileEvents: smileEventsRef.current,
    };
  };

  useEffect(() => {
    let cancelled = false;
    let stream: MediaStream | null = null;
    let webcamEl: HTMLVideoElement | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;
    let lastSmiling = false;

    async function init() {
      if (!enabled) {
        setState((p) => ({ ...p, status: "ready" }));
        return;
      }

      setState((p) => ({ ...p, status: "loading" }));

      // ── 1. Load models ────────────────────────────────────────────
      try {
        console.log("[FaceAPI] Loading models…");
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
        ]);
        console.log("[FaceAPI] ✓ Models ready");
      } catch (err) {
        console.error("[FaceAPI] ✗ Model load failed:", err);
        if (!cancelled)
          setState((p) => ({
            ...p,
            status: "error",
            errorMessage: "Failed to load face detection models.",
          }));
        return;
      }
      if (cancelled) return;

      // ── 2. Open webcam ────────────────────────────────────────────
      // Check permission state first — skip silently if already denied
      try {
        const perm = await navigator.permissions.query({ name: "camera" as PermissionName });
        if (perm.state === "denied") {
          console.info("[FaceAPI] Camera permission not available — continuing without smile detection.");
          if (!cancelled)
            setState((p) => ({ ...p, status: "ready" }));
          return;
        }
      } catch {
        // permissions API not supported — fall through and try getUserMedia directly
      }
      if (cancelled) return;

      try {
        console.log("[FaceAPI] Requesting camera…");
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: 320, height: 240 },
          audio: false,
        });
        console.log("[FaceAPI] ✓ Camera granted");
      } catch (err) {
        console.info("[FaceAPI] Camera not available — continuing without smile detection:", (err as Error).message);
        if (!cancelled)
          setState((p) => ({
            ...p,
            status: "ready",
          }));
        return;
      }
      if (cancelled) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      setState((p) => ({ ...p, webcamStream: stream }));

      // On-screen but invisible — avoids Chromium throttling off-screen elements
      webcamEl = document.createElement("video");
      webcamEl.srcObject = stream;
      webcamEl.autoplay = true;
      webcamEl.muted = true;
      webcamEl.playsInline = true;
      webcamEl.setAttribute("playsinline", "");
      Object.assign(webcamEl.style, {
        position: "fixed",
        bottom: "0",
        right: "0",
        width: "1px",
        height: "1px",
        opacity: "0.01",
        pointerEvents: "none",
        zIndex: "1",
      });
      document.body.appendChild(webcamEl);

      await new Promise<void>((resolve) => {
        const timeout = setTimeout(resolve, 5000);
        webcamEl!.onloadedmetadata = () => {
          clearTimeout(timeout);
          console.log("[FaceAPI] ✓ Webcam metadata loaded");
          resolve();
        };
      });

      try {
        await webcamEl.play();
        console.log("[FaceAPI] ✓ Webcam playing");
      } catch (err) {
        console.warn("[FaceAPI] webcam.play() error:", err);
      }

      await new Promise((r) => setTimeout(r, 600));
      if (cancelled) return;

      setState((p) => ({ ...p, status: "ready" }));
      console.log("[FaceAPI] ✓ Detection loop started (threshold:", SMILE_THRESHOLD, ")");

      // ── 3. Detection loop ─────────────────────────────────────────
      const detect = async () => {
        if (cancelled || !webcamEl) return;

        try {
          const result = await faceapi
            .detectSingleFace(
              webcamEl,
              new faceapi.TinyFaceDetectorOptions({
                inputSize: 224,
                scoreThreshold: 0.3,
              })
            )
            .withFaceExpressions();

          if (!cancelled) {
            if (result) {
              const happy = result.expressions.happy ?? 0;
              const smiling = happy >= SMILE_THRESHOLD;

              if (Math.random() < 0.33) {
                console.log(`[FaceAPI] happy=${(happy * 100).toFixed(0)}%`, smiling ? "😊" : "");
              }

              // ── Duration tracking ─────────────────────────────
              if (smiling && !lastSmiling) {
                // Rising edge — smile just started
                smileStartRef.current = Date.now();
                currentSmileVideoTimeRef.current = videoRef.current?.currentTime ?? 0;
                currentSmileConfidenceRef.current = happy;
                // Capture the video frame right now, at the start of the smile
                onSmileStartRef.current?.();
              } else if (smiling && lastSmiling) {
                // Still smiling — track peak confidence
                if (happy > currentSmileConfidenceRef.current)
                  currentSmileConfidenceRef.current = happy;
              } else if (!smiling && lastSmiling && smileStartRef.current !== null) {
                // Falling edge — smile just ended
                const durationMs = Date.now() - smileStartRef.current;
                totalDurationRef.current += durationMs;

                const event: SmileEvent = {
                  videoTime: currentSmileVideoTimeRef.current,
                  confidence: currentSmileConfidenceRef.current,
                  durationMs,
                };
                smileEventsRef.current = [...smileEventsRef.current, event];
                smileStartRef.current = null;

                console.log(
                  `[FaceAPI] 😊 Smile ended: ${(durationMs / 1000).toFixed(1)}s, ` +
                  `total smiles: ${smileEventsRef.current.length}, ` +
                  `total duration: ${(totalDurationRef.current / 1000).toFixed(1)}s`
                );
              }

              const ongoingMs =
                smiling && smileStartRef.current !== null
                  ? Date.now() - smileStartRef.current
                  : 0;

              setState((p) => ({
                ...p,
                isSmiling: smiling,
                smileConfidence: happy,
                smileEvents: smileEventsRef.current,
                totalSmileDurationMs: totalDurationRef.current + ongoingMs,
              }));

              lastSmiling = smiling;
            } else {
              // No face — end any ongoing smile
              if (lastSmiling && smileStartRef.current !== null) {
                const durationMs = Date.now() - smileStartRef.current;
                totalDurationRef.current += durationMs;
                const event: SmileEvent = {
                  videoTime: currentSmileVideoTimeRef.current,
                  confidence: currentSmileConfidenceRef.current,
                  durationMs,
                };
                smileEventsRef.current = [...smileEventsRef.current, event];
                smileStartRef.current = null;
              }
              setState((p) => ({
                ...p,
                isSmiling: false,
                smileConfidence: 0,
                smileEvents: smileEventsRef.current,
                totalSmileDurationMs: totalDurationRef.current,
              }));
              lastSmiling = false;
            }
          }
        } catch (err) {
          console.warn("[FaceAPI] Detection frame error:", err);
        }

        if (!cancelled) {
          timerId = setTimeout(detect, DETECTION_INTERVAL_MS);
        }
      };

      detect();
    }

    init();

    return () => {
      cancelled = true;
      if (timerId !== null) clearTimeout(timerId);
      // Finalise any in-progress smile on cleanup
      if (smileStartRef.current !== null) {
        totalDurationRef.current += Date.now() - smileStartRef.current;
        smileStartRef.current = null;
      }
      if (stream) stream.getTracks().forEach((t) => t.stop());
      if (webcamEl) {
        webcamEl.srcObject = null;
        webcamEl.remove();
      }
    };
  }, [enabled]); // eslint-disable-line react-hooks/exhaustive-deps

  return { ...state, getSmileData };
}