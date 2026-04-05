package com.berdachuk.docurag.vector.internal;

import com.berdachuk.docurag.chunking.api.ChunkingApi;
import com.berdachuk.docurag.vector.api.EmbeddingIndexerApi;
import com.berdachuk.docurag.vector.api.IndexOperationsApi;
import com.berdachuk.docurag.vector.api.IndexStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;

@Service
public class IndexOperationsImpl implements IndexOperationsApi {

    private final ChunkingApi chunkingApi;
    private final EmbeddingIndexerApi embeddingIndexerApi;
    private final JdbcClient jdbc;

    public IndexOperationsImpl(ChunkingApi chunkingApi, EmbeddingIndexerApi embeddingIndexerApi, JdbcClient jdbc) {
        this.chunkingApi = chunkingApi;
        this.embeddingIndexerApi = embeddingIndexerApi;
        this.jdbc = jdbc;
    }

    @Override
    @Transactional
    public void rebuildFullIndex() {
        chunkingApi.rebuildAllChunks();
        embeddingIndexerApi.embedAllMissing();
    }

    @Override
    public IndexStatus getStatus() {
        long docs = jdbc.sql("SELECT COUNT(*) FROM source_document").query(Long.class).single();
        long chunks = jdbc.sql("SELECT COUNT(*) FROM document_chunk").query(Long.class).single();
        long emb = jdbc.sql("SELECT COUNT(*) FROM document_chunk WHERE embedding IS NOT NULL")
                .query(Long.class)
                .single();
        return jdbc.sql("""
                        SELECT id, started_at, finished_at, status
                        FROM ingestion_job
                        ORDER BY started_at DESC
                        LIMIT 1
                        """)
                .query((rs, rowNum) -> new IndexStatus(
                        docs,
                        chunks,
                        emb,
                        rs.getString("id"),
                        rs.getString("status"),
                        rs.getObject("started_at", OffsetDateTime.class),
                        rs.getObject("finished_at", OffsetDateTime.class)
                ))
                .optional()
                .orElse(new IndexStatus(docs, chunks, emb, null, null, null, null));
    }
}
