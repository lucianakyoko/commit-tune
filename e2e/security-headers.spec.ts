import { expect, test } from "@playwright/test";

test("applies security headers without CSP violations during player and theme use", async ({
  page,
}) => {
  const cspViolations: string[] = [];
  page.on("console", (message) => {
    if (/Content Security Policy|violates the following policy/i.test(message.text())) {
      cspViolations.push(message.text());
    }
  });

  const playerResponse = await page.goto("/dev");
  const playerHeaders = playerResponse?.headers() ?? {};
  const cspHeader = "content-security-policy";

  expect(playerHeaders[cspHeader]).toContain("worker-src 'self' blob:");
  expect(playerHeaders["x-content-type-options"]).toBe("nosniff");
  expect(playerHeaders["referrer-policy"]).toBe("strict-origin-when-cross-origin");

  await page.getByRole("button", { name: "Tocar" }).click();
  await expect(page.getByRole("button", { name: "Parar" })).toBeVisible();
  await expect(page.locator('p[role="status"][aria-live="polite"]')).toContainText(
    /Semana \d+ de 53/,
  );
  await page.getByRole("button", { name: "Dia a dia" }).click();

  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  const homeResponse = await page.goto("/");
  expect(homeResponse?.headers()[cspHeader]).toBeTruthy();
  expect(cspViolations).toEqual([]);
});
