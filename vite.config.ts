import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export const REPO_NAME = "E-commerce-Final-project";

const isVercel = Boolean(
  (globalThis as { process?: { env?: Record<string, string | undefined> } })
    .process?.env?.VERCEL
);

export default defineConfig({
  base: isVercel ? "/" : `/${REPO_NAME}/`,
  plugins: [react()],
  resolve: {
    alias: {
      "@": "/src",
    },
  },
  build: {
    chunkSizeWarningLimit: 2000,
  },
});
