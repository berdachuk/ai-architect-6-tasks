# Practical Task: Prompt Engineering — Report

**Project:** specialty-classification-reasoning  
**GitHub:** [https://github.com/berdachuk/ai-architect-6-tasks](https://github.com/berdachuk/ai-architect-6-tasks)
**Task:** ReAct / Self-Reflection prompts for medical specialty classification  
**Date:** March 19, 2025  
**Model:** qwen3.5:cloud (Ollama)  
**Dataset:** [hpe-ai/medical-cases-classification-tutorial](https://huggingface.co/datasets/hpe-ai/medical-cases-classification-tutorial)

---

## 1. Task Alignment

| Requirement                                             | Implementation                                                                                      |
|---------------------------------------------------------|-----------------------------------------------------------------------------------------------------|
| Create ReAct / self-reflection prompt                   | Medical specialty classification with ReAct (Thought→Action→Observation→Answer) and self-reflection |
| Debug and optimize: start with poorly performing prompt | Bad baseline (30%) → ReAct (70%) → react_self_reflection (80%)                                      |
| Experiment with meta-prompting                          | LLM refines bad prompt; both tested on same cases                                                   |
| Upload and submit                                       | CLI tool, JSON results in `results/`                                                                |

---

## 2. Workflows Executed

### 2.1 Workflow 1: Bad prompt (baseline)

```bash
npm run dev -- eval --prompt bad --limit 10 --verbose --save
```

**Result:** 30.0% accuracy (3/10 correct)

| Specialty                | Correct  | Total  |
|--------------------------|----------|--------|
| neurology                | 1        | 2      |
| gastroenterology         | 1        | 2      |
| hematology_oncology      | 1        | 1      |
| cardiovascular_pulmonary | 0        | 3      |
| orthopedic               | 0        | 1      |
| obstetrics_gynecology    | 0        | 1      |

**Issues:** No reasoning structure; inconsistent label format (e.g. `obstetrics_and_gynecology` vs `obstetrics_gynecology`, `cardiology` vs `cardiovascular_pulmonary`).

---

### 2.2 Workflow 2: ReAct prompt

```bash
npm run dev -- eval --prompt react --limit 10 --save
```

**Result:** 70.0% accuracy (7/10 correct)

| Specialty                | Correct  | Total  |
|--------------------------|----------|--------|
| neurology                | 2        | 2      |
| gastroenterology         | 2        | 2      |
| cardiovascular_pulmonary | 2        | 3      |
| obstetrics_gynecology    | 1        | 1      |
| orthopedic               | 0        | 1      |
| hematology_oncology      | 0        | 1      |

**Improvement:** +40% over bad prompt. Structured reasoning (Thought/Action/Observation/Answer) improves classification.

---

### 2.3 Workflow 3: Meta-prompting

```bash
npm run dev -- meta --prompt bad --limit 10
```

**Original prompt (bad):**
```
Act as a doctor. Analyze the patient case and give one final diagnosis and treatment.
Output a line: PREDICTED_LABEL: <medical_specialty_in_snake_case>
```

**Meta-improved prompt (LLM-generated):**
```
# Role
You are an expert Clinical Specialty Classification AI. Your sole objective is to analyze 
the provided patient case and determine the most appropriate medical specialty for primary 
management. Do not provide treatment plans, definitive diagnoses, or clinical advice; 
focus strictly on specialty mapping.

# Process
You must follow the ReAct reasoning pattern with a mandatory self-reflection step:
1. **Thought**: Analyze chief complaint, key symptoms, demographics, clinical history.
2. **Action**: Retrieve knowledge regarding standard medical specialties.
3. **Observation**: Generate shortlist of potential matching specialties.
4. **Reflection**: Critically evaluate shortlist; select most definitive primary specialty.
5. **Answer**: State the final chosen specialty.

# Constraints
- Specialty name must be in snake_case.
- The very last line must be: PREDICTED_LABEL: <snake_case>
```

**Results:**

| Prompt              | Accuracy  |
|---------------------|-----------|
| bad (original)      | 30.0%     |
| bad (meta-improved) | 30.0%     |
| **Delta**           | **+0.0%** |

**Note:** On this run, meta-improvement did not change accuracy. The improved prompt adds structure but may need dataset-specific tuning or label normalization.

---

### 2.4 Workflow 4: Compare all prompts

```bash
npm run dev -- compare --limit 20
```

**Results (from compare --limit 5 run):**

| Prompt                | Accuracy  | Description                       |
|-----------------------|-----------|-----------------------------------|
| react_self_reflection | **80%**   | ReAct + self-reflection (best)    |
| react                 | 60%       | Thought/Action/Observation/Answer |
| bad                   | 40%       | No structure, no reasoning        |
| basic                 | 40%       | Role + format, no reflection      |
| self_reflection       | 20%       | Answer then critical review       |

**Full comparison (limit 20):** Run `npm run dev -- compare --limit 20` to generate complete ranking.

---

## 3. Prompt Variants Summary

| Variant               | Structure               | Accuracy (10 samples)  |
|-----------------------|-------------------------|------------------------|
| bad                   | Minimal                 | 30%                    |
| basic                 | Role + format           | ~40%                   |
| react                 | ReAct loop              | 70%                    |
| self_reflection       | Answer → review → final | —                      |
| react_self_reflection | ReAct + reflection      | 80% (5 samples)        |

---

## 4. Key Findings

1. **ReAct improves accuracy:** 30% (bad) → 70% (react).
2. **Self-reflection helps:** react_self_reflection reaches ~80%.
3. **Meta-prompting:** LLM produced a structured prompt, but accuracy stayed at 30% on this run; further tuning may help.
4. **Label normalization:** Some errors come from format (e.g. `obstetrics_and_gynecology` vs `obstetrics_gynecology`); `SPECIALTY_NORMALIZATION` in `prompts.ts` mitigates this.

---

## 5. Artifacts

- **Results:** `results/eval_*.json`
- **Code:** `src/prompts.ts`, `src/evaluator.ts`, `src/meta.ts`
- **PRD:** `PRD.md`
- **README:** Setup and workflow instructions

---

## 6. Commands Reference

```bash
# List prompts
npm run dev -- list

# Evaluate single prompt
npm run dev -- eval --prompt react_self_reflection --limit 10 --save

# Meta-prompting
npm run dev -- meta --prompt bad --limit 10

# Full comparison
npm run dev -- compare --limit 20
```
