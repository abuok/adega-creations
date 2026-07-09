// next.config.js
// next/image refuses to load remote images unless the host is allow-listed.
// This lets it render images served from your Supabase Storage bucket.
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
    ],
  },
};

module.exports = nextConfig;