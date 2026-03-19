# Testing

## Description

How to add and run tests for specialty-classification-reasoning. Covers unit tests for evaluator, loader, prompts, and reporter.

## When to use

- Adding new tests
- Running the test suite
- Deciding what to test

## Instructions

1. **Test framework:** Use a standard Node.js test runner (e.g. `node:test`, Vitest, or Jest). Add to `package.json` scripts.
2. **What to test:**
   - `extractPredictedLabel` with various model outputs (valid, missing, malformed)
   - `normalizeLabel` with edge cases (spaces, slashes, unknown labels)
   - `computeSummary` with known result sets
   - `deterministicShuffle` (loader) for reproducibility
3. **Mocking:** Use mock LLM responses in tests when possible. Mock the OpenAI client for `runCase` and `runMetaPrompting`; use fixture strings for model output (e.g. `"THOUGHT: ... PREDICTED_LABEL: neurology"`). Use fixtures for `MedicalCase` and `EvalResult`. No real API calls in tests.
4. **Good tests:** Isolated, deterministic, fast. No real API calls in CI.

## Boundaries

- Must not add tests that require live API keys or network
- Must not test implementation details of third-party libs
- Must not skip tests for critical paths (evaluator, label parsing)
