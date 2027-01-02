import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import type { FallbackReason, SmileMoment } from "./types";
import { captureWatchThumb } from "./captureWatchThumb";

const MODEL_URL = `${import.meta.env.BASE_URL}models`;
const SMILE_THRESHOLD = 0.45;
const DETECTION_INTERVAL_MS = 300;
const MODEL_LOAD_MS = 20000;
const NO_FACE_MS = 3000;

async function loadFaceModels() {
  const load = () =>
    Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
    ]);
  try {
    await Promise.race([
      load(),
      new Promise((_, reject) => setTimeout(() => reject(new Error("model load timeout")), MODEL_LOAD_MS)),
    ]);
  } catch {
    await faceapi.tf.setBackend("cpu");
    await faceapi.tf.ready();
    await load();
  }
  await warmupFaceModels();
}

let faceModels: Promise<void> | null = null;

function ensureFaceModels() {
  faceModels ??= loadFaceModels().catch((err) => {
    faceModels = null;
    throw err;
  });
  return faceModels;
}

async function warmupFaceModels() {
  const canvas = document.createElement("canvas");
  canvas.width = 160;
  canvas.height = 120;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await faceapi
    .detectSingleFace(
      canvas,
      new faceapi.TinyFaceDetectorOptions({ inputSize: 160, scoreThreshold: 0.3 })
    )
    .withFaceExpressions();
}

export type CameraRequestResult = "granted" | "cancelled" | FallbackReason;

function classifyCameraError(err: unknown): FallbackReason {
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    return "unavailable";
  }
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
  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return "denied";
  }
  return "denied";
}

