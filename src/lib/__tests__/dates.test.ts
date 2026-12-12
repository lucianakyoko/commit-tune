import { describe, expect, it } from "vitest";
import { addDays, compareDates, formatDate } from "../dates";

describe("date utilities", () => {
  it("adds and subtracts calendar days without changing the ISO date", () => {
    expect(addDays("2026-03-04", 0)).toBe("2026-03-04");
    expect(addDays("2026-03-04", 1)).toBe("2026-03-05");
    expect(addDays("2026-03-04", -1)).toBe("2026-03-03");
  });

  it("crosses month and year boundaries", () => {
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("handles leap years and rejects impossible dates", () => {
    expect(addDays("2024-02-28", 1)).toBe("2024-02-29");
    expect(addDays("2024-02-29", 1)).toBe("2024-03-01");
    expect(addDays("2026-02-28", 1)).toBe("2026-03-01");
    expect(() => addDays("2026-02-29", 1)).toThrow(RangeError);
  });

  it("formats ISO dates as day/month/year", () => {
    expect(formatDate("2026-03-04")).toBe("04/03/2026");
  });

  it("compares dates chronologically", () => {
    expect(compareDates("2026-03-03", "2026-03-04")).toBe(-1);
    expect(compareDates("2026-03-04", "2026-03-04")).toBe(0);
    expect(compareDates("2026-03-05", "2026-03-04")).toBe(1);
  });

  it("rejects strings that are not valid YYYY-MM-DD dates", () => {
    expect(() => formatDate("2026-3-04")).toThrow(RangeError);
    expect(() => compareDates("2026-03-04", "2026-13-01")).toThrow(RangeError);
  });
});
