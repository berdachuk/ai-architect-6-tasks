package com.berdachuk.docurag.documents.internal;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class DocumentJdbcRepository {

    private final JdbcClient jdbc;

    public DocumentJdbcRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public boolean existsByContentHash(String hash) {
        Integer n = jdbc.sql("SELECT 1 FROM source_document WHERE content_hash = ? LIMIT 1")
                .param(hash)
                .query(Integer.class)
                .optional()
                .orElse(null);
        return n != null;
    }

    public void insert(SourceDocumentEntity e) {
        jdbc.sql("""
                        INSERT INTO source_document
                        (id, external_id, title, category, source_name, source_url, content, content_hash, source_format)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """)
                .params(e.id(), e.externalId(), e.title(), e.category(), e.sourceName(), e.sourceUrl(),
                        e.content(), e.contentHash(), e.sourceFormat())
                .update();
    }

    public List<String> findAllIds() {
        return jdbc.sql("SELECT id FROM source_document ORDER BY created_at")
                .query(String.class)
                .list();
    }

    public long count() {
        return jdbc.sql("SELECT COUNT(*) FROM source_document")
                .query(Long.class)
                .single();
    }

    public List<SourceDocumentEntity> findPage(int offset, int limit) {
        return jdbc.sql("""
                        SELECT id, external_id, title, category, source_name, source_url, content, content_hash, source_format
                        FROM source_document
                        ORDER BY created_at
                        OFFSET ? LIMIT ?
                        """)
                .params(offset, limit)
                .query((rs, rowNum) -> new SourceDocumentEntity(
                        rs.getString("id"),
                        rs.getString("external_id"),
                        rs.getString("title"),
                        rs.getString("category"),
                        rs.getString("source_name"),
                        rs.getString("source_url"),
                        rs.getString("content"),
                        rs.getString("content_hash"),
                        rs.getString("source_format")
                ))
                .list();
    }

    public Optional<SourceDocumentEntity> findById(String id) {
        return jdbc.sql("""
                        SELECT id, external_id, title, category, source_name, source_url, content, content_hash, source_format
                        FROM source_document WHERE id = ?
                        """)
                .param(id)
                .query((rs, rowNum) -> new SourceDocumentEntity(
                        rs.getString("id"),
                        rs.getString("external_id"),
                        rs.getString("title"),
                        rs.getString("category"),
                        rs.getString("source_name"),
                        rs.getString("source_url"),
                        rs.getString("content"),
                        rs.getString("content_hash"),
                        rs.getString("source_format")
                ))
                .optional();
    }

    public List<String> distinctCategories() {
        return jdbc.sql("SELECT DISTINCT category FROM source_document WHERE category IS NOT NULL ORDER BY category")
                .query(String.class)
                .list();
    }
}
