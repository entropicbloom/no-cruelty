// Small hand-built animal and product glyphs. All share one style:
// soft fill, 1.6 ink outline, dot eye. viewBox 48x36.

import type { SVGProps } from "react";

const INK = "var(--ink, #1b2130)";
const S = { stroke: INK, strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

type P = SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 48, children, vb = "0 0 48 36", ...rest }: P & { vb?: string }) {
  const [, , w, h] = vb.split(" ").map(Number);
  return (
    <svg width={size} height={(size * h) / w} viewBox={vb} fill="none" aria-hidden {...rest}>
      {children}
    </svg>
  );
}

export function Cow(p: P) {
  return (
    <Svg {...p}>
      <path d="M17 31v-6M22 31v-5M35 31v-5M40 31v-6" {...S} />
      <rect x="14" y="11" width="29" height="16" rx="8" fill="#fbfcf8" {...S} />
      <path d="M21 13c3 0 4 2 3 4s-4 2-5 0 0-4 2-4ZM33 19c2 0 4 1 3 3s-4 2-5 1 0-4 2-4ZM38 12c2 0 3 1 2 3" fill={INK} />
      <path d="M43 14c3 2 3 6 2 9" {...S} />
      <path d="M45 23l1 2" {...S} strokeWidth={2.4} />
      <path d="M7 9l-2-4M15 8l2-4" {...S} />
      <ellipse cx="4.6" cy="11.4" rx="2.6" ry="1.6" fill="#fbfcf8" {...S} transform="rotate(-20 4.6 11.4)" />
      <rect x="6" y="7" width="11" height="13" rx="5.5" fill="#fbfcf8" {...S} />
      <ellipse cx="11.5" cy="19" rx="6" ry="4" fill="#f1c9bf" {...S} />
      <circle cx="9.3" cy="19" r=".8" fill={INK} />
      <circle cx="13.7" cy="19" r=".8" fill={INK} />
      <circle cx="9" cy="12.5" r="1.1" fill={INK} />
      <circle cx="14" cy="12.5" r="1.1" fill={INK} />
    </Svg>
  );
}

export function Calf(p: P) {
  return (
    <Svg {...p}>
      <path d="M21 32v-8M25.5 32v-7M35 32v-7M39 32v-8" {...S} />
      <path d="M41 17c2.5 1.5 2.5 4 1.5 6.5" {...S} />
      <rect x="17" y="14" width="25" height="13" rx="6.5" fill="#d9a77c" {...S} />
      <path d="M29 14.8c1 3 5 3.5 6.5 0Z" fill="#fbf1e2" />
      <ellipse cx="5.5" cy="11.5" rx="3.4" ry="1.9" fill="#d9a77c" {...S} transform="rotate(20 5.5 11.5)" />
      <ellipse cx="21.5" cy="11.5" rx="3.4" ry="1.9" fill="#d9a77c" {...S} transform="rotate(-20 21.5 11.5)" />
      <rect x="7.5" y="6" width="12" height="15.5" rx="6" fill="#d9a77c" />
      <path d="M12 6.5h3l1 9h-5Z" fill="#fbf1e2" />
      <rect x="7.5" y="6" width="12" height="15.5" rx="6" {...S} />
      <ellipse cx="13.5" cy="19.5" rx="5.6" ry="3.7" fill="#f1c9bf" {...S} />
      <circle cx="11.5" cy="19.5" r=".8" fill={INK} />
      <circle cx="15.5" cy="19.5" r=".8" fill={INK} />
      <circle cx="10.5" cy="12.5" r="1.2" fill={INK} />
      <circle cx="16.5" cy="12.5" r="1.2" fill={INK} />
    </Svg>
  );
}

export function Pig(p: P) {
  return (
    <Svg {...p}>
      <path d="M18 32v-6M23.5 32v-5M33 32v-5M38 32v-6" {...S} />
      <path d="M42 17c2.5.5 4-1 3.2-2.5s-2.8-.5-2 1 2.5 1.5 3.8.7" {...S} strokeWidth={1.3} />
      <ellipse cx="27" cy="19" rx="16" ry="10" fill="#f2c4ba" {...S} />
      <path d="M13.5 12.5 13 5.5l6 3.8Z" fill="#eaa99c" {...S} />
      <path d="M21 10.5l2.5-5 3.5 5" fill="#eaa99c" {...S} />
      <ellipse cx="10" cy="20" rx="3.4" ry="4" fill="#eaa99c" {...S} />
      <circle cx="9" cy="20" r=".8" fill={INK} />
      <circle cx="11.2" cy="20" r=".8" fill={INK} />
      <circle cx="16.5" cy="15.5" r="1.2" fill={INK} />
      <path d="M16.5 23.5c1.2 1.2 2.6 1.2 3.8 0" {...S} />
    </Svg>
  );
}

