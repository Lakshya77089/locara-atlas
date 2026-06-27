"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { signIn, type AuthState } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="brand" size="lg" className="w-full" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="animate-spin" /> Signing in…
        </>
      ) : (
        "Sign In"
      )}
    </Button>
  );
}

export function LoginForm({ isDemo }: { isDemo: boolean }) {
  const [state, formAction] = useActionState<AuthState, FormData>(signIn, {});
  const [show, setShow] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="glass w-full max-w-md rounded-2xl p-8"
    >
      <div className="mb-7 flex flex-col items-center text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-b from-[#2e86ab] to-[#1a3c5e] shadow-lg">
          <ShieldCheck className="h-6 w-6 text-white" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">
          Locara <span className="text-[var(--color-accent-blue)]">Atlas</span>
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Enterprise dataset delivery portal
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={show ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              required
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary transition-colors hover:text-text-primary"
              aria-label={show ? "Hide password" : "Show password"}
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {state.error && (
          <div className="rounded-lg border border-[var(--color-error)]/30 bg-[var(--color-error)]/10 px-3 py-2 text-sm text-[var(--color-error)]">
            {state.error}
          </div>
        )}

        <SubmitButton />

        <div className="text-center">
          <a
            href="#"
            className="text-xs text-text-secondary underline-offset-4 transition-colors hover:text-text-primary hover:underline"
          >
            Forgot password?
          </a>
        </div>
      </form>

      {isDemo && (
        <div className="mt-6 rounded-lg border border-border bg-[var(--color-surface)]/60 p-3 text-xs text-text-secondary">
          <p className="mb-1.5 font-medium text-text-primary">Demo mode — try:</p>
          <p>
            Client ·{" "}
            <span className="font-mono text-[var(--color-accent-blue)]">
              client@demo.locara.ai
            </span>
          </p>
          <p>
            Admin ·{" "}
            <span className="font-mono text-[var(--color-accent-blue)]">
              admin@demo.locara.ai
            </span>
          </p>
          <p className="mt-1 opacity-80">Any password works in demo mode.</p>
        </div>
      )}
    </motion.div>
  );
}
