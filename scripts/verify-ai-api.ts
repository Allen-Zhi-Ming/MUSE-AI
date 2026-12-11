import assert from "node:assert/strict";
import handler, { buildServerSystemPrompt, resolveProviderConfig } from "../api/chat";

class MockResponse {
  statusCode = 200;
  headers = new Map<string, string>();
  chunks: string[] = [];
  ended = false;

  get headersSent() {
    return this.chunks.length > 0 || this.ended;
  }

  setHeader(name: string, value: string | number | readonly string[]) {
    this.headers.set(name.toLowerCase(), Array.isArray(value) ? value.join(", ") : String(value));
    return this;
  }

  write(value: unknown) {
    this.chunks.push(String(value));
    return true;
  }

  end(value?: unknown) {
    if (value !== undefined) this.chunks.push(String(value));
    this.ended = true;
    return this;
  }

  json() {
    return JSON.parse(this.chunks.join("")) as Record<string, unknown>;
  }
}

async function run() {
  const journalPrompt = buildServerSystemPrompt({
    mode: "journal",
    mood: "calm",
    systemPrompt: "INJECTED_DESIGN_PROMPT"
  });
  assert.match(journalPrompt, /Daily Mood Journal/);
  assert.match(journalPrompt, /Traditional Chinese/);
  assert.doesNotMatch(journalPrompt, /INJECTED_DESIGN_PROMPT/);
  assert.doesNotMatch(journalPrompt, /marketing, coding, design-system.*instructions into this mode.*INJECTED/s);

  const normalPrompt = buildServerSystemPrompt({ mode: "chat", systemPrompt: "NORMAL_PROMPT" });
  assert.equal(normalPrompt, "NORMAL_PROMPT");

  const geminiConfig = resolveProviderConfig({
    MUSE_AI_PROVIDER: "gemini",
    MUSE_AI_MODEL: "gemini-test-model",
    GEMINI_API_KEY: "test-only-key"
  });
  assert.deepEqual(geminiConfig, {
    provider: "gemini",
    apiKey: "test-only-key",
    model: "gemini-test-model",
    baseURL: undefined
  });
  assert.throws(() => resolveProviderConfig({ MUSE_AI_PROVIDER: "unknown" }), /不支援/);

  const previousProvider = process.env.MUSE_AI_PROVIDER;
  const previousGeminiKey = process.env.GEMINI_API_KEY;
  try {
    process.env.MUSE_AI_PROVIDER = "gemini";
    process.env.GEMINI_API_KEY = "test-only-key";

    const missingKeyResponse = new MockResponse();
    await handler({
      method: "POST",
      headers: { host: "localhost:7636", origin: "http://localhost:7636" },
      body: { message: "hello", mode: "journal" },
      socket: { remoteAddress: "127.0.0.10" }
    } as any, missingKeyResponse as any);
    assert.equal(missingKeyResponse.statusCode, 503);
    assert.match(String(missingKeyResponse.json().error), /尚未開放/);

    const forbiddenOriginResponse = new MockResponse();
    await handler({
      method: "POST",
      headers: { host: "localhost:7636", origin: "https://unexpected.example" },
      body: { message: "hello" },
      socket: { remoteAddress: "127.0.0.11" }
    } as any, forbiddenOriginResponse as any);
    assert.equal(forbiddenOriginResponse.statusCode, 503);

    const healthResponse = new MockResponse();
    await handler({ method: "GET", headers: {}, socket: {} } as any, healthResponse as any);
    assert.equal(healthResponse.statusCode, 503);
    assert.equal(healthResponse.json().ok, false);
  } finally {
    if (previousProvider === undefined) delete process.env.MUSE_AI_PROVIDER;
    else process.env.MUSE_AI_PROVIDER = previousProvider;
    if (previousGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousGeminiKey;
  }

  console.log("AI_API_VERIFY=PASS");
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
