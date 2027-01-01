// written by scripts/build_id.mjs before the build
let version = {};
try {
  version = JSON.parse(require("fs").readFileSync("public/version.json", "utf8"));
} catch {}

// the iOS and Android app (scripts/build_app.mjs): fixed files, which ask the server by its address
const app = process.env.NEXT_PUBLIC_APP ? { output: "export", trailingSlash: true } : {};

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...app,
  distDir: process.env.TW_DIST || ".next", // scripts/test_offline.mjs keeps two builds
  env: {
    NEXT_PUBLIC_BUILD: version.build ?? "",
    NEXT_PUBLIC_BUILD_DATE: version.date ?? "",
    NEXT_PUBLIC_APP: process.env.NEXT_PUBLIC_APP ?? "",
    NEXT_PUBLIC_SERVER: process.env.NEXT_PUBLIC_SERVER ?? "",
  },
  experimental: {
    serverActions: { bodySizeLimit: "10mb" },
  },
};

module.exports = nextConfig;