export function Hen(p: P) {
  return (
    <Svg {...p}>
      <path d="M22 28v4l-2 1M27 28v4l2 1" {...S} />
      <path d="M33 10c4-3 8-2 9 1-2 0-3 1-3 3 2 0 3 1 3 3l-3 1" fill="#fbfcf8" {...S} />
      <path d="M14 16c0-5 3-8 7-8s6 3 6 6c0 2 3 3 6 1 4-2 8 0 8 5 0 6-6 10-13 10-8 0-14-5-14-14Z" fill="#fbfcf8" {...S} />
      <path d="M17 8c0-2 2-3 3-1 1-2 3-2 3 0 2-1 3 1 2 2" fill="#c9433a" {...S} />
      <path d="M14 13l-4 2 4 1" fill="#e8b04a" {...S} />
      <path d="M15 17c0 2 1 3 2 3s1-2 0-3" fill="#c9433a" {...S} />
      <path d="M23 21c3 3 8 3 11 0" {...S} />
      <circle cx="18.5" cy="12.5" r="1.1" fill={INK} />
    </Svg>
  );
}

export function Turkey(p: P) {
  return (
    <Svg {...p}>
      <path d="M22 28v4l-2 1M27 28v4l2 1" {...S} />
      <path d="M30 25c-6-4-6-16 2-20 4-2 8-1 10 2 3 4 2 12-2 16" fill="#c99a6b" {...S} />
      <path d="M33 22c-2-4-1-10 2-12M38 21c1-4 1-8-1-11" {...S} />
      <ellipse cx="26" cy="21" rx="11" ry="8" fill="#8f6446" {...S} />
      <path d="M17 18c-1-3-1-7 0-9" {...S} strokeWidth={3.4} stroke="#d9c7b2" />
      <path d="M17 18c-1-3-1-7 0-9" {...S} />
      <circle cx="17" cy="8" r="3" fill="#d9c7b2" {...S} />
      <path d="M14 8l-3 1 3 1" fill="#e8b04a" {...S} />
      <path d="M14.5 10c-1 2-1 4 0 5" stroke="#c9433a" strokeWidth={1.8} strokeLinecap="round" />
      <circle cx="17" cy="7.4" r=".9" fill={INK} />
    </Svg>
  );
}

export function Sheep(p: P) {
  return (
    <Svg {...p}>
      <path d="M19 31v-5M24 31v-5M33 31v-5M38 31v-5" {...S} strokeWidth={2} />
      <path
        d="M16 18c-2-4 2-8 6-6 1-4 7-5 9-1 3-3 8-1 8 3 4 0 6 5 3 8 2 3-1 7-5 6-2 3-7 3-9 1-3 2-8 1-9-2-4 0-6-6-3-9Z"
        fill="#f4efe2"
        {...S}
      />
      <ellipse cx="11" cy="17" rx="5" ry="6.5" fill="#3a3a34" {...S} />
      <ellipse cx="6.5" cy="13.5" rx="2.6" ry="1.4" fill="#3a3a34" {...S} transform="rotate(-25 6.5 13.5)" />
      <ellipse cx="15.5" cy="13.5" rx="2.6" ry="1.4" fill="#3a3a34" {...S} transform="rotate(25 15.5 13.5)" />
      <path d="M9 12c1-2 3-2 4 0" stroke="#f4efe2" strokeWidth={2.4} strokeLinecap="round" />
      <circle cx="9.3" cy="16" r="1" fill="#fbfcf8" />
      <circle cx="12.7" cy="16" r="1" fill="#fbfcf8" />
    </Svg>
  );
}

export function Rabbit(p: P) {
  return (
    <Svg {...p}>
      <path d="M17 13c-3-5-3-10-1-11 2 0 4 5 4 10M21 12c0-5 2-10 4-9s1 6-2 10" fill="#d8c8b3" {...S} />
      <circle cx="40" cy="22" r="3" fill="#fbfcf8" {...S} />
      <path d="M22 31c-6 0-9-3-9-7 0-6 7-11 15-11s12 5 12 11c0 4-3 7-7 7Z" fill="#d8c8b3" {...S} />
      <circle cx="17" cy="19" r="6" fill="#d8c8b3" {...S} />
      <circle cx="15.5" cy="18" r="1.1" fill={INK} />
      <path d="M11.5 20.5l.6.6" {...S} strokeWidth={2} stroke="#d47f7f" />
      <path d="M27 31c0-3 2-4 4-4" {...S} />
    </Svg>
  );
}

