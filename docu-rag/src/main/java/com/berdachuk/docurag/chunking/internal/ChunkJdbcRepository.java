package com.berdachuk.docurag.chunking.internal;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class ChunkJdbcRepository {

    private final JdbcClient jdbc;

    public ChunkJdbcRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public void deleteByDocumentId(String documentId) {
        jdbc.sql("DELETE FROM document_chunk WHERE document_id = ?")
                .param(documentId)
                .update();
    }

    public void deleteAll() {
        jdbc.sql("DELETE FROM document_chunk").update();
    }

    public void insertChunk(
            String id,
            String documentId,
            int chunkIndex,
            String chunkText,
            Integer tokenEstimate,
            String category
    ) {
        jdbc.sql("""
                        INSERT INTO document_chunk
                        (id, document_id, chunk_index, chunk_text, token_estimate, category, embedding)
                        VALUES (?, ?, ?, ?, ?, ?, NULL)
                        """)
                .params(id, documentId, chunkIndex, chunkText, tokenEstimate, category)
                .update();
    }

    public long countChunks() {
        return jdbc.sql("SELECT COUNT(*) FROM document_chunk")
                .query(Long.class)
                .single();
    }

    public long countChunksWithEmbedding() {
        return jdbc.sql("SELECT COUNT(*) FROM document_chunk WHERE embedding IS NOT NULL")
                .query(Long.class)
                .single();
    }
}
