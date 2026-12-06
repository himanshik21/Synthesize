import { createApp } from "./app.js";
import { connectDb } from "./db/connect.js";
import { env } from "./config/env.js";
import { llmConfigured } from "./services/llm/index.js";

await connectDb();
if (!llmConfigured()) console.warn("⚠ LLM_API_KEY is not set: summaries will fail until you add one.");
createApp().listen(env.port, () => console.log(`Synthesize API on http://localhost:${env.port} (${env.llm.provider}/${env.llm.model})`));
