import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" permite publicar o build em qualquer subpasta (ex.: GitHub Pages em /SmartStock-Raphaela/app/)
export default defineConfig({
  plugins: [react()],
  base: "./",
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/setupTests.js",
  },
});
