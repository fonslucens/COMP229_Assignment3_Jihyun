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
});
