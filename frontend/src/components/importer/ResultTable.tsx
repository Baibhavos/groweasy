"use client";

import { CRM_FIELD_LABELS, CRM_FIELD_ORDER, type CrmRecord } from "@/lib/types";
import { StatusBadge } from "@/components/ui/StatusBadge";

function formatDate(value: string): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

export function ResultTable({ records }: { records: CrmRecord[] }) {
  if (records.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-zinc-200 py-10 text-center text-sm text-zinc-400 dark:border-zinc-800">
        No records were imported.
      </p>
    );
  }

  return (
    <div className="thin-scroll max-h-[480px] overflow-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
      <table className="min-w-full border-collapse text-sm">
        <thead className="sticky top-0 z-10 bg-zinc-50 dark:bg-zinc-800">
          <tr>
            <th className="sticky left-0 z-20 border-b border-zinc-200 bg-zinc-50 px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800">
              #
            </th>
            {CRM_FIELD_ORDER.map((field) => (
              <th
                key={field}
                className="whitespace-nowrap border-b border-zinc-200 px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:border-zinc-700 dark:text-zinc-400"
              >
                {CRM_FIELD_LABELS[field]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {records.map((record, index) => (
            <tr
              key={index}
              className="even:bg-zinc-50/60 hover:bg-orange-50/50 dark:even:bg-zinc-800/40 dark:hover:bg-zinc-800"
            >
              <td className="sticky left-0 z-10 border-b border-zinc-100 bg-inherit px-3 py-2 text-xs text-zinc-400 dark:border-zinc-800">
                {index + 1}
              </td>
              {CRM_FIELD_ORDER.map((field) => (
                <td
                  key={field}
                  className="max-w-xs truncate border-b border-zinc-100 px-4 py-2 text-zinc-700 dark:border-zinc-800 dark:text-zinc-300"
                  title={record[field]}
                >
                  {field === "crm_status" ? (
                    <StatusBadge status={record[field]} />
                  ) : field === "created_at" ? (
                    formatDate(record[field]) || (
                      <span className="text-zinc-300 dark:text-zinc-600">—</span>
                    )
                  ) : (
                    record[field] || <span className="text-zinc-300 dark:text-zinc-600">—</span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
