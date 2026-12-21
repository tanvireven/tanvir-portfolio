import { expect, test } from "@playwright/test";

test.describe("Public Portfolio User Journeys & Responsiveness", () => {
  test("navigates core public routes without runtime errors or horizontal overflow", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("pageerror", (err) => consoleErrors.push(err.message));

    const routes = [
      "/",
      "/about",
      "/projects",
      "/blog",
      "/stack",
      "/experience",
      "/playground",
      "/contact",
    ];

    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), `Route ${route} failed`).toBe(200);

      // Verify zero horizontal overflow on current viewport (desktop or mobile)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
      );
      expect(overflow, `Horizontal overflow detected on ${route}`).toBe(false);
    }

    expect(consoleErrors).toEqual([]);
  });

  test("filters projects and inspects LibraX case study", async ({ page }) => {
    await page.goto("/projects");

    const searchInput = page.getByPlaceholder(/Search by project/i);
    await searchInput.fill("LibraX");

    const link = page.getByRole("link", { name: /LibraX/i }).first();
    await expect(link).toBeVisible();
    await link.click();

    await expect(page).toHaveURL(/\/projects\/librax-library-management-php/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/LibraX/i);
  });

  test("executes interactive commands inside /playground terminal", async ({ page }) => {
    await page.goto("/playground");

    const input = page.locator("#playground-terminal-input");
    await input.fill("help");
    await input.press("Enter");
    await expect(page.getByText(/Available commands:/i)).toBeVisible();

    await input.fill("projects");
    await input.press("Enter");
    await expect(page.getByText(/LibraX/i).first()).toBeVisible();

    await input.fill("unknown-command");
    await input.press("Enter");
    await expect(page.getByText(/Command not found: 'unknown-command'/i)).toBeVisible();
  });

  test("opens Global Command Palette via Ctrl+K and navigates to /stack", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Control+k");

    const dialog = page.getByRole("dialog", { name: /Global command palette/i });
    await expect(dialog).toBeVisible();

    const combobox = dialog.getByRole("combobox");
    await combobox.fill("Technology Stack");
    await combobox.press("Enter");

    await expect(page).toHaveURL(/\/stack$/);
  });

  test("serves SEO sitemap.xml, robots.txt, and RSS feed", async ({ request }) => {
    const [robots, sitemap, rss] = await Promise.all([
      request.get("/robots.txt"),
      request.get("/sitemap.xml"),
      request.get("/rss.xml"),
    ]);

    expect(robots.status()).toBe(200);
    expect(await robots.text()).toContain("Disallow: /admin");

    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).toContain("/projects/librax-library-management-php");

    expect(rss.status()).toBe(200);
    expect(await rss.text()).toContain("<rss version=\"2.0\"");
  });
});