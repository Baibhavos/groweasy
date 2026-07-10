"use client";

import { useImport } from "@/hooks/useImport";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { UploadStep } from "./UploadStep";
import { PreviewTable } from "./PreviewTable";
import { ProgressBar } from "./ProgressBar";
import { ResultStep } from "./ResultStep";

const STEPS = [
  { key: "upload", label: "Upload" },
  { key: "preview", label: "Preview" },
  { key: "processing", label: "Extract" },
  { key: "result", label: "Result" },
] as const;

const STEP_TITLES: Record<string, { title: string; subtitle: string }> = {
  upload: {
    title: "Import Leads via CSV",
    subtitle: "Upload a CSV file to bulk-import leads into your CRM.",
  },
  preview: {
    title: "Preview your data",
    subtitle: "Review the raw rows below, then confirm to extract with AI.",
  },
  processing: {
    title: "Processing import",
    subtitle: "The AI is mapping your columns into CRM fields.",
  },
  result: {
    title: "Import complete",
    subtitle: "Here are your extracted CRM records.",
  },
};

export function CsvImporter() {
  const { step, error, isImporting, retry } = useImport();
  const activeIndex = STEPS.findIndex((s) => s.key === step);
  const { title, subtitle } = STEP_TITLES[step];

  return (
    <Card className="w-full max-w-5xl p-6 sm:p-8">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">{title}</h2>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p>
      </div>

      <Stepper activeIndex={activeIndex} />

      <div className="mt-8">
        {step === "upload" && <UploadStep />}
        {step === "preview" && <PreviewTable />}
        {step === "processing" && (
          <>
            <ProgressBar />
            {error && !isImporting && (
              <div className="mt-4 flex justify-center">
                <Button onClick={retry}>Retry import</Button>
              </div>
            )}
          </>
        )}
        {step === "result" && <ResultStep />}
      </div>
    </Card>
  );
}

function Stepper({ activeIndex }: { activeIndex: number }) {
  return (
    <div className="flex items-center">
      {STEPS.map((s, index) => {
        const isDone = index < activeIndex;
        const isActive = index === activeIndex;
        return (
          <div key={s.key} className="flex flex-1 items-center last:flex-none">
            <div className="flex items-center gap-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-orange-500 text-white"
                    : isDone
                      ? "bg-emerald-500 text-white"
                      : "bg-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
                }`}
              >
                {isDone ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  index + 1
                )}
              </div>
              <span
                className={`hidden text-sm font-medium sm:inline ${
                  isActive || isDone
                    ? "text-zinc-900 dark:text-zinc-100"
                    : "text-zinc-400 dark:text-zinc-500"
                }`}
              >
                {s.label}
              </span>
            </div>
            {index < STEPS.length - 1 && (
              <div
                className={`mx-3 h-0.5 flex-1 rounded transition-colors ${
                  isDone ? "bg-emerald-500" : "bg-zinc-200 dark:bg-zinc-800"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
