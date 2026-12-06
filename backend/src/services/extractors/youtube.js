import { YoutubeTranscript } from "youtube-transcript";
import { ApiError } from "../../utils/ApiError.js";
import { clean } from "../../utils/helpers.js";

export function youtubeId(input) {
  try {
    const u = new URL(input);
    if (u.hostname === "youtu.be") return u.pathname.slice(1, 12);
    if (/(^|\.)youtube\.com$/.test(u.hostname)) {
      if (u.searchParams.get("v")) return u.searchParams.get("v");
      const m = u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]{11})/);
      if (m) return m[1];
    }
  } catch { /* not a url */ }
  return null;
}

export async function extractYoutube(url) {
  const id = youtubeId(url);
  if (!id) throw ApiError.badRequest("Couldn't read a video id from that YouTube link.");

  // oEmbed gives title/channel/thumbnail with no API key.
  const meta = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}&format=json`)
    .then((r) => (r.ok ? r.json() : {})).catch(() => ({}));

  let parts;
  try {
    parts = await YoutubeTranscript.fetchTranscript(id);
  } catch {
    throw ApiError.unprocessable("This video has no accessible captions, so there's nothing to summarize. Try pasting the transcript as text.");
  }
  const decode = (s) => s.replace(/&amp;#39;|&#39;/g, "'").replace(/&amp;/g, "&").replace(/&quot;/g, '"');
  const text = clean(parts.map((p) => decode(p.text)).join(" "));
  return {
    type: "youtube",
    title: meta.title,
    author: meta.author_name,
    siteName: "YouTube",
    thumbnail: meta.thumbnail_url || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    text,
  };
}
