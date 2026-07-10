import { GoogleGenAI, Type, type Schema } from '@google/genai';
import { env, isAiConfigured } from '../config/env.js';
import { CRM_FIELD_ORDER, toCrmRecord, type CrmRecord, type RawRow } from '../types/crm.js';
import { buildBatchPrompt, SYSTEM_PROMPT } from '../utils/prompt.js';

export class AiError extends Error {
  status = 502;
  constructor(message: string) {
    super(message);
    this.name = 'AiError';
  }
}

const RECORD_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: Object.fromEntries(
    CRM_FIELD_ORDER.map((field) => [field, { type: Type.STRING }]),
  ),
  required: [...CRM_FIELD_ORDER],
  propertyOrdering: [...CRM_FIELD_ORDER],
};

const RESPONSE_SCHEMA: Schema = {
  type: Type.ARRAY,
  items: RECORD_SCHEMA,
};

let client: GoogleGenAI | null = null;
function getClient(): GoogleGenAI {
  if (!isAiConfigured) {
    throw new AiError(
      'AI is not configured. Set GEMINI_API_KEY in the backend environment.',
    );
  }
  if (!client) {
    client = new GoogleGenAI({ apiKey: env.geminiApiKey });
  }
  return client;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function extractBatch(
  headers: string[],
  rows: RawRow[],
  options: { maxAttempts?: number; signal?: AbortSignal } = {},
): Promise<CrmRecord[]> {
  const maxAttempts = options.maxAttempts ?? 3;
  const ai = getClient();
  const prompt = buildBatchPrompt(headers, rows);

  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    if (options.signal?.aborted) throw new AiError('Import was cancelled.');
    try {
      const response = await ai.models.generateContent({
        model: env.geminiModel,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
          temperature: 0,
        },
      });

      const text = response.text;
      if (!text) throw new AiError('Empty response from the AI model.');

      const parsed = JSON.parse(text) as unknown;
      if (!Array.isArray(parsed)) {
        throw new AiError('AI response was not a JSON array of records.');
      }
      return parsed.map((item) => toCrmRecord(item as Record<string, unknown>));
    } catch (error) {
      lastError = error;
      if (attempt < maxAttempts) {
        await sleep(2 ** (attempt - 1) * 500);
      }
    }
  }

  const detail = lastError instanceof Error ? lastError.message : String(lastError);
  throw new AiError(`AI extraction failed after ${maxAttempts} attempts: ${detail}`);
}
