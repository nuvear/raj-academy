import "dotenv/config";
import express, { type IRouter } from "express";
import { createServer } from "http";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerSessionRoutes } from "./sessionRoutes";
import { publicPlatformScript } from "./publicConfig";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { learningReady } from "../learning/readiness";
import { registerStorageProxy } from "../learning/storageProxy";
import { ENV } from "./env";

function mountApi(app: IRouter) {
  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
  app.get("/api/ready", async (_req, res) => {
    const ready = await learningReady();
    res
      .status(ready ? 200 : 503)
      .json({ status: ready ? "ready" : "unavailable" });
  });
  app.get("/api/platform/config.js", (_req, res) => {
    res
      .set("Cache-Control", "no-store")
      .type("application/javascript")
      .send(publicPlatformScript());
  });
  registerSessionRoutes(app);
  registerStorageProxy(app);
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
}

async function startServer() {
  const root = express();
  const server = createServer(root);
  root.use(express.json({ limit: "50mb" }));
  root.use(express.urlencoded({ limit: "50mb", extended: true }));

  const base = ENV.basePath;
  if (base) {
    const app = express.Router();
    mountApi(app);
    root.use(base, app);
    // Direct Cloud Run URL probes without the Hosting path prefix.
    root.get("/api/health", (_req, res) => res.json({ status: "ok" }));
    if (process.env.NODE_ENV === "development") {
      await setupVite(root, server);
    } else {
      serveStatic(app);
    }
  } else {
    mountApi(root);
    if (process.env.NODE_ENV === "development") {
      await setupVite(root, server);
    } else {
      serveStatic(root);
    }
  }

  const port = Number(process.env.PORT || "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error("Invalid PORT");
  server.on("error", error => {
    console.error("Server failed:", error.message);
    process.exit(1);
  });
  server.listen(port, "0.0.0.0", () =>
    console.log(
      `Server listening on port ${port}${base ? ` (base ${base})` : ""}`
    )
  );
}

startServer().catch(error => {
  console.error(error);
  process.exit(1);
});
