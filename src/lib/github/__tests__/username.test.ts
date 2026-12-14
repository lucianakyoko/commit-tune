import { describe, expect, it } from "vitest";

import { usernameSchema } from "../username";

describe("usernameSchema", () => {
  it.each(["torvalds", "a-b"])('accepts "%s"', (username) => {
    expect(usernameSchema.parse(username)).toBe(username);
  });

  it("trims surrounding whitespace and normalizes to lowercase", () => {
    expect(usernameSchema.parse("  Torvalds  ")).toBe("torvalds");
  });

  it.each(["", "-x", "x-", "a b", "a_b", "x".repeat(40)])('rejects "%s"', (username) => {
    expect(usernameSchema.safeParse(username).success).toBe(false);
  });
});
