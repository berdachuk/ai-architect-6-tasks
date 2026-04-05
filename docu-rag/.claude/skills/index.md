# DocuRAG Agent Skills

**Canonical agent knowledge for the DocuRAG Java project** (`docu-rag/`). Product requirements: **[`docs/DocuRAG-PRD.md`](../../../docs/DocuRAG-PRD.md)**.

Skills here were **derived from ExpertMatch** (`aist-expertmatch`) and **rewritten** for DocuRAG (medical RAG, Modulith modules, Ollama-friendly AI config, mocked IT).

---

## Skills index

### Architecture & design

| Skill | Purpose | When to use |
|-------|---------|-------------|
| [core-architecture](core-architecture/SKILL.md) | Modulith modules, dependency DAG, API packages | Planning features, boundary checks |
| [domain-modeling](domain-modeling/SKILL.md) | Documents, chunks, evaluation domain | Entities, ownership |
| [repository-design](repository-design/SKILL.md) | JDBC, SQL, mappers | Repositories, queries |

### Development

| Skill | Purpose | When to use |
|-------|---------|-------------|
| [code-style](code-style/SKILL.md) | TDD, naming, packages | Before coding |
| [testing](testing/SKILL.md) | Testcontainers, mock LLM, `*IT` | Writing tests |
| [build-test](build-test/SKILL.md) | Maven, profiles, Docker | Build / CI |

### Integration

| Skill | Purpose | When to use |
|-------|---------|-------------|
| [ai-provider](ai-provider/SKILL.md) | `spring.ai.custom.*`, Ollama, beans | Chat / embedding config |
| [add-api-endpoint](add-api-endpoint/SKILL.md) | REST, Thymeleaf, Springdoc | New endpoints / pages |

### Meta

| Skill | Purpose | When to use |
|-------|---------|-------------|
| [create-module](create-module/SKILL.md) | New Modulith package | New bounded context |
| [create-skill](create-skill/SKILL.md) | New `.claude/skills` entries | Document new patterns |

---

## Quick navigation

- **Add a module** → [create-module](create-module/SKILL.md)
- **Add API / UI** → [add-api-endpoint](add-api-endpoint/SKILL.md)
- **Configure Ollama / Spring AI** → [ai-provider](ai-provider/SKILL.md)
- **Full-flow IT** → [testing](testing/SKILL.md) + PRD NFR-7

---

## Maintenance

- **Last updated:** 2026-04-05
- **Total skills:** 10
- Keep skills in sync with **[`docs/DocuRAG-PRD.md`](../../../docs/DocuRAG-PRD.md)**.

## See also

- [`../../AGENTS.md`](../../AGENTS.md) — DocuRAG agent entry (this folder)
- [`../../README.md`](../../README.md) — DocuRAG folder readme
- [`../../../docs/DocuRAG-PRD.md`](../../../docs/DocuRAG-PRD.md) — PRD
