import fs from "node:fs";
import path from "node:path";
import { parse } from "csv-parse/sync";
import type { MedicalCase } from "./types.js";

export function loadCases(
  filePath: string,
  limit = 50,
  shuffleSeed = 42
): MedicalCase[] {
  const fullPath = path.resolve(filePath);

  if (!fs.existsSync(fullPath)) {
    throw new Error(`Dataset file not found: ${fullPath}`);
  }

  const raw = fs.readFileSync(fullPath, "utf8");

  const records = parse(raw, {
    columns: true,
    skip_empty_lines: true,
    relax_column_count: true,
    relax_quotes: true,
    trim: true,
  }) as Record<string, string>[];

  // deterministic shuffle using seed
  const shuffled = deterministicShuffle(records, shuffleSeed);

  return shuffled
    .filter(
      (r) =>
        r["transcription"]?.trim() &&
        r["medical_specialty"]?.trim()
    )
    .slice(0, limit)
    .map((r) => ({
      description: r["description"] ?? "",
      transcription: r["transcription"] ?? "",
      sample_name: r["sample_name"] ?? "",
      medical_specialty: r["medical_specialty"] ?? "",
      keywords: r["keywords"] ?? "",
    }));
}

export function deterministicShuffle<T>(arr: T[], seed: number): T[] {
  const copy = [...arr];
  let s = seed;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    const j = Math.abs(s) % (i + 1);
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}

export function getCaseText(c: MedicalCase, maxChars = 3000): string {
  const transcription =
    c.transcription.length > maxChars
      ? c.transcription.slice(0, maxChars) + "\n[...truncated...]"
      : c.transcription;

  return `CASE DESCRIPTION: ${c.description}\n\n${transcription}`;
}
