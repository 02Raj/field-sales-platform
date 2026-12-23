/** @type {import('next').NextConfig} */
const nextConfig = {
  // Workspace packages ship TypeScript source; let Next compile them.
  transpilePackages: ["@beatline/types", "@beatline/geo", "@beatline/validation", "@beatline/supabase-client", "@beatline/ui"],
  poweredByHeader: false,
};

export default nextConfig;
