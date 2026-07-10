import { createApp } from './app.js';
import { env, isAiConfigured } from './config/env.js';

const app = createApp();

app.listen(env.port, () => {
  console.log(`GrowEasy CSV Importer API listening on http://localhost:${env.port}`);
  console.log(`  AI model:      ${env.geminiModel}`);
  console.log(`  AI configured: ${isAiConfigured ? 'yes' : 'NO (set GEMINI_API_KEY)'}`);
  console.log(`  Batch size:    ${env.batchSize}`);
  console.log(`  Allowed CORS:  ${env.allowedOrigins.join(', ') || '(all)'}`);
});
