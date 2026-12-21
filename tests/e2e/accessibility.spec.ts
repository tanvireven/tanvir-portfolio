import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const AUDITED_ROUTES = [
  "/",
  "/about",
  "/projects",
  "/projects/librax-library-management-php",
  "/blog",
  "/stack",
  "/experience",
  "/playground",
  "/contact",
  "/admin/login",
];

test.describe("WCAG 2.2 AA Accessibility Audits", () => {
  for (const route of AUDITED_ROUTES) {
    test(`has zero WCAG 2.2 AA violations on ${route}`, async ({ page }) => {
      await page.goto(route);
      await page.waitForLoadState("networkidle");

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();

      expect(
        results.violations,
        `Accessibility violations on ${route}:\n${JSON.stringify(results.violations, null, 2)}`
      ).toEqual([]);
    });
  }

  test("supports keyboard-only navigation and Escape dismissal on Command Palette", async ({
    page,
  }) => {
    await page.goto("/");

    // First Tab lands on an interactive element with a visible focus ring
    await page.keyboard.press("Tab");
    const activeTag = await page.evaluate(() => document.activeElement?.tagName);
    expect(["A", "BUTTON"]).toContain(activeTag);

    // Open and dismiss Command Palette using keyboard only
    await page.keyboard.press("Control+k");
    const dialog = page.getByRole("dialog", { name: /Global command palette/i });
    await expect(dialog).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });
});