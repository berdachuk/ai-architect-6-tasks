import { describe, it } from "node:test";
import assert from "node:assert";
import type OpenAI from "openai";
import { runMetaPrompting } from "./meta.js";

function createMockClient(mockContent: string): OpenAI {
  return {
    chat: {
      completions: {
        create: async () => ({
          choices: [{ message: { content: mockContent } }],
        }),
      },
    },
  } as unknown as OpenAI;
}

function createFailingMockClient(error: Error): OpenAI {
  return {
    chat: {
      completions: {
        create: async () => {
          throw error;
        },
      },
    },
  } as unknown as OpenAI;
}

describe("runMetaPrompting (with mock LLM)", () => {
  const originalPrompt = "Act as a doctor. Output PREDICTED_LABEL: <specialty>";

  it("returns mock LLM-improved prompt", async () => {
    const mockImproved = `You are an experienced physician.
Follow ReAct: THOUGHT → ACTION → OBSERVATION → ANSWER.
Output PREDICTED_LABEL: <snake_case>`;
    const client = createMockClient(mockImproved);
    const result = await runMetaPrompting(client, "test-model", originalPrompt);
    assert.strictEqual(result, mockImproved);
  });

  it("returns original prompt when mock LLM returns empty or whitespace", async () => {
    const clientEmpty = createMockClient("");
    assert.strictEqual(await runMetaPrompting(clientEmpty, "test-model", originalPrompt), originalPrompt);
    const clientWhitespace = createMockClient("   ");
    assert.strictEqual(await runMetaPrompting(clientWhitespace, "test-model", originalPrompt), originalPrompt);
  });

  it("propagates API error from mock", async () => {
    const client = createFailingMockClient(new Error("Connection refused"));
    await assert.rejects(
      () => runMetaPrompting(client, "test-model", originalPrompt),
      /Meta-prompting API error: Connection refused/
    );
  });
});
