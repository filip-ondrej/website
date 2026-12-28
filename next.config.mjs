/** @type {import('next').NextConfig} */
const nextConfig = {
  // Only the local development server discovers page.dev.tsx review routes.
  ...(process.env.NODE_ENV === 'development' && {
    pageExtensions: ['dev.tsx', 'tsx', 'ts', 'jsx', 'js'],
  }),
  output: 'export',              // enable static export to /out
  images: { unoptimized: true }, // make next/image work without a server
  // Owner handovers are workspace exports, never production dependencies.
  outputFileTracingExcludes: { '/*': ['./.portfolio-local/**/*', './.audit/**/*', './REVIEW/**/*', './dev/**/*'] },
};

export default nextConfig;
