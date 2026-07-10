# GrowEasy CSV Importer — Frontend

Next.js 16 (App Router) + React 19 + Tailwind CSS v4 UI for the AI-powered CSV importer.

See the [root README](../README.md) for the full project overview, architecture, and setup.

## Quick start

```bash
npm install
cp .env.local.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:4000
npm run dev                        # http://localhost:3000
```

The backend (see `../backend`) must be running for the import step to work.

## Architecture notes

- All API interaction and import state live in `src/context/ImportProvider.tsx`. Components are presentational and read state/actions via the `useImport()` hook (`src/hooks/useImport.ts`).
- `src/lib/api.ts` is a pure transport helper that POSTs the CSV and parses the backend's NDJSON stream.
- `src/lib/csv.ts` is a dependency-free CSV parser used only for the client-side preview; the backend re-parses authoritatively.
