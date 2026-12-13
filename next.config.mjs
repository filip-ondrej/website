/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',              // enable static export to /out
  images: { unoptimized: true }, // make next/image work without a server
  // Owner handovers are workspace exports, never production dependencies.
  outputFileTracingExcludes: { '/*': ['./REVIEW/**/*'] },
};

export default nextConfig;
