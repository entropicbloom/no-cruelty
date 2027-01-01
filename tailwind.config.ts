import type { Config } from "tailwindcss";

const config: Config = {
  content: ["!./components/AppShell.tsx", "./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-gabarito)", "-apple-system", "system-ui", "sans-serif"],
      },
      colors: {
        ink: "#1b2130",
        paper: "#ffffff",
        soft: "#eef1f5",
        muted: "#565d6e",
        line: "#dbdfe7",
        /** an alternative next to the scanned product */
        alt: "#2b6432",
        altbg: "#eef1f5",
        g1: "#3b7a3a",
        g2: "#86861c",
        g3: "#b5682b",
        g4: "#9b2c26",
        top: "#1f7a3a",
        ok: "#c79a1f",
        uncool: "#cf6a1a",
        nogo: "#b3261e",
      },
    },
  },
  plugins: [],
};

export default config;
