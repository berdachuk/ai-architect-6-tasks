# DocuRAG

Medical document **RAG** application (Spring Boot, Spring Modulith, PostgreSQL + pgvector, Spring AI). Source code will live under this directory.

## Product definition

See the repository PRD: [`docs/DocuRAG-PRD.md`](../docs/DocuRAG-PRD.md).

## Agent context

- **[AGENTS.md](AGENTS.md)** — entry point for AI agents working in this project.
- **[`.claude/skills/`](.claude/skills/index.md)** — skills copied from ExpertMatch and adapted for DocuRAG.

## Layout (target)

```
docu-rag/
├── AGENTS.md
├── README.md
├── pom.xml                    # (to be added)
├── .claude/skills/
└── src/main/java/com/berdachuk/docurag/   # Spring Modulith modules
```

Package root: **`com.berdachuk.docurag`**.
