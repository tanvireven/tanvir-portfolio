import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

function readLocalEnv(): Record<string, string> {
  const envPath = path.resolve(process.cwd(), ".env.local");
  const out: Record<string, string> = {};
  if (!fs.existsSync(envPath)) return out;

  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match?.[1] && match[2] !== undefined) {
      out[match[1]] = match[2].trim();
    }
  }
  return out;
}

test.describe("Security, Authentication & RLS Enforcement", () => {
  test("redirects unauthenticated visitors away from all protected /admin routes", async ({
    page,
  }) => {
    const protectedRoutes = [
      "/admin",
      "/admin/projects",
      "/admin/posts",
      "/admin/media",
      "/admin/skills",
      "/admin/experience",
      "/admin/education",
      "/admin/messages",
      "/admin/settings",
    ];

    for (const route of protectedRoutes) {
      await page.goto(route);
      await expect(page).toHaveURL(/\/admin\/login/);
    }
  });

  test("blocks unauthenticated admin media uploads with 401", async ({ request }) => {
    const res = await request.post("/api/admin/media/upload");
    expect(res.status()).toBe(401);
  });

  test("hides unpublished draft articles from public visitors even with ?preview=true", async ({
    page,
  }) => {
    const res = await page.goto("/blog/draft-engineering-note-starter?preview=true");
    expect(res?.status()).toBe(404);
  });

  test("verifies HTTP security headers are present on public responses", async ({ request }) => {
    const res = await request.get("/");
    expect(res.headers()["x-frame-options"]).toBe("DENY");
    expect(res.headers()["x-content-type-options"]).toBe("nosniff");
    expect(res.headers()["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  });

  test("enforces Supabase PostgreSQL RLS for anon key (private tables & drafts blocked)", async ({
    request,
  }) => {
    const localEnv = readLocalEnv();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? localEnv.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? localEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    test.skip(!supabaseUrl || !anonKey, "Supabase env vars not available for live RLS probe.");

    const headers = {
      apikey: anonKey as string,
      Authorization: `Bearer ${anonKey as string}`,
    };

    // 1. anon cannot read contact_messages
    const messagesRes = await request.get(`${supabaseUrl}/rest/v1/contact_messages?select=id`, {
      headers,
    });
    expect(messagesRes.status()).toBe(200);
    expect(await messagesRes.json()).toEqual([]);

    // 2. anon cannot read admin_users
    const adminsRes = await request.get(`${supabaseUrl}/rest/v1/admin_users?select=id`, {
      headers,
    });
    expect(adminsRes.status()).toBe(200);
    expect(await adminsRes.json()).toEqual([]);

    // 3. anon cannot read draft posts
    const draftsRes = await request.get(
      `${supabaseUrl}/rest/v1/posts?select=id&status=eq.draft`,
      { headers }
    );
    expect(draftsRes.status()).toBe(200);
    expect(await draftsRes.json()).toEqual([]);

    // 4. anon cannot insert into projects
    const insertRes = await request.post(`${supabaseUrl}/rest/v1/projects`, {
      headers: { ...headers, "Content-Type": "application/json" },
      data: {
        title: "Unauthorized Injection",
        slug: "unauthorized-injection-test",
        short_description: "Should be blocked by RLS.",
      },
    });
    expect([401, 403]).toContain(insertRes.status());
  });

  test("allows verified admin sign-in when E2E_ADMIN_* credentials are supplied", async ({
    page,
  }) => {
    const email = process.env.E2E_ADMIN_EMAIL;
    const password = process.env.E2E_ADMIN_PASSWORD;

    test.skip(
      !email || !password,
      "Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD in your shell to run authenticated admin E2E."
    );

    await page.goto("/admin/login");
    await page.getByLabel(/Admin Email/i).fill(email as string);
    await page.getByLabel(/Password/i).fill(password as string);
    await page.getByRole("button", { name: /Sign In to CMS/i }).click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole("heading", { name: /Portfolio Dashboard/i })).toBeVisible();

    await page.getByRole("button", { name: /Logout/i }).click();
    await expect(page).toHaveURL(/\/admin\/login/);
  });
});