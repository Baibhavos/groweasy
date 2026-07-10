"use client";

import { useImport } from "@/hooks/useImport";
import { Button } from "@/components/ui/Button";

export function ProgressBar() {
  const { progress, records, skipped, cancelImport, error } = useImport();

  const total = progress?.total ?? 0;
  const processed = progress?.processed ?? 0;
  const percent = total > 0 ? Math.round((processed / total) * 100) : 0;

  return (
    <div className="space-y-6 py-4">
      <div className="flex flex-col items-center text-center">
        <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-orange-200 border-t-orange-500 dark:border-orange-500/20 dark:border-t-orange-400" />
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Extracting leads with AI…
        </h3>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Mapping your columns into the GrowEasy CRM format. This may take a moment.
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-sm font-medium text-zinc-600 dark:text-zinc-300">
          <span>
            {processed} / {total || "…"} rows
          </span>
          <span>{percent}%</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-orange-400 to-orange-500 transition-all duration-500 ease-out"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-emerald-50 px-4 py-3 text-center dark:bg-emerald-500/10">
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {records.length}
          </p>
          <p className="text-xs font-medium text-emerald-700/70 dark:text-emerald-300/70">
            Imported
          </p>
        </div>
        <div className="rounded-xl bg-amber-50 px-4 py-3 text-center dark:bg-amber-500/10">
          <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{skipped.length}</p>
          <p className="text-xs font-medium text-amber-700/70 dark:text-amber-300/70">Skipped</p>
        </div>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
          {error}
        </p>
      )}

      <div className="flex justify-center">
        <Button variant="ghost" onClick={cancelImport}>
          Cancel import
        </Button>
      </div>
    </div>
  );
}
