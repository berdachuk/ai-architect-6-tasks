# specialty-classification-reasoning — Module Guidance

**Purpose:** CLI for testing and comparing ReAct/self-reflection prompts on the medical cases classification dataset.

**Owned domain models:** `MedicalCase`, `EvalResult`, `EvalSummary`, `PromptVariant` (in `src/types.ts`).

---

## Module Responsibilities

| File | Responsibility |
|------|----------------|
| `index.ts` | CLI commands: `list`, `eval`, `single`, `compare`, `meta` |
| `loader.ts` | Load CSV, deterministic shuffle, map to `MedicalCase` |
| `prompts.ts` | Five prompt variants + `SPECIALTY_NORMALIZATION` |
| `evaluator.ts` | `runCase`, `extractPredictedLabel`, `computeSummary` |
| `meta.ts` | `runMetaPrompting`: LLM improves prompt text |
| `reporter.ts` | `printSummary`, `saveResults`, `compareResults` |
| `types.ts` | Shared types |

---

## Module-Specific Commands

```bash
npm run dev -- list
npm run dev -- single -p react_self_reflection -i 0
npm run dev -- eval -p react -n 20 -s
npm run dev -- compare -n 20
npm run dev -- meta -p bad -n 10
```

---

## Constraints & Boundaries

1. **Output contract:** All prompts must produce `PREDICTED_LABEL: <snake_case>`. Evaluator uses regex in `evaluator.ts`.
2. **Label normalization:** Use `normalizeLabel()` from `prompts.ts` for gold vs predicted comparison.
3. **Determinism:** Shuffle seed 42, `temperature: 0` for eval, `temperature: 0.2` for meta.
4. **Data:** CSV columns: `description`, `transcription`, `sample_name`, `medical_specialty`, `keywords`.

---

## Relevant Skills

- `.claude/skills/domain-modeling/SKILL.md` — when changing types or evaluation logic
- `.claude/skills/prompt-engineering/SKILL.md` — when adding prompts or meta-prompting
- `.claude/skills/code-style/SKILL.md` — when writing/refactoring code
