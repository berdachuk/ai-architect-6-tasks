# specialty-classification-reasoning

A CLI tool for testing and comparing **ReAct / Self-Reflection prompts** on the
[hpe-ai/medical-cases-classification-tutorial](https://huggingface.co/datasets/hpe-ai/medical-cases-classification-tutorial) dataset.

## Setup

```bash
npm install
cp .env.example .env
# Edit .env with your Ollama/OpenAI settings
```

## Dataset

Place CSV files in the `data/` directory:

```
data/
  medical_cases_train.csv       ← used by default
  medical_cases_validation.csv
  medical_cases_test.csv
```

Download from: https://huggingface.co/datasets/hpe-ai/medical-cases-classification-tutorial/tree/main

## Commands

### List all available prompts
```bash
npm run dev -- list
```

### Test a single case interactively
```bash
# Case #0 with the best combined prompt
npm run dev -- single --prompt react_self_reflection --index 0

# Case #5 with the bad baseline
npm run dev -- single --prompt bad --index 5
```

### Evaluate a prompt on N cases
```bash
# Evaluate best prompt on 20 cases (default)
npm run dev -- eval --prompt react_self_reflection --limit 20

# Evaluate with full model output printed
npm run dev -- eval --prompt react --limit 10 --verbose

# Save results to results/ folder
npm run dev -- eval --prompt self_reflection --save
```

### Compare ALL prompt variants head-to-head
```bash
# Runs all 5 prompts and prints a ranked table
npm run dev -- compare --limit 20
```

### Meta-prompting: let the LLM improve a prompt, then test it
```bash
# Improve the bad baseline and measure delta
npm run dev -- meta --prompt bad --limit 10

# Improve the basic prompt
npm run dev -- meta --prompt basic --limit 10
```

## Prompt Variants

| Variant              | Description                                    |
|----------------------|------------------------------------------------|
| `bad`                | ❌ No structure, no reasoning (baseline)       |
| `basic`              | ⚡ Role + format, no reflection               |
| `react`              | 🔁 ReAct: Thought/Action/Observation/Answer   |
| `self_reflection`    | 🪞 Answer then critically reflect              |
| `react_self_reflection` | 🏆 Full ReAct + self-reflection (best)     |

## How quality is measured

- **Gold label**: `medical_specialty` column from the dataset  
- **Predicted label**: parsed from `PREDICTED_LABEL: <label>` in model output  
- **Accuracy**: `correct / total` across all evaluated cases  
- **Per-specialty breakdown**: see how each prompt handles different specialties  
- Results are saved as JSON in `results/` when `--save` is used

## Example workflow (for the assignment)

```bash
# 1. See the bad prompt fail
npm run dev -- eval --prompt bad --limit 10 --verbose --save

# 2. See the ReAct prompt improve
npm run dev -- eval --prompt react --limit 10 --save

# 3. Use meta-prompting to auto-improve the bad prompt
npm run dev -- meta --prompt bad --limit 10

# 4. Run full comparison to rank all prompts (saves automatically)
npm run dev -- compare --limit 20
```
