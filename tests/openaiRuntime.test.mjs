import { describe, expect, it } from "vitest";
import {
  buildOpenAIClientOptions,
  getOpenAIRuntimeMode
} from "../server/openaiRuntime.mjs";

describe("getOpenAIRuntimeMode", () => {
  it("uses responses mode for the official OpenAI endpoint", () => {
    expect(getOpenAIRuntimeMode({})).toBe("responses");
  });

  it("uses chat completions mode when a compatible base URL is configured", () => {
    expect(
      getOpenAIRuntimeMode({
        OPENAI_BASE_URL: "https://example.com/compatible-mode/v1"
      })
    ).toBe("chat-completions");
  });
});

describe("buildOpenAIClientOptions", () => {
  it("passes baseURL to the OpenAI SDK when configured", () => {
    expect(
      buildOpenAIClientOptions({
        OPENAI_API_KEY: "test-key",
        OPENAI_BASE_URL: "https://example.com/compatible-mode/v1"
      })
    ).toEqual({
      apiKey: "test-key",
      baseURL: "https://example.com/compatible-mode/v1"
    });
  });
});
