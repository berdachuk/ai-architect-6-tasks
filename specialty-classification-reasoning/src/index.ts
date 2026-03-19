import "dotenv/config";
import OpenAI from "openai";
import { Command } from "commander";
import { loadCases } from "./loader.js";
import { PROMPTS } from "./prompts.js";
import { runCase, computeSummary } from "./evaluator.js";
import {
  printSummary,
  printCaseResult,
  saveResults,
  compareResults,
} from "./reporter.js";
import { runMetaPrompting } from "./meta.js";

const DEFAULT_DATASET = "data/medical_cases_train.csv";
const DEFAULT_LIMIT = 20;
const DEFAULT_MODEL = process.env.OLLAMA_MODEL ?? "qwen3.5:cloud";

function parsePositiveInt(value: string, name: string): number {
  const n = parseInt(value, 10);
  if (isNaN(n) || n < 1) {
    console.error(`Invalid ${name}: "${value}". Use a positive integer.`);
    process.exit(1);
  }
  return n;
}

const client = new OpenAI({
  baseURL: process.env.OLLAMA_BASE_URL ?? "http://localhost:11434/v1",
  apiKey: process.env.OLLAMA_API_KEY ?? "ollama",
});

// ─── CLI ────────────────────────────────────────────────────────────────────

const program = new Command();

program
  .name("specialty-classification-reasoning")
  .description("CLI for testing & comparing ReAct/self-reflection prompts on medical cases")
  .version("1.0.0");

// ─── eval: run all prompts or one prompt ────────────────────────────────────
program
  .command("eval")
  .description("Evaluate a prompt on the dataset and print accuracy")
  .option("-p, --prompt <name>", "Prompt variant to use", "react_self_reflection")
  .option("-d, --dataset <path>", "Path to CSV dataset", DEFAULT_DATASET)
  .option("-n, --limit <number>", "Max cases to evaluate", String(DEFAULT_LIMIT))
  .option("-m, --model <name>", "Model name", DEFAULT_MODEL)
  .option("-v, --verbose", "Print full model output for each case", false)
  .option("-s, --save", "Save results to JSON file", false)
  .action(async (opts: {
    prompt: string;
    dataset: string;
    limit: string;
    model: string;
    verbose: boolean;
    save: boolean;
  }) => {
    const promptVariant = PROMPTS[opts.prompt];
    if (!promptVariant) {
      console.error(`Unknown prompt: "${opts.prompt}"`);
      console.error(`Available: ${Object.keys(PROMPTS).join(", ")}`);
      process.exit(1);
    }

    const limit = parsePositiveInt(opts.limit, "limit");
    console.log(`\n📋 Loading dataset: ${opts.dataset} (max ${limit} cases)`);
    const cases = loadCases(opts.dataset, limit);
    console.log(`   Loaded ${cases.length} cases`);
    console.log(`\n🔖 Prompt: [${promptVariant.name}] — ${promptVariant.description}`);
    console.log(`🤖 Model : ${opts.model}\n`);

    const results = [];
    for (let i = 0; i < cases.length; i++) {
      const c = cases[i]!;
      process.stdout.write(`   Running case ${i + 1}/${cases.length}...`);
      const result = await runCase(client, opts.model, promptVariant.systemPrompt, c, i);
      results.push(result);
      process.stdout.write(result.isCorrect ? " ✅\n" : " ❌\n");
      printCaseResult(
        i,
        c.sample_name,
        result.goldLabel,
        result.predictedLabel,
        result.isCorrect,
        opts.verbose,
        result.modelOutput
      );
    }

    const summary = computeSummary(results);
    printSummary(summary, promptVariant.name);

    if (opts.save) {
      const file = saveResults(summary, promptVariant.name);
      console.log(`\n💾 Results saved to: ${file}`);
    }
  });

// ─── single: test one prompt on one case ────────────────────────────────────
program
  .command("single")
  .description("Run one case from the dataset with a chosen prompt")
  .option("-p, --prompt <name>", "Prompt variant to use", "react_self_reflection")
  .option("-d, --dataset <path>", "Path to CSV dataset", DEFAULT_DATASET)
  .option("-i, --index <number>", "Case index in dataset", "0")
  .option("-n, --limit <number>", "Max cases to load for index lookup", "200")
  .option("-m, --model <name>", "Model name", DEFAULT_MODEL)
  .action(async (opts: {
    prompt: string;
    dataset: string;
    index: string;
    limit: string;
    model: string;
  }) => {
    const promptVariant = PROMPTS[opts.prompt];
    if (!promptVariant) {
      console.error(`Unknown prompt: "${opts.prompt}"`);
      process.exit(1);
    }

    const limit = parsePositiveInt(opts.limit, "limit");
    const idx = parseInt(opts.index, 10);
    if (isNaN(idx) || idx < 0) {
      console.error(`Invalid index: "${opts.index}". Use a non-negative integer.`);
      process.exit(1);
    }

    const cases = loadCases(opts.dataset, limit);
    const c = cases[idx];
    if (!c) {
      console.error(`Case index ${idx} not found (dataset has ${cases.length} cases)`);
      process.exit(1);
    }

    console.log(`\n📋 Case [${idx}]: ${c.sample_name}`);
    console.log(`   Gold label: ${c.medical_specialty}`);
    console.log(`\n🔖 Prompt: [${promptVariant.name}] — ${promptVariant.description}\n`);

    const result = await runCase(client, opts.model, promptVariant.systemPrompt, c, idx);

    console.log("═".repeat(60));
    console.log("MODEL OUTPUT:");
    console.log("═".repeat(60));
    console.log(result.modelOutput);
    console.log("═".repeat(60));
    console.log(`Gold label:      ${result.goldLabel}`);
    console.log(`Predicted label: ${result.predictedLabel}`);
    console.log(`Correct:         ${result.isCorrect ? "✅ YES" : "❌ NO"}`);
  });

