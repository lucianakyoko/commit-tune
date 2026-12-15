import { describe, expect, it } from "vitest";

import fixture from "./__fixtures__/contributions.json";
import { contributionsResponseSchema } from "../schema";
import { toGrid } from "../toGrid";

describe("contributionsResponseSchema", () => {
  it("validates the anonymized GitHub contribution response fixture", () => {
    expect(contributionsResponseSchema.parse(fixture.data)).toEqual(fixture.data);
  });

  it("rejects a response with an unexpected contribution level", () => {
    const invalidResponse: unknown = {
      ...fixture.data,
      user: {
        ...fixture.data.user,
        contributionsCollection: {
          ...fixture.data.user!.contributionsCollection,
          contributionCalendar: {
            ...fixture.data.user!.contributionsCollection.contributionCalendar,
            weeks: fixture.data.user!.contributionsCollection.contributionCalendar.weeks.map(
              (week, index) =>
                index === 0
                  ? {
                      ...week,
                      contributionDays: week.contributionDays.map((day, dayIndex) =>
                        dayIndex === 0 ? { ...day, contributionLevel: "UNRECOGNIZED" } : day,
                      ),
                    }
                  : week,
            ),
          },
        },
      },
    };

    expect(contributionsResponseSchema.safeParse(invalidResponse).success).toBe(false);
  });
});

describe("toGrid", () => {
  const response = contributionsResponseSchema.parse(fixture.data);

  it("maps the GitHub login to Grid.username and contribution levels to music levels", () => {
    const grid = toGrid(response, "2026-01-10");

    expect(grid.username).toBe("sample-user");
    expect(grid.name).toBe("Sample User");
    expect(grid.avatarUrl).toBe("https://avatars.githubusercontent.com/u/1?v=4");
    expect(grid.cells.slice(0, 7).map((cell) => cell?.level)).toEqual([0, 1, 2, 3, 4, 4, 4]);
  });

  it("places Sunday at row zero and future dates as null cells", () => {
    const grid = toGrid(response, "2025-12-31");

    expect(grid.cells[0]).toMatchObject({ date: "2025-12-28", weekday: 0 });
    expect(grid.cells[4]).toBeNull();
    expect(grid.cells[7]).toBeNull();
    expect(grid.cols).toBe(2);
    expect(grid.cells).toHaveLength(14);
  });

  it("accepts a partial last week and leaves missing days empty", () => {
    const partialData = structuredClone(fixture.data);
    const calendar = partialData.user!.contributionsCollection.contributionCalendar;
    const lastWeek = calendar.weeks.at(-1)!;
    lastWeek.contributionDays = lastWeek.contributionDays.slice(0, 3);
    const partialResponse = contributionsResponseSchema.parse(partialData);
    const grid = toGrid(partialResponse, "2026-01-06");

    expect(grid.to).toBe("2026-01-06");
    expect(grid.cells[9]).toMatchObject({ date: "2026-01-06" });
    expect(grid.cells[10]).toBeNull();
  });
});
