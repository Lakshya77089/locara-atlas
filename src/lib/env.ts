// Central place to decide whether we run against Supabase or the demo fallback.

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** True when real Supabase credentials are configured. */
export const HAS_SUPABASE = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/** Cookie name for the lightweight demo session (used only in fallback mode). */
export const DEMO_SESSION_COOKIE = "atlas_demo_session";
