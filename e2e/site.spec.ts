import { test, expect, type Page } from "@playwright/test";

const SECTIONS = ["hero", "about", "experience", "projects", "training", "gallery", "academy", "contact"];

function watchProblems(page: Page) {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    const t = m.text();
    // gallery photos live on the production server only; their 404s are expected locally
    if (m.type() === "error" && !/Failed to load resource/.test(t)) problems.push(`console: ${t}`);
    if (/Content Security Policy/i.test(t)) problems.push(`csp: ${t}`);
  });
  return problems;
}

async function enter(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: /skip intro/i }).click();
  await expect(page.getByTestId("opening")).toHaveCount(0);
}

test("loads under the strict CSP with no errors or violations", async ({ page }) => {
  const problems = watchProblems(page);
  const res = await page.goto("/");
  const headers = res!.headers();
  expect(headers["content-security-policy"]).toContain("script-src 'self'");
  expect(headers["x-frame-options"]).toBe("DENY");
  await page.getByRole("button", { name: /skip intro/i }).click();
  for (const id of SECTIONS) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.waitForTimeout(250);
  }
  expect(problems).toEqual([]);
});

test("ships no executable inline script and no third-party code", async ({ page }) => {
  const external: string[] = [];
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (u.hostname !== "localhost") external.push(r.url());
  });
  await enter(page);
  const inline = await page.$$eval("script:not([src])", (els) => els.map((e) => e.getAttribute("type")));
  expect(inline.every((t) => t === "application/ld+json")).toBe(true);
  await page.mouse.wheel(0, 4000);
  await page.waitForTimeout(500);
  expect(external).toEqual([]);
});

test("every section is reachable and shows its heading", async ({ page }) => {
  await enter(page);
  for (const id of SECTIONS) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await expect(page.locator(`#${id}`).locator("h1, h2").first()).toBeVisible();
  }
});

test("external links never leak window.opener", async ({ page }) => {
  await enter(page);
  const bad = await page.$$eval('a[target="_blank"]', (as) => as.filter((a) => !/noopener/.test(a.rel) || !a.href.startsWith("https://")).map((a) => a.href));
  expect(bad).toEqual([]);
  await expect(page.locator(`a[href="https://www.mahfuzacademy.site"]`).first()).toBeAttached();
});

test("Calendly only loads on request, sandboxed", async ({ page }) => {
  await enter(page);
  await expect(page.locator("iframe")).toHaveCount(0);
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: /load booking calendar/i }).click();
  const frame = page.locator('iframe[title*="Calendly"]');
  await expect(frame).toHaveAttribute("src", /^https:\/\/calendly\.com\/himonmist/);
  await expect(frame).toHaveAttribute("sandbox", /allow-scripts/);
});

test("gallery lightbox works with the keyboard", async ({ page }) => {
  await enter(page);
  await page.locator("#gallery").scrollIntoViewIfNeeded();
  await page.getByTestId("gallery-item").first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(dialog).toContainText("2 /");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("no horizontal overflow", async ({ page }) => {
  await enter(page);
  for (const id of SECTIONS) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

test("mobile menu navigates", async ({ page, isMobile }) => {
  test.skip(!isMobile, "mobile only");
  await enter(page);
  await page.getByRole("button", { name: /open menu/i }).click();
  await page.getByRole("navigation", { name: "Mobile" }).getByRole("link", { name: /ai training/i }).click();
  await expect(page.locator("#training h2")).toBeInViewport();
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("skips WebGL and keeps all content visible", async ({ page }) => {
    await enter(page);
    await expect(page.locator("#hero canvas")).toHaveCount(0);
    await page.locator("#about").scrollIntoViewIfNeeded();
    await expect(page.locator("#about [data-reveal]").first()).toHaveCSS("opacity", "1");
  });
});

test("3D globe renders when motion is allowed", async ({ page }) => {
  await enter(page);
  await expect(page.locator("#hero canvas")).toHaveCount(1, { timeout: 10_000 });
});

test("content reveals even after an instant jump to the bottom", async ({ page }) => {
  await enter(page);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(300);
  await page.evaluate(() => { const e = document.querySelector("#contact")!; window.scrollTo(0, e.getBoundingClientRect().top + scrollY + 400); });
  const reveals = page.locator("#contact [data-reveal]");
  await expect(reveals.first()).toHaveCSS("opacity", "1", { timeout: 4000 });
  await expect(reveals.last()).toHaveCSS("opacity", "1", { timeout: 4000 });
});

test("a section opened straight from the intro is fully visible within 2.5s", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.querySelector("#contact")!.scrollIntoView());
  await page.getByRole("button", { name: /skip intro/i }).click();
  await page.waitForTimeout(2500);
  const ops = await page.locator("#contact [data-reveal]").evaluateAll((els) =>
    els.filter((e) => e.getBoundingClientRect().top < innerHeight).map((e) => getComputedStyle(e).opacity));
  expect(ops.length).toBeGreaterThan(0);
  expect(ops.every((o) => o === "1")).toBe(true);
});
