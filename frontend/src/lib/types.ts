export const CRM_FIELD_ORDER = [
  "created_at",
  "name",
  "email",
  "country_code",
  "mobile_without_country_code",
  "company",
  "city",
  "state",
  "country",
  "lead_owner",
  "crm_status",
  "crm_note",
  "data_source",
  "possession_time",
  "description",
] as const;

export type CrmField = (typeof CRM_FIELD_ORDER)[number];

export type CrmRecord = Record<CrmField, string>;

export interface SkippedRecord {
  row: Record<string, string>;
  reason: string;
}

export interface ImportResult {
  records: CrmRecord[];
  skipped: SkippedRecord[];
  totalImported: number;
  totalSkipped: number;
}

export interface ParsedCsv {
  headers: string[];
  rows: Record<string, string>[];
}

export type ImportStreamEvent =
  | { type: "start"; total: number }
  | { type: "progress"; processed: number; total: number; imported: number; skipped: number }
  | { type: "records"; records: CrmRecord[]; skipped: SkippedRecord[] }
  | { type: "result"; result: ImportResult }
  | { type: "error"; message: string };

export const CRM_FIELD_LABELS: Record<CrmField, string> = {
  created_at: "Created At",
  name: "Name",
  email: "Email",
  country_code: "Country Code",
  mobile_without_country_code: "Mobile",
  company: "Company",
  city: "City",
  state: "State",
  country: "Country",
  lead_owner: "Lead Owner",
  crm_status: "Status",
  crm_note: "CRM Note",
  data_source: "Data Source",
  possession_time: "Possession Time",
  description: "Description",
};
