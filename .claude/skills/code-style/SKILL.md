# Code Style

## Description

Conventions for TypeScript/Node.js code in specialty-classification-reasoning. Ensures idiomatic, consistent code.

## When to use

- Writing new code or refactoring
- Adding imports or exports
- Choosing naming or patterns

## Instructions

1. **Module system:** ESM only. Use `import`/`export`, `.js` extensions in imports (e.g. `./loader.js`).
2. **TypeScript typization:** Use explicit types for function parameters, return values, and variables where inference is unclear. Prefer `type` over `interface`. Use `strict: true`. No `any` without justification. Avoid untyped function parameters or implicit `any`.
3. **Naming:** camelCase for functions/vars; PascalCase for types. Files: kebab-case or descriptive (e.g. `loader.ts`, `prompts.ts`).
4. **Imports:** Use `import type` for type-only imports. Group: node builtins, external deps, local modules.
5. **Async:** Use `async/await`. Handle errors explicitly where needed.
6. **Examples:**
   - `export function loadCases(...): MedicalCase[]`
   - `import type { MedicalCase } from "./types.js";`

## Dependencies (npm)

- When adding or upgrading packages, prefer **current stable** versions compatible with Node and the rest of the repo; run `npm run build` after changes. Repository-wide guidance: root `AGENTS.md` and `.cursor/rules/dependency-versions.mdc`.

## Boundaries

- Must not introduce CommonJS (`require`) or mixed module systems
- Must not disable strict mode or skipLibCheck without approval
- Must not add new dependencies without updating package.json and README
