import { describe, expect, it } from "vitest";
import { DEFAULT_WORKER_ID, DEMO_AS_OF, STATUS_OK } from "@/lib/config";

describe("config", () => {
  it("keeps hackathon defaults", () => {
    expect(DEFAULT_WORKER_ID).toBe("W-0001");
    expect(DEMO_AS_OF).toBe("2026-04-28");
    expect(STATUS_OK).toBe(100);
  });
});
