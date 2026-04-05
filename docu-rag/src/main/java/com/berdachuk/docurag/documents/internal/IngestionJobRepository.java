package com.berdachuk.docurag.documents.internal;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.time.OffsetDateTime;
import java.util.Optional;

@Repository
public class IngestionJobRepository {

    private final JdbcClient jdbc;

    public IngestionJobRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public void insertStarted(String id, OffsetDateTime started) {
        jdbc.sql("INSERT INTO ingestion_job (id, started_at, status, documents_loaded, documents_indexed) VALUES (?, ?, 'RUNNING', 0, 0)")
                .params(id, started)
                .update();
    }

    public void finishSuccess(String id, int loaded, OffsetDateTime finished) {
        jdbc.sql("""
                        UPDATE ingestion_job
                        SET finished_at = ?, status = 'COMPLETED', documents_loaded = ?, error_message = NULL
                        WHERE id = ?
                        """)
                .params(finished, loaded, id)
                .update();
    }

    public void finishFailure(String id, String message, OffsetDateTime finished) {
        jdbc.sql("""
                        UPDATE ingestion_job
                        SET finished_at = ?, status = 'FAILED', error_message = ?
                        WHERE id = ?
                        """)
                .params(finished, message, id)
                .update();
    }

    public Optional<IngestionJobRow> findLatest() {
        return jdbc.sql("""
                        SELECT id, started_at, finished_at, status, documents_loaded, documents_indexed, error_message
                        FROM ingestion_job
                        ORDER BY started_at DESC
                        LIMIT 1
                        """)
                .query((rs, rowNum) -> new IngestionJobRow(
                        rs.getString("id"),
                        rs.getObject("started_at", OffsetDateTime.class),
                        rs.getObject("finished_at", OffsetDateTime.class),
                        rs.getString("status"),
                        rs.getInt("documents_loaded"),
                        rs.getInt("documents_indexed"),
                        rs.getString("error_message")
                ))
                .optional();
    }

    public record IngestionJobRow(
            String id,
            OffsetDateTime startedAt,
            OffsetDateTime finishedAt,
            String status,
            int documentsLoaded,
            int documentsIndexed,
            String errorMessage
    ) {
    }
}
