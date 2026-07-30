import { describe, expect, it } from "vitest";
import { loadDataStore } from "@/lib/data/loader";
import { computeSafeToSpend } from "@/lib/calculations/safe-to-spend";

describe("computeSafeToSpend", () => {
  it("W-0001 golden on demo date", async () => {
    const store = await loadDataStore();
    const data = store.getWorkerData("W-0001");
    const asOf = new Date(2026, 3, 28);
    const result = computeSafeToSpend(data, asOf);

    expect(result.amountCad).toBeCloseTo(-2094.48, 0);
    expect(Math.abs(result.amountCad - -2094.48) / 2094.48).toBeLessThan(0.05);
    expect(result.status).toBe("DANGER");
    expect(result.breakdown.length).toBeGreaterThanOrEqual(4);
  });
});
