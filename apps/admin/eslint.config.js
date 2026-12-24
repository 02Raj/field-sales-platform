// ESLint 9 flat config (eslint-config-expo).
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  { ignores: ["node_modules/**", ".expo/**", "android/**", "ios/**", "dist/**", "expo-env.d.ts"] },
]);
