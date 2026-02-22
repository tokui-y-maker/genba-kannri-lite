import { describe, expect, it } from "vitest";
import { reportSchema } from "@/lib/validators";

describe("reportSchema", () => {
  it("accepts 5-minute break granularity", () => {
    const parsed = reportSchema.parse({
      projectId: "p1",
      workDate: "2024-10-01",
      workContent: "作業",
      breakMinutes: 35
    });
    expect(parsed.breakMinutes).toBe(35);
  });

  it("rejects non-5-minute break", () => {
    expect(() => reportSchema.parse({ projectId: "p1", workDate: "2024-10-01", workContent: "作業", breakMinutes: 33 })).toThrow();
  });
});
