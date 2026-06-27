import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { HAS_SUPABASE } from "@/lib/env";
import { LoginForm } from "@/components/auth/login-form";

export default async function LoginPage() {
  const session = await getSession();
  if (session) {
    redirect(session.user.role === "admin" ? "/admin" : "/dashboard");
  }

  return (
    <main className="bg-app-gradient flex min-h-screen flex-1 items-center justify-center px-4">
      <LoginForm isDemo={!HAS_SUPABASE} />
    </main>
  );
}
