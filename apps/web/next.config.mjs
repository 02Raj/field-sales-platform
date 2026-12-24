/** @type {import('next').NextConfig} */
const nextConfig = {
  // Design tokens (tokens.css) come from the shared ui package.
  transpilePackages: ["@beatline/ui"],
  poweredByHeader: false,
};

export default nextConfig;
