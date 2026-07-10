"use client";

import { createContext } from "react";
import type { CrmRecord, ImportResult, ParsedCsv, SkippedRecord } from "@/lib/types";

export type ImportStep = "upload" | "preview" | "processing" | "result";

export interface ImportProgress {
  processed: number;
  total: number;
  imported: number;
  skipped: number;
}

export interface ImportContextValue {
  step: ImportStep;
  file: File | null;
  preview: ParsedCsv | null;
  previewError: string | null;

  progress: ImportProgress | null;
  records: CrmRecord[];
  skipped: SkippedRecord[];
  result: ImportResult | null;
  error: string | null;
  isImporting: boolean;

  selectFile: (file: File) => void;
  clearFile: () => void;
  confirmImport: () => Promise<void>;
  cancelImport: () => void;
  retry: () => Promise<void>;
  reset: () => void;
}

export const ImportContext = createContext<ImportContextValue | null>(null);
