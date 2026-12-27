import { expect, test } from "@playwright/test";
import { existsSync } from "node:fs";
import en from "../src/i18n/en.json" with { type: "json" };
import ru from "../src/i18n/ru.json" with { type: "json" };

const LEAF = process.env.LEAF ?? "e2e/leaf.jpg";

test("register, scan, result, advice, history, language, delete", async ({ page }) => {
  test.skip(!existsSync(LEAF), "set LEAF to the path of a leaf photo");
  await page.goto("/");
  await page.getByLabel(/^(Тіл|Язык|Language)$/).selectOption("en");
  await page.getByRole("button", { name: en.to_register }).click();
  await page.getByLabel(en.email).fill(`e2e-${Date.now()}@example.com`);
  await page.getByLabel(en.password).fill(`e2e-${Date.now()}`);
  await page.getByLabel(en.consent).check();
  await page.getByRole("button", { name: en.to_register }).click();

  await page.getByTestId("gallery").setInputFiles(LEAF);
  await expect(page.getByText(en.top3)).toBeVisible({ timeout: 20_000 });
  await expect(page.locator("img.heat")).toBeVisible();
  await page.screenshot({ path: "test-results/result.png", fullPage: true });

  await page.getByRole("button", { name: en.yes }).click();
  await expect(page.getByText(en.helpful_thanks)).toBeVisible();

  await page.getByRole("button", { name: en.to_advice }).click();
  await expect(page.getByRole("heading", { name: en.treatment })).toBeVisible({ timeout: 30_000 });
  await expect(page.getByRole("link", { name: "[1]" }).first()).toHaveAttribute("href", /^https:/);
  await page.screenshot({ path: "test-results/advice.png", fullPage: true });

  await page.getByLabel(/^(Тіл|Язык|Language)$/).selectOption("ru");
  await expect(page.getByRole("heading", { name: ru.treatment })).toBeVisible({ timeout: 30_000 });

  for (const link of [ru.nav_scan, ru.nav_guide, ru.nav_account, ru.nav_history]) {
    await page.getByRole("link", { name: link }).click();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow, `horizontal scroll on ${link}`).toBeLessThanOrEqual(0);
  }
  await expect(page.getByRole("article")).toHaveCount(1);
  await page.getByRole("button", { name: ru.delete }).click();
  await page.getByRole("button", { name: ru.delete }).click();
  await expect(page.getByText(ru.history_empty)).toBeVisible();
});

test("a file that is not a photo gives a clear message", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel(/^(Тіл|Язык|Language)$/).selectOption("en");
  await page.getByRole("button", { name: en.to_register }).click();
  await page.getByLabel(en.email).fill(`e2e-bad-${Date.now()}@example.com`);
  await page.getByLabel(en.password).fill(`e2e-${Date.now()}`);
  await page.getByLabel(en.consent).check();
  await page.getByRole("button", { name: en.to_register }).click();
  await page.getByTestId("gallery").setInputFiles({ name: "x.jpg", mimeType: "image/jpeg", buffer: Buffer.from("text") });
  await expect(page.getByText(en.err_broken_file)).toBeVisible();
});

test("guide, named crop, dark theme", async ({ page }) => {
  test.skip(!existsSync(LEAF), "set LEAF to the path of a photo of a tomato leaf");
  await page.goto("/");
  await page.getByLabel(/^(Тіл|Язык|Language)$/).selectOption("en");
  await page.getByRole("button", { name: en.to_register }).click();
  await page.getByLabel(en.email).fill(`e2e-${Date.now()}@example.com`);
  await page.getByLabel(en.password).fill(`e2e-${Date.now()}`);
  await page.getByLabel(en.consent).check();
  await page.getByRole("button", { name: en.to_register }).click();

  await page.getByRole("link", { name: en.nav_guide }).click();
  await expect(page.locator(".guide li")).toHaveCount(63);
  await page.getByLabel(en.guide_search).fill("spider");
  await page.locator(".guide a").first().click();
  await expect(page.getByRole("heading", { name: en.sources })).toBeVisible();

  await page.getByRole("button", { name: en.theme_dark }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  await page.getByRole("link", { name: en.nav_scan }).click();
  await page.getByLabel(en.crop_question).selectOption({ label: "Tomato" });
  await page.getByTestId("gallery").setInputFiles(LEAF);
  await expect(page.getByRole("heading", { name: en.top_crop })).toBeVisible({ timeout: 20_000 });
  await page.getByRole("link", { name: en.nav_scan }).click();
  await page.getByLabel(en.crop_question).selectOption({ label: "Wheat" });
  await page.getByTestId("gallery").setInputFiles(LEAF);
  await expect(page.getByRole("heading", { name: en.retake_other_crop })).toBeVisible({ timeout: 20_000 });
});
