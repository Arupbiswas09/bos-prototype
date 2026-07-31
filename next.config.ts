import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  // Container Apps runs the standalone output: it keeps the image small, and
  // image size is the cold start somebody waits for at 08:00.
  //
  // Only switched on for the container build. Standalone output writes symlinks,
  // and Windows refuses those unless Developer Mode is on, so leaving it always
  // enabled means no Windows developer can run `pnpm build` locally.
  // The Dockerfile sets NEXT_OUTPUT=standalone.
  output: process.env.NEXT_OUTPUT === 'standalone' ? 'standalone' : undefined,
  poweredByHeader: false,
  eslint: { ignoreDuringBuilds: false },
  typescript: { ignoreBuildErrors: false },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

export default config;
