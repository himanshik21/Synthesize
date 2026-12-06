import { z } from "zod";
import { Summary } from "../models/Summary.js";
import { extractContent } from "../services/extractors/index.js";
import { summarize, answer } from "../services/summarizer.js";
import { LENGTHS, AUDIENCES, EXTRAS, LANGUAGES } from "../constants.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler, ok } from "../utils/helpers.js";

export const optionsSchema = z.object({
  length: z.enum(Object.keys(LENGTHS)).default("onepager"),
  audience: z.enum(Object.keys(AUDIENCES)).default("both"),
  language: z.enum(LANGUAGES).default("English"),
  focus: z.string().trim().max(200).optional().default(""),
  extras: z.array(z.enum(Object.keys(EXTRAS))).max(4).default(["keyPoints"]),
});

export const createSchema = z.object({
  url: z.string().trim().url().max(2000).optional(),
  text: z.string().max(500_000).optional(),
  title: z.string().trim().max(150).optional(),
  options: z.preprocess((v) => (typeof v === "string" ? JSON.parse(v || "{}") : v ?? {}), optionsSchema),
});

const own = (req) => ({ _id: req.params.id, clientId: req.clientId });
const LIST_FIELDS = "title pinned source.type source.url source.siteName source.thumbnail source.wordCount result.tldr result.tags options.length options.audience createdAt";

export const create = asyncHandler(async (req, res) => {
  const { url, text, title, options } = req.body;
  const file = req.file && { buffer: req.file.buffer, name: req.file.originalname, mime: req.file.mimetype };
  const extracted = await extractContent({ url, text, title, file });
  const { result, context } = await summarize({ source: extracted.source, text: extracted.text, options });

  const doc = await Summary.create({
    clientId: req.clientId,
    title: result.title || extracted.source.title || "Untitled",
    source: { ...extracted.source, title: extracted.source.title || result.title },
    options, result, context,
  });
  const json = doc.toObject();
  delete json.context;
  ok(res, json, "Summary created", 201);
});

export const list = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, parseInt(req.query.limit, 10) || 30);
  const q = String(req.query.q || "").trim();
  const filter = { clientId: req.clientId, ...(q && { $text: { $search: q } }) };
  const [items, total] = await Promise.all([
    Summary.find(filter).select(LIST_FIELDS).sort({ pinned: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Summary.countDocuments(filter),
  ]);
  ok(res, { items, total, page, hasMore: page * limit < total });
});

export const get = asyncHandler(async (req, res) => {
  const doc = await Summary.findOne(own(req));
  if (!doc) throw ApiError.notFound("Summary not found");
  ok(res, doc);
});

export const patchSchema = z.object({ title: z.string().trim().min(1).max(150).optional(), pinned: z.boolean().optional() });
export const update = asyncHandler(async (req, res) => {
  const doc = await Summary.findOneAndUpdate(own(req), { $set: req.body }, { new: true });
  if (!doc) throw ApiError.notFound("Summary not found");
  ok(res, doc);
});

export const remove = asyncHandler(async (req, res) => {
  const doc = await Summary.findOneAndDelete(own(req));
  if (!doc) throw ApiError.notFound("Summary not found");
  ok(res, { id: doc.id }, "Deleted");
});

export const regenerateSchema = z.object({ options: optionsSchema });
export const regenerate = asyncHandler(async (req, res) => {
  const doc = await Summary.findOne(own(req)).select("+context");
  if (!doc) throw ApiError.notFound("Summary not found");
  const { result } = await summarize({ source: doc.source, text: doc.context, options: req.body.options });
  doc.options = req.body.options;
  doc.result = result;
  doc.markModified("result");
  await doc.save();
  doc.context = undefined;
  ok(res, doc, "Regenerated");
});

export const chatSchema = z.object({ message: z.string().trim().min(1).max(2000) });
export const chat = asyncHandler(async (req, res) => {
  const doc = await Summary.findOne(own(req)).select("+context");
  if (!doc) throw ApiError.notFound("Summary not found");
  const reply = await answer({ source: doc.source, context: doc.context, history: doc.chat, question: req.body.message });
  doc.chat.push({ role: "user", content: req.body.message }, { role: "assistant", content: reply });
  await doc.save();
  ok(res, { chat: doc.chat });
});

export const clearChat = asyncHandler(async (req, res) => {
  const doc = await Summary.findOneAndUpdate(own(req), { $set: { chat: [] } }, { new: true });
  if (!doc) throw ApiError.notFound("Summary not found");
  ok(res, { chat: [] });
});
