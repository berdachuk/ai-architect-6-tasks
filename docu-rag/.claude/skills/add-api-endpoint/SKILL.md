---
name: add-api-endpoint
description: Add REST or Thymeleaf-facing endpoints in DocuRAG. Use when exposing new HTTP routes or demo pages.
---

# Adding API / Web Endpoints (DocuRAG)

## Ownership

- **REST + Thymeleaf controllers** live in the **`web`** Modulith module (or thin controllers delegating to **`*.api`** services from other modules).
- **Do not** put business rules in controllers; call **`documents.api`**, **`llm.api`**, etc.

## REST

1. Add controller under `com.berdachuk.docurag.web` (or `web.rest`).
2. Use **`String`** path variables for **ObjectId-style** document ids (24 hex).
3. Document with **springdoc-openapi** if the project includes it (`@Operation`, `@ApiResponse`).
4. Add integration or MVC test; **mock AI** in IT.

## Thymeleaf

1. Controller returns view name + model.
2. Keep demo pages minimal per PRD; show disclaimer on interactive pages.

## PRD endpoint checklist (examples)

- `/api/documents/*`, `/api/rag/ask`, `/api/evaluation/*`, `/api/visualizations/*`
- Pages: `/`, `/qa`, `/analysis`, `/documents`, `/evaluation`

## References

- [create-module](../create-module/SKILL.md)
- [testing](../testing/SKILL.md)
- [`docs/DocuRAG-PRD.md`](../../../../docs/DocuRAG-PRD.md) — API Requirements, UI Requirements
