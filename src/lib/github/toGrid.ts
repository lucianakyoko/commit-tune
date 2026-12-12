import { compareDates } from "@/lib/dates";
import type { Day, Grid, Level } from "@/lib/music/types";

import type { ContributionsResponse } from "./schema";

const LEVEL_BY_CONTRIBUTION = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
} as const satisfies Record<string, Level>;

/** Converte a resposta validada do GitHub para a grade usada pelo player. */
export function toGrid(
  response: ContributionsResponse,
  today: string = new Date().toISOString().slice(0, 10),
): Grid {
  const user = response.data.user;

  if (!user) {
    throw new Error("Cannot create a contributions grid for a missing GitHub user.");
  }

  const weeks = user.contributionsCollection.contributionCalendar.weeks;
  const cells: (Day | null)[] = Array.from({ length: weeks.length * 7 }, () => null);

  weeks.forEach((week, column) => {
    week.contributionDays.forEach((contribution) => {
      const isFuture = compareDates(contribution.date, today) > 0;

      cells[column * 7 + contribution.weekday] = isFuture
        ? null
        : {
            date: contribution.date,
            count: contribution.contributionCount,
            level: LEVEL_BY_CONTRIBUTION[contribution.contributionLevel],
            weekday: contribution.weekday,
          };
    });
  });

  const firstWeek = weeks[0];
  const lastWeek = weeks.at(-1);

  if (!firstWeek || !lastWeek) {
    throw new Error("Cannot create a contributions grid without calendar weeks.");
  }

  return {
    username: user.login,
    ...(user.name ? { name: user.name } : {}),
    ...(user.avatarUrl ? { avatarUrl: user.avatarUrl } : {}),
    from: firstWeek.firstDay,
    to: lastWeek.contributionDays[6]?.date ?? lastWeek.firstDay,
    total: user.contributionsCollection.contributionCalendar.totalContributions,
    cols: weeks.length,
    cells,
  };
}
