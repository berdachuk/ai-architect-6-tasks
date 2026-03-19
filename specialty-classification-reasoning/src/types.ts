export type MedicalCase = {
  description: string;
  transcription: string;
  sample_name: string;
  medical_specialty: string;
  keywords: string;
};

export type EvalResult = {
  caseIndex: number;
  sampleName: string;
  goldLabel: string;
  predictedLabel: string;
  isCorrect: boolean;
  modelOutput: string;
  prompt: string;
};

export type EvalSummary = {
  total: number;
  correct: number;
  accuracy: number;
  bySpecialty: Record<string, { total: number; correct: number }>;
  results: EvalResult[];
};

export type PromptVariant = {
  name: string;
  description: string;
  systemPrompt: string;
};
