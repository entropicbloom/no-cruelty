// Small hand-built animal and product glyphs. All share one style:
// soft fill, 1.6 ink outline, dot eye. viewBox 48x36 for animals, 20x20 for products.

import type { SVGProps } from "react";

const INK = "var(--ink, #1e2b23)";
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
      <path d="M20 31v-7M24 31v-6M34 31v-6M38 31v-7" {...S} />
      <rect x="17" y="14" width="24" height="13" rx="6.5" fill="#f3e6d6" {...S} />
      <path d="M41 16c2 2 2 5 1 7" {...S} />
      <ellipse cx="7" cy="12.5" rx="3" ry="1.7" fill="#f3e6d6" {...S} transform="rotate(-25 7 12.5)" />
      <rect x="9" y="8" width="11" height="13" rx="5.5" fill="#f3e6d6" {...S} />
      <ellipse cx="14.5" cy="19.5" rx="5" ry="3.4" fill="#f1c9bf" {...S} />
      <circle cx="12.6" cy="19.6" r=".7" fill={INK} />
      <circle cx="16.4" cy="19.6" r=".7" fill={INK} />
      <circle cx="12" cy="13.5" r="1.1" fill={INK} />
      <circle cx="17" cy="13.5" r="1.1" fill={INK} />
    </Svg>
  );
}

