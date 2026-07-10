import { ImportProvider } from "@/context/ImportProvider";
import { CsvImporter } from "@/components/importer/CsvImporter";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-1 flex-col bg-background">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-zinc-900">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 3v18h18" />
              <path d="m19 9-5 5-4-4-3 3" />
            </svg>
          </div>
          <span className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            GrowEasy
          </span>
        </div>
        <ThemeToggle />
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center px-4 py-6 sm:px-6 sm:py-10">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 sm:text-4xl">
            AI-Powered CSV Importer
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-zinc-500 dark:text-zinc-400">
            Upload a CSV from anywhere — Facebook, Google Ads, Excel, a real-estate CRM — and let AI
            intelligently map any column layout into the GrowEasy CRM lead format.
          </p>
        </div>

        <ImportProvider>
          <CsvImporter />
        </ImportProvider>
      </main>

      <footer className="mx-auto w-full max-w-5xl px-4 py-6 text-center text-xs text-zinc-400 sm:px-6">
        Built for the GrowEasy assignment · Next.js + Express + Gemini
      </footer>
    </div>
  );
}
