import { describe, expect, it } from "vitest";
import { buildDashboard } from "@/lib/calculations/build-dashboard";
import { loadDataStore } from "@/lib/data/loader";

describe("buildDashboard", () => {
  it("builds W-0001 demo payload with actions", async () => {
    const payload = await buildDashboard("W-0001", new Date(2026, 3, 28));
    expect(payload.safeToSpend.status).toBe("DANGER");
    expect(payload.rentWeeks.length).toBeGreaterThan(0);
    expect(payload.actions.length).toBeGreaterThan(0);
    expect(payload.worker.workerId).toBe("W-0001");
  });

  it("worker switch changes profile", async () => {
    const a = await buildDashboard("W-0001", new Date(2026, 3, 28));
    const store = await loadDataStore();
    const other = store.listWorkerIds().find((id) => id !== "W-0001")!;
    const b = await buildDashboard(other, new Date(2026, 3, 28));
    expect(b.worker.workerId).not.toBe(a.worker.workerId);
  });
});
