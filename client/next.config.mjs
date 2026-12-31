/** @type {import('next').NextConfig} */
const staticExport = process.env.STATIC_EXPORT === "true";

const nextConfig = {
  // set STATIC_EXPORT=true to build plain files into out/ for a static host
  output: staticExport ? "export" : undefined,
  // static hosts find login/index.html without any rewrite rules
  trailingSlash: staticExport,
  images: {
    unoptimized: staticExport,
    domains: ["localhost", "avatars.githubusercontent.com"],
  },
};

export default nextConfig;
