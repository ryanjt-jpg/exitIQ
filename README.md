# ExitIQ

B2B SaaS tool for AI-powered churn interviews via embeddable widget + dashboard analytics.

## Apps

- `apps/web`: React dashboard (Vite + Tailwind)
- `apps/widget`: embeddable widget build (`booked.js`)
- `server`: Express API

## Quick Start

1. Copy `.env.example` to `.env` in `exitiq/` and fill values.
2. Install deps at repo root:
   - `cd churnautopsy`
   - `npm install`
3. Run:
   - `npm run dev:server`
   - `npm run dev:web`
   - `npm run dev:widget`
4. Run SQL in `supabase/migrations/001_initial_schema.sql` on your Supabase project.

## Deploy

- `apps/web` and `apps/widget`: Vercel
- `server`: Render
- `supabase`: hosted
