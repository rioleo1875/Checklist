import { createBrowserClient } from "@supabase/ssr";

// Guard against missing env vars during Next.js build-time SSR passes.
// At runtime these will always be present; during static generation they are
// not, and without this guard the build crashes.
export const createClient = () =>
  createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://localhost",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "placeholder",
  );
