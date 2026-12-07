"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, HelpCircle, Moon, Search, Sun } from "lucide-react";
import { MotionConfig, motion } from "motion/react";
import { BrandMark } from "./LeakDropIcon";
import { ComplianceStrip } from "./ComplianceStrip";
import { CommandBar } from "./CommandBar";
import { LedgerTour } from "./LedgerTour";
import { cn } from "@/lib/cn";

const NAV_ITEMS = [
  { href: "/", label: "Overview" },
  { href: "/personas", label: "Personas" },
  { href: "/channels", label: "Channels" },
  { href: "/funnel-lab", label: "Funnel Lab" },
  { href: "/partners", label: "Partners" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/folios", label: "All Folios" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [dark, setDark] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem("ledger-theme");
    if (saved === "dark") {
      setDark(true);
      document.documentElement.setAttribute("data-theme", "dark");
    }
    if (!window.localStorage.getItem("ledger-tour-done") && pathname === "/") {
      setTourOpen(true);
    }
  }, [pathname]);

  function closeTour() {
    setTourOpen(false);
    window.localStorage.setItem("ledger-tour-done", "1");
  }

  const isAuthRoute = pathname === "/login" || pathname === "/tracker";

  useEffect(() => {
    let active = true;
    fetch("/api/auth/session")
      .then((res) => (res.ok ? res.json() : { authenticated: false }))
      .then((data) => {
        if (active) setHasSession(Boolean(data.authenticated));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAuthRoute]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    if (next) {
      document.documentElement.setAttribute("data-theme", "dark");
      window.localStorage.setItem("ledger-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
      window.localStorage.setItem("ledger-theme", "light");
    }
  }

  if (pathname === "/login") {
    return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-dvh flex-col">
        <header className="sticky top-0 z-30 h-14 border-b border-rule bg-surface/95 backdrop-blur-xs">
          <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
            <div className="flex items-center gap-6">
              <Link href="/" prefetch className="flex items-center gap-2.5 text-ink">
                <BrandMark className="size-6" />
                <span className="font-serif text-lg tracking-[-0.01em]">
                  The Ledger
                </span>
              </Link>

              <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
                {NAV_ITEMS.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      prefetch
                      className={cn(
                        "relative px-3 py-2 text-sm transition-colors",
                        active ? "font-medium text-ink" : "text-muted hover:text-ink"
                      )}
                    >
                      {item.label}
                      {active && (
                        <motion.span
                          layoutId="nav-underline"
                          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                          className="absolute inset-x-3 bottom-0 h-0.5 bg-ink"
                        />
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTourOpen(true)}
                aria-label="Open quick guide"
                className="flex min-h-11 items-center gap-1.5 rounded-lg border border-rule px-2.5 font-mono text-xs text-muted transition-colors hover:border-ink hover:text-ink md:min-h-9"
              >
                <HelpCircle className="size-3.5" strokeWidth={1.5} />
                <span className="hidden lg:inline">Guide</span>
              </button>
              <Link
                href={hasSession ? "/tracker" : "/login"}
                prefetch
                className="inline-flex min-h-11 items-center rounded-lg border border-rule px-3 font-mono text-xs text-muted transition-colors hover:border-ink hover:text-ink md:min-h-9"
              >
                Admin
              </Link>
              <button
                type="button"
                onClick={() => setCmdOpen(true)}
                aria-label="Open command bar"
                className="flex min-h-11 items-center gap-2 rounded-lg border border-rule px-3 font-mono text-xs text-muted transition-colors hover:border-ink hover:text-ink md:min-h-9 md:px-2.5"
              >
                <Search className="size-3.5" strokeWidth={1.5} />
                <span className="hidden sm:inline">Ctrl+K</span>
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={dark ? "Switch to light ledger paper" : "Switch to dark ink theme"}
                className="flex size-11 items-center justify-center rounded-lg border border-rule text-muted transition-colors hover:border-ink hover:text-ink md:size-9"
              >
                {dark ? (
                  <Sun className="size-4" strokeWidth={1.5} />
                ) : (
                  <Moon className="size-4" strokeWidth={1.5} />
                )}
              </button>
            </div>
          </div>
        </header>

        <ComplianceStrip />

        <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 pb-24 sm:px-6 md:pb-12">
          {children}
        </main>

        {/* Mobile bottom tab bar (5 items max, All Folios gives access to every route) */}
        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-0 bottom-0 z-30 flex h-14 items-center justify-around border-t border-rule bg-surface px-2 pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          <Link
            href="/"
            prefetch
            className={cn(
              "px-2 py-1 text-xs",
              pathname === "/" ? "border-b-2 border-ink font-medium text-ink" : "text-muted"
            )}
          >
            Overview
          </Link>
          <Link
            href="/channels"
            prefetch
            className={cn(
              "px-2 py-1 text-xs",
              pathname === "/channels" ? "border-b-2 border-ink font-medium text-ink" : "text-muted"
            )}
          >
            Channels
          </Link>
          <Link
            href="/funnel-lab"
            prefetch
            className={cn(
              "px-2 py-1 text-xs",
              pathname === "/funnel-lab" ? "border-b-2 border-ink font-medium text-ink" : "text-muted"
            )}
          >
            Lab
          </Link>
          <Link
            href="/folios"
            prefetch
            className={cn(
              "inline-flex items-center gap-1 px-2 py-1 text-xs",
              pathname === "/folios" ? "border-b-2 border-ink font-medium text-ink" : "text-muted"
            )}
          >
            <Compass className="size-3.5" strokeWidth={1.5} />
            Folios
          </Link>
          <Link
            href={hasSession ? "/tracker" : "/login"}
            prefetch
            className={cn(
              "px-2 py-1 text-xs",
              pathname === "/tracker" || pathname === "/login"
                ? "border-b-2 border-ink font-medium text-ink"
                : "text-muted"
            )}
          >
            Admin
          </Link>
        </nav>

        <CommandBar open={cmdOpen} onClose={() => setCmdOpen(false)} />
        <LedgerTour open={tourOpen} onClose={closeTour} />
      </div>
    </MotionConfig>
  );
}
