import { tmpdir } from "node:os";
import { join } from "node:path";

import { simulateReadableStream } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Route `/api/chat` ohne echtes Modell (#163): Was passiert mit zu großen
 * Anfragen, und zählt ein abgebrochener Aufruf aufs Tagesbudget?
 */
const model = vi.hoisted(() => ({ current: null as unknown }));

vi.mock("@/lib/llm/provider", async (original) => ({
  ...(await original<typeof import("@/lib/llm/provider")>()),
  llmModel: () => model.current,
}));

process.env.USAGE_HISTORY_FILE = join(tmpdir(), `chat-route-${process.pid}`, "usage.json");

const { POST } = await import("@/app/api/chat/route");
const { usageSnapshot } = await import("@/lib/guard/ratelimit");
const { resetUsageHistory } = await import("@/lib/usage/history");

const USAGE = {
  inputTokens: { total: 1000, noCache: 1000, cacheRead: 0, cacheWrite: 0 },
  outputTokens: { total: 50, text: 50, reasoning: 0 },
};

/** Modell, das `words` Wörter mit Abstand ausgibt und auf Abbruch hört. */
const slowModel = (words: number, delay: number) =>
  new MockLanguageModelV4({
    doStream: async ({ abortSignal }) => ({
      stream: simulateReadableStream({
        chunkDelayInMs: delay,
        chunks: [
          { type: "stream-start" as const, warnings: [] },
          { type: "text-start" as const, id: "1" },
          ...Array.from({ length: words }, () => ({
            type: "text-delta" as const,
            id: "1",
            delta: "Wort ",
          })),
          { type: "text-end" as const, id: "1" },
          {
            type: "finish" as const,
            finishReason: { unified: "stop" as const, raw: "stop" },
            usage: USAGE,
          },
        ],
      }).pipeThrough(new TransformStream(), { signal: abortSignal }),
    }),
  });

const question = JSON.stringify({
  messages: [{ id: "1", role: "user", parts: [{ type: "text", text: "Wie alt ist das Rathaus?" }] }],
});

const request = (body: BodyInit, init: RequestInit = {}) =>
  new Request("http://localhost:3000/api/chat", {
    method: "POST",
    body,
    ...init,
    headers: { origin: "http://localhost:3000", host: "localhost:3000", ...init.headers },
  });

beforeEach(() => {
  vi.stubEnv("LLM_PROVIDER", "mistral");
  vi.stubEnv("MISTRAL_API_KEY", "test");
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  (globalThis as { __chatGuardCounters?: unknown }).__chatGuardCounters = undefined;
  resetUsageHistory();
});

afterEach(() => {
  resetUsageHistory();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("Tagesbudget", () => {
  it("bucht nach einer vollständigen Antwort die Zahlen des Anbieters", async () => {
    model.current = slowModel(3, 0);
    const response = await POST(request(question));
    expect(response.status).toBe(200);
    await response.text();
    expect(usageSnapshot()).toMatchObject({ inputTokensToday: 1000, outputTokensToday: 50 });
  });

  it("bucht auch, wenn die Verbindung mitten in der Antwort abbricht", async () => {
    model.current = slowModel(500, 5);
    const abort = new AbortController();
    const response = await POST(request(question, { signal: abort.signal }));
    const reader = response.body!.getReader();
    let seen = "";
    while (!seen.includes("Wort")) seen += new TextDecoder().decode((await reader.read()).value);
    abort.abort();
    await reader.cancel().catch(() => {});

    await vi.waitFor(() => expect(usageSnapshot().inputTokensToday).toBeGreaterThan(500));
    expect(usageSnapshot().outputTokensToday).toBeGreaterThan(0);
  });

  it("bucht nichts, wenn der Anbieter ohne Antwort ablehnt", async () => {
    model.current = new MockLanguageModelV4({
      doStream: async () => {
        throw new Error("401");
      },
    });
    await (await POST(request(question))).text();
    expect(usageSnapshot().tokensToday).toBe(0);
  });
});

describe("Größe der Anfrage", () => {
  it("lehnt zu große Anfragen ab, ohne das Modell zu fragen", async () => {
    const mock = slowModel(1, 0);
    model.current = mock;
    const response = await POST(request("x".repeat(64 * 1024 + 1)));
    expect(response.status).toBe(413);
    expect(mock.doStreamCalls).toHaveLength(0);
  });
});
