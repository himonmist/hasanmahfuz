import { test, expect, type Page } from "@playwright/test";
import sharp from "sharp";

const USER = "e2e-admin";
const TEMP = "temporary pass 123";
const NEW = "a much stronger passphrase 2027";

const photo = async (name: string, color: string, w = 1400, h = 900) => ({
  name,
  mimeType: "image/jpeg",
  buffer: await sharp({ create: { width: w, height: h, channels: 3, background: color } }).jpeg().toBuffer(),
});

async function login(page: Page, password: string) {
  await page.goto("/admin/");
  await page.getByLabel("Username").fill(USER);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
}

const siteJson = async (page: Page) => (await page.request.get("/content/site.json")).json();

test("admin is locked down before login", async ({ page, request }) => {
  const res = await page.goto("/admin/");
  expect(res!.status()).toBe(200);
  const h = res!.headers();
  expect(h["content-security-policy"]).toContain("form-action 'self'");
  expect(h["content-security-policy"]).not.toContain("script-src");
  expect(h["cache-control"]).toContain("no-store");
  expect(h["x-robots-tag"]).toContain("noindex");
  await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
  expect(await page.locator("script").count()).toBe(0);

  for (const p of ["/admin/lib.php", "/admin/private/config.php", "/admin/.user.ini", "/admin/private/ratelimit.json"])
    expect((await request.get(p)).status(), p).toBe(403);
  // a forged post without the session's CSRF token is refused
  const forged = await request.post("/admin/", { form: { action: "add-photos", caption: "x", category: "events" }, maxRedirects: 0 });
  expect(forged.status()).toBe(403);
  expect((await request.get("/content/site.json")).status()).toBe(404);
});

test("owner logs in, sets a password, publishes, and the site shows it", async ({ page }) => {
  await test.step("wrong password is rejected", async () => {
    await login(page, "not the password");
    await expect(page.getByRole("alert")).toHaveText("Wrong username or password.");
  });

  await test.step("temporary password must be replaced first", async () => {
    await login(page, TEMP);
    await expect(page.getByRole("heading", { name: "Set your own password" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Add a training programme" })).toHaveCount(0);
    await page.getByLabel("Current password").fill(TEMP);
    await page.getByLabel("New password", { exact: true }).fill(NEW);
    await page.getByLabel("Repeat new password").fill("something else entirely");
    await page.getByRole("button", { name: "Save password" }).click();
    await expect(page.getByRole("alert")).toHaveText("The new passwords do not match.");
    await page.getByLabel("Current password").fill(TEMP);
    await page.getByLabel("New password", { exact: true }).fill(NEW);
    await page.getByLabel("Repeat new password").fill(NEW);
    await page.getByRole("button", { name: "Save password" }).click();
    await expect(page.getByRole("status")).toHaveText("Password changed.");
  });

  await test.step("publish a programme with two photos", async () => {
    const form = page.locator("#add-training");
    await form.getByLabel("Programme name").fill("PharmaMind AI · Batch-01");
    await form.getByLabel("Title").fill("AI Training for Pharma Sales Teams");
    await form.getByLabel("Organisation").fill("Acme Pharma Ltd");
    await form.getByLabel("Date").fill("12 Jan 2027");
    await form.getByLabel("Details").fill("1 day · 40+ reps");
    await form.getByLabel("Sector").selectOption("Corporate");
    await form.getByLabel(/^Photos/).setInputFiles([await photo("one.jpg", "#c0392b"), await photo("two.jpg", "#2c3e50", 900, 1200)]);
    await form.getByRole("button", { name: "Publish programme" }).click();
    await expect(page.getByRole("status")).toContainText("is now live in All training programs and the Gallery (2 photos)");
    await expect(page.locator("#programmes")).toContainText("PharmaMind AI · Batch-01");

    const data = await siteJson(page);
    expect(data.trainings[0]).toMatchObject({ badge: "PharmaMind AI · Batch-01", sector: "Corporate" });
    expect(data.gallery).toHaveLength(2);
    for (const g of data.gallery) {
      const r = await page.request.get(g.full);
      expect(r.status()).toBe(200);
      expect(r.headers()["content-type"]).toBe("image/webp");
    }
  });

  await test.step("the public site lists it first in both sections", async () => {
    const site = await page.context().newPage();
    await site.goto("/");
    await site.getByRole("button", { name: /skip intro/i }).click();
    const first = site.getByTestId("training-card").first();
    await expect(first).toContainText("PharmaMind AI · Batch-01");
    await expect(first.locator("img")).toHaveAttribute("src", /^\/uploads\/[a-f0-9]{16}-640\.webp$/);
    await site.getByRole("tab", { name: /^Corporate/ }).click();
    await expect(site.getByTestId("training-card").first()).toContainText("PharmaMind AI");
    await expect(site.getByTestId("gallery-item").first()).toHaveAccessibleName(/PharmaMind AI · Batch-01 — AI Training for Pharma Sales Teams/);
    await site.close();
  });

  await test.step("a file that is not a photo is refused and nothing is added", async () => {
    const form = page.locator("#add-photos");
    await form.getByLabel("Category").selectOption("events");
    await form.getByLabel("Caption").fill("Should not appear");
    await form.getByLabel(/^Photos/).setInputFiles({ name: "evil.jpg", mimeType: "image/jpeg", buffer: Buffer.from("<?php system($_GET['c']); ?>") });
    await form.getByRole("button", { name: "Publish photos" }).click();
    await expect(page.getByRole("alert")).toContainText("“evil.jpg” is not a JPEG, PNG or WebP photo.");
    expect((await siteJson(page)).gallery).toHaveLength(2);
  });

  await test.step("gallery-only photo, then delete it", async () => {
    const form = page.locator("#add-photos");
    await form.getByLabel("Category").selectOption("events");
    await form.getByLabel("Caption").fill("Keynote at ISACA Dhaka");
    await form.getByLabel(/^Photos/).setInputFiles(await photo("k.jpg", "#16a085"));
    await form.getByRole("button", { name: "Publish photos" }).click();
    await expect(page.getByRole("status")).toHaveText("1 photo is now live in the Gallery.");
    const tile = page.locator("#photos li", { hasText: "Keynote at ISACA Dhaka" });
    await tile.locator("summary").click();
    await tile.getByRole("button", { name: "Delete photo" }).click();
    await expect(page.getByRole("status")).toHaveText("Photo deleted.");
    expect((await siteJson(page)).gallery).toHaveLength(2);
  });

  await test.step("deleting the programme removes its photos too", async () => {
    const before = (await siteJson(page)).gallery[0].full;
    const row = page.locator("#programmes li", { hasText: "PharmaMind AI" });
    await row.locator("summary").click();
    await row.getByRole("button", { name: /Delete programme/ }).click();
    await expect(page.getByRole("status")).toHaveText("Programme deleted.");
    const data = await siteJson(page);
    expect(data.trainings).toHaveLength(0);
    expect(data.gallery).toHaveLength(0);
    expect((await page.request.get(before)).status()).toBe(404);
  });

  await test.step("log out ends the session", async () => {
    await page.getByRole("button", { name: "Log out" }).click();
    await expect(page.getByRole("heading", { name: "Log in" })).toBeVisible();
    await login(page, TEMP);
    await expect(page.getByRole("alert")).toHaveText("Wrong username or password.");
  });
});
