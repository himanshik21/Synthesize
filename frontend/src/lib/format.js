export function timeAgo(date) {
  const s = Math.max(1, Math.round((Date.now() - new Date(date)) / 1000));
  const units = [["y", 31536000], ["mo", 2592000], ["d", 86400], ["h", 3600], ["m", 60]];
  for (const [u, n] of units) if (s >= n) return `${Math.floor(s / n)}${u} ago`;
  return "just now";
}

export const readMinutes = (words = 0) => Math.max(1, Math.round(words / 230));

/** Classify a pasted URL so the UI can show what Synthesize will do with it. */
export function detectSource(value) {
  const v = value.trim();
  if (!/^https?:\/\//i.test(v)) return null;
  if (/youtu\.be|youtube\.com/i.test(v)) return { key: "youtube", label: "YouTube video" };
  if (/docs\.google\.com\/document/i.test(v)) return { key: "gdoc", label: "Google Doc" };
  if (/github\.com\/[^/]+\/[^/]+\/?$/i.test(v)) return { key: "github", label: "GitHub repo" };
  if (/\.pdf($|[?#])/i.test(v)) return { key: "pdf", label: "PDF" };
  return { key: "web", label: "Web page" };
}

/** Label for grouping history: Today / Yesterday / Earlier. */
export function dayGroup(date) {
  const d = new Date(date); const now = new Date();
  const days = Math.floor((new Date(now.toDateString()) - new Date(d.toDateString())) / 864e5);
  return days <= 0 ? "Today" : days === 1 ? "Yesterday" : days < 7 ? "This week" : "Earlier";
}

