import { afterEach, describe, expect, it, vi } from "vitest";

import { LlmConfigError, llmConfig, llmConfigOrNull } from "@/lib/llm/provider";

afterEach(() => vi.unstubAllEnvs());

describe("llmConfigOrNull", () => {
  it("liefert dieselbe Konfiguration wie llmConfig", () => {
    vi.stubEnv("LLM_PROVIDER", "mistral");
    expect(llmConfigOrNull()).toEqual(llmConfig());
    expect(llmConfigOrNull()?.dataRegion).toBeTruthy();
  });

  it("liefert null statt eines Fehlers bei unbekanntem Anbieter", () => {
    vi.stubEnv("LLM_PROVIDER", "gibt-es-nicht");
    expect(() => llmConfig()).toThrow(LlmConfigError);
    expect(llmConfigOrNull()).toBeNull();
  });
});
