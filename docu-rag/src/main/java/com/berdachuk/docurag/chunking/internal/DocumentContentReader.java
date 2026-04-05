package com.berdachuk.docurag.chunking.internal;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class DocumentContentReader {

    private final JdbcClient jdbc;

    public DocumentContentReader(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public Optional<DocumentRow> find(String documentId) {
        return jdbc.sql("SELECT id, content, category FROM source_document WHERE id = ?")
                .param(documentId)
                .query((rs, rowNum) -> new DocumentRow(
                        rs.getString("id"),
                        rs.getString("content"),
                        rs.getString("category")
                ))
                .optional();
    }

    public record DocumentRow(String id, String content, String category) {
    }
}
