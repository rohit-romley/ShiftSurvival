import { describe, expect, it } from "vitest";
import { loadDataStore } from "@/lib/data/loader";

describe("loadDataStore", () => {
  it("loads all six tables and W-0001 slice", async () => {
    const store = await loadDataStore();
    expect(store.listWorkerIds()).toContain("W-0001");
    const w = store.getWorkerData("W-0001");
    expect(w.transactions.length).toBeGreaterThan(0);
    expect(w.dailyEarnings.length).toBeGreaterThan(0);
    expect(w.obligations.length).toBeGreaterThan(0);
    expect(w.weeklyCashflow.length).toBeGreaterThan(0);
    expect(w.advances.length).toBeGreaterThan(0);
    expect(w.worker.city).toBeTruthy();
  });
});
