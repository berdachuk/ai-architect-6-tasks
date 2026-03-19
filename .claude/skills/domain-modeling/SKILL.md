# Domain Modeling

## Description

Guides changes to domain entities, evaluation logic, and invariants. Covers `MedicalCase`, `EvalResult`, `EvalSummary`, `PromptVariant` and the evaluation pipeline.

## When to use

- Adding or changing types in `types.ts`
- Modifying evaluation logic in `evaluator.ts`
- Changing label parsing or normalization
- Adding new metrics or result fields

## Instructions

1. **MedicalCase:** Represents one CSV row. Fields: `description`, `transcription`, `sample_name`, `medical_specialty`, `keywords`. Do not add fields that duplicate CSV columns.
2. **EvalResult:** One evaluation run. Must include `goldLabel`, `predictedLabel`, `isCorrect`, `modelOutput`. `extractPredictedLabel` uses regex `PREDICTED_LABEL:\s*([a-z0-9_/\s]+)`.
3. **EvalSummary:** Aggregates results. `bySpecialty` is keyed by gold label. Do not change aggregation logic without updating reporter.
4. **Label normalization:** Use `normalizeLabel()` from `prompts.ts` for both gold and predicted. Add new mappings to `SPECIALTY_NORMALIZATION` when needed.

## Boundaries

- Must not change the `PREDICTED_LABEL:` output contract without updating evaluator regex and PRD
- Must not move `normalizeLabel` or `SPECIALTY_NORMALIZATION` out of `prompts.ts` without updating evaluator
- Must not add domain logic to loader or reporter (they are I/O-only)
