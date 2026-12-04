import { cn } from "@/lib/cn";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cn("size-6 shrink-0", className)}
    >
      <path
        d="M8 6V24H22"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path
        d="M23 9C23 9 27 13.8 27 16.5C27 18.7091 25.2091 20.5 23 20.5C20.7909 20.5 19 18.7091 19 16.5C19 13.8 23 9 23 9Z"
        fill="var(--leak)"
      />
    </svg>
  );
}

export function LeakDropIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 20"
      fill="none"
      aria-hidden="true"
      className={cn("size-3.5 shrink-0", className)}
    >
      <path
        d="M8 1.5C8 1.5 14 8.5 14 12.5C14 15.8137 11.3137 18.5 8 18.5C4.68629 18.5 2 15.8137 2 12.5C2 8.5 8 1.5 8 1.5Z"
        fill="var(--leak)"
      />
    </svg>
  );
}
