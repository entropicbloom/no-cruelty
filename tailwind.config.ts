import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-familjen)", "-apple-system", "system-ui", "sans-serif"],
      },
      colors: {
        ink: "#1e2b23",
        paper: "#edf0e8",
        sheet: "#f6f8f2",
        muted: "#5d6a61",
        line: "#cdd4c6",
        /** an alternative next to the scanned product */
        alt: "#2b6432",
        altbg: "#eef4ea",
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
