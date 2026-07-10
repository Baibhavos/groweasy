"use client";

import type { SkippedRecord } from "@/lib/types";

export function SkippedTable({ skipped }: { skipped: SkippedRecord[] }) {
  if (skipped.length === 0) return null;

  const columns = Object.keys(skipped[0]?.row ?? {});

  return (
    <div className="thin-scroll max-h-[360px] overflow-auto rounded-xl border border-amber-200 dark:border-amber-500/30">
      <table className="min-w-full border-collapse text-sm">
        <thead className="sticky top-0 z-10 bg-amber-50 dark:bg-amber-500/10">
          <tr>
            <th className="whitespace-nowrap border-b border-amber-200 px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-amber-700 dark:border-amber-500/30 dark:text-amber-300">
              Reason
            </th>
            {columns.map((column) => (
              <th
                key={column}
                className="whitespace-nowrap border-b border-amber-200 px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-amber-700/70 dark:border-amber-500/30 dark:text-amber-300/70"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {skipped.map((item, index) => (
            <tr key={index} className="hover:bg-amber-50/50 dark:hover:bg-amber-500/5">
              <td className="whitespace-nowrap border-b border-amber-100 px-4 py-2 font-medium text-amber-700 dark:border-amber-500/20 dark:text-amber-300">
                {item.reason}
              </td>
              {columns.map((column) => (
                <td
                  key={column}
                  className="max-w-xs truncate border-b border-amber-100 px-4 py-2 text-zinc-600 dark:border-amber-500/20 dark:text-zinc-400"
                  title={item.row[column]}
                >
                  {item.row[column] || <span className="text-zinc-300 dark:text-zinc-600">—</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
