# Core Architecture

## Description

Helps understand and maintain the system structure, module boundaries, and relationships in the ai-architect-6-tasks repository. Covers the specialty-classification-reasoning application and its layers.

## When to use

- Understanding how modules depend on each other
- Adding a new module or file
- Refactoring across multiple files
- Explaining the architecture to others

## Instructions

1. **Layer model:** Edge (CLI) → Core (evaluator, types) → Config (prompts) → Infra (loader, reporter) → Integration (meta).
2. **Dependencies:** `index.ts` orchestrates; evaluator depends on loader (`getCaseText`), prompts (`normalizeLabel`); reporter consumes `EvalSummary`.
3. **Adding a module:** Place in `specialty-classification-reasoning/src/`, add to `index.ts` if it's a command or orchestration concern.
4. **Do not:** Create circular dependencies; put domain types in `types.ts`; keep loader/reporter as I/O-only.

## Boundaries

- Must not introduce new top-level packages without explicit approval
- Must not change the CLI command structure without updating README and PRD
- Must not move domain types outside `types.ts` without updating all imports
