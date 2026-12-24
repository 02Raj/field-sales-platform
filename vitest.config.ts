import { defineConfig } from "vitest/config";

// Plain TypeScript packages and the web app. React Native code (mobile-core, admin, sales)
// is tested with jest-expo instead: `npm run test:mobile`.
export default defineConfig({
  test: {
    include: ["packages/**/*.test.ts", "apps/web/**/*.test.ts"],
    exclude: ["**/node_modules/**", "packages/mobile-core/**"],
  },
});
