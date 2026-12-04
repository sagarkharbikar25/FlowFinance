import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LoginCard } from "@/components/LoginCard";

export default function LoginPage() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 py-12">
      {/* Subtle river ribbons echoing Flow Map */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 320"
        className="pointer-events-none fixed inset-x-0 bottom-0 -z-10 h-64 w-full opacity-20"
        preserveAspectRatio="none"
      >
        <path
          d="M0 180 C 300 120, 600 240, 1200 140 L 1200 320 L 0 320 Z"
          fill="var(--ink)"
        />
        <path
          d="M0 220 C 400 260, 800 150, 1200 210"
          stroke="var(--leak)"
          strokeWidth="2"
          fill="none"
        />
      </svg>

      <div className="mb-6 w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-muted hover:text-ink"
        >
          <ArrowLeft className="size-3.5" strokeWidth={1.5} />
          <span>Back to Growth Model</span>
        </Link>
      </div>

      <LoginCard />
    </main>
  );
}
