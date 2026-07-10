import { z } from 'zod';

/** Allowed CRM lead status values. The AI must map to exactly one of these. */
export const CRM_STATUS_VALUES = [
  'GOOD_LEAD_FOLLOW_UP',
  'DID_NOT_CONNECT',
  'BAD_LEAD',
  'SALE_DONE',
] as const;

/** Allowed data source values. If none match confidently, the field is left blank. */
export const DATA_SOURCE_VALUES = [
  'leads_on_demand',
  'meridian_tower',
  'eden_park',
  'varah_swamy',
  'sarjapur_plots',
] as const;

export type CrmStatus = (typeof CRM_STATUS_VALUES)[number];
export type DataSource = (typeof DATA_SOURCE_VALUES)[number];

export const CrmRecordSchema = z.object({
  created_at: z.string(),
  name: z.string(),
  email: z.string(),
  country_code: z.string(),
  mobile_without_country_code: z.string(),
  company: z.string(),
  city: z.string(),
  state: z.string(),
  country: z.string(),
  lead_owner: z.string(),
  crm_status: z.string(),
  crm_note: z.string(),
  data_source: z.string(),
  possession_time: z.string(),
  description: z.string(),
});

export type CrmRecord = z.infer<typeof CrmRecordSchema>;

export const CRM_FIELD_ORDER: (keyof CrmRecord)[] = [
  'created_at',
  'name',
  'email',
  'country_code',
  'mobile_without_country_code',
  'company',
  'city',
  'state',
  'country',
  'lead_owner',
  'crm_status',
  'crm_note',
  'data_source',
  'possession_time',
  'description',
];

export type RawRow = Record<string, string>;

export interface SkippedRecord {
  row: RawRow;
  reason: string;
}

export interface ImportResult {
  records: CrmRecord[];
  skipped: SkippedRecord[];
  totalImported: number;
  totalSkipped: number;
}

export type ImportStreamEvent =
  | { type: 'start'; total: number }
  | { type: 'progress'; processed: number; total: number; imported: number; skipped: number }
  | { type: 'records'; records: CrmRecord[]; skipped: SkippedRecord[] }
  | { type: 'result'; result: ImportResult }
  | { type: 'error'; message: string };

function blank(): CrmRecord {
  return {
    created_at: '',
    name: '',
    email: '',
    country_code: '',
    mobile_without_country_code: '',
    company: '',
    city: '',
    state: '',
    country: '',
    lead_owner: '',
    crm_status: '',
    crm_note: '',
    data_source: '',
    possession_time: '',
    description: '',
  };
}

export function toCrmRecord(input: Partial<Record<keyof CrmRecord, unknown>>): CrmRecord {
  const record = blank();
  for (const key of CRM_FIELD_ORDER) {
    const value = input[key];
    if (value === null || value === undefined) continue;
    record[key] = String(value).trim();
  }
  return record;
}
