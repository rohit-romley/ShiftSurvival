import { describe, expect, it } from "vitest";
import { computeCollisions } from "@/lib/calculations/bill-pay-collision";
import { loadDataStore } from "@/lib/data/loader";

describe("computeCollisions", () => {
  it("W-0001 has >=1 collision on demo date with gapDays > 0", async () => {
    const data = (await loadDataStore()).getWorkerData("W-0001");
    const collisions = computeCollisions(data, new Date(2026, 3, 28));
    expect(collisions.length).toBeGreaterThanOrEqual(1);
    expect(collisions[0].gapDays).toBeGreaterThan(0);
  });
});
