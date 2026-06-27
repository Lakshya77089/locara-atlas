"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { DEMO_SESSION_COOKIE, HAS_SUPABASE } from "@/lib/env";
import { MOCK_USERS } from "@/lib/data/mock";

const SEVEN_DAYS = 60 * 60 * 24 * 7;

export interface AuthState {
  error?: string;
}

export async function signIn(
  _prev: AuthState,
  formData: FormData
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Enter your email and password." };
  }

  let role: "admin" | "client" = "client";

  if (!HAS_SUPABASE) {
    // Demo mode: match a mock user; any non-empty password is accepted.
    const user = MOCK_USERS.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      return { error: "No account found for that email. Try a demo account." };
    }
    const store = await cookies();
    store.set(DEMO_SESSION_COOKIE, user.id, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SEVEN_DAYS,
    });
    role = user.role;
  } else {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return { error: "Invalid credentials. Please try again." };
    }
    const { data: authUser } = await supabase.auth.getUser();
    if (authUser.user) {
      const { data: profile } = await supabase
        .from("users")
        .select("role")
        .eq("id", authUser.user.id)
        .single();
      role = (profile?.role as "admin" | "client") ?? "client";
    }
  }

  // PRD §7.1 — role-based redirect.
  redirect(role === "admin" ? "/admin" : "/dashboard");
}

export async function signOut() {
  if (!HAS_SUPABASE) {
    const store = await cookies();
    store.delete(DEMO_SESSION_COOKIE);
  } else {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/login");
}
