/** @type {import('next').NextConfig} */
const nextConfig = {
   typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:5000/api/:path*',
      },
      {
        source: '/health',
        destination: 'http://localhost:5000/health',
      },
      {
        source: '/webhook/:path*',
        destination: 'http://localhost:5000/webhook/:path*',
      },
    ];
  },
};

export default nextConfig;
