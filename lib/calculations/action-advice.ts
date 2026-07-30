import { addDays, startOfDay } from "@/lib/calculations/dates";
import type {
  ActionAdvice,
  AdvanceInsight,
  AdvanceRow,
  BillPayCollision,
  SafeToSpendResult,
} from "@/lib/types";

const RECENT_ADVANCE_DAYS = 30;

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1] + sorted[mid]) / 2;
  }
  return sorted[mid];
}

function isOnOrBefore(requestedAt: Date, asOf: Date): boolean {
  return startOfDay(requestedAt) <= startOfDay(asOf);
}

function isWithinDaysBefore(
  requestedAt: Date,
  asOf: Date,
  days: number,
): boolean {
  const asOfDay = startOfDay(asOf);
  const windowStart = addDays(asOfDay, -days);
  const requested = startOfDay(requestedAt);
  return requested >= windowStart && requested <= asOfDay;
}

function latestByRequestedAt(rows: AdvanceRow[]): AdvanceRow {
  return [...rows].sort(
    (a, b) => b.requestedAt.getTime() - a.requestedAt.getTime(),
  )[0];
}

function formatCad(amount: number): string {
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
}

function advanceDetail(selection: AdvanceInsight["selection"]): string {
  switch (selection) {
    case "outstanding":
      return "Outstanding advance on file — use it to bridge the gap.";
    case "recent":
      return "Based on your most recent advance request.";
    case "median":
      return "Typical advance amount from your history.";
    default:
      return "";
  }
}

export function selectAdvanceInsight(
  advances: AdvanceRow[],
  asOf: Date,
): AdvanceInsight {
  const outstanding = advances.filter(
    (a) => a.status === "outstanding" && isOnOrBefore(a.requestedAt, asOf),
  );

  if (outstanding.length > 0) {
    const row = latestByRequestedAt(outstanding);
    return {
      selection: "outstanding",
      amountCad: row.amountCad,
      feeCad: row.feeCad,
      hasOutstanding: true,
    };
  }

  const recent = advances.filter((a) =>
    isWithinDaysBefore(a.requestedAt, asOf, RECENT_ADVANCE_DAYS),
  );
  if (recent.length > 0) {
    const row = latestByRequestedAt(recent);
    return {
      selection: "recent",
      amountCad: row.amountCad,
      feeCad: row.feeCad,
      hasOutstanding: false,
    };
  }

  if (advances.length > 0) {
    return {
      selection: "median",
      amountCad: median(advances.map((a) => a.amountCad)),
      feeCad: median(advances.map((a) => a.feeCad)),
      hasOutstanding: false,
    };
  }

  return {
    selection: "none",
    amountCad: null,
    feeCad: null,
    hasOutstanding: false,
  };
}

export function buildActions(
  safe: SafeToSpendResult,
  collisions: BillPayCollision[],
  advancesInsight: AdvanceInsight,
): ActionAdvice[] {
  const actions: ActionAdvice[] = [];

  if (safe.status === "CRITICAL" || safe.status === "DANGER") {
    actions.push({
      kind: "dont_spend",
      label: "Don't spend",
      detail: "Spend $0 beyond essentials today.",
    });
  }

  const gapCollisions = collisions
    .filter((c) => c.gapDays > 0)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  if (gapCollisions.length > 0) {
    const collision = gapCollisions[0];
    actions.push({
      kind: "gap",
      label: `Bill gap: ${collision.gapDays} days`,
      detail: `${collision.obligationName} due ${collision.dueDate} before pay lands ${collision.expectedPayDate}.`,
    });
  }

  if (
    advancesInsight.selection !== "none" &&
    advancesInsight.amountCad != null &&
    advancesInsight.feeCad != null
  ) {
    actions.push({
      kind: "advance",
      label: `Bridge with advance ≈ ${formatCad(advancesInsight.amountCad)} + ${formatCad(advancesInsight.feeCad)}`,
      detail: advanceDetail(advancesInsight.selection),
    });
  }

  return actions.slice(0, 3);
}
