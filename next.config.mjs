/** @type {import('next').NextConfig} */
// GitHub Pages serves a static export under /naiyya-os. Only its workflow sets GITHUB_PAGES,
// so Vercel and local builds stay a normal Next.js app served from /.
const githubPages = process.env.GITHUB_PAGES === 'true'

const nextConfig = {
  allowedDevOrigins: ['*.onamp.dev'],
  ...(githubPages && { output: 'export', basePath: '/naiyya-os', trailingSlash: true }),
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
