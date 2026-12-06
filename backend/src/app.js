import express from "express";
import cors from "cors";
import helmet from "helmet";
import routes from "./routes/index.js";
import { apiLimiter, errorHandler, notFound } from "./middleware/index.js";
import { env } from "./config/env.js";

export function createApp() {
  const app = express();
  app.set("trust proxy", 1);
  app.use(helmet());
  app.use(cors({ origin: env.corsOrigin, allowedHeaders: ["Content-Type", "X-Client-Id"] }));
  app.use(express.json({ limit: "1mb" }));
  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.use("/api", apiLimiter, routes);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