// ─── compare: run all prompt variants and rank them ─────────────────────────
program
  .command("compare")
  .description("Run ALL prompt variants on the dataset and compare accuracy")
  .option("-d, --dataset <path>", "Path to CSV dataset", DEFAULT_DATASET)
  .option("-n, --limit <number>", "Max cases to evaluate", String(DEFAULT_LIMIT))
  .option("-m, --model <name>", "Model name", DEFAULT_MODEL)
  .action(async (opts: { dataset: string; limit: string; model: string }) => {
    const limit = parsePositiveInt(opts.limit, "limit");
    const cases = loadCases(opts.dataset, limit);
    console.log(`\nLoaded ${cases.length} cases. Running all ${Object.keys(PROMPTS).length} prompt variants...\n`);

    const savedFiles: string[] = [];

    for (const [key, variant] of Object.entries(PROMPTS)) {
      console.log(`\n▶ Testing prompt: [${key}] — ${variant.description}`);
      const results = [];
      for (let i = 0; i < cases.length; i++) {
        const c = cases[i]!;
        process.stdout.write(`   Case ${i + 1}/${cases.length}...`);
        const result = await runCase(client, opts.model, variant.systemPrompt, c, i);
        results.push(result);
        process.stdout.write(result.isCorrect ? " ✅\n" : " ❌\n");
      }
      const summary = computeSummary(results);
      printSummary(summary, key);
      const file = saveResults(summary, key);
      savedFiles.push(file);
    }

    compareResults(savedFiles);
  });

// ─── meta: use LLM to improve a prompt then test it ─────────────────────────
program
  .command("meta")
  .description("Use meta-prompting: let LLM improve an existing prompt, then test it")
  .option("-p, --prompt <name>", "Prompt variant to improve", "bad")
  .option("-d, --dataset <path>", "Path to CSV dataset", DEFAULT_DATASET)
  .option("-n, --limit <number>", "Cases to test with improved prompt", "10")
  .option("-m, --model <name>", "Model name", DEFAULT_MODEL)
  .action(async (opts: {
    prompt: string;
    dataset: string;
    limit: string;
    model: string;
  }) => {
    const base = PROMPTS[opts.prompt];
    if (!base) {
      console.error(`Unknown prompt: "${opts.prompt}"`);
      process.exit(1);
    }

    console.log(`\n📝 Original prompt [${base.name}]:\n`);
    console.log(base.systemPrompt);

    const improved = await runMetaPrompting(client, opts.model, base.systemPrompt);
    console.log("\n✨ Meta-improved prompt:\n");
    console.log(improved);

    const limit = parsePositiveInt(opts.limit, "limit");
    const cases = loadCases(opts.dataset, limit);
    console.log(`\n🧪 Testing both prompts on ${cases.length} cases...\n`);

    // original
    const origResults = [];
    for (let i = 0; i < cases.length; i++) {
      const c = cases[i]!;
      origResults.push(await runCase(client, opts.model, base.systemPrompt, c, i));
    }
    const origSummary = computeSummary(origResults);
    printSummary(origSummary, `${base.name} (original)`);

    // improved
    const metaResults = [];
    for (let i = 0; i < cases.length; i++) {
      const c = cases[i]!;
      metaResults.push(await runCase(client, opts.model, improved, c, i));
    }
    const metaSummary = computeSummary(metaResults);
    printSummary(metaSummary, `${base.name} (meta-improved)`);

    const origPct = (origSummary.accuracy * 100).toFixed(1);
    const metaPct = (metaSummary.accuracy * 100).toFixed(1);
    const delta = (metaSummary.accuracy - origSummary.accuracy) * 100;
    console.log(
      `\n📊 Meta-prompting delta: ${delta >= 0 ? "+" : ""}${delta.toFixed(1)}%  (${origPct}% → ${metaPct}%)`
    );
  });

// ─── list: show available prompts ───────────────────────────────────────────
program
  .command("list")
  .description("List all available prompt variants")
  .action(() => {
    console.log("\nAvailable prompt variants:");
    for (const [key, v] of Object.entries(PROMPTS)) {
      console.log(`  ${key.padEnd(25)} ${v.description}`);
    }
  });

program.parse();
