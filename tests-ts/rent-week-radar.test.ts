import { describe, expect, it } from "vitest";
import { computeRentWeeks } from "@/lib/calculations/rent-week-radar";
import { loadDataStore } from "@/lib/data/loader";

describe("computeRentWeeks", () => {
  it("W-0001 includes at least one RED week on demo date", async () => {
    const data = (await loadDataStore()).getWorkerData("W-0001");
    const weeks = computeRentWeeks(data, 6, new Date(2026, 3, 28));
    expect(weeks.some((w) => w.status === "RED")).toBe(true);
    expect(weeks.length).toBeGreaterThan(0);
  });
});
