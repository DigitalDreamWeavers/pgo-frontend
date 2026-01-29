import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    // Proxy API calls to Laravel backend
    // This allows cookies to work since API calls are same-origin from browser perspective
    return {
      beforeFiles: [
        {
          source: '/api/:path*',
          destination: `${process.env.API_INTERNAL_URL || 'http://localhost:8000/api'}/:path*`,
        },
      ],
    };
  },
};

export default nextConfig;
