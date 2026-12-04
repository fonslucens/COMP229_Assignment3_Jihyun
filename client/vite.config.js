import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Assignment 3: during development (npm run dev) Vite runs on :5173 and forwards
// API calls to the Express backend on :3000, so the React code can call "/api/..."
// and "/auth/..." with relative URLs. After `npm run build`, Express serves client/dist itself.
const backend = `http://127.0.0.1:${process.env.PORT || 3000}`;

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": { target: backend, changeOrigin: true },
      "/auth": { target: backend, changeOrigin: true },
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Performance: React libraries go in their own "vendor" file. It rarely changes,
        // so browsers can keep it cached when only the portfolio code is updated.
        manualChunks(id) {
          if (/node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/.test(id)) return "vendor";
        },
      },
    },
  },
  // Assignment 4 unit tests (npm test). Vitest is the Jest-compatible test runner for Vite:
  // test(), expect() and the React Testing Library work the same way as in the Jest lecture.
  test: {
    environment: "jsdom", // virtual browser DOM for render()
    globals: true,        // use test / expect / describe without importing them (like Jest)
    setupFiles: "./src/tests/setup.js",
    reporters: ["verbose"], // list every test name in the result
  },
});
