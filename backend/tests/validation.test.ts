import { describe, expect, it } from 'vitest';
import { toCrmRecord } from '../src/types/crm.js';
import {
  escapeCsvCell,
  hasNoContact,
  normalizeCreatedAt,
  normalizeDataSource,
  normalizeRecord,
  normalizeStatus,
} from '../src/utils/validation.js';

describe('escapeCsvCell', () => {
  it('replaces newlines with the literal escape sequence', () => {
    expect(escapeCsvCell('line one\nline two')).toBe('line one\\nline two');
    expect(escapeCsvCell('a\r\nb')).toBe('a\\nb');
  });

  it('collapses tabs and trims', () => {
    expect(escapeCsvCell('  a\tb  ')).toBe('a b');
  });
});

describe('normalizeStatus', () => {
  it('accepts allowed values case-insensitively', () => {
    expect(normalizeStatus('sale_done')).toBe('SALE_DONE');
    expect(normalizeStatus('GOOD_LEAD_FOLLOW_UP')).toBe('GOOD_LEAD_FOLLOW_UP');
  });

  it('blanks unknown values', () => {
    expect(normalizeStatus('interested')).toBe('');
    expect(normalizeStatus('')).toBe('');
  });
});

describe('normalizeDataSource', () => {
  it('accepts allowed values case-insensitively', () => {
    expect(normalizeDataSource('Eden_Park')).toBe('eden_park');
  });

  it('blanks unknown values', () => {
    expect(normalizeDataSource('facebook')).toBe('');
  });
});

describe('normalizeCreatedAt', () => {
  it('normalizes a parseable date to ISO', () => {
    expect(normalizeCreatedAt('2026-05-13 14:20:48')).toBe(
      new Date('2026-05-13 14:20:48').toISOString(),
    );
  });

  it('returns empty string for unparseable input', () => {
    expect(normalizeCreatedAt('not a date')).toBe('');
    expect(normalizeCreatedAt('')).toBe('');
  });
});

describe('hasNoContact', () => {
  it('is true when both email and mobile are blank', () => {
    expect(hasNoContact(toCrmRecord({ name: 'A' }))).toBe(true);
  });

  it('is false when an email exists', () => {
    expect(hasNoContact(toCrmRecord({ email: 'a@b.com' }))).toBe(false);
  });

  it('is false when a mobile exists', () => {
    expect(hasNoContact(toCrmRecord({ mobile_without_country_code: '999' }))).toBe(false);
  });
});

describe('normalizeRecord', () => {
  it('enforces enums, dates, and CSV-safety together', () => {
    const record = normalizeRecord(
      toCrmRecord({
        created_at: '2026-05-13 14:20:48',
        email: 'a@b.com',
        crm_status: 'won',
        data_source: 'eden_park',
        crm_note: 'note\nwith break',
      }),
    );
    expect(record.crm_status).toBe(''); // 'won' is not an allowed literal
    expect(record.data_source).toBe('eden_park');
    expect(record.crm_note).toBe('note\\nwith break');
    expect(record.created_at).toBe(new Date('2026-05-13 14:20:48').toISOString());
  });
});
