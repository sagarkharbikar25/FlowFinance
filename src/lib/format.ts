const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const inrCompactFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  notation: "compact",
  maximumFractionDigits: 1,
});

const countFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

export function inr(n: number): string {
  return inrFormatter.format(n);
}

export function inrCompact(n: number): string {
  return inrCompactFormatter.format(n);
}

export function formatCount(n: number): string {
  return countFormatter.format(n);
}

export function formatRate(n: number): string {
  return `${n.toFixed(1)}%`;
}
