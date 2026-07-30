import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: process.env.NODE_ENV === 'production' ? 'standalone' : undefined,
  poweredByHeader: false,
  compress: true,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'admin.staffbook.in',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'i.pravatar.cc',
        port: '',
        pathname: '/**',
      },
    ],
  },

  async rewrites() {
    const rules = [
      {
        source: '/api/proxy/:path*',
        destination: 'https://admin.staffbook.in/api/web/v1/:path*',
      },
      {
        source: '/resume-api/:path*',
        destination: 'https://resume-pro-vqfs.vercel.app/:path*',
      },
    ];
    return rules;
  },
};

export default nextConfig;
