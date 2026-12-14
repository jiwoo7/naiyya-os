/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ['*.onamp.dev'],
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
