import { describe, it } from "node:test";
import assert from "node:assert";
import { normalizeLabel, PROMPTS } from "./prompts.js";

describe("normalizeLabel", () => {
  it("normalizes cardiovascular / pulmonary", () => {
    assert.strictEqual(
      normalizeLabel("cardiovascular / pulmonary"),
      "cardiovascular_pulmonary"
    );
  });

  it("normalizes obstetrics/gynecology", () => {
    assert.strictEqual(
      normalizeLabel("obstetrics/gynecology"),
      "obstetrics_gynecology"
    );
  });

  it("converts spaces and slashes to underscores for unknown labels", () => {
    assert.strictEqual(normalizeLabel("sleep medicine"), "sleep_medicine");
  });

  it("trims and lowercases", () => {
    assert.strictEqual(normalizeLabel("  NEUROLOGY  "), "neurology");
  });

  it("handles psychiatry / psychology", () => {
    assert.strictEqual(
      normalizeLabel("psychiatry / psychology"),
      "psychiatry"
    );
  });
});

describe("PROMPTS", () => {
  it("has required variants", () => {
    const required = ["bad", "basic", "react", "self_reflection", "react_self_reflection"];
    for (const key of required) {
      assert.ok(PROMPTS[key], `Missing prompt: ${key}`);
      assert.strictEqual(typeof PROMPTS[key]?.systemPrompt, "string");
      assert.ok(
        PROMPTS[key]?.systemPrompt.includes("PREDICTED_LABEL"),
        `${key} must include PREDICTED_LABEL`
      );
    }
  });
});
