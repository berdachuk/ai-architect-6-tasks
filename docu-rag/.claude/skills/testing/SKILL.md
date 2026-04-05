---
name: testing
description: Testing for DocuRAG — Testcontainers, full-flow IT, mocked ChatModel and EmbeddingModel. Use when writing
  or debugging tests.
---

# Testing Guidelines (DocuRAG)

## Principles (PRD / NFR-7)

- **Full-flow integration tests** with **Testcontainers** (PostgreSQL **+ pgvector**).
- **Mock all LLM (chat) calls** in the default suite; **mock `EmbeddingModel`** for deterministic indexing unless an optional **live-ai** profile is documented.
- **No real Ollama** in CI for standard `mvn verify`.

## Structure

- **Integration tests** for JDBC + Flyway + service wiring; at least one **end-to-end slice** (ingest fixture — structured and/or **minimal PDF** → chunk → embed via mock → retrieve → QA via mock `ChatModel`).
- **Unit tests** for pure logic: chunking, **`IdGenerator`**, metric math.
- **Spring Modulith** architecture tests (`@ApplicationModuleTest` or equivalent).

## Naming

- Integration tests: **`*IT`** suffix (e.g. `DocumentRepositoryIT`, `DocuRagFullFlowIT`)
- Unit tests: **`*Test`** / **`*Tests`**

## Base class (recommended)

Introduce a **`BaseIntegrationTest`** (or use `@SpringBootTest` + Testcontainers static container) that:

- Starts **pgvector** image (e.g. `pgvector/pgvector:pg17` or project Dockerfile when added)
- Uses **`spring.profiles.active=test`**
- Loads **Flyway** migrations

## Mocking AI

- Mirror ExpertMatch **`TestAIConfig`**: `@Primary` **`ChatModel`**, **`EmbeddingModel`**, optional **`ChatClient`**.
- Ensure **`DocuRagAiConfiguration`** is **not** active under `test` profile.

## Commands

```bash
mvn test
mvn test -Dtest="*IT"
mvn verify
```

## References

- [build-test](../build-test/SKILL.md)
- [ai-provider](../ai-provider/SKILL.md)
- [`docs/DocuRAG-PRD.md`](../../../../docs/DocuRAG-PRD.md) — NFR-7, Testing Strategy
