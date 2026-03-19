# Product Requirements Document (PRD)

## Medical Cases Prompt Engineering — ReAct & Self-Reflection

**Version:** 1.0  
**Date:** March 19, 2025  
**Project:** specialty-classification-reasoning

---

## 1. Executive Summary

This project implements a **Practical Task: Prompt Engineering** focused on ReAct and self-reflection techniques. It provides a CLI tool to test, compare, and iteratively improve prompts for **medical specialty classification** using the [hpe-ai/medical-cases-classification-tutorial](https://huggingface.co/datasets/hpe-ai/medical-cases-classification-tutorial) dataset.

The solution demonstrates:
- **ReAct prompting** (Thought → Action → Observation → Answer)
- **Self-reflection prompting** (answer, then critically review)
- **Debug & optimize** workflow (bad baseline → refined prompts)
- **Meta-prompting** (LLM improves prompts automatically)

---

## 2. Original Task Alignment

| Requirement                                                | Implementation                                                                                |
|------------------------------------------------------------|-----------------------------------------------------------------------------------------------|
| Create ReAct / self-reflection prompt on any topic         | Medical specialty classification from clinical notes                                          |
| Debug and optimize: start with poorly performing prompt    | `bad` prompt (no structure) → `basic` → `react` → `self_reflection` → `react_self_reflection` |
| Experiment with meta-prompting                             | `meta` command: LLM refines a prompt, then both are tested and delta reported                 |
| Upload to Answer block and Submit                          | CLI outputs, JSON results in `results/` for submission                                        |
| Align with acceptance criteria & Run owner recommendations | See §5                                                                                        |

---

## 3. Problem Statement

**Goal:** Classify medical cases (clinical transcriptions) into the correct `medical_specialty` label.

**Challenges:**
- Clinical notes are long, noisy, and mention multiple organ systems
- Many specialties overlap (e.g., cardiovascular vs pulmonary)
- Unstructured prompts lead to inconsistent output format and lower accuracy
- Manual prompt refinement is time-consuming

**Solution:** A structured prompt evolution pipeline with measurable accuracy and meta-prompting support.

---

## 4. Product Scope

### 4.1 In Scope

- CLI for evaluating prompts on medical cases dataset
- Five prompt variants: `bad`, `basic`, `react`, `self_reflection`, `react_self_reflection`
- Meta-prompting: LLM improves a prompt, then both are evaluated
- Accuracy metrics: overall + per-specialty breakdown
- JSON export for submission and comparison
- Support for Ollama (local) and OpenAI-compatible APIs

### 4.2 Out of Scope

- Web UI
- Real-time inference API
- Multi-turn conversation
- Fine-tuning models
- Custom dataset creation

---

## 5. Acceptance Criteria

### 5.1 Functional

| ID   | Criterion                                                             | Status  |
|------|-----------------------------------------------------------------------|---------|
| AC-1 | ReAct prompt implemented with Thought/Action/Observation/Answer       | ✅       |
| AC-2 | Self-reflection prompt implemented (answer → critical review → final) | ✅       |
| AC-3 | Bad baseline prompt for comparison                                    | ✅       |
| AC-4 | Meta-prompting: LLM refines prompt, delta measured                    | ✅       |
| AC-5 | Parsed output: `PREDICTED_LABEL: <snake_case>`                        | ✅       |
| AC-6 | Accuracy computed vs gold labels                                      | ✅       |
| AC-7 | Results exportable to JSON                                            | ✅       |

### 5.2 Non-Functional

| ID   | Criterion                                         |
|------|---------------------------------------------------|
| NF-1 | CLI runs without GUI                              |
| NF-2 | Configurable via `.env` (model, API URL)          |
| NF-3 | Deterministic shuffle for reproducible evaluation |

---

## 6. System Architecture

### 6.1 High-Level Flow

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│  CSV Data   │────▶│   Loader     │────▶│  MedicalCase│
│  (data/)    │     │  (loader.ts) │     │  (types)    │
└─────────────┘     └──────────────┘     └──────┬──────┘
                                                │
┌─────────────┐     ┌──────────────┐             │
│  Prompts   │────▶│  Evaluator   │◀────────────┘
│ (prompts)  │     │ (evaluator)  │
└─────────────┘     └──────┬──────┘
                           │
                           ▼
                ┌──────────────────┐
                │  LLM (Ollama/    │
                │  OpenAI API)     │
                └────────┬─────────┘
                         │
                         ▼
                ┌──────────────────┐     ┌─────────────┐
                │  Reporter        │────▶│  results/   │
                │  (reporter.ts)   │     │  JSON       │
                └──────────────────┘     └─────────────┘
```

### 6.2 Component Overview

| Component     | File               | Responsibility                                              |
|---------------|--------------------|-------------------------------------------------------------|
| **CLI**       | `src/index.ts`     | Commands: `eval`, `single`, `compare`, `meta`, `list`       |
| **Loader**    | `src/loader.ts`    | Load CSV, shuffle, map to `MedicalCase`                     |
| **Prompts**   | `src/prompts.ts`   | Five prompt variants + label normalization                  |
| **Evaluator** | `src/evaluator.ts` | `runCase`, `extractPredictedLabel`, `computeSummary`        |
| **Meta**      | `src/meta.ts`      | `runMetaPrompting`: LLM improves prompt text                |
| **Reporter**  | `src/reporter.ts`  | `printSummary`, `saveResults`, `compareResults`             |
| **Types**     | `src/types.ts`     | `MedicalCase`, `EvalResult`, `EvalSummary`, `PromptVariant` |

---

## 7. Prompt Design

### 7.1 Prompt Variants

| Variant                   | Description                     | Structure                                                          |
|---------------------------|---------------------------------|--------------------------------------------------------------------|
| **bad**                   | Baseline — minimal instructions | Role + output format only                                          |
| **basic**                 | Improved — role + format        | Summary + specialty + `PREDICTED_LABEL`                            |
| **react**                 | ReAct pattern                   | THOUGHT → ACTION → OBSERVATION (×2) → ANSWER                       |
| **self_reflection**       | Self-reflection                 | Step 1: Analysis → Step 2: Critical review → Step 3: Final         |
| **react_self_reflection** | Combined                        | Phase 1: ReAct → Phase 2: Reflection → Phase 3: Final + CONFIDENCE |

### 7.2 Output Contract

All prompts must produce a line:

```
PREDICTED_LABEL: <medical_specialty_in_snake_case>
```

Examples: `cardiovascular_pulmonary`, `orthopedic`, `neurology`, `obstetrics_gynecology`.

### 7.3 Label Normalization

`SPECIALTY_NORMALIZATION` in `prompts.ts` maps variants (e.g. `cardiovascular / pulmonary` → `cardiovascular_pulmonary`) for fair comparison.

---

## 8. Meta-Prompting

### 8.1 Flow

1. User selects a base prompt (e.g. `bad` or `basic`)
2. LLM receives meta-system prompt + current prompt text
3. LLM returns improved prompt (ReAct + self-reflection)
4. Both original and improved prompts are evaluated on N cases
5. Delta (accuracy change) is reported

### 8.2 Meta-System Prompt (Excerpt)

```
You are an expert prompt engineer specializing in clinical AI systems.
Your job is to critically analyze a given LLM prompt and rewrite it to be:
1. More precise and structured
2. Better at extracting the medical specialty classification
3. Include a ReAct reasoning pattern (Thought → Action → Observation → Answer)
4. Include a self-reflection step to catch errors
5. Always produce a PREDICTED_LABEL: <snake_case> line at the end

Return ONLY the improved prompt text, nothing else.
```

---

## 9. Evaluation Methodology

### 9.1 Metrics

- **Accuracy:** `correct / total`
- **Per-specialty:** `correct / total` per gold label
- **Delta (meta):** `accuracy(improved) - accuracy(original)`

### 9.2 Parsing

- Regex: `PREDICTED_LABEL:\s*([a-z0-9_/\s]+)`
- Normalization applied before comparison

### 9.3 Reproducibility

- Deterministic shuffle (seed 42) for consistent case order
- `temperature: 0` for evaluation calls
- `temperature: 0.2` for meta-prompting

---

## 10. User Workflows

### 10.1 Setup

```bash
npm install
cp .env.example .env
# Edit .env with Ollama/OpenAI settings
# Place CSV in data/medical_cases_train.csv
```

### 10.2 Assignment Workflow (README Example)

```bash
# 1. See the bad prompt fail
npm run dev -- eval --prompt bad --limit 10 --verbose

# 2. See the ReAct prompt improve
npm run dev -- eval --prompt react --limit 10

# 3. Use meta-prompting to auto-improve the bad prompt
npm run dev -- meta --prompt bad --limit 10

# 4. Run full comparison to rank all prompts
npm run dev -- compare --limit 20
```

### 10.3 Commands Summary

| Command                                 | Purpose                               |
|-----------------------------------------|---------------------------------------|
| `list`                                  | List available prompt variants        |
| `single -p <prompt> -i <index>`         | Run one case interactively            |
| `eval -p <prompt> -n <limit> [-v] [-s]` | Evaluate prompt, optionally save      |
| `compare -n <limit>`                    | Run all prompts, rank by accuracy     |
| `meta -p <prompt> -n <limit>`           | Improve prompt via LLM, measure delta |

---

## 11. Data & Dependencies

### 11.1 Dataset

- **Source:** [hpe-ai/medical-cases-classification-tutorial](https://huggingface.co/datasets/hpe-ai/medical-cases-classification-tutorial)
- **Format:** CSV with columns: `description`, `transcription`, `sample_name`, `medical_specialty`, `keywords`
- **Location:** `data/medical_cases_train.csv` (default)

### 11.2 Dependencies

| Package     | Purpose                                     |
|-------------|---------------------------------------------|
| `openai`    | Chat completions (Ollama/OpenAI compatible) |
| `commander` | CLI parsing                                 |
| `chalk`     | Colored output                              |
| `csv-parse` | CSV loading                                 |
| `ora`       | Spinner (if used)                           |
| `dotenv`    | Environment config                          |

### 11.3 Environment

| Variable          | Default                     | Description              |
|-------------------|-----------------------------|--------------------------|
| `OLLAMA_BASE_URL` | `http://localhost:11434/v1` | API base URL             |
| `OLLAMA_API_KEY`  | `ollama`                    | API key (Ollama ignores) |
| `OLLAMA_MODEL`    | `qwen3:14b`                 | Model name               |

---

## 12. Deliverables for Submission

1. **Codebase** — All source in `src/`, `package.json`, `tsconfig.json`
2. **README.md** — Setup, commands, workflow
3. **Results** — JSON files in `results/` from `eval --save` or `compare`
4. **PRD.md** — This document

---

## 13. Future Considerations

- **OpenAI fallback:** Use `OPENAI_*` env vars when `OLLAMA_*` not set
- **Validation/test split:** Evaluate on `medical_cases_validation.csv` or `medical_cases_test.csv`
- **Few-shot examples:** Add 1–2 example cases to prompts
- **Chain-of-thought ablation:** Compare ReAct vs CoT-only
- **Prompt versioning:** Track prompt changes with accuracy over time

---

## 14. Appendix: File Structure

```
specialty-classification-reasoning/
├── PRD.md
├── README.md
├── package.json
├── tsconfig.json
├── .env.example
├── data/
│   └── medical_cases_train.csv
├── results/
│   └── eval_<prompt>_<timestamp>.json
└── src/
    ├── index.ts      # CLI entry
    ├── loader.ts     # CSV loading
    ├── prompts.ts    # Prompt variants
    ├── evaluator.ts  # Run case, compute metrics
    ├── meta.ts       # Meta-prompting
    ├── reporter.ts  # Print, save, compare
    └── types.ts      # TypeScript types
```