export function Pig(p: P) {
  return (
    <Svg {...p}>
      <path d="M17 31v-4M23 31v-3M33 31v-3M38 31v-4" {...S} />
      <path d="M42 17c3-1 4 1 3 2s-2 0-1-1 2-1 3 0" {...S} />
      <ellipse cx="27" cy="20" rx="16" ry="10" fill="#f2c4ba" {...S} />
      <path d="M14 12l1-6 5 4" fill="#f2c4ba" {...S} />
      <ellipse cx="9.5" cy="21" rx="3.4" ry="4" fill="#eaa99c" {...S} />
      <circle cx="8.6" cy="21" r=".7" fill={INK} />
      <circle cx="10.6" cy="21" r=".7" fill={INK} />
      <circle cx="15.5" cy="16" r="1.1" fill={INK} />
      <path d="M17 24c1 1 2 1 3 0" {...S} />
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

// ---------- tiny product glyphs (shown next to the animal for derived categories) ----------

function Mini({ children, size = 20 }: { children: React.ReactNode; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden>
      {children}
    </svg>
  );
}

export const MilkCarton = ({ size }: { size?: number }) => (
  <Mini size={size}>
    <path d="M6 7l2-4h4l2 4v10H6Z" fill="#fbfcf8" {...S} />
    <path d="M6 7h8M8 3l2 4" {...S} />
    <path d="M6 11h8v3H6Z" fill="#8fb3c9" />
  </Mini>
);
export const CheeseWedge = ({ size }: { size?: number }) => (
  <Mini size={size}>
    <path d="M3 14V9l13-5v10Z" fill="#f0cf6a" {...S} />
    <path d="M3 9h13" {...S} />
    <circle cx="7" cy="11.8" r="1" fill={INK} />
    <circle cx="12" cy="11" r="1.3" fill={INK} />
  </Mini>
);
export const ButterBlock = ({ size }: { size?: number }) => (
  <Mini size={size}>
    <path d="M3 10l4-3h10l-4 3Z" fill="#f6e3a1" {...S} />
    <path d="M3 10h10v5H3ZM13 10l4-3v5l-4 3" fill="#f2d679" {...S} />
  </Mini>
);
export const YogurtCup = ({ size }: { size?: number }) => (
  <Mini size={size}>
    <path d="M4 6h12l-1.5 10h-9Z" fill="#fbfcf8" {...S} />
    <path d="M3.5 4h13v2h-13Z" fill="#c9a3c4" {...S} />
  </Mini>
);
export const EggShape = ({ size }: { size?: number }) => (
  <Mini size={size}>
    <path d="M10 3c3 0 5.5 5 5.5 8.5S13 17 10 17s-5.5-2-5.5-5.5S7 3 10 3Z" fill="#f3e2c8" {...S} />
  </Mini>
);
export const Sausage = ({ size }: { size?: number }) => (
  <Mini size={size}>
    <path d="M4 13c0-5 5-9 11-8 2 .5 2 3 0 3-4 0-7 3-7 6 0 2-4 2-4-1Z" fill="#c9776a" {...S} />
    <path d="M3 15l-1 1M17 5l1-1" {...S} />
  </Mini>
);
export const Noodle = ({ size }: { size?: number }) => (
  <Mini size={size}>
    <path d="M3 8c2-3 4 3 7 0s4 3 7 0M3 12c2-3 4 3 7 0s4 3 7 0" stroke="#d9a441" strokeWidth={2.4} strokeLinecap="round" />
    <path d="M3 8c2-3 4 3 7 0s4 3 7 0M3 12c2-3 4 3 7 0s4 3 7 0" {...S} strokeWidth={0.9} />
  </Mini>
);

// ---------- product glyphs in the animal size (48x36), used as category icons ----------

const EGG = "M10 3c3 0 5.5 5 5.5 8.5S13 17 10 17s-5.5-2-5.5-5.5S7 3 10 3Z";

export const MilkBig = (p: P) => (
  <Svg {...p}>
    <path d="M17 11 20 5h8l3 6v24H17Z" fill="#fbfcf8" />
    <path d="M17 19h14v8H17Z" fill="#8fb3c9" />
    <path d="M17 11 20 5h8l3 6v24H17ZM17 11h14M20 5l2.5 6" {...S} />
    <path d="M22 2.5h4V5h-4Z" fill="#8fb3c9" {...S} />
  </Svg>
);
export const ButterBig = (p: P) => (
  <Svg {...p}>
    <path d="M7 17l6-6h28l-6 6Z" fill="#f6e3a1" {...S} />
    <path d="M35 17l6-6v12l-6 6Z" fill="#e3c25a" {...S} />
    <path d="M7 17h28v12H7Z" fill="#f2d679" />
    <path d="M7 20.5h28v5H7Z" fill="#fbfcf8" />
    <path d="M7 17h28v12H7Z" {...S} />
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
    <path d="M13 12h22l-3 22H16Z" fill="#fbfcf8" />
    <path d="M14.3 20h19.4l-.9 6.5H15.2Z" fill="#c9a3c4" />
    <path d="M13 12h22l-3 22H16Z" {...S} />
    <path d="M11 7.5h26v4.5H11Z" fill="#c9a3c4" {...S} />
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
    <g transform="rotate(-14 24 15)">
      <rect x="7" y="10" width="33" height="10" rx="5" fill="#c9776a" {...S} />
      <path d="M5.5 15H3M41.5 15H44" {...S} />
    </g>
    <circle cx="16" cy="27" r="6" fill="#e3a59a" {...S} />
    <circle cx="16" cy="27" r="3" fill="#f2cfc8" />
    <circle cx="30" cy="28" r="5" fill="#e3a59a" {...S} />
  </Svg>
);
export const NoodleBig = (p: P) => (
  <Svg {...p}>
    {["M7 11c4-4 6 4 10 0s6 4 10 0 6 4 10 0", "M9 19c4-4 6 4 10 0s6 4 10 0 6 4 10 0", "M7 27c4-4 6 4 10 0s6 4 10 0 6 4 10 0"].map((d) => (
      <g key={d}>
        <path d={d} stroke={INK} strokeWidth={5.4} strokeLinecap="round" />
        <path d={d} stroke="#ecc762" strokeWidth={2.4} strokeLinecap="round" />
      </g>
    ))}
  </Svg>
);
export const MayoBig = (p: P) => (
  <Svg {...p}>
    <path d="M15 12h18v19a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3Z" fill="#f7ebb5" />
    <path d="M15 18h18v8H15Z" fill="#fbfcf8" />
    <path d="M15 12h18v19a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3Z" {...S} />
    <path d="M13.5 6.5h21V12h-21Z" fill="#7fa36f" {...S} />
    <path d="M21 22h6" {...S} />
  </Svg>
);

export const CreamCheeseBig = (p: P) => (
  <Svg {...p}>
    <path d="M8 16h32l-2.5 15a3 3 0 0 1-3 2.5h-21a3 3 0 0 1-3-2.5Z" fill="#fbfcf8" />
    <path d="M9.2 23h29.6l-.9 5.5H10.1Z" fill="#8fb3c9" />
    <path d="M8 16h32l-2.5 15a3 3 0 0 1-3 2.5h-21a3 3 0 0 1-3-2.5Z" {...S} />
    <path d="M6 11.5h36V16H6Z" fill="#dfe6ec" {...S} />
    <path d="M18 8.5c1.5-2 10.5-2 12 0" {...S} />
  </Svg>
);

export const SandwichBig = (p: P) => (
  <Svg {...p}>
    <path d="M6 30 24 12l18 18Z" fill="#ecd29a" />
    <path d="M9 27h30" stroke="#7fa36f" strokeWidth={3} strokeLinecap="round" />
    <path d="M10 24.5h28" stroke="#e3a59a" strokeWidth={3} strokeLinecap="round" />
    <path d="M6 30 24 12l18 18Z" {...S} />
    <path d="M6 34h36" {...S} />
  </Svg>
);

export const MealBig = (p: P) => (
  <Svg {...p}>
    <path d="M6 17h36v13a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4Z" fill="#dfe6ec" />
    <path d="M10 20h12v10H10Z" fill="#ecc762" />
    <path d="M25 20h13v10H25Z" fill="#d98b6a" />
    <path d="M6 17h36v13a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4Z" {...S} />
    <path d="M23.5 17v17" {...S} />
    <path d="M4 13h40" {...S} />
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
    <path d="M6 30C3 9 45 9 42 30C38 19 10 19 6 30Z" fill="#ecc762" {...S} />
    <path d="M13.5 15.5 16 21.5M24 12.5V20M34.5 15.5 32 21.5" {...S} strokeWidth={1.2} />
    <path d="M6 33.5h36" {...S} />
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

// ---------- small UI symbols in the same style ----------

export const CameraIcon = ({ size = 28 }: { size?: number }) => (
  <Svg size={size} vb="0 0 28 24">
    <path d="M3 8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" fill="#fbfcf8" {...S} />
    <circle cx="14" cy="13" r="4.5" fill="#8fb3c9" {...S} />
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
const PRODUCTS = { milk: MilkCarton, cheese: CheeseWedge, butter: ButterBlock, yogurt: YogurtCup, egg: EggShape, sausage: Sausage, noodle: Noodle, mayo: EggShape, creamcheese: YogurtCup, sandwich: SandwichBig, meal: MealBig, salad: SaladBig, snack: SnackBig, soup: SoupBig };
const PRODUCTS_BIG = { milk: MilkBig, cheese: CheeseBig, butter: ButterBig, yogurt: YogurtBig, egg: EggsBig, sausage: SausageBig, noodle: NoodleBig, mayo: MayoBig, creamcheese: CreamCheeseBig, sandwich: SandwichBig, meal: MealBig, salad: SaladBig, snack: SnackBig, soup: SoupBig };

export function AnimalGlyph({ animal, size = 48, className, style }: { animal: keyof typeof ANIMALS; size?: number; className?: string; style?: React.CSSProperties }) {
  const C = ANIMALS[animal];
  return <C size={size} className={className} style={style} />;
}

/** Animal with an optional small product sitting at its feet. */
/** Category icon: the product itself where there is one (milk, cheese, sausage ...), else the animal. */
export function CategoryGlyph({ animal, product, size = 56 }: { animal: keyof typeof ANIMALS; product?: keyof typeof PRODUCTS_BIG; size?: number }) {
  const G = product ? PRODUCTS_BIG[product] : ANIMALS[animal];
  return <G size={size} />;
}
