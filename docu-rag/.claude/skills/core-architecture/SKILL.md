---
name: core-architecture
description: DocuRAG Spring Modulith layout, module boundaries, and allowedDependencies. Use when planning features or
  verifying imports.
---

# DocuRAG Core Architecture

DocuRAG is a **Spring Boot modular monolith** using **Spring Modulith** (`@ApplicationModule` on `package-info.java`). Package root: **`com.berdachuk.docurag`**.

**Source of truth:** [`docs/DocuRAG-PRD.md`](../../../../docs/DocuRAG-PRD.md) (repository root).

## When to use

- Choosing which module owns a feature
- Adding `allowedDependencies` or a new module
- Debugging illegal cross-module imports (`mvn verify` / `@ApplicationModuleTest`)

## Layers (conceptual)

```
Thymeleaf + REST (web)
        ↓
llm (ChatClient, RAG advisors) ← retrieval (vector search only)
        ↑                           ↑
   extraction, evaluation    vector → chunking → documents
        ↓
   PostgreSQL + pgvector (JDBC)
```

## Application modules (PRD)

| Module id | Package | Owns |
|-----------|---------|------|
| `core` | `...docurag.core` | Shared config, `DocuRagAiConfiguration`, `IdGenerator`, JDBC helpers; often **OPEN** |
| `documents` | `...docurag.documents` | Source document ingest (**structured + PDF**), `source_document` |
| `chunking` | `...docurag.chunking` | Chunking, chunk rows |
| `vector` | `...docurag.vector` | `EmbeddingModel` usage for indexing, pgvector writes |
| `retrieval` | `...docurag.retrieval` | Similarity search, snippets (no generative LLM) |
| `llm` | `...docurag.llm` | Prompts, `QuestionAnswerAdvisor`, grounded answers |
| `extraction` | `...docurag.extraction` | Structured extraction for viz |
| `visualization` | `...docurag.visualization` | Chart/graph DTOs |
| `evaluation` | `...docurag.evaluation` | Eval runs, metrics |
| `web` | `...docurag.web` | Controllers; **OPEN** or wide deps for demo |

## Dependency rules

- Other modules may import only **`com.berdachuk.docurag.<module>.api.*`** (and allowed module roots per Modulith).
- Do **not** import `...impl...` or internal repository types from another module.
- Declare **`allowedDependencies`** using **module ids** (e.g. `"core"`, `"documents"`).

**Initial DAG (adjust if PRD changes):**

- `documents` → `core`
- `chunking` → `documents`, `core`
- `vector` → `chunking`, `documents`, `core`
- `retrieval` → `vector`, `documents`, `core`
- `llm` → `retrieval`, `core`
- `extraction` → `llm`, `retrieval`, `documents`, `core`
- `visualization` → `extraction`, `documents`, `core`
- `evaluation` → `llm`, `retrieval`, `vector`, `core`
- `web` → all upstream modules needed for REST/UI

## Example `package-info.java`

```java
@org.springframework.modulith.ApplicationModule(
    id = "retrieval",
    displayName = "Semantic Retrieval",
    allowedDependencies = {"vector", "documents", "core"}
)
package com.berdachuk.docurag.retrieval;
```

## Verification

- Run **`mvn verify`** with **`spring-modulith-starter-test`** and `@ApplicationModuleTest` (or project equivalent).
- Fix violations by moving code or exposing **`api`** facades.

## Boundaries

- This skill does not replace the PRD; module list and DAG follow **[`docs/DocuRAG-PRD.md`](../../../../docs/DocuRAG-PRD.md)**.
- Implementation details: [code-style](../code-style/SKILL.md), [repository-design](../repository-design/SKILL.md).

## References

- [create-module](../create-module/SKILL.md)
- [domain-modeling](../domain-modeling/SKILL.md)
- [testing](../testing/SKILL.md)
