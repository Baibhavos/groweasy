import { parse } from 'csv-parse/sync';
import type { RawRow } from '../types/crm.js';

export interface ParsedCsv {
  headers: string[];
  rows: RawRow[];
}

export class CsvParseError extends Error {
  status = 400;
  constructor(message: string) {
    super(message);
    this.name = 'CsvParseError';
  }
}

export function parseCsv(buffer: Buffer): ParsedCsv {
  let records: Record<string, string>[];
  try {
    records = parse(buffer, {
      columns: (header: string[]) => header.map((h, i) => h.trim() || `column_${i + 1}`),
      skip_empty_lines: true,
      trim: true,
      bom: true,
      relax_column_count: true,
      relax_quotes: true,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown CSV parsing error';
    throw new CsvParseError(`Could not parse CSV file: ${message}`);
  }

  if (records.length === 0) {
    throw new CsvParseError('The CSV file is empty or has no data rows.');
  }

  const headers = Object.keys(records[0]);
  const rows: RawRow[] = records.map((record) => {
    const row: RawRow = {};
    for (const key of headers) {
      row[key] = record[key] ?? '';
    }
    return row;
  });

  return { headers, rows };
}

export function batchRows<T>(rows: T[], size: number): T[][] {
  if (size <= 0) return [rows];
  const batches: T[][] = [];
  for (let i = 0; i < rows.length; i += size) {
    batches.push(rows.slice(i, i + size));
  }
  return batches;
}
