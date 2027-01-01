// written by scripts/build_id.mjs before the build
let version = {};
try {
  version = JSON.parse(require("fs").readFileSync("public/version.json", "utf8"));
} catch {}

/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.TW_DIST || ".next", // scripts/test_offline.mjs keeps two builds
  env: { NEXT_PUBLIC_BUILD: version.build ?? "", NEXT_PUBLIC_BUILD_DATE: version.date ?? "" },
  experimental: {
    serverActions: { bodySizeLimit: "10mb" },
  },
};

module.exports = nextConfig;
