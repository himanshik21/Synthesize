import rateLimit from "express-rate-limit";
import multer from "multer";
import { ZodError } from "zod";
import { ApiError } from "../utils/ApiError.js";
import { env, isProd } from "../config/env.js";

export const apiLimiter = rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: true, legacyHeaders: false,
  message: { success: false, statusCode: 429, message: "Too many requests, slow down.", errors: [] } });

// Summaries cost LLM tokens, so they get a tighter limit.
export const generateLimiter = rateLimit({ windowMs: 60_000, limit: 10, standardHeaders: true, legacyHeaders: false,
  message: { success: false, statusCode: 429, message: "You're summarizing too fast. Try again in a minute.", errors: [] } });

export const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: env.limits.maxUploadMb * 1024 * 1024, files: 1 } });

/** Anonymous per-browser identity: history is scoped to this id. */
export function requireClientId(req, _res, next) {
  const id = req.get("x-client-id");
  if (!id || !/^[\w-]{16,64}$/.test(id)) return next(ApiError.badRequest("Missing or invalid X-Client-Id header."));
  req.clientId = id;
  next();
}

export const validate = (schema, where = "body") => (req, _res, next) => {
  const parsed = schema.safeParse(req[where]);
  if (!parsed.success) return next(parsed.error);
  req[where] = parsed.data;
  next();
};

export const notFound = (req, _res, next) => next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  let status = err.statusCode || 500;
  let message = err.message || "Something went wrong";
  let errors = err.errors || [];

  if (err instanceof ZodError) {
    status = 400; message = "Invalid request";
    errors = err.issues.map((i) => ({ field: i.path.join("."), message: i.message }));
  } else if (err instanceof multer.MulterError) {
    status = 400; message = err.code === "LIMIT_FILE_SIZE" ? `File is larger than ${env.limits.maxUploadMb} MB.` : err.message;
  } else if (err.name === "CastError") {
    status = 404; message = "Not found";
  }
  if (status >= 500) { console.error(err); if (isProd) message = "Something went wrong"; }
  res.status(status).json({ success: false, statusCode: status, message, errors });
}
