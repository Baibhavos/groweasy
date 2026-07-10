import 'dotenv/config';

function optional(name: string, fallback: string): string {
  const value = process.env[name];
  return value === undefined || value.trim() === '' ? fallback : value.trim();
}

function toInt(value: string, fallback: number): number {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

const geminiApiKey = (process.env.GEMINI_API_KEY ?? '').trim();

export const env = {
  geminiApiKey,
  geminiModel: optional('GEMINI_MODEL', 'gemini-flash-latest'),
  port: toInt(optional('PORT', '4000'), 4000),
  allowedOrigins: optional('ALLOWED_ORIGIN', 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  batchSize: toInt(optional('BATCH_SIZE', '20'), 20),
  maxUploadBytes: toInt(optional('MAX_UPLOAD_MB', '5'), 5) * 1024 * 1024,
} as const;

export const isAiConfigured = geminiApiKey.length > 0;
