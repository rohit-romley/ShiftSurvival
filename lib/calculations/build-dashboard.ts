import { buildActions, selectAdvanceInsight } from "@/lib/calculations/action-advice";
import { computeCollisions } from "@/lib/calculations/bill-pay-collision";
import { toISODate } from "@/lib/calculations/dates";
import { computeRentWeeks } from "@/lib/calculations/rent-week-radar";
import { computeSafeToSpend } from "@/lib/calculations/safe-to-spend";
import { loadDataStore } from "@/lib/data/loader";
import type { DashboardPayload } from "@/lib/types";

export async function buildDashboard(
  workerId: string,
  asOf: Date,
): Promise<DashboardPayload> {
  const store = await loadDataStore();
  const data = store.getWorkerData(workerId);
  const safeToSpend = computeSafeToSpend(data, asOf);
  const rentWeeks = computeRentWeeks(data, 6, asOf);
  const collisions = computeCollisions(data, asOf);
  const advances = selectAdvanceInsight(data.advances, asOf);
  const actions = buildActions(safeToSpend, collisions, advances);

  return {
    worker: data.worker,
    asOf: toISODate(asOf),
    safeToSpend,
    rentWeeks,
    collisions,
    advances,
    actions,
  };
}
