# checklist

Job and internship application tracker: dashboard, applications, Kanban board, calendar, per-application checklists.
Next.js (App Router) + TypeScript + Tailwind + Supabase (Auth + Postgres with RLS).

## Setup
1. `npm install`
2. Create a Supabase project. In the SQL editor, run `supabase/schema.sql`.
3. Copy `.env.local.example` to `.env.local` and fill in the project URL and anon key (Project Settings > API).
4. In Supabase Auth > URL Configuration, add `http://localhost:3000/auth/callback` and your Vercel URL + `/auth/callback` as redirect URLs. (Optional: turn off "Confirm email" for faster local testing.)
5. `npm run dev`, then open http://localhost:3000.

## Deploy to Vercel
1. Push this folder to a GitHub repository.
2. In Vercel, import the repository (framework: Next.js is auto-detected).
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as environment variables.
4. Deploy, then set the Supabase Site URL to your Vercel domain.
