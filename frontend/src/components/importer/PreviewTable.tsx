"use client";

import { useImport } from "@/hooks/useImport";
import { Button } from "@/components/ui/Button";

const MAX_PREVIEW_ROWS = 100;

export function PreviewTable() {
  const { file, preview, clearFile, confirmImport } = useImport();
  if (!preview || !file) return null;

  const rows = preview.rows.slice(0, MAX_PREVIEW_ROWS);
  const hiddenCount = preview.rows.length - rows.length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <path d="M14 2v6h6" />
            </svg>
          </div>
          <div>
            <p className="font-semibold text-zinc-900 dark:text-zinc-100">{file.name}</p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {preview.rows.length} rows · {preview.headers.length} columns ·{" "}
              {(file.size / 1024).toFixed(1)} KB
            </p>
          </div>
        </div>
        <button
          onClick={clearFile}
          className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800"
          aria-label="Remove file"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="thin-scroll max-h-[440px] overflow-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
        <table className="min-w-full border-collapse text-sm">
          <thead className="sticky top-0 z-10 bg-zinc-50 dark:bg-zinc-800">
            <tr>
              <th className="sticky left-0 z-20 border-b border-zinc-200 bg-zinc-50 px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800">
                #
              </th>
              {preview.headers.map((header) => (
                <th
                  key={header}
                  className="whitespace-nowrap border-b border-zinc-200 px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:border-zinc-700 dark:text-zinc-400"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr
                key={index}
                className="even:bg-zinc-50/60 hover:bg-orange-50/50 dark:even:bg-zinc-800/40 dark:hover:bg-zinc-800"
              >
                <td className="sticky left-0 z-10 border-b border-zinc-100 bg-inherit px-3 py-2 text-xs text-zinc-400 dark:border-zinc-800">
                  {index + 1}
                </td>
                {preview.headers.map((header) => (
                  <td
                    key={header}
                    className="max-w-xs truncate border-b border-zinc-100 px-4 py-2 text-zinc-700 dark:border-zinc-800 dark:text-zinc-300"
                    title={row[header]}
                  >
                    {row[header] || <span className="text-zinc-300 dark:text-zinc-600">—</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {hiddenCount > 0 && (
        <p className="text-center text-xs text-zinc-400">
          Showing first {MAX_PREVIEW_ROWS} of {preview.rows.length} rows. All rows will be imported.
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={clearFile}>
          Cancel
        </Button>
        <Button onClick={confirmImport}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 13l4 4L19 7" />
          </svg>
          Confirm & Import with AI
        </Button>
      </div>
    </div>
  );
}
