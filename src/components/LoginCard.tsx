"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import { BrandMark, LeakDropIcon } from "./LeakDropIcon";
import { cn } from "@/lib/cn";

type AuthState = "idle" | "loading" | "success" | "error";

export function LoginCard() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [state, setState] = useState<AuthState>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState("loading");
    setErrorMsg("");

    const hasSupabaseEnv = Boolean(
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );

    if (!hasSupabaseEnv) {
      if (!email.trim() || !password) {
        setState("error");
        setErrorMsg("Enter email and password for demo preview");
        return;
      }
      document.cookie = "ledger-demo-session=1; path=/; max-age=86400";
      setState("success");
      setTimeout(() => {
        router.push("/tracker");
        router.refresh();
      }, 300);
      return;
    }

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setState("error");
        setErrorMsg("Invalid email or password");
        return;
      }

      document.cookie = "ledger-demo-session=; path=/; max-age=0";
      setState("success");
      setTimeout(() => {
        router.push("/tracker");
        router.refresh();
      }, 350);
    } catch {
      setState("error");
      setErrorMsg("Unable to reach authentication service");
    }
  }

  function handleExploreDemo() {
    document.cookie = "ledger-demo-session=1; path=/; max-age=86400";
    router.push("/tracker");
    router.refresh();
  }

  return (
    <motion.div
      animate={
        state === "error" ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }
      }
      transition={{ duration: 0.3 }}
      className="relative w-full max-w-md overflow-hidden rounded-xl border border-rule bg-surface p-8 shadow-[0_8px_24px_rgba(20,27,45,0.08)]"
    >
      <div className="flex items-center gap-2.5">
        <BrandMark className="size-6 text-ink" />
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-muted">
            Private Ledger
          </p>
          <h1 className="font-serif text-2xl text-ink">Referral Tracker</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6" noValidate>
        {/* Email ledger-line field */}
        <div className="group relative">
          <label
            htmlFor="admin-email"
            className="block font-mono text-xs uppercase tracking-[0.06em] text-muted"
          >
            Email
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@flowfinance.in"
            className="h-11 w-full border-b border-rule bg-transparent text-base text-ink placeholder:text-faint focus:outline-none"
          />
          <span
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 transition-transform duration-200 ease-out group-focus-within:scale-x-100",
              state === "error" ? "scale-x-100 bg-leak" : "bg-ink"
            )}
          />
        </div>

        {/* Password ledger-line field */}
        <div className="group relative">
          <label
            htmlFor="admin-password"
            className="block font-mono text-xs uppercase tracking-[0.06em] text-muted"
          >
            Password
          </label>
          <div className="relative flex items-center">
            <input
              id="admin-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="h-11 w-full border-b border-rule bg-transparent pr-10 text-base text-ink placeholder:text-faint focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-0 flex size-9 items-center justify-center text-muted hover:text-ink"
            >
              {showPassword ? (
                <EyeOff className="size-4" strokeWidth={1.5} />
              ) : (
                <Eye className="size-4" strokeWidth={1.5} />
              )}
            </button>
          </div>
          <span
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 transition-transform duration-200 ease-out group-focus-within:scale-x-100",
              state === "error" ? "scale-x-100 bg-leak" : "bg-ink"
            )}
          />
        </div>

        <div aria-live="polite" className="min-h-5">
          {errorMsg && (
            <p className="flex items-center gap-2 text-sm text-leak-text">
              <LeakDropIcon className="size-3.5" />
              <span>{errorMsg}</span>
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={state === "loading" || state === "success"}
          className="relative flex h-11 w-full items-center justify-center rounded-lg bg-accent px-4 text-sm font-medium text-bg transition-transform active:scale-[0.98] disabled:opacity-80"
        >
          {state === "loading" ? (
            <Loader2 className="size-4 animate-spin" strokeWidth={1.5} />
          ) : state === "success" ? (
            <Check className="size-4" strokeWidth={2} />
          ) : (
            <span>Sign in</span>
          )}
        </button>

        <button
          type="button"
          onClick={handleExploreDemo}
          className="flex h-11 w-full items-center justify-center rounded-lg border border-rule bg-transparent px-4 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-surface-2 active:scale-[0.98]"
        >
          Explore Tracker Demo
        </button>
      </form>

      <p className="mt-6 border-t border-rule pt-4 text-center font-mono text-xs text-muted">
        Admin access only · Demo uses sample data
      </p>
    </motion.div>
  );
}
