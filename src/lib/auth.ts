import "server-only";
import { cookies } from "next/headers";
import { DEMO_SESSION_COOKIE, HAS_SUPABASE } from "@/lib/env";
import { MOCK_ORG, MOCK_USERS } from "@/lib/data/mock";
import type { Organization, User } from "@/lib/types";

export interface Session {
  user: User;
  organization: Organization;
}

/**
 * Resolve the current session, or null if unauthenticated.
 * Demo mode: reads a signed-in user id from a cookie.
 * Supabase mode: reads the auth user and joins the public.users row.
 */
export async function getSession(): Promise<Session | null> {
  if (!HAS_SUPABASE) {
    const store = await cookies();
    const userId = store.get(DEMO_SESSION_COOKIE)?.value;
    if (!userId) return null;
    const user = MOCK_USERS.find((u) => u.id === userId) ?? null;
    if (!user) return null;
    return { user, organization: MOCK_ORG };
  }

  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();
  if (!authUser) return null;

  const { data: user } = await supabase
    .from("users")
    .select("*")
    .eq("id", authUser.id)
    .single();
  if (!user) return null;

  const { data: organization } = await supabase
    .from("organizations")
    .select("*")
    .eq("id", user.organization_id)
    .single();
  if (!organization) return null;

  return { user: user as User, organization: organization as Organization };
}

/** Demo credentials (fallback mode only). Any password is accepted for these. */
export const DEMO_ACCOUNTS = MOCK_USERS.map((u) => ({
  email: u.email,
  role: u.role,
  name: u.name,
}));
