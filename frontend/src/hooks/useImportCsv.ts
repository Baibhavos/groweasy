"use client";

import { useCallback } from "react";
import useSWRMutation from "swr/mutation";
import { streamImport } from "@/lib/api";
import type { ImportResult, ImportStreamEvent } from "@/lib/types";

const IMPORT_KEY = "/api/import";

export interface ImportArg {
  file: File;
  signal?: AbortSignal;
  onEvent?: (event: ImportStreamEvent) => void;
}

export function useImportCsv() {
  const fetcher = useCallback(
    async (_key: string, { arg }: { arg: ImportArg }): Promise<ImportResult> => {
      let finalResult: ImportResult | null = null;
      let streamedError: string | null = null;

      await streamImport(arg.file, {
        signal: arg.signal,
        onEvent: (event) => {
          if (event.type === "result") finalResult = event.result;
          if (event.type === "error") streamedError = event.message;
          arg.onEvent?.(event);
        },
      });

      if (streamedError) throw new Error(streamedError);
      if (!finalResult) throw new Error("Import did not complete.");
      return finalResult;
    },
    [],
  );

  const { trigger, data, isMutating, error, reset } = useSWRMutation<
    ImportResult,
    Error,
    typeof IMPORT_KEY,
    ImportArg
  >(IMPORT_KEY, fetcher);

  return {
    result: data ?? null,
    isLoading: isMutating,
    error: error ?? null,
    mutate: (arg: ImportArg) => trigger(arg, { throwOnError: false }),
    reset,
  };
}
