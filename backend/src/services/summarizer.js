import { env } from "../config/env.js";
import { complete } from "./llm/index.js";
import { LENGTHS } from "../constants.js";
import { SYSTEM_BASE, CHUNK_SYSTEM, buildSummaryPrompt, chunkPrompt, chatSystem } from "./prompts.js";
import { mapLimit, parseJsonLoose } from "../utils/helpers.js";
import { ApiError } from "../utils/ApiError.js";

/** Split on paragraph boundaries into chunks of roughly `size` chars. */
export function chunkText(text, size = env.limits.chunkChars) {
  const paras = text.split(/\n{2,}/);
  const chunks = [];
  let cur = "";
  for (let p of paras) {
    while (p.length > size) { // very long paragraph
      if (cur) { chunks.push(cur); cur = ""; }
      chunks.push(p.slice(0, size));
      p = p.slice(size);
    }
    if (cur && cur.length + p.length + 2 > size) { chunks.push(cur); cur = ""; }
    cur += (cur ? "\n\n" : "") + p;
  }
  if (cur) chunks.push(cur);
  return chunks;
}

/** Map-reduce long sources down to notes that fit one prompt. */
export async function condense(text) {
  let current = text;
  for (let pass = 0; pass < 3 && current.length > env.limits.chunkChars; pass++) {
    const chunks = chunkText(current);
    const notes = await mapLimit(chunks, env.llm.concurrency, (c, i) =>
      complete({ system: CHUNK_SYSTEM, messages: [{ role: "user", content: chunkPrompt(c, i, chunks.length) }], maxTokens: 1800 }));
    current = notes.join("\n\n");
  }
  return current;
}

const asList = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string" && x.trim()) : []);

function normalize(raw, options) {
  return {
    title: String(raw.title || "").slice(0, 120),
    contentType: String(raw.contentType || ""),
    tldr: String(raw.tldr || ""),
    layman: raw.layman ? String(raw.layman) : "",
    technical: raw.technical ? String(raw.technical) : "",
    keyPoints: asList(raw.keyPoints),
    glossary: (Array.isArray(raw.glossary) ? raw.glossary : []).filter((g) => g?.term && g?.definition).map((g) => ({ term: String(g.term), definition: String(g.definition) })),
    actionItems: asList(raw.actionItems),
    flashcards: (Array.isArray(raw.flashcards) ? raw.flashcards : []).filter((f) => f?.q && f?.a).map((f) => ({ q: String(f.q), a: String(f.a) })),
    tags: asList(raw.tags).map((t) => t.toLowerCase()).slice(0, 6),
    model: `${env.llm.provider}:${env.llm.model}`,
    options,
  };
}

/**
 * Produce a structured summary.
 * returns { result, context } where context is the text kept for follow-up chat.
 */
export async function summarize({ source, text, options }) {
  const working = text.length > env.limits.chunkChars ? await condense(text) : text;
  const prompt = buildSummaryPrompt({ source: { ...source, text: working }, options });
  const budget = LENGTHS[options.length].maxTokens * (options.audience === "both" ? 2 : 1) + 1500;

  let raw;
  for (let attempt = 0; attempt < 2; attempt++) {
    const reply = await complete({ system: SYSTEM_BASE, messages: [{ role: "user", content: prompt }], json: true, maxTokens: budget });
    try { raw = parseJsonLoose(reply); break; } catch { /* retry once */ }
  }
  if (!raw) throw ApiError.upstream("The AI returned a malformed answer. Please try again.");

  const context = working.length > env.limits.contextChars ? working.slice(0, env.limits.contextChars) : working;
  return { result: normalize(raw, options), context };
}

/** Answer a follow-up question using stored context and prior turns. */
export async function answer({ source, context, history, question }) {
  const messages = [...history.slice(-10).map((m) => ({ role: m.role, content: m.content })), { role: "user", content: question }];
  return complete({ system: chatSystem({ source, context }), messages, maxTokens: 1500 });
}
