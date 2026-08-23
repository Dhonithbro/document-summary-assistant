# Document Summary Assistant

Upload a PDF or a scanned image and get back a structured AI summary — short,
medium, and long versions, key points, keywords, action items — plus a
separate writing-quality pass (grammar, readability, tone, formatting) with
an overall score. Built with Next.js 16, React 19, and Gemini.

## Features

- **PDF + image upload** with drag-and-drop, validation, and preview
- **Text extraction**: PDFs are parsed server-side (`pdf-parse`); PNG/JPEG/WEBP
  images are read with on-device OCR (`tesseract.js`, running in the browser)
  with a live progress bar
- **AI summaries** at three lengths, plus main ideas, key points, action
  items, keywords, topics, and a confidence score
- **Writing suggestions**: grammar, readability, formatting, professional
  tone, and missing-information feedback, each with a severity level
- **Overall quality score** with a plain-language rationale
- **Dashboard** of recent uploads with search and delete
- **Dark / light / system theme**, remembered across visits
- Apple/VisionOS-inspired glassmorphic UI with an animated 3D hero
  background (React Three Fiber)

## Tech stack

| Layer      | Choice                                                            |
| ---------- | ------------------------------------------------------------------ |
| Framework  | Next.js 16 (App Router), React 19, TypeScript                      |
| Styling    | Tailwind CSS v4, custom design tokens, `next-themes`                |
| Animation  | Framer Motion, React Three Fiber + drei                            |
| State      | Zustand (persisted to localStorage for the active document)        |
| Forms      | React Hook Form + Zod                                              |
| AI         | Google Gemini (`@google/genai`, model `gemini-3.7-flash`)           |
| OCR        | Tesseract.js (client-side)                                         |
| PDF        | `pdf-parse` (server-side)                                          |

> A note on versions: the original brief specified Next.js 15 and left the
> Gemini SDK/model unspecified. This was built against **Next.js 16** and the
> **current `@google/genai` SDK** — the older `@google/generative-ai` package
> is deprecated, and `gemini-2.5-flash` is scheduled to be retired in October
> 2026. `GEMINI_MODEL` is an env var precisely so this doesn't go stale again.

## Getting started

**Prerequisites:** Node.js 20+ and npm.

```bash
npm install
cp .env.local.example .env.local
# then add your Gemini API key to .env.local
npm run dev
```

Open http://localhost:3000.

### Getting a Gemini API key

1. Go to [Google AI Studio](https://aistudio.google.com/apikey)
2. Sign in and click **Create API key**
3. Copy the key into `.env.local`:

   ```
   GEMINI_API_KEY=your_key_here
   ```

Gemini has a free tier that's enough for local development and demos.

## Environment variables

| Variable          | Required | Description                                                          |
| ------------------ | -------- | ---------------------------------------------------------------------- |
| `GEMINI_API_KEY`   | Yes      | Your Gemini API key                                                    |
| `GEMINI_MODEL`     | No       | Overrides the default model (`gemini-3.7-flash`) — see `lib/gemini.ts`  |

## Project structure

```
app/
  page.tsx                Landing page
  upload/page.tsx          Upload + extraction + summary flow
  summary/page.tsx         Summary view (length toggle, key points, keywords)
  suggestions/page.tsx     Writing-quality suggestions + score
  dashboard/page.tsx       Recent uploads, search, stats
  api/
    extract/route.ts       POST - server-side PDF text extraction
    summary/route.ts       POST - generates + persists the AI summary
    improvements/route.ts  POST - generates + persists suggestions/score
    history/route.ts       GET / DELETE - history list and removal
components/
  ui/                      Glass card, glass button (shadcn-style primitives)
  layout/                  Navbar, footer, logo, theme toggle
  landing/                 Landing page sections
  upload/                  Dropzone, processing-stage indicator
  summary/                 Length toggle, bullet list, keyword chips, etc.
  suggestions/             Quality score ring, suggestion category cards
  dashboard/               History card
  three/                   3D hero scene (client-only) + its wrapper
  shared/                  Skeletons, empty states, section headings, stats
lib/
  gemini.ts                The ONLY module that calls the Gemini API
  pdf.ts                   PDF text extraction (pdf-parse)
  storage.ts               History persistence (swappable interface)
  utils.ts                 Formatting/helper functions
services/api.ts            Typed client-side fetch wrappers around the API routes
store/useAppStore.ts       Zustand store
hooks/useOcr.ts            Client-side Tesseract.js OCR hook with progress
types/index.ts             Shared TypeScript types + Zod schemas
```

## Architecture notes

**AI service layer.** `lib/gemini.ts` is the only file that imports the
Gemini SDK. It exposes five functions — `generateSummary`,
`generateKeyPoints`, `generateKeywords`, `generateSuggestions`, and
`generateQualityScore` — each with its own focused prompt and a Zod schema
that validates the parsed JSON response before it's trusted. `generateSummary`
and `generateSuggestions` are the ones actually used on the hot path (one
Gemini call each); `generateKeyPoints`/`generateKeywords` are there as
independent, focused building blocks if you want to regenerate just one
piece later without a full re-summarize.

**OCR runs in the browser, not on the server.** Tesseract.js works in both
environments, but only the browser build gives you real incremental
progress — which the brief specifically asked for. PDFs don't have that
problem (`pdf-parse` is fast enough that an indeterminate progress bar is
more honest than a fake percentage), so those are extracted server-side in
`/api/extract`.

**History storage is a local JSON file by default**
(`lib/storage.ts` → `data/history.json`), which is fine for local dev or a
single long-running server. It's written behind a `HistoryStore` interface
specifically so it's a one-file swap for a real database or S3 bucket in
production — see the deployment note below, this is the one thing you
actually need to change before shipping to serverless hosting.

**Design system.** Tailwind v4 (CSS-first, tokens live in `app/globals.css`),
using Apple's own system color values (System Indigo `#5E5CE6`, System Teal
`#64D2FF`, System Violet `#BF5AF2`) rather than an arbitrary palette, plus
`glass` / `glass-strong` / `glass-inset` utilities for the blur/translucency
treatment. Fonts are self-hosted via `@fontsource` (Manrope for display,
Plus Jakarta Sans for body, JetBrains Mono for data/stats) instead of
`next/font/google`, so there's no external font-fetching dependency at build
time.

## Deploying to Vercel

```bash
vercel
```

Then in the Vercel project settings, add `GEMINI_API_KEY` (and optionally
`GEMINI_MODEL`) under **Environment Variables**.

**Before you rely on history in production:** Vercel's filesystem is
read-only outside of `/tmp`, so the default local-JSON `HistoryStore` won't
persist between deployments (or even between serverless invocations).
Implement the same `HistoryStore` interface (`lib/storage.ts`) against
something like S3, Vercel Blob, Postgres, or Redis, and swap the export at
the bottom of that file — everything else (the API routes, the dashboard)
talks to the interface and doesn't need to change.

## What's not included yet

This covers the core product end-to-end, but a few of the extras from the
original brief were left for a follow-up pass rather than built shallowly:
command palette, keyboard shortcuts, PDF/CSV export (`.txt` export and copy
are implemented), multi-language OCR, animated charts beyond the dashboard's
stat counters, and multi-user accounts/auth. The landing page's
"testimonials" section was built as honest use-case cards instead of
fabricated customer quotes.

## License

Demo project. Not affiliated with Apple or Google.
