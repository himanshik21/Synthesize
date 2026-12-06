/** Build a clean Markdown document from a stored summary. */
export function toMarkdown(s) {
  const r = s.result;
  const out = [`# ${s.title}`];
  if (s.source?.url) out.push(`Source: ${s.source.url}`);
  out.push("", `> ${r.tldr}`);
  if (r.layman) out.push("", "## In plain English", "", r.layman);
  if (r.technical) out.push("", "## Technical view", "", r.technical);
  if (r.keyPoints?.length) out.push("", "## Key points", "", ...r.keyPoints.map((p) => `- ${p}`));
  if (r.actionItems?.length) out.push("", "## Action items", "", ...r.actionItems.map((p) => `- [ ] ${p}`));
  if (r.glossary?.length) out.push("", "## Glossary", "", ...r.glossary.map((g) => `- **${g.term}**: ${g.definition}`));
  if (r.flashcards?.length) out.push("", "## Flashcards", "", ...r.flashcards.map((f) => `**Q:** ${f.q}\n**A:** ${f.a}\n`));
  out.push("", "---", "Made with Synthesize");
  return out.join("\n");
}

export function download(filename, text) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}

export const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "summary";
