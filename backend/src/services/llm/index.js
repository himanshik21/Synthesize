import { env } from "../../config/env.js";
import { ApiError } from "../../utils/ApiError.js";

/**
 * Provider contract:  complete({ system, messages, json, maxTokens }) -> string
 * messages: [{ role: "user" | "assistant", content }]
 */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Seconds to wait before retrying, from Retry-After or Groq's "58.6s" / "1m2s" reset headers. */
function retryDelayMs(res) {
  const ra = Number(res.headers.get("retry-after"));
  if (ra > 0) return ra * 1000;
  const m = (res.headers.get("x-ratelimit-reset-tokens") || "").match(/(?:(\d+)m)?(?:([\d.]+)s)?/);
  const ms = m ? (Number(m[1] || 0) * 60 + Number(m[2] || 0)) * 1000 : 0;
  return ms || 8000;
}

async function post(url, headers, body, attempt = 0) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(180_000),
  }).catch((e) => { throw ApiError.upstream(`AI provider unreachable: ${e.message}`); });
  if (res.status === 429 && attempt < 3) {
    const wait = Math.min(retryDelayMs(res) + 500, 65_000);
    console.warn(`LLM rate limited, retrying in ${Math.round(wait / 1000)}s (attempt ${attempt + 1})`);
    await sleep(wait);
    return post(url, headers, body, attempt + 1);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.message || data?.error || res.statusText;
    if (res.status === 429) throw new ApiError(429, "The AI provider is rate limiting us. Wait a few seconds and retry.");
    if (res.status === 401 || res.status === 403) throw ApiError.upstream("AI provider rejected the API key.");
    throw ApiError.upstream(`AI provider error: ${typeof msg === "string" ? msg : JSON.stringify(msg)}`);
  }
  return data;
}

const openaiCompat = {
  async complete({ system, messages, json, maxTokens }) {
    const { baseUrl, apiKey, model } = env.llm;
    const extra = { ...(env.llm.provider === "openrouter" && { "X-Title": "Synthesize" }) };
    const data = await post(`${baseUrl}/chat/completions`, { authorization: `Bearer ${apiKey}`, ...extra }, {
      model, temperature: 0.3, max_tokens: maxTokens,
      ...(/gpt-oss/.test(model) && { reasoning_effort: "low" }), // keep hidden reasoning short
      messages: [{ role: "system", content: system }, ...messages],
      ...(json && env.llm.provider !== "openrouter" && { response_format: { type: "json_object" } }),
    });
    return data.choices?.[0]?.message?.content ?? "";
  },
};

const anthropic = {
  async complete({ system, messages, maxTokens }) {
    const { baseUrl, apiKey, model } = env.llm;
    const data = await post(`${baseUrl}/messages`, { "x-api-key": apiKey, "anthropic-version": "2023-06-01" }, {
      model, system, messages, max_tokens: maxTokens ?? 4096, temperature: 0.3,
    });
    return data.content?.map((b) => b.text || "").join("") ?? "";
  },
};

const gemini = {
  async complete({ system, messages, json, maxTokens }) {
    const { baseUrl, apiKey, model } = env.llm;
    const data = await post(`${baseUrl}/models/${model}:generateContent`, { "x-goog-api-key": apiKey }, {
      systemInstruction: { parts: [{ text: system }] },
      contents: messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
      generationConfig: { temperature: 0.3, maxOutputTokens: maxTokens, ...(json && { responseMimeType: "application/json" }) },
    });
    return data.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") ?? "";
  },
};

const providers = { groq: openaiCompat, openrouter: openaiCompat, openai: openaiCompat, anthropic, gemini };

export const llmConfigured = () => Boolean(env.llm.apiKey);

export async function complete(args) {
  if (!llmConfigured()) throw new ApiError(503, "The AI provider isn't configured. Set LLM_API_KEY on the server.");
  const maxTokens = Math.min(args.maxTokens ?? env.llm.maxOutputTokens, env.llm.maxOutputTokens);
  const text = await providers[env.llm.provider].complete({ ...args, maxTokens });
  if (!text.trim()) throw ApiError.upstream("The AI provider returned an empty reply.");
  return text;
}
