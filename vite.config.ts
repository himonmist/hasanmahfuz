/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { securityHeaders, htaccess, imagesHtaccess } from "./security-headers.mjs";

/** Writes Hostinger .htaccess files into dist/ from the same header source. */
function hostingerConfig(): Plugin {
  return {
    name: "hostinger-htaccess",
    apply: "build",
    closeBundle() {
      const out = resolve(import.meta.dirname, "dist");
      writeFileSync(resolve(out, ".htaccess"), htaccess());
      mkdirSync(resolve(out, "images"), { recursive: true });
      writeFileSync(resolve(out, "images", ".htaccess"), imagesHtaccess);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), hostingerConfig()],
  build: {
    sourcemap: false,
    chunkSizeWarningLimit: 600, // three.js lives in its own lazy chunk
    target: "es2020",
    assetsInlineLimit: 0, // no data: URIs, keeps the CSP strict
  },
  preview: { headers: securityHeaders },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    css: false,
  },
});
