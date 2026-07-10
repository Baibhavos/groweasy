import { describe, expect, it } from 'vitest';
import { batchRows, CsvParseError, parseCsv } from '../src/services/csv.service.js';

describe('parseCsv', () => {
  it('parses headers and rows', () => {
    const csv = 'name,email\nJohn,john@x.com\nJane,jane@x.com';
    const { headers, rows } = parseCsv(Buffer.from(csv));
    expect(headers).toEqual(['name', 'email']);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toEqual({ name: 'John', email: 'john@x.com' });
  });

  it('handles quoted values containing commas', () => {
    const csv = 'name,note\n"Doe, John","busy, will retry"';
    const { rows } = parseCsv(Buffer.from(csv));
    expect(rows[0].name).toBe('Doe, John');
    expect(rows[0].note).toBe('busy, will retry');
  });

  it('names blank headers', () => {
    const csv = 'name,,email\nJohn,x,john@x.com';
    const { headers } = parseCsv(Buffer.from(csv));
    expect(headers).toContain('column_2');
  });

  it('throws on empty input', () => {
    expect(() => parseCsv(Buffer.from(''))).toThrow(CsvParseError);
  });
});

describe('batchRows', () => {
  it('splits into batches of the given size', () => {
    const rows = [1, 2, 3, 4, 5];
    expect(batchRows(rows, 2)).toEqual([[1, 2], [3, 4], [5]]);
  });

  it('returns a single batch when size covers everything', () => {
    expect(batchRows([1, 2], 10)).toEqual([[1, 2]]);
  });
});
