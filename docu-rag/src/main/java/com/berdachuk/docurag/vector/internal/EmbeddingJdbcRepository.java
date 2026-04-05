package com.berdachuk.docurag.vector.internal;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class EmbeddingJdbcRepository {

    private final JdbcClient jdbc;

    public EmbeddingJdbcRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public List<ChunkEmbeddingRow> findChunksWithoutEmbedding(int limit) {
        return jdbc.sql("""
                        SELECT id, chunk_text FROM document_chunk
                        WHERE embedding IS NULL
                        ORDER BY document_id, chunk_index
                        LIMIT ?
                        """)
                .param(limit)
                .query((rs, rowNum) -> new ChunkEmbeddingRow(rs.getString("id"), rs.getString("chunk_text")))
                .list();
    }

    public void updateEmbedding(String chunkId, String vectorLiteral) {
        jdbc.sql("UPDATE document_chunk SET embedding = ?::vector WHERE id = ?")
                .params(vectorLiteral, chunkId)
                .update();
    }
}
