import { describe, expect, it } from "vitest";
import {
  buildActions,
  selectAdvanceInsight,
} from "@/lib/calculations/action-advice";

describe("selectAdvanceInsight", () => {
  it("prefers outstanding on or before asOf", () => {
    const asOf = new Date(2026, 3, 28);
    const insight = selectAdvanceInsight(
      [
        {
          workerId: "W-0001",
          requestedAt: new Date(2026, 3, 27),
          amountCad: 71.34,
          feeCad: 4.99,
          status: "outstanding",
          reasonCode: "bill_due",
        },
      ],
      asOf,
    );
    expect(insight.selection).toBe("outstanding");
    expect(insight.hasOutstanding).toBe(true);
    expect(insight.amountCad).toBe(71.34);
  });

  it("uses latest outstanding when several qualify", () => {
    const asOf = new Date(2026, 3, 28);
    const insight = selectAdvanceInsight(
      [
        {
          workerId: "W-0001",
          requestedAt: new Date(2026, 3, 20),
          amountCad: 50,
          feeCad: 3,
          status: "outstanding",
          reasonCode: "bill_due",
        },
        {
          workerId: "W-0001",
          requestedAt: new Date(2026, 3, 27),
          amountCad: 71.34,
          feeCad: 4.99,
          status: "outstanding",
          reasonCode: "bill_due",
        },
      ],
      asOf,
    );
    expect(insight.selection).toBe("outstanding");
    expect(insight.amountCad).toBe(71.34);
  });

  it("falls back to recent advance within 30 days", () => {
    const asOf = new Date(2026, 3, 28);
    const insight = selectAdvanceInsight(
      [
        {
          workerId: "W-0001",
          requestedAt: new Date(2026, 3, 10),
          amountCad: 120,
          feeCad: 5,
          status: "repaid",
          reasonCode: "bill_due",
        },
      ],
      asOf,
    );
    expect(insight.selection).toBe("recent");
    expect(insight.amountCad).toBe(120);
    expect(insight.hasOutstanding).toBe(false);
  });

  it("uses median amounts from history when no recent advance", () => {
    const asOf = new Date(2026, 3, 28);
    const insight = selectAdvanceInsight(
      [
        {
          workerId: "W-0001",
          requestedAt: new Date(2025, 0, 1),
          amountCad: 80,
          feeCad: 2,
          status: "repaid",
          reasonCode: "bill_due",
        },
        {
          workerId: "W-0001",
          requestedAt: new Date(2025, 1, 1),
          amountCad: 120,
          feeCad: 4,
          status: "repaid",
          reasonCode: "bill_due",
        },
      ],
      asOf,
    );
    expect(insight.selection).toBe("median");
    expect(insight.amountCad).toBe(100);
    expect(insight.feeCad).toBe(3);
  });

  it("returns none when no advances exist", () => {
    const insight = selectAdvanceInsight([], new Date(2026, 3, 28));
    expect(insight.selection).toBe("none");
    expect(insight.amountCad).toBeNull();
    expect(insight.hasOutstanding).toBe(false);
  });
});

describe("buildActions", () => {
  it("emits dont_spend for DANGER and caps at 3", () => {
    const actions = buildActions(
      {
        amountCad: -2000,
        status: "DANGER",
        headline: "x",
        breakdown: [],
        asOf: "2026-04-28",
      },
      [
        {
          obligationName: "Rent",
          dueDate: "2026-05-01",
          expectedPayDate: "2026-05-03",
          gapDays: 2,
          amountCad: 1200,
        },
      ],
      { selection: "median", amountCad: 100, feeCad: 3, hasOutstanding: false },
    );
    expect(actions[0].kind).toBe("dont_spend");
    expect(actions.length).toBeLessThanOrEqual(3);
    expect(actions.some((a) => a.kind === "gap")).toBe(true);
    expect(actions.some((a) => a.kind === "advance")).toBe(true);
  });

  it("includes dont_spend for CRITICAL status", () => {
    const actions = buildActions(
      {
        amountCad: 10,
        status: "CRITICAL",
        headline: "x",
        breakdown: [],
        asOf: "2026-04-28",
      },
      [],
      { selection: "none", amountCad: null, feeCad: null, hasOutstanding: false },
    );
    expect(actions).toHaveLength(1);
    expect(actions[0].kind).toBe("dont_spend");
    expect(actions[0].label).toBe("Don't spend");
  });

  it("skips gap when gapDays is zero", () => {
    const actions = buildActions(
      {
        amountCad: 500,
        status: "OK",
        headline: "x",
        breakdown: [],
        asOf: "2026-04-28",
      },
      [
        {
          obligationName: "Rent",
          dueDate: "2026-05-01",
          expectedPayDate: "2026-05-01",
          gapDays: 0,
          amountCad: 1200,
        },
      ],
      { selection: "median", amountCad: 100, feeCad: 3, hasOutstanding: false },
    );
    expect(actions.some((a) => a.kind === "gap")).toBe(false);
    expect(actions.some((a) => a.kind === "advance")).toBe(true);
  });

  it("picks nearest collision by due date", () => {
    const actions = buildActions(
      {
        amountCad: -500,
        status: "DANGER",
        headline: "x",
        breakdown: [],
        asOf: "2026-04-28",
      },
      [
        {
          obligationName: "Insurance",
          dueDate: "2026-05-10",
          expectedPayDate: "2026-05-12",
          gapDays: 2,
          amountCad: 200,
        },
        {
          obligationName: "Rent",
          dueDate: "2026-05-01",
          expectedPayDate: "2026-05-03",
          gapDays: 2,
          amountCad: 1200,
        },
      ],
      { selection: "none", amountCad: null, feeCad: null, hasOutstanding: false },
    );
    const gap = actions.find((a) => a.kind === "gap");
    expect(gap?.detail).toContain("Rent");
  });
});
