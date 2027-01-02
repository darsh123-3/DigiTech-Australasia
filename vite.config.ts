import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";

/** While working on the site: two quick saves could leave an open page with new code and old styles. So it reloads once after any style change. */
const freshStyles = (): Plugin => {
  let wait: ReturnType<typeof setTimeout>;
  return {
    name: "fresh-styles",
    apply: "serve",
    configureServer(server) {
      server.watcher.on("change", (file) => {
        if (!file.endsWith("app.css")) return;
        clearTimeout(wait);
        wait = setTimeout(() => { server.moduleGraph.invalidateAll(); server.ws.send({ type: "full-reload" }); }, 500);
      });
    },
  };
};

export default defineConfig({
  plugins: [tailwindcss(), reactRouter(), freshStyles()],
  resolve: { alias: { "~": path.resolve(import.meta.dirname, "src") } },
  define: { __BUILD_YEAR__: JSON.stringify(String(new Date().getFullYear())) },
  // Not "assets": browsers that opened the site while Vercel was changing versions kept bad copies under the old addresses.
  build: { assetsDir: "code", target: "es2022", chunkSizeWarningLimit: 1200 },
  server: {
    port: 5173,
    // Without this, running a build while the preview is open replaces 1,900 watched files and the preview keeps one and a half processor cores busy for good.
    watch: { ignored: ["**/build/**", "**/photos/**", "**/_previous/**", "**/docs/**", "**/assets/**", "**/public/downloads/**"] },
    // Ready before the first visit, so the first page does not wait for them.
    warmup: { clientFiles: ["./src/root.tsx", "./src/routes/*.tsx"] },
  },
});
