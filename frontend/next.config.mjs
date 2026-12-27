/** @type {import('next').NextConfig} */
// STATIC_EXPORT=1 builds plain files for GitHub Pages under NEXT_BASE_PATH (e.g. /lab/glassbox); otherwise the Docker "standalone" build.
const staticExport = process.env.STATIC_EXPORT === "1";
const nextConfig = {
  reactStrictMode: true,
  output: staticExport ? "export" : "standalone",
  ...(staticExport && { basePath: process.env.NEXT_BASE_PATH || "", trailingSlash: true, images: { unoptimized: true } }),
  // Next does not expose basePath to client code; lib/auth0.ts needs it for the redirect URI.
  env: { NEXT_PUBLIC_BASE_PATH: staticExport ? process.env.NEXT_BASE_PATH || "" : "" },
};

export default nextConfig;
