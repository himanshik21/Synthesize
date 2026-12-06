import { Router } from "express";
import * as c from "../controllers/summary.controller.js";
import { generateLimiter, requireClientId, upload, validate } from "../middleware/index.js";
import { LENGTHS, AUDIENCES, EXTRAS, LANGUAGES } from "../constants.js";
import { env } from "../config/env.js";
import { llmConfigured } from "../services/llm/index.js";
import { ok } from "../utils/helpers.js";

const router = Router();

router.get("/meta", (_req, res) =>
  ok(res, {
    lengths: LENGTHS, audiences: AUDIENCES, extras: EXTRAS, languages: LANGUAGES,
    limits: { maxUploadMb: env.limits.maxUploadMb },
    ai: { configured: llmConfigured(), provider: env.llm.provider, model: env.llm.model },
  }));

const s = Router();
s.use(requireClientId);
s.get("/", c.list);
s.post("/", generateLimiter, upload.single("file"), validate(c.createSchema), c.create);
s.get("/:id", c.get);
s.patch("/:id", validate(c.patchSchema), c.update);
s.delete("/:id", c.remove);
s.post("/:id/regenerate", generateLimiter, validate(c.regenerateSchema), c.regenerate);
s.post("/:id/chat", generateLimiter, validate(c.chatSchema), c.chat);
s.delete("/:id/chat", c.clearChat);
router.use("/summaries", s);

export default router;
