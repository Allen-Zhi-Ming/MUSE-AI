import type { IncomingMessage, ServerResponse } from "node:http";
import { JOURNAL_SYS } from "../src/constants";

type ApiRequest = IncomingMessage & { body?: unknown };
type ChatRole = "user" | "assistant";
type ChatMessage = { role: ChatRole; content: string };

type ChatRequestBody = {
  message?: unknown;
  history?: unknown;
  systemPrompt?: unknown;
  mode?: unknown;
  mood?: unknown;
  temperature?: unknown;
};

type ProviderName = "gemini" | "openai" | "deepseek" | "anthropic" | "minimax";

const MAX_MESSAGE_LENGTH = 20_000;
const MAX_SYSTEM_PROMPT_LENGTH = 24_000;
const MAX_HISTORY_MESSAGES = 24;
const MAX_HISTORY_MESSAGE_LENGTH = 12_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_REQUESTS = 20;
const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();

const DEFAULT_MODELS: Record<ProviderName, string> = {
  gemini: "gemini-2.5-flash",
  openai: "gpt-4o-mini",
  deepseek: "deepseek-chat",
  anthropic: "",
  minimax: ""
};

function sendJson(res: ServerResponse, status: number, body: Record<string, unknown>) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

function readBody(req: ApiRequest): ChatRequestBody {
  if (!req.body) return {};
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body) as ChatRequestBody;
    } catch {
      return {};
    }
  }
  return typeof req.body === "object" ? req.body as ChatRequestBody : {};
}

function getClientIp(req: ApiRequest) {
  const forwarded = req.headers["x-forwarded-for"];
  if (Array.isArray(forwarded)) return forwarded[0] || "unknown";
  if (typeof forwarded === "string") return forwarded.split(",")[0].trim() || "unknown";
  return req.socket?.remoteAddress || "unknown";
}

function isAllowedOrigin(req: ApiRequest) {
  const origin = req.headers.origin;
  if (!origin) return true;

  const host = req.headers["x-forwarded-host"] || req.headers.host;
  if (!host) return false;

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function consumeRateLimit(req: ApiRequest) {
  const now = Date.now();
  const ip = getClientIp(req);
  const current = rateLimitBuckets.get(ip);
  if (!current || current.resetAt <= now) {
    rateLimitBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (current.count >= RATE_LIMIT_REQUESTS) return false;
  current.count += 1;
  return true;
}

function normalizeHistory(value: unknown): ChatMessage[] {
  if (!Array.isArray(value)) return [];
  return value
    .slice(-MAX_HISTORY_MESSAGES)
    .flatMap((item): ChatMessage[] => {
      if (!item || typeof item !== "object") return [];
      const role = (item as { role?: unknown }).role;
      const content = (item as { content?: unknown }).content;
      if ((role !== "user" && role !== "assistant") || typeof content !== "string") return [];
      return [{ role, content: content.slice(0, MAX_HISTORY_MESSAGE_LENGTH) }];
    });
}

export function buildServerSystemPrompt(body: ChatRequestBody) {
  const mode = typeof body.mode === "string" ? body.mode : "chat";
  if (mode === "journal") {
    const mood = typeof body.mood === "string" ? body.mood.trim().slice(0, 48) : "";
    return [
      JOURNAL_SYS,
      "You are currently inside the Daily Mood Journal, not general chat and not a content or web-design workspace.",
      "Reply in warm Traditional Chinese. Reflect the user's emotion, then ask at most one gentle, non-leading question.",
      "Do not inject marketing, coding, design-system, productivity, or enabled-skill instructions into this mode.",
      "Do not diagnose illness. If the user indicates immediate danger or self-harm, encourage contacting local emergency services and a trusted person now.",
      mood ? `[使用者今日心情：${mood}]` : ""
    ].filter(Boolean).join("\n");
  }

  return typeof body.systemPrompt === "string"
    ? body.systemPrompt.slice(0, MAX_SYSTEM_PROMPT_LENGTH)
    : "You are Muse AI. Reply in Traditional Chinese unless the user asks otherwise.";
}

export function resolveProviderConfig(env: NodeJS.ProcessEnv = process.env) {
  const rawProvider = (env.MUSE_AI_PROVIDER || "gemini").trim().toLowerCase();
  const supported: ProviderName[] = ["gemini", "openai", "deepseek", "anthropic", "minimax"];
  if (!supported.includes(rawProvider as ProviderName)) {
    throw new Error(`不支援的 MUSE_AI_PROVIDER：${rawProvider}`);
  }

  const provider = rawProvider as ProviderName;
  const keyByProvider: Record<ProviderName, string | undefined> = {
    gemini: env.GEMINI_API_KEY,
    openai: env.OPENAI_API_KEY,
    deepseek: env.DEEPSEEK_API_KEY,
    anthropic: env.ANTHROPIC_API_KEY,
    minimax: env.MINIMAX_API_KEY
  };
  const apiKey = keyByProvider[provider]?.trim() || "";
  const model = env.MUSE_AI_MODEL?.trim() || DEFAULT_MODELS[provider];
  const baseURL = provider === "deepseek"
    ? "https://api.deepseek.com"
    : provider === "minimax"
      ? env.MINIMAX_BASE_URL?.trim() || ""
      : undefined;

  return { provider, apiKey, model, baseURL };
}

async function streamGemini(
  res: ServerResponse,
  config: ReturnType<typeof resolveProviderConfig>,
  message: string,
  history: ChatMessage[],
  systemPrompt: string,
  temperature: number
) {
  const { GoogleGenAI } = await import("@google/genai");
  const ai = new GoogleGenAI({ apiKey: config.apiKey });
  const contents = [
    ...history.map(item => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: item.content }]
    })),
    { role: "user", parts: [{ text: message }] }
  ];
  const stream = await ai.models.generateContentStream({
    model: config.model,
    contents,
    config: { systemInstruction: systemPrompt, temperature }
  });
  for await (const chunk of stream) {
    if (chunk.text) res.write(chunk.text);
  }
}

