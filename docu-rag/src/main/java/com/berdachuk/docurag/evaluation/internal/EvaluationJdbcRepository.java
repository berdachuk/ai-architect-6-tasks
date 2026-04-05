package com.berdachuk.docurag.evaluation.internal;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public class EvaluationJdbcRepository {

    private final JdbcClient jdbc;

    public EvaluationJdbcRepository(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    public Optional<String> findDatasetIdByName(String name) {
        return jdbc.sql("SELECT id FROM evaluation_dataset WHERE name = ?")
                .param(name)
                .query(String.class)
                .optional();
    }

    public List<EvalCaseRow> findCasesByDatasetId(String datasetId) {
        return jdbc.sql("""
                        SELECT id, question, ground_truth_answer
                        FROM evaluation_case WHERE dataset_id = ?
                        ORDER BY external_case_id
                        """)
                .param(datasetId)
                .query((rs, rowNum) -> new EvalCaseRow(
                        rs.getString("id"),
                        rs.getString("question"),
                        rs.getString("ground_truth_answer")
                ))
                .list();
    }

    public void insertRun(
            String id,
            String datasetId,
            OffsetDateTime started,
            String modelName,
            String embeddingModelName
    ) {
        jdbc.sql("""
                        INSERT INTO evaluation_run
                        (id, dataset_id, started_at, model_name, embedding_model_name)
                        VALUES (?, ?, ?, ?, ?)
                        """)
                .params(id, datasetId, started, modelName, embeddingModelName)
                .update();
    }

    public void finishRun(
            String id,
            OffsetDateTime finished,
            double normalizedAccuracy,
            double meanSemantic,
            double semanticAt080
    ) {
        jdbc.sql("""
                        UPDATE evaluation_run SET finished_at = ?,
                        normalized_accuracy = ?, mean_semantic_similarity = ?, semantic_accuracy_at_080 = ?
                        WHERE id = ?
                        """)
                .params(finished, normalizedAccuracy, meanSemantic, semanticAt080, id)
                .update();
    }

    public void insertResult(
            String id,
            String runId,
            String caseId,
            String predicted,
            boolean exact,
            boolean normalized,
            double semantic,
            boolean semanticPass,
            String retrievedChunksJson
    ) {
        jdbc.sql("""
                        INSERT INTO evaluation_result
                        (id, run_id, case_id, predicted_answer, exact_match, normalized_match,
                         semantic_similarity, semantic_pass, retrieved_chunks_json)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?::jsonb)
                        """)
                .params(id, runId, caseId, predicted, exact, normalized, semantic, semanticPass, retrievedChunksJson)
                .update();
    }

    public List<RunRow> listRuns() {
        return jdbc.sql("""
                        SELECT id, dataset_id, started_at, finished_at, model_name, embedding_model_name,
                               normalized_accuracy, mean_semantic_similarity, semantic_accuracy_at_080
                        FROM evaluation_run ORDER BY started_at DESC
                        """)
                .query((rs, rowNum) -> new RunRow(
                        rs.getString("id"),
                        rs.getString("dataset_id"),
                        rs.getObject("started_at", OffsetDateTime.class),
                        rs.getObject("finished_at", OffsetDateTime.class),
                        rs.getString("model_name"),
                        rs.getString("embedding_model_name"),
                        rs.getBigDecimal("normalized_accuracy"),
                        rs.getBigDecimal("mean_semantic_similarity"),
                        rs.getBigDecimal("semantic_accuracy_at_080")
                ))
                .list();
    }

    public Optional<RunRow> findRun(String id) {
        return jdbc.sql("""
                        SELECT id, dataset_id, started_at, finished_at, model_name, embedding_model_name,
                               normalized_accuracy, mean_semantic_similarity, semantic_accuracy_at_080
                        FROM evaluation_run WHERE id = ?
                        """)
                .param(id)
                .query((rs, rowNum) -> new RunRow(
                        rs.getString("id"),
                        rs.getString("dataset_id"),
                        rs.getObject("started_at", OffsetDateTime.class),
                        rs.getObject("finished_at", OffsetDateTime.class),
                        rs.getString("model_name"),
                        rs.getString("embedding_model_name"),
                        rs.getBigDecimal("normalized_accuracy"),
                        rs.getBigDecimal("mean_semantic_similarity"),
                        rs.getBigDecimal("semantic_accuracy_at_080")
                ))
                .optional();
    }

    public List<ResultRow> findResultsForRun(String runId) {
        return jdbc.sql("""
                        SELECT ec.id AS case_id, ec.question, ec.ground_truth_answer,
                               er.predicted_answer, er.exact_match, er.normalized_match,
                               er.semantic_similarity, er.semantic_pass
                        FROM evaluation_result er
                        JOIN evaluation_case ec ON ec.id = er.case_id
                        WHERE er.run_id = ?
                        ORDER BY ec.external_case_id
                        """)
                .param(runId)
                .query((rs, rowNum) -> new ResultRow(
                        rs.getString("case_id"),
                        rs.getString("question"),
                        rs.getString("ground_truth_answer"),
                        rs.getString("predicted_answer"),
                        rs.getBoolean("exact_match"),
                        rs.getBoolean("normalized_match"),
                        rs.getBigDecimal("semantic_similarity"),
                        rs.getBoolean("semantic_pass")
                ))
                .list();
    }

    public record EvalCaseRow(String id, String question, String groundTruth) {
    }

    public record RunRow(
            String id,
            String datasetId,
            OffsetDateTime startedAt,
            OffsetDateTime finishedAt,
            String modelName,
            String embeddingModelName,
            BigDecimal normalizedAccuracy,
            BigDecimal meanSemanticSimilarity,
            BigDecimal semanticAccuracyAt080
    ) {
    }

    public record ResultRow(
            String caseId,
            String question,
            String groundTruth,
            String predicted,
            boolean exactMatch,
            boolean normalizedMatch,
            BigDecimal semanticSimilarity,
            boolean semanticPass
    ) {
    }
}
