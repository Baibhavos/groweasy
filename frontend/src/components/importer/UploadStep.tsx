"use client";

import { useCallback, useRef, useState } from "react";
import { useImport } from "@/hooks/useImport";
import { Button } from "@/components/ui/Button";

const SAMPLE_CSV = `Full Name,E-mail Address,Phone,Company,City,Lead Status,Notes
John Doe,john.doe@example.com,+91 9876543210,GrowEasy,Mumbai,Interested - Follow Up,Client asking to reschedule demo
Sarah Johnson,sarah.johnson@example.com,+91 9876543211,Tech Solutions,Bangalore,No Answer,"Person was busy, will try again next week"
Rajesh Patel,,+91 9876543212,Startup Inc,Delhi,Not Interested,Do not contact again
Priya Singh,priya.singh@example.com;priya.alt@example.com,+91 9876543213,Enterprise Corp,Pune,Closed Won,Deal closed onboarding in progress
Anonymous Lead,,,Unknown,,New,No contact details provided
`;

export function UploadStep() {
  const { selectFile, previewError } = useImport();
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      const file = files?.[0];
      if (file) selectFile(file);
    },
    [selectFile],
  );

  const onDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setIsDragging(false);
      handleFiles(event.dataTransfer.files);
    },
    [handleFiles],
  );

  const downloadSample = useCallback(() => {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "sample_leads.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }, []);

  return (
    <div className="space-y-4">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-colors ${
          isDragging
            ? "border-orange-400 bg-orange-50 dark:bg-orange-500/10"
            : "border-zinc-300 hover:border-orange-300 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:border-orange-500/50 dark:hover:bg-zinc-800/50"
        }`}
      >
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-orange-100 text-orange-500 dark:bg-orange-500/15">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v12m0-12 4 4m-4-4-4 4" />
            <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
          </svg>
        </div>
        <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          Drop your CSV file here
        </p>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">or click to browse files</p>
        <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 text-xs text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
          Supported file: .csv (max 5MB)
        </span>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {previewError && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
          {previewError}
        </p>
      )}

      <div className="flex justify-center">
        <Button variant="ghost" onClick={downloadSample} className="text-sm">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <path d="M14 2v6h6M12 18v-6m0 6-2-2m2 2 2-2" />
          </svg>
          Download sample CSV template
        </Button>
      </div>
    </div>
  );
}
