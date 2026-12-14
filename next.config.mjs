/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ['*.onamp.dev'],
  output: 'export',
  basePath: '/naiyya-os',
  trailingSlash: true,
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
