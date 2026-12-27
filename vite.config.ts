/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    setupFiles: ["src/test/setup.ts"],
    // Longer than the wait for the Description editor in src/test/setup.ts.
    testTimeout: 30000,
    server: {
      deps: {
        // react-fontawesome imports its core package.json without an import
        // attribute, which native Node ESM rejects. Inline it so Vite
        // transforms the JSON import instead.
        inline: ["@fortawesome/react-fontawesome"],
      },
    },
    coverage: {
      provider: "v8",
    },
  },
});