export function useCameraSession(watchVideoRef: React.RefObject<HTMLVideoElement | null>) {
  const [modelsReady, setModelsReady] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [isSmiling, setIsSmiling] = useState(false);
  const [faceMissing, setFaceMissing] = useState(false);
  const [moments, setMoments] = useState<SmileMoment[]>([]);
  const [totalSmileDurationMs, setTotalSmileDurationMs] = useState(0);

  const streamRef = useRef<MediaStream | null>(null);
  const webcamElRef = useRef<HTMLVideoElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const detectionEnabledRef = useRef(false);
  const loopRunningRef = useRef(false);
  const cancelledRef = useRef(false);
  const requestIdRef = useRef(0);

  const smileStartRef = useRef<number | null>(null);
  const smileVideoTimeRef = useRef(0);
  const smileConfidenceRef = useRef(0);
  const smileThumbRef = useRef<string | undefined>(undefined);
  const totalDurationRef = useRef(0);
  const momentsRef = useRef<SmileMoment[]>([]);
  const lastSmilingRef = useRef(false);
  const lastFaceAtRef = useRef(0);

  // Bumping the id also cancels any camera request still in flight.
  const stopTracks = useCallback(() => {
    requestIdRef.current += 1;
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (webcamElRef.current) {
      webcamElRef.current.srcObject = null;
      webcamElRef.current.remove();
      webcamElRef.current = null;
    }
    setCameraActive(false);
    detectionEnabledRef.current = false;
    loopRunningRef.current = false;
    lastSmilingRef.current = false;
    setIsSmiling(false);
    setFaceMissing(false);
  }, []);

  const watchTime = useCallback(() => {
    const time = watchVideoRef.current?.currentTime;
    return typeof time === "number" && Number.isFinite(time) ? time : 0;
  }, [watchVideoRef]);

  const smileDurationMs = useCallback(() => {
    return Math.max(0, Math.round((watchTime() - smileVideoTimeRef.current) * 1000));
  }, [watchTime]);

  const closeOngoingSmile = useCallback(() => {
    if (smileStartRef.current === null) return 0;
    const durationMs = smileDurationMs();
    totalDurationRef.current += durationMs;
    momentsRef.current = [
      ...momentsRef.current,
      {
        videoTime: smileVideoTimeRef.current,
        confidence: smileConfidenceRef.current,
        durationMs,
        thumbUrl: smileThumbRef.current,
      },
    ];
    smileStartRef.current = null;
    smileThumbRef.current = undefined;
    lastSmilingRef.current = false;
    return durationMs;
  }, [smileDurationMs]);

  const finalizeOngoingSmile = useCallback(() => {
    if (smileStartRef.current === null) return;
    closeOngoingSmile();
    setMoments(momentsRef.current);
    setTotalSmileDurationMs(totalDurationRef.current);
    setIsSmiling(false);
  }, [closeOngoingSmile]);

  const resetSessionData = useCallback(() => {
    finalizeOngoingSmile();
    momentsRef.current = [];
    totalDurationRef.current = 0;
    smileStartRef.current = null;
    setMoments([]);
    setTotalSmileDurationMs(0);
    setIsSmiling(false);
  }, [finalizeOngoingSmile]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await ensureFaceModels();
        if (!cancelled) setModelsReady(true);
      } catch {
        if (!cancelled) setModelsReady(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const runDetectionLoop = useCallback(() => {
    if (loopRunningRef.current) return;
    loopRunningRef.current = true;
    lastFaceAtRef.current = Date.now();
    const detect = async () => {
      timerRef.current = null;
      if (cancelledRef.current || !detectionEnabledRef.current || !webcamElRef.current) {
        loopRunningRef.current = false;
        return;
      }
      const webcamEl = webcamElRef.current;
      if (webcamEl.readyState < 2 || webcamEl.videoWidth === 0) {
        timerRef.current = setTimeout(detect, DETECTION_INTERVAL_MS);
        return;
      }
      try {
        const result = await faceapi
          .detectSingleFace(
            webcamEl,
            new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.3 })
          )
          .withFaceExpressions();

        if (cancelledRef.current || !detectionEnabledRef.current) {
          loopRunningRef.current = false;
          return;
        }

        // Judged only on a finished detection, so a slow first pass isn't read as a missing face.
        if (result) lastFaceAtRef.current = Date.now();
        setFaceMissing(Date.now() - lastFaceAtRef.current >= NO_FACE_MS);

        if (result) {
          const happy = result.expressions.happy ?? 0;
          const smiling = happy >= SMILE_THRESHOLD;
          const lastSmiling = lastSmilingRef.current;

          if (smiling && !lastSmiling) {
            smileStartRef.current = Date.now();
            smileVideoTimeRef.current = watchTime();
            smileConfidenceRef.current = happy;
            const watchEl = watchVideoRef.current;
            smileThumbRef.current = watchEl ? captureWatchThumb(watchEl) : undefined;
          } else if (smiling && lastSmiling) {
            if (happy > smileConfidenceRef.current) smileConfidenceRef.current = happy;
            if (!smileThumbRef.current && watchVideoRef.current) {
              smileThumbRef.current = captureWatchThumb(watchVideoRef.current);
            }
          } else if (!smiling && lastSmiling && smileStartRef.current !== null) {
            closeOngoingSmile();
            setMoments(momentsRef.current);
          }

          const ongoingMs =
            smiling && smileStartRef.current !== null ? smileDurationMs() : 0;
          setTotalSmileDurationMs(totalDurationRef.current + ongoingMs);
          setIsSmiling(smiling);
          lastSmilingRef.current = smiling;
        } else if (lastSmilingRef.current && smileStartRef.current !== null) {
          closeOngoingSmile();
          setMoments(momentsRef.current);
          setTotalSmileDurationMs(totalDurationRef.current);
          setIsSmiling(false);
        } else {
          setIsSmiling(false);
          lastSmilingRef.current = false;
        }
      } catch {
      }

      if (!cancelledRef.current && detectionEnabledRef.current) {
        timerRef.current = setTimeout(detect, DETECTION_INTERVAL_MS);
      } else {
        loopRunningRef.current = false;
      }
    };
    detect();
  }, [closeOngoingSmile, smileDurationMs, watchTime, watchVideoRef]);

  const attachWebcam = useCallback(
    async (stream: MediaStream) => {
      streamRef.current = stream;
      const webcamEl = document.createElement("video");
      webcamEl.srcObject = stream;
      webcamEl.autoplay = true;
      webcamEl.muted = true;
      webcamEl.playsInline = true;
      webcamEl.width = 320;
      webcamEl.height = 240;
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
      webcamElRef.current = webcamEl;

      await new Promise<void>((resolve) => {
        const timeout = setTimeout(resolve, 5000);
        webcamEl.onloadedmetadata = () => {
          clearTimeout(timeout);
          resolve();
        };
      });
      try {
        await webcamEl.play();
      } catch {
      }
      await new Promise((r) => setTimeout(r, 400));
    },
    []
  );

  const requestCamera = useCallback(async (): Promise<CameraRequestResult> => {
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      return "unavailable";
    }
    stopTracks();
    const requestId = requestIdRef.current;
    const cancelled = () => requestId !== requestIdRef.current;

    const modelsLoaded = ensureFaceModels().then(
      () => true,
      () => false
    );
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 320, height: 240 },
        audio: false,
      });
      if (cancelled()) {
        stream.getTracks().forEach((t) => t.stop());
        return "cancelled";
      }
      await attachWebcam(stream);
    } catch (err) {
      if (cancelled()) return "cancelled";
      stopTracks();
      return classifyCameraError(err);
    }

    const loaded = await modelsLoaded;
    if (cancelled()) return "cancelled";
    if (!loaded) {
      stopTracks();
      return "unavailable";
    }
    setModelsReady(true);
    setCameraActive(true);
    return "granted";
  }, [attachWebcam, stopTracks]);

  const setDetectionActive = useCallback(
    (active: boolean) => {
      if (!cameraActive && active) return;
      detectionEnabledRef.current = active && cameraActive;
      if (detectionEnabledRef.current) {
        cancelledRef.current = false;
        runDetectionLoop();
      } else {
        finalizeOngoingSmile();
        if (timerRef.current !== null) {
          clearTimeout(timerRef.current);
          timerRef.current = null;
          loopRunningRef.current = false;
        }
      }
    },
    [cameraActive, finalizeOngoingSmile, runDetectionLoop]
  );

  const pauseForVideoError = useCallback(() => {
    setDetectionActive(false);
    stopTracks();
  }, [setDetectionActive, stopTracks]);

  const endSession = useCallback(() => {
    finalizeOngoingSmile();
    setDetectionActive(false);
    stopTracks();
  }, [finalizeOngoingSmile, setDetectionActive, stopTracks]);

  const snapshotAndEnd = useCallback(() => {
    finalizeOngoingSmile();
    const snapshot = {
      moments: [...momentsRef.current],
      totalSmileDurationMs: totalDurationRef.current,
    };
    setDetectionActive(false);
    stopTracks();
    return snapshot;
  }, [finalizeOngoingSmile, setDetectionActive, stopTracks]);

  useEffect(() => {
    cancelledRef.current = false;
    return () => {
      cancelledRef.current = true;
      finalizeOngoingSmile();
      stopTracks();
    };
  }, [finalizeOngoingSmile, stopTracks]);

  return useMemo(
    () => ({
      modelsReady,
      cameraActive,
      isSmiling,
      faceMissing,
      moments,
      smileCount: moments.length + (isSmiling ? 1 : 0),
      totalSmileDurationMs,
      requestCamera,
      setDetectionActive,
      pauseForVideoError,
      endSession,
      snapshotAndEnd,
      resetSessionData,
      stopTracks,
    }),
    [
      modelsReady,
      cameraActive,
      isSmiling,
      faceMissing,
      moments,
      totalSmileDurationMs,
      requestCamera,
      setDetectionActive,
      pauseForVideoError,
      endSession,
      snapshotAndEnd,
      resetSessionData,
      stopTracks,
    ]
  );
}