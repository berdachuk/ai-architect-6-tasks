---
name: code-style
description: DocuRAG Java coding guidelines. Use for TDD, interfaces, naming, packages, and Lombok.
---

# Code Style (DocuRAG)

Conventions for **`com.berdachuk.docurag`**. Align with **[`docs/DocuRAG-PRD.md`](../../../../docs/DocuRAG-PRD.md)** and Modulith **`api`** exposure.

## TDD

1. Consider tests first for non-trivial logic
2. Red → green → refactor

## Interface-based design

- Services and repositories: **interface + implementation**
- Inject **interfaces** in consumers

## SOLID & DDD

- Bounded contexts = Modulith modules
- Keep domain types in owning module; expose **`api`** for cross-module use

## Package shape (per module)

```
<module>/
├── api/
├── domain/
├── repository/ + impl/
└── service/ + impl/
```

## Naming

| Element | Convention | Example |
|---------|------------|---------|
| Classes | PascalCase | `ChunkingService` |
| Methods / fields | camelCase | `findByExternalId` |
| Constants | UPPER_SNAKE_CASE | `MAX_CHUNK_SIZE` |
| Packages | lowercase | `com.berdachuk.docurag.documents` |
| DB columns | snake_case | `document_id` |
| JSON | camelCase | `documentId` |

## Error handling

- **Fail fast**; avoid silent catch-all fallbacks
- Use project exception types from **`core`** where appropriate

## Documentation

- JavaDoc on **interface** public methods (English)

## Lombok

- `@Slf4j`, `@Builder`, etc., when it reduces noise without hiding logic

## Transactions

- `@Transactional` on **service** layer; `readOnly = true` for queries

## References

- [repository-design](../repository-design/SKILL.md)
- [testing](../testing/SKILL.md)
