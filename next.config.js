/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'rickandmortyapi.com',
        pathname: '/api/character/avatar/**',
      },
    ],
  },
  experimental: {
    staleTimes: { dynamic: 0, static: 0 },
  },
};

module.exports = nextConfig;
