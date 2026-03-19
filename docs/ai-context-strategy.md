# AI Context Strategy

This document describes the AI context architecture for ai-architect-6-tasks and how to keep it in sync across tools.

---

## Layer Model

```
┌─────────────────────────────────────────────────────────────────┐
│  Root AGENTS.md (compact, index-oriented)                       │
│  - Project overview, repo map, commands, global boundaries       │
│  - Skills index + triggers                                       │
│  - Links to nested AGENTS.md                                     │
└────────────────────────────┬────────────────────────────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        ▼                    ▼                    ▼
┌─────────────────────────┐   ┌───────────────┐   ┌───────────────────────┐
│ specialty-classification│   │ (future       │   │ (future modules)       │
│ -reasoning/ AGENTS.md   │   │  modules)     │   │ AGENTS.md              │
└───────────┬─────────────┘   └───────────────┘   └───────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────────────────────────┐
│  .claude/skills/**/SKILL.md (single source of truth)             │
│  - core-architecture, domain-modeling, code-style,               │
│    testing, prompt-engineering                                   │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│  Optional adapters (Cursor, Claude Code, MCP, etc.)               │
│  - Read .claude/skills directly OR transform for tool-specific   │
│    config                                                        │
└─────────────────────────────────────────────────────────────────┘
```

---

## How Module and Domain Analysis Feeds In

The structure was designed from the repository analysis:

1. **Modules:** `specialty-classification-reasoning` is the main application. Flat structure: edge (CLI), core (evaluator, types), config (prompts), infra (loader, reporter), integration (meta).
2. **Domain models:** `MedicalCase`, `EvalResult`, `EvalSummary`, `PromptVariant` — all owned by specialty-classification-reasoning.
3. **Relationships:** CLI orchestrates; evaluator depends on loader and prompts; reporter consumes summaries. No circular deps.
4. **Skills:** Aligned with these boundaries — e.g. `domain-modeling` for types/evaluator, `prompt-engineering` for prompts/meta.

---

## Adding New Skills

1. Create `.claude/skills/<skill-name>/SKILL.md`.
2. Include: Description, When to use, Instructions, Boundaries.
3. Add to Skills Index in root `AGENTS.md`.
4. Add explicit triggers (when the agent should load which skill).
5. Link from relevant nested `AGENTS.md` if module-specific.

---

## Updating Existing Skills

1. Edit `.claude/skills/<skill-name>/SKILL.md` directly.
2. Update root `AGENTS.md` Skills Index if name/triggers change.
3. Ensure Boundaries remain clear and enforceable.

---

## Keeping in Sync Across Tools

- **Canonical source:** `.claude/skills/**/SKILL.md` is the single source of truth.
- **Adapters:** Cursor rules, Claude Code config, or MCP servers should either:
  - Read these files directly, or
  - Generate tool-specific config by transforming `.claude/skills`.
- **AGENTS.md:** Root and nested files are human- and agent-readable. Keep root ≤150 lines; nested files <2–4 KB each.
- **When adding modules:** Create nested `AGENTS.md` only at major boundaries. Update root repo map and Module Guidance section.
