import { env } from '../config/env.js';
import {
  type CrmRecord,
  type ImportResult,
  type ImportStreamEvent,
  type SkippedRecord,
} from '../types/crm.js';
import { hasNoContact, normalizeRecord } from '../utils/validation.js';
import { extractBatch } from './ai.service.js';
import { batchRows, parseCsv } from './csv.service.js';

interface ImportOptions {
  batchSize?: number;
  signal?: AbortSignal;
}

export async function* runImport(
  buffer: Buffer,
  options: ImportOptions = {},
): AsyncGenerator<ImportStreamEvent, ImportResult, void> {
  const batchSize = options.batchSize ?? env.batchSize;
  const { headers, rows } = parseCsv(buffer);

  const records: CrmRecord[] = [];
  const skipped: SkippedRecord[] = [];
  let processed = 0;

  yield { type: 'start', total: rows.length };

  const batches = batchRows(rows, batchSize);

  for (const batch of batches) {
    if (options.signal?.aborted) break;

    const batchRecords: CrmRecord[] = [];
    const batchSkipped: SkippedRecord[] = [];

    try {
      const extracted = await extractBatch(headers, batch, { signal: options.signal });

      batch.forEach((rawRow, index) => {
        const raw = extracted[index];
        if (!raw) {
          batchSkipped.push({ row: rawRow, reason: 'No AI output produced for this row.' });
          return;
        }
        const record = normalizeRecord(raw);
        if (hasNoContact(record)) {
          batchSkipped.push({ row: rawRow, reason: 'Missing both email and mobile number.' });
          return;
        }
        batchRecords.push(record);
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'AI batch failed.';
      for (const rawRow of batch) {
        batchSkipped.push({ row: rawRow, reason });
      }
    }

    records.push(...batchRecords);
    skipped.push(...batchSkipped);
    processed += batch.length;

    if (batchRecords.length || batchSkipped.length) {
      yield { type: 'records', records: batchRecords, skipped: batchSkipped };
    }
    yield {
      type: 'progress',
      processed,
      total: rows.length,
      imported: records.length,
      skipped: skipped.length,
    };
  }

  const result: ImportResult = {
    records,
    skipped,
    totalImported: records.length,
    totalSkipped: skipped.length,
  };
  yield { type: 'result', result };
  return result;
}
