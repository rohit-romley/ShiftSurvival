import {
  COLLISION_LOOKAHEAD_DAYS,
  DEFAULT_PAY_LAG_DAYS,
} from "@/lib/config";
import type { BillPayCollision, EarningsRow, WorkerData } from "@/lib/types";
import { addDays, obligationDueDate, toISODate } from "@/lib/calculations/dates";

/** Normalize to a local calendar day (CSV ISO dates parse as UTC midnight). */
function toCalendarDay(d: Date): Date {
  return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

function diffDays(later: Date, earlier: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round(
    (toCalendarDay(later).getTime() - toCalendarDay(earlier).getTime()) / msPerDay,
  );
}

function expectedPayDate(workDate: Date, paidSameDay: number): Date {
  const workDay = toCalendarDay(workDate);
  if (paidSameDay === 1) {
    return workDay;
  }
  return addDays(workDay, DEFAULT_PAY_LAG_DAYS);
}

function latestEarningInWindow(
  earnings: EarningsRow[],
  windowStart: Date,
  dueDate: Date,
): EarningsRow | null {
  if (earnings.length === 0) {
    return null;
  }

  const start = toCalendarDay(windowStart);
  const due = toCalendarDay(dueDate);

  const eligible = earnings
    .filter(
      (row) =>
        toCalendarDay(row.workDate) >= start &&
        toCalendarDay(row.workDate) <= due &&
        row.netPayCad > 0,
    )
    .sort(
      (a, b) =>
        toCalendarDay(a.workDate).getTime() - toCalendarDay(b.workDate).getTime(),
    );

  if (eligible.length === 0) {
    return null;
  }

  return eligible[eligible.length - 1];
}

export function computeCollisions(
  data: WorkerData,
  asOf?: Date,
): BillPayCollision[] {
  const today =
    asOf !== undefined ? toCalendarDay(asOf) : toCalendarDay(new Date());
  const horizon = addDays(today, COLLISION_LOOKAHEAD_DAYS);
  const collisions: BillPayCollision[] = [];

  if (data.obligations.length === 0) {
    return collisions;
  }

  const earnings = data.dailyEarnings;

  for (const obligation of data.obligations) {
    const dueDate = obligationDueDate(today, obligation.dueDayOfMonth);
    if (dueDate > horizon) {
      continue;
    }

    const amountCad = obligation.amountCad;
    const earning = latestEarningInWindow(earnings, today, dueDate);

    if (earning === null) {
      const payDate = addDays(dueDate, DEFAULT_PAY_LAG_DAYS);
      collisions.push({
        obligationName: obligation.name,
        dueDate: toISODate(dueDate),
        expectedPayDate: toISODate(payDate),
        gapDays: diffDays(payDate, dueDate),
        amountCad,
      });
      continue;
    }

    const payDate = expectedPayDate(earning.workDate, earning.paidSameDay);
    if (payDate <= dueDate) {
      continue;
    }

    collisions.push({
      obligationName: obligation.name,
      dueDate: toISODate(dueDate),
      expectedPayDate: toISODate(payDate),
      gapDays: diffDays(payDate, dueDate),
      amountCad,
    });
  }

  collisions.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  return collisions;
}
