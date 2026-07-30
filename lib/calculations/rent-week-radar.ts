import { RENT_WEEK_MIN_BUFFER_DAYS } from "@/lib/config";
import { addDays, startOfDay, toISODate } from "@/lib/calculations/dates";
import type { RentWeek, WeekStatus, WorkerData } from "@/lib/types";

function classifyWeek(
  netCashflowCad: number,
  bufferDays: number | null,
  negativeBalance: boolean,
): WeekStatus {
  if (netCashflowCad < 0 || negativeBalance) {
    return "RED";
  }
  if (netCashflowCad > 0) {
    if (bufferDays === null || bufferDays < RENT_WEEK_MIN_BUFFER_DAYS) {
      return "YELLOW";
    }
    return "GREEN";
  }
  return "YELLOW";
}

export function computeRentWeeks(
  data: WorkerData,
  limit = 6,
  asOf?: Date,
): RentWeek[] {
  const sorted = [...data.weeklyCashflow].sort(
    (a, b) => a.weekStart.getTime() - b.weekStart.getTime(),
  );

  if (sorted.length === 0) {
    return [];
  }

  let filtered = sorted;
  if (asOf !== undefined) {
    const cutoff = startOfDay(addDays(asOf, 7));
    filtered = sorted.filter((row) => startOfDay(row.weekStart) <= cutoff);
  }

  const recent = filtered.slice(-limit);
  const weeks: RentWeek[] = [];

  for (const row of recent) {
    const netCashflowCad = row.netCashflowCad;
    const bufferDays = row.bufferDaysEstimate;
    const negativeBalance = row.negativeBalanceFlag === 1;
    const status = classifyWeek(netCashflowCad, bufferDays, negativeBalance);

    weeks.push({
      weekStart: toISODate(row.weekStart),
      netCashflowCad,
      bufferDays,
      status,
      negativeBalance,
    });
  }

  return weeks;
}
