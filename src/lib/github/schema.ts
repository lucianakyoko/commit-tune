import { z } from "zod";

const contributionLevelSchema = z.enum([
  "NONE",
  "FIRST_QUARTILE",
  "SECOND_QUARTILE",
  "THIRD_QUARTILE",
  "FOURTH_QUARTILE",
]);

const contributionDaySchema = z.object({
  date: z.iso.date(),
  weekday: z.union([
    z.literal(0),
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
    z.literal(6),
  ]),
  contributionCount: z.number().int().nonnegative(),
  contributionLevel: contributionLevelSchema,
});

const contributionWeekSchema = z.object({
  firstDay: z.iso.date(),
  contributionDays: z.array(contributionDaySchema).length(7),
});

const contributionCalendarSchema = z.object({
  totalContributions: z.number().int().nonnegative(),
  weeks: z.array(contributionWeekSchema).min(1),
});

const contributionsCollectionSchema = z.object({
  restrictedContributionsCount: z.number().int().nonnegative(),
  contributionCalendar: contributionCalendarSchema,
});

const userSchema = z.object({
  login: z.string().min(1),
  name: z.string().nullable(),
  avatarUrl: z.url().nullable(),
  contributionsCollection: contributionsCollectionSchema,
});

export const contributionsResponseSchema = z.object({
  data: z.object({
    user: userSchema.nullable(),
  }),
});

export type ContributionsResponse = z.infer<typeof contributionsResponseSchema>;