export function Fish(p: P) {
  return (
    <Svg {...p}>
      <path d="M36 18l9-7v14Z" fill="#9fbac6" {...S} />
      <path d="M5 18c5-8 14-11 22-9 5 1 9 5 10 9-1 4-5 8-10 9-8 2-17-1-22-9Z" fill="#b9cfd8" {...S} />
      <path d="M20 9c2-3 6-4 8-3l-1 4" fill="#9fbac6" {...S} />
      <path d="M16 12c2 3 2 9 0 12" {...S} />
      <path d="M24 16c2 1 2 3 0 4M28 15c2 1 2 4 0 6" {...S} strokeWidth={1.1} />
      <circle cx="11" cy="16.5" r="1.2" fill={INK} />
      <path d="M6 20c1 .6 2 .6 3 0" {...S} />
    </Svg>
  );
}

// ---------- product glyphs in the animal size (48x36), used as category icons ----------

const EGG = "M10 3c3 0 5.5 5 5.5 8.5S13 17 10 17s-5.5-2-5.5-5.5S7 3 10 3Z";

export const MilkBig = (p: P) => (
  <Svg {...p}>
    <path d="M7 12 10.5 5.5h10L24 12v22H7Z" fill="#fbfcf8" />
    <path d="M7 19h17v8.5H7Z" fill="#8fb3c9" />
    <path d="M7 12 10.5 5.5h10L24 12v22H7ZM7 12h17M10.5 5.5V2.5h10v3" {...S} />
    <path d="M15.5 20.5c1.8 2.2 2.5 3.2 2.5 4.2a2.5 2.5 0 0 1-5 0c0-1 .7-2 2.5-4.2Z" fill="#fbfcf8" />
    <path d="M29 16h13l-1.5 18h-10Z" fill="#dfe6ec" />
    <path d="M29.4 21h12.2L40.5 34h-10Z" fill="#fbfcf8" />
    <path d="M29.4 21h12.2" {...S} strokeWidth={1.2} />
    <path d="M29 16h13l-1.5 18h-10Z" {...S} />
  </Svg>
);
export const ButterBig = (p: P) => (
  <Svg {...p}>
    <path d="M3 29.5h42c-1 2.7-3 4-5.5 4h-31C6 33.5 4 32.2 3 29.5Z" fill="#dfe6ec" {...S} />
    <path d="M17 15l6-6h18l-6 6Z" fill="#f9ebb8" {...S} />
    <path d="M35 15l6-6v14.5l-6 6Z" fill="#e3c25a" {...S} />
    <path d="M17 15h18v14.5H17Z" fill="#f2d679" {...S} />
    <path d="M8.5 17.5l5-5v11.5l-5 5.5Z" fill="#f2d679" {...S} />
    <path d="M8.5 17.5l5-5h2.3l-5 5Z" fill="#f9ebb8" {...S} strokeWidth={1.2} />
  </Svg>
);
export const CheeseBig = (p: P) => (
  <Svg {...p}>
    <path d="M6 31V19l34-10v22Z" fill="#f0cf6a" />
    <path d="M6 19 40 9v4L6 23Z" fill="#e3b94a" />
    <circle cx="15" cy="26.5" r="2.2" fill="#c99b2e" />
    <circle cx="27" cy="22.5" r="3" fill="#c99b2e" />
    <circle cx="34.5" cy="27.5" r="1.7" fill="#c99b2e" />
    <path d="M6 31V19l34-10v22Z" {...S} />
  </Svg>
);
export const YogurtBig = (p: P) => (
  <Svg {...p}>
    <path d="M30 11 36 3.5" stroke={INK} strokeWidth={4.6} strokeLinecap="round" />
    <path d="M30 11 36 3.5" stroke="#dfe6ec" strokeWidth={1.6} strokeLinecap="round" />
    <path d="M12.5 12h23l-3 20.5a2 2 0 0 1-2 1.7h-13a2 2 0 0 1-2-1.7Z" fill="#fbfcf8" {...S} />
    <ellipse cx="24" cy="11.5" rx="12.5" ry="3.6" fill="#f3cfd3" {...S} />
    <path d="M18.5 21.5c1.5-1.8 9.5-1.8 11 0 1.2 3.5-2.5 8.5-5.5 8.5s-6.7-5-5.5-8.5Z" fill="#cf5a55" {...S} strokeWidth={1.3} />
    <path d="M20 20.8 22.3 22l1.7-1.5 1.7 1.5 2.3-1.2" stroke="#5f8a4e" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M22 25v.1M26 25v.1M24 27.3v.1" stroke="#fbfcf8" strokeWidth={1.3} strokeLinecap="round" />
  </Svg>
);
export const EggsBig = (p: P) => (
  <Svg {...p}>
    <g transform="translate(5 4) scale(1.55)">
      <path d={EGG} fill="#f3e2c8" {...S} strokeWidth={1.05} />
    </g>
    <g transform="translate(17 7) scale(1.55)">
      <path d={EGG} fill="#fbf4e8" {...S} strokeWidth={1.05} />
    </g>
  </Svg>
);
export const SausageBig = (p: P) => (
  <Svg {...p}>
    <path d="M4 10.5 1.8 8M43 8.5l2.7-2.7" {...S} />
    <path d="M8 13.5c6 9 22 9 31-1" stroke={INK} strokeWidth={13} strokeLinecap="round" />
    <path d="M8 13.5c6 9 22 9 31-1" stroke="#c9776a" strokeWidth={9.8} strokeLinecap="round" />
    <path d="M9.5 10.8c4 5 9 6.5 14 6.5" stroke="#e3a59a" strokeWidth={1.9} strokeLinecap="round" />
    <circle cx="39" cy="27" r="6.7" fill="#b9524a" {...S} />
    <circle cx="30" cy="27.5" r="7.2" fill="#b9524a" {...S} />
    <path d="M27.5 24.8v.1M31.7 24v.1M33.5 28.2v.1M29.7 28v.1M27 30.5v.1M31.7 31.5v.1M40.8 24v.1M42 28v.1M39.8 31v.1" stroke="#f7dcd4" strokeWidth={2.2} strokeLinecap="round" />
  </Svg>
);
export const NoodleBig = (p: P) => (
  <Svg {...p}>
    <g transform="rotate(-10 24 18)">
      <path d="M22 13.5 9 5 7.5 8.5 4.5 9.8 6.5 13 3.5 15.5 6 18 3.5 20.5 6.5 23 4.5 26.2 7.5 27.5 9 31l13-8.5c1.3.7 2.7.7 4 0L39 31l1.5-3.5 3-1.3-2-3.2 3-2.5L42 18l2.5-2.5-3-2.5 2-3.2-3-1.3L39 5 26 13.5c-1.3-.7-2.7-.7-4 0Z" fill="#ecc762" {...S} />
      <path d="M22 13.5c-1.7 2.5-1.7 6.5 0 9M26 13.5c1.7 2.5 1.7 6.5 0 9" fill="#f6e3a1" {...S} strokeWidth={1.3} />
      <path d="M17.5 15.5 11.5 12M17 18h-6.5M17.5 20.5l-6 3.5M30.5 15.5l6-3.5M31 18h6.5M30.5 20.5l6 3.5" {...S} strokeWidth={1.2} />
    </g>
  </Svg>
);
export const MayoBig = (p: P) => (
  <Svg {...p}>
    <path d="M15.5 10.5h17c2 1.5 3 3 3 5V31a3 3 0 0 1-3 3h-17a3 3 0 0 1-3-3V15.5c0-2 1-3.5 3-5Z" fill="#f7ebb5" {...S} />
    <path d="M14 3.5h20v7H14Z" fill="#7fa36f" {...S} />
    <path d="M19 5.5v3M24 5.5v3M29 5.5v3" {...S} strokeWidth={1.2} />
    <path d="M18 19.5c2-3 5-1.5 7-2.5 3-1.3 6.5 1 6 4.5-.3 2 .8 3-.5 5-1.5 2.3-4.5 1.3-6.5 2-3 1-6.5 0-7-3-.3-2-.2-4.3 1-6Z" fill="#fbfcf8" {...S} strokeWidth={1.3} />
    <circle cx="24" cy="22.8" r="3" fill="#e8a33d" {...S} strokeWidth={1.2} />
  </Svg>
);

