---
name: repository-design
description: JDBC repository patterns for DocuRAG. Use for SQL, row mappers, and pgvector access.
---

# Repository Design (DocuRAG)

## Principles

- **One repository** primary aggregate per class (e.g. `SourceDocumentRepository`, `DocumentChunkRepository`).
- **JDBC only:** `JdbcClient`, `JdbcTemplate`, or `NamedParameterJdbcTemplate` — no JPA.
- **SQL** in dedicated `.sql` files and/or constants; **row mappers** for `ResultSet` → domain types.
- Primary keys are **`String`** (24 hex ObjectIds), bound as **`text`** / `varchar(24)`.

## pgvector

- Insert/update **`vector(768)`** with parameterized SQL compatible with your PostgreSQL driver (float array / PGobject per project choice).
- Similarity queries (cosine / L2) live in **`retrieval`** or **`vector`** per PRD — keep ownership clear.

## References

- [domain-modeling](../domain-modeling/SKILL.md)
- [code-style](../code-style/SKILL.md)
- [testing](../testing/SKILL.md)
