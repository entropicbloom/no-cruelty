"use client";

// The camera inside the page: looks for a barcode by itself, all on the phone, nothing is sent.
import { useEffect, useRef, useState } from "react";
import { readBarcode } from "@/lib/barcode";
import { CameraIcon } from "../components/Animals";

/** Longest side of the frames searched for a barcode: enough for a pack held in front of the camera, quick on old phones */
const SEARCH = 1280;
const PAUSE = 120;

export const canStream = () => typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia;

function frame(video: HTMLVideoElement, max: number): HTMLCanvasElement | null {
  const { videoWidth: vw, videoHeight: vh } = video;
  if (!vw || !vh) return null;
  const k = Math.min(1, max / Math.max(vw, vh)), canvas = document.createElement("canvas");
  canvas.width = Math.round(vw * k);
  canvas.height = Math.round(vh * k);
  canvas.getContext("2d", { willReadFrequently: true })?.drawImage(video, 0, 0, canvas.width, canvas.height);
  return canvas;
}

export default function LiveCamera({
  line,
  onCode,
  onShot,
  onPick,
  onClose,
  onFail,
}: {
  /** What to do now, or what was found */
  line: string;
  /** A barcode, read twice the same; called once per code until another one is seen */
  onCode: (code: string, picture: string) => void;
  onShot: (picture: string) => void;
  onPick: () => void;
  onClose: () => void;
  /** No camera, or not allowed */
  onFail: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => boxRef.current?.focus({ preventScroll: true }), []);
  const [ready, setReady] = useState(false);
  const calls = useRef({ onCode, onFail, onClose });
  calls.current = { onCode, onFail, onClose };

  useEffect(() => {
    let stream: MediaStream | null = null, over = false, timer: ReturnType<typeof setTimeout>;
    const stop = () => {
      over = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
    // seen: the last frame's code, told: the one already reported
    let seen: string | null = null, told: string | null = null;
    async function look() {
      const video = videoRef.current;
      const canvas = video && frame(video, SEARCH);
      if (canvas) {
        const pixels = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
        const code = await readBarcode(pixels).catch(() => null);
        if (over) return;
        if (code && code === seen && code !== told) {
          told = code;
          navigator.vibrate?.(60);
          calls.current.onCode(code, canvas.toDataURL("image/jpeg", 0.85));
        }
        if (code) seen = code;
      }
      if (!over) timer = setTimeout(look, PAUSE);
    }
    navigator.mediaDevices
      .getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 }, height: { ideal: 1080 } } })
      .then(async (s) => {
        stream = s;
        if (over) return stop();
        const video = videoRef.current!;
        video.srcObject = s;
        await video.play().catch(() => {});
        if (over) return;
        setReady(true);
        void look();
      })
      .catch(() => {
        if (!over) calls.current.onFail();
      });
    // the camera does not stay on behind another app or tab
    const hidden = () => document.hidden && calls.current.onClose();
    document.addEventListener("visibilitychange", hidden);
    return () => {
      document.removeEventListener("visibilitychange", hidden);
      stop();
    };
  }, []);

  const shoot = () => {
    const picture = videoRef.current && frame(videoRef.current, 2000)?.toDataURL("image/jpeg", 0.9);
    if (picture) onShot(picture);
  };
  const small = "rounded-full bg-ink/70 text-paper";
  return (
    <div ref={boxRef} tabIndex={-1} role="group" aria-label="Kamera" className="outline-none relative aspect-[3/4] max-h-[64svh] w-full overflow-hidden rounded-3xl bg-ink text-paper">
      <video ref={videoRef} playsInline muted autoPlay className={`h-full w-full object-cover transition-opacity duration-500 ${ready ? "" : "opacity-0"}`} />
      <button type="button" onClick={onPick} className={`absolute left-3 top-3 h-11 px-4 text-[14px] ${small}`}>
        Bild wählen
      </button>
      <button type="button" onClick={onClose} aria-label="Kamera schliessen" className={`absolute right-3 top-3 flex h-11 w-11 items-center justify-center ${small}`}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
          <path d="m2 2 12 12M14 2 2 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 bg-ink/85 px-4 pb-4 pt-3 text-center">
        <p key={line} className="scan-step text-[16px] leading-snug">
          {ready ? line : "Kamera wird geöffnet"}
        </p>
        <button
          type="button"
          onClick={shoot}
          disabled={!ready}
          className="flex h-12 items-center justify-center gap-2.5 rounded-2xl bg-paper text-[16px] font-medium text-ink active:translate-y-px disabled:opacity-50"
        >
          <CameraIcon size={24} />
          Vorderseite fotografieren
        </button>
      </div>
    </div>
  );
}
