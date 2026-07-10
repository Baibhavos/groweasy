# GrowEasy — AI-Powered CSV Importer

Upload a CSV lead export from **anywhere** (Facebook Lead Ads, Google Ads, Excel, a real-estate CRM, a marketing agency dump, or a hand-made spreadsheet) and let an LLM intelligently map the messy, arbitrary columns into the fixed **GrowEasy CRM** lead schema.

The hard part isn't parsing CSV — it's handling wildly different column names, layouts, and structures. This project solves that with careful prompt engineering plus deterministic, code-side validation.

- **Frontend:** Next.js 16 (App Router) + React 19 + Tailwind CSS v4
- **Backend:** Node.js + Express (TypeScript)
- **AI:** Google Gemini via the official `@google/genai` SDK (structured JSON output)

---

## Features

**Core flow (4 steps)**
1. **Upload** — drag & drop or file picker (`.csv`, max 5 MB).
2. **Preview** — client-side parse into a responsive table with sticky headers and horizontal/vertical scroll. No AI runs yet.
3. **Confirm** — only on confirmation does the frontend call the backend.
4. **Result** — AI-extracted CRM records, plus skipped records (with reasons) and imported/skipped totals.

**Engineering highlights**
- Intelligent AI field mapping with all spec rules enforced (allowed status/data-source enums, `new Date()`-parseable dates, first email/mobile with extras appended to `crm_note`, single-CSV-row safety, skip records with no email *and* no mobile).
- **Batch processing** of rows to the LLM (configurable batch size).
- **Retry with exponential backoff** per batch; a permanently failing batch skips its rows (with the reason) instead of failing the whole import.
- **Streaming progress** — the backend streams NDJSON events, so the UI shows a live progress bar and incremental counts.
- Clean architecture (routes → controllers → services → utils), full **type safety**, and **unit tests** (Vitest).
- **Dark mode**, responsive layout, loading/error states.
- **Docker** setup for the backend.
- React **Context provider** pattern on the frontend: all API/import state lives in `ImportProvider`; components are presentational and consume it via a `useImport()` hook.

---

## Project structure

```
groweasy/
├── backend/           Express + TypeScript API
│   └── src/
│       ├── config/        env loading
│       ├── controllers/   request handlers (NDJSON streaming)
│       ├── middleware/     multer upload + error handling
│       ├── routes/         route definitions
│       ├── services/       csv parsing, Gemini AI, import orchestration
│       ├── types/          CRM schema, enums, stream event types
│       └── utils/          extraction prompt + validation/normalization
├── frontend/          Next.js app
│   └── src/
│       ├── app/            layout + page (wraps ImportProvider)
│       ├── components/     importer steps + UI primitives
│       ├── context/        ImportProvider + context object
│       ├── hooks/          useImport()
│       └── lib/            api transport, csv preview parser, shared types
└── samples/           example messy CSVs for testing
```

---

## Prerequisites

- Node.js 20+ (tested on Node 24)
- A Google Gemini API key — get one free at https://aistudio.google.com/apikey

---

## Getting started (local)

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env        # then edit .env and set GEMINI_API_KEY
npm run dev                 # starts on http://localhost:4000
```

Backend environment variables (`backend/.env`):

| Variable         | Default              | Description                                   |
| ---------------- | -------------------- | --------------------------------------------- |
| `GEMINI_API_KEY` | —                    | **Required.** Your Gemini API key.            |
| `GEMINI_MODEL`   | `gemini-2.5-flash`   | Model used for extraction.                    |
| `PORT`           | `4000`               | Server port.                                  |
| `ALLOWED_ORIGIN` | `http://localhost:3000` | Comma-separated allowed CORS origins.      |
| `BATCH_SIZE`     | `20`                 | Rows sent to the AI per batch.                |
| `MAX_UPLOAD_MB`  | `5`                  | Max upload size in MB.                         |

### 2. Frontend

```bash
cd frontend
npm install
cp .env.local.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:4000
npm run dev                        # starts on http://localhost:3000
```

Open http://localhost:3000, upload a file from `samples/`, preview it, and click **Confirm & Import with AI**.

---

## API

### `GET /api/health`
Returns `{ status, aiConfigured, model }`.

### `POST /api/import`
Multipart form upload — field name `file` (a `.csv`). Responds with a stream of newline-delimited JSON (`application/x-ndjson`):

```jsonc
{"type":"start","total":42}
{"type":"records","records":[/* CrmRecord[] */],"skipped":[/* {row, reason}[] */]}
{"type":"progress","processed":20,"total":42,"imported":18,"skipped":2}
{"type":"result","result":{"records":[...],"skipped":[...],"totalImported":38,"totalSkipped":4}}
```

Example:

```bash
curl -N -F "file=@samples/google_ads_export.csv" http://localhost:4000/api/import
```

---

## CRM schema

`created_at, name, email, country_code, mobile_without_country_code, company, city, state, country, lead_owner, crm_status, crm_note, data_source, possession_time, description`

- **`crm_status`** ∈ `GOOD_LEAD_FOLLOW_UP | DID_NOT_CONNECT | BAD_LEAD | SALE_DONE` (else blank)
- **`data_source`** ∈ `leads_on_demand | meridian_tower | eden_park | varah_swamy | sarjapur_plots` (else blank)
- **`created_at`** is normalized to an ISO string that `new Date()` can parse
- Rows with neither email nor mobile are **skipped**

---

## Testing

```bash
cd backend
npm test        # Vitest unit tests (validation + CSV parsing)
```

---

## Docker (backend)

```bash
cd backend
docker build -t groweasy-importer-api .
docker run -p 4000:4000 -e GEMINI_API_KEY=your_key groweasy-importer-api
```

---

## Deployment

- **Frontend → Vercel:** set the project root to `frontend/` and add `NEXT_PUBLIC_API_URL` pointing at your deployed backend.
- **Backend → Render / Railway:** deploy `backend/` (build `npm run build`, start `npm start`), and set `GEMINI_API_KEY` plus `ALLOWED_ORIGIN` (your Vercel URL). The included `Dockerfile` also works on any container host.
