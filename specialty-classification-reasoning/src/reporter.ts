import fs from "node:fs";
import path from "node:path";
import type { EvalSummary } from "./types.js";

export function printSummary(summary: EvalSummary, promptName: string): void {
  const pct = (summary.accuracy * 100).toFixed(1);
  console.log("\n" + "═".repeat(60));
  console.log(`  EVALUATION SUMMARY — prompt: [${promptName}]`);
  console.log("═".repeat(60));
  console.log(`  Total cases  : ${summary.total}`);
  console.log(`  Correct      : ${summary.correct}`);
  console.log(`  Accuracy     : ${pct}%`);
  console.log("─".repeat(60));

  console.log("\n  Per-specialty breakdown:");
  const sorted = Object.entries(summary.bySpecialty).sort(
    ([, a], [, b]) => b.total - a.total
  );
  for (const [label, stat] of sorted) {
    if (stat.total === 0) continue;
    const ratio = stat.correct / stat.total;
    const pctSp = (ratio * 100).toFixed(0);
    const bar =
      "█".repeat(Math.round(ratio * 10)) +
      "░".repeat(10 - Math.round(ratio * 10));
    console.log(
      `  ${label.padEnd(35)} ${bar}  ${stat.correct}/${stat.total} (${pctSp}%)`
    );
  }
  console.log("═".repeat(60));
}

export function printCaseResult(
  idx: number,
  sampleName: string,
  gold: string,
  predicted: string,
  isCorrect: boolean,
  verbose: boolean,
  output: string
): void {
  const icon = isCorrect ? "✅" : "❌";
  console.log(`\n[${idx + 1}] ${icon} ${sampleName}`);
  console.log(`    Gold:      ${gold}`);
  console.log(`    Predicted: ${predicted}`);
  if (verbose) {
    console.log("\n--- Model output ---");
    console.log(output);
    console.log("--- End output ---\n");
  }
}

export function saveResults(
  summary: EvalSummary,
  promptName: string,
  outputDir = "results"
): string {
  fs.mkdirSync(outputDir, { recursive: true });

  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const filename = path.join(outputDir, `eval_${promptName}_${ts}.json`);

  const report = {
    promptName,
    timestamp: new Date().toISOString(),
    accuracy: summary.accuracy,
    total: summary.total,
    correct: summary.correct,
    bySpecialty: summary.bySpecialty,
    results: summary.results.map((r) => ({
      caseIndex: r.caseIndex,
      sampleName: r.sampleName,
      goldLabel: r.goldLabel,
      predictedLabel: r.predictedLabel,
      isCorrect: r.isCorrect,
    })),
  };

  fs.writeFileSync(filename, JSON.stringify(report, null, 2), "utf8");
  return filename;
}

export function compareResults(files: string[]): void {
  console.log("\n" + "═".repeat(60));
  console.log("  PROMPT COMPARISON");
  console.log("═".repeat(60));

  const rows: { name: string; accuracy: string; correct: number; total: number }[] = [];

  for (const file of files) {
    if (!fs.existsSync(file)) continue;
    const data = JSON.parse(fs.readFileSync(file, "utf8")) as {
      promptName: string;
      accuracy: number;
      correct: number;
      total: number;
    };
    rows.push({
      name: data.promptName,
      accuracy: (data.accuracy * 100).toFixed(1) + "%",
      correct: data.correct,
      total: data.total,
    });
  }

  rows.sort((a, b) => parseFloat(b.accuracy) - parseFloat(a.accuracy));

  for (const row of rows) {
    console.log(
      `  ${row.name.padEnd(30)} ${row.accuracy.padStart(7)}   (${row.correct}/${row.total})`
    );
  }
  console.log("═".repeat(60));
}
