"use client";

// The camera inside the page: looks for a barcode by itself, all on the phone, nothing is sent.
import { useEffect, useRef, useState } from "react";
import { readBarcodes } from "@/lib/barcode";
import { CameraIcon } from "../components/Animals";

/** Longest side of the frames searched for a barcode: enough for a pack held in front of the camera, quick on old phones */
const SEARCH = 1280;
const PAUSE = 120;

export const canStream = () => typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia;

/** What the visitor sees of the video, drawn into the canvas: nothing outside the visible part may be read (`object-cover` cuts it). */
function frame(video: HTMLVideoElement, max: number, canvas: HTMLCanvasElement): boolean {
  const { videoWidth: vw, videoHeight: vh, clientWidth: bw, clientHeight: bh } = video;
  if (!vw || !vh || !bw || !bh) return false;
  const cover = Math.max(bw / vw, bh / vh), w = Math.min(vw, bw / cover), h = Math.min(vh, bh / cover);
  const k = Math.min(1, max / Math.max(w, h));
  canvas.width = Math.round(w * k);
  canvas.height = Math.round(h * k);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx?.drawImage(video, (vw - w) / 2, (vh - h) / 2, w, h, 0, 0, canvas.width, canvas.height);
  return !!ctx;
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
  /** A barcode, read twice the same; called once per code until another one is seen. false: could not be looked up, try again */
  onCode: (code: string, picture: string) => Promise<boolean>;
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
  const [several, setSeveral] = useState(false);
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
    // one canvas for all rounds: phones allow only so much canvas memory
    const canvas = document.createElement("canvas");
    async function look() {
      try {
        const video = videoRef.current;
        if (video && frame(video, SEARCH, canvas)) {
          const codes = await readBarcodes(canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height));
          if (over) return;
          // two packs, or the price label beside the pack: which one is meant is not ours to guess
          setSeveral(codes.length > 1);
          const code = codes.length === 1 ? codes[0] : null;
          if (code && code === seen && code !== told) {
            told = code;
            navigator.vibrate?.(60);
            void calls.current.onCode(code, canvas.toDataURL("image/jpeg", 0.85)).then((done) => {
              if (!done) setTimeout(() => (told = told === code ? null : told), 2000);
            });
          }
          if (codes.length) seen = code;
        }
      } catch {
        // one bad frame does not end the search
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
    const canvas = document.createElement("canvas");
    if (videoRef.current && frame(videoRef.current, 2000, canvas)) onShot(canvas.toDataURL("image/jpeg", 0.9));
  };
  const text = !ready ? "Kamera wird geöffnet" : several ? "Nur einen Strichcode ins Bild halten" : line;
  const small = "rounded-full bg-ink/70 text-paper";
  return (
    <div ref={boxRef} tabIndex={-1} role="group" aria-label="Kamera" className="relative flex h-[min(72svh,560px)] w-full flex-col overflow-hidden rounded-3xl bg-ink text-paper outline-none">
      <video ref={videoRef} playsInline muted autoPlay className={`min-h-0 w-full flex-1 object-cover transition-opacity duration-500 ${ready ? "" : "opacity-0"}`} />
      <button type="button" onClick={onPick} className={`absolute left-3 top-3 h-11 px-4 text-[14px] ${small}`}>
        Bild wählen
      </button>
      <button type="button" onClick={onClose} aria-label="Kamera schliessen" className={`absolute right-3 top-3 flex h-11 w-11 items-center justify-center ${small}`}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
          <path d="m2 2 12 12M14 2 2 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      <div className="flex flex-col gap-3 px-4 pb-4 pt-3 text-center">
        <p key={text} className="scan-step text-[16px] leading-snug">
          {text}
        </p>
        <span aria-live="polite" className="sr-only">
          {several && text}
        </span>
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
