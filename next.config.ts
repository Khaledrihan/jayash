import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 🔥 CACHE CONTROL - Prevents browsers from showing old cached content
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
          },
          {
            key: 'Pragma',
            value: 'no-cache',
          },
          {
            key: 'Expires',
            value: '0',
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
  // Configure API route body size limit to support large file uploads (100MB)
  experimental: {
    serverActions: {
      bodySizeLimit: '100mb',
    },
  },
  // For API routes (Pages Router style)
  api: {
    bodyParser: {
      sizeLimit: '100mb',
    },
  } as any,
};

export default nextConfig;
