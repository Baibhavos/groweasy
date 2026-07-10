"use client";

import { useState } from "react";
import { useImport } from "@/hooks/useImport";
import { Button } from "@/components/ui/Button";
import { ResultTable } from "./ResultTable";
import { SkippedTable } from "./SkippedTable";

type Tab = "imported" | "skipped";

export function ResultStep() {
  const { records, skipped, reset, error } = useImport();
  const [tab, setTab] = useState<Tab>("imported");

  const total = records.length + skipped.length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard label="Total Processed" value={total} tone="neutral" />
        <SummaryCard label="Imported" value={records.length} tone="success" />
        <SummaryCard label="Skipped" value={skipped.length} tone="warning" />
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
          {error}
        </p>
      )}

      <div className="flex gap-2 border-b border-zinc-200 dark:border-zinc-800">
        <TabButton active={tab === "imported"} onClick={() => setTab("imported")}>
          Imported ({records.length})
        </TabButton>
        <TabButton active={tab === "skipped"} onClick={() => setTab("skipped")}>
          Skipped ({skipped.length})
        </TabButton>
      </div>

      {tab === "imported" ? (
        <ResultTable records={records} />
      ) : skipped.length > 0 ? (
        <SkippedTable skipped={skipped} />
      ) : (
        <p className="rounded-xl border border-dashed border-zinc-200 py-10 text-center text-sm text-zinc-400 dark:border-zinc-800">
          No records were skipped. 🎉
        </p>
      )}

      <div className="flex justify-end">
        <Button onClick={reset}>Import another file</Button>
      </div>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "neutral" | "success" | "warning";
}) {
  const tones = {
    neutral: "bg-zinc-50 text-zinc-900 dark:bg-zinc-800/60 dark:text-zinc-100",
    success: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
    warning: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
  };
  return (
    <div className={`rounded-xl px-5 py-4 ${tones[tone]}`}>
      <p className="text-3xl font-bold">{value}</p>
      <p className="mt-0.5 text-sm font-medium opacity-70">{label}</p>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
        active
          ? "border-orange-500 text-orange-600 dark:text-orange-400"
          : "border-transparent text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
      }`}
    >
      {children}
    </button>
  );
}
