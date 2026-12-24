import { expect, test } from "@playwright/test";

//————Home and scan pages————
test("opens the scan page from the home page", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("WhereIsIt");

  await page.getByRole("link", { name: "Scan barcode" }).click();
  await expect(page).toHaveURL(/\/scan$/);
  await expect(
    page.getByRole("heading", { level: 1, name: "Scan a barcode" }),
  ).toBeVisible();
});

//————Page navigation————
test("moves between the product, edit and scan pages", async ({ page }) => {
  await page.goto("/products/9400000000055");

  // 1. Product page to edit page.
  await page.getByRole("link", { name: "Update location" }).click();
  await expect(page).toHaveURL(/\/products\/9400000000055\/edit$/);

  // 2. Back to the product page.
  await page.getByRole("link", { name: "Cancel" }).click();
  await expect(page).toHaveURL(/\/products\/9400000000055$/);

  // 3. Straight to the scan page for the next product.
  await page.getByRole("link", { name: "Scan next" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Scan a barcode" }),
  ).toBeVisible();
});

//————Unknown page————
test("shows the not-found page for an unknown URL", async ({ page }) => {
  await page.goto("/unknown-page");

  await expect(page).toHaveTitle("Page not found | WhereIsIt");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Page not found",
    }),
  ).toBeVisible();
});

//————Theme————
test("persists an explicit theme choice", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");

  const switchToDark = page.getByTitle("Switch to dark theme");
  await switchToDark.click();

  await expect(page.locator("html")).toHaveClass(/dark/);

  // The choice must still be there after a reload.
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.getByTitle("Switch to light theme")).toBeVisible();
});
