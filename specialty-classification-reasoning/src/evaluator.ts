import type OpenAI from "openai";
import type { MedicalCase, EvalResult, EvalSummary } from "./types.js";
import { normalizeLabel } from "./prompts.js";
import { getCaseText } from "./loader.js";

export function extractPredictedLabel(output: string): string {
  const match = output.match(/PREDICTED_LABEL:\s*([a-z0-9_/\s]+)/i);
  if (!match) return "unknown";
  return normalizeLabel(match[1]?.trim() ?? "");
}

export async function runCase(
  client: OpenAI,
  model: string,
  systemPrompt: string,
  medCase: MedicalCase,
  caseIndex: number
): Promise<EvalResult> {
  const caseText = getCaseText(medCase);

  let response;
  try {
    response = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Analyze the following medical case:\n\n${caseText}` },
      ],
      temperature: 0,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`LLM API error (case ${caseIndex}): ${msg}`);
  }

  const content = response.choices[0]?.message?.content ?? "";
  const predictedLabel = extractPredictedLabel(content);
  const goldLabel = normalizeLabel(medCase.medical_specialty);

  return {
    caseIndex,
    sampleName: medCase.sample_name,
    goldLabel,
    predictedLabel,
    isCorrect: predictedLabel === goldLabel,
    modelOutput: content,
    prompt: systemPrompt,
  };
}

export function computeSummary(results: EvalResult[]): EvalSummary {
  const correct = results.filter((r) => r.isCorrect).length;
  const bySpecialty: Record<string, { total: number; correct: number }> = {};

  for (const r of results) {
    if (!bySpecialty[r.goldLabel]) {
      bySpecialty[r.goldLabel] = { total: 0, correct: 0 };
    }
    bySpecialty[r.goldLabel]!.total++;
    if (r.isCorrect) bySpecialty[r.goldLabel]!.correct++;
  }

  return {
    total: results.length,
    correct,
    accuracy: results.length > 0 ? correct / results.length : 0,
    bySpecialty,
    results,
  };
}
