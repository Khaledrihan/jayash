import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // ✅ OPTIMIZED: Smart cache control instead of blocking ALL caching
  async headers() {
    return [
      {
        // ✅ Only apply no-cache to HTML pages, allow caching for assets
        source: '/((?!_next|images|fonts|favicon).*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, s-maxage=60, stale-while-revalidate=120',
          },
        ],
      },
      {
        // ✅ Static assets can be cached aggressively
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        // ✅ Images can be cached
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400, stale-while-revalidate=172800',
          },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'duwcus2xx.cloudinary.com', // Your specific cloud name
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'alkady.s3.us-east-1.amazonaws.com', // AWS S3
        port: '',
        pathname: '/**',
      }
    ],
  },
  // ✅ Configure API route body size limit to support large file uploads (100MB)
  experimental: {
    serverActions: {
      bodySizeLimit: '100mb',
    },
  },
};

export default nextConfig;
