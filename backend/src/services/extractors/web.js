import { JSDOM, VirtualConsole } from "jsdom";
import { Readability } from "@mozilla/readability";
import { safeFetch } from "../../utils/safeFetch.js";
import { clean } from "../../utils/helpers.js";

/** Free reader proxy used when a page is JS-rendered or blocks scrapers. */
async function viaJina(url) {
  const { buffer } = await safeFetch(`https://r.jina.ai/${url}`, { headers: { accept: "text/plain" }, timeoutMs: 25000 });
  const text = buffer.toString("utf8");
  const title = text.match(/^Title:\s*(.+)$/m)?.[1];
  const body = text.replace(/^(Title|URL Source|Published Time|Markdown Content):.*$/gm, "");
  return { title, text: clean(body) };
}

export async function extractWeb(url) {
  let result;
  try {
    const { buffer, contentType } = await safeFetch(url);
    if (!/html|xml/i.test(contentType) && contentType) throw new Error("not html");
    const dom = new JSDOM(buffer.toString("utf8"), { url, virtualConsole: new VirtualConsole() });
    const article = new Readability(dom.window.document).parse();
    if (article?.textContent && article.textContent.trim().length > 400) {
      const doc = dom.window.document;
      result = {
        title: article.title,
        author: article.byline || undefined,
        siteName: article.siteName || new URL(url).hostname,
        thumbnail: doc.querySelector('meta[property="og:image"]')?.content,
        text: clean(article.textContent),
      };
    }
  } catch { /* fall back below */ }

  if (!result) {
    const j = await viaJina(url);
    result = { title: j.title, siteName: new URL(url).hostname, text: j.text };
  }
  return { type: "web", ...result };
}
