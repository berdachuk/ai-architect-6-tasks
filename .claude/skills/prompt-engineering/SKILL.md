# Prompt Engineering

## Description

Guides adding and modifying prompt variants, meta-prompting, and output contracts for medical specialty classification.

## When to use

- Adding a new prompt variant
- Modifying existing prompts
- Changing meta-prompting behavior
- Debugging label extraction

## Instructions

1. **Adding a prompt:** Add to `PROMPTS` in `prompts.ts`. Include `name`, `description`, `systemPrompt`. All prompts must end with instruction for `PREDICTED_LABEL: <snake_case>`.
2. **Output contract:** Model output must contain `PREDICTED_LABEL: <medical_specialty_in_snake_case>`. Evaluator parses with regex; normalization applied via `normalizeLabel`.
3. **Label normalization:** Add variants to `SPECIALTY_NORMALIZATION` when gold labels differ (e.g. "cardiovascular / pulmonary" → "cardiovascular_pulmonary").
4. **Meta-prompting:** `meta.ts` uses a fixed system prompt. User content includes current prompt. Improved prompt must still produce `PREDICTED_LABEL:`.
5. **ReAct pattern:** Thought → Action → Observation → Answer. Self-reflection: answer → critical review → final.

## Boundaries

- Must not remove `PREDICTED_LABEL:` requirement from any prompt
- Must not change meta system prompt without testing delta measurement
- Must not add prompts that bypass label normalization
