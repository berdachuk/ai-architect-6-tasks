# AI Context — ai-architect-6-tasks

**Purpose:** Repository for AI Architect #6 tasks. Main project: `specialty-classification-reasoning` — a CLI for testing and comparing ReAct/self-reflection prompts on medical specialty classification. **DocuRAG** (Java / Spring Modulith RAG, **HF corpus + PDF ingestion**) lives in **`docu-rag/`** — see **`docu-rag/AGENTS.md`**, **`docs/DocuRAG-PRD.md`**, and **`docu-rag/data/pdf-demo/README.md`**.

**Stack:** TypeScript, Node.js (ESM), OpenAI-compatible API (Ollama/OpenAI); DocuRAG uses Java 21, Spring Boot, PostgreSQL + pgvector (see PRD).

---

## Repo Map

```
.
├── AGENTS.md                    ← you are here
├── specialty-classification-reasoning/  ← main application
│   ├── AGENTS.md                ← module guidance
│   ├── src/
│   │   ├── index.ts             # CLI entry
│   │   ├── loader.ts            # CSV → MedicalCase
│   │   ├── prompts.ts           # Prompt variants + label normalization
│   │   ├── evaluator.ts         # Run case, compute metrics
│   │   ├── meta.ts              # Meta-prompting
│   │   ├── reporter.ts          # Print, save, compare
│   │   └── types.ts             # Domain types
│   ├── data/                    # CSV datasets
│   └── results/                 # JSON outputs
├── docu-rag/                    ← DocuRAG (Java); AGENTS.md + .claude/skills/
├── docu-rag-parent/             ← Maven reactor: docu-rag + docu-rag-e2e
├── docu-rag-e2e/                ← Cucumber + Playwright E2E (OpenAPI client)
├── scripts/                     ← e.g. full-build-and-e2e.sh / .ps1 (--teardown-volumes)
├── .claude/skills/              ← repo-wide skills (TS / shared)
├── .cursor/rules/               ← Cursor rules (e.g. dependency-versions)
└── docs/
    ├── DocuRAG-PRD.md           ← DocuRAG product spec
    └── ai-context-strategy.md   ← context architecture
```

---

## Architecture (High-Level)

| Layer        | Modules                    | Responsibility                          |
|-------------|----------------------------|-----------------------------------------|
| **Edge**    | `index.ts`                 | CLI, command orchestration               |
| **Core**    | `evaluator`, `types`       | Evaluation logic, domain models          |
| **Config**  | `prompts`                  | Prompt variants, label normalization     |
| **Infra**   | `loader`, `reporter`       | Data I/O, output                         |
| **Integration** | `meta`                 | LLM meta-prompting                       |

**Domain models:** `MedicalCase`, `EvalResult`, `EvalSummary`, `PromptVariant` (see `specialty-classification-reasoning/src/types.ts`).

---

## Commands

| Command                                              | Location                              | Purpose                                     |
|------------------------------------------------------|---------------------------------------|---------------------------------------------|
| `npm run dev`                                        | `specialty-classification-reasoning/` | Run CLI (list, eval, single, compare, meta) |
| `npm run build`                                      | `specialty-classification-reasoning/` | Compile TypeScript                          |
| `npm run dev -- eval -p react_self_reflection -n 20` | —                                     | Evaluate prompt                             |
| `npm run dev -- compare -n 20`                       | —                                     | Compare all prompts                         |

---

## Project-wide Rules

- **TypeScript typization:** Use explicit types for function parameters, return values, and variables where inference is unclear. No `any` without justification. See `.claude/skills/code-style/SKILL.md`.
- **Testing:** Use mock LLM responses in tests when possible; avoid real API calls. See `.claude/skills/testing/SKILL.md`.
- **Dependency versions:** Prefer **latest stable** library versions compatible with the project BOM / parent (`package.json`, `pom.xml`). Upgrade via official BOMs where applicable (e.g. Spring Boot, Spring Modulith, Spring AI). If a **PRD or spec pins a version**, follow the spec until it is explicitly changed. See `.cursor/rules/dependency-versions.mdc`.

---

## Global Boundaries

- **✅** Modify `specialty-classification-reasoning` source, prompts, evaluator, reporter.
- **⚠️** Add new prompt variants via `prompts.ts`; keep `PREDICTED_LABEL:` contract.
- **🚫** Do not change `PREDICTED_LABEL:` output format without updating evaluator regex and PRD.
- **🚫** Do not add Web UI, real-time API, or fine-tuning without explicit approval.

---

## Skills Index

| Skill              | Path                                         | When to load                            |
|--------------------|----------------------------------------------|-----------------------------------------|
| core-architecture  | `.claude/skills/core-architecture/SKILL.md`  | Understanding structure, adding modules |
| domain-modeling    | `.claude/skills/domain-modeling/SKILL.md`    | Changing types, evaluation logic        |
| code-style         | `.claude/skills/code-style/SKILL.md`         | Writing/refactoring TypeScript          |
| testing            | `.claude/skills/testing/SKILL.md`            | Adding or running tests                 |
| prompt-engineering | `.claude/skills/prompt-engineering/SKILL.md` | Adding prompts, meta-prompting          |

---

## Module Guidance

- **specialty-classification-reasoning:** See `specialty-classification-reasoning/AGENTS.md` for module-specific conventions, commands, and constraints.

---

## Links

- PRD: `specialty-classification-reasoning/PRD.md`
- Context strategy: `docs/ai-context-strategy.md`
