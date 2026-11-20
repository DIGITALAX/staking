import type { NextConfig } from "next";

process.env.NEXT_TELEMETRY_DISABLED = "1";

const nextConfig: NextConfig = {
  reactStrictMode: false,
  experimental: {
    scrollRestoration: true,
    optimizeCss: true,
  },
  turbopack: {
    resolveAlias: {
      "@x402/core": "./src/app/lib/empty.ts",
      "@x402/core/*": "./src/app/lib/empty.ts",
      "@x402/evm": "./src/app/lib/empty.ts",
      "@x402/evm/*": "./src/app/lib/empty.ts",
      "@x402/svm": "./src/app/lib/empty.ts",
      "@x402/svm/*": "./src/app/lib/empty.ts",
      "@x402/extensions": "./src/app/lib/empty.ts",
      "@x402/extensions/*": "./src/app/lib/empty.ts",
      "@x402/express": "./src/app/lib/empty.ts",
      "@x402/express/*": "./src/app/lib/empty.ts",
      "@x402/fetch": "./src/app/lib/empty.ts",
      "@x402/fetch/*": "./src/app/lib/empty.ts",
    },
  },
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      "@react-native-async-storage/async-storage": false,
    };
    config.resolve.alias = {
      ...config.resolve.alias,
      "@x402/core": false,
      "@x402/evm": false,
      "@x402/svm": false,
      "@x402/extensions": false,
      "@x402/express": false,
      "@x402/fetch": false,
    };
    return config;
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.digitalax.xyz",
        pathname: "/ipfs/**",
      },
    ],

    unoptimized: true,
  },
  trailingSlash: true,
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
