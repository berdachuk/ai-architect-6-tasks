---
name: create-module
description: Add a Spring Modulith module under com.berdachuk.docurag. Use when creating a new package with
  package-info.java and api/ folder.
---

# Creating a New Module (DocuRAG)

## Layout

```
com.berdachuk.docurag.<module>/
├── package-info.java          # @ApplicationModule(id, allowedDependencies, ...)
├── api/                       # types other modules may import
├── domain/                    # internal
├── repository/                # internal JDBC
├── service/
│   └── impl/
└── ...                        # optional rest/ if not using central web module
```

## Steps

1. Create package under **`src/main/java/com/berdachuk/docurag/<module>`**.
2. Add **`package-info.java`** with **`@ApplicationModule`** — ids and **`allowedDependencies`** must match **[`docs/DocuRAG-PRD.md`](../../../../docs/DocuRAG-PRD.md)** (System Architecture).
3. Add **`api/`** interfaces and DTOs first when other modules need them.
4. Add Flyway scripts if new tables; keep **`text`** PKs for app entities (ObjectId-style).
5. Add **`@ApplicationModuleTest`** or run **`mvn verify`** after wiring.

## Rules

- **Module id** = short name (`retrieval`, `llm`, …), not full package.
- Avoid **circular** `allowedDependencies`; adjust PRD if a cycle is unavoidable.

## References

- [core-architecture](../core-architecture/SKILL.md)
- [code-style](../code-style/SKILL.md)
- [repository-design](../repository-design/SKILL.md)
