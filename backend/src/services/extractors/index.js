import { ApiError } from "../../utils/ApiError.js";
import { clean, wordCount } from "../../utils/helpers.js";
import { safeFetch, assertPublicUrl } from "../../utils/safeFetch.js";
import { env } from "../../config/env.js";
import { extractWeb } from "./web.js";
import { extractYoutube, youtubeId } from "./youtube.js";
import { parseFile, parsePdf } from "./documents.js";
import { extractGdoc, gdocId, extractGithub, githubRepo } from "./special.js";

/** Decide how to read a URL, then run the matching extractor. */
async function fromUrl(url) {
  await assertPublicUrl(url);
  if (youtubeId(url)) return extractYoutube(url);
  if (gdocId(url)) return extractGdoc(url);
  if (githubRepo(url)) return extractGithub(url);
  if (/\.pdf($|[?#])/i.test(url)) {
    const { buffer } = await safeFetch(url);
    return { type: "pdf", siteName: new URL(url).hostname, ...(await parsePdf(buffer)) };
  }
  return extractWeb(url);
}

/**
 * Universal entry point.
 * input: { url } | { text, title? } | { file: { buffer, name, mime } }
 * returns: { source: {...}, text }
 */
export async function extractContent(input) {
  let out;
  let url;
  if (input.file) out = await parseFile(input.file);
  else if (input.url) { url = input.url.trim(); out = await fromUrl(url); }
  else if (input.text) out = { type: "text", title: input.title, text: clean(input.text) };
  else throw ApiError.badRequest("Provide a link, some text, or a file.");

  let text = out.text || "";
  if (text.length < 80) throw ApiError.unprocessable("There's not enough readable text there to summarize.");
  let truncated = false;
  if (text.length > env.limits.maxInputChars) { text = text.slice(0, env.limits.maxInputChars); truncated = true; }

  const { text: _t, ...meta } = out;
  return {
    text,
    source: { ...meta, url, fileName: input.file?.name, wordCount: wordCount(text), truncated },
  };
}
