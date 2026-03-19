import { describe, it } from "node:test";
import assert from "node:assert";
import { deterministicShuffle, getCaseText } from "./loader.js";
import type { MedicalCase } from "./types.js";

describe("deterministicShuffle", () => {
  it("produces same order for same seed", () => {
    const arr = [1, 2, 3, 4, 5];
    const a = deterministicShuffle([...arr], 42);
    const b = deterministicShuffle([...arr], 42);
    assert.deepStrictEqual(a, b);
  });

  it("produces different order for different seeds", () => {
    const arr = [1, 2, 3, 4, 5];
    const a = deterministicShuffle([...arr], 42);
    const b = deterministicShuffle([...arr], 123);
    assert.notDeepStrictEqual(a, b);
  });

  it("preserves all elements", () => {
    const arr = [1, 2, 3, 4, 5];
    const shuffled = deterministicShuffle([...arr], 42);
    assert.strictEqual(shuffled.length, arr.length);
    assert.deepStrictEqual([...shuffled].sort(), [...arr].sort());
  });

  it("handles single element", () => {
    assert.deepStrictEqual(deterministicShuffle([1], 42), [1]);
  });

  it("handles empty array", () => {
    assert.deepStrictEqual(deterministicShuffle([], 42), []);
  });
});

describe("getCaseText", () => {
  it("formats case with description and transcription", () => {
    const c: MedicalCase = {
      description: "Cardiac case",
      transcription: "Patient presents with chest pain.",
      sample_name: "case1",
      medical_specialty: "cardiovascular_pulmonary",
      keywords: "chest pain",
    };
    const text = getCaseText(c);
    assert.ok(text.includes("CASE DESCRIPTION: Cardiac case"));
    assert.ok(text.includes("Patient presents with chest pain."));
  });

  it("truncates long transcription", () => {
    const longTranscription = "x".repeat(4000);
    const c: MedicalCase = {
      description: "D",
      transcription: longTranscription,
      sample_name: "s",
      medical_specialty: "neurology",
      keywords: "",
    };
    const text = getCaseText(c, 3000);
    assert.ok(text.includes("[...truncated...]"));
    assert.strictEqual(text.length, "CASE DESCRIPTION: D\n\n".length + 3000 + "\n[...truncated...]".length);
  });
});
