import type OpenAI from "openai";

const META_SYSTEM_PROMPT = `You are an expert prompt engineer specializing in clinical AI systems.
Your job is to critically analyze a given LLM prompt and rewrite it to be:
1. More precise and structured
2. Better at extracting the medical specialty classification
3. Include a ReAct reasoning pattern (Thought → Action → Observation → Answer)
4. Include a self-reflection step to catch errors
5. Always produce a PREDICTED_LABEL: <snake_case> line at the end

Return ONLY the improved prompt text, nothing else.`;

export async function runMetaPrompting(
  client: OpenAI,
  model: string,
  currentPrompt: string
): Promise<string> {
  console.log("\n🔬 Running meta-prompting to improve your prompt...\n");

  try {
    const response = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: META_SYSTEM_PROMPT },
        {
          role: "user",
          content: `Here is my current prompt:\n\n---\n${currentPrompt}\n---\n\nPlease critique it and rewrite it as an improved ReAct + self-reflection prompt for medical specialty classification.`,
        },
      ],
      temperature: 0.2,
    });
    const content = response.choices[0]?.message?.content ?? "";
    return content.trim() || currentPrompt;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`Meta-prompting API error: ${msg}`);
  }
}
