/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: {
    unoptimized: true,
  },
  basePath: '/proyecto', // ← El nombre de TU repositorio
  assetPrefix: '/proyecto', // ← El nombre de TU repositorio
};

module.exports = nextConfig;