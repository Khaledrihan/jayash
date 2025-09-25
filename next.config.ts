import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
      }
    ],
  },
};

export default nextConfig;
