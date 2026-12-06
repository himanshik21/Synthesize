import dns from "node:dns/promises";
import net from "node:net";
import { ApiError } from "./ApiError.js";

const PRIVATE_V4 = [
  /^10\./, /^127\./, /^0\./, /^169\.254\./, /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[01])\./, /^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./,
];

function isPrivateIp(ip) {
  if (net.isIPv4(ip)) return PRIVATE_V4.some((re) => re.test(ip));
  const l = ip.toLowerCase();
  return l === "::1" || l === "::" || l.startsWith("fc") || l.startsWith("fd") || l.startsWith("fe80") || l.startsWith("::ffff:127.") || l.startsWith("::ffff:10.") || l.startsWith("::ffff:192.168.");
}

/** Reject URLs that would hit localhost / private networks (SSRF guard). */
export async function assertPublicUrl(rawUrl) {
  let url;
  try { url = new URL(rawUrl); } catch { throw ApiError.badRequest("That doesn't look like a valid URL."); }
  if (!["http:", "https:"].includes(url.protocol)) throw ApiError.badRequest("Only http(s) links are supported.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const addrs = net.isIP(host) ? [{ address: host }] : await dns.lookup(host, { all: true }).catch(() => []);
  if (!addrs.length) throw ApiError.badRequest("Couldn't resolve that host.");
  if (addrs.some((a) => isPrivateIp(a.address))) throw ApiError.badRequest("Private or local addresses are not allowed.");
  return url;
}

/** fetch with SSRF guard on every redirect hop, a timeout and a size cap. */
export async function safeFetch(rawUrl, { timeoutMs = 15000, maxBytes = 15 * 1024 * 1024, headers = {} } = {}) {
  let current = rawUrl;
  for (let hop = 0; hop < 5; hop++) {
    const url = await assertPublicUrl(current);
    const res = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(timeoutMs),
      headers: { "user-agent": "Mozilla/5.0 (compatible; SynthesizeBot/1.0)", accept: "*/*", ...headers },
    }).catch((e) => { throw ApiError.upstream(`Couldn't reach that link (${e.name === "TimeoutError" ? "timed out" : e.message}).`); });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      current = new URL(res.headers.get("location"), url).toString();
      continue;
    }
    if (!res.ok) throw ApiError.upstream(`That link responded with HTTP ${res.status}.`);
    const len = Number(res.headers.get("content-length") || 0);
    if (len > maxBytes) throw ApiError.unprocessable("That file is too large.");
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > maxBytes) throw ApiError.unprocessable("That file is too large.");
    return { buffer: buf, contentType: res.headers.get("content-type") || "", url: current };
  }
  throw ApiError.upstream("Too many redirects.");
}
