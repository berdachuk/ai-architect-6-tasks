# DocuRAG Agent Guide

**Welcome.** Start here for the DocuRAG Java application. The canonical product spec is **[`docs/DocuRAG-PRD.md`](../docs/DocuRAG-PRD.md)** (repository root).

**Agent skills for this project:** [`.claude/skills/`](.claude/skills/index.md) — adapted from the ExpertMatch (`aist-expertmatch`) skill set for DocuRAG conventions.

## Quick start

| I want to… | Read this | Time |
|------------|-----------|------|
| Understand scope and requirements | [`docs/DocuRAG-PRD.md`](../docs/DocuRAG-PRD.md) | 15 min |
| Plan work and milestones (WBS) | [`docs/DocuRAG-IMPLEMENTATION-PLAN-WBS.md`](../docs/DocuRAG-IMPLEMENTATION-PLAN-WBS.md) | 10 min |
| Module boundaries and Modulith | [`.claude/skills/core-architecture/SKILL.md`](.claude/skills/core-architecture/SKILL.md) | 5 min |
| Domain entities (documents, chunks, eval) | [`.claude/skills/domain-modeling/SKILL.md`](.claude/skills/domain-modeling/SKILL.md) | 5 min |
| JDBC / SQL / repositories | [`.claude/skills/repository-design/SKILL.md`](.claude/skills/repository-design/SKILL.md) | 3 min |
| Tests (Testcontainers, mock LLM) | [`.claude/skills/testing/SKILL.md`](.claude/skills/testing/SKILL.md) | 5 min |
| Spring AI / Ollama-style config | [`.claude/skills/ai-provider/SKILL.md`](.claude/skills/ai-provider/SKILL.md) | 3 min |
| Add a Modulith module | [`.claude/skills/create-module/SKILL.md`](.claude/skills/create-module/SKILL.md) | 5 min |
| Add REST / Thymeleaf entrypoints | [`.claude/skills/add-api-endpoint/SKILL.md`](.claude/skills/add-api-endpoint/SKILL.md) | 5 min |
| Build & verify | [`.claude/skills/build-test/SKILL.md`](.claude/skills/build-test/SKILL.md) | 2 min |
| Local run (Docker DB + manual test) | [`docs/DocuRAG-DEVELOPER-GUIDE.md`](../docs/DocuRAG-DEVELOPER-GUIDE.md) | 5 min |
| Skill index | [`.claude/skills/index.md`](.claude/skills/index.md) | 1 min |

## Dependency versions (Maven)

- Prefer **latest stable** releases that remain compatible with **Spring Boot** (parent POM), **Spring Modulith BOM**, **Spring AI BOM**, and **Testcontainers BOM** (or versions imported there). Bump the BOM/parent first when upgrading the stack.
- A **PRD-pinned** Spring AI / Boot line overrides ad-hoc “newest on Central” until `docs/DocuRAG-PRD.md` is updated.
- After upgrades, run **`mvn verify`**.

---

## Quick commands (once `pom.xml` exists)

```bash
mvn clean install
mvn verify                 # unit + integration + Modulith (Docker expected for IT)
mvn test                   # unit tests; IT may be skipped per profile
mvn spring-boot:run
```

## What is DocuRAG?

- **English medical document RAG:** ingest **Hugging Face corpus exports** and **supplementary open medical PDFs** (PDFBox), chunk, embed (`nomic-embed-text`), retrieve, answer with Spring AI (e.g. Gemma via Ollama-compatible API). See [`data/pdf-demo/README.md`](data/pdf-demo/README.md).
- **Spring Modulith** modular monolith under **`com.berdachuk.docurag.*`** with `@ApplicationModule` and **`*.api`** packages (ExpertMatch-style).
- **PostgreSQL + pgvector**; **JDBC only** (no JPA).
- **MongoDB-compatible string IDs** (`IdGenerator`-style 24 hex ObjectIds) per PRD.
- **Integration tests:** Testcontainers full flow; **mock `ChatModel` / `EmbeddingModel`** (no real LLM in default CI).

## Module overview (PRD)

| Module | Role |
|--------|------|
| `core` | Config, `DocuRagAiConfiguration`, `IdGenerator`, shared utilities (**OPEN** if needed) |
| `documents` | Ingestion (**structured + PDF**), source documents |
| `chunking` | Chunking |
| `vector` | Embeddings + vector persistence |
| `retrieval` | Semantic search (no generative LLM) |
| `llm` | Chat, RAG advisors, prompts |
| `extraction` | Structured extraction for charts/graph |
| `visualization` | Chart/graph DTOs |
| `evaluation` | Eval datasets, metrics |
| `web` | REST + Thymeleaf (**OPEN** for demo wiring) |

Nested **`AGENTS.md`** under each module may be added after the first code drop.

## Core principles

1. **Modulith boundaries** — Only import other modules’ **`api`** packages; respect `allowedDependencies` in `package-info.java`.
2. **Ownership** — `documents` owns source rows; `vector` owns embedding writes; `llm` owns generative calls; `retrieval` owns search.
3. **Interfaces** — Services and repositories: interface + implementation; inject interfaces.
4. **TDD** — Prefer tests first for non-trivial logic.
5. **JDBC + SQL** — Explicit SQL (files or constants), row mappers; no Spring Data JPA.
6. **AI in tests / E2E** — Real AI config `@Profile("!test & !e2e")`; `test` and `e2e` profiles use stub `TestAIConfig` (no `DocuRagAiConfiguration` beans).
7. **Skills** — Keep **`.claude/skills/`** aligned with PRD when behavior changes.

## Agent workflow

**New feature**

1. Read the relevant skill and the PRD section (FR / NFR).
2. Confirm owning module and `allowedDependencies`.
3. Add or extend tests (unit or Testcontainers IT with mocked AI).
4. Implement; run `mvn verify` when the project is bootstrapped.

**Do not**

- Bypass Modulith boundaries or import internal `impl` types from other modules.
- Call real LLM/embedding APIs in default automated tests.
- Use UUID primary keys for app entities (use ObjectId-style strings per PRD).

## Repo context

This folder **`docu-rag/`** lives inside **`ai-architect-6-tasks`**. The parent repo also contains **`specialty-classification-reasoning`** (TypeScript); do not mix conventions across projects.

## See also

- [`.claude/skills/index.md`](.claude/skills/index.md)
- [`../docs/DocuRAG-PRD.md`](../docs/DocuRAG-PRD.md)
- [`../docs/ai-context-strategy.md`](../docs/ai-context-strategy.md) (parent repo context strategy)

**Last updated:** 2026-04-05
