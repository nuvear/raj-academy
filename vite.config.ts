import { jsxLocPlugin } from "@builder.io/vite-plugin-jsx-loc";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig, type Plugin, type ViteDevServer } from "vite";
import { publicPlatformScript } from "./server/_core/publicConfig";

function vitePluginPublicPlatformConfig(): Plugin {
  return {
    name: "academy-public-platform-config",
    configureServer(server: ViteDevServer) {
      const handler = (
        _req: unknown,
        res: { setHeader: (k: string, v: string) => void; end: (s: string) => void }
      ) => {
        res.setHeader("Content-Type", "application/javascript");
        res.setHeader("Cache-Control", "no-store");
        res.end(publicPlatformScript());
      };
      server.middlewares.use("/api/platform/config.js", handler);
      const base = viteBasePath().replace(/\/$/, "");
      if (base && base !== "/") {
        server.middlewares.use(`${base}/api/platform/config.js`, handler);
      }
    },
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "api/platform/config.js",
        source: publicPlatformScript(),
      });
    },
  };
}

const plugins = [
  vitePluginPublicPlatformConfig(),
  react(),
  tailwindcss(),
  jsxLocPlugin(),
];

function viteBasePath(): string {
  const raw = (process.env.BASE_PATH ?? "").trim();
  if (!raw || raw === "/") return "/";
  return `/${raw.replace(/^\/+|\/+$/g, "")}/`;
}

export default defineConfig({
  plugins,
  base: viteBasePath(),
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets"),
    },
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  publicDir: path.resolve(import.meta.dirname, "client", "public"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
  },
  server: {
    host: true,
    allowedHosts: ["localhost", "127.0.0.1", "www.rajagobalan.com"],
    fs: {
      strict: true,
      deny: [".env", ".env.*", "*.{crt,pem}", "**/.git/**", "**/.*"],
    },
  },
});
