# GrowEasy — AI-Powered CSV Importer

A full-stack application that intelligently imports leads from any CSV format into the GrowEasy CRM schema using Google Gemini AI.

## Live Demo
- **Frontend:** https://groweasy-csv-importer-dusky-xi.vercel.app/
- **Backend API:** https://groweasy-csv-importer-api-dgth.onrender.com/health

## The Challenge
The hard part is not parsing CSVs — it is that every CSV source (Facebook, Google Ads, Excel, agency sheets) uses different column names and layouts. This app uses Gemini AI to intelligently map any arbitrary CSV structure into the fixed GrowEasy CRM format.

## Tech Stack
| Layer | Technology |
|---|---|
| Frontend | Next.js 16, Tailwind CSS v4, TypeScript |
| Backend | Node.js, Express, TypeScript |
| AI | Google Gemini 2.5 Flash |
| Validation | Zod |
| CSV Parsing | PapaParse |
| Deployment | Vercel (frontend), Render (backend) |

## Features
- Drag and drop CSV upload with file validation
- Live preview of raw CSV data before any AI processing
- Batched AI extraction with configurable batch size
- Intelligent field mapping — works with Facebook exports, Google Ads, Excel sheets, real estate CRMs, agency CSVs, and manually created spreadsheets
- Strict post-AI validation — enum whitelists enforced in code, never trusted to the LLM
- Smart phone parsing — automatically splits country code from mobile number
- Multi-email and multi-phone handling — first value used, extras appended to crm_note
- Skip logic — records with no email AND no mobile are skipped with reason logged
- Retry with exponential backoff — failed AI batches automatically retry up to 3 times
- Results dashboard with imported records, skipped records, and summary counts
- Responsive design
- Stateless backend — no database required, files never written to disk

## CRM Fields Extracted
created_at, name, email, country_code, mobile_without_country_code, company, city, state, country, lead_owner, crm_status, crm_note, data_source, possession_time, description

## Project Structure

```
groweasy-csv-importer/
├── backend/
│   ├── src/
│   │   ├── config/        # Validated env config
│   │   ├── controllers/   # Route handlers
│   │   ├── middleware/    # Upload and error handling
│   │   ├── routes/        # Express routers
│   │   ├── schemas/       # CRM Zod schema and enums
│   │   ├── services/      # Gemini AI, CSV parser, extractor
│   │   ├── types/         # Shared TypeScript types
│   │   └── utils/         # Logger, async handler
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── app/
    │   ├── components/    # StepIndicator, Upload, Preview, Results
    │   ├── utils/         # CRM field order
    │   ├── types.ts
    │   └── page.tsx
    └── package.json
```


## Local Setup

### Prerequisites
- Node.js 18+
- Gemini API key from https://aistudio.google.com

### Backend
```bash
cd backend
npm install
cp .env.example .env
# paste your GEMINI_API_KEY into .env
npm run dev
# runs on http://localhost:4000
```

### Frontend
```bash
cd frontend
npm install
# create .env.local with:
# NEXT_PUBLIC_API_URL=http://localhost:4000
npm run dev
# runs on http://localhost:3000
```

## API Endpoints
| Method | Endpoint | Description |
|---|---|---|
| GET | /health | Liveness check |
| POST | /api/import | Upload CSV, returns extracted CRM JSON |

## Environment Variables

### Backend
| Variable | Description | Default |
|---|---|---|
| PORT | Server port | 4000 |
| GEMINI_API_KEY | Google Gemini API key | required |
| GEMINI_MODEL | Gemini model to use | gemini-2.5-flash |
| AI_BATCH_SIZE | Records per AI batch | 15 |
| MAX_FILE_SIZE_MB | Max upload size | 5 |
| CORS_ORIGIN | Allowed origin | * |

### Frontend
| Variable | Description |
|---|---|
| NEXT_PUBLIC_API_URL | Backend API base URL |

## How the AI Extraction Works
1. CSV is parsed client-side for preview (no AI yet)
2. After confirmation, the raw file is sent to the backend
3. Backend parses the CSV and splits rows into batches of 15
4. Each batch is sent to Gemini with a detailed prompt describing the CRM schema, enum whitelists, and extraction rules
5. Gemini maps arbitrary column names to CRM fields intelligently
6. Post-AI validation enforces all hard rules in code — enum values, skip logic, date validation
7. Results returned as structured JSON with imported and skipped records

## Position Applied For
Software Developer — Full-Time