---
name: ai-provider
description: Spring AI OpenAI-compatible setup for DocuRAG (Ollama, separate chat vs embedding). Use when configuring
  DocuRagAiConfiguration or env vars.
---

# AI Provider Configuration (DocuRAG)

DocuRAG uses **Spring AI** with **OpenAI-compatible HTTP APIs** only (`OpenAiApi`, `OpenAiChatModel`, `OpenAiEmbeddingModel`). **Ollama** is supported via its **OpenAI-compatible** endpoint.

**PRD reference:** ExpertMatch-style **`DocuRagAiConfiguration`** in **`core`**, **`spring.ai.custom.chat.*`** and **`spring.ai.custom.embedding.*`**, auto-config excluded.

## Properties

- **`spring.ai.openai.enabled: false`** — beans created in Java, not autoconfig (see PRD).
- **Chat:** `spring.ai.custom.chat.base-url`, `api-key`, `model`, `temperature`, `max-tokens`
- **Embedding:** `spring.ai.custom.embedding.base-url`, `api-key`, `model`, **`dimensions` = `768`** (`nomic-embed-text`)

Map to env vars as needed, e.g. `CHAT_BASE_URL`, `CHAT_MODEL`, `EMBEDDING_BASE_URL`, `EMBEDDING_MODEL`, `EMBEDDING_DIMENSIONS`.

## Multi-endpoint embedding pool (optional, ExpertMatch-aligned)

When **`docurag.ingestion.embeddings.multi-endpoint.endpoints`** has **one or more** `url` entries, enable the **pool** for **bulk** chunk embedding (indexing), mirroring ExpertMatch:

| Concept | Behavior |
|---------|----------|
| **Activation** | Non-empty endpoint list → create **`EmbeddingEndpointPool`** (conditional on first endpoint `url`). |
| **Per endpoint** | `OpenAiApi` + `OpenAiEmbeddingModel` with that URL and **`model`**; **`priority`** (ascending sort — lower = preferred). |
| **Throughput** | Shared **queue**; **workers** per endpoint (`worker-per-endpoint` or per-endpoint **`workers`**). |
| **Resilience** | On API failure, endpoint **skipped** for **`skip-duration-min`**; task **re-queued** for other workers. |
| **Batching** | **`api-batch-size`** — multiple texts per `embedForResponse` call (fewer HTTP round-trips). |
| **Shared secrets** | Use **`spring.ai.custom.embedding.api-key`** and **`dimensions`** (768) for all endpoints unless code overrides. |
| **Homogeneity** | Same **768** dimensions and **compatible** embedding models on every node — required for valid retrieval. |
| **Query embed** | Prefer documenting **single** query endpoint or identical pool models — see PRD. |
| **Tests** | Empty `endpoints` in `test` profile; mocks unchanged. |

Reference codebase: **`aist-expertmatch`** — `MultiEndpointEmbeddingProperties`, `EmbeddingEndpointPoolConfig`, `EmbeddingEndpointPool`, `MultiEndpointEmbeddingServiceImpl`.

## Base URL (Ollama)

Use the **OpenAI-compatible** base URL your stack expects (often includes `/v1` or not — **match Spring AI / Ollama docs** for your Boot + Spring AI version). Wrong base URL is the most common integration bug; verify with a minimal curl against the same host.

## Defaults (DocuRAG PRD)

- Chat model: e.g. **`gemma4:31b-cloud`** on Ollama
- Embedding: **`nomic-embed-text`**, **768** dimensions → must match `vector(768)` and eval code

## Tests

- Real config: **`@Profile("!test")`**
- **`test`** profile: **`@Primary`** mock **`ChatModel`** and **`EmbeddingModel`** — no network calls in `mvn test` / default `verify`

## References

- [`docs/DocuRAG-PRD.md`](../../../../docs/DocuRAG-PRD.md) — Spring AI Integration Requirements
- [testing](../testing/SKILL.md)
- [build-test](../build-test/SKILL.md)
