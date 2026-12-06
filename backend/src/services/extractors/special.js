import { safeFetch } from "../../utils/safeFetch.js";
import { ApiError } from "../../utils/ApiError.js";
import { clean } from "../../utils/helpers.js";

/** Public Google Docs: use the plain-text export endpoint. */
export function gdocId(url) {
  return url.match(/docs\.google\.com\/document\/d\/([\w-]+)/)?.[1] || null;
}

export async function extractGdoc(url) {
  const id = gdocId(url);
  const { buffer, contentType } = await safeFetch(`https://docs.google.com/document/d/${id}/export?format=txt`);
  if (/html/i.test(contentType)) {
    throw ApiError.unprocessable('That Google Doc is private. Set sharing to "Anyone with the link can view" and try again.');
  }
  const text = clean(buffer.toString("utf8").replace(/^﻿/, ""));
  return { type: "gdoc", siteName: "Google Docs", title: text.split("\n")[0]?.slice(0, 120), text };
}

/** GitHub repo URL -> README via the public API (no key; 60 req/h per IP). */
export function githubRepo(url) {
  const m = url.match(/^https?:\/\/github\.com\/([^/]+)\/([^/#?]+)\/?(?:[#?].*)?$/);
  return m ? { owner: m[1], repo: m[2].replace(/\.git$/, "") } : null;
}

export async function extractGithub(url) {
  const { owner, repo } = githubRepo(url);
  const [meta, readme] = await Promise.all([
    safeFetch(`https://api.github.com/repos/${owner}/${repo}`, { headers: { accept: "application/vnd.github+json" } }),
    safeFetch(`https://api.github.com/repos/${owner}/${repo}/readme`, { headers: { accept: "application/vnd.github.raw+json" } }),
  ]).catch(() => { throw ApiError.unprocessable("Couldn't read that repository's README (is it public?)."); });
  const info = JSON.parse(meta.buffer.toString("utf8"));
  const header = `Repository: ${info.full_name}\nDescription: ${info.description || "n/a"}\nLanguage: ${info.language || "n/a"}\nStars: ${info.stargazers_count}\nTopics: ${(info.topics || []).join(", ")}\n\n`;
  return {
    type: "github", siteName: "GitHub", author: owner, title: info.full_name,
    thumbnail: info.owner?.avatar_url, text: clean(header + readme.buffer.toString("utf8")),
  };
}
