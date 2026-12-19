import { defineConfig, type ProxyOptions } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { env } from "node:process";
import path from "node:path";

// The managed watcher injects the OpenServerless API host.
const apiTarget = env["OPS_HOST"] || env["OPSDEV_HOST"] || "";
const proxies: Record<string, ProxyOptions> = apiTarget
  ? { "/api/my": { target: apiTarget, changeOrigin: true } }
  : {};

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: { outDir: "web" },
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "./src") } },
  server: {
    host: "0.0.0.0",
    port: 5173,
    strictPort: true,
    allowedHosts: true,
    proxy: proxies,
  },
});
