---
name: build-test
description: Maven build and verify for DocuRAG. Use when building, choosing profiles, or documenting Docker for tests.
---

# Build & Test (DocuRAG)

Commands assume **`pom.xml`** exists at **`docu-rag/`** root (to be added during bootstrap).

**Versions:** Prefer latest **compatible** stack versions (Spring Boot parent, Modulith BOM, Spring AI BOM, Testcontainers BOM). See root **`AGENTS.md`** and **`docu-rag/AGENTS.md`**.

## Build

```bash
cd docu-rag
mvn clean install
mvn clean install -DskipTests
mvn clean package
```

## Run

```bash
mvn spring-boot:run
mvn spring-boot:run -Dspring-boot.run.arguments=--spring.profiles.active=local
```

## Tests

```bash
mvn test              # Unit tests; IT may be excluded by profile
mvn verify            # Recommended: unit + integration + Modulith (Docker for Testcontainers)
```

## Docker

- **Integration tests** require **Docker** (Testcontainers) for PostgreSQL + pgvector.
- Optional Maven profile may **skip** IT on hosts without Docker; document in README. **Canonical CI** runs **`mvn verify`** with Docker.

## Profiles (suggested)

- **`local`** — developer machine, real Ollama / keys in `application-local.yml`
- **`test`** — mocks for AI, Testcontainers DB
- Optional **`live-ai`** — local only, never required for CI

## References

- [testing](../testing/SKILL.md)
- [ai-provider](../ai-provider/SKILL.md)