export const CreamCheeseBig = (p: P) => (
  <Svg {...p}>
    <path d="M10 17c-1-4 3-6 6-5.5 0-4 5.5-3.5 6-7 3 .5 5 3 4 5.5 4-1 7.5 0 7.5 2.5 3.5-.5 5.5 2 4.5 4.5Z" fill="#fbfcf8" {...S} />
    <path d="M19 14c3 1.5 7 1 9-1" {...S} strokeWidth={1.3} />
    <path d="M7.5 17h33l-3 14a3.5 3.5 0 0 1-3.5 3H14a3.5 3.5 0 0 1-3.5-3Z" fill="#fbfcf8" />
    <path d="M8.7 22h30.6l-1.5 7H10.2Z" fill="#8fb3c9" />
    <path d="M7.5 17h33l-3 14a3.5 3.5 0 0 1-3.5 3H14a3.5 3.5 0 0 1-3.5-3Z" {...S} />
    <path d="M5.5 17h37" {...S} strokeWidth={2.6} />
    <path d="M31 9.5 36 3M34 10.5l5.5-5" stroke="#5f8a4e" strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

export const SandwichBig = (p: P) => (
  <Svg {...p}>
    <path d="M5 18 24 5l19 13Z" fill="#f3dfb0" />
    <path d="M11.5 16.2 24 7.7l12.5 8.5Z" fill="#fbf1d8" />
    <path d="M5 18h38v5H5ZM5 29h38v5H5Z" fill="#f3dfb0" />
    <path d="M5 25.5h38V29H5Z" fill="#e3a59a" />
    <path d="M22 25.5h15l-7.5 5.2Z" fill="#f0cf6a" {...S} strokeWidth={1.2} />
    <path d="M4 23h40c-1.5 3.2-4 3.2-5.5.8-1.5 2.4-4.3 2.4-5.8 0-1.5 2.4-4.3 2.4-5.8 0-1.5 2.4-4.3 2.4-5.8 0-1.5 2.4-4.3 2.4-5.8 0-1.5 2.4-4.3 2.4-5.8 0C8 26.2 5.5 26.2 4 23Z" fill="#7fa36f" {...S} strokeWidth={1.2} />
    <path d="M5 23v-5L24 5l19 13v5M5 18h38M5 26v8h38v-8" {...S} />
  </Svg>
);

export const MealBig = (p: P) => (
  <Svg {...p}>
    <rect x="3.5" y="4" width="41" height="28.5" rx="5" fill="#dfe6ec" {...S} />
    <rect x="7.5" y="8" width="18" height="20.5" rx="3" fill="#fbfcf8" {...S} strokeWidth={1.2} />
    <rect x="29" y="8" width="11.5" height="8.5" rx="2.5" fill="#fbfcf8" {...S} strokeWidth={1.2} />
    <rect x="29" y="20" width="11.5" height="8.5" rx="2.5" fill="#ecc762" {...S} strokeWidth={1.2} />
    <path d="M10 19c-1-5 3-8.5 7-8 4.5.5 6.5 4 5.5 8-1 4.5-3.5 7-7 6.5-3-.4-5-3-5.5-6.5Z" fill="#a9654a" {...S} strokeWidth={1.3} />
    <path d="M13 17.5l4-3.5M13.5 21.5l6.5-5.5M17 22.5l3-2.5" {...S} strokeWidth={1.2} />
    <path d="M32 11v.1M35 11.3v.1M38 11v.1M33.3 13.7v.1M36.5 13.8v.1" stroke="#6f9a5e" strokeWidth={3} strokeLinecap="round" />
    <path d="M31.5 24.5c1.5-1.8 2.5 1.4 4 0s2-.8 2.7-.2" {...S} strokeWidth={1.1} />
  </Svg>
);

export const SaladBig = (p: P) => (
  <Svg {...p}>
    <path d="M9 18c0-6 5-9 9-7 2-4 9-5 12-1 4-2 9 1 9 8Z" fill="#7fa36f" {...S} />
    <circle cx="19.5" cy="14" r="3.2" fill="#d98b6a" {...S} />
    <ellipse cx="29" cy="14.5" rx="4" ry="3" fill="#fbfcf8" {...S} />
    <circle cx="29" cy="14.5" r="1.5" fill="#ecc762" />
    <path d="M5 18h38c0 9-8.5 15-19 15S5 27 5 18Z" fill="#dfe6ec" {...S} />
  </Svg>
);

export const SnackBig = (p: P) => (
  <Svg {...p}>
    <path d="M4 33 44 3" {...S} strokeWidth={2} />
    <circle cx="12.5" cy="26.5" r="6" fill="#cf5a55" {...S} />
    <path d="M9.5 25c.5-1.5 1.5-2.3 3-2.5" stroke="#f3c3bb" strokeWidth={1.7} strokeLinecap="round" />
    <g transform="rotate(-37 24 18)">
      <rect x="18.5" y="11.5" width="11.5" height="13" rx="1.5" fill="#f0cf6a" {...S} />
      <circle cx="22.3" cy="15.8" r="1.4" fill="#c99b2e" />
      <circle cx="26.3" cy="20.3" r="1.7" fill="#c99b2e" />
      <ellipse cx="37.5" cy="18" rx="6.5" ry="5" fill="#8aa65c" {...S} />
      <circle cx="42.3" cy="18" r="1.5" fill="#cf5a55" />
    </g>
  </Svg>
);

export const SoupBig = (p: P) => (
  <Svg {...p}>
    <path d="M17 9c-1.5-1.5 1.5-3 0-4.5M24 9c-1.5-1.5 1.5-3 0-4.5M31 9c-1.5-1.5 1.5-3 0-4.5" {...S} strokeWidth={1.2} />
    <path d="M5 15c0 10 8.5 16 19 16s19-6 19-16Z" fill="#dfe6ec" {...S} />
    <ellipse cx="24" cy="15" rx="19" ry="3.5" fill="#e3a46a" {...S} />
    <path d="M19 31.5 20 34h8l1-2.5" {...S} />
  </Svg>
);

export const SushiBig = (p: P) => (
  <Svg {...p}>
    <path d="M4 25c0-4 3-6 8-6h9c5 0 8 2 8 6v3a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z" fill="#fbfcf8" {...S} />
    <path d="M3 21c1-6 6-9 13-9 8 0 13 3 14 8-6 3-21 4-27 1Z" fill="#e8946e" {...S} />
    <path d="M9 14.5c1.5 2 1.5 4 1 7M15.5 12.5c1.5 2.5 1.5 5.5 1 8.7M22 13c1.5 2 1.5 4.5 1 7.5" stroke="#f6cdb6" strokeWidth={1.6} strokeLinecap="round" />
    <circle cx="37" cy="24" r="8" fill="#2f3f36" {...S} />
    <circle cx="37" cy="24" r="5.6" fill="#fbfcf8" />
    <circle cx="35.8" cy="23.5" r="2" fill="#e8946e" />
    <circle cx="38.6" cy="25" r="1.5" fill="#7fa36f" />
  </Svg>
);

export const RamenBig = (p: P) => (
  <Svg {...p}>
    <path d="M28 15 41 2M32 15.5 45 4.5" {...S} strokeWidth={2} />
    <ellipse cx="23" cy="17" rx="19" ry="4.5" fill="#f2dda6" {...S} />
    <path d="M9 17c2-2.2 3.5 1.8 5.5 0s3.5 1.8 5.5 0M22 19c2-2.2 3.5 1.8 5.5 0" stroke="#d9a441" strokeWidth={1.6} strokeLinecap="round" />
    <ellipse cx="32" cy="16.5" rx="4.2" ry="2.6" fill="#fbfcf8" {...S} strokeWidth={1.2} />
    <ellipse cx="32" cy="16.5" rx="1.8" ry="1.2" fill="#e8a33d" />
    <path d="M4 17c0 9 7 15 19 15s19-6 19-15c-2 6-36 6-38 0Z" fill="#c9675a" {...S} />
    <path d="M16 31.5 17 34h12l1-2.5" {...S} />
  </Svg>
);

export const PizzaBig = (p: P) => (
  <Svg {...p}>
    <path d="M9 10 24 34 39 10C30 6 18 6 9 10Z" fill="#f0cf6a" {...S} />
    <path d="M6.5 9.5C16 2.5 32 2.5 41.5 9.5c.8 2-1 3.6-3 2.8-9-4-20-4-29 0-2 .8-3.8-.8-3-2.8Z" fill="#dca65c" {...S} />
    <circle cx="19.5" cy="15" r="2.8" fill="#c9675a" {...S} strokeWidth={1.2} />
    <circle cx="29" cy="16" r="2.8" fill="#c9675a" {...S} strokeWidth={1.2} />
    <circle cx="24" cy="24" r="2.4" fill="#c9675a" {...S} strokeWidth={1.2} />
    <path d="M24 12.5c1.2-.8 2.4-.6 3 .2" stroke="#5f8a4e" strokeWidth={1.8} strokeLinecap="round" />
  </Svg>
);

export const BurgerBig = (p: P) => (
  <Svg {...p}>
    <path d="M7 16C7 8 14 4 24 4s17 4 17 12Z" fill="#e3b06a" {...S} />
    <path d="M17 9.5l1.5-.6M24 8h1.6M31 10.2l1.3.8M21 12.5l1.5-.3" {...S} strokeWidth={1.3} />
    <path d="M9 22h30v4.5H9Z" fill="#8f5a43" {...S} />
    <path d="M20 20h16l-8 5Z" fill="#f0cf6a" {...S} strokeWidth={1.2} />
    <path d="M5.5 17.5h37c-1 3.5-4 3.5-5.5 1.2-1.6 2.4-4.8 2.4-6.4 0-1.6 2.4-4.8 2.4-6.6 0-1.6 2.4-4.8 2.4-6.4 0-1.6 2.4-4.8 2.4-6.6 0-1.5 2.3-4.5 2.3-5.5-1.2Z" fill="#7fa36f" {...S} strokeWidth={1.2} />
    <path d="M8 28h32c0 4-2 6-6 6H14c-4 0-6-2-6-6Z" fill="#e3b06a" {...S} />
  </Svg>
);

export const IceBig = (p: P) => (
  <Svg {...p}>
    <path d="M16.5 19 24 35l7.5-16Z" fill="#e3b06a" {...S} />
    <path d="M19 24.5l7-5M21.5 29.5l7.5-6M22 19.5l5.5 8.5" {...S} strokeWidth={1} />
    <circle cx="18.5" cy="14" r="6" fill="#fbf1d8" {...S} />
    <circle cx="29.5" cy="14" r="6" fill="#e9b3b0" {...S} />
    <circle cx="24" cy="8" r="6" fill="#a9765a" {...S} />
    <path d="M14 18.5c3 2.5 17 2.5 20 0" {...S} />
  </Svg>
);

export const DrinkBig = (p: P) => (
  <Svg {...p}>
    <path d="M27 9 30 1.5h4" {...S} />
    <path d="M15 12h18l-2 21a1.5 1.5 0 0 1-1.5 1.3h-11A1.5 1.5 0 0 1 17 33Z" fill="#d9b48c" />
    <path d="M15.7 19h16.6l-.9 8H16.6Z" fill="#fbfcf8" />
    <path d="M21 23c1.5-1.8 4.5-1.8 6 0-1.5 1.8-4.5 1.8-6 0Z" fill="#8f5a43" />
    <path d="M15 12h18l-2 21a1.5 1.5 0 0 1-1.5 1.3h-11A1.5 1.5 0 0 1 17 33Z" {...S} />
    <path d="M13.5 9h21v3h-21Z" fill="#fbfcf8" {...S} />
  </Svg>
);

export const ProteinBig = (p: P) => (
  <Svg {...p}>
    <path d="M8 12.5h17l-1.7 19.8a2 2 0 0 1-2 1.7h-9.6a2 2 0 0 1-2-1.7Z" fill="#fbfcf8" />
    <path d="M8.7 20.5h15.6l-1 11.8a2 2 0 0 1-2 1.7h-9.6a2 2 0 0 1-2-1.7Z" fill="#d9b48c" />
    <path d="M8 12.5h17l-1.7 19.8a2 2 0 0 1-2 1.7h-9.6a2 2 0 0 1-2-1.7Z" {...S} />
    <path d="M7 7h19v5.5H7Z" fill="#8fb3c9" {...S} />
    <path d="M17.5 7V2.5h5V7" fill="#fbfcf8" {...S} />
    <g transform="rotate(-28 33 25)">
      <path d="M22 25h22" stroke={INK} strokeWidth={4.2} strokeLinecap="round" />
      <rect x="23.5" y="18.5" width="4.8" height="13" rx="1.8" fill="#5d7480" {...S} />
      <rect x="37.7" y="18.5" width="4.8" height="13" rx="1.8" fill="#5d7480" {...S} />
    </g>
  </Svg>
);

export const ChocolateBig = (p: P) => (
  <Svg {...p}>
    <g transform="rotate(-12 24 18)">
      <path d="M8 8h26v20H8Z" fill="#8f5a43" {...S} />
      <path d="M14.5 8v20M21 8v20M27.5 8v20M8 14.7h26M8 21.3h26" {...S} strokeWidth={1.2} />
      <path d="M24 5.5h17v25H24l2.5-3-2.5-3 2.5-3.2-2.5-3.2 2.5-3.2-2.5-3.2 2.5-3Z" fill="#8fb3c9" {...S} />
      <path d="M31 13h6M31 17h6" stroke="#fbfcf8" strokeWidth={2} strokeLinecap="round" />
    </g>
  </Svg>
);

export const GummyBig = (p: P) => (
  <Svg {...p}>
    <circle cx="17.5" cy="5.5" r="3" fill="#dd7f72" {...S} />
    <circle cx="30.5" cy="5.5" r="3" fill="#dd7f72" {...S} />
    <path d="M17 18c-3 4-3.5 8-2 11-2 0-3.5 1.3-3.5 3 0 2 2 2.7 4.5 2.7h16c2.5 0 4.5-.7 4.5-2.7 0-1.7-1.5-3-3.5-3 1.5-3 1-7-2-11Z" fill="#dd7f72" {...S} />
    <circle cx="24" cy="11.5" r="8" fill="#dd7f72" {...S} />
    <ellipse cx="17.5" cy="22.5" rx="3.2" ry="2.3" fill="#dd7f72" {...S} transform="rotate(25 17.5 22.5)" />
    <ellipse cx="30.5" cy="22.5" rx="3.2" ry="2.3" fill="#dd7f72" {...S} transform="rotate(-25 30.5 22.5)" />
    <circle cx="21" cy="10.5" r="1.1" fill={INK} />
    <circle cx="27" cy="10.5" r="1.1" fill={INK} />
    <path d="M22.5 14.5c1 .9 2 .9 3 0" {...S} strokeWidth={1.3} />
    <path d="M18.5 7c1-1.3 2-2 3.5-2.3" stroke="#f6c9c1" strokeWidth={1.8} strokeLinecap="round" />
  </Svg>
);

export const CroissantBig = (p: P) => (
  <Svg {...p}>
    <path d="M4 28C3 15 12 5 24 5s21 10 20 23c-.2 2.5-3.5 3-4.5.8C37 23 31 20 24 20S11 23 8.5 28.8C7.5 31 4.2 30.5 4 28Z" fill="#e3b06a" {...S} />
    <path d="M18 6.2c-1 4.5-.5 9.5 1.5 14.2M30 6.2c1 4.5.5 9.5-1.5 14.2M9.8 12c1 4.5 2.5 8 4.7 10.8M38.2 12c-1 4.5-2.5 8-4.7 10.8" {...S} strokeWidth={1.3} />
  </Svg>
);

export const BabyBig = (p: P) => (
  <Svg {...p}>
    <path d="M21 7c0-5 6-5 6 0v2h-6Z" fill="#e9b3b0" {...S} />
    <path d="M17 9h14v4H17Z" fill="#8fb3c9" {...S} />
    <path d="M17 13h14c2 1.5 2.5 3 2.5 5v13a3.5 3.5 0 0 1-3.5 3.5H18a3.5 3.5 0 0 1-3.5-3.5V18c0-2 .5-3.5 2.5-5Z" fill="#dfe6ec" />
    <path d="M14.5 21h19v10a3.5 3.5 0 0 1-3.5 3.5H18a3.5 3.5 0 0 1-3.5-3.5Z" fill="#fbfcf8" />
    <path d="M17 13h14c2 1.5 2.5 3 2.5 5v13a3.5 3.5 0 0 1-3.5 3.5H18a3.5 3.5 0 0 1-3.5-3.5V18c0-2 .5-3.5 2.5-5Z" {...S} />
    <path d="M28 19h5M29.5 23.5h3.5M28 28h5" {...S} strokeWidth={1.2} />
  </Svg>
);

// ---------- small UI symbols in the same style ----------

export const CameraIcon = ({ size = 28 }: { size?: number }) => (
  <Svg size={size} vb="0 0 28 24">
    <path d="M3 8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" fill="#fbfcf8" {...S} />
    <circle cx="14" cy="13" r="4.5" fill="#8fb3c9" {...S} />
  </Svg>
);
export const SendIcon = ({ size = 28 }: { size?: number }) => (
  <Svg size={size} vb="0 0 28 24">
    <path d="M25 3 3 10.5l8.5 3.5 3.5 8.5Z" fill="none" {...S} />
    <path d="M25 3 11.5 14" {...S} />
  </Svg>
);
export const BarcodeIcon = ({ size = 26 }: { size?: number }) => (
  <Svg size={size} vb="0 0 28 24">
    <path d="M2 4h3v16H2zM7.5 4H9v16H7.5zM11.5 4h3v16h-3zM17 4h1.5v16H17zM21 4h1.5v16H21zM24.5 4H26v16h-1.5z" fill="currentColor" />
  </Svg>
);
export const BookIcon = ({ size = 28 }: { size?: number }) => (
  <Svg size={size} vb="0 0 28 24">
    <path d="M14 6c-3-2-7-2.5-11-2v15c4-.5 8 0 11 2 3-2 7-2.5 11-2V4c-4-.5-8 0-11 2Z" fill="#fbfcf8" {...S} />
    <path d="M14 6v15" {...S} />
    <path d="M6 8.5c2-.2 3.5 0 5 .6M6 12c2-.2 3.5 0 5 .6M17 9.1c1.5-.6 3-.8 5-.6" {...S} strokeWidth={1.2} />
  </Svg>
);

// ---------- lookup by key ----------

const ANIMALS = { cow: Cow, calf: Calf, pig: Pig, hen: Hen, turkey: Turkey, sheep: Sheep, rabbit: Rabbit, fish: Fish };
const PRODUCTS_BIG = { milk: MilkBig, cheese: CheeseBig, butter: ButterBig, yogurt: YogurtBig, egg: EggsBig, sausage: SausageBig, noodle: NoodleBig, mayo: MayoBig, creamcheese: CreamCheeseBig, sandwich: SandwichBig, meal: MealBig, salad: SaladBig, snack: SnackBig, soup: SoupBig, sushi: SushiBig, ramen: RamenBig, pizza: PizzaBig, burger: BurgerBig, ice: IceBig, drink: DrinkBig, chocolate: ChocolateBig, gummy: GummyBig, croissant: CroissantBig, baby: BabyBig, protein: ProteinBig };

export function AnimalGlyph({ animal, size = 48, className, style }: { animal: keyof typeof ANIMALS; size?: number; className?: string; style?: React.CSSProperties }) {
  const C = ANIMALS[animal];
  return <C size={size} className={className} style={style} />;
}

/** Category icon: the product itself where there is one (milk, cheese, sausage ...), else the animal. */
export function CategoryGlyph({ animal, product, size = 56 }: { animal: keyof typeof ANIMALS; product?: keyof typeof PRODUCTS_BIG; size?: number }) {
  const G = product ? PRODUCTS_BIG[product] : ANIMALS[animal];
  return <G size={size} />;
}
