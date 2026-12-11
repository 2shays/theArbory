# The Arbory

The Arbory is a Next.js dashboard for analyzing Reddit trends.

## Run locally

Set these variables in the root `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
GEMINI_API_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

Get the Supabase URL and publishable/anon key from your Supabase project's API settings. `GEMINI_API_KEY` is used by Genkit for content ideas. Keep it server-side: do not prefix it with `NEXT_PUBLIC_` or commit it. The service-role key is only used by the local data-processing route and should not be set in Vercel.

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:9002](http://localhost:9002). For Vercel, add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `GEMINI_API_KEY` in Project Settings → Environment Variables, then redeploy. The Supabase publishable key is expected to be client-visible; keep RLS enabled. Never expose the Gemini or service-role key with a `NEXT_PUBLIC_` prefix.

Data processing is disabled in production builds. No Supabase write-policy changes are needed for local processing; the server-side service-role key bypasses row-level security. Keep the existing read policies for dashboard access.

Reddit ended access to its RSS feed on November 17, 2026. The dashboard displays a frozen snapshot from before that date, and RSS syncing is unavailable.

Removing a subreddit from Roots only hides it for the current session; the database is unchanged, and the source returns after reloading the app.

For a public deployment, run this in the Supabase SQL Editor to prevent public API roles from deleting stored source data directly:

```sql
REVOKE DELETE ON TABLE
  public.sources,
  public.posts,
  public.comments,
  public.posts_word_count
FROM PUBLIC, anon, authenticated;
```
