/** @type {import('next').NextConfig} */
const staticExport = process.env.STATIC_EXPORT === "true";

const nextConfig = {
  // set STATIC_EXPORT=true to build plain files into out/ for a static host
  output: staticExport ? "export" : undefined,
  images: {
    unoptimized: staticExport,
    domains: ["localhost", "avatars.githubusercontent.com"],
  },
};

export default nextConfig;
