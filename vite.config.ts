import fs from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

function collectDistUrls(dir: string, rootDir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const urls: string[] = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      urls.push(...collectDistUrls(fullPath, rootDir));
    } else if (entry.isFile()) {
      const rel = path.relative(rootDir, fullPath).split(path.sep).join("/");
      if (rel === "sw.js") continue;
      urls.push(`./${rel}`);
    }
  }
  return urls;
}

function precacheServiceWorker(): Plugin {
  return {
    name: "precache-service-worker",
    apply: "build",
    closeBundle() {
      const distDir = path.resolve(process.cwd(), "dist");
      const swPath = path.join(distDir, "sw.js");
      if (!fs.existsSync(swPath)) return;

      const precacheUrls = ["./", ...collectDistUrls(distDir, distDir).sort()];
      const cacheName = `belly-coach-${Date.now()}`;
      let swContent = fs.readFileSync(swPath, "utf8");
      swContent = swContent
        .replace("'__CACHE_NAME__'", JSON.stringify(cacheName))
        .replace("__CACHE_NAME__", cacheName)
        .replace("__PRECACHE_URLS__", JSON.stringify(precacheUrls, null, 2));

      fs.writeFileSync(swPath, swContent, "utf8");
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [react(), precacheServiceWorker()],
  build: {
    chunkSizeWarningLimit: 650,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ["three"],
        },
      },
    },
  },
});
