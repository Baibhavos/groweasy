import {
  CRM_STATUS_VALUES,
  DATA_SOURCE_VALUES,
  type CrmRecord,
  type CrmStatus,
  type DataSource,
} from '../types/crm.js';

export function escapeCsvCell(value: string): string {
  return value.replace(/\r\n|\r|\n/g, '\\n').replace(/\t/g, ' ').trim();
}

export function normalizeStatus(value: string): CrmStatus | '' {
  const upper = value.trim().toUpperCase();
  return (CRM_STATUS_VALUES as readonly string[]).includes(upper) ? (upper as CrmStatus) : '';
}

export function normalizeDataSource(value: string): DataSource | '' {
  const lower = value.trim().toLowerCase();
  return (DATA_SOURCE_VALUES as readonly string[]).includes(lower) ? (lower as DataSource) : '';
}

export function normalizeCreatedAt(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  const timestamp = Date.parse(trimmed);
  if (Number.isNaN(timestamp)) return '';
  return new Date(timestamp).toISOString();
}

export function hasNoContact(record: CrmRecord): boolean {
  return record.email.trim() === '' && record.mobile_without_country_code.trim() === '';
}

export function normalizeRecord(record: CrmRecord): CrmRecord {
  const normalized: CrmRecord = { ...record };
  for (const key of Object.keys(normalized) as (keyof CrmRecord)[]) {
    normalized[key] = escapeCsvCell(normalized[key] ?? '');
  }
  normalized.created_at = normalizeCreatedAt(normalized.created_at);
  normalized.crm_status = normalizeStatus(normalized.crm_status);
  normalized.data_source = normalizeDataSource(normalized.data_source);
  return normalized;
}
