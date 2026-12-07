import "dotenv/config";

const PROVIDER_DEFAULTS = {
  openrouter: { baseUrl: "https://openrouter.ai/api/v1", model: "meta-llama/llama-3.3-70b-instruct:free" },
  openai: { baseUrl: "https://api.openai.com/v1", model: "gpt-4o-mini" },
  gemini: { baseUrl: "https://generativelanguage.googleapis.com/v1beta", model: "gemini-3.5-flash-lite" },
  anthropic: { baseUrl: "https://api.anthropic.com/v1", model: "claude-haiku-5-5" },
};

const provider = (process.env.LLM_PROVIDER || "gemini").toLowerCase();
if (!PROVIDER_DEFAULTS[provider]) {
  throw new Error(`Unknown LLM_PROVIDER "${provider}". Use one of: ${Object.keys(PROVIDER_DEFAULTS).join(", ")}`);
}

// Free tiers differ, so limits are tuned per provider.
// maxIn = how much of a source is read; chunk = size of each condense step.
const TUNING = { gemini: { chunk: 30000, maxOut: 8000, concurrency: 2, maxIn: 120000 } };
const tune = TUNING[provider] || { chunk: 20000, maxOut: 8000, concurrency: 3, maxIn: 400000 };

const int = (v, d) => (Number.isFinite(parseInt(v, 10)) ? parseInt(v, 10) : d);

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: int(process.env.PORT, 5001),
  corsOrigin: (process.env.CORS_ORIGIN || "http://localhost:5173").split(",").map((s) => s.trim()),
  mongoUri: process.env.MONGO_URI || "mongodb://127.0.0.1:27017",
  dbName: process.env.DB_NAME || "synthesize",
  llm: {
    provider,
    apiKey: process.env.LLM_API_KEY || "",
    model: process.env.LLM_MODEL || PROVIDER_DEFAULTS[provider].model,
    baseUrl: process.env.LLM_BASE_URL || PROVIDER_DEFAULTS[provider].baseUrl,
    maxOutputTokens: int(process.env.LLM_MAX_TOKENS, tune.maxOut),
    concurrency: int(process.env.LLM_CONCURRENCY, tune.concurrency),
  },
  limits: {
    maxInputChars: int(process.env.MAX_INPUT_CHARS, tune.maxIn),
    chunkChars: int(process.env.CHUNK_CHARS, tune.chunk),
    maxUploadMb: int(process.env.MAX_UPLOAD_MB, 10),
    contextChars: 50_000,
  },
};

export const isProd = env.nodeEnv === "production";
