"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useImportCsv } from "@/hooks/useImportCsv";
import { parseCsvPreview } from "@/lib/csv";
import type { CrmRecord, ParsedCsv, SkippedRecord } from "@/lib/types";
import {
  ImportContext,
  type ImportContextValue,
  type ImportProgress,
  type ImportStep,
} from "./importContext";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export function ImportProvider({ children }: { children: React.ReactNode }) {
  const [step, setStep] = useState<ImportStep>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ParsedCsv | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);

  // Incremental state fed by the streamed events; the SWR hook owns the API call.
  const [progress, setProgress] = useState<ImportProgress | null>(null);
  const [records, setRecords] = useState<CrmRecord[]>([]);
  const [skipped, setSkipped] = useState<SkippedRecord[]>([]);
  const [cancelled, setCancelled] = useState(false);

  const {
    result,
    isLoading: isImporting,
    error: swrError,
    mutate,
    reset: resetImport,
  } = useImportCsv();

  const abortRef = useRef<AbortController | null>(null);

  const error = useMemo(() => {
    if (cancelled) return "Import cancelled.";
    return swrError?.message ?? null;
  }, [cancelled, swrError]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStep("upload");
    setFile(null);
    setPreview(null);
    setPreviewError(null);
    setProgress(null);
    setRecords([]);
    setSkipped([]);
    setCancelled(false);
    resetImport();
  }, [resetImport]);

  const clearFile = useCallback(() => {
    setFile(null);
    setPreview(null);
    setPreviewError(null);
    setStep("upload");
  }, []);

  const selectFile = useCallback((selected: File) => {
    setPreviewError(null);
    setRecords([]);
    setSkipped([]);
    setProgress(null);

    if (!selected.name.toLowerCase().endsWith(".csv")) {
      setPreviewError("Please upload a .csv file.");
      return;
    }
    if (selected.size > MAX_UPLOAD_BYTES) {
      setPreviewError("File is larger than the 5MB limit.");
      return;
    }

    const readerInstance = new FileReader();
    readerInstance.onload = () => {
      const text = String(readerInstance.result ?? "");
      const parsed = parseCsvPreview(text);
      if (parsed.headers.length === 0 || parsed.rows.length === 0) {
        setPreviewError("The CSV appears to be empty or has no data rows.");
        return;
      }
      setFile(selected);
      setPreview(parsed);
      setStep("preview");
    };
    readerInstance.onerror = () => setPreviewError("Could not read the file.");
    readerInstance.readAsText(selected);
  }, []);

  const runImport = useCallback(
    async (target: File) => {
      const controller = new AbortController();
      abortRef.current = controller;

      setCancelled(false);
      setRecords([]);
      setSkipped([]);
      setProgress(null);
      setStep("processing");

      await mutate({
        file: target,
        signal: controller.signal,
        onEvent: (event) => {
          switch (event.type) {
            case "start":
              setProgress({ processed: 0, total: event.total, imported: 0, skipped: 0 });
              break;
            case "records":
              setRecords((prev) => [...prev, ...event.records]);
              setSkipped((prev) => [...prev, ...event.skipped]);
              break;
            case "progress":
              setProgress({
                processed: event.processed,
                total: event.total,
                imported: event.imported,
                skipped: event.skipped,
              });
              break;
            case "result":
              setRecords(event.result.records);
              setSkipped(event.result.skipped);
              setStep("result");
              break;
          }
        },
      });

      abortRef.current = null;
    },
    [mutate],
  );

  const confirmImport = useCallback(async () => {
    if (file) await runImport(file);
  }, [file, runImport]);

  const retry = useCallback(async () => {
    if (file) await runImport(file);
  }, [file, runImport]);

  const cancelImport = useCallback(() => {
    setCancelled(true);
    abortRef.current?.abort();
  }, []);

  const value = useMemo<ImportContextValue>(
    () => ({
      step,
      file,
      preview,
      previewError,
      progress,
      records,
      skipped,
      result,
      error,
      isImporting,
      selectFile,
      clearFile,
      confirmImport,
      cancelImport,
      retry,
      reset,
    }),
    [
      step,
      file,
      preview,
      previewError,
      progress,
      records,
      skipped,
      result,
      error,
      isImporting,
      selectFile,
      clearFile,
      confirmImport,
      cancelImport,
      retry,
      reset,
    ],
  );

  return <ImportContext.Provider value={value}>{children}</ImportContext.Provider>;
}