async function streamOpenAICompatible(
  res: ServerResponse,
  config: ReturnType<typeof resolveProviderConfig>,
  message: string,
  history: ChatMessage[],
  systemPrompt: string,
  temperature: number
) {
  const { default: OpenAI } = await import("openai");
  const client = new OpenAI({ apiKey: config.apiKey, baseURL: config.baseURL });
  const stream = await client.chat.completions.create({
    model: config.model,
    messages: [
      { role: "system", content: systemPrompt },
      ...history,
      { role: "user", content: message }
    ],
    stream: true,
    temperature
  });
  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) res.write(content);
  }
}

async function requestAnthropic(
  res: ServerResponse,
  config: ReturnType<typeof resolveProviderConfig>,
  message: string,
  history: ChatMessage[],
  systemPrompt: string,
  temperature: number
) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": config.apiKey,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: config.model,
      max_tokens: 2048,
      system: systemPrompt,
      messages: [...history, { role: "user", content: message }],
      temperature
    })
  });
  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Anthropic API (${response.status})：${errorText.slice(0, 300)}`);
  }
  const data = await response.json() as { content?: Array<{ type?: string; text?: string }> };
  const content = (data.content || []).filter(item => item.type === "text").map(item => item.text || "").join("");
  if (!content) throw new Error("Anthropic API 未回傳文字內容");
  res.write(content);
}

export default async function handler(req: ApiRequest, res: ServerResponse) {
  // Fail closed until authenticated users, atomic durable quotas, and a
  // provider spending cap have been implemented and independently verified.
  // A deployment environment variable must not silently enable paid calls.
  return sendJson(res, 503, { ok: false, error: "網頁 AI 服務尚未開放" });
  /* Retained candidate provider implementation: intentionally unreachable.
  if (req.method === "GET") {
    try {
      const config = resolveProviderConfig();
      return sendJson(res, 200, {
        ok: true,
        configured: Boolean(config.apiKey && config.model && (config.provider !== "minimax" || config.baseURL)),
        provider: config.provider,
        model: config.model || null
      });
    } catch (error) {
      return sendJson(res, 500, { ok: false, error: error instanceof Error ? error.message : "API 設定錯誤" });
    }
  }

  if (req.method !== "POST") return sendJson(res, 405, { ok: false, error: "Method not allowed" });
  if (!isAllowedOrigin(req)) return sendJson(res, 403, { ok: false, error: "不允許的請求來源" });
  if (!consumeRateLimit(req)) return sendJson(res, 429, { ok: false, error: "請求過於頻繁，請稍後再試" });

  const body = readBody(req);
  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) return sendJson(res, 400, { ok: false, error: "message is required" });
  if (message.length > MAX_MESSAGE_LENGTH) return sendJson(res, 413, { ok: false, error: "訊息內容過長" });

  let config: ReturnType<typeof resolveProviderConfig>;
  try {
    config = resolveProviderConfig();
  } catch (error) {
    return sendJson(res, 500, { ok: false, error: error instanceof Error ? error.message : "API 設定錯誤" });
  }
  if (!config.apiKey) return sendJson(res, 503, { ok: false, error: `${config.provider.toUpperCase()} API 金鑰尚未在伺服器設定` });
  if (!config.model) return sendJson(res, 503, { ok: false, error: "MUSE_AI_MODEL 尚未設定" });
  if (config.provider === "minimax" && !config.baseURL) return sendJson(res, 503, { ok: false, error: "MINIMAX_BASE_URL 尚未設定" });

  const history = normalizeHistory(body.history);
  const systemPrompt = buildServerSystemPrompt(body);
  const requestedTemperature = typeof body.temperature === "number" ? body.temperature : 0.7;
  const temperature = Math.min(1.5, Math.max(0, requestedTemperature));

  res.statusCode = 200;
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Muse-AI-Provider", config.provider);
  res.setHeader("X-Muse-AI-Model", config.model);

  try {
    if (config.provider === "gemini") {
      await streamGemini(res, config, message, history, systemPrompt, temperature);
    } else if (config.provider === "anthropic") {
      await requestAnthropic(res, config, message, history, systemPrompt, temperature);
    } else {
      await streamOpenAICompatible(res, config, message, history, systemPrompt, temperature);
    }
    res.end();
  } catch (error) {
    const messageText = error instanceof Error ? error.message : "AI 供應商回覆失敗";
    if (!res.headersSent) return sendJson(res, 502, { ok: false, error: messageText });
    res.write(`\n\n⚠️ AI 服務暫時失敗：${messageText}`);
    res.end();
  }
  */
}
