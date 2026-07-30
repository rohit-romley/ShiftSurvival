const MINUS = "\u2212";

function formatAbsCad(amount: number, fractionDigits: number): string {
  const formatted = new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency: "CAD",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(Math.abs(amount));

  return formatted;
}

/** Hero-style CAD: whole dollars, minus sign U+2212 for negatives (−$2,094). */
export function formatCadHero(amount: number): string {
  const formatted = formatAbsCad(amount, 0);
  return amount < 0 ? `${MINUS}${formatted}` : formatted;
}

/** Breakdown line CAD: two decimals, minus sign for negatives. */
export function formatCadBreakdown(amount: number): string {
  const formatted = formatAbsCad(amount, 2);
  return amount < 0 ? `${MINUS}${formatted}` : formatted;
}

/** General CAD label (e.g. advance footnote). */
export function formatCad(amount: number): string {
  const hasCents = Math.abs(amount % 1) > 0.001;
  const formatted = formatAbsCad(amount, hasCents ? 2 : 0);
  return amount < 0 ? `${MINUS}${formatted}` : formatted;
}
