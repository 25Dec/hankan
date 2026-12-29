import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  devIndicators: false,
  allowedDevOrigins: ['192.168.1.145'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
