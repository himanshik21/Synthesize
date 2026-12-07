// Single source of truth for options. Served to the UI through GET /api/meta,
// so adding a length or audience here adds it to the app.

export const LENGTHS = {
  tldr: { label: "TL;DR", hint: "One or two sentences", instruction: "1-2 sentences, max 40 words.", maxTokens: 400 },
  bullets: { label: "Bullets", hint: "5 to 8 key bullets", instruction: "5-8 concise markdown bullet points, one line each.", maxTokens: 900 },
  short: { label: "Short", hint: "A tight paragraph", instruction: "One tight paragraph, about 100-150 words.", maxTokens: 1200 },
  onepager: { label: "One-pager", hint: "About a page", instruction: "About one page: 400-500 words (never fewer than 350) with 2-4 short markdown subheadings (###). Develop each section with concrete detail.", maxTokens: 2500 },
  full: { label: "Full document", hint: "Complete structured write-up", instruction: "A complete, well-structured document of 1000-1500 words (never fewer than 900). Use markdown headings (###), sub-bullets and short paragraphs. Cover every important section of the source in order, with the detail, figures and examples it contains.", maxTokens: 5000 },
};

export const AUDIENCES = {
  both: { label: "Layman + Technical", hint: "Plain English and expert view" },
  layman: { label: "Layman", hint: "Simple, no jargon" },
  technical: { label: "Technical", hint: "Precise, domain terms" },
};

export const EXTRAS = {
  keyPoints: { label: "Key points" },
  glossary: { label: "Glossary" },
  actionItems: { label: "Action items" },
  flashcards: { label: "Study flashcards" },
};

export const LANGUAGES = [
  "English", "Hindi", "Spanish", "French", "German", "Portuguese", "Italian",
  "Japanese", "Korean", "Chinese", "Arabic", "Russian", "Bengali", "Tamil",
];

