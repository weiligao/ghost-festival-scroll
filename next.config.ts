import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

// Content-Security-Policy for the Next.js App Router (no nonces).
// 'unsafe-inline' is required by the App Router's inline hydration scripts and styles.
// 'unsafe-eval' is for React in development only; PixiJS runs without it (pixi.js/unsafe-eval).
// The preview hosts are the toolbar Vercel shows on preview deployments.
const isProduction = process.env.VERCEL_ENV === "production";
const PREVIEW_HOSTS = isProduction ? "" : " https://vercel.live https://vercel.com";
const CSP = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}${PREVIEW_HOSTS}`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' data: blob:",
  `connect-src 'self'${PREVIEW_HOSTS}`,
  `frame-src ${isProduction ? "'none'" : "https://vercel.live"}`,
  "object-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: CSP },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  // This folder, even when a parent folder has a lockfile of its own.
  turbopack: { root: import.meta.dirname },
  // Don't generate AGENTS.md in the repo root on `next dev`.
  agentRules: false,
  // Don't add upgrade instructions to AGENTS.md on `next dev`: Dependabot proposes upgrades.
  experimental: { agentUpgrade: false },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
