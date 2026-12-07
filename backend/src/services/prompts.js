import { LENGTHS } from "../constants.js";

export const SYSTEM_BASE = `You are Synthesize, a careful summarization engine. Rules:
- Use ONLY the supplied source. Never invent facts, numbers, quotes or links.
- If the source is thin or unclear, say so briefly instead of padding.
- Write in clean Markdown inside JSON strings (escape newlines as \\n).
- Output a single valid JSON object and nothing else.`;

export function buildSummaryPrompt({ source, options }) {
  const { length, audience, language, focus, extras = [] } = options;
  const L = LENGTHS[length];
  const wantLayman = audience === "both" || audience === "layman";
  const wantTech = audience === "both" || audience === "technical";

  const shape = {
    title: "string, a clear title (max 80 chars) for this content",
    contentType: "string, e.g. news article, lecture, tutorial, research paper, meeting notes, repo, video",
    tldr: "string, 1-2 sentence takeaway",
    layman: wantLayman ? "markdown string" : "null",
    technical: wantTech ? "markdown string" : "null",
    keyPoints: extras.includes("keyPoints") ? ["string (5-8 items)"] : [],
    glossary: extras.includes("glossary") ? [{ term: "string", definition: "string (one plain sentence)" }] : [],
    actionItems: extras.includes("actionItems") ? ["string (concrete next steps found in or implied by the source; [] if none)"] : [],
    flashcards: extras.includes("flashcards") ? [{ q: "string", a: "string" }] : [],
    tags: ["string (3-6 lowercase topic tags)"],
  };

  const parts = [
    `Summarize the source below.`,
    `LENGTH for each of the "layman" and "technical" fields: ${L.instruction}`,
    wantLayman && `"layman": explain as if to a smart friend with no background. Short sentences, everyday words, a quick analogy if it helps. No jargon (or define it inline).`,
    wantTech && `"technical": write for a domain practitioner. Keep precise terminology, mechanisms, figures, trade-offs and caveats.`,
    extras.includes("flashcards") && `"flashcards": 6-10 question/answer pairs that test understanding of the source.`,
    focus && `The reader especially cares about: "${focus}". Prioritize that angle.`,
    `Write all text values in ${language}. Keep JSON keys in English.`,
    `Return JSON with exactly this shape:\n${JSON.stringify(shape, null, 2)}`,
    `--- SOURCE (${source.type}${source.title ? `: ${source.title}` : ""}) ---\n${source.text}`,
  ];
  return parts.filter(Boolean).join("\n\n");
}

export const CHUNK_SYSTEM = `You condense one section of a longer document into dense, faithful working notes.
Keep every concrete fact, figure, name, definition, step and argument. Drop filler. Use compact bullet points. Maximum 450 words. Plain text only, no JSON.`;

export const chunkPrompt = (text, i, n) => `Section ${i + 1} of ${n}. Condense into detailed notes:\n\n${text}`;

export function chatSystem({ source, context }) {
  return `You are Synthesize, answering follow-up questions about ONE source.
Source: ${source.title || "Untitled"} (${source.type}).
Answer only from the source text below. If the answer isn't there, say so plainly. Be concise, use Markdown, and match the reader's level.

--- SOURCE ---
${context}`;
}

