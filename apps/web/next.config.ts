import type { NextConfig } from "next";

// Security headers (§14.1) — CSP, Permissions-Policy, noindex control.
// Showcase build (D-016): robots noindex until owner approves production.
const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  trailingSlash: true,
  outputFileTracingIncludes: {
    "/**": ["./prisma/dev.db"],
  },
  async redirects() {
    return [
      { source: "/:locale(fa|en)/rfq", destination: "/:locale/contact", permanent: true },
      { source: "/:locale(fa|en)/faq", destination: "/:locale/contact", permanent: true },
      { source: "/:locale(fa|en)/suppliers", destination: "/:locale/contact", permanent: true },
      { source: "/:locale(fa|en)/track", destination: "/:locale/contact", permanent: true },
      { source: "/:locale(fa|en)/quality", destination: "/:locale/about", permanent: true },
      { source: "/:locale(fa|en)/markets", destination: "/:locale/about", permanent: true },
      { source: "/:locale(fa|en)/logistics", destination: "/:locale/contact", permanent: true },
    ];
  },
  async headers() {
    // X-Robots-Tag: noindex in development/staging, index in production
    const isDev = process.env.NODE_ENV !== "production";
    const robotsPolicy = isDev
      ? "noindex, nofollow, noarchive"
      : "index, follow, noarchive";
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "DENY" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
          },
          // noindex control (B-03): dev/staging never indexed; production honours per-page metadata
          { key: "X-Robots-Tag", value: robotsPolicy },
          // CSP (B-01): local assets and Neshan map resources
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              // Next's dev runtime (webpack/React Refresh) evaluates modules with
              // eval, so the strict policy would break hydration — every client
              // component (reveal, carousel, forms) dies. 'unsafe-eval' is only
              // added in development; production builds don't need it.
              isDev
                ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
                : "script-src 'self' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: https://*.neshan.org",
              "font-src 'self'",
              "connect-src 'self' https://*.neshan.org",
              "worker-src 'self' blob:",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
              "object-src 'none'",
            ].join("; "),
          },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
    ];
  },
};

export default nextConfig;
