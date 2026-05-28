import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['example.com'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/api/payment/momo',
        destination: 'http://localhost:3000/payment/momo',
      },
      {
        source: '/api/payment/vnpay',
        destination: `${process.env.NEXT_PUBLIC_URL_SERVER}/payment/vnpay`,
      },
    ]
  },
};

export default nextConfig;
