import type { Request, Response } from 'express';
import { isAiConfigured } from '../config/env.js';
import { runImport } from '../services/import.service.js';
import type { ImportStreamEvent } from '../types/crm.js';

export async function importCsv(req: Request, res: Response): Promise<void> {
  if (!req.file) {
    res.status(400).json({ error: 'No CSV file uploaded. Send it as form field "file".' });
    return;
  }

  if (!isAiConfigured) {
    res.status(503).json({
      error: 'AI is not configured on the server. Set GEMINI_API_KEY and restart.',
    });
    return;
  }

  res.status(200);
  res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('X-Accel-Buffering', 'no');

  const controller = new AbortController();
  let finished = false;
  res.on('close', () => {
    if (!finished) controller.abort();
  });

  const write = (event: ImportStreamEvent) => {
    res.write(`${JSON.stringify(event)}\n`);
  };

  try {
    const iterator = runImport(req.file.buffer, { signal: controller.signal });
    for await (const event of iterator) {
      write(event);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Import failed.';
    write({ type: 'error', message });
  } finally {
    finished = true;
    res.end();
  }
}
