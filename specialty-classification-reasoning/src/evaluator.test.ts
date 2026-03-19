import { describe, it } from "node:test";
import assert from "node:assert";
import type OpenAI from "openai";
import {
  extractPredictedLabel,
  runCase,
  computeSummary,
} from "./evaluator.js";
import type { EvalResult, MedicalCase } from "./types.js";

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

describe("extractPredictedLabel", () => {
  it("extracts label from valid output", () => {
    const output = `THOUGHT: Cardiology case.
ANSWER: cardiovascular_pulmonary
PREDICTED_LABEL: cardiovascular_pulmonary`;
    assert.strictEqual(extractPredictedLabel(output), "cardiovascular_pulmonary");
  });

  it("handles label with extra whitespace", () => {
    assert.strictEqual(
      extractPredictedLabel("PREDICTED_LABEL:   orthopedic  "),
      "orthopedic"
    );
  });

  it("returns unknown when label missing", () => {
    assert.strictEqual(
      extractPredictedLabel("The specialty is neurology."),
      "unknown"
    );
  });

  it("handles empty output", () => {
    assert.strictEqual(extractPredictedLabel(""), "unknown");
  });

  it("normalizes cardiovascular / pulmonary", () => {
    assert.strictEqual(
      extractPredictedLabel("PREDICTED_LABEL: cardiovascular / pulmonary"),
      "cardiovascular_pulmonary"
    );
  });
});

describe("computeSummary", () => {
  it("computes accuracy correctly", () => {
    const results: EvalResult[] = [
      {
        caseIndex: 0,
        sampleName: "a",
        goldLabel: "neurology",
        predictedLabel: "neurology",
        isCorrect: true,
        modelOutput: "",
        prompt: "",
      },
      {
        caseIndex: 1,
        sampleName: "b",
        goldLabel: "orthopedic",
        predictedLabel: "neurology",
        isCorrect: false,
        modelOutput: "",
        prompt: "",
      },
    ];
    const summary = computeSummary(results);
    assert.strictEqual(summary.total, 2);
    assert.strictEqual(summary.correct, 1);
    assert.strictEqual(summary.accuracy, 0.5);
  });

  it("handles empty results", () => {
    const summary = computeSummary([]);
    assert.strictEqual(summary.total, 0);
    assert.strictEqual(summary.correct, 0);
    assert.strictEqual(summary.accuracy, 0);
  });

  it("aggregates by specialty", () => {
    const results: EvalResult[] = [
      {
        caseIndex: 0,
        sampleName: "a",
        goldLabel: "neurology",
        predictedLabel: "neurology",
        isCorrect: true,
        modelOutput: "",
        prompt: "",
      },
      {
        caseIndex: 1,
        sampleName: "b",
        goldLabel: "neurology",
        predictedLabel: "orthopedic",
        isCorrect: false,
        modelOutput: "",
        prompt: "",
      },
    ];
    const summary = computeSummary(results);
    assert.deepStrictEqual(summary.bySpecialty["neurology"], {
      total: 2,
      correct: 1,
    });
  });
});

describe("runCase (with mock LLM)", () => {
  const fixtureCase: MedicalCase = {
    description: "Neurology case",
    transcription: "Patient with headache and dizziness.",
    sample_name: "case_001",
    medical_specialty: "neurology",
    keywords: "headache, dizziness",
  };

  it("returns correct result when mock LLM predicts correctly", async () => {
    const mockOutput = `THOUGHT: Neurological symptoms.
PREDICTED_LABEL: neurology`;
    const client = createMockClient(mockOutput);
    const result = await runCase(client, "test-model", "You are a doctor.", fixtureCase, 0);
    assert.strictEqual(result.goldLabel, "neurology");
    assert.strictEqual(result.predictedLabel, "neurology");
    assert.strictEqual(result.isCorrect, true);
    assert.strictEqual(result.modelOutput, mockOutput);
  });

  it("returns incorrect result when mock LLM predicts wrong specialty", async () => {
    const mockOutput = `THOUGHT: Could be orthopedic.
PREDICTED_LABEL: orthopedic`;
    const client = createMockClient(mockOutput);
    const result = await runCase(client, "test-model", "You are a doctor.", fixtureCase, 0);
    assert.strictEqual(result.goldLabel, "neurology");
    assert.strictEqual(result.predictedLabel, "orthopedic");
    assert.strictEqual(result.isCorrect, false);
  });

  it("handles mock LLM output missing PREDICTED_LABEL", async () => {
    const mockOutput = "The specialty appears to be neurology.";
    const client = createMockClient(mockOutput);
    const result = await runCase(client, "test-model", "You are a doctor.", fixtureCase, 0);
    assert.strictEqual(result.predictedLabel, "unknown");
    assert.strictEqual(result.isCorrect, false);
  });

  it("propagates API error from mock", async () => {
    const client = createFailingMockClient(new Error("Rate limit exceeded"));
    await assert.rejects(
      () => runCase(client, "test-model", "You are a doctor.", fixtureCase, 0),
      /LLM API error \(case 0\): Rate limit exceeded/
    );
  });
});
